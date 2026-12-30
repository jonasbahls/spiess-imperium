import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import * as B from '../core/balance.ts';
import { AWARDS } from '../core/awards.ts';
import { Bot } from '../core/bot.ts';
import { Engine, newGame, TOPPINGS, type Game, type Job } from '../core/engine.ts';
import { PLAYERS } from '../core/planner.ts';
import * as Save from '../services/save.ts';
import { setSound, sfx, unlock } from '../services/sound.ts';
import { watchUpdates } from '../services/update.ts';
import { icon, TIERS, tierOf, type IconName } from './art.ts';
import { cost, duration, euro, num, seconds } from './format.ts';
import { Duel } from './Duel.tsx';
import { Scene } from './scene.ts';

type Tab = 'upgrades' | 'staff' | 'shop' | 'awards';
type Dialog = { k: 'offline'; gain: number; time: number } | { k: 'move' | 'end' | 'reset1' | 'reset2' | 'code' | 'install' };
const NAMES = ['Kassierer', 'Beleger', 'Schneider'];
const JOB = ['Übergibt Döner und kassiert von allein', 'Belegt Brote von allein', 'Schneidet Fleisch von allein'];
const KALLE_ACTS = [
  { title: 'Döner für 1 €!', text: 'Bei mir kostet’s nix, schmeckt auch nach nix!' },
  { title: 'Gratis-Ayran-Tag!', text: 'Wer braucht Geschmack, wenn’s Ayran gibt?' },
  { title: 'Kalles Lautsprecher-Mofa!', text: 'Kalle, Kalle, der Döner für alle!' },
  { title: '2 zum Preis von 3!', text: 'Rechnen war noch nie deine Stärke, meine auch nicht!' },
  { title: 'Goldene Serviette!', text: 'Mein Schnurrbart ist hausgemacht. Der Rest nicht.' },
  { title: 'Kalle verschenkt Luftballons!', text: 'Heiße Luft kann ich am besten!' },
];
const store = localStorage;
const standalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Alles, was außerhalb von Preact weiterläuft. */
class Runtime {
  e: Engine; key: string | undefined; test: boolean; speed = 1; bot: Bot | null = null; first: boolean; pending = 0; ok = true;
  constructor() {
    this.test = new URLSearchParams(location.search).has('test');
    this.key = this.test ? Save.TEST_KEY : undefined;
    const g = Save.load(store, this.key) ?? (this.test ? Save.load(store) : null); this.first = !g; this.e = new Engine(g ?? newGame());
    if (g) this.pending = (Date.now() - g.last) / 1000;
    setSound(this.e.g.sound);
  }
  save = () => { this.ok = Save.save(store, this.e.g, this.key); };
  replace(g: Game) { this.e = new Engine(g); this.bot = null; setSound(g.sound); this.save(); }
  run(dt: number) {
    if (this.speed === 1 && !this.bot) return this.e.tick(dt);
    for (let t = dt * this.speed; t > 0; t -= 0.05) { this.bot?.tick(0.05); this.e.tick(0.05); }
  }
}

