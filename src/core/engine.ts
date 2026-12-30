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
export type Stats = { time: number; sold: number; taps: number; bestTip: number; earned: number; offline: number; perfect: number; ads: number; rages: number; golds: number; chefs: number; jobs: number; shopTime: number[] };
export type Game = {
  v: 1; money: number; shop: number; level: number; tool: number; hired: number; train: number[]; manager: number;
  /** Ausbau: Fleischschale und Theke (pro Laden), Fleischsorte (bleibt) */
  tray: number; desk: number; beef: number;
  old: number[]; finished: boolean; awards: string[]; stats: Stats; sound: boolean; last: number;
  /** laufende Arbeit */
  meat: number; bread: number[] | null; queue: Customer[]; ready: Ready[]; coins: { value: number; n: number };
  work: number[]; ema: number; nextId: number; kalle: { next: number; left: number; act: number }; hints: string[];
  /** Boni: Rausch-Leiste, Restzeiten, Goldener Döner, Auftrag */
  rage: number; rageLeft: number; happyLeft: number; openLeft: number; gold: { next: number; left: number; n: number }; job: Job;
  /** Chef-Bestellung: Zutaten der Reihe nach, at = nächste, streak = Serie */
  chef: Chef;
  duel: DuelState;
  /** Kleine Ausbaustufen seit Version 1.6 */
  fine: boolean;
  /** Zusätzliche Kollegen je Station, gehören zum Laden */
  crew: number[];
};
export type Event =
  | { t: 'sale'; value: number; tip: number; wrong: boolean; auto: boolean }
  | { t: 'cut' | 'auto-cut' | 'made' | 'coins' | 'kalle' | 'kalle-end'; value?: number }
  | { t: 'award'; id: string }
  | { t: 'rage' | 'rage-end' | 'gold' | 'gold-gone' | 'job-done' }
  | { t: 'chef'; value: number; streak: number }
  | { t: 'chef-new' | 'chef-late' }
  | { t: 'duel-ready' | 'duel-go' }
  | { t: 'duel-end'; won: boolean; value: number }
  | { t: 'prize'; prize: Prize; value: number };
export type Prize = 'money' | 'jackpot' | 'rage' | 'happy';
export type Chef = { id: number; look: number; seq: number[]; at: number; left: number; next: number; streak: number; best: number };
/** Gespeichert: next = Zeit bis zum nächsten Duell, ready = Knopf wartet, pace = Kalles Tempo. */
export type DuelState = { next: number; ready: boolean; pace: number; won: number; lost: number };
/** Laufendes Duell, wird nicht gespeichert. kalle = Zeitpunkte seiner Zutaten, given = was er schon belegt hat. */
export type Duel = { phase: 'count' | 'run' | 'won' | 'lost'; count: number; t: number; orders: number[][]; done: number; at: number; lock: number; kalle: number[]; given: number; buttons: number[]; prize: number };
/** Auftrag: k = Art, n = Ziel, have = Fortschritt */
export type Job = { k: JobKind; n: number; have: number };
export const JOBS = ['sell', 'earn', 'buy', 'perfect', 'rage', 'gold', 'train'] as const;
export type JobKind = (typeof JOBS)[number];

