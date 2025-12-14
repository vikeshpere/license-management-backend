// This service is deprecated - replaced by TypeORM
// Keeping for backward compatibility during migration
import { Injectable } from '@nestjs/common';

@Injectable()
export class PrismaService {
  // This service is no longer used
  // All database operations now use TypeORM repositories
}
