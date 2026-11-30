import { scoreAttribute } from './score-attribute.js';
import type { SoloTodoProduct } from '../solotodo.types.js';

interface GpuAttributes {
  family?: string;
  model?: string;
  variant?: string;
  vramGb?: number;
  brand?: string;
  oc?: boolean;
}

export function extractGpuAttributes(name: string): GpuAttributes {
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
    brand: text.match(
      /\b(asus|msi|gigabyte|zotac|sapphire|powercolor|xfx|asrock|palit|gainward|pny|inno3d|galax|biostar|intel|nvidia|acer|sparkle)\b/,
    )?.[1],
    oc: /\b(?:oc|overclocked)\b/.test(text) ? true : undefined,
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
    brand: product.brand?.name.toLowerCase() ?? fallback.brand,
    oc: fallback.oc,
  };
}

export function createGpuScorer(
  search: string,
): (product: SoloTodoProduct) => number {
  const requested = extractGpuAttributes(search);

  return (product) => {
    const candidate = getCandidateAttributes(product);
    if (
      (requested.family &&
        candidate.family &&
        requested.family !== candidate.family) ||
      (requested.model &&
        candidate.model &&
        requested.model !== candidate.model) ||
      (requested.variant &&
        candidate.variant &&
        requested.variant !== candidate.variant) ||
      (requested.vramGb &&
        candidate.vramGb &&
        requested.vramGb !== candidate.vramGb)
    ) {
      return Number.NEGATIVE_INFINITY;
    }
    return (
      scoreAttribute(requested.family, candidate.family, 40) +
      scoreAttribute(requested.model, candidate.model, 60) +
      scoreAttribute(requested.variant, candidate.variant, 30) +
      scoreAttribute(requested.vramGb, candidate.vramGb, 20) +
      scoreAttribute(requested.brand, candidate.brand, 25) +
      (requested.oc ? (candidate.oc ? 5 : -5) : 0)
    );
  };
}
