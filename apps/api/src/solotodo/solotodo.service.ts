import {
  BadGatewayException,
  GatewayTimeoutException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SOLOTODO_CATEGORY_IDS,
  type ComponentType,
} from './solotodo.constants.js';
import { findBestMatch } from './solotodo.matcher.js';
import { buildSearchQuery } from './solotodo.query.js';
import type {
  SoloTodoProductEntry,
  SoloTodoSearchResponse,
} from './solotodo.types.js';

@Injectable()
export class SoloTodoService {
  constructor(private readonly config: ConfigService) {}

  async findComponent(
    type: ComponentType,
    search: string,
  ): Promise<SoloTodoProductEntry | null> {
    const response = await this.searchComponents(type, search);
    return findBestMatch(type, search, response);
  }

  async searchComponents(
    type: ComponentType,
    search: string,
  ): Promise<SoloTodoSearchResponse> {
    const categoryId = SOLOTODO_CATEGORY_IDS[type];
    const url = new URL(
      `https://publicapi.solotodo.com/categories/${categoryId}/browse/`,
    );
    url.search = new URLSearchParams({
      search: buildSearchQuery(type, search),
    }).toString();

    const first = await this.fetchSearchPage(url);
    if (type !== 'gpu') {
      return first;
    }

    const configured = Number(
      this.config.get<string>('SOLOTODO_GPU_MAX_PAGES') ?? 5,
    );
    const maxPages =
      Number.isInteger(configured) && configured > 0
        ? Math.min(configured, 20)
        : 5;
    const results = [...first.results];
    const seen = new Set(
      results.flatMap((result) =>
        result.product_entries.map((entry) => entry.product.id),
      ),
    );
    for (
      let page = 2;
      page <= maxPages && results.length < first.count;
      page++
    ) {
      url.searchParams.set('page', String(page));
      const response = await this.fetchSearchPage(url);
      const fresh = response.results.filter((result) => {
        const hasNewProduct = result.product_entries.some(
          (entry) => !seen.has(entry.product.id),
        );
        for (const entry of result.product_entries) {
          seen.add(entry.product.id);
        }
        return hasNewProduct;
      });
      if (!fresh.length) {
        break;
      }
      results.push(...fresh);
    }
    return { ...first, results };
  }

  private async fetchSearchPage(url: URL): Promise<SoloTodoSearchResponse> {
    const signal = AbortSignal.timeout(10_000);
    let response: Response;

    try {
      response = await fetch(url, { signal });
    } catch {
      if (signal.aborted) {
        throw new GatewayTimeoutException('SoloTodo no respondió a tiempo');
      }
      throw new BadGatewayException('No se pudo conectar con SoloTodo');
    }

    if (!response.ok) {
      throw new BadGatewayException(
        `SoloTodo respondió con estado HTTP ${response.status}`,
      );
    }

    try {
      return (await response.json()) as SoloTodoSearchResponse;
    } catch {
      if (signal.aborted) {
        throw new GatewayTimeoutException('SoloTodo no respondió a tiempo');
      }
      throw new BadGatewayException(
        'SoloTodo devolvió una respuesta JSON inválida',
      );
    }
  }
}
