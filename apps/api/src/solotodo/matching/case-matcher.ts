import type { SoloTodoProduct } from '../solotodo.types.js';
import { scoreAttribute } from './score-attribute.js';

interface CaseAttributes {
  color?: string;
  illumination?: string;
  fanCount?: number;
  revision?: string;
}

function extractCaseAttributes(name: string): CaseAttributes {
  const text = name.toLowerCase();
  const fans = text.match(/\b(\d+)\s*(?:fans?|ventiladores)\b/);
  const revision = text.match(/\bv(\d+)\b/);
  let color: string | undefined;
  if (/\b(?:white|blanco)\b/.test(text)) {
    color = 'white';
  } else if (/\b(?:black|negro)\b/.test(text)) {
    color = 'black';
  }

  let illumination: string | undefined;
  if (/\b(?:sin|no)\s*(?:rgb|iluminacion|iluminación)\b/.test(text)) {
    illumination = 'none';
  } else if (/\bargb\b/.test(text)) {
    illumination = 'argb';
  } else if (/\brgb\b/.test(text)) {
    illumination = 'rgb';
  }

  return {
    color,
    illumination,
    fanCount: fans ? Number(fans[1]) : undefined,
    revision: revision?.[1],
  };
}

function getCandidateAttributes(product: SoloTodoProduct): CaseAttributes {
  const fallback = extractCaseAttributes(product.name);
  const specs = product.specs;
  if (!specs) {
    return fallback;
  }

  const commercial = extractCaseAttributes(specs.commercial_model ?? '');
  const color = extractCaseAttributes(specs.color_name ?? '');
  const illuminationText = specs.illumination_name;
  const illumination = illuminationText
    ? (extractCaseAttributes(illuminationText).illumination ??
      (/^no$/i.test(illuminationText) ? 'none' : undefined))
    : undefined;

  return {
    color: commercial.color ?? fallback.color ?? color.color,
    illumination: illumination ?? fallback.illumination,
    fanCount: specs.included_fan_count ?? fallback.fanCount,
    revision: commercial.revision ?? fallback.revision,
  };
}

function scoreIllumination(requested?: string, candidate?: string): number {
  // ARGB also satisfies a generic request for RGB lighting.
  if (requested === 'rgb' && candidate === 'argb') {
    return 15;
  }
  return scoreAttribute(requested, candidate, 15);
}

export function createCaseScorer(
  search: string,
): (product: SoloTodoProduct) => number {
  const requested = extractCaseAttributes(search);

  return (product) => {
    const candidate = getCandidateAttributes(product);
    return (
      scoreAttribute(requested.color, candidate.color, 20) +
      scoreIllumination(requested.illumination, candidate.illumination) +
      scoreAttribute(requested.fanCount, candidate.fanCount, 20) +
      scoreAttribute(requested.revision, candidate.revision, 25)
    );
  };
}
