// RAGE ARENA — menü akışı
import * as THREE from "three";
import { CHARACTERS, CHARACTER_MAP } from "./characters.js";
import { ARENAS, ARENA_MAP } from "./arenas.js";
import { FightGame } from "./game.js";
import { fillBoard } from "./moves.js";
import { initLang, setLang, getLang, applyI18n, t, charTitle, elLabel, moveLabel, arenaLabel, arenaSubLabel } from "./i18n.js";
import { menuMusic } from "./music.js";

CHARACTERS.forEach(c => {
  c.image = `assets/characters/${c.id}.jpg`;
  c.face = `assets/characters/face/${c.id}.jpg`;
});

const state = {
  mode: "1p",
  difficulty: "normal",
  p1: "rex",
  p2: "volt",
  activeSlot: 1,
  arena: "cehennem",
  controls: "klavye"
};

const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

// ————————— KADRO IZGARASI —————————
const rosterGrid = $("#rosterGrid");

const randomRoster = document.createElement("button");
randomRoster.className = "roster-card random";
randomRoster.dataset.id = "random";
randomRoster.innerHTML = `
  <span class="rc-tag" data-i18n="random.tag">SÜRPRİZ</span>
  <span class="rc-slot-hint" id="randomSlotHint">P1</span>
  <span class="rc-name" data-i18n="random.name">RASTGELE</span>
`;
randomRoster.addEventListener("click", () => spinSelect("char", state.activeSlot));
rosterGrid.appendChild(randomRoster);

CHARACTERS.forEach(c => {
  const btn = document.createElement("button");
  btn.className = "roster-card";
  btn.dataset.id = c.id;
  btn.innerHTML = `
    <img src="${c.image}" alt="${c.name}">
    <span class="rc-tag">${elLabel(c.element)}</span>
    <span class="rc-name">${c.name}</span>
  `;
  btn.addEventListener("click", () => selectCharacter(c.id));
  rosterGrid.appendChild(btn);
});

// ————————— ARENA IZGARASI —————————
const arenaGrid = $("#arenaGrid");

const randomArena = document.createElement("button");
randomArena.className = "arena-card random";
randomArena.dataset.id = "random";
randomArena.innerHTML = `
  <span class="ac-tag" data-i18n="random.tag">SÜRPRİZ</span>
  <span class="ac-body"><strong data-i18n="random.arena">RASTGELE ARENA</strong><small data-i18n="random.arenaSub">Şansına ne çıkarsa</small></span>
`;
randomArena.addEventListener("click", () => spinSelect("arena"));
arenaGrid.appendChild(randomArena);

ARENAS.forEach(a => {
  const btn = document.createElement("button");
  btn.className = "arena-card";
  btn.dataset.id = a.id;
  btn.innerHTML = `
    <img src="assets/arenas/${a.id}.jpg" alt="${a.name}">
    <span class="ac-tag">${a.tag}</span>
    <span class="ac-body"><strong>${arenaLabel(a.id, a.name)}</strong><small>${arenaSubLabel(a.id, a.subtitle)}</small></span>
  `;
  btn.addEventListener("click", () => selectArena(a.id));
  arenaGrid.appendChild(btn);
});

// ————————— RASTGELE SEÇİM ANİMASYONU —————————
let spinLock = false;

function spinSelect(kind, slot) {
  if (spinLock) return;
  const isChar = kind === "char";
  const cards = isChar
    ? Array.from(rosterGrid.querySelectorAll(".roster-card")).filter(c => !c.classList.contains("random"))
    : Array.from(arenaGrid.querySelectorAll(".arena-card")).filter(c => !c.classList.contains("random"));
  if (!cards.length) return;

  // yalnızca seçili oyuncu için çekiliş yapılır
  const pickSlot = isChar ? Number(slot || state.activeSlot) : 0;
  const currentId = isChar ? (pickSlot === 1 ? state.p1 : state.p2) : state.arena;
  const otherId = isChar ? (pickSlot === 1 ? state.p2 : state.p1) : null;
  const pool = cards.filter(c => c.dataset.id !== otherId);
  const target = pool[Math.floor(Math.random() * pool.length)];

  spinLock = true;
  const startBtn = $("#startBtn");
  startBtn.classList.add("locked");

  const total = isChar ? 5000 : 3400;
  const t0 = performance.now();
  let idx = Math.max(0, cards.findIndex(c => c.dataset.id === currentId));
  let prev = null;
  let lastStep = -1;

  const clear = () => {
    cards.forEach(c => c.classList.remove("scan"));
    if (prev) prev.classList.remove("scan");
  };

  const step = () => {
    const elapsed = performance.now() - t0;
    const p = Math.min(1, elapsed / total);
    if (prev) prev.classList.remove("scan");
    idx = (idx + 1) % cards.length;
    prev = cards[idx];
    prev.classList.add("scan");

    if (p < 1) {
      setTimeout(step, 42 + 290 * Math.pow(p, 2.7));
      return;
    }

    clear();
    target.classList.add("scan", "spin-hit");
    if (isChar) setCharacter(pickSlot, target.dataset.id);
    else selectArena(target.dataset.id);
    setTimeout(() => target.classList.remove("spin-hit"), 700);
    setTimeout(() => {
      target.classList.remove("scan");
      startBtn.classList.remove("locked");
      spinLock = false;
    }, 520);
  };
  step();
}

