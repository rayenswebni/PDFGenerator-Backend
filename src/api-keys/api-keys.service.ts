// src/api-keys/api-keys.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { randomBytes } from 'crypto';

@Injectable()
export class ApiKeysService {
  constructor(private prisma: PrismaService) {}

  async getOrCreateForUser(clerkUserId: string) {
    const existing = await this.prisma.apiKey.findUnique({
      where: { clerkUserId },
    });

    if (existing) {
      return existing;
    }

    const key = randomBytes(32).toString('hex');
    return this.prisma.apiKey.create({
      data: {
        clerkUserId,
        key,
      },
    });
  }

  async validateApiKey(key: string) {
    const apiKey = await this.prisma.apiKey.findUnique({
      where: { key },
    });

    if (!apiKey || !apiKey.isActive) {
      throw new UnauthorizedException('Invalid API key');
    }

    // Check rate limit
    await this.checkRateLimit(apiKey.id, apiKey.rateLimit);

    // Update usage stats
    await this.updateUsageStats(apiKey.id);

    return apiKey;
  }

  private async checkRateLimit(apiKeyId: string, rateLimit: number): Promise<void> {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    
    const recentUsage = await this.prisma.pdfLog.count({
      where: {
        apiKeyId,
        createdAt: { gte: oneHourAgo },
      },
    });

    if (recentUsage >= rateLimit) {
      throw new UnauthorizedException(
        `Rate limit exceeded. Maximum ${rateLimit} requests per hour.`
      );
    }
  }

  private async updateUsageStats(apiKeyId: string): Promise<void> {
    await this.prisma.apiKey.update({
      where: { id: apiKeyId },
      data: {
        usageCount: { increment: 1 },
        lastUsedAt: new Date(),
      },
    });
  }
}