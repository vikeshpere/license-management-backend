import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  Body,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SubscriptionsService } from './subscriptions.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { SubscriptionsQueryDto } from './dto/subscriptions-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../database/entities/user.entity';
import { SubscriptionStatus } from '../database/entities/subscription.entity';
import { AssignSubscriptionDto } from './dto';

@ApiTags('Subscription Management', 'Admin')
@Controller('v1/admin/subscriptions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth('JWT-auth')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get()
  @ApiOperation({ summary: 'List all subscriptions' })
  @ApiResponse({ status: 200, description: 'Subscriptions retrieved successfully' })
  findAll(@Query() query: SubscriptionsQueryDto) {
    const { status, ...pagination } = query;
    return this.subscriptionsService.findAll(pagination, status);
  }

  @Post(':id/approve')
  @ApiOperation({ summary: 'Approve subscription request' })
  @ApiResponse({ status: 200, description: 'Subscription approved successfully' })
  approve(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.subscriptionsService.approveSubscription(+id, user.userId);
  }

  @Post('customers/:customer_id/assign-subscription')
  @ApiOperation({ summary: 'Assign subscription to customer' })
  @ApiResponse({ status: 200, description: 'Subscription assigned successfully' })
  assign(
    @Param('customer_id') customerId: string,
    @Body() dto: AssignSubscriptionDto,
    @CurrentUser() user: any,
  ) {
    return this.subscriptionsService.assignSubscription(+customerId, dto.pack_id, user.userId);
  }
}

