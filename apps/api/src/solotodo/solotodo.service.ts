import {
  BadGatewayException,
  GatewayTimeoutException,
  Injectable,
} from '@nestjs/common';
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
