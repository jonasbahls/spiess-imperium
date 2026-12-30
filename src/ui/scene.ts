/* Die Bude: zeichnet den Spielstand und nimmt Tipps entgegen. Entwurfsfläche 390 × 400, unten verankert. */
import { BELEG, CHEF, chefFactor, GOLD, OPENING, HOLD_RATE, KASSE, RAGE, SCHNITT, SWIPE_RATE, TIP_MAX } from '../core/balance.ts';
import { PATIENCE, tipShare, TOPPINGS, type Customer, type Engine } from '../core/engine.ts';
import { sfx } from '../services/sound.ts';
import * as A from './art.ts';
import { INK, oval, path, poly, rr, text, type C } from './art.ts';
import { euro, seconds } from './format.ts';

const W = 390, H = 400, BACK = 226, FRONT = 302, CHIP = 331, SPIT = 66;
type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; kind: 'meat' | 'coin' | 'spark' | 'smoke' | 'slash' | 'conf' | 'heart'; col: string; r: number; a: number };
type F = { x: number; y: number; s: string; life: number; col: string; size: number };
type V = { c: Customer; x: number; out: boolean; s: number };
export const SIGNS = ['SPIESS-MOBIL', 'ECK-DÖNER', 'DÖNER-PALAST'];

export class Scene {
  private c: C; private bg: HTMLCanvasElement | null = null; private bgKey = '';
  private w = 1; private k = 1; private dpr = 1; private ox = 0; private oy = 0;
  private t = 0; private spin = 0; private swing = 0; private shake = 0; private press: Record<string, number> = {};
  private parts: P[] = []; private floats: F[] = []; private people: V[] = []; private syncAt = 0;
  private batch = { v: 0, n: 0, tip: 0, t: 0 };
  private drag: { id: number; x: number; y: number; sx: number; sy: number; on: boolean } | null = null;
  private stats = { hint: '' };
  /** Finger, die auf einer Station liegen: halten oder wischen arbeitet weiter. */
  private holds = new Map<number, { i: number; x: number; y: number; wait: number; swipe: number }>(); private wrong = 0;
  canvas: HTMLCanvasElement; engine: () => Engine; note: (s: string) => void;
  constructor(canvas: HTMLCanvasElement, engine: () => Engine, note: (s: string) => void) {
    this.canvas = canvas; this.engine = engine; this.note = note; this.c = canvas.getContext('2d')!;
    canvas.addEventListener('pointerdown', this.down); canvas.addEventListener('pointermove', this.move);
    canvas.addEventListener('pointerup', this.up); canvas.addEventListener('pointercancel', e => { this.drag = null; this.holds.delete(e.pointerId); });
    addEventListener('blur', () => this.holds.clear()); document.addEventListener('visibilitychange', () => this.holds.clear());
  }
  resize() {
    const r = this.canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
    this.dpr = Math.min(2.5, window.devicePixelRatio || 1); this.w = r.width;
    this.canvas.width = Math.round(r.width * this.dpr); this.canvas.height = Math.round(r.height * this.dpr);
    this.k = Math.min(r.width / W, r.height / H); this.ox = (r.width / this.k - W) / 2; this.oy = r.height / this.k - H; this.bgKey = '';
  }

