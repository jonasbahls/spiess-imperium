// Schreibt docs/BALANCING.md: Vergleich der Plan-Werte mit den gültigen Werten. Start: npm run sim
import { writeFileSync } from 'node:fs';
import { BALANCE, PLAN, V1, type Balance } from '../src/core/balance.ts';
import * as B from '../src/core/balance.ts';
import { Bot } from '../src/core/bot.ts';
import { Engine, newGame } from '../src/core/engine.ts';
import { PLAYERS, simulate, type Player, type Result } from '../src/core/planner.ts';

const min = (s: number) => (s / 60).toFixed(0), h = (s: number) => `${Math.floor(Math.round(s / 60) / 60)}:${String(Math.round(s / 60) % 60).padStart(2, '0')} h`;
const de = (x: number) => x.toLocaleString('de-DE');
const parts = (e: number[]) => e.map((x, i) => x - (e[i - 1] ?? 0));
const at = (r: Result, w: string) => { const b = r.buys.find(x => x.what === w); return b ? (b.t / 60).toFixed(1).replace('.', ',') : 'nie'; };
const N = PLAYERS[1];
const table = (b: Balance) => ['| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |', '|---|---|---|---|---|---|---|',
  ...PLAYERS.map(p => { const r = simulate(b, p); return `| ${p.name} | ${parts(r.shopEnd).map(x => min(x) + ' min').join(' | ')} | **${h(r.total)}** | ${h(simulate(b, p, { kalle: true, react: 5 }).total)} | ${h(simulate(b, p, { kalle: true }).total)} |`; })].join('\n');
const gap = (r: Result) => Math.max(...r.buys.map((x, i) => x.t - (r.buys[i - 1]?.t ?? 0))) / 60;
const facts = (b: Balance) => { const r = simulate(b, N); return [`${r.buys[0].t.toFixed(0)} s`, r.buys.filter(x => x.t <= 300).length, at(r, 'Kassierer') + ' min', at(r, 'Beleger') + ' min', at(r, 'Schneider') + ' min', gap(r).toFixed(1).replace('.', ',') + ' min', `${r.end.tool + 1} von 10`]; };
const names = ['Erster Kauf (Normal)', 'Käufe in den ersten 5 Minuten', 'Kassierer', 'Beleger', 'Schneider', 'Längste Zeit ohne Kauf', 'Werkzeuge vor dem Ende'], goal = ['10 bis 30 s', '8 bis 13', '3 ± 1,5 min', '6,5 ± 2 min', '12 ± 3 min', 'etwa 5 min', '10 von 10'];
const A = facts(PLAN), V = facts(V1), Z = facts(BALANCE);
const diff: string[] = [];
const d = (n: string, a: number, v: number, b: number) => (a !== b || v !== b) && diff.push(`| ${n} | ${de(a)} € | ${de(v)} € | ${de(b)} € |`);
PLAN.tools.forEach((t, i) => d(t.name, t.cost, V1.tools[i].cost, BALANCE.tools[i].cost));
PLAN.hire.forEach((x, i) => d(['Kassierer', 'Beleger', 'Schneider'][i] + ' einstellen', x, V1.hire[i], BALANCE.hire[i]));
PLAN.shops.forEach((s, i) => { for (const [k, w] of [['price0', 'Startkosten Preis-Stufe'], ['train0', 'Startkosten Training'], ['goal', 'Ziel']] as const) d(`Laden ${i + 1}: ${w}`, s[k], V1.shops[i][k], BALANCE.shops[i][k]); });
const extra = BALANCE.shops.flatMap((s, i) => [['Fleischschale', B.TRAY_COST, s.tray0, BALANCE.steps[i]], ['Theke', B.DESK_COST, s.desk0, BALANCE.steps[i]], ['Kollege je Station', B.CREW_COST, s.crew0, BALANCE.crew[i]]].map(([n, f, c, m]) => `| ${n}, Laden ${i + 1} | ${Array.from({ length: +m }, (_, k) => de(Math.round(+c * (+f) ** k)) + ' €').join(', ')} |`));

