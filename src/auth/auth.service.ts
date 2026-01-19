 import { Injectable } from '@nestjs/common';
 import { verifyToken } from '@clerk/backend';

 @Injectable()
 export class AuthService {
   private readonly secretKey: string;
   private readonly jwtKey: string;
   private readonly authorizedParties?: string[];

   constructor() {
     if (!process.env.CLERK_SECRET_KEY) {
       throw new Error('Missing CLERK_SECRET_KEY');
     }
     if (!process.env.CLERK_JWT_PUBLIC_KEY) {
       throw new Error('Missing CLERK_JWT_PUBLIC_KEY');
     }

     this.secretKey = process.env.CLERK_SECRET_KEY;
     this.jwtKey = this.normalizeJwtKey(process.env.CLERK_JWT_PUBLIC_KEY);

     this.authorizedParties = process.env.FRONTEND_URL
       ? process.env.FRONTEND_URL.split(',').map((s) => s.trim())
       : undefined;
   }

   async verifySessionToken(token: string): Promise<unknown> {
     const payload = await verifyToken(token, {
       secretKey: this.secretKey,
       jwtKey: this.jwtKey,
       authorizedParties: this.authorizedParties,
     });

     return payload;
   }


   //trmove if possible
   private normalizeJwtKey(jwtKey: string): string {
     const trimmed = jwtKey.trim();
     const withNewlines = trimmed.replace(/\\n/g, '\n');

     if (withNewlines.includes('BEGIN PUBLIC KEY')) {
       return withNewlines;
     }

     return `-----BEGIN PUBLIC KEY-----\n${withNewlines}\n-----END PUBLIC KEY-----`;
   }
 }

