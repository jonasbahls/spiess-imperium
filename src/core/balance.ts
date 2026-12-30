/*
 * Alle Werte und Formeln des Spiels. Simulation (sim/) und Spiel (src/core/engine.ts)
 * benutzen genau diese Datei. Weitere Läden: einfach SHOPS ergänzen.
 */
export type Tool = { name: string; taps: number; cost: number; shop: number };
export type Shop = { name: string; base: number; price0: number; train0: number; tray0: number; desk0: number; crew0: number; goal: number; goalName: string; queue: number };
export type Beef = { name: string; cost: number; shop: number };
export type Balance = {
  /** Fleischsorten; Eintrag 0 ist die Startsorte. */
  beef: Beef[];
  /** Stufen von Fleischschale und Theke je Laden, leer = gibt es nicht. */
  steps: number[];
  /** So viele Kollegen kann jede Station je Laden zusätzlich bekommen, leer = gibt es nicht. */
  crew: number[];
  tools: Tool[]; shops: Shop[]; hire: number[]; managerCost: number[];
  offline: { share: number; hours: number; shareStep: number; hoursStep: number };
};

/** Werte aus dem ursprünglichen Plan, nur noch für den Vergleich vorher/nachher. */
export const PLAN: Balance = {
  beef: [{ name: 'Resterampe', cost: 0, shop: 0 }], steps: [], crew: [],
  tools: [
    { name: 'Plastikgabel', taps: 10, cost: 0, shop: 0 },
    { name: 'Buttermesser', taps: 8, cost: 7, shop: 0 },
    { name: 'Stumpfes Küchenmesser', taps: 6.5, cost: 50, shop: 0 },
    { name: 'Brotmesser', taps: 5, cost: 480, shop: 0 },
    { name: 'Scharfes Dönermesser', taps: 4, cost: 1800, shop: 0 },
    { name: 'Damaszener-Säbel', taps: 3, cost: 54e3, shop: 1 },
    { name: 'Elektromesser', taps: 2, cost: 135e3, shop: 1 },
    { name: 'Turbo-Kettensäge', taps: 1.4, cost: 1.1e6, shop: 1 },
    { name: 'Laserschneider', taps: 0.8, cost: 19e6, shop: 2 },
    { name: 'Plasma-Schwert', taps: 0.4, cost: 95e6, shop: 2 },
  ],
  shops: [
    { name: 'Imbisswagen', base: 2, price0: 6, train0: 36, tray0: 0, desk0: 0, crew0: 0, goal: 10e3, goalName: 'Eckladen kaufen', queue: 3 },
    { name: 'Eckladen', base: 16, price0: 54, train0: 325, tray0: 0, desk0: 0, crew0: 0, goal: 7e6, goalName: 'Innenstadt-Laden kaufen', queue: 4 },
    { name: 'Innenstadt', base: 200, price0: 950, train0: 5700, tray0: 0, desk0: 0, crew0: 0, goal: 950e6, goalName: 'Kalles Laden kaufen', queue: 5 },
  ],
  hire: [140, 420, 1800],
  managerCost: [50e3, 250e3, 1.2e6, 20e6, 100e6],
  offline: { share: 0.5, hours: 2, shareStep: 0.05, hoursStep: 2 },
};

/** Version 1.0, vor Fleischschale, Theke und Fleischsorten. Nur für den Vergleich. */
const v1Tools = [0, 7, 54, 600, 3700, 110e3, 200e3, 1.1e6, 29e6, 100e6];
const v1Shops = [{ train0: 40, goal: 14e3 }, { price0: 65, train0: 900, goal: 5.3e6 }, { price0: 1500, train0: 4700, goal: 860e6 }];
export const V1: Balance = {
  ...PLAN,
  tools: PLAN.tools.map((t, i) => ({ ...t, cost: v1Tools[i] })),
  shops: PLAN.shops.map((s, i) => ({ ...s, ...v1Shops[i] })),
  hire: [220, 520, 2000],
};

