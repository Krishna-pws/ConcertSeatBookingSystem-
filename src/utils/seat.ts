/**
 * Converts a 0-based index to an Excel-like column name (e.g. 0 -> A, 25 -> Z, 26 -> AA, 27 -> AB).
 */
export function getRowLabel(index: number): string {
  let label = '';
  let temp = index;
  while (temp >= 0) {
    label = String.fromCharCode((temp % 26) + 65) + label;
    temp = Math.floor(temp / 26) - 1;
  }
  return label;
}