// ————————— SEÇİM —————————
function setCharacter(slot, id) {
  if (Number(slot) === 1) state.p1 = id;
  else state.p2 = id;
  renderSelection();
  updateRandomHint();
}

function selectCharacter(id) {
  setCharacter(state.activeSlot, id);
  state.activeSlot = state.activeSlot === 1 ? 2 : 1;
  renderSlotButtons();
  updateRandomHint();
}

function updateRandomHint() {
  const hint = $("#randomSlotHint");
  if (hint) hint.textContent = `P${state.activeSlot}`;
}

function renderSelection() {
  $$(".roster-card").forEach(el => {
    el.classList.toggle("p1", el.dataset.id === state.p1);
    el.classList.toggle("p2", el.dataset.id === state.p2);
  });
  renderSide(1, CHARACTER_MAP[state.p1]);
  renderSide(2, CHARACTER_MAP[state.p2]);
  $("#vsName1").textContent = CHARACTER_MAP[state.p1].name;
  $("#vsName2").textContent = CHARACTER_MAP[state.p2].name;

  // slot 2 aynı karakteri seçerse uyar
  const same = state.p1 === state.p2;
  $("#card2").style.opacity = same ? "0.45" : "1";
}

function renderSide(slot, c) {
  $(`#cardImg${slot}`).src = c.image;
  $(`#cardName${slot}`).textContent = c.name;
  $(`#cardTitle${slot}`).textContent = charTitle(c.id, c.title);
  $(`#cardSpecial${slot}`).textContent = moveLabel(c.id, "special", c.special.name);

  const box = $(`#cardStats${slot}`);
  box.innerHTML = "";
  const rows = [
    [t("stat.pow"), c.stats.guc],
    [t("stat.spd"), c.stats.hiz],
    [t("stat.def"), c.stats.savunma]
  ];
  rows.forEach(([label, val]) => {
    const row = document.createElement("div");
    row.className = "stat-row";
    row.innerHTML = `<span>${label}</span><div class="stat-bar">${
      Array.from({ length: 10 }, (_, i) => `<i class="${i < val ? "on" : ""}"></i>`).join("")
    }</div>`;
    box.appendChild(row);
  });
}

function selectArena(id) {
  state.arena = id;
  $$(".arena-card").forEach(el => el.classList.toggle("active", el.dataset.id === id && id !== "random"));
  const a = ARENA_MAP[id];
  $("#arenaDesc").textContent = a.desc;
  $("#vsArena").textContent = arenaLabel(a.id, a.name);
  const pv = $("#arenaPreview");
  if (pv) {
    pv.src = a.image;
    $("#arenaPreviewName").textContent = arenaLabel(a.id, a.name);
    $("#arenaPreviewSub").textContent = arenaSubLabel(a.id, a.subtitle);
  }
}

function renderSlotButtons() {
  $$(".slot-btn").forEach(b => b.classList.toggle("active", Number(b.dataset.slot) === state.activeSlot));
}

$$(".slot-btn").forEach(b => {
  b.addEventListener("click", () => {
    state.activeSlot = Number(b.dataset.slot);
    renderSlotButtons();
    updateRandomHint();
  });
});

// ————————— MOD & ZORLUK —————————
$$(".mode-card").forEach(b => {
  b.addEventListener("click", () => {
    state.mode = b.dataset.mode;
    $$(".mode-card").forEach(x => x.classList.toggle("active", x === b));
    $("#difficultyBox").style.opacity = state.mode === "1p" ? "1" : "0.35";
    $("#difficultyBox").style.pointerEvents = state.mode === "1p" ? "auto" : "none";
  });
});

