import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Customer } from '../database/entities/customer.entity';
import { UserRole } from '../database/entities/user.entity';
import { UsersService } from '../users/users.service';
import { CustomersService } from '../customers/customers.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    private usersService: UsersService,
    private customersService: CustomersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private auditLogsService: AuditLogsService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (!user || user.deletedAt) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { passwordHash, ...result } = user;
    return result;
  }

  async adminLogin(email: string, password: string, ipAddress?: string, userAgent?: string) {
    const user = await this.validateUser(email, password);
    
    if (user.role !== UserRole.ADMIN) {
      throw new UnauthorizedException('Admin access required');
    }

    const payload = { email: user.email, sub: user.id, role: user.role };
    // JwtModule already has expiresIn configured
    const token = this.jwtService.sign(payload);

    await this.auditLogsService.create({
      userId: user.id,
      action: 'admin_login',
      entityType: 'user',
      entityId: user.id,
      ipAddress,
      userAgent,
    });

    return {
      success: true,
      token,
      email: user.email,
      expires_in: parseInt(this.configService.get<string>('JWT_EXPIRES_IN') || '3600', 10),
    };
  }

  async customerLogin(email: string, password: string, ipAddress?: string, userAgent?: string) {
    const user = await this.validateUser(email, password);
    
    if (user.role !== UserRole.CUSTOMER) {
      throw new UnauthorizedException('Customer access required');
    }

    const customer = await this.customersService.findByUserId(user.id);
    if (!customer || customer.deletedAt) {
      throw new UnauthorizedException('Customer account not found');
    }

    const payload = { email: user.email, sub: user.id, role: user.role };
    // JwtModule already has expiresIn configured
    const token = this.jwtService.sign(payload);

    await this.auditLogsService.create({
      userId: user.id,
      customerId: customer.id,
      action: 'customer_login',
      entityType: 'user',
      entityId: user.id,
      ipAddress,
      userAgent,
    });

    return {
      success: true,
      token,
      name: customer.name,
      phone: customer.phone,
      expires_in: parseInt(this.configService.get<string>('JWT_EXPIRES_IN') || '3600', 10),
    };
  }

  async customerSignup(
    email: string,
    password: string,
    name: string,
    phone: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.usersService.create({
      email,
      passwordHash,
      role: UserRole.CUSTOMER,
    });

    // Create customer record directly since user already exists
    const customer = this.customerRepository.create({
      userId: user.id,
      name,
      phone,
    });
    const savedCustomer = await this.customerRepository.save(customer);

    const payload = { email: user.email, sub: user.id, role: user.role };
    // JwtModule already has expiresIn configured
    const token = this.jwtService.sign(payload);

    await this.auditLogsService.create({
      userId: user.id,
      customerId: savedCustomer.id,
      action: 'customer_signup',
      entityType: 'customer',
      entityId: savedCustomer.id,
      ipAddress,
      userAgent,
    });

    return {
      success: true,
      message: 'Account created successfully',
      token,
      name: savedCustomer.name,
      phone: savedCustomer.phone,
      expires_in: parseInt(this.configService.get<string>('JWT_EXPIRES_IN') || '3600', 10),
    };
  }
}

