import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type {
  CreateQuoteRequest,
  ExtractQuoteRequest,
  ExtractQuoteResponse,
  QuoteResponse,
} from '../models/quote';

@Injectable({ providedIn: 'root' })
export class QuotesApi {
  private readonly http = inject(HttpClient);

  create(request: CreateQuoteRequest): Observable<QuoteResponse> {
    return this.http.post<QuoteResponse>('/api/quotes', request);
  }

  extract(request: ExtractQuoteRequest): Observable<ExtractQuoteResponse> {
    return this.http.post<ExtractQuoteResponse>('/api/quotes/extract', request);
  }
}
