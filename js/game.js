// RAGE ARENA — DÖVÜŞ MOTORU
// 3D sahneler, vuruş mekaniği, özel güçler, yapay zekâ, raunt sistemi ve HUD.

import { buildArena } from "./arenas.js";
import { Fighter3D } from "./fighter.js";
import { sfx } from "./sfx.js";
import { fillBoard } from "./moves.js";
import { t, charTitle, moveLabel, arenaLabel, arenaSubLabel } from "./i18n.js";

const ATTACKS = {
  light: { dur: 0.30, from: 0.07, to: 0.18, dmg: 54, reach: 2.1, kb: 0.24, stun: 0.18, gain: 8, push: 2.7, sfx: 220 },
  heavy: { dur: 0.56, from: 0.20, to: 0.34, dmg: 90, reach: 2.2, kb: 0.44, stun: 0.38, gain: 12, push: 4.2, sfx: 160 },
  kick: { dur: 0.48, from: 0.14, to: 0.30, dmg: 100, reach: 2.6, kb: 0.62, stun: 0.42, gain: 13, push: 5.2, high: true, sfx: 190 },
  special: { dur: 0.9, from: 0.3, to: 0.46, dmg: 0, reach: 0, kb: 0, stun: 0, gain: 0, push: 0 },
  sweep: { dur: 0.46, from: 0.14, to: 0.30, dmg: 62, reach: 2.2, kb: 0.32, stun: 0.30, gain: 9, push: 2.8, high: false, low: true },
  uppercut: { dur: 0.58, from: 0.14, to: 0.30, dmg: 92, reach: 2.0, kb: 0.32, stun: 0.44, gain: 12, push: 2.2, launch: 8.0, high: false },
  air: { dur: 0.50, from: 0.08, to: 0.28, dmg: 80, reach: 2.05, kb: 0.42, stun: 0.28, gain: 10, push: 3.2, high: true, overhead: true },
  dive: { dur: 0.78, from: 0.06, to: 0.55, dmg: 98, reach: 2.4, kb: 0.58, stun: 0.40, gain: 12, push: 4.6, high: true, overhead: true },
  combo: { dur: 0.72, from: 0.14, to: 0.58, dmg: 44, reach: 2.3, kb: 0.32, stun: 0.28, gain: 0, push: 2.4, multi: 3 },
  throw: { dur: 0.76, from: 0.20, to: 0.46, dmg: 92, reach: 1.7, kb: 0.55, stun: 0.65, gain: 14, push: 6.8, slam: true },
  parry: { dur: 0.28, from: 0, to: 0.28, dmg: 0, reach: 0, kb: 0, stun: 0, gain: 0, push: 0 }
};

// ——— MEKANİK AYARLARI ———
const TUNING = {
  parryWindow: 0.18,
  throwBuffer: 150,
  comboBuffer: 340,
  wallDamage: 14,
  counterMult: 1.32,
  airDashCd: 0.55
};

