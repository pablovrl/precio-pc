export type ComponentType =
  | 'cpu'
  | 'gpu'
  | 'ram'
  | 'motherboard'
  | 'hdd'
  | 'ssd'
  | 'case'
  | 'psu'
  | 'cpu_cooler'
  | 'case_fan';

export interface QuoteComponentRequest {
  type: ComponentType;
  search: string;
  quantity: number;
}

export interface CreateQuoteRequest {
  components: QuoteComponentRequest[];
}

export interface ExtractQuoteRequest {
  description: string;
}

export interface ExtractQuoteResponse {
  components: QuoteComponentRequest[];
  warnings: string[];
}

export interface QuotePrices {
  normalPrice: string;
  offerPrice: string;
}

export interface QuoteComponentResult extends QuoteComponentRequest {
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
