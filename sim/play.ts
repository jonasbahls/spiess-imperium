// Lässt den Bot das echte Spiel komplett durchspielen und vergleicht mit der Simulation.
import { BALANCE } from '../src/core/balance.ts'; import { Engine, newGame } from '../src/core/engine.ts'; import { Bot } from '../src/core/bot.ts'; import { PLAYERS, simulate } from '../src/core/planner.ts';
for (const p of PLAYERS) {
  let x = 7; const e = new Engine(newGame(0), () => (x = (x * 16807) % 2147483647) / 2147483647), bot = new Bot(e, p);
  const t0 = performance.now(); let first = 0, tips = 0, n = 0;
  while (!e.g.finished && e.g.stats.time < 6 * 3600) { bot.tick(.05); e.tick(.05); if (e.g.hired < 2) for (const v of e.events) if (v.t === 'sale') { tips += v.tip / e.price / .25; n++; } e.events.length = 0; first ||= bot.log.length ? e.g.stats.time : 0; }
  const at = (w: string) => ((bot.log.find(b => b.what === w)?.t ?? NaN) / 60).toFixed(1), s = simulate(BALANCE, p, { kalle: true, react: 5 });
  console.log(p.name, 'Spiel', e.g.stats.shopTime.map(x => (x / 60).toFixed(1)).join(' '), (e.g.stats.time / 3600).toFixed(2) + 'h', '| Sim', s.shopEnd.map((x, i) => ((x - (s.shopEnd[i - 1] ?? 0)) / 60).toFixed(1)).join(' '), (s.total / 3600).toFixed(2) + 'h', '| erster', first.toFixed(0), 'in5', bot.log.filter(l => l.t < 300).length, at('Kassierer'), at('Beleger'), at('Schneider'), 'Trinkgeld', (tips / n).toFixed(2), 'verkauft', e.g.stats.sold, 'Tipps', e.g.stats.taps, 'Erfolge', e.g.awards.length, (performance.now() - t0 | 0) + 'ms');
}
