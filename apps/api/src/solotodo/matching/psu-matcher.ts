import type { SoloTodoProduct } from '../solotodo.types.js';
import { scoreAttribute } from './score-attribute.js';

interface PsuAttributes {
  watts?: number;
  format?: string;
  certification?: string;
  modular?: string;
}

function extractPsuAttributes(name: string): PsuAttributes {
  const text = name.toLowerCase();
  const watts = text.match(/\b(\d{3,4})\s*(?:w|watts?|vatios)\b/);
  const format = text.match(/\b(sfx[\s-]?l|sfx|tfx|atx)\b/);
  const certification = text.match(
    /\b(bronze|silver|gold|platinum|titanium|white)\b/,
  );
  let modular: string | undefined;
  if (/\b(?:no|non)[\s-]*modular\b/.test(text)) {
    modular = 'no';
  } else if (/\bmodular\b/.test(text)) {
    modular = 'yes';
  }

  return {
    watts: watts ? Number(watts[1]) : undefined,
    format: format?.[1].replace(/[\s-]/g, ''),
    certification: certification?.[1],
    modular,
  };
}

function getCandidateAttributes(product: SoloTodoProduct): PsuAttributes {
  const fallback = extractPsuAttributes(product.name);
  const specs = product.specs;
  if (!specs) {
    return fallback;
  }

  const format = extractPsuAttributes(specs.size_name ?? '').format;
  const certification = extractPsuAttributes(
    specs.certification_name ?? '',
  ).certification;

  return {
    watts: specs.power_value ?? fallback.watts,
    format: format ?? fallback.format,
    certification: certification ?? fallback.certification,
    modular:
      specs.is_modular == null
        ? fallback.modular
        : specs.is_modular
          ? 'yes'
          : 'no',
  };
}

export function createPsuScorer(
  search: string,
): (product: SoloTodoProduct) => number {
  const requested = extractPsuAttributes(search);

  return (product) => {
    const candidate = getCandidateAttributes(product);
    return (
      scoreAttribute(requested.watts, candidate.watts, 50) +
      scoreAttribute(requested.format, candidate.format, 40) +
      scoreAttribute(requested.certification, candidate.certification, 20) +
      scoreAttribute(requested.modular, candidate.modular, 15)
    );
  };
}
