import * as B from './balance.ts';
import type { Balance } from './balance.ts';

export type Player = { name: string; tps: number; active: number; cheapest?: boolean; sessions?: { play: number; gaps: number[] } };
export type State = { shop: number; money: number; level: number; tool: number; hired: number; train: number[]; manager: number; tray: number; desk: number; beef: number; crew: number[]; old: number[]; duel?: boolean };
export type Buy = { t: number; what: string; cost: number; shop: number; kind: string; gain: number };
export type Result = { shopEnd: number[]; total: number; buys: Buy[]; offline: number; end: State; days: number; startRates: number[] };

/**
 * Döner pro Sekunde. Der Spieler verteilt seine Zeit ideal: Freie Stationen macht er ganz,
 * an besetzten Stationen zählt sein Handgriff ein Drittel (HELP).
 */
export function rate(b: Balance, s: State, p: Player): number {
  const own = [B.HAND[0], B.HAND[1], b.tools[s.tool].taps / p.tps];
  const st = [0, 1, 2].map(i => i < s.hired
    ? { base: 1 / B.staffTime(b, i, s.train[i], s.tool, s.desk, s.tray, s.crew[i]), cost: (i === 2 ? own[2] : B.HELP_TAPS[i] / p.tps) / B.HELP }
    : { base: 0, cost: own[i] }).sort((x, y) => x.base - y.base);
  let budget = p.active * (s.hired > B.BELEG && b.steps.length ? 1 - chefShare(s.shop, p) : 1) * (s.duel ? 1 - DUEL_TIME / DUEL_CYCLE : 1), r = st[0].base, cost = 0;
  for (let i = 0; i < 3; i++) {
    cost += st[i].cost;
    const next = i < 2 ? st[i + 1].base : Infinity;
    if ((next - r) * cost >= budget) return r + budget / cost;
    budget -= (next - r) * cost; r = next;
  }
  return r;
}
export function ownIncome(b: Balance, s: State, p: Player): number {
  const price = B.unitPrice(b, s.shop, s.level, s.tool, s.beef);
  return rate(b, s, p) * (s.hired > B.BELEG ? B.staffSale(price, s.train[B.BELEG]) : price * (1 + B.TIP_MAX * 0.8));
}
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** Sekunden pro Tipp bei einer Chef-Bestellung: hinschauen und die richtige Zutat treffen. */
export const CHEF_TAP = 0.5;
const chefCycle = (shop: number, p: Player) => B.CHEF.gap + ((B.CHEF.length + shop) * CHEF_TAP) / p.active;
/** Anteil der aktiven Zeit, der in Chef-Bestellungen fließt. */
const chefShare = (shop: number, p: Player) => ((B.CHEF.length + shop) * CHEF_TAP) / p.active / chefCycle(shop, p);
/** Duell: mittlere Dauer mit Countdown und Ergebnis, mittlerer Abstand. Jedes zweite wird gewonnen. */
const DUEL_TIME = 28, DUEL_CYCLE = (B.DUEL.min + B.DUEL.max) / 2 + 5 + DUEL_TIME;
/** Mittlerer Zuschlag durch Dönerrausch (r, auf eigene Verkäufe) sowie Goldenen Döner und Aufträge (x, Sekunden Einnahmen pro Sekunde). */
export function bonus(b: Balance, p: Player, s?: State) {
  if (!b.steps.length) return { r: 0, x: 0 }; // Plan und Version 1.0 hatten keine Boni
  const G = B.GOLD, R = B.RAGE, fill = 1 / R.fillTime + 0.5 * p.active * p.tps * R.perTap, cycle = 1 / fill + 5 + R.seconds;
  const gold = (G.money.p * G.money.s + G.jackpot.p * G.jackpot.s + G.rage.p * R.seconds * (R.factor - 1) + G.happy.p * G.happy.s) * p.active / ((G.min + G.max) / 2 + 4);
  return { r: (R.seconds * (R.factor - 1)) / cycle, x: gold + B.JOB.reward / JOB_TIME + (s && s.hired > B.BELEG ? (B.CHEF.pay * CHEF_AVG) / chefCycle(s.shop, p) : 0) + (s?.duel ? (0.5 * B.DUEL.reward) / DUEL_CYCLE : 0) };
}
/** Gemessen mit dem Bot: so lange dauert ein Auftrag im Schnitt. */
/** Gemessen: mittlerer Serien-Faktor. */
export const CHEF_AVG = 2.4;
export const JOB_TIME = 80;
export const income = (b: Balance, s: State, p: Player) => { const o = ownIncome(b, s, p), k = bonus(b, p, s), old = sum(s.old); return o * (1 + k.r) + old + k.x * (o + old); };

