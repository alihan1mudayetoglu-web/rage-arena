// RAGE ARENA — ana menü müziği (WebAudio ile sentezlenir, ses dosyası gerektirmez)
// Karanlık dövüş teması: taiko davul, düşük bas, gerilim pedi ve minör melodi döngüsü.

const BPM = 92;
const STEP = 60 / BPM / 4;          // 16'lık nota süresi
const LOOP = 64;                    // 4 bar
const LOOKAHEAD = 0.18;
const TICK = 45;

// D minör eksen: Dm - Bb - F - A (her 16 adımda bir akor)
const CHORDS = [
  { root: 38, tones: [50, 53, 57], lead: [62, 65, 69, 74] },
  { root: 34, tones: [46, 50, 53], lead: [58, 62, 65, 70] },
  { root: 41, tones: [53, 57, 60], lead: [65, 69, 72, 77] },
  { root: 33, tones: [45, 49, 52], lead: [57, 61, 64, 69] }
];

const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

export class MenuMusic {
  constructor() {
    this.ctx = null;
    this.bus = null;
    this.timer = null;
    this.step = 0;
    this.nextTime = 0;
    this.playing = false;
    this.enabled = true;
  }

  ensure() {
    if (this.ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.bus = this.ctx.createGain();
      this.bus.gain.value = 0;
      this.bus.connect(this.ctx.destination);

      // ortam yankısı
      this.delay = this.ctx.createDelay(1.2);
      this.delay.delayTime.value = 0.34;
      this.fb = this.ctx.createGain();
      this.fb.gain.value = 0.32;
      this.wet = this.ctx.createGain();
      this.wet.gain.value = 0.35;
      this.delay.connect(this.fb).connect(this.delay);
      this.delay.connect(this.wet).connect(this.bus);
      return true;
    } catch (e) {
      this.enabled = false;
      return false;
    }
  }

  start() {
    if (!this.enabled) return;
    if (!this.ensure()) return;
    if (this.ctx.state === "suspended") this.ctx.resume();
    if (this.playing) return;
    this.playing = true;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.08;
    this.bus.gain.cancelScheduledValues(this.ctx.currentTime);
    this.bus.gain.setValueAtTime(this.bus.gain.value, this.ctx.currentTime);
    this.bus.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 1.4);
    this.timer = setInterval(() => this.schedule(), TICK);
    this.schedule();
  }

  stop(fade = 0.8) {
    if (!this.ctx) return;
    this.playing = false;
    clearInterval(this.timer);
    this.timer = null;
    const t = this.ctx.currentTime;
    this.bus.gain.cancelScheduledValues(t);
    this.bus.gain.setValueAtTime(this.bus.gain.value, t);
    this.bus.gain.linearRampToValueAtTime(0, t + fade);
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) this.start();
    else this.stop(0.4);
    return this.enabled;
  }

  schedule() {
    if (!this.playing) return;
    const now = this.ctx.currentTime;
    while (this.nextTime < now + LOOKAHEAD) {
      this.playStep(this.step % LOOP, this.nextTime);
      this.step++;
      this.nextTime += STEP;
    }
  }

  playStep(s, t) {
    const chord = CHORDS[Math.floor(s / 16) % CHORDS.length];
    const bar = Math.floor(s / 16) % 4;

    // ——— taiko / kick ———
    if (s % 16 === 0 || s % 16 === 6 || s % 16 === 10 || (bar === 3 && s % 16 === 14)) {
      this.kick(t, s % 16 === 0 ? 1 : 0.75);
    }
    // ——— trampet / snare ———
    if (s % 16 === 4 || s % 16 === 12) this.snare(t, 0.5);
    if (bar === 3 && (s % 16 === 14 || s % 16 === 15)) this.snare(t, 0.32 + (s % 2) * 0.12);
    // ——— hi-hat ———
    if (s % 2 === 0) this.hat(t, s % 4 === 0 ? 0.16 : 0.09);

    // ——— bas ———
    if (s % 8 === 0 || s % 8 === 3) this.bass(t, chord.root, s % 8 === 0 ? 0.34 : 0.2);

    // ——— gerilim pedi (her bar başı) ———
    if (s % 16 === 0) this.pad(t, chord.tones, chord.root);

    // ——— melodi ———
    const leadPat = [0, -1, 2, -1, 1, -1, 3, -1, 2, -1, 0, -1, 3, 2, 1, -1];
    const li = leadPat[s % 16];
    if (li >= 0) this.lead(t, chord.lead[li], 0.13 + (s % 8 === 0 ? 0.06 : 0));
    // uzun açılış notası
    if (s === 0) this.lead(t, chord.lead[3], 0.13, 1.6);
  }

  kick(t, v = 1) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(132, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.24);
    g.gain.setValueAtTime(0.85 * v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.32);

    const n = this.ctx.createBufferSource();
    n.buffer = this.noise(0.06);
    const f = this.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 900;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.22 * v, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    n.connect(f).connect(ng).connect(this.bus);
    n.start(t);
  }

  snare(t, v = 0.5) {
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise(0.18);
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 1900;
    f.Q.value = 0.7;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.3 * v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    n.connect(f).connect(g).connect(this.bus);
    n.start(t);

    const o = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(210, t);
    o.frequency.exponentialRampToValueAtTime(120, t + 0.1);
    og.gain.setValueAtTime(0.18 * v, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    o.connect(og).connect(this.bus);
    o.start(t);
    o.stop(t + 0.12);
  }

  hat(t, v = 0.1) {
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise(0.06);
    const f = this.ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = 7200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    n.connect(f).connect(g).connect(this.bus);
    n.start(t);
  }

  bass(t, midi, v = 0.3) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    o.type = "triangle";
    o.frequency.setValueAtTime(mtof(midi), t);
    lp.type = "lowpass";
    lp.frequency.value = 480;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    o.connect(lp).connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.55);
  }

  pad(t, tones, root) {
    const dur = STEP * 16;
    tones.forEach((m, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const lp = this.ctx.createBiquadFilter();
      o.type = i % 2 ? "sawtooth" : "triangle";
      o.frequency.setValueAtTime(mtof(m), t);
      o.detune.value = (i - 1) * 7;
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(700, t);
      lp.frequency.linearRampToValueAtTime(1200, t + dur * 0.6);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.055, t + dur * 0.35);
      g.gain.linearRampToValueAtTime(0.001, t + dur);
      o.connect(lp).connect(g).connect(this.bus);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
    // alt oktav dron
    const d = this.ctx.createOscillator();
    const dg = this.ctx.createGain();
    d.type = "sine";
    d.frequency.setValueAtTime(mtof(root - 12), t);
    dg.gain.setValueAtTime(0.001, t);
    dg.gain.linearRampToValueAtTime(0.09, t + dur * 0.3);
    dg.gain.linearRampToValueAtTime(0.001, t + dur);
    d.connect(dg).connect(this.bus);
    d.start(t);
    d.stop(t + dur + 0.05);
  }

  lead(t, midi, v = 0.12, long = 0) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const dur = long || STEP * 2.4;
    o.type = "square";
    o.frequency.setValueAtTime(mtof(midi), t);
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2400, t);
    lp.frequency.exponentialRampToValueAtTime(900, t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(lp).connect(g);
    g.connect(this.bus);
    g.connect(this.delay);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noise(duration = 0.1) {
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }
}

export const menuMusic = new MenuMusic();
if (typeof window !== "undefined") window.__menuMusic = menuMusic;
