import type { SoloTodoProduct } from '../solotodo.types.js';
import { scoreAttribute } from './score-attribute.js';

interface FanAttributes {
  diameterMm?: number;
  packCount?: number;
  illumination?: string;
  pwm?: string;
}

function extractFanAttributes(text: string): FanAttributes {
  const name = text.toLowerCase();
  const diameter = name.match(/\b(\d{2,3})\s*mm\b/);
  const pack =
    name.match(/\b(\d+)[\s-]*(?:pack|unidades|ventiladores)\b/) ??
    name.match(/\bpack\s*(?:de\s*)?(\d+)\b/);
  let illumination: string | undefined;
  if (/^no$|\bsin\s*(?:rgb|iluminación|iluminacion)\b/.test(name)) {
    illumination = 'none';
  } else if (/\ba[\s-]?rgb\b/.test(name)) {
    illumination = 'argb';
  } else if (/\brgb\b/.test(name)) {
    illumination = 'rgb';
  }

  return {
    diameterMm: diameter ? Number(diameter[1]) : undefined,
    packCount: pack ? Number(pack[1]) : undefined,
    illumination,
    pwm: /\bpwm\b/.test(name) ? 'yes' : undefined,
  };
}

function getCandidateAttributes(product: SoloTodoProduct): FanAttributes {
  const fallback = extractFanAttributes(product.name);
  const specs = product.specs;
  if (!specs) {
    return fallback;
  }
  const illumination = extractFanAttributes(
    specs.illumination_name ?? '',
  ).illumination;

  return {
    diameterMm: specs.size_value ?? fallback.diameterMm,
    packCount: specs.included_fan_count_value ?? fallback.packCount,
    illumination: illumination ?? fallback.illumination,
    pwm: fallback.pwm,
  };
}

export function createCaseFanScorer(
  search: string,
): (product: SoloTodoProduct) => number {
  const requested = extractFanAttributes(search);

  return (product) => {
    const candidate = getCandidateAttributes(product);
    const illuminationScore =
      requested.illumination === 'rgb' && candidate.illumination === 'argb'
        ? 20
        : scoreAttribute(requested.illumination, candidate.illumination, 20);

    return (
      scoreAttribute(requested.diameterMm, candidate.diameterMm, 40) +
      scoreAttribute(requested.packCount, candidate.packCount, 30) +
      illuminationScore +
      scoreAttribute(requested.pwm, candidate.pwm, 15)
    );
  };
}
