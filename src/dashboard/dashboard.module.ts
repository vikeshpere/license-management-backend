import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Customer } from '../database/entities/customer.entity';
import { Subscription } from '../database/entities/subscription.entity';
import { AuditLog } from '../database/entities/audit-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Customer, Subscription, AuditLog]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}