const DIFFICULTY = {
  kolay: { react: 0.62, aggro: 0.34, block: 0.2, special: 0.35, speed: 0.85, dmg: 0.8 },
  normal: { react: 0.4, aggro: 0.55, block: 0.38, special: 0.65, speed: 1.0, dmg: 1.0 },
  zor: { react: 0.24, aggro: 0.75, block: 0.55, special: 0.9, speed: 1.12, dmg: 1.15 }
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class FightGame {
  constructor({ THREE, container, config, onExit, onRematch }) {
    this.THREE = THREE;
    this.container = container;
    this.config = config;
    this.onExit = onExit;
    this.onRematch = onRematch;
    this.difficulty = DIFFICULTY[config.difficulty] || DIFFICULTY.normal;
    this.disposed = false;

    this.keys = {};
    this.virtual = {};
    this.time = 0;
    this.hitStop = 0;
    this.shake = 0;
    this.state = "intro";
    this.stateTime = 0;
    this.round = 1;
    this.roundTime = 60;
    this.particles = [];
    this.projectiles = [];
    this.rings = [];
    this.gibs = [];
    this.ultra = null;
    this.bloodOn = true;
    this.slowmo = 0;
    this.quality = 2;
    this.perfAcc = 0;
    this.perfFrames = 0;
    this.controlMode = config.controls || "klavye";
    this.pad = null;
    this.padPrev = {};
    this.padInput = { left: false, right: false, jump: false, block: false, crouch: false };
    this.paused = false;
    this.overlay = null;

    window.__game = this;
    this.ui = new MatchUI();
    this.ui.setNames(config.p1, config.p2);
    this.ui.setArena(arenaLabel(config.arena.id, config.arena.name), arenaSubLabel(config.arena.id, config.arena.subtitle));

    this.initScene();
    this.spawnFighters();
    this.bindInput();
    this.bindUiButtons();
    this.bindGamepad();
    sfx.resume();
    sfx.crowdStart(0.9);
    this.startRound(true);
    this.exposeTestHooks();
    this.lastTime = performance.now();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  // ————————————————————— SAHNE —————————————————————
  initScene() {
    const THREE = this.THREE;
    const arenaData = this.config.arena;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(arenaData.sky);
    this.scene.fog = new THREE.Fog(arenaData.fog[0], arenaData.fog[1], arenaData.fog[2]);

    this.camera = new THREE.PerspectiveCamera(42, this.container.clientWidth / this.container.clientHeight, 0.1, 200);
    this.camera.position.set(0, 2.95, 10.8);
    this.camera.lookAt(0, 1.5, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = arenaData.exposure || 1.15;
    this.container.appendChild(this.renderer.domElement);

    // IŞIKLAR
    const amb = new THREE.AmbientLight(arenaData.ambient[0], arenaData.ambient[1]);
    this.scene.add(amb);

    const hemi = new THREE.HemisphereLight(0xbcd6ff, 0x30160c, 0.85);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff2e0, 2.9);
    key.position.set(3.5, 11, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -12;
    key.shadow.camera.right = 12;
    key.shadow.camera.top = 12;
    key.shadow.camera.bottom = -6;
    key.shadow.camera.far = 40;
    key.shadow.bias = -0.0012;
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0x88aaff, 0.85);
    fill.position.set(-8, 5, 4);
    this.scene.add(fill);

    // bir arena çizimi patlarsa maç yine de açılsın
    try {
      this.arena = buildArena(arenaData, this.scene, THREE);
    } catch (err) {
      console.error("Arena kurulamadı:", arenaData && arenaData.id, err);
      const group = new THREE.Group();
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry((arenaData.bounds || 7) * 2 + 8, 24),
        new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.9 })
      );
      plane.rotation.x = -Math.PI / 2;
      group.add(plane);
      this.scene.add(group);
      this.arena = { group, update() {}, dispose() { this.scene && this.scene.remove(group); } };
    }

    // atmosferik spot
    const spot = new THREE.SpotLight(0xffffff, 55, 30, 0.7, 0.6, 1.2);
    spot.position.set(0, 13, 6);
    spot.target.position.set(0, 0, 0);
    this.scene.add(spot);
    this.scene.add(spot.target);
  }

  spawnFighters() {
    const THREE = this.THREE;
    this.p1 = this.createEntity(this.config.p1, -3.4, 1);
    this.p2 = this.createEntity(this.config.p2, 3.4, -1);
    this.p1.mesh = new Fighter3D(this.config.p1, this.scene, THREE, 1);
    this.p2.mesh = new Fighter3D(this.config.p2, this.scene, THREE, -1);
    this.p1.mesh.root.position.set(this.p1.x, 0, 0.15);
    this.p2.mesh.root.position.set(this.p2.x, 0, -0.15);

    this.ui.setPortraits(this.config.p1, this.config.p2);
  }

  createEntity(char, x, facing) {
    return {
      char,
      mesh: null,
      x,
      y: 0,
      vy: 0,
      vx: 0,
      facing,
      hp: char.combat.hp,
      maxHp: char.combat.hp,
      meter: 25,
      attack: null,
      blocking: false,
      crouching: false,
      hitstun: 0,
      stunT: 0,
      hurtDir: -1,
      hurtHigh: false,
      koT: 0,
      guard: 100,
      guardMax: 100,
      guardBreakT: 0,
      juggle: 0,
      airChain: 0,
      chainUsed: 0,
      down: false,
      downT: 0,
      getupT: 0,
      ko: false,
      slow: 0,
      burn: 0,
      shield: 0,
      aura: 0,
      auraPulse: 0,
      combo: 0,
      comboTimer: 0,
      dashCd: 0,
      dashTime: 0,
      invuln: 0,
      wins: 0,
      flashT: 0,
      walkTimer: 0,
      punchIn: 0
    };
  }

  bindGamepad() {
    this.onPadConnected = e => {
      if (this.disposed) return;
      this.controlMode = "playstation";
      document.body.classList.add("ps-mode");
      this.ui.setControlBadge("PLAYSTATION KOLU BAĞLANDI", e.gamepad && e.gamepad.id);
      this.ui.toast("KOL BAĞLANDI — □ yumruk · △ tekme · ○ blok · R1 özel", 3200);
      if (this.state === "fight" || this.state === "intro") this.ui.banner(t("game.pad"), "combo", 1400);
    };
    this.onPadDisconnected = () => {
      if (this.disposed) return;
      this.controlMode = this.config.controls || "klavye";
      document.body.classList.toggle("ps-mode", this.controlMode === "playstation");
      this.ui.setControlBadge(null);
      this.ui.toast("KOL AYRILDI — klavye geçerli", 2400);
    };
    window.addEventListener("gamepadconnected", this.onPadConnected);
    window.addEventListener("gamepaddisconnected", this.onPadDisconnected);
    if (navigator.getGamepads) {
      for (const p of navigator.getGamepads()) {
        if (p && p.connected) {
          this.controlMode = "playstation";
          document.body.classList.add("ps-mode");
          this.ui.setControlBadge("PLAYSTATION KOLU BAĞLI", p.id);
          // maç başlarken basılı tuşlar yeni komut sayılmasın
          (p.buttons || []).forEach((btn, i) => {
            this.padPrev[i] = !!(btn && (btn.pressed || btn.value > 0.4));
          });
        }
      }
    }
  }

  bindUiButtons() {
    const resume = document.getElementById("resumeBtn");
    const restart = document.getElementById("restartBtn");
    const pauseExit = document.getElementById("pauseExitBtn");
    const pauseBtn = document.getElementById("pauseBtn");
    if (pauseBtn) pauseBtn.onclick = () => this.togglePause();
    if (resume) resume.onclick = () => this.resume();
    if (restart) restart.onclick = () => this.restartMatch();
    if (pauseExit) pauseExit.onclick = () => { this.resume(); this.onExit && this.onExit(); };

    const pauseMoves = document.getElementById("pauseMovesBtn");
    if (pauseMoves) pauseMoves.onclick = () => this.openMoveBoard();
    const helpMoves = document.getElementById("helpMovesBtn");
    if (helpMoves) helpMoves.onclick = () => { this.openMoveBoard(); this.toggleHelp(false); };
    const boardClose = document.getElementById("moveBoardClose");
    if (boardClose) boardClose.onclick = () => this.closeMoveBoard();
    const board = document.getElementById("moveBoard");
    if (board) board.addEventListener("click", e => { if (e.target === board) this.closeMoveBoard(); });
    const helpBtn = document.getElementById("helpBtn");
    if (helpBtn) helpBtn.onclick = () => this.toggleHelp();
    const helpClose = document.getElementById("helpClose");
    if (helpClose) helpClose.onclick = () => this.toggleHelp(false);
  }

  // ————————— KONTROL PANELİ / KOMUT PANOSU —————————
  toggleHelp(force) {
    const panel = document.getElementById("helpPanel");
    if (!panel) return;
    const show = force === undefined ? panel.classList.contains("hidden") : !!force;
    panel.classList.toggle("hidden", !show);
    if (show) {
      if (!this.paused && (this.state === "fight" || this.state === "intro" || this.state === "roundEnd")) {
        this.paused = true;
        this.pausedByHelp = true;
        this.lastTime = performance.now();
      }
    } else if (this.pausedByHelp) {
      this.pausedByHelp = false;
      this.paused = false;
      this.lastTime = performance.now();
    }
  }

  openMoveBoard() {
    const el = document.getElementById("moveBoard");
    if (!el) return;
    const pausePanel = document.getElementById("pausePanel");
    const helpPanel = document.getElementById("helpPanel");
    this._boardReturn = {
      pause: !!(pausePanel && pausePanel.classList.contains("show")),
      help: !!(helpPanel && !helpPanel.classList.contains("hidden"))
    };
    const ps = document.body.classList.contains("ps-mode") || this.controlMode === "playstation";
    fillBoard(document.getElementById("moveBoardGrid"), [this.p1.char, this.p2.char], ps);
    el.classList.remove("hidden");
    this.overlay = "board";
    this.ui.hidePause();
    if (!this.paused) {
      this.paused = true;
      this.pausedByBoard = true;
    }
    this.lastTime = performance.now();
  }

  closeMoveBoard() {
    const el = document.getElementById("moveBoard");
    if (el) el.classList.add("hidden");
    this.overlay = null;
    if (this.pausedByBoard) {
      this.pausedByBoard = false;
      this.paused = false;
      this.lastTime = performance.now();
    } else if (this.paused && this._boardReturn) {
      // panodan duraklatma / kontrol ekranına geri dön
      if (this._boardReturn.pause) this.ui.showPause(this);
      else if (this._boardReturn.help) this.toggleHelp(true);
    }
    this._boardReturn = null;
  }

  bindInput() {
    this.onKeyDown = e => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if ([" ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(k === " " ? " " : e.key)) e.preventDefault();
      if (this.keys[k]) return;
      this.keys[k] = true;
      if (this.overlay) {
        if (k === "Escape" || k === "p" || k === "P") this.closeMoveBoard();
        return;
      }
      const helpOpen = document.getElementById("helpPanel") && !document.getElementById("helpPanel").classList.contains("hidden");
      if (helpOpen && (k === "Escape" || k === "p" || k === "P")) { this.toggleHelp(false); return; }
      if (k === "Escape" || k === "p" || k === "P") { this.togglePause(); return; }
      if (this.state === "fatality") { this.fatalityKey(k); return; }
      this.handlePress(k);
    };
    this.onKeyUp = e => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      this.keys[k] = false;
    };
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);

    this.onResize = () => {
      if (!this.renderer) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener("resize", this.onResize);

    // dokunmatik kontroller
    this.ui.bindTouch(k => {
      this.keys[k] = true;
      if (this.state === "fatality") { this.fatalityKey(k); return; }
      this.handlePress(k);
    }, k => { this.keys[k] = false; });
  }

  handlePress(key) {
    if (this.state !== "fight") return;
    const P1MAP = { j: "light", k: "kick", l: "special", Shift: "dash" };
    const P2MAP = { "1": "light", "2": "kick", "3": "special", "5": "dash" };

    if (P1MAP[key]) this.queueAction(this.p1, this.p2, P1MAP[key]);
    if (this.config.mode === "2p" && P2MAP[key]) this.queueAction(this.p2, this.p1, P2MAP[key]);
  }

  isBlockHeld(me) {
    if (me === this.p1) return !!(this.keys[" "] || (this.padInput && this.padInput.block));
    return !!this.keys["4"];
  }

  queueAction(me, foe, action) {
    if (action !== "light" && action !== "kick") {
      this.doAction(me, foe, action);
      return;
    }
    const now = performance.now();
    const buf = (this.pressBuffer || []).filter(p => now - p.t < TUNING.comboBuffer && p.me === me);
    buf.push({ action, t: now, me });
    this.pressBuffer = buf;

    // yakın tutuş: blok basılıyken yumruk
    if (action === "light" && this.state === "fight" && !me.ko && !me.attack) {
      const dist = Math.abs(foe.x - me.x);
      if (this.isBlockHeld(me) && dist < 1.65 && this.grounded(me) && this.grounded(foe) && me.throwCd <= 0) {
        this.pressBuffer = [];
        this.startThrow(me, foe);
        return;
      }
    }

    // karaktere özel çift tuş kombosu
    const cb = me.char.combo;
    if (cb && this.state === "fight" && !me.ko && me.meter >= (cb.cost || 20)) {
      const need = cb.keys.length;
      if (buf.length >= need) {
        const tail = buf.slice(-need).map(p => p.action);
        const match = tail.every((a, i) => a === cb.keys[i]);
        const canCancel = !me.attack || me.attack.time > me.attack.def.from * 0.9;
        if (match && canCancel) {
          this.pressBuffer = [];
          this.startCombo(me, foe);
          return;
        }
      }
    }
    this.doAction(me, foe, action);
  }

  startThrow(me, foe) {
    me.throwCd = 0.6;
    me.meter = Math.min(100, me.meter + 4);
    me.attack = { type: "throw", time: 0, hit: false, def: ATTACKS.throw };
    me.blocking = false;
    me.invuln = Math.max(me.invuln, 0.14);
    sfx.swoosh();
    this.ui.banner(`${me.char.name} TUTUŞ`, "combo", 800);
    this.spawnDust(me.x, me.char.palette.secondary, 8);
  }

  startCombo(me, foe) {
    const cb = me.char.combo || { name: "KOMBO", keys: ["light", "kick"], effect: "none", hits: 3, damage: 42, cost: 20 };
    const hits = Math.max(2, cb.hits || 3);
    me.meter = Math.max(0, me.meter - (cb.cost || 20));
    const def = {
      ...ATTACKS.combo,
      dmg: cb.damage || 42,
      multi: hits,
      dur: 0.3 + hits * 0.15,
      from: 0.16,
      to: 0.16 + hits * 0.125,
      effect: cb.effect || "none",
      name: cb.name,
      unblockable: cb.effect === "breaker"
    };
    me.attack = { type: "combo", time: 0, hit: false, hits: 0, def };
    me.blocking = false;
    me.invuln = cb.effect === "armor" ? 0.62 : 0.18;
    me.startupGuard = 0;
    this.ui.banner(`${cb.name}`, "combo", 1100);
    this.ui.toast(`${me.char.name} · ${cb.name}`, 1600);
    this.spawnRing(me.x, 0.2, me.char.palette.accent, 1.6);
    this.shake = Math.max(this.shake, 0.2);
    sfx.special();
  }

  // Saldırı iptal penceresi: isabet almış hafif/orta vuruşlar birbirine bağlanır
  canCancelInto(me, action) {
    const a = me.attack;
    if (!a) return true;
    if (a.type === "combo" || a.type === "throw" || a.type === "special") return false;
    if (!a.hit) return false;
    if (a.time < a.def.to * 0.8) return false;
    if ((me.chainUsed || 0) >= 3) return false;
    if (action === "special") return false;
    // hafif → hafif / ağır / tekme, ağır → tekme ile bitirici
    if (a.type === "light") return action === "light" || action === "kick" || action === "heavy";
    if (a.type === "heavy" || a.type === "kick") return action === "light" || action === "kick";
    return false;
  }

  doAction(me, foe, action) {
    if (me.ko || me.hitstun > 0 || me.down || me.getupT > 0) return;
    if (this.state !== "fight") return;
    if (me.attack) {
      if (!this.canCancelInto(me, action)) {
        // girdi tamponu: iptal penceresi açılınca otomatik zincirleme
        if (action === "light" || action === "kick" || action === "heavy") {
          me.buffered = { action, t: performance.now() };
        }
        return;
      }
      me.chainUsed = (me.chainUsed || 0) + 1;
      me.attack = null;
      me.chainFlash = 0.18;
    } else {
      me.chainUsed = 0;
    }

    if (action === "jump") {
      if (this.grounded(me) && !me.crouching) {
        me.vy = me.char.combat.jump * 0.92;
        this.spawnDust(me.x, me.char.palette.secondary, 8);
      }
      return;
    }

    if (action === "dash") {
      if (!this.grounded(me)) {
        if (me.airDashUsed || me.dashCd > 0) return;
        const dirA = me === this.p1
          ? (this.keys["a"] || (this.padInput && this.padInput.left) ? -1 : (this.keys["d"] || (this.padInput && this.padInput.right) ? 1 : me.facing))
          : me.facing;
        me.airDashUsed = true;
        me.dashTime = 0.16;
        me.dashCd = TUNING.airDashCd;
        me.vx = dirA * 13;
        me.vy = Math.max(me.vy, 1.2);
        this.spawnRing(me.x, me.y + 0.8, me.char.palette.accent, 1.2);
        sfx.swoosh();
        return;
      }
      if (me.dashCd > 0) return;
      const padL = me === this.p1 && this.padInput && this.padInput.left;
      const padR = me === this.p1 && this.padInput && this.padInput.right;
      const dir = me === this.p1
        ? (this.keys["a"] || padL ? -1 : (this.keys["d"] || padR ? 1 : me.facing))
        : me.facing;
      me.dashTime = 0.16;
      me.dashCd = 0.75;
      me.vx = dir * 12;
      this.spawnDust(me.x, me.char.palette.accent, 10);
      sfx.swoosh();
      return;
    }

    if (action === "special") {
      if (me.meter < 100 || !this.grounded(me)) return;
      this.beginUltra(me, foe);
      return;
    }

    let type = action;
    if (action === "light") {
      if (!this.grounded(me)) type = "air";
      else if (me.crouching) type = "sweep";
    } else if (action === "kick") {
      if (!this.grounded(me)) type = "dive";
      else if (me.crouching) type = "uppercut";
    }
    const def = ATTACKS[type];
    me.attack = { type, time: 0, hit: false, def };
    me.blocking = false;
  }

  // ————————————————————— RAUNT —————————————————————
  startRound(first = false) {
    this.state = "intro";
    this.stateTime = 0;
    this.roundTime = this.overtime ? 30 : 60;
    this.hitStop = 0;
    this.projectiles.forEach(p => this.scene.remove(p.mesh));
    this.projectiles = [];
    this.particles.forEach(p => this.scene.remove(p.mesh));
    this.particles = [];

    [this.p1, this.p2].forEach((e, i) => {
      e.x = i === 0 ? -3.4 : 3.4;
      e.y = 0;
      e.vx = 0;
      e.vy = 0;
      e.hp = this.overtime ? Math.round(e.maxHp * 0.45) : e.maxHp;
      e.meter = first ? 25 : Math.max(25, e.meter * 0.5);
      e.attack = null;
      e.hitstun = 0;
      e.down = false;
      e.downT = 0;
      e.getupT = 0;
      e.guard = e.guardMax || 100;
      e.guardBreakT = 0;
      e.juggle = 0;
      e.chainUsed = 0;
      e.ko = false;
      e.blocking = false;
      e.burn = 0;
      e.slow = 0;
      e.shield = 0;
      e.combo = 0;
      e.invuln = 0.6;
      e.mesh.root.rotation.set(0, 0, 0);
      e.mesh.rig.rotation.set(0, 0, 0);
      e.mesh.root.position.set(e.x, 0, i === 0 ? 0.15 : -0.15);
    });

    this.ui.setRound(this.round, this.p1.wins, this.p2.wins);
    this.ui.setTimer(this.roundTime);
    this.ui.updateHP(this.p1, this.p2, true);
    this.ui.setMeter(this.p1, this.p2, true);
    this.ui.banner(this.overtime ? "UZATMA" : `ROUND ${this.round}`, this.overtime ? "ko win" : "round", this.overtime ? 1500 : 1100);
    sfx.bell();
    sfx.cheer(0.34, 1.0);
    this.ui.hideResult();

    clearTimeout(this._fightTimer);
    this._fightTimer = setTimeout(() => {
      if (this.disposed) return;
      this.ui.banner("DÖVÜŞ!", "fight", 700);
      this.state = "fight";
      this.stateTime = 0;
    }, 1250);
  }

  endRound(winner) {
    if (this.state !== "fight") return;
    this.state = "roundEnd";
    this.stateTime = 0;
    this.slowmo = 1.4;

    if (winner === "draw" && !this.overtime) {
      this.ui.banner(t("banner.overtime"), "ko", 1700);
      clearTimeout(this._roundTimer);
      this._roundTimer = setTimeout(() => {
        if (this.disposed) return;
        this.overtime = true;
        this.round++;
        this.startRound(false);
      }, 2400);
      return;
    }

    if (winner === "draw" && this.overtime) {
      const a = this.p1.hp / this.p1.maxHp;
      const b = this.p2.hp / this.p2.maxHp;
      winner = a === b ? "p1" : a > b ? "p1" : "p2";
      this.ui.banner(t("banner.judge"), "ko", 1500);
    }

    const w = winner === "p1" ? this.p1 : this.p2;
    w.wins++;
    w.mesh.root.position.y = 0;
    this.ui.banner(`${w.char.name} ${t("banner.win")}`, "ko win", 1500);
    this.ui.setRound(this.round, this.p1.wins, this.p2.wins);
    this.shake = 0.5;

    clearTimeout(this._roundTimer);
    this._roundTimer = setTimeout(() => {
      if (this.disposed) return;
      if (this.overtime || this.p1.wins >= 2 || this.p2.wins >= 2) {
        if (this.overtime) w.wins = 2;
        this.finishMatch();
      } else {
        this.round++;
        this.startRound(false);
      }
    }, 2200);
  }

  finishMatch() {
    this.state = "matchEnd";
    const p1Win = this.p1.wins > this.p2.wins;
    const winner = p1Win ? this.p1 : this.p2;
    const loser = p1Win ? this.p2 : this.p1;
    const label = this.config.mode === "2p"
      ? `${winner.char.name} ${t("banner.win")}`
      : (p1Win ? t("result.win") : t("result.lose"));

    this.resultPayload = { winner, loser, p1Win, label };

    if (loser.ko && winner.char.fatality) {
      this.beginFatality(winner, loser);
    } else {
      this.ui.showResult(winner.char, p1Win, this.onRematch, this.onExit, label);
    }
  }

  // ————————————————————— FATALITY —————————————————————
  beginFatality(winner, loser) {
    const f = winner.char.fatality;
    this.state = "fatality";
    this.stateTime = 0;
    this.fatality = { winner, loser, keys: f.keys.slice(), pressed: [], time: 5.0, deadline: performance.now() + 5000, done: false };
    this.paused = false;
    this.ui.showFatality(winner.char, loser.char, f);
    this.ui.banner(t("banner.fatReady"), "ko win", 1400);
  }

  fatalityKey(k) {
    const f = this.fatality;
    if (!f || f.done || this.state !== "fatality") return;
    const key = String(k).toUpperCase();
    if (!f.keys.includes(key)) return;
    const need = f.keys[f.pressed.length];
    if (key !== need) return;
    f.pressed.push(key);
    this.ui.fatalityProgress(f.pressed.length, f.keys.length);
    sfx.hit("light");
    if (f.pressed.length >= f.keys.length) this.executeFatality();
  }

  executeFatality() {
    const f = this.fatality;
    if (!f || f.done) return;
    f.done = true;
    this.state = "fatalityFx";
    sfx.crowdRoar();
    this.stateTime = 0;
    this.slowmo = 3.4;
    this.shake = 1.1;
    this.hitStop = 0.22;
    this.ui.hideFatality();
    this.ui.banner("FATALITY!", "fatality", 3200);
    this.ui.superFlash(f.winner === this.p1 ? 1 : 2, f.winner.char);
    sfx.special();
    sfx.ko();

    const color = f.winner.char.palette.accent;
    const x = f.loser.x;
    const loser = f.loser;
    const winner = f.winner;

    // kaybeden yere serilir — karakter ekranda kalır, yok olmaz
    loser.down = true;
    loser.downT = 10;
    loser.ko = true;
    loser.koT = 10;
    loser.hitstun = 0;
    loser.attack = null;
    loser.blocking = false;
    loser.y = 0;
    loser.vy = 0;

    winner.attack = null;
    winner.blocking = false;
    winner.invuln = 8;

    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        if (this.disposed) return;
        this.spawnRing(x, 0.15 + i * 0.22, color, 3.6 - i * 0.28);
        this.spawnHit(x, 0.9 + Math.random() * 1.0, color, 28);
        this.spawnDust(x, color, 12);
        this.shake = Math.max(this.shake, 0.35);
      }, i * 140);
    }
    for (let i = 0; i < 55; i++) {
      setTimeout(() => {
        if (this.disposed) return;
        this.spawnParticle(
          x + (Math.random() - 0.5) * 1.8,
          0.3 + Math.random() * 2.0,
          (Math.random() - 0.5) * 1.4,
          Math.random() < 0.45 ? color : (Math.random() < 0.5 ? 0xffffff : 0xff2200),
          0.06 + Math.random() * 0.08, 0.5 + Math.random() * 0.4
        );
      }, i * 28);
    }

    // karaktere / elemente göre farklı fatality stili
    const el = (winner.char.element || "").toUpperCase();
    const style = this.fatalityStyle(el, winner.char);
    this.spawnBlood(x, 1.4, 28, winner.facing, 1.6);
    this.applyFatalityStyle(style, loser, winner, x, color);
    this.rumble(1, 780);
    this.camPunch = 1.4;

    clearTimeout(this._koTimer);
    this._koTimer = setTimeout(() => {
      if (this.disposed) return;
      this.state = "matchEnd";
      const p = this.resultPayload;
      this.ui.showResult(p.winner.char, p.p1Win, this.onRematch, this.onExit, "FATALITY");
    }, 5200);
  }

  fatalityStyle(el, char) {
    // element → görsel stil
    if (el.includes("ATEŞ") || el.includes("LAV")) return "burn";
    if (el.includes("BUZ")) return "freeze";
    if (el.includes("TOPRAK") || el.includes("METAL")) return "crush";
    if (el.includes("ŞİMŞEK") || el.includes("PLAZMA")) return "shock";
    if (el.includes("GÖLGE") || el.includes("KARANLIK")) return "shadow";
    if (el.includes("YILDIZ") || el.includes("ZAMAN")) return "dissolve";
    if (el.includes("RÜZGÂR") || el.includes("RUZGAR")) return "wind";
    if (el.includes("KUM") || el.includes("ASİT") || el.includes("ASIT")) return "melt";
    if (el.includes("KRİSTAL") || el.includes("KRISTAL")) return "shatter";
    // isim bazlı yedek
    const id = (char.id || "").toLowerCase();
    if (["rex", "gor"].includes(id)) return "burn";
    if (id === "kai") return "freeze";
    if (["brutus", "titan"].includes(id)) return "crush";
    if (["volt", "orion"].includes(id)) return "shock";
    if (["akuma", "nyx", "kira"].includes(id)) return "shadow";
    if (["nova", "zero"].includes(id)) return "dissolve";
    if (id === "sena") return "wind";
    if (["azra", "raze"].includes(id)) return "melt";
    if (id === "onyx") return "shatter";
    return "arm"; // varsayılan: kol kopması
  }

  applyFatalityStyle(style, loser, winner, x, color) {
    const mesh = loser.mesh;
    const dir = winner.facing;
    const bloodBurst = (n = 8, delay = 50) => {
      for (let i = 0; i < n; i++) {
        setTimeout(() => {
          if (this.disposed) return;
          this.spawnBlood(x + (Math.random() - 0.5) * 0.8, 0.8 + Math.random() * 0.9, 12, dir, 1.25);
        }, delay + i * 100);
      }
    };

    if (style === "arm") {
      const arm = mesh.arms && mesh.arms.R ? mesh.arms.R.shoulder : null;
      if (arm) {
        this.spawnGib(arm, dir, 1.35);
        this.ui.banner(t("banner.arm"), "fatality", 2400);
      }
      bloodBurst(8);
      return;
    }

    if (style === "burn") {
      // alev: kol + yoğun kıvılcım / duman
      const arm = mesh.arms && mesh.arms.R ? mesh.arms.R.shoulder : null;
      if (arm) this.spawnGib(arm, dir, 1.2);
      this.ui.banner("KÜL!", "fatality", 2400);
      for (let i = 0; i < 40; i++) {
        setTimeout(() => {
          if (this.disposed) return;
          this.spawnParticle(
            x + (Math.random() - 0.5) * 1.2,
            0.4 + Math.random() * 1.8,
            (Math.random() - 0.5) * 0.8,
            Math.random() < 0.5 ? 0xff5500 : 0xffcc22,
            0.05 + Math.random() * 0.08, 0.6 + Math.random() * 0.5
          );
        }, i * 30);
      }
      bloodBurst(6, 80);
      return;
    }

    if (style === "freeze") {
      this.ui.banner("BUZ MEZARI!", "fatality", 2400);
      // buz kırılması — parçacıklar, kol yok
      for (let i = 0; i < 50; i++) {
        setTimeout(() => {
          if (this.disposed) return;
          this.spawnParticle(
            x + (Math.random() - 0.5) * 1.5,
            0.3 + Math.random() * 2.0,
            (Math.random() - 0.5) * 1.0,
            Math.random() < 0.6 ? 0xaaddff : 0xffffff,
            0.04 + Math.random() * 0.07, 0.7 + Math.random() * 0.4
          );
        }, i * 25);
      }
      // vücut hafif beyaz flaş
      if (mesh.root) {
        const mats = [];
        mesh.root.traverse(o => { if (o.material) mats.push(o.material); });
        mats.forEach(m => {
          if (m.emissive) {
            const old = m.emissive.getHex();
            m.emissive.setHex(0x88ccff);
            setTimeout(() => { try { m.emissive.setHex(old); } catch (_) {} }, 1800);
          }
        });
      }
      return;
    }

    if (style === "crush") {
      this.ui.banner("EZİLDİ!", "fatality", 2400);
      // her iki kol da kopabilir + ağır sarsıntı
      const armR = mesh.arms && mesh.arms.R ? mesh.arms.R.shoulder : null;
      const armL = mesh.arms && mesh.arms.L ? mesh.arms.L.shoulder : null;
      if (armR) this.spawnGib(armR, dir, 1.1);
      setTimeout(() => {
        if (this.disposed) return;
        if (armL) this.spawnGib(armL, -dir, 0.95);
      }, 280);
      this.shake = Math.max(this.shake, 1.4);
      bloodBurst(10, 40);
      return;
    }

    if (style === "shock") {
      this.ui.banner("ŞİMŞEK!", "fatality", 2400);
      for (let i = 0; i < 45; i++) {
        setTimeout(() => {
          if (this.disposed) return;
          this.spawnParticle(
            x + (Math.random() - 0.5) * 1.6,
            0.2 + Math.random() * 2.2,
            (Math.random() - 0.5) * 1.2,
            Math.random() < 0.5 ? 0x66eeff : 0xffffff,
            0.03 + Math.random() * 0.06, 0.35 + Math.random() * 0.3
          );
        }, i * 22);
      }
      // kısa strobe
      for (let i = 0; i < 6; i++) {
        setTimeout(() => { if (!this.disposed) this.shake = Math.max(this.shake, 0.5); }, i * 120);
      }
      bloodBurst(4, 100);
      return;
    }

    if (style === "shadow") {
      this.ui.banner("YUTULDU!", "fatality", 2400);
      for (let i = 0; i < 35; i++) {
        setTimeout(() => {
          if (this.disposed) return;
          this.spawnParticle(
            x + (Math.random() - 0.5) * 1.3,
            0.2 + Math.random() * 1.8,
            (Math.random() - 0.5) * 0.9,
            Math.random() < 0.7 ? 0x220033 : 0x6600aa,
            0.06 + Math.random() * 0.1, 0.8 + Math.random() * 0.5
          );
        }, i * 35);
      }
      // gövde kararır
      if (mesh.root) {
        mesh.root.traverse(o => {
          if (o.material && o.material.color) {
            const c = o.material.color;
            const old = c.getHex();
            c.multiplyScalar(0.25);
            setTimeout(() => { try { c.setHex(old); } catch (_) {} }, 2000);
          }
        });
      }
      return;
    }

    if (style === "dissolve") {
      this.ui.banner("TOZ!", "fatality", 2400);
      for (let i = 0; i < 60; i++) {
        setTimeout(() => {
          if (this.disposed) return;
          this.spawnParticle(
            x + (Math.random() - 0.5) * 1.4,
            0.15 + Math.random() * 2.0,
            (Math.random() - 0.5) * 1.0,
            Math.random() < 0.5 ? color : 0xffffff,
            0.03 + Math.random() * 0.05, 0.9 + Math.random() * 0.6
          );
        }, i * 28);
      }
      return;
    }

    if (style === "wind") {
      this.ui.banner("SÜPÜRÜLDÜ!", "fatality", 2400);
      const arm = mesh.arms && mesh.arms.R ? mesh.arms.R.shoulder : null;
      if (arm) this.spawnGib(arm, dir, 1.6);
      for (let i = 0; i < 30; i++) {
        setTimeout(() => {
          if (this.disposed) return;
          this.spawnParticle(
            x + (Math.random() - 0.5) * 2.2,
            0.3 + Math.random() * 1.6,
            (Math.random() - 0.5) * 1.4,
            0xccffee,
            0.04 + Math.random() * 0.06, 0.5 + Math.random() * 0.4
          );
        }, i * 30);
      }
      bloodBurst(5, 60);
      return;
    }

    if (style === "melt") {
      this.ui.banner("ERİDİ!", "fatality", 2400);
      for (let i = 0; i < 40; i++) {
        setTimeout(() => {
          if (this.disposed) return;
          this.spawnParticle(
            x + (Math.random() - 0.5) * 1.0,
            0.1 + Math.random() * 1.5,
            (Math.random() - 0.5) * 0.7,
            Math.random() < 0.5 ? 0x88ff44 : 0x44aa22,
            0.05 + Math.random() * 0.08, 0.7 + Math.random() * 0.5
          );
        }, i * 32);
      }
      bloodBurst(6, 70);
      return;
    }

    if (style === "shatter") {
      this.ui.banner("KIRILDI!", "fatality", 2400);
      for (let i = 0; i < 55; i++) {
        setTimeout(() => {
          if (this.disposed) return;
          this.spawnParticle(
            x + (Math.random() - 0.5) * 1.6,
            0.2 + Math.random() * 2.0,
            (Math.random() - 0.5) * 1.2,
            Math.random() < 0.5 ? 0xcc88ff : 0xffffff,
            0.03 + Math.random() * 0.06, 0.6 + Math.random() * 0.4
          );
        }, i * 24);
      }
      const arm = mesh.arms && mesh.arms.R ? mesh.arms.R.shoulder : null;
      if (arm) this.spawnGib(arm, dir, 1.1);
      bloodBurst(5, 90);
      return;
    }

    // fallback
    const arm = mesh.arms && mesh.arms.R ? mesh.arms.R.shoulder : null;
    if (arm) this.spawnGib(arm, dir, 1.3);
    bloodBurst(8);
  }

  cancelFatality() {
    if (!this.fatality || this.fatality.done) return;
    this.state = "matchEnd";
    this.fatality = null;
    this.ui.hideFatality();
    const p = this.resultPayload;
    if (p) this.ui.showResult(p.winner.char, p.p1Win, this.onRematch, this.onExit, p.label);
  }

  // ————————————————————— DÖNGÜ —————————————————————
  // ————————————————————— KOL KUMANDASI (PLAYSTATION) —————————————————————
  pollGamepad() {
    const none = { left: false, right: false, jump: false, block: false, crouch: false };
    if (!navigator.getGamepads) { this.padInput = none; return; }
    const pads = navigator.getGamepads() || [];
    let pad = null;
    for (const p of pads) { if (p && p.connected) { pad = p; break; } }
    this.pad = pad;
    if (!pad) { this.padInput = none; return; }
    // kol takılıysa klavye modu seçili olsa bile kol çalışır
    if (this.controlMode !== "playstation") {
      this.controlMode = "playstation";
      this.ui.setControlBadge("PLAYSTATION KOLU BAĞLI", pad.id);
    }

    const b = pad.buttons;
    const pressed = i => !!(b[i] && (b[i].pressed || b[i].value > 0.4));
    const ax = pad.axes[0] || 0;
    const ay = pad.axes[1] || 0;

    this.padInput = {
      left: ax < -0.35 || pressed(14),
      right: ax > 0.35 || pressed(15),
      jump: pressed(12),
      block: pressed(1),
      crouch: ay > 0.55 || pressed(13)
    };

    const edge = i => pressed(i) && !this.padPrev[i];

    // panel içinde odak gezdirme (duraklat / sonuç)
    const navPanel = panel => {
      if (!panel) return;
      const btns = Array.from(panel.querySelectorAll("button")).filter(b => b.offsetParent !== null);
      if (!btns.length) return;
      const key = "_padFocus_" + panel.id;
      let i = this[key] | 0;
      if (edge(13)) i = (i + 1) % btns.length;
      if (edge(12)) i = (i - 1 + btns.length) % btns.length;
      this[key] = i;
      btns.forEach((b, j) => b.classList.toggle("pad-focus", j === i));
      if (edge(0)) { this.rumble(0.4, 70); btns[i].click(); }
    };

    const helpOpen = () => {
      const el = document.getElementById("helpPanel");
      return el && !el.classList.contains("hidden");
    };

    if (this.overlay) {
      if (edge(9) || edge(1) || edge(0)) this.closeMoveBoard();
      for (let i = 0; i < b.length; i++) this.padPrev[i] = pressed(i);
      return;
    }

    if (helpOpen()) {
      if (edge(9) || edge(1) || edge(0)) this.toggleHelp(false);
      else if (edge(3) || edge(2)) this.openMoveBoard();
      for (let i = 0; i < b.length; i++) this.padPrev[i] = pressed(i);
      return;
    }

    if (this.state === "fatality") {
      const map = { 2: "J", 3: "K", 1: "L" };
      Object.keys(map).forEach(i => { if (edge(Number(i))) this.fatalityKey(map[i]); });
      for (let i = 0; i < b.length; i++) this.padPrev[i] = pressed(i);
      return;
    }

    if (this.state === "matchEnd") {
      navPanel(document.getElementById("resultPanel"));
      if (edge(9)) this.onRematch && this.onRematch();
      else if (edge(1)) this.onExit && this.onExit();
      for (let i = 0; i < b.length; i++) this.padPrev[i] = pressed(i);
      return;
    }

    // DURAKLATILMIŞ: kolla devam et / komut panosunu aç
    if (this.paused) {
      navPanel(document.getElementById("pausePanel"));
      if (edge(1) || edge(9)) this.resume();
      for (let i = 0; i < b.length; i++) this.padPrev[i] = pressed(i);
      return;
    }

    if (edge(0)) this.doAction(this.p1, this.p2, "jump");
    if (edge(2)) this.queueAction(this.p1, this.p2, "light");
    if (edge(3)) this.queueAction(this.p1, this.p2, "kick");
    if (edge(5) || edge(4)) this.doAction(this.p1, this.p2, "special");
    if (edge(7) || edge(6)) this.doAction(this.p1, this.p2, "dash");
    if (edge(8) || edge(9)) this.togglePause();

    for (let i = 0; i < b.length; i++) this.padPrev[i] = pressed(i);
  }

  // ————————————————————— DURAKLATMA —————————————————————
  togglePause() {
    if (this.state === "matchEnd" || this.state === "ultra" || this.state === "fatalityFx" || this.disposed) return;
    this.paused = !this.paused;
    if (this.paused) {
      this.keys = {};
      this.ui.showPause(this);
    } else {
      this.ui.hidePause();
      this.lastTime = performance.now();
    }
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.ui.hidePause();
    this.lastTime = performance.now();
  }

  restartMatch() {
    this.paused = false;
    this.overtime = false;
    this.fatality = null;
    this.ui.hideFatality();
    this.ui.hidePause();
    this.ui.hideResult();
    this.p1.wins = 0;
    this.p2.wins = 0;
    this.round = 1;
    this.clearTimers();
    this.startRound(true);
  }

  clearTimers() {
    clearTimeout(this._roundTimer);
    clearTimeout(this._koTimer);
  }

  // ————————————————————— TEST KANCALARI —————————————————————
  snapshot() {
    const f = p => ({
      id: p.char.id, name: p.char.name, hp: Math.round(p.hp), maxHp: p.maxHp,
      meter: Math.round(p.meter), x: +p.x.toFixed(2), y: +p.y.toFixed(2),
      facing: p.facing, state: p.state, ko: !!p.ko, blocking: !!p.blocking,
      attack: p.attack ? p.attack.key : null, combo: p.combo | 0, wins: p.wins | 0
    });
    return {
      state: this.state, round: this.round, roundTime: +this.roundTime.toFixed(1),
      p1: f(this.p1), p2: f(this.p2)
    };
  }

  exposeTestHooks() {
    window.render_game_to_text = () => JSON.stringify(this.snapshot());
    window.advanceTime = ms => {
      const steps = Math.max(1, Math.round(ms / 16.6667));
      const dt = ms / 1000 / steps;
      for (let i = 0; i < steps; i++) {
        this.time += dt;
        if (this.hitStop > 0) this.hitStop -= dt;
        else this.update(dt);
        this.updateParticles(dt);
        this.updateCamera(dt);
      }
      this.renderer.render(this.scene, this.camera);
      return window.render_game_to_text();
    };
  }

  loop(now) {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    let dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (this.paused) {
      this.pollGamepad();
      this.arena.update(this.time, dt);
      this.updateParticles(dt);
      this.updateCamera(dt);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.slowmo > 0) {
      this.slowmo = Math.max(0, this.slowmo - dt);
      dt *= 0.35;
    }
    this.time += dt;

    if (this.hitStop > 0) {
      this.hitStop -= dt;
    } else {
      this.update(dt);
    }

    this.arena.update(this.time, dt);
    this.updateParticles(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);

    // ——— otomatik performans ayarı ———
    this.perfAcc += Math.min((now - (this._prevNow || now)) / 1000, 0.2);
    this._prevNow = now;
    this.perfFrames++;
    if (this.perfFrames >= 40) {
      const avg = this.perfAcc / this.perfFrames;
      this.perfAcc = 0;
      this.perfFrames = 0;
      this.adaptQuality(avg);
    }
  }

  adaptQuality(avg) {
    const now = performance.now();
    if (now - (this._lastAdapt || 0) < 1500) return;
    if (avg > 0.033 && this.quality > 0) {
      this.quality--;
      this.applyQuality();
      this._lastAdapt = now;
    } else if (avg < 0.017 && this.quality < 2) {
      this.quality++;
      this.applyQuality();
      this._lastAdapt = now;
    }
  }

  applyQuality() {
    const r = this.renderer;
    if (this.quality >= 2) {
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
      r.shadowMap.enabled = true;
      r.shadowMap.type = this.THREE.PCFSoftShadowMap;
    } else if (this.quality === 1) {
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
      r.shadowMap.enabled = true;
      r.shadowMap.type = this.THREE.PCFShadowMap;
    } else {
      r.setPixelRatio(0.8);
      r.shadowMap.enabled = false;
    }
    r.setSize(this.container.clientWidth, this.container.clientHeight);
    this.scene.traverse(o => {
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach(m => { m.needsUpdate = true; });
      }
    });
  }

  update(dt) {
    this.pollGamepad();
    this.stateTime += dt;

    if (this.state === "fatality") {
      if (this.fatality) {
        this.fatality.time = Math.max(0, (this.fatality.deadline - performance.now()) / 1000);
        if (this.fatality.time <= 0) this.cancelFatality();
      }
      return;
    }
    if (this.state === "fatalityFx") {
      this.updateParticles(dt);
      // karakterler ve kol yere düşmeye devam eder
      [this.p1, this.p2].forEach(e => {
        if (!e || !e.mesh) return;
        e.mesh.root.position.set(e.x, e.y, e === this.p1 ? 0.15 : -0.15);
        e.mesh.root.rotation.y = e === this.p1 ? 1.3 : -1.3;
        e.mesh.update(dt, {
          attack: null,
          blocking: false,
          crouching: false,
          grounded: true,
          moving: false,
          hurt: 0,
          stun: 0,
          ko: !!e.ko,
          down: !!e.down,
          aura: 0
        }, this.time);
      });
      this.updateCamera(dt);
      if (this.arena) this.arena.update(this.time, dt);
      return;
    }
    if (this.state === "ultra") {
      this.updateUltra(dt);
      return;
    }

    if (this.state === "fight") {
      this.roundTime -= dt;
      if (this.roundTime <= 0) {
        this.roundTime = 0;
        const a = this.p1.hp / this.p1.maxHp;
        const b = this.p2.hp / this.p2.maxHp;
        this.endRound(a === b ? "draw" : a > b ? "p1" : "p2");
      }
      this.ui.setTimer(Math.ceil(this.roundTime));
    }

    this.updateEntity(this.p1, this.p2, dt, this.getInputP1());
    this.updateEntity(this.p2, this.p1, dt, this.getInputP2(dt));

    this.updateProjectiles(dt);
    this.ui.updateHP(this.p1, this.p2);
    this.ui.setMeter(this.p1, this.p2);
    this.ui.updateCombo(this.p1, this.p2, dt);

    // yüz yüze bak (3/4 kamera açısı)
    [this.p1, this.p2].forEach(e => {
      e.facing = e === this.p1 ? 1 : -1;
      if (!e.ko) e.mesh.root.rotation.y = e === this.p1 ? 1.3 : -1.3;
      e.mesh.rotationY = e === this.p1 ? 1.3 : -1.3;
    });

    this.p1.mesh.root.position.set(this.p1.x, this.p1.y, 0.15);
    this.p2.mesh.root.position.set(this.p2.x, this.p2.y, -0.15);

    // durum → animasyon
    this.p1.mesh.update(dt, this.animState(this.p1), this.time);
    this.p2.mesh.update(dt, this.animState(this.p2), this.time);

    // dekoratif ışıklar
    if (this.spotLightP1) this.spotLightP1.position.set(this.p1.x, 5, 3);
  }

  animState(e) {
    const air = !this.grounded(e);
    const impact = e._landImpact || 0;
    if (e._landImpact) e._landImpact = Math.max(0, e._landImpact - 0.08);
    return {
      moving: Math.abs(e.vx) > 0.4,
      moveSpeed: Math.abs(e.vx) * 2 + 4,
      phaseSpeed: 0.85 + Math.abs(e.vx) * 0.12,
      vx: e.vx || 0,
      vy: e.vy || 0,
      y: e.y || 0,
      grounded: !air,
      airPhase: air ? clamp(0.5 - e.vy * 0.06, 0, 1) : 0,
      landImpact: impact,
      facing: e.facing || 1,
      blocking: e.blocking,
      crouching: !!e.crouching,
      attack: e.attack ? { type: e.attack.type, phase: e.attack.time / e.attack.def.dur } : null,
      hurt: e.hitstun > 0 ? Math.min(1, e.hitstun * 3.4) : 0,
      hurtDir: e.hurtDir || -1,
      hurtHigh: !!e.hurtHigh,
      stun: e.stunT > 0 ? Math.min(1, e.stunT * 1.6) : 0,
      ko: e.ko,
      koTime: e.ko ? (e.koT || 0) : 0,
      down: !!e.down,
      downTime: e.downT || 0,
      getup: (e.getupT || 0) > 0 ? Math.min(1, e.getupT * 2.4) : 0,
      guardBreak: (e.guardBreakT || 0) > 0,
      aura: e.meter >= 100 ? 0.8 : e.meter / 160,
      auraPulse: e.meter >= 100 ? 0.5 + Math.sin(this.time * 6) * 0.2 : 0
    };
  }

  grounded(e) { return e.y <= 0.001; }

  getInputP1() {
    if (this.state !== "fight") return { left: false, right: false, jump: false, block: false, crouch: false };
    const p = this.padInput || {};
    return {
      left: !!this.keys["a"] || !!p.left,
      right: !!this.keys["d"] || !!p.right,
      jump: !!this.keys["w"] || !!p.jump,
      block: !!this.keys[" "] || !!p.block,
      crouch: !!this.keys["s"] || !!p.crouch
    };
  }

  getInputP2(dt) {
    if (this.state !== "fight" || this.p2.ko) return { left: false, right: false, jump: false, block: false, crouch: false };
    if (this.config.mode === "2p") {
      return {
        left: !!this.keys["ArrowLeft"],
        right: !!this.keys["ArrowRight"],
        jump: !!this.keys["ArrowUp"],
        block: !!this.keys["4"],
        crouch: !!this.keys["ArrowDown"]
      };
    }
    return this.aiInput(dt);
  }

  // ————————————————————— YAPAY ZEKÂ —————————————————————
  aiInput(dt) {
    const ai = this.p2;
    const foe = this.p1;
    const D = this.difficulty;
    ai.ai = ai.ai || { timer: 0, move: 0, wantBlock: false, mode: "approach", crouchFor: 0, crouchAttack: null, airAttack: 0 };
    const st = ai.ai;
    st.timer -= dt;
    st.crouchFor = Math.max(0, (st.crouchFor || 0) - dt);
    st.airAttack = Math.max(0, (st.airAttack || 0) - dt);

    if (st.crouchAttack && st.crouchFor <= 0.2 && st.crouchFor > 0 && !ai.attack) {
      this.doAction(ai, foe, st.crouchAttack);
      st.crouchAttack = null;
    }
    if (st.airAttack > 0 && !ai.attack) {
      this.doAction(ai, foe, Math.random() < 0.5 ? "light" : "kick");
      st.airAttack = 0;
    }

    const dist = Math.abs(foe.x - ai.x);

    if (st.timer <= 0) {
      st.timer = D.react * (0.7 + Math.random() * 0.6);
      st.wantBlock = false;
      st.move = 0;
      st.mode = "approach";

      const foeAttacking = !!foe.attack && foe.attack.time < foe.attack.def.dur * 0.6;
      if (foeAttacking && dist < 2.3 && Math.random() < D.block) {
        st.wantBlock = true;
        st.timer = 0.35;
      } else if (ai.meter >= 100 && dist < 4.6 && Math.random() < D.special) {
        this.doAction(ai, foe, "special");
      } else if (dist > 2.05) {
        st.mode = "approach";
        st.move = Math.sign(foe.x - ai.x) || 1;
        if (dist > 5 && Math.random() < 0.35 && ai.dashCd <= 0) this.doAction(ai, foe, "dash");
      } else {
        const r = Math.random();
        if (r < D.aggro + 0.15) {
          const pick = Math.random();
          if (pick < 0.12 && D.block > 0.45) {
            // eğilip alçak vuruş / uppercut denemesi
            st.crouchFor = 0.55;
            st.crouchAttack = Math.random() < 0.5 ? "light" : "kick";
          } else if (pick < 0.2) {
            // zıplayarak saldırı
            this.doAction(ai, foe, "jump");
            st.airAttack = 0.28;
          } else {
            this.doAction(ai, foe, pick < 0.52 ? "light" : pick < 0.82 ? "kick" : "heavy");
          }
        } else if (r < D.aggro + 0.3) {
          st.mode = "retreat";
          st.move = -Math.sign(foe.x - ai.x) || -1;
        } else {
          st.move = Math.random() < 0.6 ? Math.sign(foe.x - ai.x) : 0;
        }
      }
      if (ai.hp < ai.maxHp * 0.28 && Math.random() < 0.2) {
        st.mode = "retreat";
        st.move = -Math.sign(foe.x - ai.x);
        st.timer = 0.5;
      }
    }

    const speedScale = D.speed;
    let left = false, right = false;
    if (st.move > 0) right = true;
    if (st.move < 0) left = true;
    if (st.mode === "retreat") { left = !right; right = !left; }

    // yavaşlama etkisi AI hızına
    if (ai.slow > 0) { left = left && Math.random() < 0.5; right = right && Math.random() < 0.5; }

    return { left, right, jump: false, block: st.wantBlock, crouch: st.crouchFor > 0.2, aiSpeed: speedScale };
  }

  // ————————————————————— FİZİK & VURUŞ —————————————————————
  updateEntity(me, foe, dt, input) {
    const c = me.char.combat;
    const canAct = !me.ko && me.hitstun <= 0;

    // zamanlayıcılar
    me.hitstun = Math.max(0, me.hitstun - dt);
    me.stunT = Math.max(0, me.stunT - dt);
    if (me.ko) me.koT = (me.koT || 0) + dt;
    me.invuln = Math.max(0, me.invuln - dt);
    me.dashCd = Math.max(0, me.dashCd - dt);
    me.slow = Math.max(0, me.slow - dt);
    me.shield = Math.max(0, me.shield - dt);
    me.comboTimer = Math.max(0, me.comboTimer - dt);
    me.throwCd = Math.max(0, (me.throwCd || 0) - dt);
    me.parryBoost = Math.max(0, (me.parryBoost || 0) - dt);
    me.guardBreakT = Math.max(0, (me.guardBreakT || 0) - dt);
    me.getupT = Math.max(0, (me.getupT || 0) - dt);
    me.chainFlash = Math.max(0, (me.chainFlash || 0) - dt);
    if (!me.down && me.guard < me.guardMax) me.guard = Math.min(me.guardMax, me.guard + dt * 14);
    if (me.guardBreakT > 0) me.guard = Math.min(me.guardMax, me.guard + dt * 22);
    if (me.down) {
      me.downT = (me.downT || 0) - dt;
      me.blocking = false;
      me.attack = null;
      me.vy -= 24 * dt;
      me.y = Math.max(0, me.y + me.vy * dt);
      if (me.downT <= 0) {
        me.down = false;
        me.getupT = 0.5;
        me.invuln = Math.max(me.invuln, 0.55);
        me.y = 0;
        me.vy = 0;
        this.spawnDust(me.x, me.char.palette.secondary, 8);
      }
      return;
    }
    if (this.state === "fight" && !me.ko) me.meter = Math.min(100, me.meter + dt * 1.7);
    if (me.comboTimer <= 0) me.combo = 0;

    // yanma hasarı
    if (me.burn > 0) {
      me.burn -= dt;
      me.hp = Math.max(0, me.hp - 14 * dt);
      if (Math.random() < dt * 12) this.spawnParticle(me.x + (Math.random() - 0.5) * 0.6, 1.2 + Math.random(), 0.3, 0xff5a12, 0.5, 0.2);
      if (me.hp <= 0 && !me.ko) this.knockOut(me, foe);
    }

    // eğilme
    me.crouching = canAct && !me.attack && input.crouch && this.grounded(me);

    // savunma duruşu + parry penceresi
    const wasBlocking = me.blocking;
    me.blocking = canAct && !me.attack && input.block && this.grounded(me) && !me.crouching;
    if (me.blocking) me.blockTime = wasBlocking ? (me.blockTime || 0) + dt : 0;
    else me.blockTime = 0;

    // hareket
    const slowFactor = me.slow > 0 ? 0.45 : 1;
    let speed = c.speed * (input.aiSpeed || 1) * slowFactor * (me.blocking ? 0.35 : 1) * (me.crouching ? 0.42 : 1);
    let dir = 0;
    if (canAct && !me.attack && me.dashTime <= 0) {
      if (input.left) dir -= 1;
      if (input.right) dir += 1;
    }

    if (me.dashTime > 0) {
      me.dashTime -= dt;
      me.x += me.vx * dt;
      if (Math.random() < dt * 30) this.spawnParticle(me.x, 0.6 + Math.random() * 0.8, 0, me.char.palette.accent, 0.4, 0.15);
    } else {
      me.x += dir * speed * dt;
    }

    // zıplama
    if (canAct && !me.attack && !me.crouching && input.jump && this.grounded(me) && me.jumpLock !== true) {
      me.vy = c.jump * 0.92;
      me.jumpLock = true;
      this.spawnDust(me.x, me.char.palette.secondary, 8);
    }
    if (!input.jump) me.jumpLock = false;

    if (me.attack && (me.attack.type === "air") && this.grounded(me) && me.attack.time > 0.1) {
      me.attack = null;
    }

    // yerçekimi
    me.vy -= 24 * dt;
    me.y += me.vy * dt;
    if (me.y <= 0) {
      if (me.vy < -2.5) {
        me._landImpact = Math.min(1.6, Math.abs(me.vy) / 9);
        this.spawnDust(me.x, me.char.palette.secondary, 8 + Math.floor(Math.abs(me.vy)));
      }
      me.y = 0;
      me.vy = 0;
      me.airDashUsed = false;
    }

    // sınır
    const bound = this.config.arena.bounds;
    me.x = clamp(me.x, -bound, bound);

    // vuruş ilerlemesi
    if (me.attack) {
      const a = me.attack;
      a.time += dt;
      const t = a.time;

      if (a.def.multi) {
        const reach = a.def.reach * c.reach;
        const dx = Math.abs(foe.x - me.x);
        const dy = Math.abs(foe.y - me.y);
        const inFront = (foe.x - me.x) * me.facing > -0.4;
        if (a.time >= a.def.from && a.time <= a.def.to && a.hits < a.def.multi && dx <= reach && dy < 1.6 && inFront && !foe.ko) {
          const slot = Math.floor((a.time - a.def.from) / 0.125);
          if (slot >= a.hits) {
            const last = a.hits + 1 >= a.def.multi;
            a.hits++;
            this.landHit(me, foe, a.def, last ? 1.2 : 1, "combo");
            this.spawnRing(foe.x, 1.2, me.char.palette.accent, 1.1);
            this.shake = Math.max(this.shake, 0.2);
            if (last && a.def.effect === "launcher" && !foe.ko) {
              foe.vy = 7.6;
              foe.hitstun = Math.max(foe.hitstun, 0.55);
              foe.crouching = false;
              this.spawnRing(foe.x, 0.6, me.char.palette.accent, 1.6);
              this.ui.banner("HAVAYA KALDIRDI", "combo", 900);
            }
          }
        }
      } else if (a.type === "special" && !a.fired) {
        if (t >= a.def.from) {
          a.fired = true;
          this.castSpecial(me, foe);
        }
      } else if (a.type !== "special" && !a.hit && t >= a.def.from && t <= a.def.to) {
        const reach = a.def.reach * c.reach;
        const dx = Math.abs(foe.x - me.x);
        const dy = Math.abs(foe.y - me.y);
        const inFront = (foe.x - me.x) * me.facing > -0.4;
        const crouchDodge = foe.crouching && a.def.high && !a.def.overhead;
        const heightOk = dy < (foe.crouching ? 0.95 : 1.5);
        if (dx <= reach && heightOk && inFront && !foe.ko && !crouchDodge) {
          a.hit = true;
          let mult = 1;
          if (a.def.overhead) mult *= 1.12;
          if (a.def.low) mult *= 1.08;
          this.landHit(me, foe, a.def, mult, a.type);
          if (a.def.launch) { foe.vy = a.def.launch; foe.crouching = false; }
          if (a.type === "dive") { me.vy = -9; me.attack = null; }
        }
      }

      if (t >= a.def.dur) {
        if (!a.hit && a.type !== "special" && Math.random() < 0.3) sfx.ooh();
        me.attack = null;
      }
    }

    // tamponlanmış zincir girdisi
    if (me.buffered && me.attack && performance.now() - me.buffered.t < 320 && this.canCancelInto(me, me.buffered.action)) {
      const act = me.buffered.action;
      me.buffered = null;
      this.doAction(me, foe, act);
    }
    if (me.comboTimer <= 0) me.buffered = null;

    // itiş (üst üste binme)
    const sep = Math.abs(me.x - foe.x);
    if (sep < 0.85 && !me.ko && !foe.ko) {
      const push = (0.85 - sep) * 0.5;
      const sign = Math.sign(me.x - foe.x) || 1;
      me.x = clamp(me.x + sign * push, -bound, bound);
    }
  }

  doParry(defender, attacker) {
    defender.meter = Math.min(100, defender.meter + 16);
    defender.parryBoost = 1.1;
    attacker.hitstun = Math.max(attacker.hitstun, 0.55);
    attacker.attack = null;
    attacker.x -= attacker.facing * 0.35;
    this.hitStop = Math.max(this.hitStop, 0.09);
    this.shake = Math.max(this.shake, 0.2);
    this.ui.banner(t("banner.parry"), "combo", 900);
    this.ui.hitSpark(defender === this.p1 ? 1 : 2, 2);
    this.spawnRing(defender.x, 1.15, 0x9fe8ff, 1.7);
    this.spawnHit(defender.x, 1.25, 0x9fe8ff, 16);
    this.rumble(0.5, 170);
    sfx.block();
  }

  landHit(attacker, defender, def, mult, type) {
    const facingOk = (defender.x - attacker.x) * attacker.facing >= -0.5;
    const isThrow = !!def.slam;
    const blocked = defender.blocking && facingOk && !def.unblockable && !isThrow;

    // ——— PARRY: bloğun ilk anında vurulursa darbeyi yansıtır ———
    if (blocked && type !== "combo" && (defender.blockTime || 0) <= TUNING.parryWindow) {
      this.doParry(defender, attacker);
      return 0;
    }

    let dmg = def.dmg * attacker.char.combat.power * mult;
    dmg /= defender.char.combat.defense;
    if (this.config.mode === "1p" && attacker === this.p2) dmg *= this.difficulty.dmg;
    if (defender.shield > 0) dmg *= 0.22;

    // ——— KARŞI VURUŞ: rakibin hazırlık karesinde vurursan ———
    let counter = false;
    if (!blocked && type !== "combo" && defender.attack && !defender.attack.def.multi
        && defender.attack.time < defender.attack.def.from) {
      counter = true;
      dmg *= TUNING.counterMult;
    }

    // ——— PARRY SONRASI CEZA ———
    if (!blocked && (attacker.parryBoost || 0) > 0) {
      dmg *= 1.28;
      attacker.parryBoost = 0;
    }

    // kombo ölçeklendirme
    const scale = Math.max(0.55, 1 - attacker.combo * 0.07);
    dmg *= scale;

    if (blocked) {
      sfx.block();
      dmg *= 0.14;
      defender.guard = Math.max(0, (defender.guard ?? 100) - def.dmg * 0.5);
      defender.hitstun = Math.max(defender.hitstun, 0.12 + def.stun * 0.35);
      defender.x = clamp(defender.x + attacker.facing * def.push * 0.12, -this.config.arena.bounds, this.config.arena.bounds);
      if (defender.guard <= 0.5) {
        defender.guard = (defender.guardMax || 100) * 0.4;
        defender.guardBreakT = 1.4;
        defender.hitstun = 1.0;
        defender.blocking = false;
        defender.stunT = Math.max(defender.stunT, 0.9);
        sfx.guardBreak();
        this.hitStop = Math.max(this.hitStop, 0.1);
        this.shake = Math.max(this.shake, 0.34);
        this.ui.banner(t("banner.guardBreak") || "GUARD KIRILDI", "combo", 900);
        this.spawnRing(defender.x, 1.3, 0xffd166, 1.6);
        this.rumble(0.65, 220);
      }
      defender.meter = Math.min(100, defender.meter + 5);
      this.spawnParticle(defender.x + attacker.facing * -0.5, defender.y + 1.4, 0, 0x9fd8ff, 0.4, 0.14);
      this.hitStop = Math.max(this.hitStop, 0.03);
      this.shake = Math.max(this.shake, 0.08);
      this.rumble(0.18, 60);
      if (defender.hp - dmg <= 0) dmg = defender.hp - 1;
    } else {
      sfx.hit(type === "combo" ? "kick" : type);
      attacker.combo++;
      attacker.comboTimer = 1.6;
      this.hitStop = Math.max(this.hitStop, type === "light" || type === "combo" ? 0.05 : 0.075);
      this.shake = Math.max(this.shake, type === "light" ? 0.12 : type === "kick" ? 0.22 : 0.17);
      defender.hitstun = def.stun;
      defender.hurtDir = (attacker.facing >= 0 ? 1 : -1);
      defender.hurtHigh = !!def.high || type === "uppercut" || type === "air";
      if (isThrow) defender.stunT = Math.max(defender.stunT, 0.7);
      if (def.effect === "stun") defender.stunT = Math.max(defender.stunT, 1.2);
      defender.flashT = 0.12;
      defender.mesh.flash(1);
      this.camPunch = Math.min(1, 0.3 + def.dmg / 120);
      this.spawnHit(defender.x, defender.y + 1.35, attacker.char.palette.accent, type === "light" || type === "combo" ? 10 : 16);
      this.spawnBlood(defender.x, defender.y + 1.28, type === "light" || type === "combo" ? 7 : 15, attacker.facing, isThrow ? 1.3 : 1);
      this.rumble(type === "light" || type === "combo" ? 0.32 : 0.55, type === "light" || type === "combo" ? 80 : 130);
      if (counter) this.ui.banner(t("banner.counter"), "combo", 800);
      if (isThrow) this.ui.banner(t("banner.throw"), "combo", 800);

      // ——— savurma ve duvar çarpması ———
      const bound = this.config.arena.bounds;
      const pushAmt = attacker.facing * def.push * 0.22 * (1 - defender.char.combat.weight * 0.25) * (isThrow ? 1.4 : 1);
      const before = defender.x;
      defender.x = clamp(defender.x + pushAmt, -bound, bound);
      const hitWall = Math.abs(defender.x - before) < Math.abs(pushAmt) - 0.001 && def.push >= 3.2;
      if (hitWall) {
        const extra = TUNING.wallDamage * (def.effect === "wall" ? 2.2 : 1);
        defender.hp = Math.max(0, defender.hp - extra);
        defender.hitstun = Math.max(defender.hitstun, 0.34);
        this.spawnRing(defender.x, 1.2, 0xffffff, 1.5);
        this.spawnHit(defender.x, 1.2, 0xffffff, 12);
        this.shake = Math.max(this.shake, 0.24);
        this.ui.banner(t("banner.wall"), "combo", 800);
      }

      // ——— karakter kombosu etkileri ———
      if (def.effect === "drain") {
        const heal = Math.min(dmg * 0.45, attacker.maxHp - attacker.hp);
        if (heal > 0) {
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
          this.spawnParticle(attacker.x, attacker.y + 1.4, 0, attacker.char.palette.accent, 0.5, 0.2);
        }
      }
      if (def.effect === "shock") defender.slow = Math.max(defender.slow, 1.6);
      if (def.effect === "stun") defender.hitstun = Math.max(defender.hitstun, def.stun + 0.32);
      if (isThrow) defender.vy = 5.4;

      // ——— havada juggle: havadaki rakibi havada tut ———
      if (!this.grounded(defender)) {
        defender.juggle = Math.min(5, (defender.juggle || 0) + 1);
        defender.vy = Math.max(defender.vy, 3.4 - defender.juggle * 0.35);
        defender.hitstun = Math.max(defender.hitstun, 0.42);
        if (defender.juggle >= 2) this.ui.banner(t("banner.juggle") || "JUGGLE", "combo", 700);
      }

      // ——— yere serilme (knockdown) ———
      const knock = isThrow || type === "uppercut" || def.launch || def.effect === "launcher"
        || (type === "combo" && def.dmg >= 55) || (type === "dive" && def.dmg >= 80);
      if (knock && defender.hp > 0) {
        defender.down = true;
        defender.downT = isThrow ? 1.15 : 0.95;
        defender.vy = Math.max(defender.vy, isThrow ? 5.2 : 4.2);
        defender.y = Math.max(defender.y, 0.02);
        defender.juggle = 0;
        sfx.cheer(0.5, 1.1);
      }
    }

    if (!blocked) defender.attack = null;
    defender.hp = Math.max(0, defender.hp - dmg);
    attacker.meter = Math.min(100, attacker.meter + def.gain);
    defender.meter = Math.min(100, defender.meter + def.gain * 0.55 * (blocked ? 1.4 : 1));

    this.ui.hitSpark(attacker === this.p1 ? 1 : 2, attacker.combo);
    this.ui.setMeter(this.p1, this.p2, true);

    if (defender.hp <= 0) this.knockOut(defender, attacker);
    return dmg;
  }

  knockOut(defender, attacker) {
    if (defender.ko) return;
    defender.ko = true;
    defender.attack = null;
    defender.blocking = false;
    defender.hitstun = 0;
    defender.mesh.root.position.y = 0;
    this.spawnRing(defender.x, 0.2, defender.char.palette.accent, 2.2);
    sfx.ko();
    this.shake = 0.6;
    this.hitStop = 0.12;
    this.spawnBlood(defender.x, 1.2, 18, attacker ? attacker.facing : 1, 1.2);
    this.rumble(0.95, 420);
    setTimeout(() => {
      if (!this.disposed) this.endRound(defender === this.p1 ? "p2" : "p1");
    }, 900);
  }

  // ————————————————————— HİSSİYAT: TİTREŞİM / KAN —————————————————————
  rumble(strength = 0.5, ms = 120) {
    try {
      const pad = this.pad || (navigator.getGamepads ? Array.from(navigator.getGamepads()).find(p => p && p.connected) : null);
      const act = pad && (pad.vibrationActuator || (pad.hapticActuators && pad.hapticActuators[0]));
      if (act && typeof act.playEffect === "function") {
        act.playEffect("dual-rumble", {
          startDelay: 0,
          duration: Math.max(30, ms),
          weakMagnitude: Math.min(1, strength * 0.75),
          strongMagnitude: Math.min(1, strength)
        }).catch(() => {});
      } else if (act && typeof act.pulse === "function") {
        act.pulse(strength, Math.max(30, ms));
      }
    } catch (e) { /* kol titreşimi yoksa yoksay */ }
    try { if (navigator.vibrate) navigator.vibrate(Math.min(120, Math.max(20, ms))); } catch (e) { /* yoksay */ }
  }

  spawnBlood(x, y, count = 10, dir = 1, power = 1) {
    if (!this.bloodOn) return;
    const THREE = this.THREE;
    const palette = [0xb3131f, 0xd41f2a, 0x8a0a12, 0xe23b3b];
    for (let i = 0; i < count; i++) {
      const size = 0.032 + Math.random() * 0.05;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(size, 5, 4),
        new THREE.MeshBasicMaterial({ color: palette[(Math.random() * palette.length) | 0], transparent: true, depthWrite: false })
      );
      mesh.position.set(x + (Math.random() - 0.5) * 0.4, y + (Math.random() - 0.5) * 0.45, 0.24 + Math.random() * 0.22);
      this.scene.add(mesh);
      const life = 0.55 + Math.random() * 0.5;
      this.particles.push({
        mesh,
        vx: dir * (1.1 + Math.random() * 3.4) * power + (Math.random() - 0.5) * 1.2,
        vy: (1.2 + Math.random() * 2.7) * power,
        vz: (Math.random() - 0.5) * 1.6,
        life,
        maxLife: life,
        grav: 13
      });
    }
  }

  spawnGib(obj, dir = 1, power = 1) {
    if (!obj) return;
    // dünya konumunu koruyarak sahneden ayır
    this.scene.attach(obj);
    this.gibs.push({
      mesh: obj,
      vx: dir * (2.8 + Math.random() * 2.4) * power,
      vy: (4.2 + Math.random() * 2.0) * power,
      vz: (Math.random() - 0.5) * 2.4,
      rx: (Math.random() - 0.5) * 12,
      ry: (Math.random() - 0.5) * 12,
      rz: (Math.random() - 0.5) * 12,
      settled: false,
      life: 12
    });
  }

  updateGibs(dt) {
    for (const g of this.gibs) {
      if (g.settled) {
        g.life -= dt;
        continue;
      }
      g.vy -= 14 * dt;
      g.mesh.position.x += g.vx * dt;
      g.mesh.position.y += g.vy * dt;
      g.mesh.position.z += g.vz * dt;
      g.mesh.rotation.x += g.rx * dt;
      g.mesh.rotation.y += g.ry * dt;
      g.mesh.rotation.z += g.rz * dt;
      if (g.mesh.position.y < 0.08) {
        g.mesh.position.y = 0.08;
        g.vy = Math.abs(g.vy) * 0.22;
        g.vx *= 0.55;
        g.vz *= 0.55;
        g.rx *= 0.4; g.ry *= 0.4; g.rz *= 0.4;
        if (Math.abs(g.vy) < 0.35 && Math.hypot(g.vx, g.vz) < 0.4) {
          g.vy = 0; g.vx = 0; g.vz = 0;
          g.rx = 0; g.ry = 0; g.rz = 0;
          g.settled = true;
          // yere yatmış kol
          g.mesh.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.4;
          g.mesh.rotation.z = (Math.random() - 0.5) * 0.6;
        }
      }
    }
  }

  // ————————————————————— SÜPER SALDIRI SİNEMATİĞİ —————————————————————
  beginUltra(me, foe) {
    if (!me || !foe || me.ko || this.state !== "fight") return;
    if (me.meter < 100 || !this.grounded(me)) return;

    const effect = (me.char.special && me.char.special.effect) || "none";
    const plans = {
      breaker: { hits: 5, gap: 0.3, fin: 0.3 },
      stun: { hits: 4, gap: 0.34, fin: 0.34 },
      wall: { hits: 4, gap: 0.3, fin: 0.32 },
      launcher: { hits: 4, gap: 0.3, fin: 0.34 },
      drain: { hits: 4, gap: 0.32, fin: 0.32 },
      armor: { hits: 5, gap: 0.28, fin: 0.3 },
      shock: { hits: 4, gap: 0.3, fin: 0.3 },
      none: { hits: 5, gap: 0.3, fin: 0.3 }
    };
    const plan = plans[effect] || plans.none;

    me.meter = 0;
    me.attack = null;
    me.blocking = false;
    me.invuln = 3.6;
    foe.attack = null;
    foe.blocking = false;
    foe.slow = Math.max(foe.slow, 0);

    this.state = "ultra";
    this.stateTime = 0;
    this.keys = {};
    this.virtual = {};
    this.ultra = {
      me, foe, t: 0, effect, plan,
      hitsDone: 0, finDone: false, foeDown: false,
      total: 0.9 + plan.hits * plan.gap + plan.fin + 0.5,
      hpPerHit: 0.062, hpFin: 0.1
    };

    me.facing = foe.x >= me.x ? 1 : -1;
    this.ui.superFlash(me === this.p1 ? 1 : 2, me.char);
    this.ui.showUltra(me.char, t("banner.ultra"));
    this.spawnRing(me.x, 0.2, me.char.palette.accent, 2.8);
    this.spawnRing(me.x, 1.2, 0xffffff, 1.6);
    this.spawnDust(me.x, me.char.palette.accent, 18);
    this.shake = Math.max(this.shake, 0.45);
    this.rumble(0.85, 380);
    sfx.special();
    this.ui.banner(moveLabel(me.char.id, "special", me.char.special.name), "combo", 1100);
  }

  ultraDamage(me, foe, frac, finisher) {
    const dmg = foe.maxHp * frac;
    foe.hp = Math.max(0, foe.hp - dmg);
    foe.mesh.flash(finisher ? 1.8 : 1.2);
    foe.hitstun = 0.3;
    this.spawnHit(foe.x + (Math.random() - 0.5) * 0.3, foe.y + 1.05 + Math.random() * 0.5, me.char.palette.accent, finisher ? 26 : 12);
    this.spawnBlood(foe.x, foe.y + 1.15, finisher ? 22 : 8, me.facing, finisher ? 1.4 : 0.9);
    this.ui.updateHP(this.p1, this.p2);
    return dmg;
  }

  ultraHit(me, foe, index) {
    const u = this.ultra;
    if (!u) return;
    const heavy = index % 2 === 1;
    me.attack = { type: heavy ? "kick" : "light", time: 0, hit: true, def: heavy ? ATTACKS.kick : ATTACKS.light };
    this.ultraDamage(me, foe, u.hpPerHit, false);
    this.shake = Math.max(this.shake, heavy ? 0.34 : 0.24);
    this.hitStop = Math.max(this.hitStop, 0.035);
    this.rumble(heavy ? 0.7 : 0.45, heavy ? 150 : 90);
    sfx.hit(heavy ? "kick" : "light");
    this.ui.ultraHitFlash();
    this.ui.hitSpark(me === this.p1 ? 1 : 2, index + 1);
  }

  ultraFinisher() {
    const u = this.ultra;
    if (!u) return;
    const { me, foe, effect } = u;
    this.ultraDamage(me, foe, u.hpFin, true);

    if (effect === "wall") {
      const bound = this.config.arena.bounds;
      foe.x = clamp(me.x + me.facing * 6, -bound, bound);
      foe.hitstun = 0.6;
      this.spawnRing(foe.x, 1.2, 0xffffff, 2.6);
      this.spawnHit(foe.x, 1.2, 0xffffff, 22);
      this.ui.banner(t("banner.wall"), "combo", 900);
    } else if (effect === "launcher") {
      foe.vy = 7.2;
      u.foeDown = true;
      this.spawnRing(foe.x, 0.4, me.char.palette.accent, 2.2);
      this.ui.banner(t("banner.launch"), "combo", 900);
    } else if (effect === "drain") {
      const heal = foe.maxHp * 0.12;
      me.hp = Math.min(me.maxHp, me.hp + heal);
      this.spawnRing(me.x, 1.2, 0x64ff9b, 1.6);
      this.spawnBlood(foe.x, 1.2, 14, me.facing, 1.2);
    } else if (effect === "stun" || effect === "shock") {
      foe.hitstun = 0.9;
      foe.slow = 2.4;
      this.spawnRing(foe.x, 1.2, 0x9fe8ff, 2.2);
    } else if (effect === "breaker") {
      this.spawnRing(foe.x, 0.2, me.char.palette.accent, 3.4);
      this.spawnDust(foe.x, me.char.palette.accent, 24);
    } else if (effect === "armor") {
      this.spawnRing(me.x, 0.2, me.char.palette.accent, 2.6);
    }

    this.shake = Math.max(this.shake, 0.75);
    this.hitStop = Math.max(this.hitStop, 0.08);
    this.rumble(1, 420);
    this.ui.ultraHitFlash();
    this.ui.superFlash(me === this.p1 ? 1 : 2, me.char);
    sfx.special();
    sfx.ko();
    this.ui.updateHP(this.p1, this.p2);
  }

  endUltra() {
    const u = this.ultra;
    if (!u) { this.state = "fight"; return; }
    const { me, foe } = u;
    this.ultra = null;
    me.attack = null;
    me.invuln = 0.5;
    this.ui.hideUltra();
    this.state = "fight";
    this.stateTime = 0;
    this.lastTime = performance.now();

    if (foe.hp <= 0) {
      foe.hp = 0;
      this.ui.updateHP(this.p1, this.p2);
      if (!foe.ko) {
        foe.ko = true;
        foe.attack = null;
        foe.blocking = false;
        foe.hitstun = 0;
        this.spawnRing(foe.x, 0.2, foe.char.palette.accent, 2.2);
        this.spawnBlood(foe.x, 1.2, 20, me.facing, 1.2);
        sfx.ko();
        this.shake = 0.6;
        this.rumble(1, 420);
      }
      this.endRound(foe === this.p1 ? "p2" : "p1");
    } else {
      foe.hitstun = Math.max(foe.hitstun, 0.5);
    }
  }

  updateUltra(dt) {
    const u = this.ultra;
    if (!u) { this.state = "fight"; return; }
    const { me, foe, plan } = u;
    u.t += dt;

    me.vx = 0; me.vy = 0; foe.vx = 0;
    if (!u.foeDown) foe.vy = 0;
    me.facing = foe.x >= me.x ? 1 : -1;
    me.y = 0;
    me.x = clamp(me.x, -this.config.arena.bounds, this.config.arena.bounds);

    if (!u.foeDown) {
      const tx = me.x + me.facing * 0.95;
      foe.x += clamp((tx - foe.x) * Math.min(1, dt * 9), -6 * dt, 6 * dt);
      foe.y = 0;
    } else {
      foe.vy -= 11 * dt;
      foe.y = Math.max(0, foe.y + foe.vy * dt);
      if (foe.y <= 0) { foe.y = 0; foe.vy = 0; }
      foe.x = clamp(foe.x + me.facing * dt * 0.6, -this.config.arena.bounds, this.config.arena.bounds);
    }

    // aura parçacıkları
    if (Math.random() < dt * 26) {
      this.spawnParticle(me.x + (Math.random() - 0.5) * 0.9, 0.4 + Math.random() * 1.6, 0.2, me.char.palette.accent, 0.07, 0.3);
    }

    // vuruş zamanlaması
    while (u.hitsDone < plan.hits && u.t >= 0.9 + u.hitsDone * plan.gap) {
      this.ultraHit(me, foe, u.hitsDone);
      u.hitsDone++;
    }
    const finTime = 0.9 + plan.hits * plan.gap + 0.08;
    if (!u.finDone && u.t >= finTime && foe.hp > 0) {
      u.finDone = true;
      this.ultraFinisher();
    }

    if (me.attack) {
      me.attack.time += dt;
      if (me.attack.time > me.attack.def.dur) me.attack = null;
    }

    [this.p1, this.p2].forEach(e => {
      e.facing = e === this.p1 ? 1 : -1;
      if (!e.ko) { e.mesh.root.rotation.y = e === this.p1 ? 1.3 : -1.3; e.mesh.rotationY = e === this.p1 ? 1.3 : -1.3; }
    });
    this.p1.mesh.root.position.set(this.p1.x, this.p1.y, 0.15);
    this.p2.mesh.root.position.set(this.p2.x, this.p2.y, -0.15);

    const stMe = this.animState(me);
    const stFoe = Object.assign(this.animState(foe), { hurt: 0.85, aura: 0 });
    if (foe.hitstun > 0) foe.hitstun = Math.max(0, foe.hitstun - dt);
    me.mesh.update(dt, stMe, this.time);
    foe.mesh.update(dt, stFoe, this.time);

    this.ui.updateHP(this.p1, this.p2);
    this.ui.updateCombo(this.p1, this.p2, dt);

    if (u.t >= u.total) this.endUltra();
  }

  // ————————————————————— ÖZEL GÜÇLER —————————————————————
  castSpecial(me, foe) {
    const key = me.char.special.key;
    const color = me.char.palette.accent;
    const dx = foe.x - me.x;
    const dist = Math.abs(dx);

    this.spawnRing(me.x, 0.2, color, 1.2);
    sfx.special();

    switch (key) {
      case "cehennem": {
        me.x += me.facing * 0.9;
        this.shake = 0.45;
        this.spawnHit(me.x + me.facing * 1.1, 1.2, color, 34);
        this.spawnRing(me.x + me.facing * 1.1, 1.2, 0xff5a12, 2.4);
        if (dist < 3.0) {
          this.dealSpecialDamage(me, foe, 165, 0.7);
          foe.burn = 3.0;
        }
        break;
      }
      case "mizrak": {
        this.spawnProjectile(me, foe, {
          damage: 130, speed: 15, color, radius: 0.55, y: 1.25, slow: 2.6, shape: "spear"
        });
        break;
      }
      case "sarsinti": {
        this.shake = 0.6;
        this.spawnRing(me.x, 0.15, color, 3.6);
        this.spawnRing(me.x, 0.15, 0xffffff, 2.2);
        this.spawnDust(me.x, color, 26);
        if (dist < 4.2) {
          this.dealSpecialDamage(me, foe, 150, 1.6);
          foe.hitstun = 0.6;
          foe.vy = 3.4;
        }
        break;
      }
      case "isinlanma": {
        const targetX = clamp(foe.x + me.facing * -1.3, -this.config.arena.bounds, this.config.arena.bounds);
        this.spawnRing(me.x, 0.2, color, 1.6);
        me.x = targetX;
        me.facing = foe.x > me.x ? 1 : -1;
        this.spawnRing(me.x, 0.2, color, 1.6);
        this.spawnHit(foe.x, 1.4, color, 22);
        this.shake = 0.35;
        this.dealSpecialDamage(me, foe, 145, 0.5);
        break;
      }
      case "golge": {
        // üç vuruşluk gölge fırtınası
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            if (this.disposed || foe.ko) return;
            const hx = foe.x + (i - 1) * 0.4;
            this.spawnHit(hx, 1.2 + i * 0.25, color, 12);
            this.dealSpecialDamage(me, foe, 52, 0.25, i === 2);
            this.shake = Math.max(this.shake, 0.2);
            me.x = foe.x - me.facing * 0.9;
          }, 120 + i * 130);
        }
        break;
      }
      case "supernova": {
        this.spawnProjectile(me, foe, {
          damage: 158, speed: 8.5, color, radius: 1.0, y: 1.3, explode: true, shape: "orb"
        });
        break;
      }
      case "kalkan": {
        me.shield = 5;
        this.spawnRing(me.x, 0.2, color, 2.6);
        this.spawnRing(me.x, 1.2, 0xffffff, 1.8);
        if (dist < 3.4) this.dealSpecialDamage(me, foe, 95, 1.2);
        break;
      }
      case "hanclar": {
        // üç hızlı bıçak darbesi
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            if (this.disposed || foe.ko) return;
            me.x = foe.x - me.facing * (1.05 + i * 0.05);
            me.facing = foe.x > me.x ? 1 : -1;
            this.spawnHit(foe.x, 1.2 + i * 0.2, color, 10);
            this.spawnRing(foe.x, 1.2, color, 0.9);
            this.dealSpecialDamage(me, foe, 52, 0.2, i === 2);
            this.shake = Math.max(this.shake, 0.18);
          }, 90 + i * 120);
        }
        break;
      }
      case "magma": {
        this.shake = 0.7;
        this.spawnRing(me.x, 0.15, color, 4.2);
        this.spawnDust(me.x, color, 30);
        for (let i = 0; i < 6; i++) {
          const px = me.x + (i - 2.5) * 0.9;
          const pillar = this.spawnPillar ? null : null;
          setTimeout(() => {
            if (this.disposed) return;
            this.spawnParticle(px, 0.2, 0, color, 0.6, 0.5);
            this.spawnRing(px, 0.2, color, 1.4);
          }, 60 + i * 70);
        }
        if (dist < 4.4) {
          this.dealSpecialDamage(me, foe, 120, 1.2);
          foe.burn = 2.5;
          foe.hitstun = 0.5;
        }
        break;
      }
      case "kasirga": {
        // rakibi çeker, sonra savurur
        this.spawnRing(foe.x, 0.2, color, 3.2);
        foe.slow = 1.6;
        setTimeout(() => {
          if (this.disposed || foe.ko) return;
          foe.x = me.x + me.facing * 0.9;
          foe.vy = 5.4;
          this.spawnRing(foe.x, 0.6, color, 2.2);
          this.spawnHit(foe.x, 1.3, color, 20);
          this.dealSpecialDamage(me, foe, 104, 0.4);
          this.shake = 0.4;
        }, 260);
        break;
      }
      case "siphon": {
        this.spawnRing(foe.x, 0.2, color, 2.4);
        this.spawnRing(me.x, 0.2, color, 1.6);
        const heal = Math.min(me.maxHp - me.hp, 120);
        me.hp += heal;
        me.shield = 1.6;
        this.dealSpecialDamage(me, foe, 96, 0.5);
        for (let i = 0; i < 12; i++) {
          setTimeout(() => {
            if (this.disposed) return;
            this.spawnParticle(
              foe.x + (me.x - foe.x) * (i / 12),
              1.3 - i * 0.05,
              0, color, 0.5, 0.25
            );
          }, i * 40);
        }
        break;
      }
      case "zaman": {
        this.spawnRing(foe.x, 0.2, color, 3.0);
        foe.slow = 3.0;
        this.slowmo = 0.55;
        this.dealSpecialDamage(me, foe, 132, 0.9);
        break;
      }
    }
  }

  dealSpecialDamage(me, foe, amount, push = 0.5, unblockable = true) {
    if (foe.ko) return;
    let dmg = amount * me.char.combat.power / foe.char.combat.defense;
    const blocked = foe.blocking && unblockable === false;
    if (blocked) dmg *= 0.25;
    if (foe.shield > 0) dmg *= 0.22;
    if (this.config.mode === "1p" && me === this.p2) dmg *= this.difficulty.dmg;

    foe.hp = Math.max(0, foe.hp - dmg);
    foe.hitstun = Math.max(foe.hitstun, 0.42);
    foe.mesh.flash(1.2);
    foe.x = clamp(foe.x + me.facing * push, -this.config.arena.bounds, this.config.arena.bounds);
    me.meter = Math.min(100, me.meter + 6);
    this.spawnHit(foe.x, foe.y + 1.4, me.char.palette.accent, 18);
    this.spawnBlood(foe.x, foe.y + 1.3, 9, me.facing, 1);
    this.rumble(0.4, 110);
    this.ui.setMeter(this.p1, this.p2, true);

    if (foe.hp <= 0) this.knockOut(foe, me);
  }

  spawnProjectile(me, foe, opts) {
    const THREE = this.THREE;
    const geo = opts.shape === "spear"
      ? new THREE.ConeGeometry(0.14, 1.1, 8)
      : new THREE.IcosahedronGeometry(opts.radius * 0.45, 1);
    const mat = new THREE.MeshBasicMaterial({ color: opts.color });
    const mesh = new THREE.Mesh(geo, mat);
    if (opts.shape === "spear") mesh.rotation.z = -Math.PI / 2 * me.facing;
    const glowMesh = new THREE.Mesh(new THREE.SphereGeometry(opts.radius, 12, 10), new THREE.MeshBasicMaterial({
      color: opts.color, transparent: true, opacity: 0.3, depthWrite: false
    }));
    mesh.add(glowMesh);
    mesh.position.set(me.x + me.facing * 0.8, opts.y, 0.1);
    this.scene.add(mesh);

    this.projectiles.push({
      mesh,
      owner: me,
      foe,
      x: mesh.position.x,
      y: opts.y,
      vx: opts.speed * me.facing,
      damage: opts.damage,
      radius: opts.radius,
      color: opts.color,
      slow: opts.slow || 0,
      explode: !!opts.explode,
      ttl: 2.4,
      trail: 0
    });
  }

  updateProjectiles(dt) {
    const THREE = this.THREE;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.ttl -= dt;
      p.trail -= dt;
      p.mesh.position.x = p.x;
      p.mesh.position.y = p.y + Math.sin(this.time * 8) * 0.05;
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 4;

      if (p.trail <= 0) {
        p.trail = 0.03;
        this.spawnParticle(p.x, p.y, 0.1, p.color, 0.5, 0.14, 0);
      }

      const dx = Math.abs(p.x - p.foe.x);
      const dy = Math.abs(p.y - (p.foe.y + 1.1));
      const hit = dx < 0.75 + p.radius * 0.4 && dy < 1.3 && !p.foe.ko;

      if (hit || p.ttl <= 0 || Math.abs(p.x) > this.config.arena.bounds + 3) {
        if (hit) {
          this.dealSpecialDamage(p.owner, p.foe, p.damage, 0.8, false);
          if (p.slow) p.foe.slow = p.slow;
          this.spawnHit(p.x, p.y, p.color, 22);
          this.shake = Math.max(this.shake, 0.2);
        }
        if (p.explode && p.ttl > 0 && !hit) {
          this.spawnRing(p.x, p.y, p.color, 2.2);
        }
        if (p.explode && p.ttl <= 0) {
          this.spawnRing(p.x, p.y, p.color, 2.2);
          const d = Math.abs(p.x - p.foe.x);
          if (d < 2.2) this.dealSpecialDamage(p.owner, p.foe, p.damage * 0.45, 0.6, false);
        }
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }

  // ————————————————————— EFEKTLER —————————————————————
  spawnParticle(x, y, z, color, size = 0.1, life = 0.5, vz = 0) {
    const THREE = this.THREE;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 6, 5), new THREE.MeshBasicMaterial({
      color, transparent: true, depthWrite: false
    }));
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.particles.push({
      mesh,
      vx: (Math.random() - 0.5) * 5,
      vy: Math.random() * 4 + 0.5,
      vz: vz || (Math.random() - 0.5) * 2,
      life,
      maxLife: life,
      grav: 9
    });
  }

  spawnHit(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.spawnParticle(x, y, 0.2, color, 0.055 + Math.random() * 0.06, 0.32 + Math.random() * 0.3);
    }
    this.spawnRing(x, y, color, 0.7);
  }

  spawnDust(x, color, count) {
    for (let i = 0; i < count; i++) {
      this.spawnParticle(x + (Math.random() - 0.5) * 0.8, 0.1 + Math.random() * 0.2, 0.1, color, 0.06 + Math.random() * 0.05, 0.4);
    }
  }

  spawnRing(x, y, color, scale) {
    const THREE = this.THREE;
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.5, 32),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
    );
    mesh.position.set(x, y, 0.2);
    this.scene.add(mesh);
    this.rings.push({ mesh, life: 0.4, maxLife: 0.4, scale });
  }

  updateParticles(dt) {
    this.updateGibs(dt);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vy -= p.grav * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const k = Math.max(0, p.life / p.maxLife);
      p.mesh.material.opacity = k;
      p.mesh.scale.setScalar(0.4 + k * 0.8);
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      const t = 1 - r.life / r.maxLife;
      r.mesh.scale.setScalar(1 + t * r.scale * 2.4);
      r.mesh.material.opacity = Math.max(0, 0.9 * (1 - t));
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mesh.material.dispose();
        this.rings.splice(i, 1);
      }
    }
  }

  updateCamera(dt) {
    if (this.state === "ultra" && this.ultra) {
      const u = this.ultra;
      const mid = (u.me.x + u.foe.x) / 2;
      const tight = u.foeDown ? 10.2 : 7.9;
      this.camera.position.x += (mid * 0.45 - this.camera.position.x) * Math.min(1, dt * 3.6);
      this.camera.position.y += (2.35 - this.camera.position.y) * Math.min(1, dt * 3.4);
      this.camera.position.z += (tight - this.camera.position.z) * Math.min(1, dt * 2.6);
      this.camera.lookAt(mid, 1.45, 0);
      return;
    }
    const mid = (this.p1.x + this.p2.x) / 2;
    const gap = Math.abs(this.p1.x - this.p2.x);
    this.camPunch = Math.max(0, (this.camPunch || 0) - dt * 3.2);
    const zoom = clamp(11.1 - gap * 0.26, 8.7, 11.9) - (this.camPunch || 0) * 0.75;
    const targetY = this.state === "matchEnd" ? 2.5 : 2.95;

    let sy = 0, sx = 0;
    if (this.shake > 0.001) {
      this.shake *= Math.pow(0.0015, dt);
      sx = (Math.random() - 0.5) * this.shake;
      sy = (Math.random() - 0.5) * this.shake;
    }

    this.camera.position.x += (mid * 0.22 + sx - this.camera.position.x) * Math.min(1, dt * 4);
    this.camera.position.y += (targetY + sy - this.camera.position.y) * Math.min(1, dt * 3);
    this.camera.position.z += (zoom - this.camera.position.z) * Math.min(1, dt * 2.4);
    this.camera.lookAt(mid * 0.35, 1.5, 0);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this._fightTimer);
    clearTimeout(this._roundTimer);
    clearTimeout(this._koTimer);
    this.ui.hidePause();
    this.ui.hideFatality();
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("resize", this.onResize);
    if (this.onPadConnected) window.removeEventListener("gamepadconnected", this.onPadConnected);
    if (this.onPadDisconnected) window.removeEventListener("gamepaddisconnected", this.onPadDisconnected);
    this.p1?.mesh?.dispose();
    this.p2?.mesh?.dispose();
    this.arena?.dispose();
    this.particles.forEach(p => this.scene.remove(p.mesh));
    this.projectiles.forEach(p => this.scene.remove(p.mesh));
    this.rings.forEach(r => this.scene.remove(r.mesh));
    this.ui.hideUltra();
    sfx.stopCrowd(0.8);
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentNode) this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}