/** Gültige Werte. */
const toolCost = [0, 7, 120, 280, 10e3, 20e3, 8.5e6, 17e6, 5e9, 1.5e10];
const shopCost = [
  { price0: 6, train0: 210, tray0: 500, desk0: 750, crew0: 8e3, goal: 350e3 },
  { price0: 520, train0: 29e3, tray0: 500, desk0: 600, crew0: 25e3, goal: 72e6 },
  { price0: 5100, train0: 9.5e5, tray0: 50e3, desk0: 45e3, crew0: 700e3, goal: 300e9 },
];
export const BALANCE: Balance = {
  ...PLAN,
  tools: PLAN.tools.map((t, i) => ({ ...t, cost: toolCost[i] })),
  shops: PLAN.shops.map((s, i) => ({ ...s, ...shopCost[i] })),
  hire: [99, 270, 540],
  beef: [
    { name: 'Resterampe', cost: 0, shop: 0 },
    { name: 'Tiefkühl-Spieß', cost: 55, shop: 0 },
    { name: 'Frisches Hähnchen', cost: 320, shop: 0 },
    { name: 'Kalb vom Metzger', cost: 6000, shop: 1 },
    { name: 'Bio-Weiderind', cost: 18e6, shop: 1 },
    { name: 'Dry-Aged-Rind', cost: 3e9, shop: 2 },
    { name: 'Wagyu-Spieß', cost: 1.2e10, shop: 2 },
  ],
  steps: [8, 16, 20], crew: [1, 3, 4],
};

// Stationen: 0 = Kassierer, 1 = Beleger, 2 = Schneider (auch die Reihenfolge der Einstellung)
export const KASSE = 0, BELEG = 1, SCHNITT = 2;
export const TRAIN_SPEED = 1.17, TRAIN_COST = 1.5, PRICE_COST = 1.22, TOOL_PRICE = 1.15;
/** Jede Fleischsorte hebt den Preis um 20 %. Schale und Theke gehören zum Laden und starten in jedem neu. */
export const BEEF_PRICE = 1.2, TRAY_COST = 2, TRAY_SLOTS = 1, DESK_COST = 2;
/** Jede Stufe von Schale (Schneider) und Theke (Beleger, Kassierer) bringt so viel der Grundleistung dazu. */
export const STEP_GAIN = 0.25;
/** Jeder weitere Kollege an derselben Station kostet so viel mal mehr als der vorige. */
export const CREW_COST = 20;
/** Dönerrausch: Leiste füllt sich mit der Zeit, durch Handgriffe und fehlerfreie Döner. Danach zählt jeder Verkauf dreifach. */
export const RAGE = { factor: 3, seconds: 15, fillTime: 180, perTap: 1 / 600, perPerfect: 0.04, start: 0.4 };
/** Umzug: Das Personal behält diesen Anteil seiner Trainingsstufen (aufgerundet). */
export const KEEP_TRAIN = 0.5;
export const keepTrain = (b: Balance, train: number[]) => train.map(x => (b.steps.length ? Math.ceil(x * KEEP_TRAIN) : 0));
/** Große Eröffnung: direkt nach dem Umzug zählen alle Verkäufe mehr, dazu Startgeld (cash = Sekunden der bisherigen eigenen Einnahmen). */
export const OPENING = { factor: 2, seconds: 180, cash: 20 };
/** Goldener Döner: Pause zwischen zwei Döner, Sichtbarkeit, Belohnungen (Anteil, Sekunden Einnahmen oder Dauer). */
export const GOLD = { first: 70, min: 100, max: 200, stay: 12, money: { p: 0.45, s: 45 }, rage: { p: 0.25 }, happy: { p: 0.2, s: 30, factor: 2 }, jackpot: { p: 0.1, s: 180 } };
/**
 * Chef-Bestellungen ab dem Beleger: Zutaten in der richtigen Reihenfolge tippen.
 * pay = Sekunden Einnahmen; je Bestellung in Folge + step, höchstens max-fach. Nach gap Sekunden kommt die nächste.
 * Wer eine Bestellung nicht anfasst, verliert nichts: Sie wartet. Nur eine angefangene muss in time Sekunden fertig sein, sonst endet die Serie.
 */
export const CHEF = { pay: 5, step: 0.25, max: 3, first: 5, gap: 30, time: 12, length: 4, rage: 0.08 };
export const chefFactor = (streak: number) => Math.min(CHEF.max, 1 + CHEF.step * streak);
/**
 * Döner-Duell gegen Kalle: 5 Döner zu je 5 Zutaten um die Wette. reward = Sekunden Einnahmen.
 * pace = Kalles Zeit für alle 5 Döner; nach einem Sieg mal step, nach einer Niederlage geteilt durch step: So pendelt es sich bei jedem zweiten Sieg ein.
 */
