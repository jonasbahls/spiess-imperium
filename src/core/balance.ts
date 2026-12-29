/*
 * Alle Werte und Formeln des Spiels. Simulation (sim/) und Spiel (src/core/engine.ts)
 * benutzen genau diese Datei. Weitere Läden: einfach SHOPS ergänzen.
 */
export type Tool = { name: string; taps: number; cost: number; shop: number };
export type Shop = { name: string; base: number; price0: number; train0: number; tray0: number; desk0: number; goal: number; goalName: string; queue: number };
export type Beef = { name: string; cost: number; shop: number };
export type Balance = {
  /** Fleischsorten; Eintrag 0 ist die Startsorte. */
  beef: Beef[]; trayMax: number; deskMax: number;
  tools: Tool[]; shops: Shop[]; hire: number[]; managerCost: number[];
  offline: { share: number; hours: number; shareStep: number; hoursStep: number };
};

/** Werte aus dem ursprünglichen Plan, nur noch für den Vergleich vorher/nachher. */
export const PLAN: Balance = {
  beef: [{ name: 'Resterampe', cost: 0, shop: 0 }], trayMax: 0, deskMax: 0,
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
    { name: 'Imbisswagen', base: 2, price0: 6, train0: 36, tray0: 0, desk0: 0, goal: 10e3, goalName: 'Eckladen kaufen', queue: 3 },
    { name: 'Eckladen', base: 16, price0: 54, train0: 325, tray0: 0, desk0: 0, goal: 7e6, goalName: 'Innenstadt-Laden kaufen', queue: 4 },
    { name: 'Innenstadt', base: 200, price0: 950, train0: 5700, tray0: 0, desk0: 0, goal: 950e6, goalName: 'Kalles Laden kaufen', queue: 5 },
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
const toolCost = [0, 7, 61, 680, 7700, 45e3, 180e3, 870e3, 27e6, 200e6];
const shopCost = [
  { price0: 6, train0: 45, tray0: 320, desk0: 4600, goal: 82e3 },
  { price0: 520, train0: 830, tray0: 1700, desk0: 49e3, goal: 42e6 },
  { price0: 11e3, train0: 24e3, tray0: 300e3, desk0: 2.3e6, goal: 2.2e9 },
];
export const BALANCE: Balance = {
  ...PLAN,
  tools: PLAN.tools.map((t, i) => ({ ...t, cost: toolCost[i] })),
  shops: PLAN.shops.map((s, i) => ({ ...s, ...shopCost[i] })),
  hire: [140, 740, 2500],
  beef: [
    { name: 'Resterampe', cost: 0, shop: 0 },
    { name: 'Tiefkühl-Spieß', cost: 75, shop: 0 },
    { name: 'Frisches Hähnchen', cost: 1200, shop: 0 },
    { name: 'Kalb vom Metzger', cost: 54e3, shop: 1 },
    { name: 'Bio-Weiderind', cost: 420e3, shop: 1 },
    { name: 'Dry-Aged-Rind', cost: 22e6, shop: 2 },
    { name: 'Wagyu-Spieß', cost: 160e6, shop: 2 },
  ],
  trayMax: 6, deskMax: 3,
};

// Stationen: 0 = Kassierer, 1 = Beleger, 2 = Schneider (auch die Reihenfolge der Einstellung)
export const KASSE = 0, BELEG = 1, SCHNITT = 2;
export const TRAIN_SPEED = 1.17, TRAIN_COST = 1.5, PRICE_COST = 1.22, TOOL_PRICE = 1.15;
/** Jede Fleischsorte hebt den Preis um 20 %. Schale und Theke gehören zum Laden und starten in jedem neu. */
export const BEEF_PRICE = 1.2, TRAY_COST = 2.5, TRAY_SLOTS = 2, DESK_COST = 6;
/** Jede Schalen-Stufe: so viele Stunden arbeitet das Team ohne dich länger. */
export const TRAY_HOURS = 1 / 6;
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
export const trayCost = (b: Balance, shop: number, n: number) => (n < b.trayMax ? b.shops[shop].tray0 * TRAY_COST ** n : Infinity);
export const deskCost = (b: Balance, shop: number, n: number) => (n < b.deskMax ? b.shops[shop].desk0 * DESK_COST ** n : Infinity);
export const beefCost = (b: Balance, shop: number, n: number) => { const x = b.beef[n + 1]; return x && x.shop <= shop ? x.cost : Infinity; };
/** Sekunden pro Döner einer eingestellten Person. Auf einer größeren Theke machen Beleger und Kassierer desk + 1 Döner gleichzeitig. */
export const staffTime = (b: Balance, who: number, step: number, tool: number, desk = 0) =>
  (who === KASSE ? 6 : who === BELEG ? 9 : 12 * b.tools[tool].taps / 5) / TRAIN_SPEED ** step / (who === SCHNITT ? 1 : 1 + desk);
export const errorRate = (step: number) => Math.max(ERR_MIN, ERR0 * ERR_STEP ** step);
export const offlineShare = (b: Balance, m: number) => b.offline.share + b.offline.shareStep * m;
export const offlineHours = (b: Balance, m: number, tray = 0) => b.offline.hours + b.offline.hoursStep * m + TRAY_HOURS * tray;
/** Mittlere Einnahmen pro Döner, wenn der Beleger arbeitet. */
export const staffSale = (price: number, belegStep: number) => price * (1 + TIP_MAX * STAFF_TIP * (1 - errorRate(belegStep)));
/** Döner pro Sekunde, wenn alle drei Leute allein arbeiten. */
export const autoRate = (b: Balance, train: number[], tool: number, desk = 0) =>
  1 / Math.max(...[0, 1, 2].map(i => staffTime(b, i, train[i], tool, desk)));