export const newGame = (now = Date.now()): Game => ({
  v: 1, money: 0, shop: 0, level: 1, tool: 0, hired: 0, train: [0, 0, 0], manager: 0, tray: 0, desk: 0, beef: 0, old: [], finished: false, awards: [],
  stats: { time: 0, sold: 0, taps: 0, bestTip: 0, earned: 0, offline: 0, perfect: 0, ads: 0, rages: 0, golds: 0, chefs: 0, jobs: 0, shopTime: [0] },
  sound: true, last: now, meat: 0, bread: null, queue: [], ready: [], coins: { value: 0, n: 0 }, work: [0, 0, 0], ema: 0, nextId: 0,
  kalle: { next: B.KALLE.every, left: 0, act: 0 }, hints: [],
  rage: B.RAGE.start, rageLeft: 0, happyLeft: 0, openLeft: 0, gold: { next: B.GOLD.first, left: 0, n: 0 }, job: { k: 'sell', n: 3, have: 0 },
  chef: { id: 0, look: 0, seq: [], at: 0, left: 0, next: B.CHEF.first, streak: 0, best: 0 },
  duel: { next: B.DUEL.min, ready: false, pace: B.DUEL.pace, won: 0, lost: 0 }, fine: true, crew: [0, 0, 0],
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
  staffTime(i: number, extra = 0) { return B.staffTime(this.b, i, this.g.train[i] + extra, this.g.tool, this.g.desk, this.g.tray, this.g.crew[i]); }
  /** Dauer eines Durchgangs und Döner pro Durchgang. */
  rawTime(i: number, extra = 0) { return this.staffTime(i, extra) * this.lanes(i); }
  lanes(i: number) { return B.batch(i, this.g.desk, this.g.tray); }
  /** Faktor auf Verkäufe durch Rausch und Happy Hour. */
  get boost() { return (this.g.rageLeft > 0 ? B.RAGE.factor : 1) * (this.g.happyLeft > 0 ? B.GOLD.happy.factor : 1) * (this.g.openLeft > 0 ? B.OPENING.factor : 1); }
  /** Eigene Einnahmen/s ohne Mithelfen, nur wenn alle drei Leute da sind. */
  get autoIncome() { return this.all ? B.autoRate(this.b, this.g.train, this.g.tool, this.g.desk, this.g.tray, this.g.crew) * B.staffSale(this.price, this.g.train[BELEG]) : 0; }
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
  get readyCap() { return 5 + this.g.shop + Math.floor(this.g.desk / 2); }
  get toppings() { return toppingsFor(this.g.shop); }

  // ---- Ablauf
  private earn(x: number, own: boolean) {
    this.g.money += x; this.g.stats.earned += x;
    if (own) this.job('earn', x);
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
    if (this.duel) this.duelStep(dt);
    else if (g.duel.ready) this.duelAge += dt;
    else if ((g.duel.next -= dt) <= 0) { g.duel.ready = true; this.duelAge = 0; this.events.push({ t: 'duel-ready' }); }
    // Im Duell läuft die Bude weiter, aber nichts verlangt Aufmerksamkeit.
    const calm = !this.duel;
    if (g.shop >= B.KALLE.fromShop && !g.finished && (calm || g.kalle.left > 0)) {
      if (g.kalle.left > 0) { g.kalle.left -= dt; if (g.kalle.left <= 0) this.kalleEnd(); }
      else if ((g.kalle.next -= dt) <= 0) { g.kalle.left = B.KALLE.duration; g.kalle.act++; this.events.push({ t: 'kalle' }); }
    }
    if (g.rageLeft > 0) { if ((g.rageLeft -= dt) <= 0) { g.rageLeft = 0; this.events.push({ t: 'rage-end' }); } } else this.fillRage(dt / B.RAGE.fillTime);
    if (g.hired > BELEG && calm) {
      const c = g.chef;
      if (!c.seq.length) { if ((c.next -= dt) <= 0) this.newChef(); }
      else if (c.at > 0 && c.left > 0 && (c.left -= dt) <= 0) { c.left = 0; if (c.streak) this.events.push({ t: 'chef-late' }); c.streak = 0; }
    }
    if (g.openLeft > 0) g.openLeft = Math.max(0, g.openLeft - dt);
    if (g.happyLeft > 0) g.happyLeft = Math.max(0, g.happyLeft - dt);
    if (!calm) { /* Goldener Döner wartet */ }
    else if (g.gold.left > 0) { if ((g.gold.left -= dt) <= 0) { this.nextGold(); this.events.push({ t: 'gold-gone' }); } }
    else if ((g.gold.next -= dt) <= 0) { g.gold.left = B.GOLD.stay; g.gold.n++; this.events.push({ t: 'gold' }); }
    for (let i = 0; i < g.hired; i++) g.work[i] += dt / this.rawTime(i);
    this.flow();
  }
  private kalleEnd() { this.g.kalle.left = 0; this.g.kalle.next = B.KALLE.every; this.events.push({ t: 'kalle-end' }); }
  /** Fertige Arbeitsschritte weiterreichen. Hinten anfangen, damit vorne Platz frei wird. */
  private flow() {
    const g = this.g;
    if (g.hired > KASSE) {
      while (g.work[KASSE] >= 1 && g.ready.length) { g.work[KASSE]--; for (const r of g.ready.splice(0, this.lanes(KASSE))) this.sell(r); }
      if (g.work[KASSE] > 1) g.work[KASSE] = 1;
    }
    if (g.hired > BELEG) {
      // Auf jedem freien Brett entsteht ein Döner, solange Fleisch und Platz da sind.
      for (let n; g.work[BELEG] >= 1 && (n = Math.min(this.lanes(BELEG), Math.floor(g.meat + 1e-9), this.readyCap - g.ready.length)) >= 1;) {
        g.work[BELEG]--; g.meat = Math.max(0, g.meat - n);
        for (let k = 0; k < n; k++) { const wrong = this.rnd() < B.errorRate(g.train[BELEG]); g.ready.push({ id: -1, tip: wrong ? 0 : B.STAFF_TIP, wrong }); }
        this.events.push({ t: 'made' });
      }
      if (g.work[BELEG] > 1) g.work[BELEG] = 1;
    }
    if (g.hired > SCHNITT) {
      const n = this.lanes(SCHNITT);
      while (g.work[SCHNITT] >= 1 && g.meat + n <= this.meatCap + 1e-9) { g.work[SCHNITT]--; g.meat += n; this.events.push({ t: 'auto-cut' }); }
      if (g.work[SCHNITT] > 1) g.work[SCHNITT] = 1;
    }
    if (this.events.length > 400) this.events.splice(0, this.events.length - 400);
  }
  private sell(r: Ready) {
    const g = this.g, f = (this.kalleOn ? B.KALLE.factor : 1) * this.boost, tip = this.price * B.TIP_MAX * r.tip * f, value = this.price * f + tip;
    if (r.id < 0) { g.queue.shift(); this.fill(); }
    g.ema += value / f / EMA; // normale Einnahmen, ohne Boni und ohne Kalle
    this.count(tip); this.job('sell');
    if (g.hired > KASSE) this.earn(value, true);
    else { g.coins.value += value; g.coins.n++; }
    this.events.push({ t: 'sale', value, tip, wrong: r.wrong, auto: g.hired > KASSE });
    checkAwards(this);
  }
  private count(tip: number) { const s = this.g.stats; s.sold++; if (tip > s.bestTip) s.bestTip = tip; }

  // ---- Handgriffe
  /** Tipp auf den Spieß. */
  tapSpit(): boolean {
    const g = this.g; this.touch();
    if (g.meat >= this.meatCap) return false;
    g.meat = Math.min(this.meatCap, g.meat + (g.hired > SCHNITT ? B.HELP : 1) / this.b.tools[g.tool].taps + 1e-9);
    this.events.push({ t: 'cut' }); this.flow();
    return true;
  }
  /** Mithelfen an einer besetzten Station (Theke oder Kasse). */
  help(i: number): boolean {
    const g = this.g; this.touch();
    if (g.hired <= i) return false;
    if (i === BELEG ? g.meat < 1 || g.ready.length >= this.readyCap : !g.ready.length) return false;
    g.work[i] += B.HELP / B.HELP_TAPS[i] / this.lanes(i); this.flow();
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
    if (!wrong) { g.stats.perfect++; this.job('perfect'); this.fillRage(B.RAGE.perPerfect); }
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
  /** Kollegen gibt es, sobald alle drei Stationen besetzt sind. */
  crewCost(i: number) { return this.all ? B.crewCost(this.b, this.g.shop, this.g.crew[i]) : Infinity; }
  get trayCost() { return this.g.hired > KASSE ? B.trayCost(this.b, this.g.shop, this.g.tray) : Infinity; }
  get deskCost() { return this.g.hired > BELEG ? B.deskCost(this.b, this.g.shop, this.g.desk) : Infinity; }
  get beefCost() { return B.beefCost(this.b, this.g.shop, this.g.beef); }
  get managerCost() { return this.g.shop >= 1 ? this.b.managerCost[this.g.manager] ?? Infinity : Infinity; }
  get goalCost() { return this.g.finished ? Infinity : this.b.shops[this.g.shop].goal; }
  private bought(ok: boolean) { if (ok) { this.job('buy'); checkAwards(this); } return ok; }
  buyTool() { return this.bought(this.pay(this.toolCost) && !!++this.g.tool); }
  buyLevel() { return this.bought(this.pay(this.levelCost) && !!++this.g.level); }
  buyTrain(i: number) { const ok = i < this.g.hired && this.pay(this.trainCost(i)) && !!++this.g.train[i]; if (ok) this.job('train'); return this.bought(ok); }
  buyCrew(i: number) { return this.bought(this.pay(this.crewCost(i)) && !!++this.g.crew[i]); }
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
    g.rageLeft = 0; g.happyLeft = 0;
    if (g.shop === this.b.shops.length - 1) { g.finished = true; g.kalle.left = 0; }
    else {
      Object.assign(g, {
        shop: g.shop + 1, money: own * B.OPENING.cash, level: 1, train: B.keepTrain(this.b, g.train), openLeft: B.OPENING.seconds, tray: 0, desk: 0, crew: [0, 0, 0], old: [...g.old, own * B.OLD_SHOP],
        meat: 0, bread: null, queue: [], ready: [], coins: { value: 0, n: 0 }, work: [0, 0, 0], ema: 0, kalle: { next: B.KALLE.every, left: 0, act: 0 },
      });
      Object.assign(g.chef, { seq: [], next: B.CHEF.first });
      g.stats.shopTime[g.shop] = 0; this.fill(); this.newJob();
    }
    return this.bought(true);
  }
  get adCost() { return Math.min(this.g.money, this.income * B.KALLE.adSeconds); }
  counterAd() {
    if (!this.kalleOn) return false;
    this.g.money -= this.adCost; this.g.stats.ads++; this.kalleEnd(); checkAwards(this);
    return true;
  }

  // ---- Boni
  private touch() { this.g.stats.taps++; if (this.g.rageLeft <= 0) this.fillRage(B.RAGE.perTap); }
  private fillRage(x: number) { this.g.rage = Math.min(1, this.g.rage + x); }
  /** Dönerrausch zünden. Vertreibt auch Kalle. */
  startRage(): boolean {
    const g = this.g; if (g.rage < 1 || g.rageLeft > 0) return false;
    g.rage = 0; this.rush(); return true;
  }
  private rush() {
    const g = this.g; g.rageLeft = B.RAGE.seconds; g.stats.rages++; this.job('rage'); this.events.push({ t: 'rage' });
    if (this.kalleOn) this.kalleEnd(); checkAwards(this);
  }
  private nextGold() { this.g.gold.left = 0; this.g.gold.next = B.GOLD.min + this.rnd() * (B.GOLD.max - B.GOLD.min); }
  /** Belohnung in Sekunden normaler Einnahmen, mindestens ein paar Döner wert. */
  worth(seconds: number) { return Math.max(this.income * seconds, this.price * seconds / 25); }
  private gift(x: number) { this.g.money += x; this.g.stats.earned += x; }
  catchGold(): Prize | null {
    const g = this.g, G = B.GOLD; if (g.gold.left <= 0) return null;
    // Der allererste bringt immer Geld, danach entscheidet der Zufall.
    let r = g.stats.golds ? this.rnd() : 0; this.nextGold(); g.stats.golds++; this.job('gold');
    const prize: Prize = r < G.money.p ? 'money' : (r -= G.money.p) < G.rage.p ? 'rage' : (r -= G.rage.p) < G.happy.p ? 'happy' : 'jackpot';
    const value = prize === 'money' ? this.worth(G.money.s) : prize === 'jackpot' ? this.worth(G.jackpot.s) : 0;
    this.gift(value); if (prize === 'happy') g.happyLeft += G.happy.s; if (prize === 'rage') this.rush();
    this.events.push({ t: 'prize', prize, value }); checkAwards(this); return prize;
  }
  private newChef() {
    const g = this.g, all = this.toppings, seq: number[] = [];
    for (let i = 0; i < B.CHEF.length + g.shop; i++) { const pool = all.filter(t => t !== seq[i - 1]); seq.push(pool[Math.floor(this.rnd() * pool.length)]); }
    Object.assign(g.chef, { id: g.chef.id + 1, look: Math.floor(this.rnd() * 1e6), seq, at: 0, left: B.CHEF.time }); this.events.push({ t: 'chef-new' });
  }
  get chefReward() { return this.worth(B.CHEF.pay * B.chefFactor(this.g.chef.streak)); }
  /** Zutat für die Chef-Bestellung: true = richtig, false = falsch (Serie weg), null = gerade keine Bestellung. */
  tapChef(i: number): boolean | null {
    const g = this.g, c = g.chef; g.stats.taps++; if (!c.seq.length) return null;
    if (c.seq[c.at] !== i) { c.streak = 0; return false; }
    if (++c.at < c.seq.length) return true;
    const value = this.chefReward; this.gift(value); c.streak++; c.best = Math.max(c.best, c.streak); c.seq = []; c.next = B.CHEF.gap; g.stats.chefs++;
    if (g.rageLeft <= 0) this.fillRage(B.CHEF.rage); this.job('perfect'); this.events.push({ t: 'chef', value, streak: c.streak }); checkAwards(this);
    return true;
  }
  // ---- Döner-Duell
  duel: Duel | null = null;
  /** So lange ist der Knopf schon zu sehen. */
  duelAge = 0;
  get duelPrize() { return this.worth(B.DUEL.reward); }
  /** Erst kurz nach dem Erscheinen startbar, damit kein Tipp auf etwas anderes das Duell auslöst. */
  startDuel(): boolean {
    const g = this.g, D = B.DUEL, all = this.toppings; if (!g.duel.ready || this.duel || this.duelAge < 0.7) return false;
    const orders = Array.from({ length: D.doner }, () => { const o: number[] = []; while (o.length < D.items) { const pool = all.filter(t => t !== o[o.length - 1]); o.push(pool[Math.floor(this.rnd() * pool.length)]); } return o; });
    const steps = Array.from({ length: D.doner * D.items }, () => 0.7 + this.rnd() * 0.6), sum = steps.reduce((a, x) => a + x, 0), total = g.duel.pace * (0.97 + this.rnd() * 0.06);
    let t = 0; const kalle = steps.map(x => (t += (x / sum) * total));
    this.duel = { phase: 'count', count: D.count, t: 0, orders, done: 0, at: 0, lock: 0, kalle, given: 0, buttons: [...all], prize: this.duelPrize };
    return true;
  }
  /** Unterbrochen (Handy gesperrt, Fenster offen): Stand behalten und neu herunterzählen. */
  holdDuel() { const d = this.duel; if (d && (d.phase === 'run' || d.phase === 'count')) { d.phase = 'count'; d.count = B.DUEL.count; } }
  private duelStep(dt: number) {
    const d = this.duel!;
    if (d.phase === 'count') { if ((d.count -= dt) <= 0) { d.phase = 'run'; this.events.push({ t: 'duel-go' }); } return; }
    if (d.phase !== 'run') return;
    d.t += dt; d.lock = Math.max(0, d.lock - dt);
    while (d.given < d.kalle.length && d.t >= d.kalle[d.given]) d.given++;
    if (d.given >= d.kalle.length) this.duelEnd(false);
  }
  /** true = richtig, false = falsch (gesperrt), null = zählt gerade nicht. */
  tapDuel(i: number): boolean | null {
    const d = this.duel; if (!d || d.phase !== 'run' || d.lock > 0) return null; this.g.stats.taps++;
    if (d.orders[d.done][d.at] !== i) { d.lock = B.DUEL.lock; return false; }
    if (++d.at < B.DUEL.items) return true;
    d.at = 0;
    if (++d.done >= B.DUEL.doner) this.duelEnd(true);
    else if (this.g.shop >= B.DUEL.shuffleFrom) for (let k = d.buttons.length - 1; k > 0; k--) { const r = Math.floor(this.rnd() * (k + 1)); [d.buttons[k], d.buttons[r]] = [d.buttons[r], d.buttons[k]]; }
    return true;
  }
  private duelEnd(won: boolean) {
    const d = this.duel!, s = this.g.duel, D = B.DUEL; d.phase = won ? 'won' : 'lost'; d.lock = 0;
    s.ready = false; s.next = D.min + this.rnd() * (D.max - D.min); s.pace = Math.min(D.slowest, Math.max(D.fastest, won ? s.pace * D.step : s.pace / D.step));
    if (won) { s.won++; this.gift(d.prize); } else s.lost++;
    this.events.push({ t: 'duel-end', won, value: won ? d.prize : 0 }); checkAwards(this);
  }
  closeDuel() { if (this.duel?.phase === 'won' || this.duel?.phase === 'lost') this.duel = null; }
  private job(k: JobKind, x = 1) { const j = this.g.job; if (j.k !== k || j.have >= j.n) return; j.have = Math.min(j.n, j.have + x); if (j.have >= j.n) this.events.push({ t: 'job-done' }); }
  get jobDone() { return this.g.job.have >= this.g.job.n; }
  get jobReward() { return this.worth(B.JOB.reward); }
  claimJob(): number {
    if (!this.jobDone) return 0; const v = this.jobReward; this.gift(v); this.fillRage(B.JOB.rage); this.g.stats.jobs++; this.newJob(); checkAwards(this); return v;
  }
  private newJob() {
    const g = this.g, last = g.job.k, kinds = JOBS.filter(k => k !== last && (k !== 'train' || g.hired > 0) && (k !== 'gold' || g.gold.next < 50 || g.gold.left > 0));
    const k = kinds[Math.floor(this.rnd() * kinds.length)], nice = (x: number) => { const e = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return Math.ceil(x / e) * e; };
    const n = k === 'sell' ? nice(Math.max(5, (this.ownIncome / this.price) * 50)) : k === 'earn' ? nice(Math.max(this.price * 5, this.ownIncome * 60)) : k === 'buy' ? 2 : k === 'perfect' ? (g.hired > BELEG ? 2 : 5) : 1;
    g.job = { k, n, have: 0 };
  }

  // ---- Offline
  get offlineHours() { return B.offlineHours(this.b, this.g.manager); }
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
