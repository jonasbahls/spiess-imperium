/* Spielt das echte Spiel über dieselben Handgriffe wie ein Mensch. Für Tests und den Testmodus. */
import { BALANCE, DUEL, HAND, BELEG, KASSE, SCHNITT } from './balance.ts';
import type { Engine } from './engine.ts';
import { choose, CHEF_TAP, type Player, type State } from './planner.ts';

export class Bot {
  busy = 0; private act: (() => void) | null = null; private target: (() => boolean) | null = null; private cost = 0; private key = '';
  e: Engine; p: Player; react: number; manager: boolean;
  log: { t: number; what: string }[] = [];
  constructor(e: Engine, p: Player, react = 5, manager = false) { this.e = e; this.p = p; this.react = react; this.manager = manager; }

  private state(): State {
    const g = this.e.g;
    return { shop: g.shop, money: g.money, level: g.level, tool: g.tool, hired: g.hired, train: g.train, manager: g.manager, tray: g.tray, desk: g.desk, beef: g.beef, crew: g.crew, old: g.old, duel: g.stats.time >= DUEL.min };
  }
  tick(dt: number) {
    this.shop();
    if (this.fight(dt)) return;
    if (this.e.kalleOn && 45 - this.e.g.kalle.left >= this.react) this.e.counterAd();
    this.bonus(dt);
    this.busy -= dt * this.p.active; // Pausen verteilen sich gleichmäßig
    for (let i = 0; this.busy <= 0 && i < 20; i++) {
      this.act?.(); this.act = null;
      const [time, act] = this.next();
      this.busy += time; this.act = act;
      if (!act) { this.busy = 0; break; }
    }
  }
  private wait = { rage: 0, job: 0 }; private gold = -1;
  /** Greift zu wie ein Mensch: Rausch und Auftrag nach 5 Sekunden, Goldener Döner so oft, wie der Spieler hinschaut. */
  private bonus(dt: number) {
    const e = this.e, g = e.g;
    this.wait.rage = g.rage >= 1 && g.rageLeft <= 0 ? this.wait.rage + dt : 0; if (this.wait.rage > 5) e.startRage();
    this.wait.job = e.jobDone ? this.wait.job + dt : 0; if (this.wait.job > 5) e.claimJob();
    if (g.gold.left > 0 && g.gold.left < 9 && this.gold !== g.gold.n) { this.gold = g.gold.n; if (e.rnd() < this.p.active) e.catchGold(); }
  }
  private fightWait = 0;
  /** Döner-Duell: etwa 0,85 Sekunden pro Zutat, gelegentlich daneben. */
  private fight(dt: number): boolean {
    const e = this.e, d = e.duel;
    if (!d) { this.fightWait = e.g.duel.ready ? this.fightWait + dt : 0; if (this.fightWait > 5 && e.startDuel()) this.fightWait = 0.6; return !!e.duel; }
    if (d.phase === 'count') return true;
    if ((this.fightWait -= dt) > 0) return true;
    if (d.phase !== 'run') { e.closeDuel(); this.fightWait = 0; return false; }
    const t = d.orders[d.done][d.at]; e.tapDuel(e.rnd() < 0.03 ? (t + 1) % 3 : t); this.fightWait = d.lock + 0.65 + e.rnd() * 0.4; if (e.duel?.phase !== 'run') this.fightWait = 2;
    return true;
  }
  private shop() {
    const e = this.e, g = e.g;
    for (let i = 0; i < 30; i++) {
      if (!g.finished && g.money >= e.goalCost) { const n = BALANCE.shops[g.shop].goalName; if (e.buyGoal()) this.log.push({ t: g.stats.time, what: n }); this.key = ''; continue; }
      const key = [g.shop, g.level, g.tool, g.hired, g.train, g.manager, g.tray, g.desk, g.beef, g.crew, g.finished].join();
      if (key !== this.key) {
        this.key = key; this.target = null;
        const c = g.finished ? null : choose(e.b, this.state(), this.p, this.manager);
        if (c) {
          this.cost = c.saveUp ?? c.cost;
          const who = ['Kassierer', 'Beleger', 'Schneider'].findIndex(x => c.kind.endsWith(' ' + x));
          this.target = () => {
            const ok = c.kind === 'Preis' ? e.buyLevel() : c.kind === 'Werkzeug' ? e.buyTool() : c.kind === 'Personal' ? e.hire() : c.kind === 'Schale' ? e.buyTray() : c.kind === 'Theke' ? e.buyDesk() : c.kind === 'Fleisch' ? e.buyBeef() : c.kind === 'Filialleiter' ? e.buyManager() : c.kind.startsWith('Kollege') ? e.buyCrew(who) : e.buyTrain(who);
            if (ok) this.log.push({ t: g.stats.time, what: c.what });
            return ok;
          };
        }
      }
      if (!this.target || g.money < this.cost || !this.target()) return;
    }
  }
  private next(): [number, (() => void) | null] {
    const e = this.e, g = e.g, tap = 1 / this.p.tps, cut: [number, () => void] = [tap, () => { e.tapSpit(); }];
    if (g.hired <= KASSE && g.coins.n) return [HAND[0] / 2, () => { e.collect(); }];
    if (g.hired <= BELEG) {
      if (g.bread && !(g.hired > KASSE && g.ready.length >= e.readyCap)) return [g.hired > KASSE ? 0.01 : HAND[0] / 2, () => { e.serve(); }];
      if (g.meat >= 1 && !g.bread) return [HAND[1], () => { if (e.tapBread()) for (const t of (g.queue[0]?.order ?? [])) e.tapTopping(t); }];
      if (g.meat < 1) return cut;
      return g.ready.length ? [tap, () => { e.help(KASSE); }] : [0, null];
    }
    if (g.chef.seq.length) { const t = g.chef.seq[g.chef.at]; return [CHEF_TAP, () => { e.tapChef(e.rnd() < 0.01 ? (t + 1) % 3 : t); }]; }
    // Freie Station zuerst, sonst dort helfen, wo es am längsten dauert
    if (g.hired <= SCHNITT && g.meat < 2) return cut;
    const rates = [0, 1, 2].map(i => i < g.hired ? 1 / e.staffTime(i) : Infinity);
    const slow = rates.indexOf(Math.min(...rates));
    if (slow === SCHNITT) return cut;
    if (slow === BELEG && g.meat >= 1 && g.ready.length < e.readyCap) return [tap, () => { e.help(BELEG); }];
    if (g.ready.length && (slow === KASSE || g.ready.length >= e.readyCap)) return [tap, () => { e.help(KASSE); }];
    return g.meat + 1 <= e.meatCap ? cut : [0, null];
  }
}
