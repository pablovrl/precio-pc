export function scoreAttribute(
  requested: string | number | undefined,
  candidate: string | number | undefined,
  weight: number,
): number {
  if (requested === undefined) {
    return 0;
  }
  if (candidate === undefined) {
    return -weight / 2;
  }
  return requested === candidate ? weight : -weight;
}
