import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SubscriptionPacksService } from './subscription-packs.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../database/entities/user.entity';

@ApiTags('Subscription Packs', 'Customer')
@Controller('v1/customer/subscription-packs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CUSTOMER)
@ApiBearerAuth('JWT-auth')
export class CustomerSubscriptionPacksController {
  constructor(private readonly subscriptionPacksService: SubscriptionPacksService) {}

  @Get()
  @ApiOperation({ summary: 'List available subscription packs' })
  @ApiResponse({ status: 200, description: 'Packs retrieved successfully' })
  findAll(@Query() pagination: PaginationDto) {
    return this.subscriptionPacksService.findAll(pagination);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get subscription pack details' })
  @ApiResponse({ status: 200, description: 'Pack details retrieved' })
  @ApiResponse({ status: 404, description: 'Pack not found' })
  findOne(@Param('id') id: string) {
    return this.subscriptionPacksService.findOne(+id);
  }
}

