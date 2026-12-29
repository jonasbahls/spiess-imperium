import type { Engine } from './engine.ts';

export type Award = { id: string; name: string; text: string; icon: string; ok: (e: Engine) => boolean };
/** Erfolge: nur zum Sammeln, ohne Boni. */
export const AWARDS: Award[] = [
  { id: 'erster', name: 'Aller Anfang ist Fleisch', text: 'Verkaufe deinen ersten Döner', icon: 'doner', ok: e => e.g.stats.sold >= 1 },
  { id: 'hundert', name: 'Stammkundschaft', text: 'Verkaufe 100 Döner', icon: 'doner', ok: e => e.g.stats.sold >= 100 },
  { id: 'zehntausend', name: 'Dönerflut', text: 'Verkaufe 10.000 Döner', icon: 'doner', ok: e => e.g.stats.sold >= 10000 },
  { id: 'trinkgeld', name: 'Stimmt so!', text: 'Bediene 20 Kunden selbst und fehlerfrei', icon: 'coin', ok: e => e.g.stats.perfect >= 20 },
  { id: 'tipps', name: 'Flinker Daumen', text: 'Tippe 1.000-mal', icon: 'hand', ok: e => e.g.stats.taps >= 1000 },
  { id: 'messer', name: 'Scharfe Sache', text: 'Kaufe das Scharfe Dönermesser', icon: 'knife', ok: e => e.g.tool >= 4 },
  { id: 'saege', name: 'Kettenreaktion', text: 'Kaufe die Turbo-Kettensäge', icon: 'knife', ok: e => e.g.tool >= 7 },
  { id: 'plasma', name: 'Möge das Fleisch mit dir sein', text: 'Kaufe das Plasma-Schwert', icon: 'knife', ok: e => e.g.tool >= 9 },
  { id: 'hilfe', name: 'Endlich Hilfe', text: 'Stelle den Kassierer ein', icon: 'staff', ok: e => e.g.hired >= 1 },
  { id: 'team', name: 'Läuft von allein', text: 'Stelle alle drei Leute ein', icon: 'staff', ok: e => e.g.hired >= 3 },
  { id: 'profi', name: 'Fortbildungswütig', text: 'Bringe jemanden auf Trainingsstufe 15', icon: 'staff', ok: e => Math.max(...e.g.train) >= 15 },
  { id: 'stufe20', name: 'Doppelt hält besser', text: 'Erreiche Preis-Stufe 20', icon: 'star', ok: e => e.g.level >= 20 },
  { id: 'gourmet', name: 'Gourmet-Tempel', text: 'Verkaufe Gourmet-Döner', icon: 'star', ok: e => e.g.level >= 40 },
  { id: 'eckladen', name: 'Vier feste Wände', text: 'Kaufe den Eckladen', icon: 'shop', ok: e => e.g.shop >= 1 },
  { id: 'innenstadt', name: 'Beste Lage', text: 'Kaufe den Innenstadt-Laden', icon: 'shop', ok: e => e.g.shop >= 2 },
  { id: 'rausch', name: 'Im Dönerrausch', text: 'Zünde 10-mal den Dönerrausch', icon: 'star', ok: e => e.g.stats.rages >= 10 },
  { id: 'gold', name: 'Goldfinger', text: 'Fange 10 Goldene Döner', icon: 'tier5', ok: e => e.g.stats.golds >= 10 },
  { id: 'serie', name: 'Chefsache', text: 'Schaffe eine Serie von 20 Chef-Bestellungen', icon: 'crown', ok: e => e.g.chef.best >= 20 },
  { id: 'konter', name: 'Kalle, zieh Leine!', text: 'Kontere fünf Aktionen von Kebab-Kalle', icon: 'kalle', ok: e => e.g.stats.ads >= 5 },
  { id: 'koenig', name: 'Dönerkönig', text: 'Kaufe Kalles Laden', icon: 'crown', ok: e => e.g.finished },
];
export function checkAwards(e: Engine) {
  for (const a of AWARDS) if (!e.g.awards.includes(a.id) && a.ok(e)) { e.g.awards.push(a.id); e.events.push({ t: 'award', id: a.id }); }
}
