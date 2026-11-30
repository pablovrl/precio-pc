import type { SoloTodoProduct } from '../solotodo.types.js';
import { scoreAttribute } from './score-attribute.js';

interface CoolerAttributes {
  cooling?: string;
  radiatorMm?: number;
  sockets: string[];
}

function extractCoolerAttributes(text: string): CoolerAttributes {
  const name = text.toLowerCase();
  const liquid = /\b(?:aio|liquid|liquida|líquida|watercooling)\b/.test(name);
  const air = /\b(?:aire|air|ventilador)\b/.test(name);
  const radiator = name.match(/\b(120|140|240|280|360|420)\s*mm\b/);

  return {
    cooling: liquid ? 'liquid' : air ? 'air' : undefined,
    // A 120 mm fan does not imply a 120 mm radiator.
    radiatorMm: liquid && radiator ? Number(radiator[1]) : undefined,
    sockets: Array.from(
      name.matchAll(/\b(am|lga)\s*(\d+)\b/g),
      (match) => `${match[1]}${match[2]}`,
    ),
  };
}

function getCandidateAttributes(product: SoloTodoProduct): CoolerAttributes {
  const fallback = extractCoolerAttributes(product.name);
  const specs = product.specs;
  if (!specs) {
    return fallback;
  }

  const cooling = extractCoolerAttributes(specs.type_name ?? '').cooling;
  const sockets = specs.grouped_sockets?.flatMap((group) =>
    group.sockets.flatMap(
      (socket) => extractCoolerAttributes(socket.socket_unicode ?? '').sockets,
    ),
  );

  return {
    cooling: cooling ?? fallback.cooling,
    radiatorMm: fallback.radiatorMm,
    sockets: sockets ?? fallback.sockets,
  };
}

export function createCpuCoolerScorer(
  search: string,
): (product: SoloTodoProduct) => number {
  const requested = extractCoolerAttributes(search);

  return (product) => {
    const candidate = getCandidateAttributes(product);
    const socketScore = requested.sockets.reduce(
      (score, socket) =>
        score +
        (candidate.sockets.length === 0
          ? -20
          : candidate.sockets.includes(socket)
            ? 40
            : -40),
      0,
    );

    return (
      scoreAttribute(requested.cooling, candidate.cooling, 40) +
      scoreAttribute(requested.radiatorMm, candidate.radiatorMm, 30) +
      socketScore
    );
  };
}