export type Opt = { what: string; kind: string; cost: number; next: State; saveUp?: number };
/** Mindestanteil des Preises, der vor dem Ladenziel zurückkommen muss, damit ein Kauf als sinnvoll gilt. */
export const BACK = 1 / 3;
/** Filialleiter kaufen, sobald die Stufe höchstens so viele Sekunden Einnahmen kostet. */
export const FL_WAIT = 60;
export const HIRE_WAIT = 150;
export function options(b: Balance, s: State): Opt[] {
  const o: Opt[] = [{ what: `Preis ${s.level + 1}`, kind: 'Preis', cost: B.priceCost(b, s.shop, s.level), next: { ...s, level: s.level + 1 } }];
  const t = b.tools[s.tool + 1];
  if (t && t.shop <= s.shop) o.push({ what: t.name, kind: 'Werkzeug', cost: t.cost, next: { ...s, tool: s.tool + 1 } });
  const beef = B.beefCost(b, s.shop, s.beef), tray = B.trayCost(b, s.shop, s.tray), desk = B.deskCost(b, s.shop, s.desk);
  if (beef < Infinity) o.push({ what: b.beef[s.beef + 1].name, kind: 'Fleisch', cost: beef, next: { ...s, beef: s.beef + 1 } });
  if (tray < Infinity && s.hired > B.KASSE) o.push({ what: `Schale ${s.tray + 1}`, kind: 'Schale', cost: tray, next: { ...s, tray: s.tray + 1 } });
  if (desk < Infinity && s.hired > B.BELEG) o.push({ what: `Theke ${s.desk + 1}`, kind: 'Theke', cost: desk, next: { ...s, desk: s.desk + 1 } });
  const names = ['Kassierer', 'Beleger', 'Schneider'];
  if (s.hired < 3) o.push({ what: names[s.hired], kind: 'Personal', cost: b.hire[s.hired], next: { ...s, hired: s.hired + 1 } });
  for (let i = 0; i < s.hired; i++) o.push({
    what: `Training ${names[i]} ${s.train[i] + 1}`, kind: `Training ${names[i]}`, cost: B.trainCost(b, s.shop, s.train[i]),
    next: { ...s, train: s.train.map((x, j) => x + +(i === j)) },
  });
  if (s.hired === 3) for (let i = 0; i < 3; i++) {
    const cost = B.crewCost(b, s.shop, s.crew[i]);
    if (cost < Infinity) o.push({ what: `${s.crew[i] + 2}. ${names[i]}`, kind: `Kollege ${names[i]}`, cost, next: { ...s, crew: s.crew.map((x, j) => x + +(i === j)) } });
  }
  return o;
}

