/* Spielstand und Spielablauf, ohne Oberfläche. Rechnet jeden Döner einzeln; die Oberfläche bündelt nur die Darstellung. */
import * as B from './balance.ts';
import { BALANCE, KASSE, BELEG, SCHNITT } from './balance.ts';
import { checkAwards } from './awards.ts';

/** Zutaten: Name und Laden, ab dem es sie gibt. */
export const TOPPINGS = [
  { name: 'Salat', shop: 0 }, { name: 'Zwiebeln', shop: 0 }, { name: 'Soße', shop: 0 },
  { name: 'Tomaten', shop: 1 }, { name: 'Rotkohl', shop: 1 },
  { name: 'Käse', shop: 2 }, { name: 'Scharf', shop: 2 },
];
export const SAUCE = 2;
export const toppingsFor = (shop: number) => TOPPINGS.map((_, i) => i).filter(i => TOPPINGS[i].shop <= shop);

export type Customer = { id: number; look: number; order: number[]; wait: number };
export type Ready = { id: number; tip: number; wrong: boolean };
export type Stats = { time: number; sold: number; taps: number; bestTip: number; earned: number; offline: number; perfect: number; ads: number; shopTime: number[] };
export type Game = {
  v: 1; money: number; shop: number; level: number; tool: number; hired: number; train: number[]; manager: number;
  /** Ausbau: Fleischschale und Theke (pro Laden), Fleischsorte (bleibt) */
  tray: number; desk: number; beef: number;
  old: number[]; finished: boolean; awards: string[]; stats: Stats; sound: boolean; last: number;
  /** laufende Arbeit */
  meat: number; bread: number[] | null; queue: Customer[]; ready: Ready[]; coins: { value: number; n: number };
  work: number[]; ema: number; nextId: number; kalle: { next: number; left: number; act: number }; hints: string[];
};
export type Event =
  | { t: 'sale'; value: number; tip: number; wrong: boolean; auto: boolean }
  | { t: 'cut' | 'auto-cut' | 'made' | 'coins' | 'kalle' | 'kalle-end'; value?: number }
  | { t: 'award'; id: string };

export const newGame = (now = Date.now()): Game => ({
  v: 1, money: 0, shop: 0, level: 1, tool: 0, hired: 0, train: [0, 0, 0], manager: 0, tray: 0, desk: 0, beef: 0, old: [], finished: false, awards: [],
  stats: { time: 0, sold: 0, taps: 0, bestTip: 0, earned: 0, offline: 0, perfect: 0, ads: 0, shopTime: [0] },
  sound: true, last: now, meat: 0, bread: null, queue: [], ready: [], coins: { value: 0, n: 0 }, work: [0, 0, 0], ema: 0, nextId: 0,
  kalle: { next: B.KALLE.every, left: 0, act: 0 }, hints: [],
});

const EMA = 45, STEP = 0.05;
/** Geduld in Sekunden: Bis PATIENCE_FULL gibt es das volle Trinkgeld, danach sinkt es bis PATIENCE auf ein Fünftel. */
export const PATIENCE_FULL = 14, PATIENCE = 60, TIP_LOW = 0.2;
export const tipShare = (wait: number) => 1 - (1 - TIP_LOW) * Math.min(1, Math.max(0, (wait - PATIENCE_FULL) / (PATIENCE - PATIENCE_FULL)));

export class Engine {
  g: Game; b = BALANCE; events: Event[] = []; rnd: () => number;
  private rest = 0;
  constructor(g: Game, rnd: () => number = Math.random) { this.g = g; this.rnd = rnd; this.fill(); }

