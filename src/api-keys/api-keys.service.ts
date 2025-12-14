import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { ApiKey } from '../database/entities/api-key.entity';
import { User } from '../database/entities/user.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ApiKeysService {
  constructor(
    @InjectRepository(ApiKey)
    private apiKeyRepository: Repository<ApiKey>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async generateApiKey(userId: number): Promise<string> {
    const key = `sk-sdk-${uuidv4().replace(/-/g, '')}`;
    
    const apiKey = this.apiKeyRepository.create({
      userId,
      key,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
    });
    await this.apiKeyRepository.save(apiKey);

    return key;
  }

  async validateApiKey(key: string) {
    const apiKey = await this.apiKeyRepository.findOne({
      where: { key },
      relations: ['user'],
    });

    if (!apiKey) {
      return null;
    }

    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
      return null;
    }

    if (apiKey.user.deletedAt) {
      return null;
    }

    return {
      userId: apiKey.userId,
      user: apiKey.user,
    };
  }

  async updateLastUsed(key: string) {
    const apiKey = await this.apiKeyRepository.findOne({ where: { key } });
    if (apiKey) {
      apiKey.lastUsedAt = new Date();
      await this.apiKeyRepository.save(apiKey);
    }
  }
}
