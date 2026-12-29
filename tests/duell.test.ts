import { expect, test } from 'vitest';
import { BALANCE, DUEL } from '../src/core/balance.ts';
import { Engine, newGame } from '../src/core/engine.ts';
import { check } from '../src/services/save.ts';

const make = (o = {}) => { let x = 5; return new Engine(Object.assign(newGame(0), o), () => (x = (x * 16807) % 2147483647) / 2147483647); };
const run = (e: Engine, s: number) => { for (let i = 0; i < s / 0.05; i++) e.tick(0.05); };
const start = (e: Engine) => { e.g.duel.next = 0; run(e, 1); expect(e.startDuel()).toBe(true); run(e, DUEL.count + 0.1); expect(e.duel!.phase).toBe('run'); };
const win = (e: Engine) => { while (e.duel!.phase === 'run') e.tapDuel(e.duel!.orders[e.duel!.done][e.duel!.at]); };

test('Knopf kommt nach 5 bis 8 Minuten, bleibt da und startet nie von allein', () => {
  const e = make(); run(e, DUEL.min - 5); expect(e.g.duel.ready).toBe(false); expect(e.startDuel()).toBe(false);
  run(e, 600); expect(e.g.duel.ready).toBe(true); expect(e.duel).toBe(null);
  expect(e.startDuel()).toBe(true); run(e, 3.1); win(e); expect(e.g.duel.next).toBeGreaterThanOrEqual(DUEL.min); expect(e.g.duel.next).toBeLessThanOrEqual(DUEL.max);
});
test('Sieg: angezeigter Gewinn, 3 bis 5 Minuten Einnahmen, Kalle wird schneller', () => {
  const e = make({ hired: 3, shop: 1, old: [90], train: [5, 6, 6] }); e.g.duel.next = 0; run(e, 1); const inc = e.income; e.startDuel(); const p = e.duel!.prize; run(e, 3.1);
  expect(p / inc).toBeGreaterThan(180); expect(p / inc).toBeLessThan(300); const m = e.g.money, pace = e.g.duel.pace; win(e);
  expect(e.duel!.phase).toBe('won'); expect(e.g.money).toBeCloseTo(m + p); expect(e.g.duel.pace).toBeLessThan(pace); e.closeDuel(); expect(e.duel).toBe(null); expect(e.g.duel.ready).toBe(false);
});
test('Niederlage kostet nichts, Kalle wird langsamer', () => {
  const e = make(); start(e); const m = e.g.money, pace = e.g.duel.pace; run(e, pace * 1.05); expect(e.duel!.phase).toBe('lost'); expect(e.g.money).toBe(m); expect(e.g.duel.pace).toBeGreaterThan(pace);
});
test('Falsche Zutat sperrt eine Sekunde', () => {
  const e = make(); start(e); const d = e.duel!, w = d.orders[0][0]; expect(e.tapDuel((w + 1) % 3)).toBe(false); expect(e.tapDuel(w)).toBe(null); run(e, 0.8); expect(e.tapDuel(w)).toBe(null); run(e, 0.3); expect(e.tapDuel(w)).toBe(true);
});
test('Bude verdient weiter, Goldener Döner, Chef und Kalles Werbung pausieren', () => {
  const e = make({ hired: 3, shop: 1, old: [90], train: [5, 6, 6] }); start(e); const a = [e.g.gold.next, e.g.chef.next, e.g.kalle.next], m = e.g.money; run(e, 10);
  expect([e.g.gold.next, e.g.chef.next, e.g.kalle.next]).toEqual(a); expect(e.g.money).toBeGreaterThan(m);
});
test('Knöpfe tauschen ab dem Eckladen nach jedem Döner die Plätze, im Imbisswagen nie', () => {
  for (const shop of [0, 1]) { const e = make({ shop, old: shop ? [5] : [] }); start(e); const seen = new Set([e.duel!.buttons.join()]); while (e.duel!.phase === 'run') { e.tapDuel(e.duel!.orders[e.duel!.done][e.duel!.at]); seen.add(e.duel!.buttons.join()); expect([...e.duel!.buttons].sort()).toEqual(e.toppings); } if (shop) expect(seen.size).toBeGreaterThan(2); else expect(seen.size).toBe(1); }
});
test('Kalle passt sich an: gute und schlechte Spieler gewinnen etwa jedes zweite Duell', () => {
  for (const need of [13, 22, 38]) { const e = make(); let won = 0; for (let i = 0; i < 120; i++) { e.g.duel.next = 0; e.g.duel.ready = false; run(e, 0.8); e.startDuel(); run(e, 3.1); run(e, need * (0.85 + e.rnd() * 0.3)); const w = e.duel!.phase === 'run'; if (w) win(e); if (i >= 20 && w) won++; e.closeDuel(); } expect(won).toBeGreaterThan(38); expect(won).toBeLessThan(62); }
});
test('Unterbrechung zählt neu herunter und behält den Stand; ältere Spielstände bleiben gültig', () => {
  const e = make(); start(e); e.tapDuel(e.duel!.orders[0][0]); e.holdDuel(); expect([e.duel!.phase, e.duel!.at]).toEqual(['count', 1]);
  const g: any = { ...newGame(0), shop: 1, old: [90], hired: 3, train: [7, 7, 7], level: 21, money: 12345 }; delete g.duel; const a = check(JSON.parse(JSON.stringify(g)));
  expect([a.money, a.level, a.train, a.duel.next]).toEqual([12345, 21, [7, 7, 7], 60]); expect(BALANCE.shops.length).toBe(3);
});
