/*
 * Alle Werte und Formeln des Spiels. Simulation (sim/) und Spiel (src/core/engine.ts)
 * benutzen genau diese Datei. Weitere Läden: einfach SHOPS ergänzen.
 */
export type Tool = { name: string; taps: number; cost: number; shop: number };
export type Shop = { name: string; base: number; price0: number; train0: number; goal: number; goalName: string; queue: number };
export type Balance = {
  tools: Tool[]; shops: Shop[]; hire: number[]; managerCost: number[];
  offline: { share: number; hours: number; shareStep: number; hoursStep: number };
};

/** Werte aus dem ursprünglichen Plan, nur noch für den Vergleich vorher/nachher. */
export const PLAN: Balance = {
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
    { name: 'Imbisswagen', base: 2, price0: 6, train0: 36, goal: 10e3, goalName: 'Eckladen kaufen', queue: 3 },
    { name: 'Eckladen', base: 16, price0: 54, train0: 325, goal: 7e6, goalName: 'Innenstadt-Laden kaufen', queue: 4 },
    { name: 'Innenstadt', base: 200, price0: 950, train0: 5700, goal: 950e6, goalName: 'Kalles Laden kaufen', queue: 5 },
  ],
  hire: [140, 420, 1800],
  managerCost: [50e3, 250e3, 1.2e6, 20e6, 100e6],
  offline: { share: 0.5, hours: 2, shareStep: 0.05, hoursStep: 2 },
};

/** Gültige Werte. Geändert wurden nur Kosten und Ziele (siehe docs/BALANCING.md). */
const toolCost = [0, 7, 54, 600, 3700, 110e3, 200e3, 1.1e6, 29e6, 100e6];
const shopCost = [
  { train0: 40, goal: 14e3 },
  { price0: 65, train0: 900, goal: 5.3e6 },
  { price0: 1500, train0: 4700, goal: 860e6 },
];
export const BALANCE: Balance = {
  ...PLAN,
  tools: PLAN.tools.map((t, i) => ({ ...t, cost: toolCost[i] })),
  shops: PLAN.shops.map((s, i) => ({ ...s, ...shopCost[i] })),
  hire: [220, 520, 2000],
};

// Stationen: 0 = Kassierer, 1 = Beleger, 2 = Schneider (auch die Reihenfolge der Einstellung)
export const KASSE = 0, BELEG = 1, SCHNITT = 2;
export const TRAIN_SPEED = 1.17, TRAIN_COST = 1.5, PRICE_COST = 1.22, TOOL_PRICE = 1.15;
export const TIP_MAX = 0.25, STAFF_TIP = 0.8;
export const ERR0 = 0.25, ERR_STEP = 0.9, ERR_MIN = 0.02;
export const OLD_SHOP = 0.1;
export const KALLE = { every: 360, duration: 45, factor: 0.7, adSeconds: 8, fromShop: 1 };
/** Handgriffe pro Döner beim Mithelfen: so viele Tipps wie der Handgriff bei 4 Tipps/s dauert (1,2 s und 3,5 s). */
export const HAND = [1.2, 3.5];
export const HELP = 0.33;
export const HELP_TAPS = [HAND[0] * 4, HAND[1] * 4];

export const unitPrice = (b: Balance, shop: number, level: number, tool: number) =>
  b.shops[shop].base * (1 + 0.1 * (level - 1)) * 2 ** Math.floor(level / 10) * TOOL_PRICE ** tool;
export const priceCost = (b: Balance, shop: number, level: number) => b.shops[shop].price0 * PRICE_COST ** (level - 1);
export const trainCost = (b: Balance, shop: number, step: number) => b.shops[shop].train0 * TRAIN_COST ** step;
/** Sekunden pro Döner einer eingestellten Person. */
export const staffTime = (b: Balance, who: number, step: number, tool: number) =>
  (who === KASSE ? 6 : who === BELEG ? 9 : 12 * b.tools[tool].taps / 5) / TRAIN_SPEED ** step;
export const errorRate = (step: number) => Math.max(ERR_MIN, ERR0 * ERR_STEP ** step);
export const offlineShare = (b: Balance, m: number) => b.offline.share + b.offline.shareStep * m;
export const offlineHours = (b: Balance, m: number) => b.offline.hours + b.offline.hoursStep * m;
/** Mittlere Einnahmen pro Döner, wenn der Beleger arbeitet. */
export const staffSale = (price: number, belegStep: number) => price * (1 + TIP_MAX * STAFF_TIP * (1 - errorRate(belegStep)));
/** Döner pro Sekunde, wenn alle drei Leute allein arbeiten. */
export const autoRate = (b: Balance, train: number[], tool: number) =>
  1 / Math.max(...[0, 1, 2].map(i => staffTime(b, i, train[i], tool)));
