import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { TemplatesModule } from './Templates/templates.module';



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
    
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
