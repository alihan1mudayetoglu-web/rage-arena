// RAGE ARENA — DİL / LANGUAGE / ЯЗЫК
const DICT = {
  tr: {
    "doc.title": "RAGE ARENA — Dövüş Arenası",
    tagline: "16 SAVAŞÇI · 12 ARENA · TEK ŞAMPİYON",
    "nav.music": "MÜZİK",
    "nav.musicOff": "SESSİZ",
    "nav.board": "KOMUT PANOSU",
    "nav.controls": "KONTROLLER",
    "nav.roster": "KADRO",
    "mode.title": "MOD SEÇ",
    "mode.1p": "TEK OYUNCU",
    "mode.1pSub": "Yapay zekâya karşı dövüş",
    "mode.2p": "İKİ OYUNCU",
    "mode.2pSub": "Aynı klavyede düello",
    "diff.label": "ZORLUK",
    "diff.1": "KOLAY",
    "diff.2": "NORMAL",
    "diff.3": "ZOR",
    "ctrl.label": "KONTROL",
    "ctrl.kb": "KLAVYE",
    "ctrl.ps": "PLAYSTATION",
    "ctrl.hint": "Kol takılınca otomatik algılanır",
    "fighter.title": "SAVAŞÇI SEÇ",
    "slot.1": "OYUNCU 1",
    "slot.2": "OYUNCU 2",
    "card.special": "ÖZEL",
    "card.random": "RASTGELE ⟳",
    "card.moves": "KOMUTLAR ›",
    "arena.title": "ARENA SEÇ",
    "ctrls.title": "KONTROL DÜZENİ",
    "ctrls.kb": "KLAVYE",
    "ctrls.pad": "KOL",
    "ctrls.move": "HAREKET",
    "ctrls.attack": "SALDIRI",
    "ctrls.padCard": "PLAYSTATION KOLU",
    "ctrls.p2": "P2 · MİSAFİR OYUNCU",
    "ctrls.note": "Kol takılınca oyun kendiliğinden PlayStation düzenine geçer; tuş yazıları kendiliğinden sembole döner. OPTIONS duraklatır/devam ettirir, ✕ seçer, ○ panelleri kapatır.",
    "start.fight": "SAVAŞA BAŞLA",
    "hud.special": "ÖZEL",
    "hud.ready": "HAZIR",
    "game.menu": "◀ MENÜ",
    "game.pause": "DURAKLAT",
    "game.pad": "KOL BAĞLI",
    "help.title": "KONTROLLER",
    "help.p1kb": "OYUNCU 1 — KLAVYE",
    "help.p1ps": "OYUNCU 1 — PLAYSTATION",
    "help.p2kb": "OYUNCU 2 — KLAVYE",
    "help.board": "KOMUT PANOSU",
    "help.note": "<b>Kol:</b> takınca otomatik algılanır. Menüde çapraz/çubuk gez, <b>✕</b> seç, <b>□</b> arena değiştir, <b>OPTIONS</b> maçı başlat.<br><b>Çift tuş kombosu:</b> yumruk + tekme tuşlarına aynı anda bas (20 enerji harcar).<br><b>Havada:</b> yumruk = tepeden vuruş, tekme = dalış tekmesi. <b>Eğilerek:</b> yumruk = alçak süpürme, tekme = uppercut.<br><b>Yeni:</b> zamanında blok = <b>parry</b>, blok + yumruk = <b>tutuş</b>, rakip hazırlık karesindeyken vuruş = <b>karşı vuruş</b>, duvara sıkışan rakip ekstra hasar alır.",
    "pause.tag": "MAÇ DURAKLATILDI",
    "pause.title": "MOLA",
    "pause.resume": "DEVAM ET",
    "pause.board": "KOMUT PANOSU",
    "pause.restart": "YENİDEN BAŞLAT",
    "pause.exit": "MENÜYE DÖN",
    "pause.hint": "Devam: ESC / P / OPTIONS",
    "fat.tag": "SON DARBE FIRSATI",
    "fat.hint": "Tuşlara doğru sırayla bas",
    "result.win": "MAÇI KAZANDIN",
    "result.lose": "MAÇI KAYBETTİN",
    "result.rematch": "TEKRAR",
    "result.exit": "MENÜYE DÖN",
    "gallery.title": "SAVAŞÇI KADROSU",
    "gallery.arenas": "ARENALAR",
    "ctrlModal.note": "Üç rauntluk maç. İki raunt kazanan şampiyon olur. Özel güç barı dolduğunda süper saldırı hazırdır.",
    "board.title": "KOMUT PANOSU",
    "board.sub": "Karaktere göre değişen çift tuş komboları, özel güçler ve fatality komutları",
    "board.note": "Çift tuş kombinasyonunu 0.34 saniye içinde bas. Kombolar 20 enerji harcar; enerji barı vuruşlarla dolar.",
    "board.special": "ÖZEL GÜÇ",
    "board.combo": "ÇİFT TUŞ KOMBOSU",
    "board.fatality": "FATALITY",
    "board.base": "TEMEL",
    "touch.block": "BLOK",
    "touch.punch": "YUMRUK",
    "touch.kick": "TEKME",
    "touch.special": "ÖZEL",
    "random.tag": "SÜRPRİZ",
    "random.name": "RASTGELE",
    "random.arena": "RASTGELE ARENA",
    "random.arenaSub": "Şansına ne çıkarsa",
    "stat.pow": "GÜÇ",
    "stat.spd": "HIZ",
    "stat.def": "SAVUNMA",
    "effect.breaker": "Blok kırar",
    "effect.stun": "Sersemletir",
    "effect.wall": "Duvara savurur",
    "effect.launcher": "Havaya kaldırır",
    "effect.drain": "Can emer",
    "effect.armor": "Süper zırh",
    "effect.shock": "Yavaşlatır",
    "effect.none": "Standart",
    "unit.hits": "vuruş",
    "unit.energy": "enerji",
    "unit.stick": "ÇUBUK",
    "move.walk": "yürü",
    "move.jump": "zıpla",
    "move.crouch": "eğil",
    "move.block": "blok / parry",
    "move.dash": "atılma",
    "move.throw": "tutuş",
    "board.comboShort": "ÇİFT TUŞ",
    "lang.label": "DİL",
    "banner.round": "RAUND",
    "banner.fight": "DÖVÜŞ!",
    "banner.overtime": "UZATMA RAUNDU",
    "banner.judge": "HAKEM KARARI",
    "banner.win": "KAZANDI",
    "banner.fatReady": "FATALITY HAZIR",
    "banner.parry": "PARRY!",
    "banner.guardBreak": "GUARD KIRILDI",
    "banner.juggle": "JUGGLE!",
    "banner.counter": "KARŞI VURUŞ",
    "banner.wall": "DUVARA ÇARPTI",
    "banner.launch": "HAVAYA KALDIRDI",
    "banner.throw": "TUTUŞ",
    "banner.arm": "KOL KOPTU",
    "banner.ultra": "SÜPER SALDIRI"
  },
  en: {
    "doc.title": "RAGE ARENA — Fighting Arena",
    tagline: "16 FIGHTERS · 12 ARENAS · ONE CHAMPION",
    "nav.music": "MUSIC",
    "nav.musicOff": "MUTED",
    "nav.board": "MOVE BOARD",
    "nav.controls": "CONTROLS",
    "nav.roster": "ROSTER",
    "mode.title": "CHOOSE MODE",
    "mode.1p": "SINGLE PLAYER",
    "mode.1pSub": "Fight the AI",
    "mode.2p": "TWO PLAYERS",
    "mode.2pSub": "Duel on one keyboard",
    "diff.label": "DIFFICULTY",
    "diff.1": "EASY",
    "diff.2": "NORMAL",
    "diff.3": "HARD",
    "ctrl.label": "CONTROL",
    "ctrl.kb": "KEYBOARD",
    "ctrl.ps": "PLAYSTATION",
    "ctrl.hint": "Controller is detected automatically",
    "fighter.title": "CHOOSE FIGHTER",
    "slot.1": "PLAYER 1",
    "slot.2": "PLAYER 2",
    "card.special": "SPECIAL",
    "card.random": "RANDOM ⟳",
    "card.moves": "MOVES ›",
    "arena.title": "CHOOSE ARENA",
    "ctrls.title": "CONTROL LAYOUT",
    "ctrls.kb": "KEYBOARD",
    "ctrls.pad": "PAD",
    "ctrls.move": "MOVEMENT",
    "ctrls.attack": "ATTACK",
    "ctrls.padCard": "PLAYSTATION PAD",
    "ctrls.p2": "P2 · GUEST PLAYER",
    "ctrls.note": "Plug in a controller and the game switches to PlayStation layout; key labels turn into symbols. OPTIONS pauses/resumes, ✕ selects, ○ closes panels.",
    "start.fight": "START FIGHT",
    "hud.special": "SPECIAL",
    "hud.ready": "READY",
    "game.menu": "◀ MENU",
    "game.pause": "PAUSE",
    "game.pad": "PAD LINKED",
    "help.title": "CONTROLS",
    "help.p1kb": "PLAYER 1 — KEYBOARD",
    "help.p1ps": "PLAYER 1 — PLAYSTATION",
    "help.p2kb": "PLAYER 2 — KEYBOARD",
    "help.board": "MOVE BOARD",
    "help.note": "<b>Pad:</b> detected automatically. In menus use D-pad/stick, <b>✕</b> selects, <b>□</b> changes arena, <b>OPTIONS</b> starts the match.<br><b>Double-button combo:</b> press punch + kick together (costs 20 meter).<br><b>In the air:</b> punch = overhead, kick = dive kick. <b>Crouching:</b> punch = low sweep, kick = uppercut.<br><b>New:</b> well-timed block = <b>parry</b>, block + punch = <b>throw</b>, hitting during startup = <b>counter hit</b>, cornered opponent takes extra damage.",
    "pause.tag": "MATCH PAUSED",
    "pause.title": "BREAK",
    "pause.resume": "RESUME",
    "pause.board": "MOVE BOARD",
    "pause.restart": "RESTART",
    "pause.exit": "BACK TO MENU",
    "pause.hint": "Resume: ESC / P / OPTIONS",
    "fat.tag": "FINAL BLOW WINDOW",
    "fat.hint": "Press the buttons in order",
    "result.win": "YOU WIN",
    "result.lose": "YOU LOSE",
    "result.rematch": "REMATCH",
    "result.exit": "BACK TO MENU",
    "gallery.title": "FIGHTER ROSTER",
    "gallery.arenas": "ARENAS",
    "ctrlModal.note": "Best of three rounds. Win two rounds to become champion. When the special bar is full, the super move is ready.",
    "board.title": "MOVE BOARD",
    "board.sub": "Character-specific double-button combos, specials and fatality inputs",
    "board.note": "Press the two buttons within 0.34 seconds. Combos cost 20 meter; the bar fills with hits.",
    "board.special": "SPECIAL",
    "board.combo": "DOUBLE-BUTTON COMBO",
    "board.fatality": "FATALITY",
    "board.base": "BASIC",
    "touch.block": "BLOCK",
    "touch.punch": "PUNCH",
    "touch.kick": "KICK",
    "touch.special": "SPECIAL",
    "random.tag": "SURPRISE",
    "random.name": "RANDOM",
    "random.arena": "RANDOM ARENA",
    "random.arenaSub": "Whatever luck brings",
    "stat.pow": "POWER",
    "stat.spd": "SPEED",
    "stat.def": "DEFENSE",
    "effect.breaker": "Breaks guard",
    "effect.stun": "Stuns",
    "effect.wall": "Wall bounce",
    "effect.launcher": "Launches",
    "effect.drain": "Drains health",
    "effect.armor": "Super armor",
    "effect.shock": "Slows down",
    "effect.none": "Standard",
    "unit.hits": "hits",
    "unit.energy": "meter",
    "unit.stick": "STICK",
    "move.walk": "walk",
    "move.jump": "jump",
    "move.crouch": "crouch",
    "move.block": "block / parry",
    "move.dash": "dash",
    "move.throw": "throw",
    "board.comboShort": "DOUBLE",
    "lang.label": "LANGUAGE",
    "banner.round": "ROUND",
    "banner.fight": "FIGHT!",
    "banner.overtime": "OVERTIME ROUND",
    "banner.judge": "JUDGES' DECISION",
    "banner.win": "WINS",
    "banner.fatReady": "FATALITY READY",
    "banner.parry": "PARRY!",
    "banner.guardBreak": "GUARD BREAK",
    "banner.juggle": "JUGGLE!",
    "banner.counter": "COUNTER HIT",
    "banner.wall": "WALL SLAM",
    "banner.launch": "LAUNCHED",
    "banner.throw": "THROW",
    "banner.arm": "ARM TORN OFF",
    "banner.ultra": "SUPER MOVE"
  },
  ru: {
    "doc.title": "RAGE ARENA — Боевая арена",
    tagline: "16 БОЙЦОВ · 12 АРЕН · ОДИН ЧЕМПИОН",
    "nav.music": "МУЗЫКА",
    "nav.musicOff": "БЕЗ ЗВУКА",
    "nav.board": "ПАНЕЛЬ ПРИЁМОВ",
    "nav.controls": "УПРАВЛЕНИЕ",
    "nav.roster": "СОСТАВ",
    "mode.title": "ВЫБОР РЕЖИМА",
    "mode.1p": "ОДИН ИГРОК",
    "mode.1pSub": "Бой против ИИ",
    "mode.2p": "ДВА ИГРОКА",
    "mode.2pSub": "Дуэль на одной клавиатуре",
    "diff.label": "СЛОЖНОСТЬ",
    "diff.1": "ЛЕГКО",
    "diff.2": "НОРМА",
    "diff.3": "СЛОЖНО",
    "ctrl.label": "УПРАВЛЕНИЕ",
    "ctrl.kb": "КЛАВИАТУРА",
    "ctrl.ps": "PLAYSTATION",
    "ctrl.hint": "Геймпад определяется автоматически",
    "fighter.title": "ВЫБОР БОЙЦА",
    "slot.1": "ИГРОК 1",
    "slot.2": "ИГРОК 2",
    "card.special": "ОСОБОЕ",
    "card.random": "СЛУЧАЙНО ⟳",
    "card.moves": "ПРИЁМЫ ›",
    "arena.title": "ВЫБОР АРЕНЫ",
    "ctrls.title": "СХЕМА УПРАВЛЕНИЯ",
    "ctrls.kb": "КЛАВИАТУРА",
    "ctrls.pad": "ГЕЙМПАД",
    "ctrls.move": "ДВИЖЕНИЕ",
    "ctrls.attack": "АТАКА",
    "ctrls.padCard": "ГЕЙМПАД PLAYSTATION",
    "ctrls.p2": "P2 · ВТОРОЙ ИГРОК",
    "ctrls.note": "Подключите геймпад — игра переключится на схему PlayStation, а названия клавиш станут символами. OPTIONS пауза/продолжить, ✕ выбор, ○ закрыть панель.",
    "start.fight": "НАЧАТЬ БОЙ",
    "hud.special": "ОСОБОЕ",
    "hud.ready": "ГОТОВО",
    "game.menu": "◀ МЕНЮ",
    "game.pause": "ПАУЗА",
    "game.pad": "ГЕЙМПАД",
    "help.title": "УПРАВЛЕНИЕ",
    "help.p1kb": "ИГРОК 1 — КЛАВИАТУРА",
    "help.p1ps": "ИГРОК 1 — PLAYSTATION",
    "help.p2kb": "ИГРОК 2 — КЛАВИАТУРА",
    "help.board": "ПАНЕЛЬ ПРИЁМОВ",
    "help.note": "<b>Геймпад:</b> определяется автоматически. В меню — крестовина/стик, <b>✕</b> выбор, <b>□</b> смена арены, <b>OPTIONS</b> начало боя.<br><b>Комбинация двух кнопок:</b> удар + нога одновременно (20 энергии).<br><b>В воздухе:</b> удар = сверху, нога = падающий удар. <b>В приседе:</b> удар = подсечка, нога = апперкот.<br><b>Новое:</b> блок вовремя = <b>парирование</b>, блок + удар = <b>бросок</b>, удар во время замаха = <b>встречный удар</b>, у стены урон выше.",
    "pause.tag": "БОЙ ПРИОСТАНОВЛЕН",
    "pause.title": "ПАУЗА",
    "pause.resume": "ПРОДОЛЖИТЬ",
    "pause.board": "ПАНЕЛЬ ПРИЁМОВ",
    "pause.restart": "ЗАНОВО",
    "pause.exit": "В МЕНЮ",
    "pause.hint": "Продолжить: ESC / P / OPTIONS",
    "fat.tag": "ШАНС НА ФИНАЛ",
    "fat.hint": "Нажимайте кнопки по порядку",
    "result.win": "ВЫ ПОБЕДИЛИ",
    "result.lose": "ВЫ ПРОИГРАЛИ",
    "result.rematch": "ЕЩЁ РАЗ",
    "result.exit": "В МЕНЮ",
    "gallery.title": "СОСТАВ БОЙЦОВ",
    "gallery.arenas": "АРЕНЫ",
    "ctrlModal.note": "Бой до трёх раундов. Победа в двух раундах делает вас чемпионом. Когда шкала особой силы полна, суперудар готов.",
    "board.title": "ПАНЕЛЬ ПРИЁМОВ",
    "board.sub": "Комбинации из двух кнопок, особые приёмы и фаталити для каждого бойца",
    "board.note": "Нажмите две кнопки в течение 0.34 секунды. Комбинации стоят 20 энергии; шкала заполняется ударами.",
    "board.special": "ОСОБЫЙ ПРИЁМ",
    "board.combo": "КОМБИНАЦИЯ ДВУХ КНОПОК",
    "board.fatality": "ФАТАЛИТИ",
    "board.base": "БАЗОВЫЕ",
    "touch.block": "БЛОК",
    "touch.punch": "УДАР",
    "touch.kick": "НОГА",
    "touch.special": "ОСОБОЕ",
    "random.tag": "СЮРПРИЗ",
    "random.name": "СЛУЧАЙНО",
    "random.arena": "СЛУЧАЙНАЯ АРЕНА",
    "random.arenaSub": "Что выпадет",
    "stat.pow": "СИЛА",
    "stat.spd": "СКОРОСТЬ",
    "stat.def": "ЗАЩИТА",
    "effect.breaker": "Ломает блок",
    "effect.stun": "Оглушает",
    "effect.wall": "Отбрасывает к стене",
    "effect.launcher": "Подбрасывает",
    "effect.drain": "Забирает HP",
    "effect.armor": "Суперброня",
    "effect.shock": "Замедляет",
    "effect.none": "Обычный",
    "unit.hits": "удара",
    "unit.energy": "энергии",
    "unit.stick": "СТИК",
    "move.walk": "идти",
    "move.jump": "прыжок",
    "move.crouch": "присед",
    "move.block": "блок / парирование",
    "move.dash": "рывок",
    "move.throw": "бросок",
    "board.comboShort": "ДВЕ КНОПКИ",
    "lang.label": "ЯЗЫК",
    "banner.round": "РАУНД",
    "banner.fight": "БОЙ!",
    "banner.overtime": "ДОП. РАУНД",
    "banner.judge": "РЕШЕНИЕ СУДЕЙ",
    "banner.win": "ПОБЕДИЛ",
    "banner.fatReady": "ФАТАЛИТИ ГОТОВО",
    "banner.parry": "ПАРИРОВАНИЕ!",
    "banner.guardBreak": "ЗАЩИТА СЛОМАНА",
    "banner.juggle": "ДЖАГГЛ!",
    "banner.counter": "ВСТРЕЧНЫЙ УДАР",
    "banner.wall": "УДАР О СТЕНУ",
    "banner.launch": "ПОДБРОШЕН",
    "banner.throw": "БРОСОК",
    "banner.arm": "РУКА ОТОРВАНА",
    "banner.ultra": "СУПЕРУДАР"
  }
};

