import { Module } from '@nestjs/common';
import { SdkApiController, SdkSubscriptionController } from './sdk-api.controller';
import { SdkApiService } from './sdk-api.service';
import { ApiKeysModule } from '../api-keys/api-keys.module';
import { AuthModule } from '../auth/auth.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { CustomersModule } from '../customers/customers.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  controllers: [SdkApiController, SdkSubscriptionController],
  providers: [SdkApiService],
  imports: [
    ApiKeysModule,
    AuthModule,
    SubscriptionsModule,
    CustomersModule,
    AuditLogsModule,
  ],
})
export class SdkApiModule {}