/** Nächster Kauf dieses Spielertyps; null = auf das Ladenziel sparen. */
export function choose(b: Balance, s: State, p: Player, manager = false): Opt | null {
  const inc = income(b, s, p), goal = b.shops[s.shop].goal;
  const toGoal = Math.max(0, goal - s.money) / inc;
  let best: Opt | null = null, score = Infinity;
  const opts: (Opt & { total?: number; after?: State })[] = options(b, s);
  if (!p.cheapest) { // „Noch n Stufen bis x2“ sieht auch der Spieler: die Stufen bis zum Meilenstein als Paket bewerten
    let l = s.level, total = 0;
    do total += B.priceCost(b, s.shop, l++); while (l % 10);
    opts.push({ ...opts[0], total, after: { ...s, level: l } });
    // Kollegen lohnen sich erst richtig, wenn jede Station einen bekommt: auch das als Paket, angefangen beim Engpass.
    const few = Math.min(...s.crew), at = [0, 1, 2].filter(i => s.crew[i] === few), one = B.crewCost(b, s.shop, few);
    if (s.hired === 3 && one < Infinity) {
      const slow = at.reduce((x, y) => (B.staffTime(b, y, s.train[y], s.tool, s.desk, s.tray, s.crew[y]) > B.staffTime(b, x, s.train[x], s.tool, s.desk, s.tray, s.crew[x]) ? y : x));
      opts.push({ ...opts.find(c => c.kind === `Kollege ${['Kassierer', 'Beleger', 'Schneider'][slow]}`)!, total: one * at.length, after: { ...s, crew: s.crew.map(x => Math.max(x, few + 1)) } });
    }
  }
  for (const c of opts) {
    const total = c.total ?? c.cost;
    const inc2 = income(b, c.after ?? c.next, p), wait = Math.max(0, total - s.money) / inc;
    // Anteil des Kaufpreises, der bis zum Ladenziel wieder hereinkommt.
    const back = (inc2 / inc - 1) * Math.max(0, toGoal - wait) * inc / total;
    if (back < (p.cheapest ? 0 : p.active === 1 ? 1 : BACK)) continue;
    const v = p.cheapest ? c.cost : wait + total / Math.max(1e-12, inc2 - inc);
    if (v < score) { score = v; best = c; }
  }
  // Personal ist das Etappenziel jedes Spielers: einstellen, sobald Person plus Einarbeitung
  // (bis die Einnahmen nicht mehr niedriger sind) höchstens HIRE_WAIT Sekunden Einnahmen kosten.
  const h = options(b, s).find(c => c.kind === 'Personal');
  if (h) {
    let n = h.next, cost = h.cost;
    for (let k = 0; k < 25 && income(b, n, p) < inc; k++) {
      cost += B.trainCost(b, s.shop, n.train[s.hired]);
      n = { ...n, train: n.train.map((x, j) => x + +(j === s.hired)) };
    }
    if (cost / inc < HIRE_WAIT && s.money + inc * HIRE_WAIT > cost && toGoal > 120) best = { ...h, saveUp: cost };
  }
  // Filialleiter: siehe FL_WAIT
  if (manager && s.shop >= 1 && s.manager < b.managerCost.length) {
    const cost = b.managerCost[s.manager];
    if (cost < inc * FL_WAIT && toGoal > 300) best = { what: `Filialleiter ${s.manager + 1}`, kind: 'Filialleiter', cost, next: { ...s, manager: s.manager + 1 } };
  }
  // Auch der Planlose spart, wenn der Zielbalken in 5 Minuten voll wäre.
  if (p.cheapest && toGoal < 300) best = null;
  return best;
}