export const DUEL = { min: 300, max: 480, reward: 240, doner: 5, items: 5, lock: 1, count: 3, pace: 26, step: 0.92, fastest: 8, slowest: 75, shuffleFrom: 1 };
/** Aufträge: Belohnung in Sekunden Einnahmen. */
export const JOB = { reward: 25, rage: 0.1 };
/** Tempo beim Halten (Schnitte pro Sekunde); Wischen ist schneller. */
export const HOLD_RATE = 4, SWIPE_RATE = 7;
export const TIP_MAX = 0.25, STAFF_TIP = 0.8;
export const ERR0 = 0.25, ERR_STEP = 0.9, ERR_MIN = 0.02;
export const OLD_SHOP = 0.1;
export const KALLE = { every: 360, duration: 45, factor: 0.7, adSeconds: 8, fromShop: 1 };
/** Handgriffe pro Döner beim Mithelfen: so viele Tipps wie der Handgriff bei 4 Tipps/s dauert (1,2 s und 3,5 s). */
export const HAND = [1.2, 3.5];
export const HELP = 0.33;
export const HELP_TAPS = [HAND[0] * 4, HAND[1] * 4];

export const unitPrice = (b: Balance, shop: number, level: number, tool: number, beef = 0) =>
  b.shops[shop].base * (1 + 0.1 * (level - 1)) * 2 ** Math.floor(level / 10) * TOOL_PRICE ** tool * BEEF_PRICE ** beef;
export const priceCost = (b: Balance, shop: number, level: number) => b.shops[shop].price0 * PRICE_COST ** (level - 1);
export const trainCost = (b: Balance, shop: number, step: number) => b.shops[shop].train0 * TRAIN_COST ** step;
export const maxSteps = (b: Balance, shop: number) => b.steps[shop] ?? 0;
export const trayCost = (b: Balance, shop: number, n: number) => (n < maxSteps(b, shop) ? b.shops[shop].tray0 * TRAY_COST ** n : Infinity);
export const deskCost = (b: Balance, shop: number, n: number) => (n < maxSteps(b, shop) ? b.shops[shop].desk0 * DESK_COST ** n : Infinity);
/** n = Kollegen, die an dieser Station schon zusätzlich arbeiten. */
export const crewCost = (b: Balance, shop: number, n: number) => (n < (b.crew[shop] ?? 0) ? b.shops[shop].crew0 * CREW_COST ** n : Infinity);
export const beefCost = (b: Balance, shop: number, n: number) => { const x = b.beef[n + 1]; return x && x.shop <= shop ? x.cost : Infinity; };
/** Sekunden pro Döner einer eingestellten Person im Schnitt, mit allen gleichzeitigen Döner. */
export const staffTime = (b: Balance, who: number, step: number, tool: number, desk = 0, tray = 0, crew = 0) =>
  rawTime(b, who, step, tool) / lanes(who, desk, tray) / (1 + crew);
/** Leistung durch den Ausbau, 1 = Grundleistung. */
export const lanes = (who: number, desk: number, tray: number) => 1 + STEP_GAIN * (who === SCHNITT ? tray : desk);
/** Döner (Schneider: Portionen) pro Durchgang. Theke: ganze Bretter, Zwischenstufen machen die Durchgänge kürzer. */
export const batch = (who: number, desk: number, tray: number) => (who === SCHNITT ? lanes(who, desk, tray) : Math.floor(lanes(who, desk, tray) + 1e-9));
/** Dauer eines Durchgangs in Sekunden. */
export const rawTime = (b: Balance, who: number, step: number, tool: number) =>
  (who === KASSE ? 6 : who === BELEG ? 9 : 12 * b.tools[tool].taps / 5) / TRAIN_SPEED ** step;
export const errorRate = (step: number) => Math.max(ERR_MIN, ERR0 * ERR_STEP ** step);
export const offlineShare = (b: Balance, m: number) => b.offline.share + b.offline.shareStep * m;
export const offlineHours = (b: Balance, m: number) => b.offline.hours + b.offline.hoursStep * m;
/** Mittlere Einnahmen pro Döner, wenn der Beleger arbeitet. */
export const staffSale = (price: number, belegStep: number) => price * (1 + TIP_MAX * STAFF_TIP * (1 - errorRate(belegStep)));
/** Döner pro Sekunde, wenn alle drei Leute allein arbeiten. */
export const autoRate = (b: Balance, train: number[], tool: number, desk = 0, tray = 0, crew = [0, 0, 0]) =>
  1 / Math.max(...[0, 1, 2].map(i => staffTime(b, i, train[i], tool, desk, tray, crew[i])));
