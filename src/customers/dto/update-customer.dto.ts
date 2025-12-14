import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCustomerDto {
  @ApiProperty({ example: 'Jane Smith Updated', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: '+1987654321', required: false })
  @IsOptional()
  @IsString()
  phone?: string;
}

