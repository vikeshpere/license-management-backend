import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RequestSubscriptionDto {
  @ApiProperty({ example: 'premium-plan' })
  @IsString()
  @MinLength(1)
  sku: string;
}

