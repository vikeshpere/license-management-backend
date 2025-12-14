import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from './entities/user.entity';
import { Customer } from './entities/customer.entity';
import { SubscriptionPack } from './entities/subscription-pack.entity';
import { Subscription } from './entities/subscription.entity';
import { ApiKey } from './entities/api-key.entity';
import { AuditLog } from './entities/audit-log.entity';

config();

const databaseUrl = process.env.DATABASE_URL;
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

export const AppDataSource = new DataSource({
  type: 'postgres',
  host,
  port,
  username,
  password,
  database,
  schema,
  entities: [User, Customer, SubscriptionPack, Subscription, ApiKey, AuditLog],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false, // Never use in production
  logging: process.env.NODE_ENV === 'development',
});
