import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { ApiKeysService } from '../api-keys/api-keys.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { CustomersService } from '../customers/customers.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class SdkApiService {
  constructor(
    private authService: AuthService,
    private apiKeysService: ApiKeysService,
    private subscriptionsService: SubscriptionsService,
    private customersService: CustomersService,
    private auditLogsService: AuditLogsService,
  ) {}

  async sdkLogin(email: string, password: string, ipAddress?: string, userAgent?: string) {
    const user = await this.authService.validateUser(email, password);
    
    if (user.role !== 'customer' && user.role !== 'CUSTOMER') {
      throw new Error('SDK access is only available for customers');
    }

    const customer = await this.customersService.findByUserId(user.id);
    if (!customer || customer.deletedAt) {
      throw new Error('Customer account not found');
    }

    // Generate or get API key
    const apiKey = await this.apiKeysService.generateApiKey(user.id);

    await this.auditLogsService.create({
      userId: user.id,
      customerId: customer.id,
      action: 'sdk_login',
      entityType: 'api_key',
      ipAddress,
      userAgent,
    });

    return {
      success: true,
      api_key: apiKey,
      name: customer.name,
      phone: customer.phone,
      expires_in: 31536000, // 1 year in seconds
    };
  }
}