const base = simulate(BALANCE, N, { kalle: true, react: 5 }).total;
const off = [15, 30, 45].flatMap(play => [false, true].map(manager => {
  const p: Player = { ...N, sessions: { play: play * 60, gaps: [4.5, 6.5, 11.5].map(x => x * 3600) } };
  const r = simulate(BALANCE, p, { kalle: true, react: 5, useOffline: true, manager });
  return `| 3 × ${play} min | ${manager ? 'ja' : 'nein'} | ${h(r.total)} | ${((1 - r.total / base) * 100).toFixed(0)} % | ${r.days.toFixed(1).replace('.', ',')} Tage |`;
}));
const r = simulate(BALANCE, N), kinds = ['Preis', 'Werkzeug', 'Fleisch', 'Theke', 'Schale', 'Training Kassierer', 'Training Beleger', 'Training Schneider', 'Kollege Kassierer', 'Kollege Beleger', 'Kollege Schneider'];
const kindRows = kinds.map(k => { const c = r.buys.filter(b => b.kind === k); return `| ${k} | ${c.length} | ${[0, 1, 2].map(s => { const all = r.buys.filter(b => b.shop === s && kinds.includes(b.kind)); return (100 * all.filter(b => b.kind === k).reduce((a, b) => a + b.cost, 0) / all.reduce((a, b) => a + b.cost, 0)).toFixed(0) + ' %'; }).join(' | ')} |`; });
const tools = r.buys.filter(b => b.kind === 'Werkzeug').map(b => `| ${b.what} | ${min(b.t)} min | +${(b.gain * 100).toFixed(0)} % |`);
const start = [0, 1, 2].map(s => { const t0 = s ? r.shopEnd[s - 1] : 0, b = r.buys.filter(x => x.shop === s); return `| Laden ${s + 1} | ${(b[0].t - t0).toFixed(0)} s | ${((b[9].t - t0) / 60).toFixed(1).replace('.', ',')} min |`; });
const bot = PLAYERS.map(p => {
  let x = 7; const e = new Engine(newGame(0), () => (x = (x * 16807) % 2147483647) / 2147483647), b = new Bot(e, p);
  while (!e.g.finished && e.g.stats.time < 36000) { b.tick(0.05); e.tick(0.05); e.events.length = 0; }
  return `| ${p.name} | ${h(simulate(BALANCE, p, { kalle: true, react: 5 }).total)} | ${h(e.g.stats.time)} | ${de(e.g.stats.sold)} | ${e.g.duel.won} von ${e.g.duel.won + e.g.duel.lost} |`;
});
writeFileSync(new URL('../docs/BALANCING.md', import.meta.url), `# Balancing

Erzeugt mit \`npm run sim\`. Alle Tabellen rechnen mit den heutigen Spielertypen: Halten schafft 4 Schnitte pro Sekunde. Simulation und Spiel benutzen dieselben Formeln und Werte aus \`src/core/balance.ts\`.

## Vorher: Werte aus dem Plan
${table(PLAN)}

## Version 1.0
${table(V1)}

## Jetzt: Version 1.7 mit Döner-Duell, Halten und Wischen, Rausch, Goldenem Döner, Aufträgen und Chef-Bestellungen
${table(BALANCE)}

## Einzelne Vorgaben (Spieler „Normal“, ohne Kalle)
| Vorgabe | Soll | Plan | Version 1.0 | jetzt |
|---|---|---|---|---|
${names.map((n, i) => `| ${n} | ${goal[i]} | ${A[i]} | ${V[i]} | ${Z[i]} |`).join('\n')}

## Geänderte Werte
Kosten und Ziele. Die neuen Verbesserungen bringen viel Geld, deshalb sind vor allem die Ziele gestiegen.

| Wert | Plan | Version 1.0 | jetzt |
|---|---|---|---|
${diff.join('\n')}

## Neue Verbesserungen
- **Fleisch:** jede Sorte hebt den Preis um 20 % und bleibt beim Ladenwechsel. ${BALANCE.beef.slice(1).map(x => `${x.name} ${de(x.cost)} € (ab Laden ${x.shop + 1})`).join(', ')}.
- **Fleischschale:** ab dem Kassierer, je Stufe 1 Platz mehr, und der Schneider schneidet pro Durchgang eine Viertelportion mehr. Startet in jedem Laden neu.
- **Theke:** ab dem Beleger, je Stufe schaffen Beleger und Kassierer ein Viertel der Grundleistung mehr. Alle 4 Stufen kommt ein Brett dazu, auf dem wirklich gleichzeitig ein weiterer Döner entsteht.
- **Kollegen:** sobald alle drei Stationen besetzt sind, bis zu ${BALANCE.crew.join(', ')} weitere je Station in Laden 1, 2 und 3. Jeder leistet so viel wie der erste. Sie bleiben beim Umzug im alten Laden.
- **Stufen:** ${BALANCE.steps.join(', ')} in Laden 1, 2 und 3, für Schale und Theke gleich. Startet in jedem Laden neu.

| Ausbau | Kosten je Stufe |
|---|---|
${extra.join('\n')}

## Umzug
Das Personal behält die Hälfte seiner Trainingsstufen (aufgerundet). Dazu gibt es Startgeld (${B.OPENING.cash} Sekunden der bisherigen eigenen Einnahmen) und eine Große Eröffnung: ${B.OPENING.seconds / 60} Minuten zählen alle Verkäufe ${B.OPENING.factor}-fach.

## Boni
- **Dönerrausch:** ${B.RAGE.seconds} Sekunden zählt jeder Verkauf ${B.RAGE.factor}-fach. Die Leiste füllt sich in ${B.RAGE.fillTime} Sekunden von selbst, beim Spielen schneller.
- **Goldener Döner:** alle ${B.GOLD.min} bis ${B.GOLD.max} Sekunden. ${B.GOLD.money.p * 100} % Geld (${B.GOLD.money.s} s Einnahmen), ${B.GOLD.rage.p * 100} % Gratis-Rausch, ${B.GOLD.happy.p * 100} % Happy Hour (${B.GOLD.happy.s} s doppelt), ${B.GOLD.jackpot.p * 100} % Jackpot (${B.GOLD.jackpot.s} s Einnahmen).
- **Aufträge:** Belohnung ${B.JOB.reward} Sekunden Einnahmen.
- **Döner-Duell:** alle ${B.DUEL.min / 60} bis ${B.DUEL.max / 60} Minuten, Sieg bringt ${B.DUEL.reward / 60} Minuten Einnahmen, gerechnet mit jedem zweiten Sieg. Kalle startet mit ${B.DUEL.pace} Sekunden, nach einem Sieg ${Math.round((1 - B.DUEL.step) * 100)} % schneller, nach einer Niederlage entsprechend langsamer.
- **Chef-Bestellungen:** ab dem Beleger, je ${de(B.CHEF.pay)} Sekunden Einnahmen, mit Serie bis zum ${B.CHEF.max}-Fachen.

## Offline
Spieler „Normal“ mit drei Sitzungen am Tag, Pausen 4,5, 6,5 und 11,5 Stunden, mit Kalle. Zum Vergleich ohne Offline: ${h(base)}.

| Sitzungen | Filialleiter gekauft | aktive Spielzeit | Ersparnis | Dauer |
|---|---|---|---|---|
${off.join('\n')}

Je kürzer die Sitzungen, desto mehr spart Offline, weil auf jede Spielminute mehr Pause kommt.

## Wofür das Geld ausgegeben wird (Normal)
| Art | Käufe | Anteil Laden 1 | Laden 2 | Laden 3 |
|---|---|---|---|---|
${kindRows.join('\n')}

| Werkzeug | gekauft nach | Einnahmen direkt danach |
|---|---|---|
${tools.join('\n')}

## Start in jedem Laden (Normal)
| | erster Kauf | zehnter Kauf |
|---|---|---|
${start.join('\n')}

## Gegenprobe mit dem echten Spiel
Ein Bot spielt das fertige Spielmodul mit einzelnen Handgriffen vom ersten Döner bis zum Ende.

| Spielertyp | Simulation mit Kalle | echtes Spiel | verkaufte Döner | Duelle gewonnen |
|---|---|---|---|---|
${bot.join('\n')}

## Annahmen der Simulation
- Freie Stationen macht der Spieler ganz. An einer besetzten Station zählt jeder Handgriff 0,33-fach.
- „Das Lohnendste“ ist die kleinste Summe aus Wartezeit und Amortisation. Die Stufen bis zur nächsten Preis-Verdopplung zählen dabei auch als Paket, weil das Spiel sie anzeigt.
- Rausch, Goldener Döner, Aufträge und Chef-Bestellungen zählen in der Simulation als mittlerer Zuschlag. Die Gegenprobe mit dem Bot spielt sie einzeln.
- Personal wird eingestellt, sobald Person und Einarbeitung höchstens 150 Sekunden Einnahmen kosten. Direkt nach dem Einstellen von Beleger und Schneider sinken die Einnahmen, bis sie eingearbeitet sind.
- Ein Kauf gilt als sinnvoll, wenn bis zum Ladenziel mindestens ein Drittel des Preises zurückkommt. Der Typ „Ideal“ verlangt den vollen Preis und spart deshalb am Ende jedes Ladens länger (bis ${gap(simulate(BALANCE, PLAYERS[0])).toFixed(0)} Minuten).
- „Planlos“ kauft immer das Billigste, spart aber auf das Ladenziel, sobald es in 5 Minuten erreichbar ist.
`);
