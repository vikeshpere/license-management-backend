import { IsString, IsNumber, IsOptional, Min, Max, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateSubscriptionPackDto {
  @ApiProperty({ example: 'Premium Plan' })
  @IsString()
  @MinLength(1)
  name: string;

  @ApiProperty({ example: 'Full access to all features', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'premium-plan' })
  @IsString()
  @MinLength(1)
  sku: string;

  @ApiProperty({ example: 29.99 })
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  price: number;

  @ApiProperty({ example: 12, minimum: 1, maximum: 12 })
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  @Max(12)
  validityMonths: number;
}

