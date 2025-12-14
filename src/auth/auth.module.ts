import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { CustomersModule } from '../customers/customers.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { Customer } from '../database/entities/customer.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Customer]),
    UsersModule,
    CustomersModule,
    AuditLogsModule,
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const expiresIn = configService.get<string>('JWT_EXPIRES_IN') || '3600s';
        // Ensure expiresIn is in the correct format (e.g., '3600s', '1h', '24h')
        const normalizedExpiresIn = expiresIn.endsWith('s') || expiresIn.endsWith('h') || expiresIn.endsWith('d') 
          ? expiresIn 
          : `${expiresIn}s`;
        
        return {
          secret: configService.get<string>('JWT_SECRET'),
          signOptions: {
            expiresIn: normalizedExpiresIn,
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LocalStrategy],
  exports: [AuthService],
})
export class AuthModule {}

