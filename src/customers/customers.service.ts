import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, IsNull } from 'typeorm';
import { Customer } from '../database/entities/customer.entity';
import { User, UserRole } from '../database/entities/user.entity';
import { CreateCustomerDto, UpdateCustomerDto } from './dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private auditLogsService: AuditLogsService,
  ) {}

  async create(data: CreateCustomerDto) {
    const existingUser = await this.userRepository.findOne({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    const passwordHash = await require('bcrypt').hash('defaultPassword123', 10);
    
    const user = this.userRepository.create({
      email: data.email,
      passwordHash,
      role: UserRole.CUSTOMER,
    });
    const savedUser = await this.userRepository.save(user);

    const customer = this.customerRepository.create({
      userId: savedUser.id,
      name: data.name,
      phone: data.phone,
    });
    const savedCustomer = await this.customerRepository.save(customer);

    await this.customerRepository
      .createQueryBuilder('customer')
      .leftJoinAndSelect('customer.user', 'user')
      .where('customer.id = :id', { id: savedCustomer.id })
      .getOne();

    await this.auditLogsService.create({
      userId: savedUser.id,
      customerId: savedCustomer.id,
      action: 'customer_created',
      entityType: 'customer',
      entityId: savedCustomer.id,
    });

    return await this.customerRepository.findOne({
      where: { id: savedCustomer.id },
      relations: ['user'],
    });
  }

  async findAll(pagination: PaginationDto, search?: string) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const queryBuilder = this.customerRepository
      .createQueryBuilder('customer')
      .leftJoinAndSelect('customer.user', 'user')
      .where('customer.deletedAt IS NULL');

    if (search) {
      queryBuilder.andWhere(
        '(customer.name ILIKE :search OR user.email ILIKE :search OR customer.phone ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [customers, total] = await queryBuilder
      .orderBy('customer.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      customers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const customer = await this.customerRepository.findOne({
      where: { id, deletedAt: IsNull() },
      relations: ['user'],
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async findByUserId(userId: number) {
    return this.customerRepository.findOne({
      where: { userId, deletedAt: IsNull() },
    });
  }

  async update(id: number, data: UpdateCustomerDto, userId?: number) {
    const customer = await this.findOne(id);

    Object.assign(customer, {
      name: data.name,
      phone: data.phone,
    });

    const updated = await this.customerRepository.save(customer);

    await this.auditLogsService.create({
      userId,
      customerId: id,
      action: 'customer_updated',
      entityType: 'customer',
      entityId: id,
      oldValue: customer,
      newValue: updated,
    });

    return await this.customerRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async remove(id: number, userId?: number) {
    const customer = await this.findOne(id);

    customer.deletedAt = new Date();
    await this.customerRepository.save(customer);

    if (customer.user) {
      customer.user.deletedAt = new Date();
      await this.userRepository.save(customer.user);
    }

    await this.auditLogsService.create({
      userId,
      customerId: id,
      action: 'customer_deleted',
      entityType: 'customer',
      entityId: id,
    });

    return { success: true, message: 'Customer deleted successfully' };
  }
}