$$("#controlsBox button").forEach(b => {
  b.addEventListener("click", () => {
    state.controls = b.dataset.ctrl;
    $$("#controlsBox button").forEach(x => x.classList.toggle("active", x === b));
    document.body.classList.toggle("ps-mode", state.controls === "playstation");
    $$('[data-glyph]').forEach(el => {
      el.textContent = state.controls === "playstation" ? el.dataset.glyph : el.dataset.key;
    });
  });
});

$$("#difficultyBox .pills button").forEach(b => {
  b.addEventListener("click", () => {
    state.difficulty = b.dataset.diff;
    $$("#difficultyBox .pills button").forEach(x => x.classList.toggle("active", x === b));
  });
});

// ————————— OYUN BAŞLAT —————————
let game = null;

function startMatch() {
  if (spinLock) return;
  menuMusic.stop(0.6);
  if (state.p1 === state.p2) {
    // aynı karakter seçildiyse ikinci oyuncu için sıradaki savaşçıyı al
    const idx = CHARACTERS.findIndex(c => c.id === state.p2);
    state.p2 = CHARACTERS[(idx + 1) % CHARACTERS.length].id;
    renderSelection();
  }

  const config = {
    p1: CHARACTER_MAP[state.p1],
    p2: CHARACTER_MAP[state.p2],
    arena: ARENA_MAP[state.arena],
    mode: state.mode,
    difficulty: state.difficulty,
    controls: state.controls
  };

  $("#menuScreen").classList.add("hidden");
  $("#gameScreen").classList.remove("hidden");
  $("#helpPanel").classList.add("hidden");

  if (game) game.dispose();
  const stage = $("#stage");
  stage.innerHTML = "";
  game = new FightGame({
    THREE,
    container: stage,
    config,
    onExit: exitMatch,
    onRematch: () => {
      exitMatch();
      startMatch();
    }
  });
}

function exitMatch() {
  if (game) {
    game.dispose();
    game = null;
  }
  $("#stage").innerHTML = "";
  $("#gameScreen").classList.add("hidden");
  $("#menuScreen").classList.remove("hidden");
  if (musicOn) menuMusic.start();
}

// ————————— KOL İLE MENÜ —————————
// zone: "roster" | "arena" | "mode"
const menuPad = { prev: {}, focus: 0, zone: "roster", arenaFocus: 0, modeFocus: 0 };

function menuRumble(strong = 0.25, ms = 60, padArg) {
  const pad = padArg || (navigator.getGamepads ? Array.from(navigator.getGamepads()).find(p => p && p.connected) : null);
  try {
    const act = pad && (pad.vibrationActuator || (pad.hapticActuators && pad.hapticActuators[0]));
    if (act && typeof act.playEffect === "function") {
      act.playEffect("dual-rumble", { startDelay: 0, duration: ms, weakMagnitude: Math.min(1, strong * 0.7), strongMagnitude: Math.min(1, strong) }).catch(() => {});
    } else if (act && typeof act.pulse === "function") act.pulse(strong, ms);
  } catch (e) { /* yoksay */ }
  try { if (navigator.vibrate) navigator.vibrate(Math.min(60, ms)); } catch (e) { /* yoksay */ }
}

