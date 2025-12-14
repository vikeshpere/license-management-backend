import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { SubscriptionPack } from '../database/entities/subscription-pack.entity';
import { CreateSubscriptionPackDto, UpdateSubscriptionPackDto } from './dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class SubscriptionPacksService {
  constructor(
    @InjectRepository(SubscriptionPack)
    private packRepository: Repository<SubscriptionPack>,
    private auditLogsService: AuditLogsService,
  ) {}

  async create(data: CreateSubscriptionPackDto, userId?: number) {
    const existing = await this.packRepository.findOne({
      where: { sku: data.sku },
    });

    if (existing) {
      throw new BadRequestException('SKU already exists');
    }

    if (data.validityMonths < 1 || data.validityMonths > 12) {
      throw new BadRequestException('Validity months must be between 1 and 12');
    }

    const pack = this.packRepository.create({
      name: data.name,
      description: data.description,
      sku: data.sku,
      price: data.price,
      validityMonths: data.validityMonths,
    });
    const savedPack = await this.packRepository.save(pack);

    await this.auditLogsService.create({
      userId,
      action: 'subscription_pack_created',
      entityType: 'subscription_pack',
      entityId: savedPack.id,
      newValue: savedPack,
    });

    return savedPack;
  }

  async findAll(pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const [packs, total] = await this.packRepository.findAndCount({
      where: { deletedAt: IsNull() },
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      packs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const pack = await this.packRepository.findOne({
      where: { id, deletedAt: IsNull() },
    });

    if (!pack) {
      throw new NotFoundException('Subscription pack not found');
    }

    return pack;
  }

  async findBySku(sku: string) {
    return this.packRepository.findOne({
      where: { sku, deletedAt: IsNull() },
    });
  }

  async update(id: number, data: UpdateSubscriptionPackDto, userId?: number) {
    const pack = await this.findOne(id);

    if (data.validityMonths && (data.validityMonths < 1 || data.validityMonths > 12)) {
      throw new BadRequestException('Validity months must be between 1 and 12');
    }

    if (data.sku && data.sku !== pack.sku) {
      const existing = await this.packRepository.findOne({
        where: { sku: data.sku },
      });
      if (existing) {
        throw new BadRequestException('SKU already exists');
      }
    }

    Object.assign(pack, {
      name: data.name,
      description: data.description,
      sku: data.sku,
      price: data.price,
      validityMonths: data.validityMonths,
    });

    const updated = await this.packRepository.save(pack);

    await this.auditLogsService.create({
      userId,
      action: 'subscription_pack_updated',
      entityType: 'subscription_pack',
      entityId: id,
      oldValue: pack,
      newValue: updated,
    });

    return updated;
  }

  async remove(id: number, userId?: number) {
    const pack = await this.findOne(id);

    pack.deletedAt = new Date();
    await this.packRepository.save(pack);

    await this.auditLogsService.create({
      userId,
      action: 'subscription_pack_deleted',
      entityType: 'subscription_pack',
      entityId: id,
    });

    return { success: true, message: 'Subscription pack deleted successfully' };
  }
}
