import { Module } from '@nestjs/common';
import { SoloTodoModule } from '../solotodo/solotodo.module.js';
import { QuotesController } from './quotes.controller.js';
import { QuotesService } from './quotes.service.js';

@Module({
  imports: [SoloTodoModule],
  controllers: [QuotesController],
  providers: [QuotesService],
})
export class QuotesModule {}
