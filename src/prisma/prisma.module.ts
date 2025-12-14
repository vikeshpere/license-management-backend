// This module is replaced by DatabaseModule (TypeORM)
// Keeping for backward compatibility during migration
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  // PrismaModule is deprecated - use DatabaseModule instead
})
export class PrismaModule {}

