import { Module } from '@nestjs/common';
import { SoloTodoModule } from '../solotodo/solotodo.module.js';
import { QuotesController } from './quotes.controller.js';
import { QuotesService } from './quotes.service.js';
import { QuotesExtractionService } from './quotes-extraction.service.js';

@Module({
  imports: [SoloTodoModule],
  controllers: [QuotesController],
  providers: [QuotesService, QuotesExtractionService],
})
export class QuotesModule {}
