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
import { SubscriptionPacksService } from './subscription-packs.service';
import { CreateSubscriptionPackDto, UpdateSubscriptionPackDto } from './dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../database/entities/user.entity';

@ApiTags('Subscription Pack Management', 'Admin')
@Controller('v1/admin/subscription-packs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth('JWT-auth')
export class SubscriptionPacksController {
  constructor(private readonly subscriptionPacksService: SubscriptionPacksService) {}

  @Post()
  @ApiOperation({ summary: 'Create subscription pack' })
  @ApiResponse({ status: 201, description: 'Pack created successfully' })
  create(
    @Body() createDto: CreateSubscriptionPackDto,
    @CurrentUser() user: any,
  ) {
    return this.subscriptionPacksService.create(createDto, user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'List subscription packs' })
  @ApiResponse({ status: 200, description: 'Packs retrieved successfully' })
  findAll(@Query() pagination: PaginationDto) {
    return this.subscriptionPacksService.findAll(pagination);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update subscription pack' })
  @ApiResponse({ status: 200, description: 'Pack updated successfully' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateSubscriptionPackDto,
    @CurrentUser() user: any,
  ) {
    return this.subscriptionPacksService.update(+id, updateDto, user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete subscription pack' })
  @ApiResponse({ status: 200, description: 'Pack deleted successfully' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.subscriptionPacksService.remove(+id, user.userId);
  }
}

