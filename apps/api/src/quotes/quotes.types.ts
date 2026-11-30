import type { ComponentType } from '../solotodo/solotodo.constants.js';

export interface QuoteComponentResult {
  type: ComponentType;
  search: string;
  quantity: number;
  status: 'matched' | 'not_found';
  product: {
    id: number;
    name: string;
    imageUrl: string;
  } | null;
  prices: {
    currencyId: number;
    normalPrice: string;
    offerPrice: string;
  }[];
}

export interface QuoteResponse {
  components: QuoteComponentResult[];
}
