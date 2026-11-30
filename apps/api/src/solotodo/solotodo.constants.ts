export const SOLOTODO_CATEGORY_IDS = {
  ram: 7,
  gpu: 2,
  cpu: 3,
  motherboard: 5,
  hdd: 8,
  ssd: 39,
  case: 10,
  psu: 9,
  cpu_cooler: 12,
  case_fan: 87,
} as const;

export type ComponentType = keyof typeof SOLOTODO_CATEGORY_IDS;

export const SOLOTODO_CLP_CURRENCY_ID = 1;
