/* Döner-Duell: oben Kalle, in der Mitte die nächste Zutat und mein Döner, unten große Knöpfe für den Daumen. */
import { useEffect, useRef } from 'preact/hooks';
import { DUEL } from '../core/balance.ts';
import { TOPPINGS, type Engine } from '../core/engine.ts';
import { sfx } from '../services/sound.ts';
import * as A from './art.ts';
import { euro } from './format.ts';

const LOST = [
  '„Fünf Döner! Und du suchst noch die Soße?“', '„Meine Oma belegt schneller. Mit Handschuhen.“', '„War das schon alles? Ich hab nebenbei telefoniert!“',
  '„Nimm’s nicht schwer. Es kann ja nicht jeder Kalle heißen.“', '„Mein Schnurrbart war schneller als du!“', '„Ich hab extra langsam gemacht. Ehrlich!“',
];
const WON = ['„Das zählt nicht, meine Soße hat geklemmt!“', '„Revanche! Sofort! Also … gleich.“', '„Du hast geschummelt! Glaub ich.“', '„Pff. Ich wollte dich nur aufbauen.“'];
const W = 390, H = 430;

export function Duel({ engine, done }: { engine: () => Engine; done: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), hit = useRef({ ok: 0, end: 0 }), e = engine(), d = e.duel!, over = d.phase === 'won' || d.phase === 'lost';
  useEffect(() => {
    let raf = 0, last = performance.now(), t = 0; const el = cv.current!, c = el.getContext('2d')!;
    const rain: { x: number; y: number; v: number; a: number }[] = [];
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000), q = engine().duel; last = now; t += dt; if (!q) return;
      const dpr = Math.min(3, devicePixelRatio || 1), w = el.clientWidth, h = el.clientHeight;
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) { el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); }
      const k = Math.min(w / W, h / H), ox = (w / k - W) / 2, vh = h / k, oy = (vh - H) / 2, mid = 196 + oy;
      c.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); c.lineJoin = 'round'; c.lineCap = 'round';
      hit.current.ok = Math.max(0, hit.current.ok - dt * 6);
      const locked = q.lock > 0, won = q.phase === 'won', lost = q.phase === 'lost', laugh = locked || lost;
      // Kalles Hälfte
      c.fillStyle = '#6a2a8c'; c.fillRect(0, 0, w / k, mid); c.fillStyle = '#7d37a3'; for (let i = 0; i < w / k / 60 + 1; i++) c.fillRect(i * 60, 0, 30, mid);
      c.save(); c.translate(ox, oy);
      A.rr(c, 95, 8, 200, 34, 9, '#2a0f3a', 3); A.text(c, 'KALLES KEBAB', 195, 26, 20, '#ff9af5');
      const shake = laugh ? Math.sin(t * 34) * 3 : 0;
      A.person(c, 74 + shake, 172 + (laugh ? Math.abs(Math.sin(t * 17)) * -5 : 0), 1.18, A.KALLE_LOOK, t, q.phase === 'run' && !laugh ? 0.5 + Math.sin(t * 14) * 0.5 : 0);
      A.rr(c, -ox - 6, 160, w / k + 12, 40, 0, '#4b1c63', 3);
      const kd = Math.min(DUEL.doner - 1, Math.floor(q.given / DUEL.items)), kn = lost ? DUEL.items : q.given - kd * DUEL.items;
      A.rr(c, 142, 146, 130, 22, 6, '#c98a4a', 3); A.doner(c, 207, 126, 1.25, 1, q.orders[kd].slice(0, kn));
      if (laugh) { A.text(c, 'HAHAHA!', 178, 66, 25, '#ffe27a', 6); }
      tally(c, 334, 78, Math.floor(q.given / DUEL.items), kn, '#ff9af5', 'Kalle'); c.restore();
      // Meine Hälfte
      c.fillStyle = '#fff0cf'; c.fillRect(0, mid, w / k, vh - mid); c.fillStyle = A.INK; c.fillRect(0, mid, w / k, 4);
      c.save(); c.translate(ox, oy); const o = q.orders[Math.min(q.done, DUEL.doner - 1)], n = won ? DUEL.items : q.at;
      if (!won && !lost) {
        A.text(c, locked ? 'Falsch! Kurz gesperrt' : 'Als Nächstes', 150, 214, 16, locked ? '#c22f1e' : A.INK);
        const p = 1 + hit.current.ok * 0.1; A.oval(c, 150, 268, 45 * p, 45 * p, locked ? '#ffc4b5' : '#ffe27a', 4, 0, locked ? '#c22f1e' : '#e8412c'); c.globalAlpha = locked ? 0.4 : 1; A.topping(c, o[q.at], 150, 268, 2.35 * p);
        c.globalAlpha = 0.75; for (let i = 1; i < 3; i++) if (o[q.at + i] !== undefined) A.topping(c, o[q.at + i], 188 + i * 34, 268, 1.1 - i * 0.15); c.globalAlpha = 1;
        A.text(c, TOPPINGS[o[q.at]].name, 150, 326, 21, A.INK);
      }
      A.rr(c, 72, 405, 156, 18, 6, '#c98a4a', 3); A.doner(c, 150, 385, 1.35, A.tierOf(engine().g.level), o.slice(0, n));
      tally(c, 334, 296, q.done, n, '#e8412c', 'Du');
      if (locked) { A.rr(c, 102, 340, 96 * (q.lock / DUEL.lock), 7, 3, '#e8412c', 0); }
      c.restore();
      if (won) { if (rain.length < 90) rain.push({ x: Math.random() * (w / k), y: -20, v: 160 + Math.random() * 200, a: Math.random() * 6 }); for (const r of rain) { r.y += r.v * dt; r.a += dt * 6; if (r.y > vh + 20) { r.y = -20; r.x = Math.random() * (w / k); } A.coin(c, r.x, r.y, 12, Math.abs(Math.cos(r.a)) * 0.8 + 0.2); } }
      if (q.phase === 'count') { c.fillStyle = 'rgba(40,14,8,.55)'; c.fillRect(0, 0, w / k, vh); const x = Math.max(1, Math.ceil(q.count)), f = q.count - Math.floor(q.count); A.text(c, String(x), w / k / 2, vh / 2, 110 + f * 60, '#ffcf3a', 14); }
      else if (q.phase === 'run' && q.t < 0.7) A.text(c, 'LOS!', w / k / 2, vh / 2, 90, '#7cff9e', 14);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, []);
  if (over && !hit.current.end) hit.current.end = Date.now();
  const tap = (i: number) => { const at = d.at, r = e.tapDuel(i); if (r) { hit.current.ok = 1; sfx.step(at); } else if (r === false) sfx.laugh(); };
  const say = d.phase === 'won' ? WON[e.g.duel.won % WON.length] : LOST[e.g.duel.lost % LOST.length];
  return <div class={`duel n${d.buttons.length}`} role="dialog" aria-label="Döner-Duell">
    <div class="stage"><canvas ref={cv} aria-hidden="true" />
      {over && <div class="result"><b>{d.phase === 'won' ? 'GEWONNEN!' : 'Kalle war schneller'}</b>{d.phase === 'won' ? <strong>+{euro(d.prize)}</strong> : <em>Du verlierst nichts.</em>}<q>{say.slice(1, -1)}</q>
        <button class="main" onClick={() => { if (Date.now() - hit.current.end > 600) { e.closeDuel(); done(); } }}>Zurück zur Bude</button></div>}
    </div>
    <div class={`pads${d.lock > 0 ? ' locked' : ''}`}>{d.buttons.map(i => <button key={i} disabled={over} onPointerDown={ev => { ev.preventDefault(); tap(i); }} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') tap(i); }}><img src={A.icon(`zutat${i}`)} alt="" />{TOPPINGS[i].name}</button>)}</div>
  </div>;
}
function tally(c: A.C, x: number, y: number, done: number, part: number, col: string, name: string) {
  A.rr(c, x - 48, y - 22, 96, 78, 13, '#fffaf0', 3); A.text(c, name, x, y - 7, 14, A.INK); A.text(c, `${done} von ${DUEL.doner}`, x, y + 15, 19, A.INK);
  for (let i = 0; i < DUEL.doner; i++) { const f = i < done ? 1 : i === done ? part / DUEL.items : 0; A.rr(c, x - 41 + i * 17, y + 33, 14, 12, 3, '#e4d3bd', 1.8); if (f > 0) A.rr(c, x - 40 + i * 17, y + 34, 12 * Math.min(1, f), 10, 2, col, 0); }
}
