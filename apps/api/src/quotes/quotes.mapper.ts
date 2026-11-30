import type { SoloTodoProductEntry } from '../solotodo/solotodo.types.js';
import type { CreateQuote } from './quotes.schemas.js';
import type { QuoteComponentResult } from './quotes.types.js';

export function mapQuoteComponent(
  requested: CreateQuote['components'][number],
  selected: SoloTodoProductEntry | null,
): QuoteComponentResult {
  return {
    type: requested.type,
    search: requested.search,
    quantity: requested.quantity,
    status: selected ? 'matched' : 'not_found',
    product: selected
      ? {
          id: selected.product.id,
          name: selected.product.name,
          imageUrl: selected.product.picture_url,
        }
      : null,
    prices:
      selected?.metadata.prices_per_currency.map((price) => ({
        currencyId: price.currency_id,
        normalPrice: price.normal_price,
        offerPrice: price.offer_price,
      })) ?? [],
  };
}