// ————————————————————— HUD KONTROLCÜSÜ —————————————————————
class MatchUI {
  constructor() {
    this.hp = { 1: 1, 2: 1 };
    this.ghost = { 1: 1, 2: 1 };
    this.ghostDelay = { 1: 0, 2: 0 };
    this.el = {
      1: {
        hp: document.getElementById("hpFill1"),
        ghost: document.getElementById("hpGhost1"),
        meter: document.getElementById("meterFill1"),
        name: document.getElementById("name1"),
        title: document.getElementById("title1"),
        portrait: document.getElementById("portrait1"),
        combo: document.getElementById("combo1"),
        ready: document.getElementById("ready1"),
        pips: [1, 2].map(i => document.getElementById(`pip1-${i}`))
      },
      2: {
        hp: document.getElementById("hpFill2"),
        ghost: document.getElementById("hpGhost2"),
        meter: document.getElementById("meterFill2"),
        name: document.getElementById("name2"),
        title: document.getElementById("title2"),
        portrait: document.getElementById("portrait2"),
        combo: document.getElementById("combo2"),
        ready: document.getElementById("ready2"),
        pips: [1, 2].map(i => document.getElementById(`pip2-${i}`))
      }
    };
    this.bannerEl = document.getElementById("banner");
    this.timerEl = document.getElementById("timer");
    this.roundEl = document.getElementById("roundLabel");
    this.arenaEl = document.getElementById("arenaLabel");
    this.resultEl = document.getElementById("resultPanel");
    this.lastHp = { 1: 1, 2: 1 };
  }

