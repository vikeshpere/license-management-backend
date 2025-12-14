import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionsController } from './subscriptions.controller';
import { CustomerSubscriptionsController } from './customer-subscriptions.controller';
import { Subscription } from '../database/entities/subscription.entity';
import { SubscriptionPack } from '../database/entities/subscription-pack.entity';
import { Customer } from '../database/entities/customer.entity';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { SubscriptionPacksModule } from '../subscription-packs/subscription-packs.module';
import { CustomersModule } from '../customers/customers.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Subscription, SubscriptionPack, Customer]),
    AuditLogsModule,
    SubscriptionPacksModule,
    forwardRef(() => CustomersModule),
  ],
  controllers: [SubscriptionsController, CustomerSubscriptionsController],
  providers: [SubscriptionsService],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}

