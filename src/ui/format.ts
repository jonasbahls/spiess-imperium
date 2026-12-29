const UNITS = ['', 'Tsd.', 'Mio.', 'Mrd.', 'Bio.', 'Brd.', 'Trill.', 'Trd.', 'Quadr.'];
const de = (x: number, d: number) => x.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
/** Lesbare Zahl: 1.234, 12,3 Tsd., 4,56 Mio. Rundet ab, damit nie mehr angezeigt wird, als da ist. */
export function num(x: number, cents = true): string {
  if (x < 100) return cents && x % 1 ? de(Math.floor(x * 100 + 1e-6) / 100, 2) : de(Math.floor(x + 1e-9), 0);
  if (x < 10000) return de(Math.floor(x + 1e-9), 0);
  let u = 0;
  while (x >= 1000 && u < UNITS.length - 1) { x /= 1000; u++; }
  const d = x < 10 ? 2 : x < 100 ? 1 : 0, k = 10 ** d;
  return `${x >= 1e6 ? x.toExponential(2).replace('.', ',') : de(Math.floor(x * k + 1e-6) / k, d)} ${UNITS[u]}`;
}
export const euro = (x: number) => `${num(x)} €`;
/** Preise aufrunden, damit ein Knopf nie billiger aussieht, als er ist. */
export const cost = (x: number) => { const s = x < 100 ? Math.ceil(x * 100 - 1e-6) / 100 : x; return `${num(s)} €`; };
export function duration(s: number): string {
  s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? `${h} Std.${m ? ` ${m} Min.` : ''}` : m ? `${m} Min. ${s % 60} Sek.` : `${s} Sek.`;
}
export const seconds = (x: number) => `${x.toLocaleString('de-DE', { maximumFractionDigits: x < 1 ? 2 : 1 })} s`;
