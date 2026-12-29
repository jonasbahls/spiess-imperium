import { expect, test } from 'vitest';
import { BALANCE, OPENING } from '../src/core/balance.ts';
import { Engine, newGame } from '../src/core/engine.ts';
import { PLAYERS, simulate } from '../src/core/planner.ts';
import { check } from '../src/services/save.ts';

test('Umzug: halbe Trainings, Startgeld, Große Eröffnung mit Ende', () => {
  const e = new Engine(Object.assign(newGame(0), { hired: 3, train: [8, 11, 0], money: BALANCE.shops[0].goal, level: 20 }), () => 0.5), own = e.ownIncome;
  expect(e.buyGoal()).toBe(true); expect(e.g.train).toEqual([4, 6, 0]); expect(e.g.money).toBeCloseTo(own * OPENING.cash); expect(e.boost).toBe(OPENING.factor);
  for (let i = 0; i < (OPENING.seconds + 1) * 20; i++) e.tick(0.05); expect(e.g.openLeft).toBe(0);
});
test('Neuer Laden: nach höchstens 5 Minuten wieder über den alten Einnahmen (ohne Boni)', () => {
  const r = simulate(BALANCE, PLAYERS[1]), t0 = r.shopEnd[0];
  let end = r.startRates[0], now = r.startRates[1], back = Infinity;
  for (const b of r.buys) { if (b.shop === 0) end *= 1 + b.gain; if (b.shop === 1) { now *= 1 + b.gain; if (now >= end && back === Infinity) back = b.t - t0; } }
  expect(back).toBeLessThan(300);
});
test('Stände vor 1.3 im Eckladen bekommen alles nachträglich, aber nur einmal', () => {
  const g: any = { ...newGame(0), shop: 1, old: [90], hired: 3, train: [0, 9, 1], money: 500 }; delete g.openLeft;
  const a = check(JSON.parse(JSON.stringify(g))); expect(a.train).toEqual([5, 9, 6]); expect(a.money).toBeGreaterThan(500); expect(a.openLeft).toBe(OPENING.seconds);
  const b = check(JSON.parse(JSON.stringify(a))); expect(b.money).toBe(a.money); expect(b.train).toEqual(a.train);
});
