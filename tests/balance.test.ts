import { expect, test } from 'vitest';
import * as B from '../src/core/balance.ts';
import { BALANCE as b } from '../src/core/balance.ts';
import { PLAYERS, simulate } from '../src/core/planner.ts';

const R = PLAYERS.map(p => simulate(b, p)), N = R[1], h = (s: number) => s / 3600;
const at = (w: string) => N.buys.find(x => x.what === w)!.t / 60;

test('Formeln aus dem Plan', () => {
  expect(B.unitPrice(b, 0, 1, 0)).toBe(2);
  expect(B.unitPrice(b, 0, 10, 1)).toBeCloseTo(2 * 1.9 * 2 * 1.15);
  expect(B.priceCost(b, 0, 3)).toBeCloseTo(6 * 1.22 ** 2);
  expect(B.staffTime(b, 2, 0, 9)).toBeCloseTo(12 * 0.4 / 5);
  expect(B.errorRate(0)).toBe(0.25); expect(B.errorRate(50)).toBe(0.02);
  expect(B.offlineHours(b, 5)).toBe(12); expect(B.offlineShare(b, 5)).toBeCloseTo(0.75);
});
test('Spielzeiten, auch mit Kalle', () => {
  for (const p of PLAYERS) for (const o of [{}, { kalle: true, react: 5 }, { kalle: true }]) {
    const t = h(simulate(b, p, o).total);
    expect(t, p.name).toBeGreaterThan(2.6); expect(t, p.name).toBeLessThan(4.5);
  }
  // Seit 1.3 starten neue Läden schneller, dafür ist das Spiel etwas kürzer als 3 Stunden.
  expect(h(N.total)).toBeGreaterThan(2.7); expect(h(N.total)).toBeLessThan(4);
});
test('Tempo der Käufe', () => {
  // Seit Version 1.2: Halten und Wischen macht den Anfang schneller, Personal kommt absichtlich früher.
  expect(N.buys[0].t).toBeGreaterThan(10); expect(N.buys[0].t).toBeLessThan(30);
  const n = N.buys.filter(x => x.t <= 300).length; expect(n).toBeGreaterThanOrEqual(8); expect(n).toBeLessThanOrEqual(13);
  expect(Math.abs(at('Kassierer') - 3)).toBeLessThan(1.5); expect(Math.abs(at('Beleger') - 6.5)).toBeLessThan(2); expect(Math.abs(at('Schneider') - 12)).toBeLessThan(3);
  expect(Math.max(...N.buys.map((x, i) => x.t - (N.buys[i - 1]?.t ?? 0)))).toBeLessThan(5.5 * 60);
});
test('Alle Werkzeuge werden gekauft', () => { for (const r of R) expect(r.end.tool).toBe(9); });
test('Fleisch, Theke und Schale werden genutzt, die Schale nicht gleich am Anfang', () => {
  for (const r of R) expect(r.end.beef).toBe(b.beef.length - 1);
  for (const s of [0, 1, 2]) for (const k of ['Theke', 'Schale']) expect(N.buys.some(x => x.shop === s && x.kind === k), k).toBe(true);
  expect(at('Schale 1')).toBeGreaterThan(10);
});
test('Neue Läden starten schneller', () => {
  const tenth = [0, 1, 2].map(s => N.buys.filter(x => x.shop === s)[9].t - (s ? N.shopEnd[s - 1] : 0));
  expect(tenth[1]).toBeLessThan(tenth[0]); expect(tenth[2]).toBeLessThan(tenth[0]);
});
test('Offline spart bei 3 × 30 Minuten höchstens 40 %', () => {
  const base = simulate(b, PLAYERS[1], { kalle: true, react: 5 }).total;
  for (const manager of [false, true]) for (const gaps of [[4.5, 6.5, 11.5], [11.5, 4.5, 6.5], [2, 2, 18.5]]) {
    const r = simulate(b, { ...PLAYERS[1], sessions: { play: 1800, gaps: gaps.map(x => x * 3600) } }, { kalle: true, react: 5, useOffline: true, manager });
    expect(1 - r.total / base).toBeLessThan(0.4); expect(r.total).toBeLessThan(base);
  }
});