  // ---- Eingabe
  private at(e: PointerEvent) { const r = this.canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / this.k - this.ox, y: (e.clientY - r.top) / this.k - this.oy }; }
  private bowls() { const t = this.engine().toppings, n = t.length, w = (W - 12) / n; return t.map((id, i) => ({ id, x: 6 + i * w + 3, w: w - 6 })); }
  private down = (ev: PointerEvent) => {
    ev.preventDefault(); const { x, y } = this.at(ev), e = this.engine(), g = e.g;
    const gp = this.goldPos(); if (gp && Math.hypot(gp.x - x, gp.y - y) < 46) { e.catchGold(); return; }
    this.hold = ev;
    if (y >= FRONT - 2) {
      if (g.hired > BELEG) {
        if (y < CHIP) return this.station(x < W / 3 ? SCHNITT : x < (2 * W) / 3 ? BELEG : KASSE);
        const b = this.bowls().find(q => x >= q.x - 3 && x <= q.x + q.w + 3); if (b) this.chefTap(b.id, b.x + b.w / 2); return;
      }
      const b = this.bowls().find(q => x >= q.x - 3 && x <= q.x + q.w + 3); if (!b) return;
      this.press['b' + b.id] = 1;
      if (e.tapTopping(b.id)) sfx.put(); else { sfx.no(); this.float(b.x + b.w / 2, FRONT, g.meat < 1 && !g.bread ? 'Erst Fleisch schneiden' : 'Erst Brot nehmen', '#fff', 13); }
      return;
    }
    if (x < 132) return this.station(SCHNITT);
    if (y > 228) {
      if (g.hired > BELEG) return this.station(x > 298 ? KASSE : BELEG);
      if (x > 300) return this.cash();
      if (g.bread) { if (x > 190) { this.drag = { id: ev.pointerId, x, y, sx: x, sy: y, on: false }; try { this.canvas.setPointerCapture(ev.pointerId); } catch { /* egal */ } } return; }
      this.press.bread = 1;
      if (e.tapBread()) { sfx.put(); return; }
      sfx.no(); this.float(164, 236, 'Erst Fleisch schneiden', '#fff', 13); return;
    }
    if (g.hired > BELEG) return this.station(x > 290 ? KASSE : BELEG);
    if (g.hired > KASSE && x > 320) return this.cash();
    const v = this.people.find(q => !q.out && Math.abs(q.x - x) < 34); if (v && y > 50 && g.bread) this.serve(v.c.id);
  };
  private hold: PointerEvent | null = null;
  private chefTap(id: number, x: number) {
    const e = this.engine(), at = e.g.chef.at, r = e.tapChef(id); this.press['b' + id] = 1;
    if (r) sfx.step(at); else if (r === false) { sfx.no(); this.wrong = 1; this.floats = this.floats.filter(f => f.s !== 'Falsche Zutat!'); this.float(x, 330, 'Falsche Zutat!', '#ffd0c4', 13); } else if (!this.floats.some(f => f.s.startsWith('Gleich'))) this.float(x, 330, 'Gleich kommt der Nächste', '#fff', 12);
  }
  private goldPos() {
    const g = this.engine().g; if (g.gold.left <= 0) return null; const f = 1 - g.gold.left / GOLD.stay, d = g.gold.n % 2 ? 1 : -1;
    return { x: W / 2 + d * (f - 0.5) * 430, y: 128 + Math.sin(f * 14) * 34 };
  }
  private move = (ev: PointerEvent) => {
    const h = this.holds.get(ev.pointerId); if (h) { const p = this.at(ev); if (Math.hypot(p.x - h.x, p.y - h.y) > 14) { h.x = p.x; h.y = p.y; h.swipe = 0.18; } }
    const d = this.drag; if (!d || d.id !== ev.pointerId) return; const p = this.at(ev); d.x = p.x; d.y = p.y;
    if (Math.hypot(p.x - d.sx, p.y - d.sy) > 12) d.on = true;
  };
  private up = (ev: PointerEvent) => {
    this.holds.delete(ev.pointerId);
    const d = this.drag; if (!d || d.id !== ev.pointerId) return; this.drag = null;
    if (!d.on) return this.serve();
    if (d.y < 232) { const v = this.people.filter(q => !q.out).sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0]; if (v && Math.abs(v.x - d.x) < 60) this.serve(v.c.id); }
  };
  private serve(id?: number) {
    const e = this.engine(), full = e.g.hired > KASSE && e.g.ready.length >= e.readyCap;
    if (e.serve(id)) sfx.put(); else if (full) { sfx.no(); this.float(250, 240, 'Theke voll: hilf an der Kasse!', '#fff', 13); }
  }
  private cash() { const e = this.engine(); if (e.g.hired > KASSE) return this.station(KASSE); if (e.collect()) this.coins(344, 262, 6); }
  private station(i: number) {
    const ev = this.hold; if (ev) { this.hold = null; const p = this.at(ev); this.holds.set(ev.pointerId, { i, x: p.x, y: p.y, wait: 0.25, swipe: 0 }); try { this.canvas.setPointerCapture(ev.pointerId); } catch { /* egal */ } }
    this.work(i);
  }
  private work(i: number) {
    const e = this.engine(); this.press['s' + i] = 1;
    if (i === SCHNITT) {
      this.swing = 1;
      if (e.tapSpit()) { this.cutFx(); sfx.cut(e.g.tool); } else { sfx.no(); if (!this.floats.some(f => f.s === 'Schale voll!')) this.float(SPIT, 236, 'Schale voll!', '#fff', 14); }
    } else if (e.help(i)) { sfx.put(); if (!this.floats.some(f => f.s === 'Hilft!')) this.float(i === KASSE ? 344 : 210, 296, 'Hilft!', '#ffe27a', 12); }
  }

  // ---- Effekte
  private add(p: Partial<P> & Pick<P, 'x' | 'y' | 'kind'>) { if (this.parts.length > 130) this.parts.shift(); const life = p.life ?? 0.7; this.parts.push({ vx: 0, vy: 0, col: '#fff', r: 5, a: 0, ...p, life, max: life }); }
  float(x: number, y: number, s: string, col = '#ffe27a', size = 17) { if (this.floats.length > 12) this.floats.shift(); this.floats.push({ x, y, s, life: 1.1, col, size }); }
  coins(x: number, y: number, n: number) { for (let i = 0; i < n; i++) this.add({ x, y, kind: 'coin', vx: (Math.random() - 0.5) * 150, vy: -190 - Math.random() * 130, r: 8, life: 0.8, a: Math.random() * 6 }); }
  confetti() { for (let i = 0; i < 70; i++) this.add({ x: Math.random() * W, y: -20 - Math.random() * 80, kind: 'conf', vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 130, r: 4 + Math.random() * 3, life: 2.2, a: Math.random() * 6, col: ['#e8412c', '#ffcf3a', '#7cc142', '#3ba7c9', '#e86fa0'][i % 5] }); }
  private cutFx(auto = false) {
    const i = this.engine().g.tool, y = 92 + Math.random() * 90, n = auto ? 1 : [2, 2, 3, 3, 3, 4, 4, 5, 5, 6][i];
    for (let k = 0; k < n; k++) this.add({ x: SPIT + 26 + Math.random() * 10, y: y + k * 5, kind: 'meat', vx: 10 + Math.random() * 50, vy: -50 + Math.random() * 40, r: 5 + Math.random() * 3, life: 0.65, a: Math.random() * 6 });
    if (auto) return;
    this.shake = 1;
    if (i > 0) this.add({ x: SPIT + 20, y, kind: 'slash', col: A.TOOL_COLOR[i], r: i >= 9 ? 11 : i === 8 ? 5 : i >= 4 ? 5 : 3.5, life: i >= 8 ? 0.2 : 0.15, a: i });
    if (i >= 6) for (let k = 0; k < (i === 7 ? 7 : 4); k++) this.add({ x: SPIT + 34, y, kind: 'spark', col: ['#9ce8ff', '#ffb13a', '#ff6a5a', '#9ff2ff'][i - 6], vx: 40 + Math.random() * 130, vy: -100 + Math.random() * 150, r: 2.6, life: 0.35 });
    if (i === 7 || i === 8) this.add({ x: SPIT + 36, y, kind: 'smoke', vx: 10, vy: -40, r: 8, life: 0.7, col: 'rgba(120,110,110,.5)' });
  }
  /** Ereignisse des Spiels in Bilder übersetzen. Schnelle Verkäufe werden gebündelt. */
  consume(events: Engine['events']) {
    let cuts = 0;
    for (const v of events) {
      if (v.t === 'sale') { this.batch.v += v.value; this.batch.n++; this.batch.tip += v.tip; if (v.wrong && !v.auto) this.float(250, 150, 'Falsch belegt: kein Trinkgeld', '#ffd0c4', 13); }
      if (v.t === 'chef') { this.float(264, 104, '+' + euro(v.value), '#ffe27a', 21); this.coins(264, 110, 5); sfx.coin(); }
      if (v.t === 'chef-late') this.float(264, 78, 'Zu langsam: Serie vorbei', '#ffd0c4', 13);
      if (v.t === 'coins') { this.float(330, 236, '+' + euro(v.value!)); sfx.coin(); }
      if (v.t === 'auto-cut') cuts++;
    }
    if (cuts && Math.random() < 0.35 + 1 / cuts) { this.cutFx(true); this.swing = Math.max(this.swing, 0.7); }
  }
  private flushSales(dt: number) {
    const b = this.batch, g = this.engine().g; b.t += dt; if (!b.n || b.t < 0.4) return;
    if (g.hired > KASSE) { this.float(344 + (Math.random() - 0.5) * 22, 222, '+' + euro(b.v), '#ffe27a', Math.min(21, 15 + Math.log2(b.n + 1))); this.coins(344, 250, Math.min(4, b.n)); sfx.coin(); }
    else { this.coins(300, 220, 3); if (b.tip > 0) this.float(344, 232, `+${Math.round((b.tip / (b.v - b.tip)) * 100)} % Trinkgeld`, '#c9ff9a', 13); sfx.coin(); }
    this.batch = { v: 0, n: 0, tip: 0, t: 0 };
  }

  // ---- Zeichnen
  draw(dt: number) {
    const c = this.c, e = this.engine(), g = e.g, auto = g.hired > BELEG; if (this.w < 2) return;
    for (const h of this.holds.values()) {
      h.swipe -= dt; h.wait -= dt * (h.swipe > 0 ? SWIPE_RATE / HOLD_RATE : 1); if (h.wait <= 0) { h.wait += 1 / HOLD_RATE; if (h.wait < 0) h.wait = 0; this.work(h.i); }
    }
    const rage = g.rageLeft > 0; this.wrong = Math.max(0, this.wrong - dt * 4);
    if (rage && Math.random() < dt * 9) { this.cutFx(true); this.add({ x: Math.random() * W, y: -10, kind: 'coin', vx: 0, vy: 60, r: 8, life: 1, a: Math.random() * 6 }); this.swing = 1; }
    this.t += dt; this.spin += dt * (1.1 + g.tool * 0.12) * (rage ? 5 : 1); this.swing = Math.max(0, this.swing - dt * 7); this.shake = Math.max(0, this.shake - dt * 8);
    for (const k in this.press) this.press[k] = Math.max(0, this.press[k] - dt * 6);
    this.flushSales(dt);
    const key = `${g.shop}|${this.canvas.width}|${this.canvas.height}`; if (key !== this.bgKey) { this.bgKey = key; this.paintBg(g.shop); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.bg!, 0, 0);
    const q = this.k * this.dpr; c.setTransform(q, 0, 0, q, this.ox * q, this.oy * q); c.lineJoin = 'round'; c.lineCap = 'round';
    if (rage) this.rays();
    this.sign(g.shop); this.customers(dt, auto); this.staff(); this.counter(auto); this.spit(); this.goods(auto);
    if (auto) { this.stations(); this.drawBowls(CHIP + 3, 60); this.chef(); } else { this.drawBowls(FRONT + 7, 82); this.bubbles(); }
    if (this.drag?.on && g.bread) A.doner(c, this.drag.x, this.drag.y - 22, 1.15, A.tierOf(g.level), g.bread);
    this.golden(); this.effects(dt); this.hint(); this.boosts();
  }
  private rays() {
    const c = this.c; c.save(); c.translate(230, 150); c.rotate(this.t * 0.9); c.globalAlpha = 0.3 + Math.sin(this.t * 12) * 0.08; c.fillStyle = '#ffd94a';
    for (let i = 0; i < 9; i++) { c.rotate(Math.PI / 4.5); c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, -640); c.lineTo(60, -640); c.fill(); } c.restore();
  }
  private boosts() {
    const c = this.c, g = this.engine().g, s = g.rageLeft > 0 ? `DÖNERRAUSCH ×${RAGE.factor}` : g.happyLeft > 0 ? `HAPPY HOUR ×${GOLD.happy.factor} · ${Math.ceil(g.happyLeft)} s` : g.openLeft > 0 ? `ERÖFFNUNG ×${OPENING.factor} · ${Math.floor(Math.ceil(g.openLeft) / 60)}:${String(Math.ceil(g.openLeft) % 60).padStart(2, '0')}` : ''; if (!s) return;
    const k = 1 + Math.sin(this.t * 10) * 0.05; c.save(); c.translate(232, g.duel.ready ? 212 : 62); c.scale(k, k); text(c, s, 0, 0, 21, g.rageLeft > 0 ? '#ffcf3a' : '#7cff9e', 6); c.restore();
    if (g.rageLeft > 0) { c.globalAlpha = 0.35 + Math.sin(this.t * 10) * 0.15; c.lineWidth = 12; c.strokeStyle = '#ff7a1a'; c.strokeRect(-this.ox, -this.oy, W + 2 * this.ox, H + this.oy); c.globalAlpha = 1; }
  }
  private golden() {
    const p = this.goldPos(); if (!p) return; const c = this.c;
    c.save(); c.translate(p.x, p.y); c.rotate(this.t * 1.5); c.globalAlpha = 0.55; c.fillStyle = '#fff3a0'; for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(0, 0); c.lineTo(-9, -46); c.lineTo(9, -46); c.fill(); } c.restore();
    A.doner(c, p.x, p.y + 6, 0.95 + Math.sin(this.t * 7) * 0.07, 5, [5, 5, 5]); if (this.engine().g.stats.golds < 2) text(c, 'Fang mich!', p.x, p.y + 44, 14, '#ffe27a', 4.5);
  }
  /** Chef-Bestellung: Zutaten der Reihe nach, mit Zeitbalken und Serie. */
  private chef() {
    const c = this.c, e = this.engine(), g = e.g, q = g.chef, n = q.seq.length, x = 142, y = 82, w = 244;
    if (!n) { if (q.streak > 1) text(c, `Serie ${q.streak} · zahlt ×${chefFactor(q.streak).toLocaleString('de-DE', { maximumFractionDigits: 1 })}`, 264, 118, 14, '#ffe27a', 4.5); return; }
    c.save(); c.translate(Math.sin(this.wrong * 25) * 5 * this.wrong, 0);
    rr(c, x, y, w, 50, 13, '#fff6d8', 3.5, q.left > 0 ? '#c98a00' : INK); c.save(); c.beginPath(); c.roundRect(x + 4, y + 4, 38, 42, 9); c.fillStyle = '#ffcf3a'; c.fill(); c.clip(); A.person(c, x + 23, y + 66, 0.55, { ...A.lookOf(q.look), extra: 'crown' }, this.t); c.restore();
    const step = Math.min(33, 196 / n), left = x + 46 + (196 - step * n) / 2; q.seq.forEach((t, i) => { const cx = left + (i + 0.5) * step, cy = y + 21; if (i === q.at) oval(c, cx, cy, 16, 16, '#ffe27a', 2.5, 0, '#e8412c'); c.globalAlpha = i < q.at ? 0.22 : 1; A.topping(c, t, cx, cy, i === q.at ? 0.86 + Math.sin(this.t * 9) * 0.05 : 0.66); c.globalAlpha = 1; if (i < q.at) path(c, `M${cx - 6} ${cy}l5 5 8-10`, undefined, 3.5, '#5fae3a'); });
    rr(c, x + 48, y + 39, 122, 7, 4, '#e4d3bd', 1.6); if (q.left > 0.3) rr(c, x + 49, y + 40, 120 * (q.left / CHEF.time), 5, 3, q.left > 4 ? '#5fae3a' : '#e8412c', 0); text(c, '+' + euro(e.chefReward * 1), x + w - 6, y + 43, 10.5, '#2f7d14', 0, 'right');
    if (q.streak) { rr(c, x + w - 62, y - 13, 60, 18, 8, '#e8412c', 2.5); text(c, `Serie ${q.streak}`, x + w - 32, y - 4, 11, '#fff'); }
    c.restore();
  }
  private paintBg(shop: number) {
    const cv = (this.bg ??= document.createElement('canvas')); cv.width = this.canvas.width; cv.height = this.canvas.height;
    const c = cv.getContext('2d')!, q = this.k * this.dpr; c.setTransform(q, 0, 0, q, this.ox * q, this.oy * q); c.lineJoin = 'round'; c.lineCap = 'round';
    const L = -this.ox - 2, R = W + this.ox + 2, T = -this.oy - 2, w = R - L;
    const grad = (a: string, b: string, y0 = T, y1 = BACK) => { const s = c.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, a); s.addColorStop(1, b); return s; };
    if (shop === 0) { // Straße am Abend, durch die Klappe des Wagens
      c.fillStyle = grad('#4a3a8c', '#ff9d6b'); c.fillRect(L, T, w, H + this.oy + 4); oval(c, 330, 78, 20, 20, '#ffe9b0', 0);
      for (let x = Math.floor(L / 58) * 58, i = 0; x < R; x += 58, i++) { const h = 62 + ((i * 37 + 700) % 60); rr(c, x, 206 - h, 56, h + 30, 2, ['#6a4a86', '#7d5590', '#5c3f7a'][(i + 9) % 3], 2.5); for (let a = 0; a < 2; a++) for (let b = 0; b < h / 26 - 1; b++) rr(c, x + 11 + a * 21, 214 - h + b * 24, 12, 13, 2, (i * 3 + a + b * 2) % 4 ? '#ffd98a' : '#463060', 1.8); }
      for (let x = L; x < R; x += 34) { const k = Math.round((x - L) / 34) % 2; path(c, `M${x} ${T}H${x + 34}V26Q${x + 17} 44 ${x} 26Z`, k ? '#fff3d6' : '#e8412c', 3); }
      rr(c, -9, 20, 14, 220, 3, '#ff9a3a', 3); rr(c, 385, 20, 14, 220, 3, '#ff9a3a', 3); path(c, 'M386 60l6 9-5 8M-6 130l7 6-6 9', undefined, 2);
    }
    if (shop === 1) { // Eckladen: Fliesen, Regal, Tafel
      c.fillStyle = grad('#bfeadf', '#e9fbf2'); c.fillRect(L, T, w, H + this.oy + 4);
      c.strokeStyle = '#94cfc1'; c.lineWidth = 1.6; c.beginPath(); for (let y = 226, r = 0; y > T; y -= 20, r++) { c.moveTo(L, y); c.lineTo(R, y); for (let x = Math.floor(L / 34) * 34 + (r % 2) * 17; x < R; x += 34) { c.moveTo(x, y); c.lineTo(x, y - 20); } } c.stroke();
      c.fillStyle = '#38b594'; c.fillRect(L, 176, w, 9); rr(c, 146, 60, 240, 118, 6, '#9ce8ff', 3.5); c.save(); c.beginPath(); c.roundRect(146, 60, 240, 118, 6); c.clip();
      for (let i = 0; i < 6; i++) rr(c, 138 + i * 44, 108 - ((i * 23) % 34), 42, 90, 2, ['#f2b98a', '#e9a0a0', '#f5d79a'][i % 3], 2); oval(c, 190, 80, 15, 7, '#fff', 0); oval(c, 204, 77, 12, 8, '#fff', 0); c.restore(); rr(c, 146, 60, 240, 118, 6, undefined, 3.5); path(c, 'M266 60V178', undefined, 3.5);
      for (const x of [L + 24, R - 60]) if (this.ox > 60) { rr(c, x, 120, 40, 60, 4, '#a8572a', 3); oval(c, x + 20, 104, 24, 20, '#7cc142', 3); }
    }
    if (shop === 2) { // Innenstadt: Samt, Gold, Kronleuchter
      c.fillStyle = grad('#4a1430', '#a12c4c'); c.fillRect(L, T, w, H + this.oy + 4);
      for (let x = Math.floor(L / 40) * 40; x < R; x += 40) for (let y = Math.floor(T / 40) * 40, r = 0; y < 220; y += 40, r++) poly(c, [x + 20, y + 6, x + 28, y + 20, x + 20, y + 34, x + 12, y + 20], 'rgba(255,207,58,.16)', 0);
      for (const x of [L + 4, 130, R - 26]) { rr(c, x, T, 18, 240 + this.oy, 3, '#fff3d6', 3); rr(c, x - 4, 186, 26, 10, 3, '#ffcf3a', 2.5); }
      rr(c, 164, 58, 206, 122, 60, '#23305e', 3.5); c.save(); c.beginPath(); c.roundRect(164, 58, 206, 122, 60); c.clip(); for (let i = 0; i < 8; i++) { const h = 40 + ((i * 31) % 50); rr(c, 160 + i * 28, 184 - h, 26, h, 2, '#3c4d8c', 2); for (let k = 0; k < h / 14 - 1; k++) rr(c, 166 + i * 28 + (k % 2) * 8, 190 - h + k * 13, 5, 6, 1, '#ffe27a', 0); } c.restore(); rr(c, 164, 58, 206, 122, 60, undefined, 6); rr(c, 164, 58, 206, 122, 60, undefined, 3, '#ffcf3a');
    }
  }
  private sign(shop: number) {
    const c = this.c, name = SIGNS[shop], flick = Math.sin(this.t * 13) > 0.97 && shop === 0 ? 0.45 : 1, w = 176, x = 232 - w / 2, col = ['#ff5fa8', '#35f0c0', '#ffd94a'][shop];
    rr(c, x, 6, w, 36, 10, '#2a1630', 3.5); c.save(); c.globalAlpha = flick; rr(c, x + 5, 11, w - 10, 26, 7, undefined, 2.2, col);
    c.globalAlpha = 0.35 * flick; text(c, name, 232, 25, 18.5, col, 6, 'center', col); c.globalAlpha = flick; text(c, name, 232, 25, 18.5, '#fff', 2.5, 'center', col); c.restore();
    if (shop === 2) for (const d of [-1, 1]) A.star(c, 232 + d * 100, 24, 8);
    const m = this.engine().g.manager; if (m) { rr(c, 338, 8, 44, 46, 4, '#ffcf3a', 3); c.save(); c.beginPath(); c.rect(342, 12, 36, 38); c.clip(); c.fillStyle = '#9ce8ff'; c.fillRect(342, 12, 36, 38); A.person(c, 360, 66, 0.55, A.MANAGER, this.t); c.restore(); rr(c, 342, 12, 36, 38, 2, undefined, 2); for (let i = 0; i < m; i++) A.star(c, 346 + i * 7, 54, 4.5, '#ffcf3a', 1.2); }
  }
  private slots(n: number, auto: boolean, cashier: boolean) { const a = auto ? 236 : 170, b = auto ? 308 : cashier ? 298 : 336; return Array.from({ length: n }, (_, i) => n < 2 ? a : b - ((b - a) * i) / (n - 1)); }
  private customers(dt: number, auto: boolean) {
    const c = this.c, g = this.engine().g, ids = new Set(g.queue.map(x => x.id)); this.syncAt -= dt;
    if (!auto || this.syncAt <= 0) {
      const gone = this.people.filter(v => !v.out && !ids.has(v.c.id)); if (gone.length && auto) this.syncAt = 0.5;
      gone.forEach((v, i) => { v.out = !auto || i === 0; if (auto && i) this.people.splice(this.people.indexOf(v), 1); else if (!auto) for (let k = 0; k < 2; k++) this.add({ x: v.x + k * 14 - 7, y: 130, kind: 'heart', vy: -50, vx: k * 20 - 10, r: 6, life: 0.8, col: '#ff5f7e' }); });
      for (const q of g.queue) if (!this.people.some(v => v.c === q || v.c.id === q.id)) this.people.push({ c: q, x: auto ? 212 : 120, out: false, s: 1 });
    }
    const wait = this.people.filter(v => !v.out), pos = this.slots(wait.length, auto, g.hired > KASSE), s = auto ? 0.74 : wait.length > 3 ? 0.78 : 0.95;
    c.save(); c.beginPath(); c.rect(-this.ox, -this.oy, W + 2 * this.ox, BACK + this.oy + 2); c.clip();
    for (const v of this.people) { v.x += v.out ? dt * 420 : (pos[wait.indexOf(v)] - v.x) * Math.min(1, dt * 7); }
    this.people = this.people.filter(v => v.x < W + this.ox + 50);
    for (const v of [...this.people].reverse()) A.person(c, v.x, auto ? 218 : 230, s, { ...A.lookOf(v.c.look), mood: v.out || auto ? 1 : tipShare(v.c.wait) }, this.t + (v.c.look % 9));
    c.restore();
  }
  private staff() {
    const c = this.c, g = this.engine().g, st = (i: number) => ({ ...A.STAFF[i], stars: Math.min(3, Math.floor(g.train[i] / 6)) }), ph = (i: number) => Math.abs(Math.sin(g.work[i] * Math.PI));
    // Kollegen stehen versetzt dahinter
    if (g.hired > SCHNITT) for (const [i, x] of [[SCHNITT, 134], [BELEG, 190], [KASSE, 350]]) for (let k = g.crew[i]; k > 0; k--) {
      const l = A.lookOf(k * 7919 + i * 104729); A.person(c, x + (k % 2 ? 17 : -13), 228 - k * 11, 0.74, { ...A.STAFF[i], skin: l.skin, hair: l.hair }, this.t + k * 1.7 + i);
    }
    if (g.hired > SCHNITT) { A.person(c, 134, 230, 0.86, st(2), this.t); }
    if (g.hired > BELEG) A.person(c, 190, 230, 0.9, st(1), this.t + 1, ph(1));
    if (g.hired > KASSE) A.person(c, 350, 230, 0.9, st(0), this.t + 2, ph(0));
  }
  private counter(auto: boolean) {
    const c = this.c, L = -this.ox - 4, w = W + 2 * this.ox + 8, shop = this.engine().g.shop, top = ['#d9a066', '#f4f7f5', '#fff8ee'][shop], front = ['#b8683a', '#2f9c80', '#6d1b3b'][shop];
    rr(c, L, BACK, w, 80, 0, top, 3.5); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(L, BACK + 4, w, 5);
    if (shop === 0) path(c, `M${L} 262H${L + w}`, undefined, 1.6, '#b57c45'); if (shop === 2) path(c, 'M150 240Q200 270 260 250M280 296Q330 262 392 280M-40 280Q20 250 70 292', undefined, 1.6, '#e3cdb8');
    rr(c, L, FRONT - 4, w, 110, 0, front, 3.5); if (shop === 2) { c.fillStyle = '#ffcf3a'; c.fillRect(L, FRONT, w, 4); }
    if (!auto && this.engine().g.hired > KASSE) this.register();
  }
  private register() { const c = this.c; rr(c, 318, 246, 60, 42, 6, '#e8412c', 3); rr(c, 325, 236, 46, 17, 4, '#2a1630', 2.5); text(c, '€', 348, 245, 12, '#7cff5e'); for (let i = 0; i < 6; i++) rr(c, 327 + (i % 3) * 15, 261 + Math.floor(i / 3) * 11, 11, 8, 2, '#fff3d6', 1.8); }
  private spit() {
    const c = this.c, e = this.engine(), g = e.g, x = SPIT + (this.shake ? Math.sin(this.t * 90) * 1.6 * this.shake : 0), y0 = 66, y1 = 212;
    // Grill
    rr(c, 2, 48, 128, 178, 12, ['#8b9299', '#c3ccd2', '#e2bb4a'][g.shop], 3.5); rr(c, 10, 56, 112, 162, 8, '#3a2320', 3);
    const glow = 0.6 + Math.sin(this.t * 5) * 0.15; for (let i = 0; i < 6; i++) { c.globalAlpha = glow; rr(c, 14, 62 + i * 25, 104, 15, 7, '#ff6a2a', 0); c.globalAlpha = glow * 0.9; rr(c, 18, 66 + i * 25, 96, 5, 3, '#ffd06a', 0); } c.globalAlpha = 1;
    rr(c, x - 3, 40, 6, 186, 3, '#cfd9e0', 2.5); oval(c, x, 42, 7, 7, '#e8412c', 2.5);
    // Fleischkegel mit umlaufenden Stücken
    const half = (y: number) => 41 - ((y - y0) / (y1 - y0)) * 15; c.save(); c.beginPath(); c.moveTo(x - half(y0), y0);
    for (let y = y0; y <= y1; y += 7) c.lineTo(x + half(y) + (Math.round((y - y0) / 7) % 2 ? 2.6 : -1.2), y); for (let y = y1; y >= y0; y -= 7) c.lineTo(x - half(y) - (Math.round((y - y0) / 7) % 2 ? 2.6 : -1.2), y); c.closePath();
    const col = A.BEEF[g.beef], m = c.createLinearGradient(x - 42, 0, x + 42, 0); m.addColorStop(0, col[0]); m.addColorStop(0.45, col[1]); m.addColorStop(0.65, col[1]); m.addColorStop(1, col[0]); c.fillStyle = m; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); c.clip();
    for (let r = 0; r < 11; r++) for (let j = 0; j < 5; j++) { const a = this.spin + j * 1.2566 + r * 0.83, s = Math.sin(a); if (s < 0) continue; const y = y0 + 8 + r * 13.4; oval(c, x + Math.cos(a) * half(y), y + (j % 2) * 3, 9 * s + 1, 4.2, [col[2], col[0], col[3], col[2], col[0]][(j + r) % 5], 0, 0.12); }
    c.restore(); path(c, `M${x - 36} 60Q${x} 48 ${x + 36} 60L${x + 40} 68Q${x} 58 ${x - 40} 68Z`, '#f3d9a0', 3); oval(c, x, 217, 36, 6, '#9aa6ad', 3);
    // Werkzeug
    const sw = this.swing, hired = g.hired > SCHNITT, bx = hired ? 116 : 122, on = sw > 0.15; A.tool(c, g.tool, bx - sw * 16, (hired ? 196 : 200) - Math.sin(sw * Math.PI) * 26, 0.95, 0.12 - sw * 0.75 + (g.tool === 7 && on ? Math.sin(this.t * 80) * 0.04 : 0), on);
    if (hired) oval(c, bx + 2 - sw * 16, 206 - Math.sin(sw * Math.PI) * 26, 6.5, 6.5, A.STAFF[2].skin, 2.5);
  }
  private goods(auto: boolean) {
    const c = this.c, e = this.engine(), g = e.g, n = Math.floor(g.meat), cap = e.meatCap, tier = A.tierOf(g.level);
    // Fleischschale
    // Jede Ausbaustufe macht die Schale höher; ein Schild zeigt Vorrat und Plätze.
    const top = 246 - g.tray * 1.3, per = cap > 20 ? 9 : cap > 14 ? 7 : cap > 8 ? 5 : cap > 3 ? 4 : 3, rows = Math.ceil(cap / per), rh = Math.min(13, (276 - top - 6) / Math.max(1, rows - 1));
    path(c, `M8 ${top}H126L118 292H16Z`, ['#c9d2d8', '#c9d2d8', '#b9d3df', '#b9d3df', '#e8d9a0', '#e8d9a0', '#ffcf3a'][Math.min(6, Math.ceil(g.tray / 3))], 3); path(c, `M14 ${top + 6}H120L114 286H20Z`, '#8b979f', 2);
    const ms = cap > 14 ? 0.5 : cap > 8 ? 0.62 : cap > 3 ? 0.72 : 0.95; for (let i = 0; i < n; i++) A.meat(c, 67 + ((i % per) - (per - 1) / 2) * (88 / per), 277 - Math.floor(i / per) * rh, ms, g.beef);
    if (g.tray) { rr(c, 92, top - 12, 38, 17, 6, '#fffaf0', 2.5); text(c, `${n}/${cap}`, 111, top - 3, 11, INK); }
    if (n < cap) { rr(c, 20, 288, 94, 10, 5, '#3a2320', 2.5); const f = (g.meat - n) * 90; if (f > 3) rr(c, 22, 290, f, 6, 3, '#ffb13a', 0); } else { rr(c, 34, 286, 66, 15, 7, '#7cc142', 2.5); text(c, 'VOLL', 67, 294, 11, '#fff', 2.5); }
    if (auto) { // fertige Döner stauen sich vor der Kasse
      const lanes = e.lanes(BELEG), w = 160 / lanes; for (let i = 0; i < lanes; i++) { rr(c, 142 + i * w, 252, w - 6, 40, 7, '#a8572a', 2.5); rr(c, 146 + i * w, 256, w - 14, 30, 4, '#c98a4a', 0);
        const f = g.work[BELEG], busy = f < 0.98 || g.meat >= 1; if (busy) { c.globalAlpha = 0.5 + f * 0.5; A.doner(c, 142 + (i + 0.5) * w - 3, 276, lanes > 4 ? 0.32 : lanes > 2 ? 0.4 : 0.52, tier, f > 0.45 ? [0, 3, 1].slice(0, 1 + Math.floor((f - 0.45) * 5)) : null, f > 0.2); c.globalAlpha = 1; } }
      g.ready.forEach((_, i) => { A.doner(c, 148 + ((i + 0.5) * 156) / e.readyCap, 243 - (i % 2) * 4, 0.34, tier, [0, 3]); });
      this.register(); return;
    }
    const pb = 1 - (this.press.bread ?? 0) * 0.08; c.save(); c.translate(164, 268); c.scale(pb, pb); A.bread(c, -11, -14, 0.85); A.bread(c, 12, -15, 0.85); A.bread(c, 0, -20, 0.85); path(c, 'M-31-10H31L25 24H-25Z', '#c98a4a', 3); path(c, 'M-28 1H28M-27 12H27M-14-9V23M0-9V23M14-9V23', undefined, 1.6, '#8a5426'); c.restore();
    rr(c, 204, 252, 94, 42, 8, '#a8572a', 3); rr(c, 210, 257, 82, 30, 5, '#c98a4a', 0);
    if (g.bread && !this.drag?.on) A.doner(c, 251, 266 + Math.sin(this.t * 4) * 1.2, 1.08, tier, g.bread); else if (!g.bread) text(c, 'Brett', 251, 273, 13, '#8a5426');
    if (g.hired > KASSE) g.ready.forEach((_, i) => A.doner(c, 212 + i * 21, 240, 0.4, tier, [0, 3]));
    else { oval(c, 344, 278, 40, 16, '#5a6b7a', 3); oval(c, 344, 275, 33, 11, '#7f93a3', 0); const k = Math.min(14, g.coins.n * 4); for (let i = 0; i < k; i++) A.coin(c, 322 + ((i * 17) % 46), 276 - Math.floor(i / 4) * 7 + (i % 2) * 3, 8.5); if (g.coins.n) text(c, euro(g.coins.value), 344, 246 + Math.sin(this.t * 6) * 2, 15, '#ffe27a', 4); }
  }
  private drawBowls(top: number, h: number) {
    const c = this.c, g = this.engine().g, auto = g.hired > BELEG, next = auto && g.stats.chefs < 4 ? g.chef.seq[g.chef.at] : undefined;
    for (const b of this.bowls()) {
      const on = !auto && !!g.bread?.includes(b.id), p = (this.press['b' + b.id] ?? 0) * 3, x = b.x, y = top + p, need = auto ? next === b.id : g.bread && !on && g.queue[0]?.order.includes(b.id), k = h / 82, big = b.w > 70;
      rr(c, x, y + 4, b.w, h, 13, INK, 0); rr(c, x, y, b.w, h, 13, on ? '#dff5c4' : need ? '#ffe27a' : '#fffaf0', 3); oval(c, x + b.w / 2, y + 42 * k, Math.min(38, b.w / 2 - 5), 17 * k, '#e4d3bd', 2.5);
      const s = Math.min(1.25, b.w / 52) * (h < 70 ? 0.85 : 1); for (const [dx, dy] of big ? [[-17, 1], [17, 1], [0, -8], [0, 7]] : [[0, 0]]) A.topping(c, b.id, x + b.w / 2 + dx, y + 35 * k + dy, big ? 1.05 * (h < 70 ? 0.78 : 1) : s);
      text(c, TOPPINGS[b.id].name, x + b.w / 2, y + h - 10, big ? 14 : b.w > 55 ? 12 : 9.2, INK); if (on) { oval(c, x + b.w - 11, y + 11, 9, 9, '#5fae3a', 2.5); path(c, `M${x + b.w - 15} ${y + 11}l3 4 5-7`, undefined, 2.5, '#fff'); }
    }
  }
  private bubbles() {
    const c = this.c, e = this.engine(), g = e.g, wait = this.people.filter(v => !v.out && g.queue.some(q => q.id === v.c.id));
    for (const v of wait) {
      const o = v.c.order, first = v.c.id === g.queue[0]?.id, fit = e.matches(v.c), tight = wait.length > 3, cols = o.length > 4 && !tight ? 3 : 2, rows = Math.ceil(o.length / cols), cell = tight ? 16 : 21, w = tight ? (wait.length > 4 ? 40 : 46) : first ? 58 : 52, h = 18 + rows * cell, x = v.x - w / 2, y = 126 - h + (tight ? 12 : 0);
      rr(c, x, y, w, h, 11, fit ? '#dff5c4' : '#fff', first ? 3.5 : 2.5, first ? '#e8412c' : INK); path(c, `M${v.x - 6} ${y + h - 1}L${v.x} ${y + h + 8}L${v.x + 6} ${y + h - 1}`, fit ? '#dff5c4' : '#fff', first ? 3 : 2.5, first ? '#e8412c' : INK);
      o.forEach((t, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, o.length - r * cols); A.topping(c, t, v.x + ((i % cols) - (inRow - 1) / 2) * (tight || cols === 3 ? 17 : 23), y + (tight ? 12 : 14) + r * cell, tight ? 0.54 : cols === 3 ? 0.58 : 0.76); });
      const p = Math.max(0, 1 - v.c.wait / PATIENCE), tip = tipShare(v.c.wait) * TIP_MAX; rr(c, x + 6, y + h - 11, w - 12, 7, 4, '#e4d3bd', 1.8); if (p > 0.04) rr(c, x + 7, y + h - 10, (w - 14) * p, 5, 3, tip > 0.18 ? '#5fae3a' : tip > 0.1 ? '#f2b233' : '#e8412c', 0);
    }
  }
  private stations() {
    const c = this.c, e = this.engine(), g = e.g, w = W / 3;
    [SCHNITT, BELEG, KASSE].forEach((i, k) => {
      const x = k * w + 5, has = g.hired > i, slow = g.hired >= 3 && e.slowest === i, y = FRONT + 3 + (this.press['s' + i] ?? 0) * 2, name = ['Kasse', 'Belegen', 'Schneiden'][i], f = Math.min(1, has ? g.work[i] : g.meat % 1);
      rr(c, x, y, w - 10, 23, 8, slow ? '#ffd9c9' : '#fffaf0', 0); if (f > 0.06) rr(c, x, y, (w - 10) * f, 23, 8, slow ? '#ffab92' : '#cdeaa9', 0); rr(c, x, y, w - 10, 23, 8, undefined, slow ? 3.5 : 2.5, slow ? '#e8412c' : INK);
      text(c, slow ? `${name}: Engpass` : has ? `${name} ${seconds(e.staffTime(i))}` : `${name}: du!`, x + (w - 10) / 2, y + 12, slow ? 10.8 : 12, slow ? '#b3200f' : INK);
    });
  }
  private effects(dt: number) {
    const c = this.c, g = this.engine().g;
    for (const p of this.parts) {
      p.life -= dt; const f = Math.max(0, p.life / p.max); if (p.kind !== 'slash') { p.x += p.vx * dt; p.y += p.vy * dt; }
      if (p.kind === 'meat') { p.vy += 620 * dt; if (p.y > 272) p.life = 0; c.save(); c.translate(p.x, p.y); c.rotate(p.a + p.life * 6); oval(c, 0, 0, p.r, p.r * 0.55, A.BEEF[g.beef][1], 2); c.restore(); }
      if (p.kind === 'coin') { p.vy += 620 * dt; c.globalAlpha = Math.min(1, f * 3); A.coin(c, p.x, p.y, p.r, Math.abs(Math.cos(p.a + this.t * 9))); }
      if (p.kind === 'spark') { c.globalAlpha = f; path(c, `M${p.x} ${p.y}l${-p.vx * 0.05} ${-p.vy * 0.05}`, undefined, p.r, p.col); }
      if (p.kind === 'smoke') { c.globalAlpha = f; oval(c, p.x, p.y, p.r * (2 - f), p.r * (2 - f), p.col, 0); }
      if (p.kind === 'conf') { c.globalAlpha = Math.min(1, f * 2); c.save(); c.translate(p.x, p.y); c.rotate(p.a + this.t * 4); c.fillStyle = p.col; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); }
      if (p.kind === 'heart') { c.globalAlpha = f; path(c, `M${p.x} ${p.y + 5}l-6-6q-2-6 3-6 3 0 3 3 0-3 3-3 5 0 3 6z`, p.col, 1.8); }
      if (p.kind === 'slash') { c.globalAlpha = Math.min(1, f * 1.6); const d = (1 - f) * 34, a = p.a; if (a >= 8) A.beam(c, p.x + 52, p.y - 14, p.x - 46, p.y + 8, p.col, p.r); else { path(c, `M${p.x + 22} ${p.y - 40 + d}Q${p.x - 14} ${p.y - 6 + d} ${p.x + 14} ${p.y + 34 + d}`, undefined, p.r + 3); path(c, `M${p.x + 22} ${p.y - 40 + d}Q${p.x - 14} ${p.y - 6 + d} ${p.x + 14} ${p.y + 34 + d}`, undefined, p.r, p.col); if (a === 5) path(c, `M${p.x + 32} ${p.y - 36 + d}Q${p.x - 2} ${p.y - 4 + d} ${p.x + 24} ${p.y + 30 + d}`, undefined, 2.5, '#fff'); if (a === 6) path(c, `M${p.x + 26} ${p.y - 30}l-14 14 10 6-16 14 10 6-14 14`, undefined, 3, '#9ce8ff'); } }
      c.globalAlpha = 1;
    }
    this.parts = this.parts.filter(p => p.life > 0);
    for (const f of this.floats) { f.life -= dt; f.y -= 46 * dt; c.globalAlpha = Math.min(1, f.life * 2.5); c.font = `800 ${f.size}px ${A.FONT}`; const half = c.measureText(f.s).width / 2 + 4; text(c, f.s, Math.max(half - this.ox, Math.min(W + this.ox - half, f.x)), f.y, f.size, f.col, 4.5); c.globalAlpha = 1; }
    this.floats = this.floats.filter(f => f.life > 0);
  }
  /** Einführung: zeigt genau den Schritt, der gerade dran ist. */
  private hint() {
    const e = this.engine(), g = e.g; if (g.stats.sold > 2 || g.hired || g.shop || (g.stats.sold > 1 && !g.coins.n)) return;
    const first = g.queue[0]?.order ?? [], miss = g.bread && first.find(t => !g.bread!.includes(t)), extra = g.bread && g.bread.find(t => !first.includes(t)); let x = 0, y = 0, s = '';
    const bowl = (id: number) => { const b = this.bowls().find(q => q.id === id)!; return b.x + b.w / 2; };
    if (g.coins.n) [x, y, s] = [344, 238, 'Münzen einsammeln!'];
    else if (g.bread && miss != null) [x, y, s] = [bowl(miss), FRONT + 4, `${TOPPINGS[miss].name} drauf!`];
    else if (g.bread && extra != null) [x, y, s] = [bowl(extra), FRONT + 4, `Ohne ${TOPPINGS[extra].name}: nochmal tippen`];
    else if (g.bread) [x, y, s] = [251, 246, 'Fertig! Tippe den Döner an'];
    else if (g.meat >= 1) [x, y, s] = [164, 240, 'Tippe auf das Brot'];
    else [x, y, s] = [SPIT, 104, `Spieß halten oder wischen! ${Math.floor((g.meat % 1) * this.toolTaps(e) + 0.01)}/${Math.ceil(this.toolTaps(e))}`];
    const c = this.c, b = Math.sin(this.t * 6) * 4; c.font = `800 15px ${A.FONT}`; const w = c.measureText(s).width + 22, bx = Math.max(4, Math.min(W - w - 4, x - w / 2));
    path(c, `M${x - 11} ${y - 22 + b}H${x + 11}L${x} ${y - 5 + b}Z`, '#ffcf3a', 3); rr(c, bx, y - 52 + b, w, 30, 12, '#ffcf3a', 3); text(c, s, bx + w / 2, y - 36.5 + b, 15, INK);
    if (s !== this.stats.hint) { this.stats.hint = s; this.note(s); }
  }
  private toolTaps(e: Engine) { return e.b.tools[e.g.tool].taps; }
}
