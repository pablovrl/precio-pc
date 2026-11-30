import type { ComponentType } from '../solotodo/solotodo.constants.js';

export interface QuotePrices {
  normalPrice: string;
  offerPrice: string;
}

export interface QuoteComponentResult {
  type: ComponentType;
  search: string;
  quantity: number;
  status: 'matched' | 'not_found';
  product: {
    id: number;
    name: string;
    imageUrl: string;
    url: string;
  } | null;
  prices: QuotePrices | null;
  subtotals: QuotePrices | null;
}

export interface QuoteResponse {
  components: QuoteComponentResult[];
  complete: boolean;
  totals: QuotePrices | null;
}