  setNames(p1, p2) {
    this.el[1].name.textContent = p1.name;
    this.el[1].title.textContent = charTitle(p1.id, p1.title);
    this.el[2].name.textContent = p2.name;
    this.el[2].title.textContent = charTitle(p2.id, p2.title);
    this.el[1].portrait.src = p1.face || p1.image;
    this.el[2].portrait.src = p2.face || p2.image;
    document.getElementById("hudRoot").style.setProperty("--c1", "#" + p1.palette.accent.toString(16).padStart(6, "0"));
    document.getElementById("hudRoot").style.setProperty("--c2", "#" + p2.palette.accent.toString(16).padStart(6, "0"));
    this.side1 = p1;
    this.side2 = p2;
  }

  setPortraits() {}

  setArena(name, sub) {
    if (this.arenaEl) this.arenaEl.textContent = `${name} — ${sub}`;
  }

  setRound(round, w1, w2) {
    this.roundEl.textContent = `${t("banner.round")} ${round}`;
    [1, 2].forEach(side => {
      const wins = side === 1 ? w1 : w2;
      this.el[side].pips.forEach((pip, idx) => {
        pip.classList.toggle("on", idx < wins);
      });
    });
  }

  setTimer(t) {
    if (this.timerEl.textContent !== String(t)) this.timerEl.textContent = t;
    this.timerEl.classList.toggle("danger", t <= 10);
  }