const TITLES = {
  en: {
    rex: "FLAME FIST", kai: "ICE MASTER", brutus: "STONE WALL", volt: "LIGHTNING GIRL",
    akuma: "SHADOW", nova: "COSMIC CRIMSON", titan: "IRON TOWER", zero: "VOID",
    kira: "TWIN BLADE", gor: "MAGMA GIANT", sena: "WIND NUN", nyx: "NIGHT WITCH",
    azra: "SAND QUEEN", orion: "ORBIT COMMANDER", onyx: "CRYSTAL FACE", raze: "ACID MASTER"
  },
  ru: {
    rex: "ОГНЕННЫЙ КУЛАК", kai: "МАСТЕР ЛЬДА", brutus: "КАМЕННАЯ СТЕНА", volt: "ДЕВУШКА-МОЛНИЯ",
    akuma: "ТЕНЬ", nova: "КОСМИЧЕСКИЙ БАГРЯНЕЦ", titan: "ЖЕЛЕЗНАЯ БАШНЯ", zero: "ПУСТОТА",
    kira: "ДВОЙНОЙ КЛИНОК", gor: "МАГМОВЫЙ ГИГАНТ", sena: "ЖРИЦА ВЕТРА", nyx: "НОЧНАЯ ВЕДЬМА",
    azra: "КОРОЛЕВА ПЕСКОВ", orion: "КОМАНДИР ОРБИТЫ", onyx: "КРИСТАЛЬНЫЙ ЛИК", raze: "МАСТЕР КИСЛОТЫ"
  }
};


