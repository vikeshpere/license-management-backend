import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionPacksService } from './subscription-packs.service';
import { SubscriptionPacksController } from './subscription-packs.controller';
import { CustomerSubscriptionPacksController } from './customer-subscription-packs.controller';
import { SubscriptionPack } from '../database/entities/subscription-pack.entity';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SubscriptionPack]),
    AuditLogsModule,
  ],
  controllers: [SubscriptionPacksController, CustomerSubscriptionPacksController],
  providers: [SubscriptionPacksService],
  exports: [SubscriptionPacksService],
})
export class SubscriptionPacksModule {}

