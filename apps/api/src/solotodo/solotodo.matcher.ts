import type {
  SoloTodoProductEntry,
  SoloTodoSearchResponse,
} from './solotodo.types.js';

function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/(\d)\s+(gb|tb|mb|mhz|mt)\b/g, '$1$2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function findBestMatch(
  search: string,
  response: SoloTodoSearchResponse,
): SoloTodoProductEntry | null {
  const normalizedSearch = normalizeText(search);
  if (!normalizedSearch) {
    return null;
  }

  const searchTokens = new Set(normalizedSearch.split(/\s+/));
  let bestMatch: SoloTodoProductEntry | null = null;
  let bestScore = 0;

  for (const result of response.results) {
    for (const entry of result.product_entries) {
      const productTokens = new Set(
        normalizeText(entry.product.name).split(/\s+/),
      );
      let score = 0;

      for (const token of searchTokens) {
        if (productTokens.has(token)) {
          // Model numbers and capacities carry more weight than brand words.
          score += /\d/.test(token) ? 3 : 1;
        }
      }

      // Keeping the existing match on a tie preserves SoloTodo's ordering.
      if (score > bestScore) {
        bestScore = score;
        bestMatch = entry;
      }
    }
  }

  return bestMatch;
}
