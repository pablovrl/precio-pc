import type { SoloTodoProduct } from '../solotodo.types.js';
import { normalizeText } from './normalize-text.js';
import { scoreAttribute } from './score-attribute.js';

interface CpuAttributes {
  family?: string;
  model?: string;
  suffix?: string;
  socket?: string;
}

function extractCpuAttributes(text: string): CpuAttributes {
  const normalized = normalizeText(text);
  const family = normalized.match(
    /\b(ryzen\s+[3579]|core\s+ultra\s+[3579]|core\s+i[3579]|i[3579])\b/,
  );
  // Remove socket identifiers so "LGA 1700" is not mistaken for a CPU model.
  const withoutSocket = normalized.replace(/\b(?:am|lga)\s*\d+\b/g, '');
  const model = withoutSocket.match(
    /\b(\d{3,5})\s*(x3d|xt|kf|ks|ge|[xgkftush])?\b/,
  );
  const socket = normalized.match(/\b(am|lga)\s*(\d+)\b/);

  return {
    family: family?.[1].replace(/^i([3579])$/, 'core i$1'),
    model: model?.[1],
    suffix: model ? (model[2] ?? 'base') : undefined,
    socket: socket ? `${socket[1]}${socket[2]}` : undefined,
  };
}

function getCandidateAttributes(product: SoloTodoProduct): CpuAttributes {
  const fallback = extractCpuAttributes(product.name);
  const specs = product.specs;
  if (!specs) {
    return fallback;
  }

  const model = specs.commercial_model
    ? extractCpuAttributes(specs.commercial_model)
    : undefined;
  const family = specs.line_name
    ? extractCpuAttributes(specs.line_name)
    : undefined;
  const socket = specs.socket_unicode
    ? extractCpuAttributes(specs.socket_unicode)
    : undefined;

  return {
    family: family?.family ?? fallback.family,
    model: model?.model ?? fallback.model,
    suffix: model?.suffix ?? fallback.suffix,
    socket: socket?.socket ?? fallback.socket,
  };
}

export function createCpuScorer(
  search: string,
): (product: SoloTodoProduct) => number {
  const requested = extractCpuAttributes(search);

  return (product) => {
    const candidate = getCandidateAttributes(product);
    return (
      scoreAttribute(requested.family, candidate.family, 30) +
      scoreAttribute(requested.model, candidate.model, 60) +
      scoreAttribute(requested.suffix, candidate.suffix, 40) +
      scoreAttribute(requested.socket, candidate.socket, 40)
    );
  };
}
