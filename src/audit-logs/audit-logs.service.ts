import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../database/entities/audit-log.entity';

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async create(data: {
    userId?: number;
    customerId?: number;
    action: string;
    entityType: string;
    entityId?: number;
    oldValue?: any;
    newValue?: any;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const auditLog = this.auditLogRepository.create({
      userId: data.userId,
      customerId: data.customerId,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId,
      oldValue: data.oldValue || null,
      newValue: data.newValue || null,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
    });
    return this.auditLogRepository.save(auditLog);
  }
}