  // ---- Kennzahlen
  get price() { return B.unitPrice(this.b, this.g.shop, this.g.level, this.g.tool, this.g.beef); }
  get all() { return this.g.hired >= 3; }
  get oldIncome() { return this.g.old.reduce((a, x) => a + x, 0); }
  staffTime(i: number, extra = 0) { return B.staffTime(this.b, i, this.g.train[i] + extra, this.g.tool, this.g.desk); }
  /** Eigene Einnahmen/s ohne Mithelfen, nur wenn alle drei Leute da sind. */
  get autoIncome() { return this.all ? B.autoRate(this.b, this.g.train, this.g.tool, this.g.desk) * B.staffSale(this.price, this.g.train[BELEG]) : 0; }
  get ownIncome() { return Math.max(this.autoIncome, this.g.ema); }
  /** Normale Einnahmen pro Sekunde, ohne Kalles Aktion. */
  get income() { return this.ownIncome + this.oldIncome; }
  get slowest() {
    let w = 0;
    for (let i = 1; i < this.g.hired; i++) if (this.staffTime(i) > this.staffTime(w)) w = i;
    return this.g.hired ? w : -1;
  }
  get kalleOn() { return this.g.kalle.left > 0; }
  get meatCap() { return [3, 5, 8][Math.min(2, this.g.shop)] + B.TRAY_SLOTS * this.g.tray; }
  get readyCap() { return 5 + this.g.shop + 2 * this.g.desk; }
  get toppings() { return toppingsFor(this.g.shop); }

  // ---- Ablauf
  private earn(x: number, own: boolean) {
    this.g.money += x; this.g.stats.earned += x;
    if (own) this.g.ema += x / (this.kalleOn ? B.KALLE.factor : 1) / EMA;
  }
  private fill() {
    const g = this.g, max = this.b.shops[g.shop].queue;
    while (g.queue.length < max) {
      const id = g.nextId++, all = this.toppings;
      let order = id === 0 ? [SAUCE] : all.filter(() => this.rnd() < 0.62);
      if (!order.length) order = [all[Math.floor(this.rnd() * all.length)]];
      g.queue.push({ id, look: Math.floor(this.rnd() * 1e6), order, wait: 0 });
    }
  }
  /** dt Sekunden aktive Spielzeit. */
  tick(dt: number) {
    this.rest += dt;
    while (this.rest >= STEP) { this.rest -= STEP; this.step(STEP); }
  }
  private step(dt: number) {
    const g = this.g, s = g.stats;
    s.time += dt; s.shopTime[g.shop] = (s.shopTime[g.shop] ?? 0) + dt;
    g.ema *= 1 - dt / EMA;
    if (g.old.length) this.earn(this.oldIncome * dt * (this.kalleOn ? B.KALLE.factor : 1), false);
    for (const c of g.queue) c.wait += dt;
    if (g.shop >= B.KALLE.fromShop && !g.finished) {
      if (g.kalle.left > 0) { g.kalle.left -= dt; if (g.kalle.left <= 0) this.kalleEnd(); }
      else if ((g.kalle.next -= dt) <= 0) { g.kalle.left = B.KALLE.duration; g.kalle.act++; this.events.push({ t: 'kalle' }); }
    }
    for (let i = 0; i < g.hired; i++) g.work[i] += dt / this.staffTime(i);
    this.flow();
  }
  private kalleEnd() { this.g.kalle.left = 0; this.g.kalle.next = B.KALLE.every; this.events.push({ t: 'kalle-end' }); }
  /** Fertige Arbeitsschritte weiterreichen. Hinten anfangen, damit vorne Platz frei wird. */
  private flow() {
    const g = this.g;
    if (g.hired > KASSE) {
      while (g.work[KASSE] >= 1 && g.ready.length) { g.work[KASSE]--; this.sell(g.ready.shift()!); }
      if (g.work[KASSE] > 1) g.work[KASSE] = 1;
    }
    if (g.hired > BELEG) {
      while (g.work[BELEG] >= 1 && g.meat >= 1 && g.ready.length < this.readyCap) {
        g.work[BELEG]--; g.meat--;
        const wrong = this.rnd() < B.errorRate(g.train[BELEG]);
        g.ready.push({ id: -1, tip: wrong ? 0 : B.STAFF_TIP, wrong });
        this.events.push({ t: 'made' });
      }
      if (g.work[BELEG] > 1) g.work[BELEG] = 1;
    }
    if (g.hired > SCHNITT) {
      while (g.work[SCHNITT] >= 1 && g.meat + 1 <= this.meatCap) { g.work[SCHNITT]--; g.meat++; this.events.push({ t: 'auto-cut' }); }
      if (g.work[SCHNITT] > 1) g.work[SCHNITT] = 1;
    }
    if (this.events.length > 400) this.events.splice(0, this.events.length - 400);
  }
  private sell(r: Ready) {
    const g = this.g, f = this.kalleOn ? B.KALLE.factor : 1, tip = this.price * B.TIP_MAX * r.tip * f, value = this.price * f + tip;
    if (r.id < 0) { g.queue.shift(); this.fill(); }
    this.count(tip);
    if (g.hired > KASSE) this.earn(value, true);
    else { g.coins.value += value; g.coins.n++; }
    this.events.push({ t: 'sale', value, tip, wrong: r.wrong, auto: g.hired > KASSE });
    checkAwards(this);
  }
  private count(tip: number) { const s = this.g.stats; s.sold++; if (tip > s.bestTip) s.bestTip = tip; }

