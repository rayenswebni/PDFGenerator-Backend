import {
   CanActivate,
   ExecutionContext,
   Injectable,
   UnauthorizedException,
 } from '@nestjs/common';
 import type { Request } from 'express';
 import { AuthService } from './auth.service';

 @Injectable()
 export class AuthGuard implements CanActivate {
   constructor(private readonly authService: AuthService) {}

   async canActivate(context: ExecutionContext): Promise<boolean> {
     const request = context.switchToHttp().getRequest<Request>();
     const token = this.extractBearerToken(request);

     if (!token) {
       throw new UnauthorizedException('Missing bearer token');
     }

     try {
       const payload = await this.authService.verifySessionToken(token);
       (request as any).user = payload;
       return true;
     } catch {
       throw new UnauthorizedException('Invalid token');
     }
   }

   private extractBearerToken(request: Request): string | null {
     const header = request.headers.authorization;
     if (!header) return null;

     const [type, token] = header.split(' ');
     if (type !== 'Bearer' || !token) return null;
     return token;
   }
 }

