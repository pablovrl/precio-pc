import type {
  SoloTodoProduct,
  SoloTodoProductEntry,
  SoloTodoSearchResponse,
} from './solotodo.types.js';
import type { ComponentType } from './solotodo.constants.js';
import { normalizeText } from './matching/normalize-text.js';
import { createRamScorer } from './matching/ram-matcher.js';
import { createGpuScorer } from './matching/gpu-matcher.js';
import { createCpuScorer } from './matching/cpu-matcher.js';
import { createStorageScorer } from './matching/storage-matcher.js';
import { createMotherboardScorer } from './matching/motherboard-matcher.js';
import { createPsuScorer } from './matching/psu-matcher.js';
import { createCaseScorer } from './matching/case-matcher.js';
import { createCpuCoolerScorer } from './matching/cpu-cooler-matcher.js';
import { createCaseFanScorer } from './matching/case-fan-matcher.js';

function createCategoryScorer(
  type: ComponentType,
  search: string,
): (product: SoloTodoProduct) => number {
  switch (type) {
    case 'ram':
      return createRamScorer(search);
    case 'gpu':
      return createGpuScorer(search);
    case 'cpu':
      return createCpuScorer(search);
    case 'motherboard':
      return createMotherboardScorer(search);
    case 'psu':
      return createPsuScorer(search);
    case 'case':
      return createCaseScorer(search);
    case 'cpu_cooler':
      return createCpuCoolerScorer(search);
    case 'case_fan':
      return createCaseFanScorer(search);
    case 'hdd':
    case 'ssd':
      return createStorageScorer(type, search);
    default:
      return () => 0;
  }
}

export function findBestMatch(
  type: ComponentType,
  search: string,
  response: SoloTodoSearchResponse,
): SoloTodoProductEntry | null {
  const normalizedSearch = normalizeText(search);
  if (!normalizedSearch) {
    return null;
  }

  const searchTokens = new Set(normalizedSearch.split(/\s+/));
  const scoreCategory = createCategoryScorer(type, search);
  let bestMatch: SoloTodoProductEntry | null = null;
  let bestScore = Number.NEGATIVE_INFINITY;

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

      // Category rules refine actual text matches, not unrelated products.
      if (score === 0) {
        continue;
      }
      score += scoreCategory(entry.product);

      // Keeping the existing match on a tie preserves SoloTodo's ordering.
      if (score > bestScore) {
        bestScore = score;
        bestMatch = entry;
      }
    }
  }

  return bestMatch;
}