  updateHP(p1, p2, force = false) {
    const now = { 1: Math.max(0, p1.hp / p1.maxHp), 2: Math.max(0, p2.hp / p2.maxHp) };
    [1, 2].forEach(side => {
      const v = now[side];
      this.el[side].hp.style.width = (v * 100) + "%";
      if (v < this.lastHp[side]) this.ghostDelay[side] = 0.55;
      this.lastHp[side] = v;
      if (force) {
        this.ghost[side] = v;
        this.el[side].ghost.style.width = (v * 100) + "%";
      }
      this.el[side].hp.classList.toggle("low", v < 0.3);
    });
  }

  tickGhost(dt) {
    [1, 2].forEach(side => {
      this.ghostDelay[side] = Math.max(0, this.ghostDelay[side] - dt);
      if (this.ghostDelay[side] <= 0 && this.ghost[side] > this.lastHp[side]) {
        this.ghost[side] = Math.max(this.lastHp[side], this.ghost[side] - dt * 0.55);
        this.el[side].ghost.style.width = (this.ghost[side] * 100) + "%";
      }
    });
  }

  setMeter(p1, p2, force = false) {
    const m1 = p1.meter, m2 = p2.meter;
    if (force || this._m1 !== m1) {
      this.el[1].meter.style.width = m1 + "%";
      this.el[1].ready.classList.toggle("on", m1 >= 100);
      this._m1 = m1;
    }
    if (force || this._m2 !== m2) {
      this.el[2].meter.style.width = m2 + "%";
      this.el[2].ready.classList.toggle("on", m2 >= 100);
      this._m2 = m2;
    }
  }

