import { expect, test } from 'vitest';
import { BELEG, CHEF, KASSE, RAGE, SCHNITT } from '../src/core/balance.ts';
import { Engine, newGame } from '../src/core/engine.ts';

const make = (o = {}) => { let x = 11; return new Engine(Object.assign(newGame(0), o), () => (x = (x * 16807) % 2147483647) / 2147483647); };
const run = (e: Engine, s: number) => { for (let i = 0; i < s / 0.05; i++) e.tick(0.05); };

test('Theke: Beleger macht wirklich mehrere Döner auf einmal', () => {
  const e = make({ hired: 2, desk: 4, meat: 3 }); e.g.kalle.next = 1e9; e.g.work[KASSE] = -1e9;
  const t = e.rawTime(BELEG); run(e, t - 0.2); expect(e.g.ready.length).toBe(0); run(e, 0.4); expect(e.g.ready.length).toBe(2);
});
test('Schale: Schneider schneidet mehr Portionen auf einmal', () => {
  const e = make({ hired: 3, tray: 4, meat: 0 }); e.g.work[BELEG] = -1e9;
  const t = e.rawTime(SCHNITT); run(e, t - 0.2); expect(e.g.meat).toBe(0); run(e, 0.4); expect(e.g.meat).toBe(2);
});
test('Voll ausgebaut wachsen alle drei Stationen gleich', () => {
  const e = make({ hired: 3, tray: 12, desk: 12 }); expect([0, 1, 2].map(i => e.lanes(i))).toEqual([4, 4, 4]);
});
test('Dönerrausch zählt dreifach, endet und geht nur mit voller Leiste', () => {
  const e = make(); expect(e.startRage()).toBe(false); e.g.rage = 1; expect(e.startRage()).toBe(true); expect(e.boost).toBe(RAGE.factor); expect(e.startRage()).toBe(false);
  run(e, RAGE.seconds + 0.2); expect(e.boost).toBe(1);
});
test('Goldener Döner: erscheint, zahlt nur einmal, verschwindet sonst', () => {
  const e = make(); expect(e.catchGold()).toBe(null); e.g.gold.next = 0; run(e, 0.1); const m = e.g.money;
  expect(e.catchGold()).toBe('money'); expect(e.g.money).toBeGreaterThan(m); expect(e.catchGold()).toBe(null);
  e.g.gold.next = 0; run(e, 13); expect(e.g.gold.left).toBe(0);
});
test('Aufträge: Belohnung erst nach dem Ziel, danach ein neuer', () => {
  const e = make(); expect(e.claimJob()).toBe(0); e.g.job.have = e.g.job.n; const k = e.g.job.k;
  expect(e.claimJob()).toBeGreaterThan(0); expect(e.g.job.k).not.toBe(k); expect(e.claimJob()).toBe(0);
});
test('Chef-Bestellung: Reihenfolge, Serie, Fehler und Zeit', () => {
  const e = make({ hired: 2 }), c = e.g.chef, solve = () => { run(e, CHEF.gap + 0.1); [...c.seq].forEach(t => expect(e.tapChef(t)).toBe(true)); };
  solve(); const first = c.streak; solve(); expect([first, c.streak]).toEqual([1, 2]); expect(e.g.stats.chefs).toBe(2);
  run(e, CHEF.gap + 0.1); expect(e.tapChef((c.seq[0] + 1) % 3 === c.seq[0] ? 9 : c.seq[0] === 0 ? 1 : 0)).toBe(false); expect(c.streak).toBe(0);
  solve2(); function solve2() { [...c.seq].slice(c.at).forEach(t => e.tapChef(t)); }
  expect(c.streak).toBe(1); run(e, CHEF.gap + 60); expect(c.streak).toBe(1); // liegen lassen kostet nichts
  e.tapChef(c.seq[0]); run(e, CHEF.time + 0.2); expect(c.streak).toBe(0); expect(c.seq.length).toBeGreaterThan(0);
});
test('Vor dem Beleger gibt es keine Chef-Bestellung', () => { const e = make({ hired: 1 }); run(e, 20); expect(e.g.chef.seq.length).toBe(0); });
