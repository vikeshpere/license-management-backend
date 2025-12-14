import { IsOptional, IsIn } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class SubscriptionHistoryQueryDto extends PaginationDto {
  @IsOptional()
  @IsIn(['asc', 'desc'], { message: 'sort must be either "asc" or "desc"' })
  sort?: 'asc' | 'desc';
}