export function simulate(b: Balance, p: Player, o: { kalle?: boolean; react?: number; useOffline?: boolean; manager?: boolean; from?: State } = {}): Result {
  let s: State = o.from ?? { shop: 0, money: 0, level: 1, tool: 0, hired: 0, train: [0, 0, 0], manager: 0, tray: 0, desk: 0, beef: 0, crew: [0, 0, 0], old: [] };
  let t = 0, offline = 0, gapNo = 0, nextGap = p.sessions?.play ?? Infinity, days = 0;
  const buys: Buy[] = [], shopEnd: number[] = [], startRates: number[] = [];
  const dt = 0.25;
  let kalleAt = Infinity, kalleLeft = 0, target: Opt | null = null, saving = false, cached = 0;

  let own = 0, open = 0;
  const pick = () => { cached = income(b, s, p); own = ownIncome(b, s, p) * (1 + bonus(b, p, s).r); target = choose(b, s, p, o.manager); saving = !target; };
  pick();
  startRates.push(income(b, s, p));
  while (t < 40 * 3600) {
    if (o.kalle && kalleLeft <= 0 && t >= kalleAt) { kalleLeft = B.KALLE.duration; }
    const inc = cached * (kalleLeft > 0 ? B.KALLE.factor : 1);
    if (kalleLeft > 0) {
      kalleLeft -= dt;
      if (o.react !== undefined && B.KALLE.duration - kalleLeft >= o.react) { s.money -= Math.min(s.money, B.KALLE.adSeconds * cached); kalleLeft = 0; }
      if (kalleLeft <= 0) kalleAt = t + B.KALLE.every;
    }
    if (!s.duel && b.steps.length && t >= B.DUEL.min) { s.duel = true; pick(); }
    t += dt; s.money += inc * dt;
    if (open > 0) { open -= dt; s.money += own * (B.OPENING.factor - 1) * dt; }
    if (t >= nextGap) { // Pause zwischen zwei Sitzungen
      nextGap += p.sessions!.play;
      const gap = p.sessions!.gaps[gapNo++ % p.sessions!.gaps.length]; days += (gap + p.sessions!.play) / 86400;
      if (o.useOffline && s.hired === 3) {
        const auto = B.autoRate(b, s.train, s.tool, s.desk, s.tray, s.crew) * B.staffSale(B.unitPrice(b, s.shop, s.level, s.tool, s.beef), s.train[1]) + sum(s.old);
        const e = auto * B.offlineShare(b, s.manager) * Math.min(gap, 3600 * B.offlineHours(b, s.manager));
        offline += e; s.money += e;
        if (kalleLeft > 0) { kalleLeft = 0; kalleAt = t + B.KALLE.every; }
      }
      pick();
    }
    for (let guard = 0; guard < 500; guard++) {
      if (s.money >= b.shops[s.shop].goal) {
        buys.push({ t, what: b.shops[s.shop].goalName, cost: b.shops[s.shop].goal, shop: s.shop, kind: 'Ziel', gain: 0 });
        shopEnd.push(t);
        if (s.shop === b.shops.length - 1) return { shopEnd, total: t, buys, offline, end: s, days, startRates };
        s = { ...s, shop: s.shop + 1, money: b.steps.length ? B.OPENING.cash * ownIncome(b, s, p) : 0, level: 1, train: B.keepTrain(b, s.train), tray: 0, desk: 0, crew: [0, 0, 0], old: [...s.old, B.OLD_SHOP * ownIncome(b, s, p)] };
        startRates.push(income(b, s, p)); if (b.steps.length) open = B.OPENING.seconds;
        if (s.shop === B.KALLE.fromShop) kalleAt = t + B.KALLE.every;
        pick(); break;
      }
      if (saving || !target || s.money < ((target as Opt).saveUp ?? (target as Opt).cost)) break;
      const c = target as Opt, before = income(b, s, p);
      s = { ...c.next, money: s.money - c.cost };
      buys.push({ t, what: c.what, cost: c.cost, shop: s.shop, kind: c.kind, gain: income(b, s, p) / before - 1 });
      pick();
    }
  }
  return { shopEnd, total: Infinity, buys, offline, end: s, days, startRates };
}

export const PLAYERS: Player[] = [
  { name: 'Ideal', tps: 5, active: 1 },
  { name: 'Normal', tps: 4, active: 0.8 },
  { name: 'Gemütlich', tps: 4, active: 0.6 },
  { name: 'Planlos', tps: 4, active: 0.8, cheapest: true },
];
