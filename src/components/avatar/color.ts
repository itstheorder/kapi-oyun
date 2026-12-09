// Renk yardımcıları (avatar çizimi için)
export function hex(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
export function rgb(r: number, g: number, b: number) {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return "#" + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1);
}
export function shade(c: string, f: number) {
  const [r, g, b] = hex(c);
  return rgb(r * f, g * f, b * f);
}
export function mix(a: string, b: string, t: number) {
  const x = hex(a), y = hex(b);
  return rgb(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
}
export const lighten = (c: string, t: number) => mix(c, "#ffffff", t);
export function lum(c: string) {
  const [r, g, b] = hex(c);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
