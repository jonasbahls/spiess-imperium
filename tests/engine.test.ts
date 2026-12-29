import { expect, test } from 'vitest';
import * as B from '../src/core/balance.ts';
import { AWARDS } from '../src/core/awards.ts';
import { Bot } from '../src/core/bot.ts';
import { Engine, newGame, type Game } from '../src/core/engine.ts';
import { PLAYERS } from '../src/core/planner.ts';

const seeded = (x = 7) => () => (x = (x * 16807) % 2147483647) / 2147483647;
const make = (g: Partial<Game> = {}) => new Engine({ ...newGame(0), ...g }, seeded());

test('Ein Döner von Hand', () => {
  const e = make();
  expect(e.g.queue.length).toBe(3); expect(e.g.queue[0].order).toEqual([2]);
  expect(e.tapBread()).toBe(false);
  for (let i = 0; i < 10; i++) e.tapSpit();
  expect(Math.floor(e.g.meat)).toBe(1);
  expect(e.tapBread()).toBe(true); e.tapTopping(2); expect(e.serve()).toBe(true);
  expect(e.g.money).toBe(0); expect(e.g.coins.value).toBeCloseTo(2.5);
  e.collect(); expect(e.g.money).toBeCloseTo(2.5);
});
test('Falsche Zutaten: kein Trinkgeld, voller Preis, Kunden gehen nie', () => {
  const e = make(); e.g.meat = 1; e.tapBread(); e.serve(); expect(e.g.coins.value).toBe(2);
  const ids = e.g.queue.map(q => q.id); e.tick(3600); expect(e.g.queue.map(q => q.id)).toEqual(ids);
});
test('Vorrat ist auf 3 Portionen begrenzt', () => { const e = make(); for (let i = 0; i < 99; i++) e.tapSpit(); expect(e.g.meat).toBe(3); });
test('Einnahmen stimmen auch bei hohem Tempo', () => {
  for (const train of [[0, 0, 0], [10, 12, 6], [25, 27, 15]]) {
    const e = make({ shop: 2, old: [0, 0], hired: 3, tool: 9, level: 50, train }); e.g.finished = true; // ohne Kalle
    e.tick(60); const a = e.g.money, want = e.autoIncome * 3000; e.tick(3000);
    expect(Math.abs((e.g.money - a) / want - 1)).toBeLessThan(0.02);
  }
});
test('Mithelfen am Engpass bringt mehr', () => {
  const e = make({ hired: 3, tool: 3 }), f = make({ hired: 3, tool: 3 });
  for (let i = 0; i < 6000; i++) { e.tick(0.05); f.tick(0.05); if (i % 5 === 0) f.tapSpit(); }
  expect(f.g.stats.sold).toBeGreaterThan(e.g.stats.sold);
});
test('Ladenwechsel', () => {
  const e = make({ money: 1e6, level: 22, tool: 4, hired: 3, train: [6, 9, 8], awards: ['erster'] }), own = e.autoIncome;
  expect(e.buyGoal()).toBe(true);
  expect(e.g).toMatchObject({ shop: 1, money: 0, level: 1, tool: 4, hired: 3, train: [0, 0, 0] });
  expect(e.oldIncome).toBeCloseTo(own * 0.1); expect(e.g.awards).toContain('erster');
});
test('Kalle: 45 Sekunden 30 % weniger, Werbung beendet sofort', () => {
  const e = make({ shop: 1, old: [100], money: 1000 }); e.g.kalle.next = 0.01; e.tick(0.1); expect(e.kalleOn).toBe(true);
  const m = e.g.money; e.tick(10); expect(e.g.money - m).toBeCloseTo(700, -1);
  const c = e.adCost, n = e.g.money; expect(c).toBeCloseTo(800); e.counterAd(); expect(e.kalleOn).toBe(false); expect(e.g.money).toBeCloseTo(n - c);
  e.tick(350); expect(e.kalleOn).toBe(false); e.tick(11); expect(e.kalleOn).toBe(true); e.tick(45.1); expect(e.kalleOn).toBe(false);
});
test('Fleischschale: erst mit Kassierer, mehr Plätze, längere Offline-Zeit', () => {
  const e = make({ money: 1e9 }); expect(e.buyTray()).toBe(false); e.hire(); expect(e.buyTray()).toBe(true);
  for (let i = 0; i < 99; i++) e.tapSpit(); expect(Math.floor(e.g.meat)).toBe(5); expect(e.offlineHours).toBeCloseTo(2 + 1 / 6);
  for (let i = 0; i < 20; i++) e.buyTray(); expect(e.g.tray).toBe(B.BALANCE.trayMax); expect(e.meatCap).toBe(15);
});
test('Theke: erst mit Beleger, Beleger und Kassierer arbeiten mehrfach', () => {
  const e = make({ money: 1e9, hired: 1 }); expect(e.buyDesk()).toBe(false); e.hire(); expect(e.buyDesk()).toBe(true); expect(e.staffTime(0)).toBeCloseTo(3); expect(e.staffTime(1)).toBeCloseTo(4.5); expect(e.staffTime(2)).toBeCloseTo(24);
  const run = (desk: number) => { const f = make({ shop: 2, old: [0, 0], hired: 3, tool: 9, desk }); f.g.finished = true; f.tick(3000); return f.g.stats.sold; };
  expect(run(1) / run(0)).toBeCloseTo(2, 1); expect(run(3) / run(0)).toBeCloseTo(4, 1);
});
test('Fleischsorte hebt den Preis und bleibt beim Ladenwechsel, Schale und Theke nicht', () => {
  const e = make({ money: 1e9, hired: 3, tray: 2, desk: 1 }), p = e.price; expect(e.buyBeef()).toBe(true); expect(e.price).toBeCloseTo(p * 1.2); e.buyBeef(); expect(e.buyBeef()).toBe(false); // nächste Sorte erst in Laden 2
  e.buyGoal(); expect(e.g).toMatchObject({ beef: 2, tray: 0, desk: 0 });
});
test('Offline', () => {
  const e = make({ hired: 3, train: [5, 5, 5] }), i = e.income;
  expect(e.offlineGain(3600)).toBeCloseTo(i * 1800); expect(e.offlineGain(1e6)).toBeCloseTo(i * 3600); expect(e.offlineGain(-5)).toBe(0);
  e.g.manager = 5; expect(e.offlineGain(1e6)).toBeCloseTo(i * 12 * 3600 * 0.75);
  expect(make({ hired: 2 }).offlineGain(3600)).toBe(0);
});
test('Personal nur in der richtigen Reihenfolge, Geld wird nie negativ', () => {
  const e = make({ money: B.BALANCE.hire[0] + B.BALANCE.hire[1] }); expect(e.buyTrain(0)).toBe(false); expect(e.hire()).toBe(true); expect(e.hire()).toBe(true); expect(e.g.money).toBe(0); expect(e.hire()).toBe(false); expect(e.g.hired).toBe(2);
});
for (const p of PLAYERS) test(`Kompletter Durchlauf im echten Spiel: ${p.name}`, () => {
  const e = make(), bot = new Bot(e, p);
  while (!e.g.finished && e.g.stats.time < 36000) { bot.tick(0.05); e.tick(0.05); e.events.length = 0; }
  expect(e.g.finished).toBe(true); expect(e.g.stats.time / 3600).toBeGreaterThan(2.75); expect(e.g.stats.time / 3600).toBeLessThan(4.5);
  expect(e.g.tool).toBe(B.BALANCE.tools.length - 1); expect(e.g.beef).toBe(B.BALANCE.beef.length - 1); expect(e.g.awards.length).toBe(AWARDS.length);
  const n = e.g.stats.sold; e.tick(60); expect(e.g.stats.sold).toBeGreaterThan(n); expect(e.kalleOn).toBe(false); // endlos weiter
});
