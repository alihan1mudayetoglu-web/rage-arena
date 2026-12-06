// RAGE ARENA — ses efektleri (WebAudio ile sentezlenir, dosya gerektirmez)

export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.crowd = null;
    this._crowdTimer = 0;
    this._crowdFade = null;
  }

  init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.6;
      this.master.connect(this.ctx.destination);
    } catch (e) {
      this.enabled = false;
    }
  }

  resume() {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  _rand(a, b) {
    return a + Math.random() * (b - a);
  }

  noiseBuffer(duration = 0.2) {
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  // ——————————————— VURUŞ SESLERİ ———————————————
  // Her darbe katmanlardan kurulur: gövde (alçak), et (orta gürültü), şaklama (tiz),
  // ağır vuruşlarda kemik çatlağı ve sub bas. Tür ve güce göre oranlar değişir.
  hit(kind = "light") {
    if (!this.enabled || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime;
    const table = {
      light:    { body: 186, dur: 0.085, snap: 3100, meat: 0.42, sub: 0.20, crack: 0.00, push: 1.1 },
      combo:    { body: 196, dur: 0.080, snap: 3300, meat: 0.44, sub: 0.20, crack: 0.00, push: 1.15 },
      heavy:    { body: 112, dur: 0.150, snap: 1900, meat: 0.68, sub: 0.48, crack: 0.20, push: 1.25 },
      kick:     { body: 100, dur: 0.175, snap: 1500, meat: 0.74, sub: 0.58, crack: 0.30, push: 1.3 },
      uppercut: { body: 88,  dur: 0.200, snap: 1250, meat: 0.78, sub: 0.68, crack: 0.38, push: 1.35 },
      air:      { body: 140, dur: 0.110, snap: 2600, meat: 0.48, sub: 0.26, crack: 0.10, push: 1.15 },
      dive:     { body: 96,  dur: 0.190, snap: 1400, meat: 0.78, sub: 0.64, crack: 0.34, push: 1.35 },
      throw:    { body: 82,  dur: 0.240, snap: 1100, meat: 0.80, sub: 0.74, crack: 0.22, push: 1.4 }
    };
    const p = table[kind] || table.light;
    const pv = this._rand(0.93, 1.08);

    // gövde: alçak darbe
    const osc = c.createOscillator();
    const og = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(p.body * pv, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + p.dur * 0.55);
    og.gain.setValueAtTime(0.62, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + p.dur * 0.85);
    osc.connect(og).connect(this.master);
    osc.start(t);
    osc.stop(t + p.dur + 0.01);

    // et: gövdeye oturan gürültü
    const meat = c.createBufferSource();
    meat.buffer = this.noiseBuffer(p.dur * 0.8);
    const mlp = c.createBiquadFilter();
    mlp.type = "lowpass";
    mlp.frequency.setValueAtTime(2200 * p.push, t);
    mlp.frequency.exponentialRampToValueAtTime(500, t + p.dur * 0.4);
    const mbp = c.createBiquadFilter();
    mbp.type = "bandpass";
    mbp.frequency.value = 520;
    mbp.Q.value = 0.6;
    const mg = c.createGain();
    mg.gain.setValueAtTime(0.0001, t);
    mg.gain.exponentialRampToValueAtTime(p.meat, t + 0.003);
    mg.gain.exponentialRampToValueAtTime(0.001, t + p.dur * 0.5);
    meat.connect(mbp).connect(mlp).connect(mg).connect(this.master);
    meat.start(t);

    // şaklama: tokadın tiz ucu
    const snap = c.createBufferSource();
    snap.buffer = this.noiseBuffer(0.06);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = p.snap * pv;
    bp.Q.value = 0.8;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.44, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    snap.connect(bp).connect(ng).connect(this.master);
    snap.start(t);

    // sub: göğüste hissedilen bas
    if (p.sub > 0.1) {
      const sub = c.createOscillator();
      const sg = c.createGain();
      sub.type = "triangle";
      sub.frequency.setValueAtTime(68 * pv, t);
      sub.frequency.exponentialRampToValueAtTime(34, t + 0.15);
      sg.gain.setValueAtTime(0.0001, t);
      sg.gain.exponentialRampToValueAtTime(p.sub * 0.55, t + 0.008);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      sub.connect(sg).connect(this.master);
      sub.start(t);
      sub.stop(t + 0.2);
    }

    // kemik çatlağı: ağır darbelerde kısa tıklama
    if (p.crack > 0.02) {
      for (let i = 0; i < 3; i++) {
        const cr = c.createBufferSource();
        cr.buffer = this.noiseBuffer(0.03);
        const chp = c.createBiquadFilter();
        chp.type = "highpass";
        chp.frequency.value = this._rand(2600, 5200);
        const cg = c.createGain();
        const ct = t + this._rand(0, 0.035);
        cg.gain.setValueAtTime(0.0001, ct);
        cg.gain.exponentialRampToValueAtTime(p.crack * this._rand(0.4, 1), ct + 0.004);
        cg.gain.exponentialRampToValueAtTime(0.001, ct + 0.03);
        cr.connect(chp).connect(cg).connect(this.master);
        cr.start(ct);
      }
    }

    // darbeyle birlikte kalabalığın kısa tepkisi
    if (p.meat > 0.6 && Math.random() < 0.55) this.cheer(0.10 + p.meat * 0.12, 0.4);
  }

  block() {
    if (!this.enabled || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(430, t);
    osc.frequency.exponentialRampToValueAtTime(170, t + 0.08);
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.1);

    const src = c.createBufferSource();
    src.buffer = this.noiseBuffer(0.08);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1700;
    bp.Q.value = 1.4;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.14, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    src.connect(bp).connect(ng).connect(this.master);
    src.start(t);
  }

  guardBreak() {
    if (!this.enabled || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime;
    // cam kırığımsı çınlama
    [1180, 1520, 2140].forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, t + i * 0.012);
      o.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.35);
      g.gain.setValueAtTime(0.0001, t + i * 0.012);
      g.gain.exponentialRampToValueAtTime(0.13, t + 0.02 + i * 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      o.connect(g).connect(this.master);
      o.start(t + i * 0.012);
      o.stop(t + 0.45);
    });
    const src = c.createBufferSource();
    src.buffer = this.noiseBuffer(0.3);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2200;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.22, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    src.connect(hp).connect(ng).connect(this.master);
    src.start(t);
    this.cheer(0.6, 1.0);
  }

  special() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(90, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.35);
    osc.frequency.exponentialRampToValueAtTime(120, t + 0.75);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.85);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer(0.5);
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(600, t);
    lp.frequency.exponentialRampToValueAtTime(3000, t + 0.4);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.22, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    src.connect(lp).connect(ng).connect(this.master);
    src.start(t);
    this.cheer(0.35, 0.8);
  }

  ko() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.8);
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.95);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer(0.7);
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.3, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    src.connect(lp).connect(ng).connect(this.master);
    src.start(t);
    this.crowdRoar();
  }

  bell() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    [523.25, 784].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.02);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.02 + i * 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }

  swoosh() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer(0.18);
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + 0.15);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    src.connect(bp).connect(g).connect(this.master);
    src.start(t);
  }

  // ——————————————— KALABALIK ———————————————
  crowdStart(level = 1) {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    if (!this.enabled || !this.ctx) return;
    if (this.crowd) {
      this.crowd.out.gain.setTargetAtTime(0.68 * level, this.ctx.currentTime, 0.6);
      return;
    }
    const c = this.ctx;
    const t = c.currentTime;
    const out = c.createGain();
    out.gain.value = 0.0001;
    out.connect(this.master);

    const nodes = [];

    // tribün uğultusu: alçak geçiren gürültü
    const bed = c.createBufferSource();
    bed.buffer = this.noiseBuffer(6);
    bed.loop = true;
    const bedHP = c.createBiquadFilter();
    bedHP.type = "highpass";
    bedHP.frequency.value = 110;
    const bedLP = c.createBiquadFilter();
    bedLP.type = "lowpass";
    bedLP.frequency.value = 640;
    bedLP.Q.value = 0.5;
    const bedG = c.createGain();
    bedG.gain.value = 0.145;
    bed.connect(bedHP).connect(bedLP).connect(bedG).connect(out);
    bed.start(t);
    nodes.push(bed);

    // konuşan kalabalık: formant bantları + yavaş dalgalanma
    const mur = c.createBufferSource();
    mur.buffer = this.noiseBuffer(5);
    mur.loop = true;
    const f1 = c.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.value = 480;
    f1.Q.value = 1.1;
    const f2 = c.createBiquadFilter();
    f2.type = "bandpass";
    f2.frequency.value = 1350;
    f2.Q.value = 1.6;
    const murG = c.createGain();
    murG.gain.value = 0.038;
    mur.connect(f1).connect(murG);
    f1.connect(f2).connect(murG);
    murG.connect(out);
    mur.start(t);
    nodes.push(mur);

    const lfo = c.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.11;
    const lfoG = c.createGain();
    lfoG.gain.value = 0.018;
    lfo.connect(lfoG).connect(murG.gain);
    lfo.start(t);
    nodes.push(lfo);

    // uzak yankı: kalabalığın arenada dolaşması
    const air = c.createBufferSource();
    air.buffer = this.noiseBuffer(4);
    air.loop = true;
    const airBP = c.createBiquadFilter();
    airBP.type = "bandpass";
    airBP.frequency.value = 2100;
    airBP.Q.value = 0.5;
    const airG = c.createGain();
    airG.gain.value = 0.008;
    air.connect(airBP).connect(airG).connect(out);
    air.start(t);
    nodes.push(air);

    this.crowd = { out, nodes, level };
    out.gain.setTargetAtTime(0.68 * level, t, 0.9);
    this._crowdTimer = setInterval(() => this._crowdTick(), 1500);
  }

  stopCrowd(fade = 0.6) {
    if (!this.crowd || !this.ctx) return;
    const c = this.ctx;
    const crowd = this.crowd;
    this.crowd = null;
    clearInterval(this._crowdTimer);
    this._crowdTimer = 0;
    const t = c.currentTime;
    crowd.out.gain.cancelScheduledValues(t);
    crowd.out.gain.setTargetAtTime(0.0001, t, fade / 3);
    setTimeout(() => {
      crowd.nodes.forEach(n => {
        try { n.stop(); } catch (e) { /* zaten durmuş */ }
        try { n.disconnect(); } catch (e) { /* yoksay */ }
      });
      try { crowd.out.disconnect(); } catch (e) { /* yoksay */ }
    }, fade * 1000 + 250);
  }

  _crowdTick() {
    if (!this.crowd || !this.enabled) return;
    const r = Math.random();
    if (r < 0.17) this.clap(this._rand(0.04, 0.09));
    else if (r < 0.29) this.voice();
    else if (r < 0.33) this.cheer(this._rand(0.08, 0.18), this._rand(0.5, 0.9));
  }

  // tek el çırpma
  clap(gain = 0.1) {
    if (!this.enabled || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime + this._rand(0, 0.03);
    for (let i = 0; i < 2; i++) {
      const src = c.createBufferSource();
      src.buffer = this.noiseBuffer(0.09);
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = this._rand(1400, 2900);
      bp.Q.value = 1.1;
      const g = c.createGain();
      const st = t + i * this._rand(0.02, 0.06);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.exponentialRampToValueAtTime(gain * this._rand(0.6, 1), st + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, st + this._rand(0.05, 0.1));
      src.connect(bp).connect(g).connect(this.crowd ? this.crowd.out : this.master);
      src.start(st);
    }
  }

  // tek bir seyirci sesi (kısa hece)
  voice() {
    if (!this.enabled || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime + this._rand(0, 0.2);
    const dur = this._rand(0.16, 0.34);
    const src = c.createBufferSource();
    src.buffer = this.noiseBuffer(dur);
    const f1 = c.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.value = this._rand(380, 720);
    f1.Q.value = 2.2;
    const f2 = c.createBiquadFilter();
    f2.type = "bandpass";
    f2.frequency.value = this._rand(1100, 2100);
    f2.Q.value = 2.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(this._rand(0.03, 0.08), t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f1).connect(g);
    src.connect(f2).connect(g);
    g.connect(this.crowd ? this.crowd.out : this.master);
    src.start(t);
  }

  // tezahürat: yükselen dalga + el çırpmaları
  cheer(power = 0.5, len = 1.1) {
    if (!this.enabled || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime;
    const dur = Math.max(0.4, len);

    const src = c.createBufferSource();
    src.buffer = this.noiseBuffer(dur + 0.3);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(700, t);
    bp.frequency.exponentialRampToValueAtTime(1700, t + dur * 0.35);
    bp.frequency.exponentialRampToValueAtTime(900, t + dur);
    bp.Q.value = 0.6;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 300;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.055 + power * 0.13, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(hp).connect(bp).connect(g).connect(this.crowd ? this.crowd.out : this.master);
    src.start(t);

    // kalabalığın alçak uğultusu yükselir
    const low = c.createOscillator();
    const lg = c.createGain();
    low.type = "sawtooth";
    low.frequency.setValueAtTime(this._rand(80, 96), t);
    low.frequency.linearRampToValueAtTime(this._rand(100, 124), t + dur * 0.6);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 620;
    lg.gain.setValueAtTime(0.0001, t);
    lg.gain.exponentialRampToValueAtTime(0.014 + power * 0.03, t + 0.15);
    lg.gain.exponentialRampToValueAtTime(0.001, t + dur);
    low.connect(lp).connect(lg).connect(this.crowd ? this.crowd.out : this.master);
    low.start(t);
    low.stop(t + dur + 0.05);

    const claps = Math.round(2 + power * 6);
    for (let i = 0; i < claps; i++) {
      setTimeout(() => {
        if (!this.enabled || !this.ctx) return;
        this.clap(0.035 + power * this._rand(0.02, 0.055));
      }, Math.round(this._rand(0, dur * 1000 * 0.8)));
    }
  }

  // büyük an: nakavt, raunt sonu, fatality
  crowdRoar() {
    if (!this.enabled || !this.ctx) return;
    this.cheer(0.7, 1.8);
    setTimeout(() => this.cheer(0.42, 1.2), 420);
    const c = this.ctx;
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = this.noiseBuffer(1.6);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 380;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.085, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    src.connect(lp).connect(g).connect(this.crowd ? this.crowd.out : this.master);
    src.start(t);
  }

  // hayal kırıklığı / kaçan vuruş tepkisi
  ooh() {
    if (!this.enabled || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime;
    const dur = 0.5;
    const src = c.createBufferSource();
    src.buffer = this.noiseBuffer(dur + 0.1);
    const f1 = c.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.setValueAtTime(720, t);
    f1.frequency.exponentialRampToValueAtTime(420, t + dur);
    f1.Q.value = 2.4;
    const f2 = c.createBiquadFilter();
    f2.type = "bandpass";
    f2.frequency.setValueAtTime(1750, t);
    f2.frequency.exponentialRampToValueAtTime(980, t + dur);
    f2.Q.value = 2.8;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.032, t + 0.09);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f1).connect(g);
    src.connect(f2).connect(g);
    g.connect(this.crowd ? this.crowd.out : this.master);
    src.start(t);
  }
}

export const sfx = new Sfx();

if (typeof window !== "undefined") window.__sfx = sfx;
