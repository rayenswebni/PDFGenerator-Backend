import { Controller, Get, Req, UseGuards, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { ApiKeysService } from './api-keys.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('api-keys')
export class ApiKeysController {
  constructor(private readonly apiKeysService: ApiKeysService) {}

  @Get('me')
  @UseGuards(AuthGuard)
  async getMyApiKey(@Req() req: Request) {
    const clerkUserId = (req as any)?.user?.sub;
    if (!clerkUserId) {
      throw new UnauthorizedException('Missing user context');
    }

    const apiKey = await this.apiKeysService.getOrCreateForUser(clerkUserId);
    return {
      apiKey: apiKey.key,
    };
  }
}