// ————————— ELEMENTLER, HAREKET ADLARI, ARENALAR —————————
const ELEMENTS = {
  en: {
    "ATEŞ": "FIRE", "BUZ": "ICE", "TOPRAK": "EARTH", "ŞİMŞEK": "LIGHTNING",
    "GÖLGE": "SHADOW", "YILDIZ": "STAR", "METAL": "METAL", "ZAMAN": "TIME",
    "LAV": "LAVA", "RÜZGÂR": "WIND", "KARANLIK": "DARKNESS", "KUM": "SAND",
    "PLAZMA": "PLASMA", "KRİSTAL": "CRYSTAL", "ASİT": "ACID"
  },
  ru: {
    "ATEŞ": "ОГОНЬ", "BUZ": "ЛЁД", "TOPRAK": "ЗЕМЛЯ", "ŞİMŞEK": "МОЛНИЯ",
    "GÖLGE": "ТЕНЬ", "YILDIZ": "ЗВЕЗДА", "METAL": "МЕТАЛЛ", "ZAMAN": "ВРЕМЯ",
    "LAV": "ЛАВА", "RÜZGÂR": "ВЕТЕР", "KARANLIK": "ТЬМА", "KUM": "ПЕСОК",
    "PLAZMA": "ПЛАЗМА", "KRİSTAL": "КРИСТАЛЛ", "ASİT": "КИСЛОТА"
  }
};

