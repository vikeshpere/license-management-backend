import {
  Controller,
  Get,
  Post,
  Delete,
  Query,
  Body,
  UseGuards,
  Request,
  Ip,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiSecurity } from '@nestjs/swagger';
import { SdkApiService } from './sdk-api.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { CustomersService } from '../customers/customers.service';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CustomerLoginDto } from '../auth/dto';

@ApiTags('SDK Authentication', 'SDK')
@Controller('sdk')
export class SdkApiController {
  constructor(
    private sdkApiService: SdkApiService,
    private subscriptionsService: SubscriptionsService,
    private customersService: CustomersService,
  ) {}

  @Public()
  @Post('auth/login')
  @ApiOperation({ summary: 'SDK authentication' })
  @ApiResponse({ status: 200, description: 'Authentication successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async sdkLogin(
    @Body() loginDto: CustomerLoginDto,
    @Ip() ipAddress: string,
    @Request() req: any,
  ) {
    return this.sdkApiService.sdkLogin(
      loginDto.email,
      loginDto.password,
      ipAddress,
      req.headers['user-agent'],
    );
  }
}

@ApiTags('SDK Subscription', 'SDK')
@Controller('sdk/v1/subscription')
@UseGuards(ApiKeyGuard)
@ApiSecurity('api-key')
export class SdkSubscriptionController {
  constructor(
    private subscriptionsService: SubscriptionsService,
    private customersService: CustomersService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get current subscription (SDK)' })
  @ApiResponse({ status: 200, description: 'Current subscription retrieved' })
  @ApiResponse({ status: 404, description: 'No active subscription found' })
  async getCurrentSubscription(@CurrentUser() user: any) {
    const customer = await this.customersService.findByUserId(user.userId);
    if (!customer) {
      throw new Error('Customer not found');
    }
    return this.subscriptionsService.getCustomerSubscription(customer.id);
  }

  @Post()
  @ApiOperation({ summary: 'Request new subscription (SDK)' })
  @ApiResponse({ status: 201, description: 'Subscription request submitted' })
  async requestSubscription(
    @Body() dto: { pack_sku: string },
    @CurrentUser() user: any,
  ) {
    const customer = await this.customersService.findByUserId(user.userId);
    if (!customer) {
      throw new Error('Customer not found');
    }
    return this.subscriptionsService.requestSubscription(customer.id, dto.pack_sku, user.userId);
  }

  @Delete()
  @ApiOperation({ summary: 'Deactivate current subscription (SDK)' })
  @ApiResponse({ status: 200, description: 'Subscription deactivated successfully' })
  async deactivateSubscription(@CurrentUser() user: any) {
    const customer = await this.customersService.findByUserId(user.userId);
    if (!customer) {
      throw new Error('Customer not found');
    }
    const active = await this.subscriptionsService.getActiveSubscription(customer.id);
    if (!active) {
      throw new Error('No active subscription found');
    }
    return this.subscriptionsService.deactivateSubscription(active.id, customer.id, user.userId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get subscription history (SDK)' })
  @ApiResponse({ status: 200, description: 'Subscription history retrieved' })
  async getHistory(
    @Query() pagination: PaginationDto,
    @Query('sort') sort: 'asc' | 'desc' = 'desc',
    @CurrentUser() user: any,
  ) {
    const customer = await this.customersService.findByUserId(user.userId);
    if (!customer) {
      throw new Error('Customer not found');
    }
    return this.subscriptionsService.getSubscriptionHistory(customer.id, pagination, sort);
  }
}

