/* Alle Grafiken, selbst gezeichnet auf Canvas. Kein Bild, keine Schriftart, kein Emoji. */
export type C = CanvasRenderingContext2D;
export const INK = '#3b1a12';
type Fill = string | CanvasGradient;

export function rr(c: C, x: number, y: number, w: number, h: number, r: number, fill?: Fill, line = 3, ink: string = INK) {
  c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); paint(c, fill, line, ink);
}
export function oval(c: C, x: number, y: number, rx: number, ry: number, fill?: Fill, line = 3, rot = 0, ink: string = INK) {
  c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, Math.PI * 2); paint(c, fill, line, ink);
}
export function poly(c: C, p: number[], fill?: Fill, line = 3, close = true, ink: string = INK) {
  c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); if (close) c.closePath(); paint(c, fill, line, ink);
}
export function path(c: C, d: string, fill?: Fill, line = 3, ink: string = INK) {
  const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (line) { c.lineWidth = line; c.strokeStyle = ink; c.stroke(p); }
}
function paint(c: C, fill: Fill | undefined, line: number, ink: string) {
  if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.lineWidth = line; c.strokeStyle = ink; c.stroke(); }
}
export const FONT = '"Arial Rounded MT Bold", "Baloo 2", ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
export function text(c: C, s: string, x: number, y: number, size: number, fill = '#fff', outline = 0, align: CanvasTextAlign = 'center', ink: string = INK) {
  c.font = `800 ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle';
  if (outline) { c.lineWidth = outline; c.strokeStyle = ink; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
}

// ---- Zutaten
const TOP = ['#7cc142', '#c65fb0', '#fff3d6', '#e8412c', '#7b2f86', '#ffd34d', '#d61f1f'];
export function topping(c: C, i: number, x: number, y: number, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (i === 0) { path(c, 'M-13 5Q-17-3-9-6Q-8-14 0-11Q8-15 10-6Q17-3 13 5Q8 11 0 8Q-8 11-13 5Z', TOP[0], 2.5); path(c, 'M-8 3Q0-4 8 3M0 5V-6', undefined, 1.8, '#4d8a23'); }
  if (i === 1) { oval(c, 0, 0, 13, 11, '#f7e3f3', 2.5); oval(c, 0, 0, 8, 6.5, undefined, 2.5, 0, TOP[1]); oval(c, 0, 0, 3, 2.5, undefined, 2, 0, TOP[1]); }
  if (i === 2) { rr(c, -7, -6, 14, 18, 4, TOP[2], 2.5); poly(c, [-5, -6, 5, -6, 2, -13, -2, -13], '#e8412c', 2.5); path(c, 'M-4 3Q0 0 4 3', undefined, 2, '#7cc142'); }
  if (i === 3) { oval(c, 0, 0, 13, 12, TOP[3], 2.5); for (let k = 0; k < 3; k++) { c.save(); c.rotate(k * 2.09); oval(c, 0, -6, 3, 3.6, '#ff9c7d', 0); c.restore(); } }
  if (i === 4) { oval(c, 0, 0, 13, 12, TOP[4], 2.5); path(c, 'M-9 3Q-3-9 0 2Q3-9 9 3M-5 7Q0 0 5 7', undefined, 2, '#d9a5e0'); }
  if (i === 5) { poly(c, [-13, 8, 13, 8, 13, -1, -8, -9], TOP[5], 2.5); oval(c, -2, 2, 2.4, 2.4, '#e6a800', 0); oval(c, 7, 4, 2, 2, '#e6a800', 0); }
  if (i === 6) { path(c, 'M-11-6Q-4-10 1-4Q7 3 13 9Q0 13-7 5Q-12 0-11-6Z', TOP[6], 2.5); path(c, 'M-9-7Q-12-11-8-14', undefined, 3.5, '#4d8a23'); }
  c.restore();
}

// ---- Döner; tier 0–5 nach Preis-Stufe
export const TIERS = [
  { from: 1, name: 'Labbriger Döner', bread: '#e9c48f' }, { from: 10, name: 'Ordentlicher Döner', bread: '#e6a95a' },
  { from: 25, name: 'Döner Spezial', bread: '#dd9440' }, { from: 40, name: 'Gourmet-Döner', bread: '#d98a35' },
  { from: 55, name: 'Trüffel-Döner', bread: '#c67a35' }, { from: 70, name: 'Goldener Kaiser-Döner', bread: '#ffcf3a' },
];
export const tierOf = (level: number) => { let t = 0; TIERS.forEach((x, i) => { if (level >= x.from) t = i; }); return t; };
export function doner(c: C, x: number, y: number, s: number, tier: number, tops: number[] | null, meat = true) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const b = TIERS[tier].bread, wilt = tier === 0 ? 3 : 0;
  path(c, `M-36 ${8 + wilt}Q-34-20 0-22Q34-20 36 ${8 + wilt}Z`, b, 3);
  if (meat) for (let i = 0; i < 7; i++) oval(c, -24 + i * 8, -5 + (i % 2) * 3, 7, 5, i % 2 ? '#9c4f25' : '#b9652f', 1.5, 0.4);
  if (tops) tops.forEach((t, i) => { const n = tops.length; for (const k of n < 4 ? [0, 1] : [0]) topping(c, t, -22 + ((i + k * n) * 44) / Math.max(1, (n < 4 ? 2 * n : n) - 1), -10 + (i % 2) * 2, 0.62); });
  path(c, `M-37 ${6 + wilt}Q-38 22 0 24Q38 22 37 ${6 + wilt}Q20-1 0 ${2 + wilt}Q-20-1-37 ${6 + wilt}Z`, b, 3);
  if (tier > 0) for (let i = 0; i < 6; i++) oval(c, -22 + i * 9, 11 + (i % 2) * 5, 1.8, 1.2, '#fff3d6', 0);
  if (tier === 2) { path(c, 'M20 4L30-26', undefined, 2.5); path(c, 'M30-26L44-21L28-15Z', '#e8412c', 2); }
  if (tier === 3) { path(c, 'M14-20Q18-34 28-32Q26-20 14-20Z', '#5fae3a', 2.5); path(c, 'M12-20Q2-32 8-36Q17-30 12-20Z', '#7cc142', 2.5); }
  if (tier === 4) for (const [a, d] of [[-14, -22], [2, -25], [17, -21]]) { oval(c, a, d, 7, 5.5, '#4a3730', 2.5); path(c, `M${a - 3} ${d}Q${a} ${d - 3} ${a + 3} ${d}`, undefined, 1.3, '#a58b7c'); }
  if (tier === 5) { path(c, 'M-17-20L-20-40L-9-31L0-44L9-31L20-40L17-20Z', '#ffe27a', 2.5); oval(c, 0, -28, 3, 3, '#e8412c', 1.5); path(c, 'M-28 12Q-26 17-20 18', undefined, 3, '#fff6c9'); }
  c.restore();
}

// ---- Werkzeuge: Griff unten bei (0,0), Klinge nach oben
export function tool(c: C, i: number, x: number, y: number, s = 1, rot = 0, on = false) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round';
  const grip = (col: string, w = 11, h = 30) => { rr(c, -w / 2, 0, w, h, 4, col, 2.5); };
  if (i === 0) { path(c, 'M-3 28L-3-14Q-11-18-11-30V-46M3 28L3-14Q11-18 11-30V-46M0-16V-46', undefined, 8); path(c, 'M0 28V-14M-9-28V-46M9-28V-46M0-20V-46M-9-28Q-8-16 0-16Q8-16 9-28', undefined, 4.5, '#f4f6ff'); }
  if (i === 1) { grip('#d9b27a'); path(c, 'M-5 0L-6-36Q-5-46 3-46Q7-40 6 0Z', '#dfe5ea', 2.5); }
  if (i === 2) { grip('#5a6b7a'); path(c, 'M-6 0V-46Q5-40 6-26V0Z', '#b9c2c9', 2.5); path(c, 'M6-30L2-27L6-24M6-14L3-12L6-9', undefined, 2); }
  if (i === 3) { grip('#a8572a'); rr(c, -6, -54, 13, 54, 5, '#dfe5ea', 2.5); path(c, 'M7-50L3-46L7-42L3-38L7-34L3-30L7-26L3-22L7-18L3-14L7-10', undefined, 2); }
  if (i === 4) { grip('#2a2f3a', 12, 34); path(c, 'M-5 0L-7-62Q8-54 7 0Z', '#eef5fa', 2.5); path(c, 'M-3-4L-4-52', undefined, 2, '#fff'); oval(c, 0, 9, 1.8, 1.8, '#fff', 0); oval(c, 0, 22, 1.8, 1.8, '#fff', 0); }
  if (i === 5) { grip('#7a2230', 10, 28); rr(c, -15, -5, 30, 8, 4, '#ffcf3a', 2.5); path(c, 'M-5-5Q-10-44 18-70Q14-38 7-5Z', '#cfd9e6', 2.5); path(c, 'M-1-12Q-4-26 3-34Q0-42 9-54', undefined, 2, '#8294ab'); oval(c, 0, 30, 5, 5, '#3ec7d8', 2.5); }
  if (i === 6) { rr(c, -9, -6, 18, 42, 7, '#f28a1c', 2.5); rr(c, -4, 4, 8, 11, 3, on ? '#7cff5e' : '#fff', 2); path(c, 'M-5-6V-52Q0-58 5-52V-6Z', '#e6edf3', 2.5); path(c, 'M5-48L9-44L5-40L9-36L5-32L9-28L5-24L9-20L5-16', undefined, 2); path(c, 'M0 36Q0 46 9 46', undefined, 3.5); }
  if (i === 7) { rr(c, -9, -64, 18, 62, 9, '#c9d2d8', 2.5); for (let k = 0; k < 6; k++) for (const d of [-9, 9]) poly(c, [d, -56 + k * 9 + (on ? 3 : 0), d * 1.6, -52 + k * 9, d, -48 + k * 9], '#5a6b7a', 1.5); rr(c, -17, -4, 34, 30, 7, '#e8412c', 2.5); path(c, 'M-10 26V38H10V26', undefined, 6); path(c, 'M-10 26V38H10V26', undefined, 2.5, '#ffcf3a'); text(c, 'T', 0, 11, 15, '#fff'); }
  if (i === 8) { rr(c, -10, -10, 20, 44, 6, '#e9eef5', 2.5); rr(c, -6, -20, 12, 12, 3, '#5a6b7a', 2.5); oval(c, 0, 8, 5, 5, '#ff3b3b', 2.5); beam(c, 0, -20, 0, -76, '#ff3b3b', on ? 7 : 4); }
  if (i === 9) { rr(c, -7, 0, 14, 34, 4, '#3a4152', 2.5); rr(c, -10, -4, 20, 8, 3, '#ffcf3a', 2.5); for (const k of [10, 17, 24]) path(c, `M-7 ${k}H7`, undefined, 2, '#9aa6bd'); beam(c, 0, -5, 0, -82, '#35e0ff', on ? 14 : 11); }
  c.restore();
}
export function beam(c: C, x1: number, y1: number, x2: number, y2: number, col: string, w: number) {
  c.save(); c.lineCap = 'round';
  for (const [k, a, s] of [[2.6, 0.22, col], [1.6, 0.45, col], [1, 1, col], [0.45, 1, '#fff']] as [number, number, string][]) { c.globalAlpha = a; c.lineWidth = w * k; c.strokeStyle = s; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  c.restore();
}
export const TOOL_COLOR = ['#fff', '#fff3d6', '#dfe5ea', '#ffe7a8', '#fff', '#ffcf3a', '#9ce8ff', '#ff9a3a', '#ff4b4b', '#35e0ff'];

// ---- Figuren. (0,0) = Mitte unten, etwa 108 hoch
export type Look = { skin: string; hair: string; style: number; shirt: string; extra?: 'cap' | 'chef' | 'glasses' | 'kalle' | 'tie' | 'crown'; apron?: string; mood?: number; stars?: number };
const SKIN = ['#ffd9b3', '#f3bd8c', '#d99a63', '#b27242', '#8a5230', '#ffe3cc'], HAIR = ['#3b2417', '#1f1a1a', '#8a4b20', '#e0b04a', '#b5b5b5', '#c2452d', '#5b3fa0'], SHIRT = ['#3ba7c9', '#ef6a4c', '#7cc142', '#f2b233', '#9a62c7', '#e86fa0', '#4a7bd0', '#38b594'];
export const lookOf = (seed: number): Look => ({ skin: SKIN[seed % 6], hair: HAIR[(seed >> 3) % 7], style: (seed >> 6) % 5, shirt: SHIRT[(seed >> 9) % 8], extra: (seed >> 12) % 4 === 0 ? 'glasses' : (seed >> 12) % 7 === 1 ? 'cap' : undefined });
export const STAFF: Look[] = [
  { skin: SKIN[1], hair: HAIR[0], style: 1, shirt: '#3ba7c9', extra: 'cap', apron: '#fff3d6' },
  { skin: SKIN[3], hair: HAIR[1], style: 3, shirt: '#7cc142', extra: 'chef', apron: '#fff' },
  { skin: SKIN[2], hair: HAIR[1], style: 0, shirt: '#ef6a4c', extra: 'chef', apron: '#fff' },
];
export const MANAGER: Look = { skin: SKIN[0], hair: HAIR[4], style: 0, shirt: '#33415c', extra: 'tie' };
export const KALLE_LOOK: Look = { skin: '#f3bd8c', hair: '#1f1a1a', style: 0, shirt: '#8d2bb5', extra: 'kalle' };
export function person(c: C, x: number, y: number, s: number, l: Look, t = 0, arm = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  const bob = Math.sin(t * 3) * 1.2, mood = l.mood ?? 1;
  // Körper
  path(c, 'M-27 4V-22Q-26-42-9-43H9Q26-42 27-22V4Z', l.shirt, 3);
  if (l.apron) { path(c, 'M-15 4V-28Q0-22 15-28V4Z', l.apron, 2.5); path(c, 'M-15-28L-9-42M15-28L9-42', undefined, 2.5); }
  if (l.extra === 'tie') { poly(c, [-9, -43, 0, -30, 9, -43], '#fff', 2.5); poly(c, [-3, -36, 3, -36, 5, -14, 0, -8, -5, -14], '#e8412c', 2); }
  if (l.extra === 'kalle') { path(c, 'M0-40V4', undefined, 2.5, '#fff'); path(c, 'M-13-41Q0-18 13-41', undefined, 5); path(c, 'M-13-41Q0-18 13-41', undefined, 2.5, '#ffcf3a'); oval(c, 0, -27, 5, 5, '#ffcf3a', 2); }
  if (arm) { path(c, `M22-28Q34 ${-20 - arm * 8} 30 ${-4 - arm * 14}`, undefined, 13); path(c, `M22-28Q34 ${-20 - arm * 8} 30 ${-4 - arm * 14}`, undefined, 8, l.shirt); oval(c, 30, -4 - arm * 14, 5.5, 5.5, l.skin, 2.5); }
  // Kopf
  c.translate(0, -64 + bob);
  if (l.style === 2 || l.style === 3) path(c, 'M-24-2Q-28-28 0-28Q28-28 24-2L25 18Q18 24 14 16L-14 16Q-18 24-25 18Z', l.hair, 3);
  oval(c, -21, 1, 5, 6, l.skin, 2.5); oval(c, 21, 1, 5, 6, l.skin, 2.5);
  rr(c, -21, -24, 42, 46, 20, l.skin, 3);
  if (l.style === 0) path(c, 'M-21-4Q-24-27 0-27Q24-27 21-4Q14-15 0-14Q-14-15-21-4Z', l.hair, 3);
  if (l.style === 1) path(c, 'M-21-6L-24-20L-14-20L-14-32L-3-24L5-34L10-23L22-26L21-6Q12-15 0-14Q-12-15-21-6Z', l.hair, 3);
  if (l.style === 2 || l.style === 3) path(c, 'M-21-4Q-22-26 0-26Q22-26 21-4Q10-8 4-18Q-6-7-21-4Z', l.hair, 3);
  if (l.style === 4) path(c, 'M-14-22Q0-30 14-22', undefined, 2.5);
  const blink = Math.sin(t * 0.9 + x) > 0.985;
  if (l.extra === 'kalle') {
    rr(c, -19, -9, 17, 12, 5, '#1f1a1a', 2.5); rr(c, 2, -9, 17, 12, 5, '#1f1a1a', 2.5); path(c, 'M-3-5H3M-15-6L-11-2M6-6L10-2', undefined, 2.5, '#fff'); path(c, 'M-3-5H3', undefined, 2.5);
    path(c, 'M0 7Q-6 3-12 8Q-17 12-20 7Q-17 17-8 14Q-3 13 0 10Q3 13 8 14Q17 17 20 7Q17 12 12 8Q6 3 0 7Z', '#1f1a1a', 1.5); path(c, 'M-4 16Q3 20 8 15', undefined, 2.5);
    c.save(); c.rotate(-0.16); path(c, 'M-19-20Q-30-34-17-40Q-14-54 1-49Q17-55 18-40Q30-33 19-20Z', '#fff', 3); rr(c, -20, -24, 40, 9, 3, '#e8412c', 2.5); c.restore();
  } else {
    if (blink) path(c, 'M-12 0H-5M5 0H12', undefined, 2.5); else { oval(c, -8, 0, 2.8, 3.8, INK, 0); oval(c, 8, 0, 2.8, 3.8, INK, 0); oval(c, -7, -1.4, 1, 1, '#fff', 0); oval(c, 9, -1.4, 1, 1, '#fff', 0); }
    oval(c, -13, 8, 3.5, 2.4, 'rgba(240,90,70,.35)', 0); oval(c, 13, 8, 3.5, 2.4, 'rgba(240,90,70,.35)', 0);
    if (mood > 0.55) path(c, 'M-7 9Q0 17 7 9Z', '#8c2a20', 2.2); else if (mood > 0.3) path(c, 'M-6 12H6', undefined, 2.5); else path(c, 'M-6 14Q0 8 6 14', undefined, 2.5);
    if (l.extra === 'glasses') { oval(c, -8, 0, 7, 7, 'rgba(255,255,255,.35)', 2.2); oval(c, 8, 0, 7, 7, 'rgba(255,255,255,.35)', 2.2); }
  }
  if (l.extra === 'cap') { path(c, 'M-22-9Q-22-31 0-31Q22-31 22-9Z', '#e8412c', 3); path(c, 'M-22-10Q-34-10-36-5Q-20-2 0-9Z', '#c22f1e', 2.5); }
  if (l.extra === 'chef') { path(c, 'M-18-18Q-30-32-17-38Q-14-51 0-47Q14-51 17-38Q30-32 18-18Z', '#fff', 3); rr(c, -19, -23, 38, 9, 3, l.shirt, 2.5); }
  if (l.extra === 'crown') path(c, 'M-19-18L-23-42L-10-31L0-46L10-31L23-42L19-18Z', '#ffcf3a', 3);
  for (let i = 0; i < (l.stars ?? 0); i++) star(c, (i - ((l.stars ?? 0) - 1) / 2) * 11, -19, 5);
  c.restore();
}
export function star(c: C, x: number, y: number, r: number, fill = '#ffcf3a', line = 1.5) {
  const p: number[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } poly(c, p, fill, line);
}
export function coin(c: C, x: number, y: number, r: number, squash = 1) {
  oval(c, x, y, r * Math.max(0.15, squash), r, '#ffcf3a', 2.5); if (squash > 0.5) { oval(c, x, y, r * 0.66 * squash, r * 0.66, '#ffe27a', 0); text(c, '€', x, y + 0.5, r * 1.15, '#a86a00'); }
}
export function bread(c: C, x: number, y: number, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); path(c, 'M-20 7Q-20-11 0-12Q20-11 20 7Q0 13-20 7Z', '#e6a95a', 2.5); for (let i = 0; i < 4; i++) oval(c, -9 + i * 6, -3 + (i % 2) * 4, 1.5, 1, '#fff3d6', 0); c.restore(); }
/** Farben je Fleischsorte: dunkel, mittel, hell, Glanzstück */
export const BEEF = [['#7d6250', '#a58a72', '#c4ab91', '#8d7a68'], ['#7a3a1c', '#b0602c', '#d2803f', '#8a4320'], ['#8f4f1c', '#d08a3c', '#eab072', '#a8622a'], ['#6d2f1c', '#a8512f', '#d17a4a', '#7a3517'], ['#5c1f16', '#94402a', '#c4623f', '#3f6b2a'], ['#3d1410', '#7a2a20', '#b0483a', '#e3b9a0'], ['#8c1f24', '#c43c3c', '#ffd9cc', '#ffcf3a']];
export function kebab(c: C, x: number, y: number, s: number, k: number) {
  const b = BEEF[k]; c.save(); c.translate(x, y); c.scale(s, s); path(c, 'M0-30V30', undefined, 7); path(c, 'M0-30V30', undefined, 3, '#cfd9e0');
  path(c, 'M-20-22L-17-14L-19-7L-15 1L-16 8L-12 15L-12 22H12L12 15L16 8L15 1L19-7L17-14L20-22Z', b[1], 3); for (let i = 0; i < 9; i++) oval(c, ((i * 11) % 24) - 12 + (i > 5 ? 3 : 0), -17 + i * 4.3, 5, 2.4, b[[2, 0, 3][i % 3]], 0, 0.15); if (k === 6) star(c, 13, -20, 8); c.restore();
}
export function trayIcon(c: C) { path(c, 'M-28-8H28L22 20H-22Z', '#c9d2d8', 3); path(c, 'M-22-3H22L17 15H-17Z', '#8b979f', 2); for (const [x, y] of [[-10, 8], [9, 8], [0, 1], [-12, -5], [12, -5], [0, -10]]) meat(c, x, y, 0.62); }
export function deskIcon(c: C) { rr(c, -29, -2, 58, 24, 5, '#a8572a', 3); rr(c, -30, -8, 60, 10, 4, '#d9a066', 3); doner(c, -13, -15, 0.36, 1, [0, 3]); doner(c, 14, -15, 0.36, 1, [0, 3]); }
export function meat(c: C, x: number, y: number, s = 1, k = 1) { const b = BEEF[k]; c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 5; i++) oval(c, -11 + i * 5.5, (i % 2) * -5, 7, 4.5, i % 2 ? b[1] : b[0], 2, 0.5 - i * 0.2); c.restore(); }

/** Kleine Bilder für Karten und Knöpfe. */
export type IconName = `beef${number}` | `zutat${number}` | 'tray' | 'desk' | `tool${number}` | `tier${number}` | `staff${number}` | 'manager' | 'kalle' | 'coin' | 'crown' | 'star' | 'hand' | 'shop0' | 'shop1' | 'shop2' | 'shop3' | 'lock' | 'doner' | 'knife' | 'staff' | 'shop';
const cache = new Map<string, string>();
export function icon(name: IconName): string {
  const old = cache.get(name); if (old) return old;
  const cv = document.createElement('canvas'), S = 3; cv.width = cv.height = 64 * S;
  const c = cv.getContext('2d')!; c.scale(S, S); c.translate(32, 32); c.lineJoin = 'round';
  const n = +name.replace(/\D/g, '');
  if (name.startsWith('tool')) tool(c, n, n === 5 ? -4 : n === 6 ? -2 : -5 + (n > 6 ? 0 : 4), n >= 7 ? 15 : 9, n >= 5 ? 0.62 : 0.74, 0.5);
  else if (name.startsWith('beef')) kebab(c, 0, 0, 0.95, n);
  else if (name.startsWith('zutat')) topping(c, n, 0, 0, 1.9);
  else if (name === 'tray') trayIcon(c);
  else if (name === 'desk') deskIcon(c);
  else if (name === 'knife') tool(c, 4, 0, 8, 0.72, 0.5);
  else if (name.startsWith('tier') || name === 'doner') doner(c, 0, 5, 0.76, name === 'doner' ? 1 : n, [0, 3, 1]);
  else if (name === 'staff' || /^staff\d/.test(name)) person(c, 0, 37, 0.58, STAFF[name === 'staff' ? 1 : n]);
  else if (name === 'manager') person(c, 0, 50, 0.84, MANAGER);
  else if (name === 'kalle') person(c, 0, 38, 0.58, KALLE_LOOK);
  else if (name === 'coin') coin(c, 0, 0, 22);
  else if (name === 'star') star(c, 0, 1, 25, '#ffcf3a', 3);
  else if (name === 'crown') { path(c, 'M-22 16L-27-16L-12-3L0-23L12-3L27-16L22 16Z', '#ffcf3a', 3); for (const x of [-10, 0, 10]) oval(c, x, 9, 3.2, 3.2, '#e8412c', 2); }
  else if (name === 'hand') path(c, 'M-6 24Q-18 12-20 2Q-15-3-8 5V-20Q-3-27 2-20V-4Q8-8 11-2Q17-4 18 3Q20 16 12 24Z', '#ffd9b3', 3);
  else if (name === 'lock') { path(c, 'M-11-2V-12Q-11-23 0-23Q11-23 11-12V-2', undefined, 6); rr(c, -17, -4, 34, 26, 6, '#cbb8a3', 3); oval(c, 0, 7, 4, 4, INK, 0); }
  else shopIcon(c, name === 'shop' ? 1 : n);
  const url = cv.toDataURL(); cache.set(name, url); return url;
}
function shopIcon(c: C, n: number) {
  if (n === 0) { rr(c, -26, -16, 46, 32, 5, '#ff9a3a', 3); rr(c, -20, -8, 28, 14, 2, '#fff3d6', 2.5); path(c, 'M20-4H27V16H20', '#ff9a3a', 3); for (let i = 0; i < 4; i++) poly(c, [-24 + i * 9, -14, -15 + i * 9, -14, -15 + i * 9, -6, -24 + i * 9, -6], i % 2 ? '#fff' : '#e8412c', 2); oval(c, -13, 18, 7, 7, '#5a6b7a', 3); oval(c, 14, 18, 7, 7, '#5a6b7a', 3); }
  else {
    const col = ['', '#38b594', '#b8324a', '#8d2bb5'][n]; if (n === 2) rr(c, -20, -30, 40, 20, 3, '#ffcf3a', 3);
    rr(c, -26, -16, 52, 42, 3, n === 2 ? '#fff3d6' : '#ffe0b0', 3); for (let i = 0; i < 5; i++) path(c, `M${-28 + i * 11.2}-16H${-16.8 + i * 11.2}V-7Q${-22.4 + i * 11.2} 1 ${-28 + i * 11.2}-7Z`, i % 2 ? '#fff' : col, 2.5);
    rr(c, -21, 4, 22, 14, 2, '#9ce8ff', 2.5); rr(c, 6, 3, 14, 23, 2, col, 2.5);
  }
}