const MOVES = {
  en: {
    rex: ["Hell Fist", "Twin Fist Storm", "Hell Ash"],
    kai: ["Ice Spear", "Ice Breaker", "Ice Tomb"],
    brutus: ["Ground Quake", "Rock Press", "Stone Grave"],
    volt: ["Blink Strike", "Lightning Chain", "Lightning Crash"],
    akuma: ["Shadow Storm", "Shadow Slice", "Shadow Swallow"],
    nova: ["Supernova", "Star Break", "Star Dust"],
    titan: ["Iron Shield", "Iron Shoulder", "Crushing Press"],
    zero: ["Time Break", "Time Fracture", "Time Zero"],
    kira: ["Twin Blade Storm", "Blade Sprint", "Blade Rain"],
    gor: ["Magma Burst", "Magma Shoulder", "Lava Tomb"],
    sena: ["Hurricane", "Wind Coil", "Sky Coil"],
    nyx: ["Soul Drain", "Soul Chain", "Soul Steal"],
    azra: ["Sand Storm", "Sand Spiral", "Desert Tomb"],
    orion: ["Orbit Cannon", "Orbit Slam", "Space Launch"],
    onyx: ["Crystal Shatter", "Broken Mirror", "Crystal Coffin"],
    raze: ["Acid Rain", "Venom Chain", "Acid Pool"]
  },
  ru: {
    rex: ["АДСКИЙ КУЛАК", "ШТОРМ ДВОЙНЫХ КУЛАКОВ", "АДСКИЙ ПЕПЕЛ"],
    kai: ["ЛЕДЯНОЕ КОПЬЁ", "ЛЕДОКОЛ", "ЛЕДЯНАЯ ГРОБНИЦА"],
    brutus: ["ЗЕМЛЕТРЯСЕНИЕ", "КАМЕННЫЙ ПРЕСС", "КАМЕННАЯ МОГИЛА"],
    volt: ["МГНОВЕННЫЙ УДАР", "ЦЕПЬ МОЛНИЙ", "МОЛНИЕВЫЙ РАЗРЯД"],
    akuma: ["ТЕНЕВОЙ ШТОРМ", "ТЕНЕВОЙ РАЗРЕЗ", "ТЕНЕВОЕ ПОГЛОЩЕНИЕ"],
    nova: ["СВЕРХНОВАЯ", "ЗВЁЗДНЫЙ РАЗЛОМ", "ЗВЁЗДНАЯ ПЫЛЬ"],
    titan: ["ЖЕЛЕЗНЫЙ ЩИТ", "ЖЕЛЕЗНОЕ ПЛЕЧО", "ДРОБЯЩИЙ ПРЕСС"],
    zero: ["РАЗРЫВ ВРЕМЕНИ", "ТРЕЩИНА ВРЕМЕНИ", "ВРЕМЕННОЙ НОЛЬ"],
    kira: ["ШТОРМ ДВОЙНЫХ КЛИНКОВ", "КЛИНКОВЫЙ РЫВОК", "КЛИНКОВЫЙ ДОЖДЬ"],
    gor: ["МАГМОВЫЙ ВЗРЫВ", "МАГМОВОЕ ПЛЕЧО", "ЛАВОВАЯ ГРОБНИЦА"],
    sena: ["УРАГАН", "ВЕТРЯНАЯ СПИРАЛЬ", "НЕБЕСНАЯ СПИРАЛЬ"],
    nyx: ["ВЫТЯГИВАНИЕ ДУШ", "ЦЕПЬ ДУШ", "КРАЖА ДУШИ"],
    azra: ["ПЕСЧАНЫЙ ШТОРМ", "ПЕСЧАНАЯ СПИРАЛЬ", "ПУСТЫННАЯ ГРОБНИЦА"],
    orion: ["ОРБИТАЛЬНАЯ ПУШКА", "ОРБИТАЛЬНЫЙ УДАР", "ЗАПУСК В КОСМОС"],
    onyx: ["РАСКОЛ КРИСТАЛЛА", "РАЗБИТОЕ ЗЕРКАЛО", "КРИСТАЛЬНЫЙ ГРОБ"],
    raze: ["КИСЛОТНЫЙ ДОЖДЬ", "ЯДОВИТАЯ ЦЕПЬ", "КИСЛОТНЫЙ БАССЕЙН"]
  }
};