export function App() {
  const rt = useMemo(() => new Runtime(), []), [, redraw] = useState(0), [tab, setTab] = useState<Tab>('upgrades');
  const [dlg, setDlg] = useState<Dialog | null>(null), [toasts, setToasts] = useState<{ id: number; icon: IconName; title: string; text: string }[]>([]), [party, setParty] = useState<{ title: string; text: string } | null>(null);
  const cv = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null), [testOpen, setTestOpen] = useState(rt.test), taps = useRef(0), dlgRef = useRef(dlg); dlgRef.current = dlg;
  const [say, setSay] = useState('');
  const e = rt.e, g = e.g, refresh = () => redraw(n => n + 1);
  const toast = (icon: IconName, title: string, text: string) => { const id = Math.random(); setToasts([{ id, icon, title, text }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200); };
  const celebrate = (title: string, text: string) => { setParty({ title, text }); scene.current?.confetti(); sfx.mile(); setTimeout(() => setParty(p => (p?.title === title && p.text === text ? null : p)), 1900); };
  const back = (sec: number) => {
    if (!(sec > 0)) return; rt.e.holdDuel(); const time = Math.min(sec, 3600 * rt.e.offlineHours), gain = rt.e.applyOffline(sec);
    if (gain > 0 && sec >= 60 && !dlgRef.current) setDlg({ k: 'offline', gain, time }); rt.save();
  };

  useEffect(() => {
    const s = (scene.current = new Scene(cv.current!, () => rt.e, setSay)); s.resize();
    const ro = new ResizeObserver(() => s.resize()); ro.observe(cv.current!);
    if (rt.pending) back(rt.pending);
    else if (rt.first && isIOS() && !standalone()) setDlg({ k: 'install' });
    let raf = 0, last = Date.now(), ui = 0, saveAt = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame); const now = Date.now(), gap = (now - last) / 1000; last = now;
      if (gap > 2) { back(gap); return; } // Gerät war gesperrt oder die Seite angehalten
      const dt = Math.max(0, gap), was = [rt.e.g.level, rt.e.g.shop, rt.e.g.tool] as const, fin = rt.e.g.finished, cnt = rt.e.duel?.count ?? 0; if (dlgRef.current) rt.e.holdDuel(); rt.run(dt);
      if (rt.e.duel?.phase === 'count' && Math.ceil(rt.e.duel.count) < Math.ceil(cnt)) sfx.beep(false);
      const ev = rt.e.events; rt.e.events = []; s.consume(ev);
      for (const x of ev) {
        if (x.t === 'award') { const a = AWARDS.find(q => q.id === x.id)!; toast(a.icon as IconName, 'Erfolg: ' + a.name, a.text); sfx.award(); }
        if (x.t === 'kalle') sfx.kalle();
        if (x.t === 'rage') { sfx.rage(); s.confetti(); }
        if (x.t === 'gold') sfx.gold();
        if (x.t === 'duel-ready') sfx.kalle();
        if (x.t === 'duel-go') sfx.beep(true);
        if (x.t === 'duel-end') { if (x.won) { sfx.mile(); sfx.coin(); } else sfx.laugh(); rt.save(); }
        if (x.t === 'job-done') sfx.award();
        if (x.t === 'prize') { const [a, b] = { money: ['Geldregen!', '+' + euro(x.value)], jackpot: ['JACKPOT!', '+' + euro(x.value)], rage: ['Gratis-Rausch!', '15 Sekunden lang alles × 3'], happy: ['Happy Hour!', '30 Sekunden lang alles × 2'] }[x.prize]; celebrate(a, b); }
        if (x.t === 'chef' && (x.streak === 10 || x.streak % 20 === 0)) celebrate(`Serie ${x.streak}!`, x.streak >= 10 ? 'Chef-Kunden zahlen das Dreifache' : 'Weiter so: Jede Bestellung zahlt mehr');
      }
      if (rt.bot) { if (Math.floor(was[0] / 10) < Math.floor(rt.e.g.level / 10)) celebrate('Preis verdoppelt!', TIERS[tierOf(rt.e.g.level)].name); if (!fin && rt.e.g.finished) setDlg({ k: 'end' }); }
      s.draw(Math.min(dt, 0.1));
      if (now - ui > 120) { ui = now; refresh(); } if (now - saveAt > 10000) { if (saveAt) rt.save(); saveAt = now; }
    };
    raf = requestAnimationFrame(frame);
    const vis = () => { if (document.hidden) rt.save(); else { const now = Date.now(), gap = (now - last) / 1000; last = now; back(gap); } };
    document.addEventListener('visibilitychange', vis); addEventListener('pagehide', rt.save); addEventListener('pointerdown', unlock, true); addEventListener('touchend', unlock, true);
    watchUpdates(rt.save); void navigator.storage?.persist?.().catch(() => {});
    if (rt.test) (window as any).spiess = rt;
    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, []);

  const buy = (ok: boolean, done?: () => void) => { if (ok) { sfx.buy(); done?.(); rt.save(); } else sfx.no(); refresh(); };
  const buyLevel = () => { const t = tierOf(g.level); buy(e.buyLevel(), () => { if (g.level % 10 === 0) celebrate('Preis × 2!', `Stufe ${g.level}: ${tierOf(g.level) > t ? 'Jetzt gibt es ' + TIERS[tierOf(g.level)].name + '!' : 'Der Döner-Preis ist verdoppelt!'}`); else if (tierOf(g.level) > t) celebrate(TIERS[tierOf(g.level)].name, 'Neue Rezeptur, neuer Look!'); }); };
  const hire = () => { const i = g.hired; buy(e.hire(), () => toast(`staff${i}` as IconName, `${NAMES[i]} eingestellt`, i === 1 ? 'Du bist jetzt Chef: Tippe die Zutaten der goldenen Bestellung der Reihe nach!' : i ? 'Am Anfang noch langsam: gleich trainieren!' : 'Du kannst weiter mithelfen: Kasse antippen.')); };
  const move = () => { const end = g.shop === e.b.shops.length - 1; buy(e.buyGoal(), () => { setDlg(end ? { k: 'end' } : null); setTab('upgrades'); scene.current?.confetti(); if (!end) celebrate(e.b.shops[g.shop].name + '!', newTops(g.shop)); else sfx.mile(); }); };
  const goal = e.goalCost, can = (x: number) => g.money >= x;
  const ready: Record<Tab, boolean> = { upgrades: [e.levelCost, e.toolCost, e.beefCost, e.trayCost, e.deskCost].some(can), staff: (g.hired < 3 && can(e.b.hire[g.hired])) || [0, 1, 2].some(i => i < g.hired && can(e.trainCost(i))) || [0, 1, 2].some(i => can(e.crewCost(i))) || can(e.managerCost), shop: can(goal), awards: false };
  const act = KALLE_ACTS[(g.kalle.act + KALLE_ACTS.length - 1) % KALLE_ACTS.length];

  return <div class={`game shop${g.shop}`}>
    <header>
      <div class="money"><img src={icon('coin')} alt="" /><b data-money>{euro(g.money)}</b><span>{euro(e.income * (e.kalleOn ? B.KALLE.factor : 1) * e.boost)}/s</span></div>
      <button class="goal" onClick={() => { setTab('shop'); if (can(goal)) setDlg({ k: 'move' }); }} aria-label="Nächstes Ziel">
        {g.finished ? <><i style={{ width: '100%' }} /><em>Dönerkönig! Endlos weiterspielen</em></> : <><i style={{ width: `${Math.min(100, (g.money / goal) * 100)}%` }} /><em>{can(goal) ? `Jetzt ${e.b.shops[g.shop].goalName}!` : `${e.b.shops[g.shop].goalName}: ${cost(goal)}`}</em></>}
      </button>
    </header>
    <main>
      <canvas ref={cv} role="img" aria-label="Dönerbude: Spieß antippen, belegen, übergeben, kassieren" />
      <span class="sr" aria-live="polite">{say}</span>
      {g.duel.ready && !e.duel && <button class="duelgo" onClick={() => { if (e.startDuel()) { sfx.beep(false); setParty(null); } refresh(); }}><img src={icon('kalle')} alt="" /><span><b>Döner-Duell!</b>Gewinn: +{euro(e.duelPrize)}</span></button>}
      {e.kalleOn && <div class="kalle"><img src={icon('kalle')} alt="Kebab-Kalle" /><div><b>{act.title}</b><q>{act.text}</q><small>−30 % Einnahmen, noch {Math.ceil(g.kalle.left)} s</small></div>
        <button onClick={() => buy(e.counterAd(), () => toast('kalle', 'Kalle ist abgezogen', '„Ich komm wieder, keine Frage!“'))}>Werbung<br />{cost(e.adCost)}</button></div>}
      {party && <div class="party"><b>{party.title}</b><span>{party.text}</span></div>}
      <div class={`toasts${e.kalleOn ? ' low' : ''}`}>{toasts.map(t => <div key={t.id}><img src={icon(t.icon)} alt="" /><p><b>{t.title}</b>{t.text}</p></div>)}</div>
    </main>
    <div class="quick">
      <button class={`job${e.jobDone ? ' done' : ''}`} onClick={() => { const v = e.claimJob(); if (v) { scene.current?.float(110, 300, '+' + euro(v), '#c9ff9a', 20); scene.current?.coins(110, 300, 6); sfx.coin(); rt.save(); } refresh(); }}><i style={{ width: `${(g.job.have / g.job.n) * 100}%` }} /><span>{e.jobDone ? <><b>Auftrag geschafft!</b>Abholen: +{euro(e.jobReward)}</> : <><b>{jobText(g.job)}</b>{num(g.job.have, false)} / {num(g.job.n, false)} · +{euro(e.jobReward)}</>}</span></button>
      <button class={`rage${g.rageLeft > 0 ? ' run' : g.rage >= 1 ? ' full' : ''}`} onClick={() => { if (e.startRage()) rt.save(); else if (g.rageLeft <= 0) { sfx.no(); toast('star', 'Dönerrausch', 'Füllt sich von selbst, beim Mitmachen schneller. Dann zählt alles dreifach!'); } refresh(); }}><i style={{ width: `${g.rageLeft > 0 ? (g.rageLeft / B.RAGE.seconds) * 100 : g.rage * 100}%` }} /><span><b>{g.rageLeft > 0 ? `× 3 · ${Math.ceil(g.rageLeft)} s` : g.rage >= 1 ? 'ZÜNDEN!' : 'Rausch'}</b>{g.rageLeft > 0 ? 'Vollgas!' : g.rage >= 1 ? 'alles × 3' : `${Math.floor(g.rage * 100)} %`}</span></button>
    </div>
    <section class="panel">
      <nav>{([['upgrades', 'Upgrades'], ['staff', 'Personal'], ['shop', 'Laden'], ['awards', 'Erfolge']] as [Tab, string][]).map(([k, n]) => <button key={k} class={tab === k ? 'on' : ''} aria-pressed={tab === k} onClick={() => setTab(k)}>{n}{ready[k] && <i />}</button>)}</nav>
      <div class="list" key={tab}>
        {tab === 'upgrades' && <Upgrades e={e} buyLevel={buyLevel} beef={() => buy(e.buyBeef(), () => toast(`beef${g.beef}` as IconName, e.b.beef[g.beef].name, 'Besseres Fleisch: Döner-Preis +20 %'))} tray={() => buy(e.buyTray(), () => toast('tray', 'Größere Fleischschale', `Jetzt passen ${e.meatCap} Portionen hinein`))} desk={() => buy(e.buyDesk(), () => toast('desk', 'Größere Theke', g.desk % (1 / B.STEP_GAIN) ? 'Beleger und Kassierer sind schneller' : `Neues Brett: jetzt ${e.lanes(B.BELEG)} Döner gleichzeitig`))} buyTool={() => buy(e.buyTool(), () => toast(`tool${g.tool}` as IconName, e.b.tools[g.tool].name, 'Sauberer Schnitt: Döner-Preis +15 %'))} />}
        {tab === 'staff' && <Staff e={e} hire={hire} train={i => buy(e.buyTrain(i))} crew={i => buy(e.buyCrew(i), () => toast(`staff${i}` as IconName, `${g.crew[i] + 1}. ${NAMES[i]}`, 'Willkommen im Team!'))} manager={() => buy(e.buyManager())} />}
        {tab === 'shop' && <ShopTab e={e} ok={rt.ok} open={k => setDlg({ k })} sound={() => { g.sound = !g.sound; setSound(g.sound); unlock(); rt.save(); refresh(); }} secret={() => { if (++taps.current >= 7) { if (rt.test) setTestOpen(true); else { rt.save(); Save.save(store, g, Save.TEST_KEY); location.search = '?test'; } } }} />}
        {tab === 'awards' && <><p class="info">{g.awards.length} von {AWARDS.length} Erfolgen</p><div class="awards">{AWARDS.map(a => { const has = g.awards.includes(a.id); return <div key={a.id} class={has ? 'has' : ''}><img src={icon(has ? (a.icon as IconName) : 'lock')} alt="" /><p><b>{a.name}</b>{a.text}</p></div>; })}</div></>}
      </div>
    </section>
    {e.duel && <Duel engine={() => rt.e} done={() => { rt.save(); refresh(); }} />}
    {testOpen && <TestBar rt={rt} close={() => setTestOpen(false)} back={back} refresh={refresh} />}
    <div class="rotate"><img src={icon('doner')} alt="" /><p>Bitte dreh dein Gerät ins Hochformat.</p></div>
    {dlg && <Dialogs dlg={dlg} set={setDlg} rt={rt} move={move} refresh={refresh} />}
  </div>;
}
const jobText = (j: Job) => ({ sell: `Verkaufe ${num(j.n, false)} Döner`, earn: `Verdiene ${euro(j.n)}`, buy: 'Kaufe 2 Verbesserungen', perfect: j.n < 5 ? 'Schaffe 2 Chef-Bestellungen' : 'Belege 5 Döner fehlerfrei', rage: 'Zünde den Dönerrausch', gold: 'Fang den Goldenen Döner', train: 'Trainiere jemanden' })[j.k];
const newTops = (shop: number) => { const t = TOPPINGS.filter(x => x.shop === shop).map(x => x.name); return t.length ? `Neu auf der Karte: ${t.join(' und ')}` : 'Neuer Laden, neues Glück!'; };

