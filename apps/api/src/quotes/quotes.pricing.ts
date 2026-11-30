import { Decimal } from 'decimal.js';
import type { QuotePrices } from './quotes.types.js';

// Prices are serialized as decimal strings, never floating-point numbers.
export function calculateSubtotals(
  prices: QuotePrices,
  quantity: number,
): QuotePrices | null {
  try {
    const normalPrice = new Decimal(prices.normalPrice);
    const offerPrice = new Decimal(prices.offerPrice);
    if (
      !normalPrice.isFinite() ||
      !offerPrice.isFinite() ||
      normalPrice.isNegative() ||
      offerPrice.isNegative()
    ) {
      return null;
    }
    return {
      normalPrice: normalPrice.times(quantity).toFixed(),
      offerPrice: offerPrice.times(quantity).toFixed(),
    };
  } catch {
    return null;
  }
}

export function sumSubtotals(subtotals: QuotePrices[]): QuotePrices {
  let normalPrice = new Decimal(0);
  let offerPrice = new Decimal(0);
  for (const subtotal of subtotals) {
    normalPrice = normalPrice.plus(subtotal.normalPrice);
    offerPrice = offerPrice.plus(subtotal.offerPrice);
  }
  return {
    normalPrice: normalPrice.toFixed(),
    offerPrice: offerPrice.toFixed(),
  };
}
