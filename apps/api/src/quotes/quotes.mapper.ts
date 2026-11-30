import { SOLOTODO_CLP_CURRENCY_ID } from '../solotodo/solotodo.constants.js';
import type { SoloTodoProductEntry } from '../solotodo/solotodo.types.js';
import type { CreateQuote } from './quotes.schemas.js';
import type { QuoteComponentResult } from './quotes.types.js';
import { calculateSubtotals } from './quotes.pricing.js';

export function mapQuoteComponent(
  requested: CreateQuote['components'][number],
  selected: SoloTodoProductEntry | null,
): QuoteComponentResult {
  const clpPrice = selected?.metadata.prices_per_currency.find(
    (price) => price.currency_id === SOLOTODO_CLP_CURRENCY_ID,
  );
  const prices = clpPrice
    ? {
        normalPrice: clpPrice.normal_price,
        offerPrice: clpPrice.offer_price,
      }
    : null;
  const subtotals = prices
    ? calculateSubtotals(prices, requested.quantity)
    : null;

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
          url: `https://www.solotodo.cl/products/${selected.product.id}`,
        }
      : null,
    prices: subtotals ? prices : null,
    subtotals,
  };
}
