import { expect, test } from 'vitest';
import * as B from '../src/core/balance.ts';
import { Engine, newGame } from '../src/core/engine.ts';
import { PLAYERS, simulate } from '../src/core/planner.ts';
import { check } from '../src/services/save.ts';

const make = (o = {}) => { let x = 11; return new Engine(Object.assign(newGame(0), o), () => (x = (x * 16807) % 2147483647) / 2147483647); };
test('Kollegen: erst mit drei Leuten, begrenzt, bezahlt', () => {
  const e = make({ hired: 2, money: 1e12 }); expect(e.buyCrew(0)).toBe(false); e.g.hired = 3;
  const m = e.g.money, c = e.crewCost(0); expect(e.buyCrew(0)).toBe(true); expect(e.g.money).toBe(m - c); expect(e.buyCrew(0)).toBe(false); expect(e.g.crew).toEqual([1, 0, 0]);
});
test('Doppelte Mannschaft verkauft im echten Spiel doppelt so viel', () => {
  const run = (n: number) => { const e = make({ shop: 1, old: [0], hired: 3, train: [4, 4, 4], tool: 5, tray: 4, desk: 4, crew: [n, n, n] }); e.g.finished = true; e.tick(1500); return e.g.stats.sold; };
  const one = run(0); expect(run(1) / one).toBeCloseTo(2, 1); expect(run(3) / one).toBeGreaterThan(3.8);
});
test('Umzug: Kollegen bleiben im alten Laden', () => {
  const e = make({ hired: 3, money: 1e12, crew: [1, 1, 1] }); e.buyGoal(); expect(e.g.crew).toEqual([0, 0, 0]); expect(e.g.hired).toBe(3);
});
test('Alter Spielstand ohne Kollegen lädt', () => {
  const g: any = JSON.parse(JSON.stringify(newGame(0))); delete g.crew; expect(check(g).crew).toEqual([0, 0, 0]); g.crew = [1, -1, 0]; expect(() => check(g)).toThrow();
});
test('Kurze Wartezeiten: höchstens 2,5 Minuten ohne Kauf', () => {
  for (const p of PLAYERS) { let last = 0; for (const b of simulate(B.BALANCE, p).buys) { if (b.kind !== 'Ziel') expect((b.t - last) / 60, `${p.name} ${b.what}`).toBeLessThan(2.5); last = b.t; } }
});
