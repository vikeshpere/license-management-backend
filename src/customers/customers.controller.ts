import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { CreateCustomerDto, UpdateCustomerDto, CustomersQueryDto } from './dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../database/entities/user.entity';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { AssignSubscriptionDto } from '../subscriptions/dto';
import { Inject, forwardRef } from '@nestjs/common';

@ApiTags('Customer Management', 'Admin')
@Controller('v1/admin/customers')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth('JWT-auth')
export class CustomersController {
  constructor(
    private readonly customersService: CustomersService,
    @Inject(forwardRef(() => SubscriptionsService))
    private readonly subscriptionsService: SubscriptionsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create customer' })
  @ApiResponse({ status: 201, description: 'Customer created successfully' })
  create(
    @Body() createCustomerDto: CreateCustomerDto,
    @CurrentUser() user: any,
  ) {
    return this.customersService.create(createCustomerDto);
  }

  @Get()
  @ApiOperation({ summary: 'List customers' })
  @ApiResponse({ status: 200, description: 'Customers retrieved successfully' })
  findAll(@Query() query: CustomersQueryDto) {
    const { search, ...pagination } = query;
    return this.customersService.findAll(pagination, search);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer details' })
  @ApiResponse({ status: 200, description: 'Customer details retrieved' })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  findOne(@Param('id') id: string) {
    return this.customersService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update customer' })
  @ApiResponse({ status: 200, description: 'Customer updated successfully' })
  update(
    @Param('id') id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
    @CurrentUser() user: any,
  ) {
    return this.customersService.update(+id, updateCustomerDto, user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete customer' })
  @ApiResponse({ status: 200, description: 'Customer deleted successfully' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.customersService.remove(+id, user.userId);
  }

  @Post(':id/assign-subscription')
  @ApiOperation({ summary: 'Assign subscription to customer' })
  @ApiResponse({ status: 200, description: 'Subscription assigned successfully' })
  assignSubscription(
    @Param('id') customerId: string,
    @Body() dto: AssignSubscriptionDto,
    @CurrentUser() user: any,
  ) {
    return this.subscriptionsService.assignSubscription(+customerId, dto.pack_id, user.userId);
  }
}

