import { Module } from '@nestjs/common';
import { PdfService } from './pdf-generator.service';
import { PdfController } from './pdf-generator.controller';
import { AuthModule } from '../auth/auth.module';
import { ApiKeysModule } from '../api-keys/api-keys.module';


@Module({
    imports:[AuthModule, ApiKeysModule],
    controllers: [PdfController],
    providers: [PdfService],
    exports: [PdfService],
})
export class PdfGeneratorModule {}
