import { Injectable } from '@nestjs/common';
import { SoloTodoService } from '../solotodo/solotodo.service.js';
import { mapQuoteComponent } from './quotes.mapper.js';
import { sumSubtotals } from './quotes.pricing.js';
import type { CreateQuote } from './quotes.schemas.js';
import type { QuoteComponentResult, QuoteResponse } from './quotes.types.js';

@Injectable()
export class QuotesService {
  constructor(private readonly soloTodo: SoloTodoService) {}

  async create(input: CreateQuote): Promise<QuoteResponse> {
    const components: QuoteComponentResult[] = [];
    const concurrency = 3;

    for (let index = 0; index < input.components.length; index += concurrency) {
      const batch = input.components.slice(index, index + concurrency);
      const results = await Promise.all(
        batch.map(async (requested): Promise<QuoteComponentResult> => {
          const selected = await this.soloTodo.findComponent(
            requested.type,
            requested.search,
          );
          return mapQuoteComponent(requested, selected);
        }),
      );
      components.push(...results);
    }

    const subtotals = components.flatMap((component) =>
      component.subtotals ? [component.subtotals] : [],
    );
    const complete =
      components.length > 0 &&
      components.every((component) => component.status === 'matched') &&
      subtotals.length === components.length;

    const totals = subtotals.length > 0 ? sumSubtotals(subtotals) : null;

    return {
      components,
      complete: complete && totals !== null,
      totals,
    };
  }
}
