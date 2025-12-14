import {
  Controller,
  Get,
  Post,
  Delete,
  Query,
  UseGuards,
  Body,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SubscriptionsService } from './subscriptions.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { SubscriptionHistoryQueryDto } from './dto/subscription-history-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../database/entities/user.entity';
import { RequestSubscriptionDto } from './dto';
import { CustomersService } from '../customers/customers.service';

@ApiTags('Customer Self-Service', 'Subscription')
@Controller('v1/customer')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CUSTOMER)
@ApiBearerAuth('JWT-auth')
export class CustomerSubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly customersService: CustomersService,
  ) {}

  @Get('subscription')
  @ApiOperation({ summary: "Get customer's current subscription" })
  @ApiResponse({ status: 200, description: 'Current subscription retrieved' })
  @ApiResponse({ status: 200, description: 'No subscription found (returns null)' })
  async getCurrentSubscription(@CurrentUser() user: any) {
    const customer = await this.customersService.findByUserId(user.userId);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return this.subscriptionsService.getCustomerSubscription(customer.id);
  }

  @Post('subscription')
  @ApiOperation({ summary: 'Request new subscription' })
  @ApiResponse({ status: 201, description: 'Subscription request submitted' })
  async requestSubscription(
    @Body() dto: RequestSubscriptionDto,
    @CurrentUser() user: any,
  ) {
    const customer = await this.customersService.findByUserId(user.userId);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return this.subscriptionsService.requestSubscription(customer.id, dto.sku, user.userId);
  }

  @Delete('subscription')
  @ApiOperation({ summary: 'Deactivate current subscription' })
  @ApiResponse({ status: 200, description: 'Subscription deactivated successfully' })
  async deactivateSubscription(@CurrentUser() user: any) {
    const customer = await this.customersService.findByUserId(user.userId);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    const active = await this.subscriptionsService.getActiveSubscription(customer.id);
    if (!active) {
      throw new NotFoundException('No active subscription found');
    }
    return this.subscriptionsService.deactivateSubscription(active.id, customer.id, user.userId);
  }

  @Get('subscription-history')
  @ApiOperation({ summary: 'Get subscription history' })
  @ApiResponse({ status: 200, description: 'Subscription history retrieved' })
  async getHistory(
    @Query() query: SubscriptionHistoryQueryDto,
    @CurrentUser() user: any,
  ) {
    const customer = await this.customersService.findByUserId(user.userId);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    
    const { sort = 'desc', ...pagination } = query;
    
    return this.subscriptionsService.getSubscriptionHistory(customer.id, pagination, sort);
  }
}

