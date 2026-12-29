// Sucht Kosten und Ziele, die alle Vorgaben aus Abschnitt 8 erfüllen und möglichst nah am Plan bleiben.
import { BALANCE as PLAN, type Balance } from '../src/core/balance.ts';
import { simulate, PLAYERS, type Result } from '../src/core/planner.ts';
const nice = (x: number) => { const e = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / e) * e; };
const paths: [string, (b: Balance) => number, (b: Balance, v: number) => void][] = [];
PLAN.shops.forEach((_, i) => { for (const k of ['goal', 'price0', 'train0', 'tray0', 'desk0'] as const) if (!(i === 0 && k === 'price0')) paths.push([`${i}.${k}`, b => b.shops[i][k], (b, v) => { b.shops[i][k] = v; }]); });
PLAN.tools.forEach((_, i) => i > 1 && paths.push([`tool${i}`, b => b.tools[i].cost, (b, v) => { b.tools[i].cost = v; }]));
PLAN.beef.forEach((_, i) => i && paths.push([`beef${i}`, b => b.beef[i].cost, (b, v) => { b.beef[i].cost = v; }]));
[0, 1, 2].forEach(i => paths.push([`hire${i}`, b => b.hire[i], (b, v) => { b.hire[i] = v; }]));
for (let i = paths.length; i--;) if (/^0\.|^hire|^tool[1-4]$|^beef[12]$/.test(paths[i][0])) paths.splice(i, 1); // Laden 1 bleibt, wie er ist
const make = (f: number[]) => { const b = structuredClone(PLAN); paths.forEach(([, g, s], i) => s(b, nice(g(PLAN) * f[i]))); return b; };
const over = (x: number, lo: number, hi: number) => Math.max(0, lo - x, x - hi);
const at = (r: Result, w: string) => (r.buys.find(b => b.what === w)?.t ?? 9e9) / 60;
function score(b: Balance, f: number[], log = false) {
  const R = PLAYERS.map(p => simulate(b, p)), N = R[1], P: Record<string, number> = {};
  const lim = [[2.8, 4.2], [3.02, 3.4], [3.05, 4.2], [3.05, 4.2]];
  R.forEach((r, i) => { P['zeit' + i] = 10 * over(Math.min(99, r.total / 3600), lim[i][0], lim[i][1]); P['tools' + i] = (r.end.tool === 9 ? 0 : 5) + (r.end.beef === PLAN.beef.length - 1 ? 0 : 3); });
  P.theke = [0, 1, 2].reduce((a, k) => a + Math.max(0, [2, 3, 3][k] - N.buys.filter(x => x.shop === k && x.kind === 'Theke').length), 0) * 1.5;
  P.schale = [0, 1, 2].reduce((a, k) => a + Math.max(0, 4 - N.buys.filter(x => x.shop === k && x.kind === 'Schale').length), 0) * 0.5;
  P.beef1 = over(at(N, PLAN.beef[1].name), 4, 12) / 2; P.schale1 = over(at(N, 'Schale 1'), 8, 20) / 2;
  P.K = over(at(N, 'Kassierer'), 2.3, 3.6) * 2; P.B = over(at(N, 'Beleger'), 6, 8.5); P.S = over(at(N, 'Schneider'), 10, 14);
  const gaps = N.buys.map((x, i) => (x.t - (N.buys[i - 1]?.t ?? 0)) / 60);
  P.gap = 3 * gaps.reduce((a, g) => a + over(g, 0, 4.4), 0);
  P.in5 = over(N.buys.filter(x => x.t <= 300).length, 8, 13); P.first = over(N.buys[0].t, 12, 36) / 5;
  const laden = N.shopEnd.map((x, i) => (x - (N.shopEnd[i - 1] ?? 0)) / 60);
  P.l1 = over(laden[0], 24, 40) / 3; P.l2 = over(laden[1], 48, 70) / 5; P.l3 = over(laden[2], 60, 95) / 5;
  const tenth = (k: number) => (N.buys.filter(x => x.shop === k)[9]?.t ?? 9e9) - (k ? N.shopEnd[k - 1] : 0);
  const teurer = (x: number, y: number, f: number) => 6 * Math.max(0, Math.log((f * y) / x));
  P.logik = (['price0', 'tray0', 'desk0'] as const).reduce((a, k) => a + [1, 2].reduce((z, i) => z + teurer(b.shops[i][k], b.shops[i - 1][k], 2), 0), 0);
  P.start = over(tenth(1) / tenth(0), 0, 0.6) * 5 + over(tenth(2) / tenth(0), 0, 0.6) * 5;
  const base = simulate(b, PLAYERS[1], { kalle: true, react: 5 }).total;
  for (const manager of [false, true]) P['offline' + manager] = 20 * over(1 - simulate(b, { ...PLAYERS[1], sessions: { play: 1800, gaps: [16200, 23400, 41400] } }, { kalle: true, react: 5, useOffline: true, manager }).total / base, 0.1, 0.38);
  // Umzug: schnell wieder über den alten Einnahmen, viele Käufe am Anfang, Ziel von Laden 2 nicht teurer
  P.ziel2 = 20 * Math.max(0, Math.log(b.shops[1].goal / 84e6));
  P.umzug = [1, 2].reduce((a, k) => {
    const t0 = N.shopEnd[k - 1], end = N.buys.filter(x => x.shop === k - 1).reduce((r, x) => r * (1 + x.gain), N.startRates[k - 1]); let r = N.startRates[k], back = 99, last = t0, z = 0, n = 0;
    for (const x of N.buys.filter(x => x.shop === k)) { r *= 1 + x.gain; if (r >= end && back === 99) back = (x.t - t0) / 60; if (last - t0 < 600) z += over((x.t - last) / 60, 0, 1.2); last = x.t; if (x.t - t0 < 300) n++; }
    if (log) console.log('Laden', k + 1, 'wieder oben nach', back, 'min, Käufe in 5 min', n); return a + over(Math.min(back, 20), 0, 4) * 4 + z * 2 + over(n, 11, 30);
  }, 0);
  P.nah = f.reduce((a, x) => a + Math.log(x) ** 2, 0) * 0.015;
  P.reihe = b.tools.reduce((a, t, i) => a + (i > 4 ? teurer(t.cost, b.tools[i - 1].cost, 1.9) : 0), 0) + b.beef.reduce((a, t, i) => a + (i > 2 ? teurer(t.cost, b.beef[i - 1].cost, 2.5) : 0), 0) + teurer(b.beef[3].cost, 6000, 1);
  if (log) console.log(P);
  return Object.values(P).reduce((a, x) => a + x, 0);
}
let seed = +(process.argv[2] ?? 1); const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
let best = paths.map(() => 1), bs = score(make(best), best);
const t0 = Date.now(); let cur = best, cs = bs, n = 0;
while (Date.now() - t0 < +(process.argv[3] ?? 100) * 1000) {
  const T = 0.4 * (1 - (Date.now() - t0) / ((+(process.argv[3] ?? 100)) * 1000)) + 0.01;
  const f = cur.map(x => rnd() < 0.2 ? Math.min(40, Math.max(0.1, x * Math.exp((rnd() - 0.5) * 1))) : x);
  const s = score(make(f), f); n++;
  if (s < cs || rnd() < Math.exp((cs - s) / T)) { cur = f; cs = s; }
  if (s < bs) { best = f; bs = s; }
}
const b = make(best); console.log(n, bs); score(b, best, true);
console.log(JSON.stringify(b)); 
