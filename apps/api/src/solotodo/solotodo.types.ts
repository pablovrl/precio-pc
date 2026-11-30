export interface SoloTodoCurrencyPrice {
  currency_id: number;
  normal_price: string;
  offer_price: string;
}

export interface SoloTodoProduct {
  id: number;
  name: string;
  category_id: number;
  picture_url: string;
}

export interface SoloTodoProductEntry {
  product: SoloTodoProduct;
  metadata: {
    prices_per_currency: SoloTodoCurrencyPrice[];
  };
}

export interface SoloTodoSearchResult {
  product_entries: SoloTodoProductEntry[];
}

export interface SoloTodoSearchResponse {
  count: number;
  results: SoloTodoSearchResult[];
}
