// RAGE ARENA — KOMUT PANOSU
import { t as tr, charTitle, moveLabel } from "./i18n.js";

// Karaktere özel kombo, fatality ve temel hareketleri tek yerde toplar.

const PS = {
  light: "□", kick: "△", special: "R1", block: "○", dash: "R2",
  jump: "✕", crouch: "↓", move: "STICK",
  fat: { J: "□", K: "△", L: "○" }
};

const KB = {
  light: "J", kick: "K", special: "L", block: "BOŞLUK", dash: "SHIFT",
  jump: "W", crouch: "S", move: "A / D",
  fat: { J: "J", K: "K", L: "L" }
};

export function effectLabel(key) {
  return tr("effect." + (key || "none"));
}

export function glyph(key, ps) {
  const t = ps ? PS : KB;
  if (t.fat && t.fat[key]) return t.fat[key];
  return key;
}

export function comboGlyphs(char, ps) {
  const t = ps ? PS : KB;
  const keys = (char.combo && char.combo.keys) || ["light", "kick"];
  return keys.map(k => t[k] || String(k).toUpperCase());
}

export function fatalityGlyphs(char, ps) {
  const f = char.fatality || { keys: ["J", "K"] };
  const t = ps ? PS : KB;
  return f.keys.map(k => (t.fat && t.fat[k]) || k);
}

function chips(list) {
  return list.map(k => `<b class="key-chip">${k}</b>`).join('<span class="key-plus">+</span>');
}

export function moveCard(char, slot, ps) {
  const t = ps ? PS : KB;
  const combo = char.combo || { name: "KOMBO", desc: "", effect: "none", cost: 20, hits: 3 };
  const fat = char.fatality || { name: "FATALITY", desc: "" };
  const accent = "#" + (char.palette ? char.palette.accent.toString(16).padStart(6, "0") : "ff8844");
  return `
  <article class="board-card" style="--acc:${accent}">
    <header class="board-head">
      <img src="${char.image}" alt="${char.name}">
      <div>
        <span class="board-slot">P${slot}</span>
        <h3>${char.name}</h3>
        <p>${charTitle(char.id, char.title)}</p>
      </div>
    </header>

    <div class="board-row">
      <span class="board-label">${tr("board.special")}</span>
      <div class="board-move">
        <strong>${moveLabel(char.id, "special", char.special.name)}</strong>
        <span class="board-keys">${chips([t.special])}</span>
        <small>${char.special.desc}</small>
      </div>
    </div>

    <div class="board-row combo">
      <span class="board-label">${tr("board.comboShort")}</span>
      <div class="board-move">
        <strong>${moveLabel(char.id, "combo", combo.name)}</strong>
        <span class="board-keys">${chips(comboGlyphs(char, ps))}</span>
        <small>${combo.desc} · ${effectLabel(combo.effect)} · ${combo.hits} ${tr("unit.hits")} · ${combo.cost || 20} ${tr("unit.energy")}</small>
      </div>
    </div>

    <div class="board-row fatality">
      <span class="board-label">${tr("board.fatality")}</span>
      <div class="board-move">
        <strong>${moveLabel(char.id, "fatality", fat.name)}</strong>
        <span class="board-keys">${chips(fatalityGlyphs(char, ps))}</span>
        <small>${fat.desc}</small>
      </div>
    </div>

    <div class="board-row base">
      <span class="board-label">${tr("board.base")}</span>
      <div class="board-move small-grid">
        <span><b class="key-chip">${tr("unit.stick")}</b> ${tr("move.walk")}</span>
        <span><b class="key-chip">${t.jump}</b> ${tr("move.jump")}</span>
        <span><b class="key-chip">${t.crouch}</b> ${tr("move.crouch")}</span>
        <span><b class="key-chip">${t.block}</b> ${tr("move.block")}</span>
        <span><b class="key-chip">${t.dash}</b> ${tr("move.dash")}</span>
        <span><b class="key-chip">${t.block}</b>+<b class="key-chip">${t.light}</b> ${tr("move.throw")}</span>
      </div>
    </div>
  </article>`;
}

export function fillBoard(container, chars, ps) {
  if (!container) return;
  container.innerHTML = chars.map((c, i) => moveCard(c, i + 1, ps)).join("");
}
