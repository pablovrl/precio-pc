import type { QuotePrices } from './quotes.types.js';

function parseClpPrice(value: string): number | null {
  // Accept whole pesos, including the API's decimal notation ("127990.0").
  if (!/^\d+(?:\.0+)?$/.test(value)) {
    return null;
  }
  const price = Number(value);
  return Number.isSafeInteger(price) ? price : null;
}

function serializePrices(
  normalPrice: number,
  offerPrice: number,
): QuotePrices | null {
  if (
    !Number.isSafeInteger(normalPrice) ||
    !Number.isSafeInteger(offerPrice) ||
    normalPrice < 0 ||
    offerPrice < 0
  ) {
    return null;
  }
  return {
    normalPrice: String(normalPrice),
    offerPrice: String(offerPrice),
  };
}

export function calculateSubtotals(
  prices: QuotePrices,
  quantity: number,
): QuotePrices | null {
  const normalPrice = parseClpPrice(prices.normalPrice);
  const offerPrice = parseClpPrice(prices.offerPrice);
  if (
    normalPrice === null ||
    offerPrice === null ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1
  ) {
    return null;
  }
  return serializePrices(normalPrice * quantity, offerPrice * quantity);
}

export function sumSubtotals(subtotals: QuotePrices[]): QuotePrices | null {
  let normalPrice = 0;
  let offerPrice = 0;
  for (const subtotal of subtotals) {
    const normal = parseClpPrice(subtotal.normalPrice);
    const offer = parseClpPrice(subtotal.offerPrice);
    if (normal === null || offer === null) {
      return null;
    }
    normalPrice += normal;
    offerPrice += offer;
    if (!Number.isSafeInteger(normalPrice) || !Number.isSafeInteger(offerPrice)) {
      return null;
    }
  }
  return serializePrices(normalPrice, offerPrice);
}