function Card(p: { img: IconName; title: string; tag?: string; hot?: boolean; children: ComponentChildren; price?: number; label?: string; can?: boolean; buy?: () => void; bar?: number }) {
  return <div class={`card${p.hot ? ' hot' : ''}`}><img src={icon(p.img)} alt="" />
    <div class="txt"><b>{p.title}</b>{p.tag && <mark>{p.tag}</mark>}<p>{p.children}</p>{p.bar !== undefined && <div class="bar"><i style={{ width: `${p.bar * 100}%` }} /></div>}</div>
    {p.buy && <button class={p.can ? 'buy' : 'buy off'} aria-disabled={!p.can} onClick={p.buy}><small>{p.label}</small>{cost(p.price!)}</button>}</div>;
}
const part = (x: number) => x.toLocaleString('de-DE');
function Upgrades({ e, buyLevel, buyTool, beef, tray, desk }: { e: Engine } & Record<'buyLevel' | 'buyTool' | 'beef' | 'tray' | 'desk', () => void>) {
  const g = e.g, next = e.b.tools[g.tool + 1], now = e.b.tools[g.tool], t = tierOf(g.level), left = 10 - (g.level % 10), up = B.unitPrice(e.b, g.shop, g.level + 1, g.tool, g.beef), taps = (x: number) => x.toLocaleString('de-DE'), meat = e.b.beef[g.beef + 1], max = B.maxSteps(e.b, g.shop), boards = e.lanes(B.BELEG), rest = 1 / B.STEP_GAIN - (g.desk % (1 / B.STEP_GAIN)), can = (x: number) => g.money >= x;
  return <>
    <Card img={`tier${t}`} title={TIERS[t].name} tag={`Stufe ${g.level}`} price={e.levelCost} label="Verbessern" can={g.money >= e.levelCost} buy={buyLevel} bar={(g.level % 10) / 10}>
      {euro(e.price)} → <strong>{euro(up)}</strong> · {left === 1 ? 'nächste Stufe: Preis × 2!' : `noch ${left} Stufen bis × 2`}</Card>
    {next ? next.shop <= g.shop ? <Card img={`tool${g.tool + 1}` as IconName} title={next.name} price={next.cost} label="Kaufen" can={g.money >= next.cost} buy={buyTool}>{taps(now.taps)} → <strong>{taps(next.taps)} Tipps</strong> pro Portion, Döner-Preis +15 %</Card>
      : <Card img="lock" title={next.name}>Gibt es erst im Laden „{e.b.shops[next.shop].name}“.</Card>
      : <Card img="tool9" title="Plasma-Schwert">Das beste Werkzeug der Galaxis gehört schon dir.</Card>}
    {meat ? meat.shop <= g.shop ? <Card img={`beef${g.beef + 1}` as IconName} title={meat.name} tag="Fleisch" price={meat.cost} label="Kaufen" can={can(meat.cost)} buy={beef}>Statt „{e.b.beef[g.beef].name}“: {euro(e.price)} → <strong>{euro(e.price * B.BEEF_PRICE)}</strong></Card>
      : <Card img="lock" title={meat.name} tag="Fleisch">Gibt es erst im Laden „{e.b.shops[meat.shop].name}“.</Card>
      : <Card img={`beef${g.beef}` as IconName} title={e.b.beef[g.beef].name} tag="Fleisch">Besseres Fleisch gibt es nirgends.</Card>}
    {g.hired < 1 ? <Card img="lock" title="Größere Fleischschale">Ab dem Kassierer: der Schneider schafft mehr auf einmal.</Card>
      : <Card img="tray" title="Größere Fleischschale" tag={g.tray < max ? `Stufe ${g.tray} von ${max}` : 'Voll ausgebaut'} price={e.trayCost} label="Ausbauen" can={can(e.trayCost)} buy={g.tray < max ? tray : undefined} bar={Math.min(1, g.tray / max)}>{e.meatCap} {g.tray < max && <>→ <strong>{e.meatCap + B.TRAY_SLOTS}</strong> </>}Plätze. Schneider: {part(e.lanes(B.SCHNITT))} {g.tray < max && <>→ <strong>{part(e.lanes(B.SCHNITT) + B.STEP_GAIN)}</strong> </>}Portionen auf einmal.</Card>}
    {g.hired < 2 ? <Card img="lock" title="Größere Theke">Ab dem Beleger: mehrere Döner gleichzeitig.</Card>
      : <Card img="desk" title="Größere Theke" tag={g.desk < max ? `Stufe ${g.desk} von ${max}` : 'Voll ausgebaut'} price={e.deskCost} label="Ausbauen" can={can(e.deskCost)} buy={g.desk < max ? desk : undefined} bar={Math.min(1, g.desk / max)}>{boards} Döner gleichzeitig. {g.desk < max && <>Beleger und Kassierer <strong>+{Math.round((B.STEP_GAIN / B.lanes(B.BELEG, g.desk, 0)) * 100)} %</strong>, {rest === 1 ? <strong>dazu ein neues Brett!</strong> : `noch ${rest} Stufen bis zum neuen Brett`}</>}{g.hired === 3 && g.desk < max && e.slowest === B.SCHNITT && '. Gerade bremst der Schneider!'}</Card>}
    <div class="own">{e.b.tools.map((x, i) => <img key={i} src={icon(`tool${i}` as IconName)} alt={i <= g.tool ? x.name : 'noch nicht gekauft'} class={i > g.tool ? 'no' : i === g.tool ? 'cur' : ''} />)}</div>
  </>;
}
const VERB = ['Kassieren', 'Belegen', 'Schneiden'];
function Staff({ e, hire, train, crew, manager }: { e: Engine; hire: () => void; train: (i: number) => void; crew: (i: number) => void; manager: () => void }) {
  const g = e.g, m = g.manager, hrs = (n: number) => B.offlineHours(e.b, n).toLocaleString('de-DE', { maximumFractionDigits: 1 }), order = [0, 1, 2].filter(i => i < g.hired), most = e.b.crew[g.shop] ?? 0;
  return <>
    {g.hired < 3 && <Card img={`staff${g.hired}` as IconName} title={NAMES[g.hired]} price={e.b.hire[g.hired]} label="Einstellen" can={g.money >= e.b.hire[g.hired]} buy={hire}>{JOB[g.hired]}, {seconds(B.staffTime(e.b, g.hired, g.train[g.hired], g.tool, g.desk, g.tray))} pro Döner.{g.hired ? ' Braucht am Anfang Training.' : ''}</Card>}
    {order.map(i => <Card key={i} img={`staff${i}` as IconName} title={NAMES[i]} tag={g.hired === 3 && e.slowest === i ? 'Engpass' : `Training ${g.train[i]}`} hot={g.hired === 3 && e.slowest === i} price={e.trainCost(i)} label="Trainieren" can={g.money >= e.trainCost(i)} buy={() => train(i)}>
      {seconds(e.rawTime(i))} → <strong>{seconds(e.rawTime(i, 1))}</strong> {e.lanes(i) > 1 ? `für ${part(e.lanes(i))} ${i === B.SCHNITT ? 'Portionen' : 'Döner'} gleichzeitig` : 'pro Döner'}{i === B.BELEG && <>, vergisst {Math.round(B.errorRate(g.train[i]) * 100)} %</>}</Card>)}
    {g.hired === 3 && order.filter(i => g.crew[i] < most).map(i => <Card key={`c${i}`} img={`staff${i}` as IconName} title={`${g.crew[i] + 2}. ${NAMES[i]}`} tag={`${g.crew[i] + 1} von ${most + 1}`} hot={e.slowest === i} price={e.crewCost(i)} label="Einstellen" can={g.money >= e.crewCost(i)} buy={() => crew(i)}>
      {VERB[i]} <strong>+{Math.round(100 / (g.crew[i] + 1))} %</strong>{e.slowest === i ? ', hier klemmt es gerade' : ''}. Bleibt in diesem Laden.</Card>)}
    {g.hired < 3 && <p class="info">Alle drei zusammen verdienen auch Geld, wenn du nicht da bist.</p>}
    {g.hired === 3 && <p class="info">Der Engpass bestimmt das Tempo: {num(B.autoRate(e.b, g.train, g.tool, g.desk, g.tray, g.crew) * 60, false)} Döner pro Minute.</p>}
    {g.shop >= 1 ? <Card img="manager" title="Filialleiter" tag={`${m} von 5`} price={e.managerCost} label={m ? 'Befördern' : 'Einstellen'} can={g.money >= e.managerCost} buy={m < 5 ? manager : undefined}>
      Offline {hrs(m)} Std. zu {Math.round(B.offlineShare(e.b, m) * 100)} %{m < 5 && <> → <strong>{hrs(m + 1)} Std. zu {Math.round(B.offlineShare(e.b, m + 1) * 100)} %</strong></>}</Card>
      : <Card img="lock" title="Filialleiter">Mehr Offline-Verdienst, ab dem Eckladen.</Card>}
  </>;
}
function ShopTab({ e, ok, open, sound, secret }: { e: Engine; ok: boolean; open: (k: 'move' | 'reset1' | 'code') => void; sound: () => void; secret: () => void }) {
  const g = e.g, last = g.shop === e.b.shops.length - 1, s = g.stats;
  return <>
    {!g.finished && <Card img={last ? 'kalle' : (`shop${g.shop + 1}` as IconName)} title={e.b.shops[g.shop].goalName} price={e.goalCost} label={last ? 'Übernehmen' : 'Ansehen'} can={g.money >= e.goalCost} buy={() => open('move')} bar={Math.min(1, g.money / e.goalCost)}>{last ? 'Dann bist du Dönerkönig.' : `Basispreis ${euro(e.b.shops[g.shop + 1].base)} statt ${euro(e.b.shops[g.shop].base)}`}</Card>}
    {e.b.shops.map((x, i) => i <= g.shop && <Card key={i} img={`shop${i}` as IconName} title={x.name} tag={i === g.shop ? 'Hier bist du' : 'Läuft weiter'}>{i === g.shop ? `Spielzeit hier: ${duration(s.shopTime[i] ?? 0)}` : `Bringt dauerhaft ${euro(g.old[i])}/s`}</Card>)}
    {g.finished && <Card img="shop3" title="Kalles Laden" tag="Gehört dir">Kalle spült jetzt Teller. Mit Schnurrbart.</Card>}
    <div class="stats">{([['Spielzeit', duration(s.time)], ['Verkaufte Döner', num(s.sold, false)], ['Tipps', num(s.taps, false)], ['Bestes Trinkgeld', euro(s.bestTip)], ['Beste Serie', num(g.chef.best, false)], ['Duelle gewonnen', `${g.duel.won} von ${g.duel.won + g.duel.lost}`], ['Insgesamt verdient', euro(s.earned)]]).map(([a, b]) => <p key={a}>{a}<b>{b}</b></p>)}</div>
    {!ok && <p class="info warn">Speichern klappt gerade nicht. Sichere deinen Stand mit dem Speicher-Code.</p>}
    <div class="row"><button onClick={sound} aria-pressed={g.sound}>Ton: {g.sound ? 'an' : 'aus'}</button><button onClick={() => open('code')}>Speicher-Code</button><button class="danger" onClick={() => open('reset1')}>Zurücksetzen</button></div>
    <p class="info" onClick={secret}>Spieß Imperium, Version 1.7</p>
  </>;
}
function Dialogs({ dlg, set, rt, move, refresh }: { dlg: Dialog; set: (d: Dialog | null) => void; rt: Runtime; move: () => void; refresh: () => void }) {
  const e = rt.e, g = e.g, s = g.stats, [code, setCode] = useState(''), [msg, setMsg] = useState(''), mine = useMemo(() => (dlg.k === 'code' ? Save.toCode(g) : ''), [dlg.k]), close = () => set(null);
  const box = (title: string, img: IconName | null, body: ComponentChildren, cls = '') => <div class="veil"><div class={`dialog ${cls}`} role="dialog" aria-modal="true" aria-label={title}>{img && <img class="big" src={icon(img)} alt="" />}<h2>{title}</h2>{body}</div></div>;
  if (dlg.k === 'offline') return box('Willkommen zurück!', 'coin', <><p>Dein Team hat {duration(dlg.time)} ohne dich gearbeitet und</p><p class="huge">{euro(dlg.gain)}</p><p>verdient.</p><button class="main" onClick={() => { sfx.coin(); close(); }}>Einsacken</button></>);
  if (dlg.k === 'install') return box('Leg das Spiel auf den Home-Bildschirm', 'doner', <><p>Tippe in Safari auf <b>Teilen</b> und dann auf <b>Zum Home-Bildschirm</b>. Dann läuft es im Vollbild und auch ohne Internet.</p><p>Mach das am besten jetzt: Der Spielstand aus dem Browser wandert nicht automatisch mit.</p><button class="main" onClick={close}>Hier im Browser spielen</button></>);
  if (dlg.k === 'move') {
    const last = g.shop === e.b.shops.length - 1, can = g.money >= e.goalCost, name = e.b.shops[g.shop + 1]?.name;
    if (g.finished) return null;
    return box(last ? 'Kalles Laden kaufen?' : `${name} kaufen?`, last ? 'kalle' : (`shop${g.shop + 1}` as IconName), <>
      {last ? <p>„Na gut“, brummt Kebab-Kalle, „aber der Schnurrbart bleibt meiner.“ Danach bist du Dönerkönig und kannst endlos weiterspielen.</p> : <div class="split">
        <div><h3>Das bleibt</h3><ul><li>alle Werkzeuge</li><li>deine Fleischsorte</li><li>deine drei ersten Leute</li><li>Filialleiter</li><li>Erfolge</li><li>{e.b.shops[g.shop].name} läuft weiter: {euro(e.ownIncome * B.OLD_SHOP)}/s</li></ul></div>
        <div><h3>Das startet neu</h3><ul><li>dein Geld: {euro(e.ownIncome * B.OPENING.cash)} Startgeld</li><li>Preis-Stufe (1)</li><li>Hälfte der Trainings</li><li>Fleischschale und Theke</li>{g.crew.some(x => x > 0) && <li>die Kollegen bleiben hier</li>}</ul></div></div>}
      {!last && <p>Basispreis {euro(e.b.shops[g.shop + 1].base)} statt {euro(e.b.shops[g.shop].base)}. Zur Eröffnung 3 Minuten alles × {B.OPENING.factor}!</p>}
      <button class="main" disabled={!can} onClick={move}>{can ? `Kaufen für ${cost(e.goalCost)}` : `Dir fehlen noch ${cost(e.goalCost - g.money)}`}</button><button onClick={close}>Noch nicht</button></>);
  }
  if (dlg.k === 'end') return box('Du bist Dönerkönig!', 'crown', <><p>Kalles Laden gehört dir. Die ganze Stadt riecht nach deinem Spieß.</p>
    <div class="stats">{([['Spielzeit', duration(s.time)], ['Verkaufte Döner', num(s.sold, false)], ['Tipps', num(s.taps, false)], ['Bestes Trinkgeld', euro(s.bestTip)]]).map(([a, b]) => <p key={a}>{a}<b>{b}</b></p>)}</div>
    <div class="credits"><div><h3>Spieß Imperium</h3><p>In den Hauptrollen</p><p>Du als <b>Dönerkönig</b></p><p>Kebab-Kalle als <b>Kebab-Kalle</b></p><p>Der Spieß als <b>Der Spieß</b></p><p>Kasse, Belegen, Schneiden: <b>dein Team</b></p><p>Kalles Schnurrbart: <b>echt</b></p><p>Kein Döner kam ungegessen zu Schaden.</p><p>Danke fürs Spielen!</p></div></div>
    <button class="main" onClick={close}>Endlos weiterspielen</button></>, 'end');
  if (dlg.k === 'reset1') return box('Spielstand löschen?', null, <><p>Geld, Läden, Personal und Erfolge gehen verloren.</p><button class="main" onClick={close}>Behalten</button><button class="danger" onClick={() => set({ k: 'reset2' })}>Löschen …</button></>);
  if (dlg.k === 'reset2') return box('Wirklich alles löschen?', null, <><p>Das lässt sich nicht rückgängig machen, außer du hast einen Speicher-Code.</p><button class="danger" onClick={() => { if (!rt.test) Save.wipe(store); rt.replace({ ...newGame(), sound: g.sound }); close(); refresh(); }}>Ja, endgültig löschen</button><button class="main" onClick={close}>Nein, behalten</button></>);
  const copy = async () => { try { await navigator.clipboard.writeText(mine); setMsg('Code kopiert.'); } catch { const t = document.querySelector<HTMLTextAreaElement>('#mine')!; t.focus(); t.select(); setMsg('Code markiert: jetzt „Kopieren“ wählen.'); } };
  return box('Speicher-Code', null, <><p>Für ein anderes Gerät oder als Sicherung:</p><textarea id="mine" readOnly rows={3} value={mine} aria-label="Dein Speicher-Code" /><button class="main" onClick={copy}>Kopieren</button>
    <p>Code von einem anderen Gerät einfügen. Er ersetzt deinen jetzigen Stand:</p><textarea rows={3} value={code} placeholder="SPIESS1…" aria-label="Speicher-Code einfügen" autocapitalize="off" spellcheck={false} onInput={x => { setCode(x.currentTarget.value); setMsg(''); }} />
    <p class="msg" role="status">{msg}</p><button disabled={!code.trim()} onClick={() => { try { rt.replace(Save.fromCode(code)); sfx.mile(); close(); refresh(); } catch (x) { sfx.no(); setMsg(`${(x as Error).message} Dein Stand ist unverändert.`); } }}>Diesen Code laden</button><button onClick={close}>Schließen</button></>);
}
/** Versteckter Testmodus (Adresse mit ?test oder 7-mal auf die Versionszeile tippen). Eigener Spielstand. */
function TestBar({ rt, close, back, refresh }: { rt: Runtime; close: () => void; back: (s: number) => void; refresh: () => void }) {
  const e = rt.e, g = e.g;
  return <div class="test"><b>Test</b>{[1, 10, 60, 300].map(x => <button key={x} class={rt.speed === x ? 'on' : ''} onClick={() => { rt.speed = x; refresh(); }}>{x}×</button>)}
    <button class={rt.bot ? 'on' : ''} onClick={() => { rt.bot = rt.bot ? null : new Bot(rt.e, PLAYERS[1]); refresh(); }}>Bot</button>
    <button onClick={() => { g.money += e.goalCost < Infinity ? e.goalCost : 1e9; refresh(); }}>+Geld</button><button onClick={() => { back(7200); refresh(); }}>2 h weg</button><button onClick={() => { if (g.shop) g.kalle.next = 0; }}>Kalle</button><button onClick={() => { g.rage = 1; }}>Rausch</button><button onClick={() => { g.gold.next = 0; }}>Gold</button><button onClick={() => { g.duel.next = 0; }}>Duell</button>
    <button onClick={() => { rt.save(); location.href = location.pathname; }}>Ende</button><button onClick={close}>×</button></div>;
}
