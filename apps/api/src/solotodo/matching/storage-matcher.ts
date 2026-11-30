import type { ComponentType } from '../solotodo.constants.js';
import type { SoloTodoProduct } from '../solotodo.types.js';
import { scoreAttribute } from './score-attribute.js';

interface StorageAttributes {
  capacityGb?: number;
  bus?: string;
  format?: string;
  rpm?: number;
}

function extractStorageAttributes(name: string): StorageAttributes {
  const text = name.toLowerCase().replace(/,/g, '.');
  const capacity = text.match(/\b(\d+(?:\.\d+)?)\s*(tb|gb)\b/);
  const bus = text.match(/\b(sata|sas|pcie|pci express)\b/);
  const m2 = text.match(
    /\bm[.\s-]?2\b(?:\s*\(?\s*(2230|2242|2260|2280|22110)\b)?/,
  );
  const inches = text.match(/\b(2\.5|3\.5)\s*(?:"|″|pulgadas|inch)/);
  const rpm = text.match(/\b(\d{4,5})\s*rpm\b/);

  return {
    capacityGb: capacity
      ? Number(capacity[1]) * (capacity[2] === 'tb' ? 1000 : 1)
      : undefined,
    bus: bus?.[1].replace('pci express', 'pcie'),
    format: m2 ? (m2[1] ? `m2-${m2[1]}` : 'm2') : inches?.[1],
    rpm: rpm ? Number(rpm[1]) : undefined,
  };
}

function getCandidateAttributes(
  type: 'hdd' | 'ssd',
  product: SoloTodoProduct,
): StorageAttributes {
  const fallback = extractStorageAttributes(product.name);
  const specs = product.specs;
  if (!specs) {
    return fallback;
  }

  const busText =
    type === 'ssd' ? specs.ssd_type_bus_unicode : specs.bus_unicode;
  const bus = busText ? extractStorageAttributes(busText).bus : undefined;
  const formatText = specs.ssd_type_format_name;
  const ssdFormat = formatText
    ? extractStorageAttributes(formatText).format
    : undefined;

  return {
    capacityGb: specs.capacity_value ?? fallback.capacityGb,
    bus: bus ?? fallback.bus,
    format:
      type === 'hdd'
        ? (specs.size_value?.toString() ?? fallback.format)
        : (ssdFormat ?? fallback.format),
    rpm: specs.rpm_value ?? fallback.rpm,
  };
}

function scoreFormat(requested?: string, candidate?: string): number {
  // A request for M.2 without a length accepts any M.2 size.
  if (requested === 'm2' && candidate?.startsWith('m2')) {
    return 30;
  }
  return scoreAttribute(requested, candidate, 30);
}

export function createStorageScorer(
  type: Extract<ComponentType, 'hdd' | 'ssd'>,
  search: string,
): (product: SoloTodoProduct) => number {
  const requested = extractStorageAttributes(search);

  return (product) => {
    const candidate = getCandidateAttributes(type, product);
    return (
      scoreAttribute(requested.capacityGb, candidate.capacityGb, 40) +
      scoreAttribute(requested.bus, candidate.bus, 40) +
      scoreFormat(requested.format, candidate.format) +
      (type === 'hdd' ? scoreAttribute(requested.rpm, candidate.rpm, 15) : 0)
    );
  };
}