  updateCombo(p1, p2, dt) {
    this.tickGhost(dt);
    [1, 2].forEach(side => {
      const e = side === 1 ? p1 : p2;
      const el = this.el[side].combo;
      if (!el) return;
      el.textContent = e.combo >= 2 ? `${e.combo} ${t("unit.hits").toUpperCase()}` : "";
      el.classList.toggle("show", e.combo >= 2);
    });
  }

  hitSpark(side, combo) {
    const el = this.el[side].combo;
    if (!el) return;
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }

  banner(text, cls, dur) {
    const b = this.bannerEl;
    b.textContent = text;
    b.className = "banner " + cls;
    void b.offsetWidth;
    b.classList.add("show");
    clearTimeout(this._bt);
    this._bt = setTimeout(() => b.classList.remove("show"), dur);
  }

  superFlash(side, char) {
    const el = document.getElementById("superFlash");
    el.style.setProperty("--flash", "#" + char.palette.accent.toString(16).padStart(6, "0"));
    el.classList.remove("on");
    void el.offsetWidth;
    el.classList.add("on");
    document.body.classList.add("shake-on");
    setTimeout(() => document.body.classList.remove("shake-on"), 320);
  }

  showUltra(char, tag) {
    const layer = document.getElementById("ultraLayer");
    if (!layer) return;
    const hex = "#" + char.palette.accent.toString(16).padStart(6, "0");
    layer.style.setProperty("--ultra", hex);
    const small = layer.querySelector(".ultra-name small");
    const strong = layer.querySelector(".ultra-name strong");
    if (small) small.textContent = `${tag} · ${char.name}`;
    if (strong) strong.textContent = moveLabel(char.id, "special", char.special.name);
    layer.classList.add("on");
  }