const ARENAS = {
  en: {
    cehennem: ["INFERNO PIT", "Volcanic Forge"],
    neon: ["NEON HARBOR", "Rainy Rooftop"],
    buz: ["ICE SUMMIT", "Polar Temple"],
    tapinak: ["LOST TEMPLE", "Heart of the Forest"],
    colosseum: ["COLOSSEUM", "Sand and Stone"],
    uzay: ["ORBITAL STATION", "Zero-G Deck"],
    orman: ["CURSED FOREST", "Moonlit Clearing"],
    firtina: ["STORM COAST", "Rocky Shore"],
    kum: ["DESERT ARENA", "Palace Beneath the Sand"],
    kristal: ["CRYSTAL CAVE", "Glowing Veins"],
    asit: ["ACID FACTORY", "Abandoned Reactor"],
    sehir: ["RUINED CITY", "Last Crossroads"]
  },
  ru: {
    cehennem: ["ВУЛКАНИЧЕСКАЯ ЯМА", "Вулканическая кузня"],
    neon: ["НЕОНОВАЯ ГАВАНЬ", "Дождливая крыша"],
    buz: ["ЛЕДЯНАЯ ВЕРШИНА", "Полярный храм"],
    tapinak: ["ЗАБЫТЫЙ ХРАМ", "Сердце леса"],
    colosseum: ["КОЛИЗЕЙ", "Песок и камень"],
    uzay: ["ОРБИТАЛЬНАЯ СТАНЦИЯ", "Палуба невесомости"],
    orman: ["ПРОКЛЯТЫЙ ЛЕС", "Лунная поляна"],
    firtina: ["БЕРЕГ БУРИ", "Скалистый берег"],
    kum: ["ПУСТЫННАЯ АРЕНА", "Дворец под песком"],
    kristal: ["КРИСТАЛЬНАЯ ПЕЩЕРА", "Светящиеся жилы"],
    asit: ["КИСЛОТНЫЙ ЗАВОД", "Заброшенный реактор"],
    sehir: ["РАЗРУШЕННЫЙ ГОРОД", "Последний перекрёсток"]
  }
};

