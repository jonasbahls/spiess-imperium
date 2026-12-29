import { expect, test } from 'vitest';
import * as B from '../src/core/balance.ts';
import { Engine, newGame } from '../src/core/engine.ts';
import { PLAYERS, simulate } from '../src/core/planner.ts';
import { check } from '../src/services/save.ts';

const b = B.BALANCE;
test('Schale und Theke verteilen sich über den ganzen Laden', () => {
  const r = simulate(b, PLAYERS[1]);
  for (const s of [1, 2]) for (const k of ['Schale', 'Theke']) {
    const t0 = r.shopEnd[s - 1], all = r.buys.filter(x => x.shop === s && x.kind === k).map(x => (x.t - t0) / 60);
    expect(all.length, k).toBeGreaterThanOrEqual(10); expect(all.filter(t => t < 10).length, k).toBeLessThanOrEqual(b.steps[s] * 0.65); expect(all[all.length - 1], k).toBeGreaterThan(20);
  }
});
test('Jede Theken-Stufe hilft, alle 4 Stufen kommt ein Brett dazu', () => {
  const e = new Engine(Object.assign(newGame(0), { hired: 3 }));
  let old = Infinity; for (let n = 0; n <= 20; n++) { e.g.desk = n; expect(e.staffTime(B.BELEG)).toBeLessThan(old); old = e.staffTime(B.BELEG); expect(e.lanes(B.BELEG)).toBe(1 + Math.floor(n / 4)); expect(e.rawTime(B.BELEG) / e.lanes(B.BELEG)).toBeCloseTo(old); }
});
test('Alte Spielstände behalten genau ihre Leistung', () => {
  const g: any = { ...newGame(0), shop: 1, old: [90], hired: 3, train: [5, 6, 6], tray: 6, desk: 3, level: 20 }; delete g.fine;
  const a = check(JSON.parse(JSON.stringify(g))); expect([a.tray, a.desk]).toEqual([12, 12]); const e = new Engine(a);
  expect([0, 1, 2].map(i => e.lanes(i))).toEqual([4, 4, 4]); expect(e.meatCap).toBe(5 + 12); expect(e.trayCost).toBeLessThan(Infinity); expect(e.deskCost).toBeLessThan(Infinity);
  const again = check(JSON.parse(JSON.stringify(a))); expect([again.tray, again.desk]).toEqual([12, 12]);
});
