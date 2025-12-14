import { IsOptional, IsEnum } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { SubscriptionStatus } from '../../database/entities/subscription.entity';

export class SubscriptionsQueryDto extends PaginationDto {
  @IsOptional()
  @IsEnum(SubscriptionStatus, { message: 'status must be a valid subscription status' })
  status?: SubscriptionStatus;
}

