/* Speichern, Laden und Speicher-Code. Neue Felder bekommen beim Laden Standardwerte, alte Stände bleiben gültig. */
import { BALANCE, OLD_SHOP, OPENING } from '../core/balance.ts';
import { JOBS, newGame, TOPPINGS, type Game } from '../core/engine.ts';

const KEY = 'spiess.save', BACKUP = 'spiess.backup', BROKEN = 'spiess.broken';
export const TEST_KEY = 'spiess.test';

/** Übliche Erfahrung nach dem Umzug in Laden 2 und 3, für ältere Stände. */
const OLD_TRAIN = [[], [5, 6, 6], [11, 12, 9]];

const num = (x: unknown, lo = 0, hi = 1e300) => typeof x === 'number' && Number.isFinite(x) && x >= lo && x <= hi;
const int = (x: unknown, lo: number, hi: number) => num(x, lo, hi) && Number.isInteger(x);
const nums = (x: unknown, n: number, ok: (v: unknown) => boolean) => Array.isArray(x) && x.length === n && x.every(ok);
const order = (x: unknown) => Array.isArray(x) && x.every(i => int(i, 0, TOPPINGS.length - 1));

/** Prüft einen Spielstand vollständig. Wirft bei unmöglichen Werten. */
export function check(raw: any): Game {
  if (!raw || typeof raw !== 'object' || raw.v !== 1) throw new Error('Unbekanntes Format');
  const base = newGame(); base.duel.next = 60; // älterer Stand: das erste Duell kommt bald
  const g = { ...base, ...raw, stats: { ...base.stats, ...raw.stats }, kalle: { ...base.kalle, ...raw.kalle }, coins: { ...base.coins, ...raw.coins }, gold: { ...base.gold, ...raw.gold }, job: { ...base.job, ...raw.job }, chef: { ...base.chef, ...raw.chef }, duel: { ...base.duel, ...raw.duel } } as Game;
  // Vor Version 1.6 waren die Stufen doppelt (Schale) und viermal (Theke) so groß: gleiche Leistung in kleinen Stufen.
  if (raw.fine === undefined) { g.tray *= 2; g.desk *= 4; g.fine = true; }
  // Stände vor Version 1.3 bekommen Erfahrung und Große Eröffnung nachträglich.
  if (raw.openLeft === undefined && g.shop > 0 && !g.finished && Array.isArray(g.train) && Array.isArray(g.old)) { g.train = g.train.map((x, i) => (i < g.hired ? Math.max(x, OLD_TRAIN[g.shop]?.[i] ?? 0) : x)); g.openLeft = OPENING.seconds; if (g.old.length) g.money += (g.old[g.old.length - 1] / OLD_SHOP) * OPENING.cash; }
  const s = g.stats, ok = num(g.money) && int(g.shop, 0, BALANCE.shops.length - 1) && int(g.level, 1, 2000) && int(g.tool, 0, BALANCE.tools.length - 1)
    && BALANCE.tools[g.tool].shop <= g.shop && int(g.hired, 0, 3) && nums(g.train, 3, x => int(x, 0, 2000)) && int(g.manager, 0, BALANCE.managerCost.length)
    && int(g.tray, 0, 40) && int(g.desk, 0, 40) && int(g.beef, 0, BALANCE.beef.length - 1) && BALANCE.beef[g.beef].shop <= g.shop
    && nums(g.crew, 3, x => int(x, 0, 20)) && nums(g.old, g.shop, x => num(x)) && num(g.last) && num(g.meat) && num(g.ema) && int(g.nextId, 0, 1e15) && nums(g.work, 3, x => num(x, 0, 1))
    && Array.isArray(g.awards) && g.awards.every(a => typeof a === 'string') && Array.isArray(g.hints) && g.hints.every(a => typeof a === 'string')
    && (g.bread === null || order(g.bread)) && Array.isArray(g.queue) && g.queue.length <= 20 && g.queue.every(q => q && num(q.id) && num(q.look) && num(q.wait) && order(q.order))
    && Array.isArray(g.ready) && g.ready.length <= 50 && g.ready.every(r => r && num(r.id, -1) && num(r.tip, 0, 1))
    && num(g.coins.value) && num(g.coins.n) && num(g.kalle.next, -10) && num(g.kalle.left) && num(g.kalle.act)
    && num(g.rage, 0, 1) && num(g.rageLeft, 0, 60) && num(g.happyLeft, 0, 1e4) && num(g.openLeft, 0, OPENING.seconds) && num(g.gold.next, -10) && num(g.gold.left, 0, 60) && num(g.gold.n)
    && order(g.chef.seq) && [g.chef.id, g.chef.look, g.chef.at, g.chef.left, g.chef.streak, g.chef.best].every(x => num(x)) && num(g.chef.next, -10)
    && num(g.duel.next, -10) && typeof g.duel.ready === 'boolean' && num(g.duel.pace, 1, 1000) && int(g.duel.won, 0, 1e9) && int(g.duel.lost, 0, 1e9)
    && JOBS.includes(g.job.k) && num(g.job.n, 1) && num(g.job.have)
    && [s.time, s.sold, s.taps, s.bestTip, s.earned, s.offline, s.perfect, s.ads, s.rages, s.golds, s.chefs, s.jobs].every(x => num(x)) && Array.isArray(s.shopTime) && s.shopTime.every(x => num(x));
  if (!ok) throw new Error('Ungültige Werte');
  g.finished = !!g.finished; g.sound = !!g.sound; g.fine = true;
  return g;
}

export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export function load(store: Store, key = KEY): Game | null {
  for (const k of key === KEY ? [KEY, BACKUP] : [key]) {
    let raw: string | null = null;
    try { raw = store.getItem(k); if (raw) return check(JSON.parse(raw)); }
    catch { try { if (raw) store.setItem(BROKEN, raw); } catch { /* Speicher voll oder gesperrt */ } }
  }
  return null;
}
let backupAt = 0;
export function save(store: Store, g: Game, key = KEY, now = Date.now()): boolean {
  g.last = now;
  try {
    const text = JSON.stringify(g);
    store.setItem(key, text);
    if (key === KEY && now - backupAt > 120000) { store.setItem(BACKUP, text); backupAt = now; }
    return true;
  } catch { return false; }
}
export function wipe(store: Store) { for (const k of [KEY, BACKUP]) store.removeItem(k); }

function crc(text: string) {
  let c = 0xffffffff;
  for (let i = 0; i < text.length; i++) { c ^= text.charCodeAt(i); for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; }
  return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}
export function toCode(g: Game): string {
  const b = btoa(JSON.stringify(g)); // Der Spielstand enthält nur ASCII-Zeichen.
  return `SPIESS1.${b}.${crc(b)}`;
}
export function fromCode(code: string): Game {
  const m = /^SPIESS1\.([A-Za-z0-9+/=]+)\.([0-9a-f]{8})$/.exec(code.replace(/\s+/g, ''));
  if (!m) throw new Error('Das ist kein vollständiger Speicher-Code.');
  if (crc(m[1]) !== m[2]) throw new Error('Der Code ist beschädigt. Bitte noch einmal ganz kopieren.');
  try { const g = check(JSON.parse(atob(m[1]))); g.last = Date.now(); return g; }
  catch { throw new Error('Der Code enthält keinen gültigen Spielstand.'); }
}
