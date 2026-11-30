import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import {
  createQuoteSchema,
  extractQuoteSchema,
  type CreateQuote,
  type ExtractQuote,
  type ExtractedQuote,
} from './quotes.schemas.js';
import { QuotesExtractionService } from './quotes-extraction.service.js';
import { QuotesService } from './quotes.service.js';
import type { QuoteResponse } from './quotes.types.js';

@Controller('quotes')
export class QuotesController {
  constructor(
    private readonly quotes: QuotesService,
    private readonly extraction: QuotesExtractionService,
  ) {}

  @Post('extract')
  @HttpCode(200)
  extract(
    @Body({ schema: extractQuoteSchema }) body: ExtractQuote,
  ): Promise<ExtractedQuote> {
    return this.extraction.extract(body);
  }

  @Post()
  @HttpCode(200)
  create(
    @Body({ schema: createQuoteSchema }) body: CreateQuote,
  ): Promise<QuoteResponse> {
    return this.quotes.create(body);
  }
}
