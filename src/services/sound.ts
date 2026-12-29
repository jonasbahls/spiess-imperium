/* Kurze Geräusche, direkt erzeugt (keine Dateien). */
let ctx: AudioContext | null = null, on = true, noise: AudioBuffer | null = null;
const last: Record<string, number> = {};
export const setSound = (x: boolean) => { on = x; };
/** iOS gibt Ton erst nach einer Berührung frei. */
export function unlock() {
  if (!on) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== 'running') void ctx.resume();
  } catch { /* ohne Ton weiter */ }
}
function ready(key: string, gap: number) {
  if (!on || !ctx || ctx.state !== 'running') return false;
  const t = ctx.currentTime; if (t - (last[key] ?? -9) < gap) return false; last[key] = t; return true;
}
function tone(f: number, to: number, len: number, vol: number, type: OscillatorType = 'sine', at = 0) {
  const c = ctx!, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.02);
}
function hiss(f: number, to: number, len: number, vol: number, q = 1, type: BiquadFilterType = 'bandpass') {
  const c = ctx!, t = c.currentTime;
  if (!noise) { noise = c.createBuffer(1, c.sampleRate / 2, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise;
  b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(g).connect(c.destination); s.start(t, Math.random() * 0.2); s.stop(t + len);
}
const CUT: (() => void)[] = [
  () => { hiss(900, 500, 0.06, 0.25, 2); tone(320, 180, 0.05, 0.08, 'triangle'); },
  () => hiss(1600, 900, 0.08, 0.25, 1.5),
  () => { hiss(1100, 600, 0.1, 0.28, 1); tone(150, 90, 0.07, 0.1, 'triangle'); },
  () => { hiss(2400, 1500, 0.05, 0.22, 3); hiss(1500, 2600, 0.11, 0.18, 3); },
  () => hiss(3200, 6200, 0.1, 0.24, 2),
  () => { hiss(2500, 7000, 0.14, 0.2, 2); tone(2100, 2600, 0.22, 0.05); },
  () => { tone(190, 210, 0.13, 0.09, 'sawtooth'); hiss(4000, 3000, 0.1, 0.12, 2); },
  () => { tone(75, 130, 0.17, 0.16, 'sawtooth'); hiss(900, 1800, 0.16, 0.2, 0.7); },
  () => tone(1900, 260, 0.15, 0.09, 'square'),
  () => { tone(120, 330, 0.2, 0.18, 'sawtooth'); tone(900, 200, 0.2, 0.07); },
];
export const sfx = {
  cut: (i: number) => { if (ready('cut', 0.05)) CUT[i](); },
  coin: () => { if (ready('coin', 0.08)) { tone(1320, 1320, 0.07, 0.09, 'square'); tone(1760, 1760, 0.16, 0.08, 'square', 0.06); } },
  step: (n: number) => { if (ready('step', 0.03)) { const f = 440 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, n)] / 12); tone(f, f, 0.13, 0.13, 'triangle'); tone(f * 2, f * 2, 0.08, 0.04); } },
  rage: () => { if (ready('rage', 1)) { tone(110, 880, 0.6, 0.16, 'sawtooth'); hiss(400, 6000, 0.6, 0.2, 0.8); [659, 784, 988, 1319].forEach((f, i) => tone(f, f, 0.22, 0.12, 'square', 0.45 + i * 0.07)); } },
  gold: () => { if (ready('gold', 1)) [1568, 2093, 2637].forEach((f, i) => tone(f, f, 0.3, 0.07, 'sine', i * 0.1)); },
  laugh: () => { if (ready('laugh', 0.5)) [330, 294, 330, 262].forEach((f, i) => tone(f, f * 0.8, 0.12, 0.13, 'sawtooth', i * 0.13)); },
  beep: (go: boolean) => { if (ready('beep', 0.2)) tone(go ? 1046 : 523, go ? 1046 : 523, go ? 0.4 : 0.14, 0.14, 'square'); },
  put: () => { if (ready('put', 0.04)) hiss(700, 350, 0.07, 0.3, 1.5); },
  buy: () => { if (ready('buy', 0.05)) { tone(520, 780, 0.09, 0.12, 'triangle'); tone(1040, 1040, 0.12, 0.1, 'triangle', 0.08); } },
  no: () => { if (ready('no', 0.15)) tone(200, 140, 0.12, 0.1, 'square'); },
  mile: () => { if (ready('mile', 0.4)) [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.24, 0.12, 'triangle', i * 0.09)); },
  award: () => { if (ready('award', 0.4)) [784, 988, 1175].forEach((f, i) => tone(f, f, 0.2, 0.09, 'sine', i * 0.08)); },
  kalle: () => { if (ready('kalle', 1)) [392, 370, 349, 262].forEach((f, i) => tone(f, f * 0.96, 0.17, 0.1, 'sawtooth', i * 0.13)); },
};
