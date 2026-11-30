import type { SoloTodoProduct } from '../solotodo.types.js';
import { scoreAttribute } from './score-attribute.js';

interface MotherboardAttributes {
  chipset?: string;
  socket?: string;
  memoryType?: string;
  format?: string;
  wifi?: string;
}

function extractMotherboardAttributes(name: string): MotherboardAttributes {
  const text = name.toLowerCase();
  const chipset = text.match(/\b([abhqxzw]\d{3})(?:[mei])?\b/);
  const socket = text.match(/\b(am|lga)\s*(\d+)\b/);
  const memory = text.match(/\b(?:ddr|d)\s*([345])\b/);
  let format: string | undefined;
  if (/\b(?:micro[\s-]*atx|m[\s-]?atx)\b/.test(text)) {
    format = 'micro-atx';
  } else if (/\b(?:mini[\s-]*itx|itx)\b/.test(text)) {
    format = 'mini-itx';
  } else if (/\b(?:e[\s-]?atx|extended[\s-]*atx)\b/.test(text)) {
    format = 'e-atx';
  } else if (/\batx\b/.test(text)) {
    format = 'atx';
  }

  return {
    chipset: chipset?.[1],
    socket: socket ? `${socket[1]}${socket[2]}` : undefined,
    memoryType: memory ? `ddr${memory[1]}` : undefined,
    format,
    wifi: /\bwi[\s-]?fi/.test(text) ? 'yes' : undefined,
  };
}

function getCandidateAttributes(
  product: SoloTodoProduct,
): MotherboardAttributes {
  const fallback = extractMotherboardAttributes(product.name);
  const specs = product.specs;
  if (!specs) {
    return fallback;
  }

  const chipset = extractMotherboardAttributes(specs.chipset_name ?? '');
  const socket = extractMotherboardAttributes(
    specs.chipset_northbridge_family_socket_unicode ?? '',
  );
  const memory = extractMotherboardAttributes(
    specs.memory_slots_mtype_itype_type_name ?? '',
  );
  const format = extractMotherboardAttributes(specs.format_format_name ?? '');
  const wifi = specs.ports?.some((port) =>
    /\bwi[\s-]?fi/i.test(port.port_unicode ?? ''),
  );

  return {
    chipset: chipset.chipset ?? fallback.chipset,
    socket: socket.socket ?? fallback.socket,
    memoryType: memory.memoryType ?? fallback.memoryType,
    format: format.format ?? fallback.format,
    wifi: wifi === undefined ? fallback.wifi : wifi ? 'yes' : 'no',
  };
}

export function createMotherboardScorer(
  search: string,
): (product: SoloTodoProduct) => number {
  const requested = extractMotherboardAttributes(search);

  return (product) => {
    const candidate = getCandidateAttributes(product);
    return (
      scoreAttribute(requested.chipset, candidate.chipset, 50) +
      scoreAttribute(requested.socket, candidate.socket, 40) +
      scoreAttribute(requested.memoryType, candidate.memoryType, 40) +
      scoreAttribute(requested.format, candidate.format, 25) +
      scoreAttribute(requested.wifi, candidate.wifi, 20)
    );
  };
}