  hideUltra() {
    const layer = document.getElementById("ultraLayer");
    if (layer) layer.classList.remove("on");
  }

  ultraHitFlash() {
    const f = document.getElementById("ultraFlash");
    if (!f) return;
    f.classList.remove("hit");
    void f.offsetWidth;
    f.classList.add("hit");
  }

  hideResult() {
    this.resultEl.classList.remove("show");
  }

  showResult(char, win, onRematch, onExit, label) {
    document.getElementById("resultPortrait").src = char.image;
    document.getElementById("resultName").textContent = char.name;
    document.getElementById("resultText").textContent = label || (win ? "MAÇI KAZANDIN" : "MAÇI KAYBETTİN");
    document.getElementById("resultText").className = win ? "win" : "lose";
    document.getElementById("rematchBtn").onclick = () => { this.resultEl.classList.remove("show"); onRematch(); };
    document.getElementById("exitBtn").onclick = () => { this.resultEl.classList.remove("show"); onExit(); };
    this.resultEl.classList.add("show");
    this.banner("MAÇ BİTTİ", "ko", 1800);
  }

  // ————————————————————— DURAKLATMA / FATALITY EKRANI —————————————————————
  showPause(game) {
    document.getElementById("pauseName1").textContent = game.p1.char.name;
    document.getElementById("pauseName2").textContent = game.p2.char.name;
    document.getElementById("pauseScore").textContent = `${game.p1.wins} - ${game.p2.wins}`;
    document.getElementById("pausePanel").classList.add("show");
    document.getElementById("hudRoot").classList.add("dimmed");
  }

