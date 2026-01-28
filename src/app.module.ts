import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { TemplatesModule } from './Templates/templates.module';
import { PdfController } from './pdf-generator/pdf-generator.controller';
import { PdfService } from './pdf-generator/pdf-generator.service';
import { PdfGeneratorModule } from './pdf-generator/pdf-generator.module';
import { ApiKeysModule } from './api-keys/api-keys.module';



@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    //Global module
    PrismaModule,
    //clerk auth module
    AuthModule,
    //template CRUD module
    TemplatesModule,
    //pdf generator module
    PdfGeneratorModule,
    ApiKeysModule,
    
  ],
  controllers: [AppController, PdfController],
  providers: [AppService, PdfService],
})
export class AppModule {}
