import { Module } from '@nestjs/common';
import { PdfService } from './pdf-generator.service';
import { PdfController } from './pdf-generator.controller';
import { AuthModule } from '../auth/auth.module';


@Module({
    imports:[AuthModule],
    controllers: [PdfController],
    providers: [PdfService],
    exports: [PdfService],
})
export class PdfGeneratorModule {}
