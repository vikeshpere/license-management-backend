import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { User } from './entities/user.entity';
import { Customer } from './entities/customer.entity';
import { SubscriptionPack } from './entities/subscription-pack.entity';
import { Subscription } from './entities/subscription.entity';
import { ApiKey } from './entities/api-key.entity';
import { AuditLog } from './entities/audit-log.entity';

async function createDatabaseIfNotExists(configService: ConfigService) {
  const databaseUrl = configService.get<string>('DATABASE_URL');
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not defined in environment variables');
  }

  // Parse DATABASE_URL
  const url = new URL(databaseUrl);
  const username = url.username;
  const password = url.password;
  const host = url.hostname;
  const port = parseInt(url.port) || 5432;
  const database = url.pathname.slice(1).split('?')[0];
  const schema = url.searchParams.get('schema') || 'public';

  // Connect to default 'postgres' database to check/create target database
  const adminDataSource = new DataSource({
    type: 'postgres',
    host,
    port,
    username,
    password,
    database: 'postgres', // Connect to default database
  });

  try {
    await adminDataSource.initialize();
    
    // Check if database exists
    const result = await adminDataSource.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [database]
    );

    if (result.length === 0) {
      // Database doesn't exist, create it
      await adminDataSource.query(`CREATE DATABASE "${database}"`);
      console.log(`Database "${database}" created successfully`);
    } else {
      console.log(`Database "${database}" already exists`);
    }

    await adminDataSource.destroy();
  } catch (error) {
    console.error('Error creating database:', error.message);
    // Continue anyway - might be a permissions issue or database already exists
  }

  // Return configuration for the target database
  return {
    type: 'postgres',
    host,
    port,
    username,
    password,
    database,
    schema,
    entities: [User, Customer, SubscriptionPack, Subscription, ApiKey, AuditLog],
    synchronize: configService.get<string>('NODE_ENV') === 'development',
    logging: configService.get<string>('NODE_ENV') === 'development',
    autoLoadEntities: true,
  };
}

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        // Create database if it doesn't exist
        await createDatabaseIfNotExists(configService);
        
        // Return configuration for TypeORM
        const databaseUrl = configService.get<string>('DATABASE_URL');
        if (!databaseUrl) {
          throw new Error('DATABASE_URL is not defined in environment variables');
        }

        const url = new URL(databaseUrl);
        const username = url.username;
        const password = url.password;
        const host = url.hostname;
        const port = parseInt(url.port) || 5432;
        const database = url.pathname.slice(1).split('?')[0];
        const schema = url.searchParams.get('schema') || 'public';

        return {
          type: 'postgres',
          host,
          port,
          username,
          password,
          database,
          schema,
          entities: [User, Customer, SubscriptionPack, Subscription, ApiKey, AuditLog],
          synchronize: configService.get<string>('NODE_ENV') === 'development',
          logging: configService.get<string>('NODE_ENV') === 'development',
          autoLoadEntities: true,
        };
      },
    }),
    TypeOrmModule.forFeature([
      User,
      Customer,
      SubscriptionPack,
      Subscription,
      ApiKey,
      AuditLog,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}

