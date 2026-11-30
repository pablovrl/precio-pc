import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { createQuoteSchema, type CreateQuote } from './quotes.schemas.js';
import { QuotesService } from './quotes.service.js';
import type { QuoteResponse } from './quotes.types.js';

@Controller('quotes')
export class QuotesController {
  constructor(private readonly quotes: QuotesService) {}

  @Post()
  @HttpCode(200)
  create(
    @Body({ schema: createQuoteSchema }) body: CreateQuote,
  ): Promise<QuoteResponse> {
    return this.quotes.create(body);
  }
}
