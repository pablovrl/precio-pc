import { scoreAttribute } from './score-attribute.js';
import type { SoloTodoProduct } from '../solotodo.types.js';

interface RamAttributes {
  generation?: string;
  capacityGb?: number;
  moduleCount?: number;
  format?: 'dimm' | 'sodimm';
  speed?: number;
}

// Parse before removing punctuation: it distinguishes decimals and kit notation.
function extractRamAttributes(name: string): RamAttributes {
  const text = name.toLowerCase().replace(/,/g, '.');
  const kit = text.match(/\b(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)\s*gb\b/);
  const capacity = text.match(/\b(\d+(?:\.\d+)?)\s*gb\b/);
  const generation = text.match(/\bddr\s*([345])\b/);
  const explicitSpeed = text.match(/\b(\d{3,5})\s*(?:mhz|mt\s*\/?\s*s)\b/);
  const generationSpeed = text.match(/\bddr\s*[345]\s*[- ]\s*(\d{3,5})\b/);
  const speed = explicitSpeed?.[1] ?? generationSpeed?.[1];

  let format: RamAttributes['format'];
  if (/\bso[\s-]*dimm\b/.test(text)) {
    format = 'sodimm';
  } else if (/\bdimm\b/.test(text)) {
    format = 'dimm';
  }

  return {
    generation: generation?.[1],
    capacityGb: kit
      ? Number(kit[1]) * Number(kit[2])
      : capacity
        ? Number(capacity[1])
        : undefined,
    moduleCount: kit ? Number(kit[1]) : undefined,
    format,
    speed: speed ? Number(speed) : undefined,
  };
}

function getCandidateAttributes(product: SoloTodoProduct): RamAttributes {
  const fallback = extractRamAttributes(product.name);
  const specs = product.specs;
  if (!specs) {
    return fallback;
  }

  const generation =
    specs.bus_bus_bus_type_name?.match(/^DDR\s*([345])$/i)?.[1];
  const formatName = specs.bus_bus_bus_format_name
    ?.toLowerCase()
    .replace(/[\s-]/g, '');
  const format =
    formatName === 'dimm' || formatName === 'sodimm'
      ? formatName
      : fallback.format;

  return {
    generation: generation ?? fallback.generation,
    format,
    // SoloTodo represents 16 GB as 16384 in the observed RAM specs.
    capacityGb:
      specs.capacity_total_capacity_value != null
        ? specs.capacity_total_capacity_value / 1024
        : fallback.capacityGb,
    moduleCount: specs.capacity_dimm_quantity_value ?? fallback.moduleCount,
    speed: specs.bus_frequency_value ?? fallback.speed,
  };
}

export function createRamScorer(
  search: string,
): (product: SoloTodoProduct) => number {
  const requested = extractRamAttributes(search);

  return (product) => {
    const candidate = getCandidateAttributes(product);
    return (
      scoreAttribute(requested.generation, candidate.generation, 40) +
      scoreAttribute(requested.capacityGb, candidate.capacityGb, 30) +
      scoreAttribute(requested.format, candidate.format, 40) +
      scoreAttribute(requested.moduleCount, candidate.moduleCount, 15) +
      scoreAttribute(requested.speed, candidate.speed, 10)
    );
  };
}