function menuPadTick() {
  if (!navigator.getGamepads) return;
  const pad = Array.from(navigator.getGamepads()).find(p => p && p.connected);
  if (!pad) return;

  const b = pad.buttons;
  const ax = pad.axes || [0, 0];
  const pressed = i => !!(b[i] && (b[i].pressed || b[i].value > 0.4));
  const edge = i => pressed(i) && !menuPad.prev[i];
  const syncPrev = () => { for (let i = 0; i < b.length; i++) menuPad.prev[i] = pressed(i); };

  // maç ekranı açıksa kol kontrolü oyunun içinde
  if (!document.getElementById("gameScreen").classList.contains("hidden")) { syncPrev(); return; }
  if (spinLock) { syncPrev(); return; }

  const openEl = id => { const el = document.getElementById(id); return el && !el.classList.contains("hidden") ? el : null; };
  const modal = openEl("galleryModal") || openEl("controlsModal") || openEl("moveBoard");
  const help = openEl("helpPanel");

  // — AÇIK PENCERE / PANEL: sadece kaydır ve kapat —
  if (modal || help) {
    const panel = modal || help;
    const scroller = panel.querySelector(".modal-body, .board-grid, .gal-grid, .gallery-grid") || panel;
    const step = 140;
    if (pressed(13) || ax[1] > 0.6) { if (!menuPad.scrollDown) { scroller.scrollTop += step; menuPad.scrollDown = true; } }
    else menuPad.scrollDown = false;
    if (pressed(12) || ax[1] < -0.6) { if (!menuPad.scrollUp) { scroller.scrollTop -= step; menuPad.scrollUp = true; } }
    else menuPad.scrollUp = false;
    if (edge(1) || edge(0) || edge(9)) {
      const c = panel.querySelector(".modal-close");
      if (c) c.click();
      else if (help) $("#helpBtn").click();
    }
    syncPrev();
    return;
  }

  const cards = Array.from(rosterGrid.querySelectorAll(".roster-card:not(.random)"));
  const arenas = Array.from(arenaGrid.querySelectorAll(".arena-card:not(.random)"));
  const modes = Array.from(document.querySelectorAll(".mode-card"));
  if (!cards.length) { syncPrev(); return; }

  // L1/R1 ile bölge değiştir: roster ↔ arena ↔ mode
  if (edge(4)) {
    menuPad.zone = menuPad.zone === "roster" ? "arena" : menuPad.zone === "arena" ? "mode" : "roster";
    menuRumble(0.25, 50, pad);
    cards.forEach(c => c.classList.remove("scan"));
    arenas.forEach(c => c.classList.remove("scan"));
    modes.forEach(c => c.classList.remove("scan"));
  }
  if (edge(5)) {
    menuPad.zone = menuPad.zone === "roster" ? "mode" : menuPad.zone === "mode" ? "arena" : "roster";
    menuRumble(0.25, 50, pad);
    cards.forEach(c => c.classList.remove("scan"));
    arenas.forEach(c => c.classList.remove("scan"));
    modes.forEach(c => c.classList.remove("scan"));
  }

  const clearScan = () => {
    cards.forEach(c => c.classList.remove("scan"));
    arenas.forEach(c => c.classList.remove("scan"));
    modes.forEach(c => c.classList.remove("scan"));
  };

  const moveRoster = d => {
    menuRumble(0.16, 40, pad);
    menuPad.focus = (menuPad.focus + d + cards.length) % cards.length;
    clearScan();
    cards[menuPad.focus].classList.add("scan");
    const el = cards[menuPad.focus];
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const moveArena = d => {
    if (!arenas.length) return;
    menuRumble(0.16, 40, pad);
    menuPad.arenaFocus = (menuPad.arenaFocus + d + arenas.length) % arenas.length;
    clearScan();
    arenas[menuPad.arenaFocus].classList.add("scan");
    const el = arenas[menuPad.arenaFocus];
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const moveMode = d => {
    if (!modes.length) return;
    menuRumble(0.16, 40, pad);
    menuPad.modeFocus = (menuPad.modeFocus + d + modes.length) % modes.length;
    clearScan();
    modes[menuPad.modeFocus].classList.add("scan");
  };

  const axisStep = (key, value, positive, step, threshold = 0.55) => {
    const hit = positive ? value > threshold : value < -threshold;
    if (hit && !menuPad[key]) {
      if (menuPad.zone === "arena") moveArena(step);
      else if (menuPad.zone === "mode") moveMode(step > 0 ? 1 : -1);
      else moveRoster(step);
      menuPad[key] = true;
    }
    if (!hit) menuPad[key] = false;
  };

  if (menuPad.zone === "arena") {
    if (pressed(14) && !menuPad.prev[14]) moveArena(-1);
    if (pressed(15) && !menuPad.prev[15]) moveArena(1);
    if (pressed(12) && !menuPad.prev[12]) moveArena(-4);
    if (pressed(13) && !menuPad.prev[13]) moveArena(4);
    axisStep("axL", ax[0], false, -1);
    axisStep("axR", ax[0], true, 1);
    axisStep("axU", ax[1], false, -4);
    axisStep("axD", ax[1], true, 4);
    if (edge(0)) {
      menuRumble(0.45, 90, pad);
      arenas[menuPad.arenaFocus].click();
      arenas[menuPad.arenaFocus].classList.add("scan");
    }
  } else if (menuPad.zone === "mode") {
    if (pressed(14) && !menuPad.prev[14]) moveMode(-1);
    if (pressed(15) && !menuPad.prev[15]) moveMode(1);
    axisStep("axL", ax[0], false, -1);
    axisStep("axR", ax[0], true, 1);
    if (edge(0)) {
      menuRumble(0.45, 90, pad);
      modes[menuPad.modeFocus].click();
      modes[menuPad.modeFocus].classList.add("scan");
    }
  } else {
    if (pressed(14) && !menuPad.prev[14]) moveRoster(-1);
    if (pressed(15) && !menuPad.prev[15]) moveRoster(1);
    if (pressed(12) && !menuPad.prev[12]) moveRoster(-4);
    if (pressed(13) && !menuPad.prev[13]) moveRoster(4);
    axisStep("axL", ax[0], false, -1);
    axisStep("axR", ax[0], true, 1);
    axisStep("axU", ax[1], false, -4);
    axisStep("axD", ax[1], true, 4);
    if (edge(0)) {
      menuRumble(0.45, 90, pad);
      cards[menuPad.focus].click();
      cards[menuPad.focus].classList.add("scan");
    }
  }

  // △ diğer oyuncuya geç
  if (edge(3)) {
    state.activeSlot = state.activeSlot === 1 ? 2 : 1;
    renderSlotButtons();
    updateRandomHint();
    menuRumble(0.3, 60, pad);
  }
  // □ komut panosu
  if (edge(2)) openBoard();
  // R1 kadro galerisi
  if (edge(7)) $("#rosterBtn").click();
  // R2 zorluk
  if (edge(6)) {
    const pills = $$("#difficultyBox .pills button");
    const i = Math.max(0, pills.findIndex(x => x.classList.contains("active")));
    pills[(i + 1) % pills.length].click();
    menuRumble(0.2, 40, pad);
  }
  // SELECT / share kontrol modu
  if (edge(8)) {
    const pills = $$("#controlsBox button");
    const i = Math.max(0, pills.findIndex(x => x.classList.contains("active")));
    pills[(i + 1) % pills.length].click();
  }
  // OPTIONS / START maçı başlat
  if (edge(9)) document.getElementById("startBtn").click();

  syncPrev();
}

setInterval(menuPadTick, 90);

window.addEventListener("gamepadconnected", () => {
  const b = Array.from(document.querySelectorAll("#controlsBox button")).find(x => x.dataset.ctrl === "playstation");
  if (b && !b.classList.contains("active")) b.click();
});

$("#startBtn").addEventListener("click", startMatch);
$("#exitMatchBtn").addEventListener("click", exitMatch);

// ————————— MÜZİK —————————
const musicBtn = $("#musicBtn");
let musicOn = true;
const musicLabel = () => {
  if (!musicBtn) return;
  const key = menuMusic.enabled && musicOn ? "nav.music" : "nav.musicOff";
  musicBtn.dataset.i18n = key;
  musicBtn.textContent = t(key);
  musicBtn.classList.toggle("active", !!(menuMusic.enabled && musicOn));
};
function startMenuMusic() {
  if (!musicOn) return;
  menuMusic.start();
  musicLabel();
}
if (musicBtn) {
  musicBtn.addEventListener("click", () => {
    musicOn = menuMusic.toggle();
    musicBtn.dataset.music = musicOn ? "on" : "off";
    musicLabel();
  });
}
["pointerdown", "keydown"].forEach(ev =>
  window.addEventListener(ev, () => { if (!game) startMenuMusic(); }, { once: true })
);
document.addEventListener("langchange", musicLabel);
musicLabel();

// ————————— GALERİ —————————
const galleryGrid = $("#galleryGrid");
const galleryArenaGrid = $("#galleryArenaGrid");

function renderGallery() {
  if (!galleryGrid || !galleryArenaGrid) return;
  galleryGrid.innerHTML = "";
  CHARACTERS.forEach(c => {
    const el = document.createElement("div");
    el.className = "gallery-item";
    el.innerHTML = `<img src="${c.image}" alt="${c.name}"><h4>${c.name}</h4><p>${charTitle(c.id, c.title)}</p>`;
    galleryGrid.appendChild(el);
  });
  galleryArenaGrid.innerHTML = "";
  ARENAS.forEach(a => {
    const el = document.createElement("div");
    el.className = "gallery-item wide";
    el.innerHTML = `<img src="${a.image}" alt="${a.name}"><h4>${arenaLabel(a.id, a.name)}</h4><p>${arenaSubLabel(a.id, a.subtitle)}</p>`;
    galleryArenaGrid.appendChild(el);
  });
}

renderGallery();
$("#rosterBtn").addEventListener("click", () => $("#galleryModal").classList.remove("hidden"));
$("#galleryClose").addEventListener("click", () => $("#galleryModal").classList.add("hidden"));
$("#controlsBtn").addEventListener("click", () => $("#controlsModal").classList.remove("hidden"));
$("#controlsClose").addEventListener("click", () => $("#controlsModal").classList.add("hidden"));

// ————————— İLK RENDER —————————
$("#portrait1").src = CHARACTER_MAP[state.p1].face;
$("#portrait2").src = CHARACTER_MAP[state.p2].face;
$("#resultPortrait").src = CHARACTER_MAP[state.p1].image;
renderSelection();
renderSlotButtons();
selectArena(state.arena);

// mobil kontrol panelini göster
if (window.matchMedia("(hover: none)").matches) {
  $("#touchControls").style.display = "flex";
}

// görselleri önceden yükle
[...CHARACTERS.map(c => c.image), ...CHARACTERS.map(c => c.face), ...ARENAS.map(a => `assets/arenas/${a.id}.jpg`)]
  .forEach(src => { const img = new Image(); img.src = src; });

// ————————— KOMUT PANOSU —————————
const boardEl = $("#moveBoard");
const boardGrid = $("#moveBoardGrid");

function boardChars() {
  return [CHARACTER_MAP[state.p1], CHARACTER_MAP[state.p2]];
}

function renderBoard() {
  fillBoard(boardGrid, boardChars(), state.controls === "playstation" || document.body.classList.contains("ps-mode"));
}

function openBoard() {
  renderBoard();
  boardEl.classList.remove("hidden");
}

function closeBoard() {
  boardEl.classList.add("hidden");
}

if (boardEl) {
  const topBtn = $("#moveBoardBtnTop");
  if (topBtn) topBtn.addEventListener("click", openBoard);
  const closeBtn = $("#moveBoardClose");
  if (closeBtn) closeBtn.addEventListener("click", closeBoard);
  boardEl.addEventListener("click", e => { if (e.target === boardEl) closeBoard(); });
}

$$("[data-moves]").forEach(btn => {
  btn.addEventListener("click", () => {
    const slot = Number(btn.dataset.moves);
    state.activeSlot = slot;
    renderSlotButtons();
    updateRandomHint();
    openBoard();
  });
});

$$("[data-random]").forEach(btn => {
  btn.addEventListener("click", () => {
    const slot = Number(btn.dataset.random);
    state.activeSlot = slot;
    renderSlotButtons();
    updateRandomHint();
    spinSelect("char", slot);
  });
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && boardEl && !boardEl.classList.contains("hidden")) closeBoard();
});

// kontrol modu değişince panoyu tazele
$$("#controlsBox button").forEach(b => b.addEventListener("click", () => {
  if (boardEl && !boardEl.classList.contains("hidden")) renderBoard();
}));

// ————————— EKRAN KLAVYE KISAYOLLARI —————————
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    ["galleryModal", "controlsModal"].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.classList.contains("hidden")) {
        const b = el.querySelector(".modal-close");
        if (b) b.click();
      }
    });
  }
});

updateRandomHint();

// ————————— DİL SEÇİMİ —————————
const langSwitch = $("#langSwitch");

function syncLangButtons() {
  const active = getLang();
  document.querySelectorAll(".lang-switch button").forEach(x => {
    x.classList.toggle("active", x.dataset.lang === active);
  });
}

// menü, duraklatma ve sonuç ekranlarındaki tüm dil düğmeleri
document.addEventListener("click", (e) => {
  const btn = e.target.closest && e.target.closest(".lang-switch [data-lang]");
  if (!btn) return;
  setLang(btn.dataset.lang);
  syncLangButtons();
  if (boardEl && !boardEl.classList.contains("hidden")) renderBoard();
  renderSelection();
  selectArena(state.arena);
});

document.addEventListener("langchange", () => {
  if (game && game.ui && game.ui.side1) game.ui.setNames(game.ui.side1, game.ui.side2);
  renderSelection();
  selectArena(state.arena);
  renderGallery();
  applyI18n(document);
  syncLangButtons();
});

initLang();
