import { expect, test } from 'vitest';
import { Engine, newGame } from '../src/core/engine.ts';
import { fromCode, load, save, toCode, type Store } from '../src/services/save.ts';
import { cost, num } from '../src/ui/format.ts';

const mem = () => { const m = new Map<string, string>(); return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: k => { m.delete(k); } } as Store & { m: Map<string, string> }; };
const played = () => { const e = new Engine({ ...newGame(), hired: 3, tool: 4, level: 12, train: [3, 4, 5], money: 123.45, meat: 1 }); e.tick(300); return e.g; };

test('Speichern und Laden', () => { const s = mem(), g = played(); save(s, g); expect(load(s)).toEqual(g); });
test('Kaputter Stand: Sicherung wird benutzt, Original bleibt liegen', () => {
  const s = mem(), g = played(); save(s, g, undefined, Date.now() + 1e9); s.m.set('spiess.save', '{kaputt');
  expect(load(s)!.level).toBe(12); expect(s.m.get('spiess.broken')).toBe('{kaputt');
});
test('Alter Stand ohne neue Felder bleibt ladbar', () => {
  const s = mem(), g: any = played(); delete g.hints; delete g.stats.ads; delete g.tray; delete g.desk; delete g.beef; // Stand aus Version 1.0
  s.m.set('spiess.save', JSON.stringify(g));
  expect(load(s)).toMatchObject({ level: 12, hints: [], tray: 0, desk: 0, beef: 0, stats: { ads: 0 } });
});
test('Speicher-Code', () => {
  const g = played(), c = toCode(g), back = fromCode(` ${c.slice(0, 40)}\n${c.slice(40)} `);
  expect({ ...back, last: 0 }).toEqual({ ...g, last: 0 });
  for (const bad of ['', 'abc', c.slice(0, -3), c.replace(/[a-f0-9]$/, x => x === '0' ? '1' : '0'), c.slice(0, 60) + 'X' + c.slice(61)]) expect(() => fromCode(bad)).toThrow();
  for (const change of [{ money: -1 }, { money: null }, { shop: 9 }, { tool: 9 }, { hired: 1.5 }, { train: [1] }, { queue: [{}] }]) expect(() => fromCode(toCode({ ...g, ...change } as any))).toThrow('gültigen');
});
test('Zahlen', () => {
  expect(num(6)).toBe('6'); expect(num(2.4)).toBe('2,40'); expect(num(1234)).toBe('1.234'); expect(num(12345)).toBe('12,3 Tsd.'); expect(num(5.3e6)).toBe('5,30 Mio.'); expect(num(860e6)).toBe('860 Mio.'); expect(num(1.5e9)).toBe('1,50 Mrd.');
  expect(cost(7.321)).toBe('7,33 €');
});