export function elLabel(value) {
  const m = ELEMENTS[current];
  return (m && m[value]) || value || "";
}

// kind: "special" | "combo" | "fatality"
export function moveLabel(id, kind, fallback) {
  const m = MOVES[current];
  const idx = kind === "combo" ? 1 : kind === "fatality" ? 2 : 0;
  if (m && m[id] && m[id][idx]) return m[id][idx];
  return fallback || "";
}

export function arenaLabel(id, fallback) {
  const m = ARENAS[current];
  return (m && m[id] && m[id][0]) || fallback || "";
}

export function arenaSubLabel(id, fallback) {
  const m = ARENAS[current];
  return (m && m[id] && m[id][1]) || fallback || "";
}

const LANGS = ["tr", "en", "ru"];
let current = "tr";

export function getLang() { return current; }

export function charTitle(id, fallback) {
  const map = TITLES[current];
  if (map && map[id]) return map[id];
  return fallback || "";
}

export function t(key) {
  const d = DICT[current] || DICT.tr;
  return d[key] !== undefined ? d[key] : (DICT.tr[key] !== undefined ? DICT.tr[key] : key);
}

export function applyI18n(root = document) {
  root.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (key === "start.fight") {
      const arrow = el.querySelector("span");
      el.textContent = t(key) + " ";
      if (arrow) el.appendChild(arrow);
      return;
    }
    el.textContent = t(key);
  });
  root.querySelectorAll("[data-i18n-html]").forEach(el => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  document.documentElement.lang = current;
  document.title = t("doc.title");
}

export function setLang(lang) {
  current = LANGS.includes(lang) ? lang : "tr";
  applyI18n(document);
  document.dispatchEvent(new CustomEvent("langchange", { detail: current }));
  return current;
}

export function initLang() {
  current = LANGS.includes(current) ? current : "tr";
  applyI18n(document);
  document.dispatchEvent(new CustomEvent("langchange", { detail: current }));
}