  // ---- Handgriffe
  /** Tipp auf den Spieß. */
  tapSpit(): boolean {
    const g = this.g; g.stats.taps++;
    if (g.meat >= this.meatCap) return false;
    g.meat = Math.min(this.meatCap, g.meat + (g.hired > SCHNITT ? B.HELP : 1) / this.b.tools[g.tool].taps + 1e-9);
    this.events.push({ t: 'cut' }); this.flow();
    return true;
  }
  /** Mithelfen an einer besetzten Station (Theke oder Kasse). */
  help(i: number): boolean {
    const g = this.g; g.stats.taps++;
    if (g.hired <= i) return false;
    if (i === BELEG ? g.meat < 1 || g.ready.length >= this.readyCap : !g.ready.length) return false;
    g.work[i] += B.HELP / B.HELP_TAPS[i]; this.flow();
    return true;
  }
  tapBread(): boolean {
    const g = this.g; g.stats.taps++;
    if (g.hired > BELEG || g.bread || g.meat < 1) return false;
    g.meat--; g.bread = [];
    return true;
  }
  tapTopping(i: number): boolean {
    const g = this.g; g.stats.taps++;
    if (g.hired > BELEG || !g.bread || !this.toppings.includes(i)) return false;
    g.bread = g.bread.includes(i) ? g.bread.filter(x => x !== i) : [...g.bread, i];
    return true;
  }
  matches(c: Customer) { const b = this.g.bread; return !!b && b.length === c.order.length && c.order.every(x => b.includes(x)); }
  /** Döner übergeben; ohne Kunden-Nummer an den ersten, zu dem er passt, sonst an den vordersten. */
  serve(id?: number): boolean {
    const g = this.g; g.stats.taps++;
    if (!g.bread || g.hired > BELEG) return false;
    if (g.hired > KASSE && g.ready.length >= this.readyCap) return false;
    const c = id === undefined ? g.queue.find(q => this.matches(q)) ?? g.queue[0] : g.queue.find(q => q.id === id);
    if (!c) return false;
    const wrong = !this.matches(c), r = { id: c.id, tip: wrong ? 0 : tipShare(c.wait), wrong };
    if (!wrong) g.stats.perfect++;
    g.bread = null; g.queue = g.queue.filter(q => q !== c); this.fill();
    if (g.hired > KASSE) g.ready.push(r); else this.sell(r);
    return true;
  }
  collect(): number {
    const g = this.g, v = g.coins.value; g.stats.taps++;
    if (!v) return 0;
    this.earn(v, true); g.coins = { value: 0, n: 0 };
    this.events.push({ t: 'coins', value: v });
    return v;
  }

