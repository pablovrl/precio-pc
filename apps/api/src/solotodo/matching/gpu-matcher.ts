import { scoreAttribute } from './score-attribute.js';
import type { SoloTodoProduct } from '../solotodo.types.js';

interface GpuAttributes {
  family?: string;
  model?: string;
  variant?: string;
  vramGb?: number;
}

function extractGpuAttributes(name: string): GpuAttributes {
  const text = name.toLowerCase();
  const model = text.match(
    /\b(rtx|gtx|rx|arc)\s*[- ]?\s*([ab]?\d{3,4})\s*(ti\s*super|ti|super|xtx|xt|gre)?\b/,
  );
  const vram = text.match(/\b(\d+)\s*gb\b/);

  return {
    family: model?.[1],
    model: model?.[2],
    // A recognized base model explicitly has no variant.
    variant: model ? (model[3]?.replace(/\s+/g, '') ?? 'base') : undefined,
    vramGb: vram ? Number(vram[1]) : undefined,
  };
}

function getCandidateAttributes(product: SoloTodoProduct): GpuAttributes {
  const fallback = extractGpuAttributes(product.name);
  const specs = product.specs;
  if (!specs) {
    return fallback;
  }

  const gpu = specs.gpu_unicode
    ? extractGpuAttributes(specs.gpu_unicode)
    : undefined;

  return {
    family: gpu?.family ?? fallback.family,
    model: gpu?.model ?? fallback.model,
    variant: gpu?.variant ?? fallback.variant,
    // SoloTodo represents 16 GB of VRAM as 16384 in the observed specs.
    vramGb:
      specs.memory_quantity_value != null
        ? specs.memory_quantity_value / 1024
        : fallback.vramGb,
  };
}

export function createGpuScorer(
  search: string,
): (product: SoloTodoProduct) => number {
  const requested = extractGpuAttributes(search);

  return (product) => {
    const candidate = getCandidateAttributes(product);
    return (
      scoreAttribute(requested.family, candidate.family, 40) +
      scoreAttribute(requested.model, candidate.model, 60) +
      scoreAttribute(requested.variant, candidate.variant, 30) +
      scoreAttribute(requested.vramGb, candidate.vramGb, 20)
    );
  };
}
