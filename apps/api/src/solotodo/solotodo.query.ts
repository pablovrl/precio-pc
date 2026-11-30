import type { ComponentType } from './solotodo.constants.js';
import { extractGpuAttributes } from './matching/gpu-matcher.js';

const frequency = /\b\d+(?:[.,]\d+)?\s*(?:mhz|ghz|mt\s*\/?\s*s)\b/gi;
const lighting = /\b(?:argb|rgb)\b/gi;
const formFactor =
  /\b(?:micro[\s-]?atx|mini[\s-]?itx|e[\s-]?atx|matx|atx|itx)\b/gi;
const dimensions = /\b\d+(?:[.,]\d+)?\s*mm\b/gi;

// Remove secondary specifications, not arbitrary words or numeric model suffixes.
// Keep capacity and memory generation to avoid overly broad RAM/storage searches.
const categoryPatterns: Record<ComponentType, readonly RegExp[]> = {
  cpu: [frequency, /\b(?:socket\s*)?(?:am[45]|lga\s*\d{4})\b/gi],
  gpu: [frequency],
  ram: [frequency, /\b(?:xmp|expo)(?:\s*\/\s*(?:xmp|expo))?\b/gi],
  motherboard: [
    /\b(?:socket\s*)?(?:am[45]|lga\s*\d{4})\b/gi,
    /\b\d+\s*[x×]\s*(?:ddr[345]|m\.2|sata)\b/gi,
  ],
  hdd: [/\b\d+\s*rpm\b/gi, /\b\d+(?:[.,]\d+)?\s*(?:mb|gb)\s*\/\s*s\b/gi],
  ssd: [/\b\d+(?:[.,]\d+)?\s*(?:mb|gb)\s*\/\s*s\b/gi],
  case: [
    lighting,
    formFactor,
    dimensions,
    /\b\d+\s*[x×]\s*fans?\b/gi,
    /\b\d+\s*(?:fans?|ventiladores)\b/gi,
    /\busb[\s-]*[ac]\b/gi,
  ],
  psu: [
    /\b80\s*\+?\s*(?:plus\s*)?(?:bronze|silver|gold|platinum|titanium|white)?\b/gi,
    /\b(?:(?:semi|fully)[\s-]*)?modular\b/gi,
  ],
  cpu_cooler: [lighting, dimensions],
  case_fan: [lighting, dimensions, /\b\d+\s*rpm\b/gi],
};

export function buildSearchQuery(type: ComponentType, search: string): string {
  if (type === 'gpu') {
    const gpu = extractGpuAttributes(search);
    if (gpu.family && gpu.model) {
      const variant =
        gpu.variant === 'base'
          ? ''
          : gpu.variant === 'tisuper'
            ? 'ti super'
            : gpu.variant;
      return [gpu.family, gpu.model, variant]
        .filter(Boolean)
        .join(' ')
        .toUpperCase();
    }
  }
  let query = search;
  for (const pattern of categoryPatterns[type]) {
    query = query.replace(pattern, ' ');
  }
  query = query.replace(/[,;]+/g, ' ').replace(/\s+/g, ' ').trim();

  // Specifications-only input must never become an empty category-wide search.
  return query || search;
}
