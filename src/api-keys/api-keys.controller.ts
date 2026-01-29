import { Controller, Get, Req, UseGuards, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { ApiKeysService } from './api-keys.service';
import { AuthGuard } from '../auth/auth.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('API Keys')
@ApiBearerAuth()
@Controller('api-keys')
export class ApiKeysController {
  constructor(private readonly apiKeysService: ApiKeysService) {}

  @Get('me')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get my API key' })
  @ApiResponse({ status: 200, description: 'API key retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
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