  // ---- Käufe
  private pay(cost: number) { if (this.g.money < cost) return false; this.g.money -= cost; return true; }
  get toolCost() { const t = this.b.tools[this.g.tool + 1]; return t && t.shop <= this.g.shop ? t.cost : Infinity; }
  get levelCost() { return B.priceCost(this.b, this.g.shop, this.g.level); }
  trainCost(i: number) { return B.trainCost(this.b, this.g.shop, this.g.train[i]); }
  get trayCost() { return this.g.hired > KASSE ? B.trayCost(this.b, this.g.shop, this.g.tray) : Infinity; }
  get deskCost() { return this.g.hired > BELEG ? B.deskCost(this.b, this.g.shop, this.g.desk) : Infinity; }
  get beefCost() { return B.beefCost(this.b, this.g.shop, this.g.beef); }
  get managerCost() { return this.g.shop >= 1 ? this.b.managerCost[this.g.manager] ?? Infinity : Infinity; }
  get goalCost() { return this.g.finished ? Infinity : this.b.shops[this.g.shop].goal; }
  private bought(ok: boolean) { if (ok) checkAwards(this); return ok; }
  buyTool() { return this.bought(this.pay(this.toolCost) && !!++this.g.tool); }
  buyLevel() { return this.bought(this.pay(this.levelCost) && !!++this.g.level); }
  buyTrain(i: number) { return this.bought(i < this.g.hired && this.pay(this.trainCost(i)) && !!++this.g.train[i]); }
  buyTray() { return this.bought(this.pay(this.trayCost) && !!++this.g.tray); }
  buyDesk() { return this.bought(this.pay(this.deskCost) && !!++this.g.desk); }
  buyBeef() { return this.bought(this.pay(this.beefCost) && !!++this.g.beef); }
  buyManager() { return this.bought(this.pay(this.managerCost) && !!++this.g.manager); }
  hire() {
    const g = this.g;
    if (g.hired >= 3 || !this.pay(this.b.hire[g.hired])) return false;
    // Angefangene Handarbeit geht nicht verloren.
    if (g.hired === KASSE) this.collect();
    if (g.hired === BELEG && g.bread) { g.bread = null; g.meat = Math.min(this.meatCap, g.meat + 1); }
    g.work[g.hired] = 0; g.hired++;
    return this.bought(true);
  }
  buyGoal() {
    const g = this.g, own = this.ownIncome;
    if (!this.pay(this.goalCost)) return false;
    if (g.shop === this.b.shops.length - 1) { g.finished = true; g.kalle.left = 0; }
    else {
      Object.assign(g, {
        shop: g.shop + 1, money: 0, level: 1, train: [0, 0, 0], tray: 0, desk: 0, old: [...g.old, own * B.OLD_SHOP],
        meat: 0, bread: null, queue: [], ready: [], coins: { value: 0, n: 0 }, work: [0, 0, 0], ema: 0, kalle: { next: B.KALLE.every, left: 0, act: 0 },
      });
      g.stats.shopTime[g.shop] = 0; this.fill();
    }
    return this.bought(true);
  }
  get adCost() { return Math.min(this.g.money, this.income * B.KALLE.adSeconds); }
  counterAd() {
    if (!this.kalleOn) return false;
    this.g.money -= this.adCost; this.g.stats.ads++; this.kalleEnd(); checkAwards(this);
    return true;
  }

  // ---- Offline
  get offlineHours() { return B.offlineHours(this.b, this.g.manager, this.g.tray); }
  offlineGain(seconds: number) {
    if (!this.all || !(seconds > 0)) return 0;
    return (this.autoIncome + this.oldIncome) * B.offlineShare(this.b, this.g.manager) * Math.min(seconds, 3600 * this.offlineHours);
  }
  applyOffline(seconds: number) {
    const v = this.offlineGain(seconds), g = this.g;
    g.money += v; g.stats.earned += v; g.stats.offline += v;
    if (seconds > 60) for (const c of g.queue) c.wait = 0;
    if (v) checkAwards(this);
    return v;
  }
}