  hidePause() {
    document.getElementById("pausePanel").classList.remove("show");
    document.getElementById("hudRoot").classList.remove("dimmed");
  }

  showFatality(winnerChar, loserChar, f) {
    const panel = document.getElementById("fatalityPanel");
    const keys = document.getElementById("fatalityKeys");
    panel.style.setProperty("--fat", "#" + winnerChar.palette.accent.toString(16).padStart(6, "0"));
    keys.innerHTML = "";
    const padMap = { J: "□", K: "△", L: "○" };
    const usePad = document.body.classList.contains("ps-mode");
    f.keys.forEach((k, i) => {
      const el = document.createElement("span");
      el.className = "fkey";
      el.dataset.index = i;
      el.textContent = usePad && padMap[k] ? padMap[k] : k;
      keys.appendChild(el);
    });
    document.getElementById("fatalityMove").textContent = `${winnerChar.name} · ${moveLabel(winnerChar.id, "fatality", f.name)}`;
    const dots = panel.querySelectorAll(".fatality-progress i");
    dots.forEach(d => d.classList.remove("on"));
    panel.classList.add("show");
  }

  fatalityProgress(done, total) {
    const panel = document.getElementById("fatalityPanel");
    panel.querySelectorAll(".fkey").forEach((el, i) => el.classList.toggle("hit", i < done));
    panel.querySelectorAll(".fatality-progress i").forEach((d, i) => d.classList.toggle("on", i < done));
    panel.classList.remove("pulse");
    void panel.offsetWidth;
    panel.classList.add("pulse");
  }

  hideFatality() {
    document.getElementById("fatalityPanel").classList.remove("show");
  }

  setControlBadge(text, id) {
    const el = document.getElementById("padBadge");
    if (!el) return;
    if (!text) { el.classList.add("hidden"); el.removeAttribute("title"); return; }
    el.classList.remove("hidden");
    el.title = id || "";
  }

  toast(text, ms = 2400) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove("show"), ms);
  }

  bindTouch(down, up) {
    document.querySelectorAll("[data-key]").forEach(btn => {
      const k = btn.dataset.key;
      const press = ev => { ev.preventDefault(); btn.classList.add("active"); down(k === "SPACE" ? " " : k); };
      const release = ev => { ev.preventDefault(); btn.classList.remove("active"); up(k === "SPACE" ? " " : k); };
      btn.addEventListener("pointerdown", press);
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointercancel", release);
      btn.addEventListener("pointerleave", release);
    });
  }
}
