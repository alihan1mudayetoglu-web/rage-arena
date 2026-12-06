// RAGE ARENA — SAVAŞÇI KADROSU
// Her savaşçının görsel yapısı, istatistikleri ve özel gücü burada tanımlanır.

export const CHARACTERS = [
  {
    id: "rex",
    name: "REX",
    title: "ALEV YUMRUĞU",
    element: "ATEŞ",
    blurb: "Sokak dövüşlerinden gelen eski bir boksör. Yumrukları hâlâ kor gibi.",
    stats: { guc: 8, hiz: 6, savunma: 6 },
    combat: { hp: 1000, speed: 4.6, jump: 8.4, power: 1.06, defense: 1.0, weight: 1.0, reach: 1.0 },
    palette: { primary: 0xb01d1d, secondary: 0x2b0f0f, accent: 0xff7b1c, skin: 0xd3a07c, hair: 0x141414, trim: 0x6d1616 },
    look: { scale: 1.0, build: 1.04, hair: "short", gear: "wraps", glow: 0xff5a12 },
    special: {
      key: "cehennem",
      name: "CEHENNEM YUMRUĞU",
      desc: "İleri atılıp alevli bir aparkat indirir. Yakından yüksek hasar, hedefi tutuşturur.",
      damage: 115,
      color: 0xff5a12,
    },
    combo: {
      name: "ÇİFT YUMRUK FIRTINASI",
      keys: ["light", "light"],
      prompt: "J + J",
      effect: "breaker",
      hits: 3,
      damage: 34,
      cost: 20,
      desc: "Üç ağır yumruk üst üste. Bloğu kırar, savunmayı deler."
    },
    fatality: {
      name: "CEHENNEM KÜLÜ",
      keys: ["J", "J"],
      prompt: "J + J",
      desc: "Rakibi alevli yumrukla kavurup kül eder."
    },
  },
  {
    id: "kai",
    name: "KAI",
    title: "BUZ USTASI",
    element: "BUZ",
    blurb: "Kuzey tapınaklarının son öğrencisi. Nefesi bile dondurabilir.",
    stats: { guc: 6, hiz: 8, savunma: 6 },
    combat: { hp: 950, speed: 5.1, jump: 8.8, power: 0.98, defense: 0.97, weight: 0.95, reach: 1.0 },
    palette: { primary: 0x1a5fa8, secondary: 0x0c1a2a, accent: 0x6fe4ff, skin: 0xe8c9ae, hair: 0xe9f4ff, trim: 0x2d8fbf },
    look: { scale: 0.99, build: 0.95, hair: "spiky", gear: "hood", glow: 0x6fe4ff },
    special: {
      key: "mizrak",
      name: "BUZ MIZRAĞI",
      desc: "Uzun menzilli buz mızrağı fırlatır. Vurduğu rakibi yavaşlatır.",
      damage: 88,
      color: 0x6fe4ff,
    },
    combo: {
      name: "BUZ ÇEKİCİ",
      keys: ["kick", "kick"],
      prompt: "K + K",
      effect: "stun",
      hits: 2,
      damage: 54,
      cost: 20,
      desc: "İki tekme indirir, rakibi donuk bir sersemliğe sokar."
    },
    fatality: {
      name: "BUZ MEZARI",
      keys: ["K", "L"],
      prompt: "K + L",
      desc: "Rakibi buz sütununun içine hapseder."
    },
  },
  {
    id: "brutus",
    name: "BRUTUS",
    title: "TAŞ DUVAR",
    element: "TOPRAK",
    blurb: "Dağların altında uyuyan bir dev. Uyandığında zemin titrer.",
    stats: { guc: 9, hiz: 4, savunma: 9 },
    combat: { hp: 1180, speed: 3.9, jump: 7.4, power: 1.16, defense: 1.12, weight: 1.25, reach: 1.08 },
    palette: { primary: 0x6d7c4a, secondary: 0x2b3320, accent: 0xa8b26a, skin: 0xb98d68, hair: 0x241d16, trim: 0x8a6a3a },
    look: { scale: 1.12, build: 1.22, hair: "bald", gear: "stone", glow: 0xa8ff70 },
    special: {
      key: "sarsinti",
      name: "YER SARSINTISI",
      desc: "Yumruğunu yere geçirir. Çevresindeki herkesi savurur.",
      damage: 100,
      color: 0xa8b26a,
    },
    combo: {
      name: "KAYA PRESİ",
      keys: ["light", "kick"],
      prompt: "J + K",
      effect: "wall",
      hits: 2,
      damage: 66,
      cost: 20,
      desc: "Rakibi kavrayıp duvara savurur."
    },
    fatality: {
      name: "TAŞ MEZAR",
      keys: ["J", "K"],
      prompt: "J + K",
      desc: "Rakibi taşa çevirip kırar."
    },
  },
  {
    id: "volt",
    name: "VOLT",
    title: "ŞİMŞEK KIZ",
    element: "ŞİMŞEK",
    blurb: "Hızının kendisi bile onu yakalayamaz. Darbeyi vurduğunu görmezsin.",
    stats: { guc: 6, hiz: 10, savunma: 5 },
    combat: { hp: 900, speed: 5.8, jump: 9.2, power: 0.95, defense: 0.94, weight: 0.85, reach: 0.95 },
    palette: { primary: 0x6a2ec0, secondary: 0x1a0f2b, accent: 0xc89cff, skin: 0xe0b596, hair: 0xb98cff, trim: 0x8f5cff },
    look: { scale: 0.96, build: 0.9, hair: "mohawk", gear: "visor", glow: 0xb98cff },
    special: {
      key: "isinlanma",
      name: "IŞINLANMA DARBESİ",
      desc: "Rakibin arkasına ışınlanır ve sırtına yıldırım indirir.",
      damage: 96,
      color: 0xb98cff,
    },
    combo: {
      name: "ŞİMŞEK ZİNCİRİ",
      keys: ["light", "kick"],
      prompt: "J + K",
      effect: "launcher",
      hits: 3,
      damage: 38,
      cost: 20,
      desc: "Üç hızlı vuruş, sonuncusu rakibi havaya kaldırır."
    },
    fatality: {
      name: "ŞİMŞEK ÇARPMASI",
      keys: ["J", "L"],
      prompt: "J + L",
      desc: "Rakibi gökten inen yıldırımla yakar."
    },
  },
  {
    id: "akuma",
    name: "AKUMA",
    title: "GÖLGE",
    element: "GÖLGE",
    blurb: "Adı olmayan bir suikastçı. Gölgelerin arasından saldırır.",
    stats: { guc: 7, hiz: 9, savunma: 5 },
    combat: { hp: 920, speed: 5.4, jump: 8.9, power: 1.02, defense: 0.95, weight: 0.9, reach: 1.02 },
    palette: { primary: 0x8e1414, secondary: 0x141416, accent: 0xff3b3b, skin: 0xb58a68, hair: 0x0e0e10, trim: 0x40110f },
    look: { scale: 1.0, build: 0.97, hair: "hood", gear: "mask", glow: 0xff2b2b },
    special: {
      key: "golge",
      name: "GÖLGE FIRTINASI",
      desc: "Üç gölge kopya çıkarır, hepsi aynı anda keser.",
      damage: 0,
      color: 0xff2b2b,
    },
    combo: {
      name: "GÖLGE DİLİMİ",
      keys: ["kick", "light"],
      prompt: "K + J",
      effect: "drain",
      hits: 3,
      damage: 40,
      cost: 20,
      desc: "Kesikler rakibin enerjisini çeker, sana aktarır."
    },
    fatality: {
      name: "GÖLGE YUTUMU",
      keys: ["K", "J"],
      prompt: "K + J",
      desc: "Rakibi gölgeye çeker ve yutar."
    },
  },
  {
    id: "nova",
    name: "NOVA",
    title: "KOZMİK KIZIL",
    element: "YILDIZ",
    blurb: "Yıldız tozundan doğdu. Her hareketi bir patlama.",
    stats: { guc: 8, hiz: 7, savunma: 5 },
    combat: { hp: 940, speed: 4.9, jump: 8.6, power: 1.08, defense: 0.95, weight: 0.92, reach: 1.04 },
    palette: { primary: 0xd6338f, secondary: 0x2a0b22, accent: 0xff9ad4, skin: 0xf0c6ae, hair: 0xff5cb8, trim: 0xc0c8e8 },
    look: { scale: 0.97, build: 0.92, hair: "long", gear: "armor", glow: 0xff5cb8 },
    special: {
      key: "supernova",
      name: "SÜPERNOVA",
      desc: "Enerji küresi yükleyip fırlatır. Patlama alanı geniştir.",
      damage: 104,
      color: 0xff5cb8,
    },
    combo: {
      name: "YILDIZ KIRILMASI",
      keys: ["light", "light"],
      prompt: "J + J",
      effect: "breaker",
      hits: 2,
      damage: 58,
      cost: 20,
      desc: "Parlayan iki darbe bloğu parçalar."
    },
    fatality: {
      name: "YILDIZ TOZU",
      keys: ["L", "K"],
      prompt: "L + K",
      desc: "Rakibi bir süpernovaya çevirir."
    },
  },
  {
    id: "titan",
    name: "TITAN",
    title: "DEMİR KULE",
    element: "METAL",
    blurb: "Eritme ocaklarında dövülmüş bir savaş makinesi. Yıkılmaz.",
    stats: { guc: 9, hiz: 3, savunma: 10 },
    combat: { hp: 1220, speed: 3.6, jump: 7.0, power: 1.18, defense: 1.18, weight: 1.35, reach: 1.1 },
    palette: { primary: 0x8a6a2e, secondary: 0x241d12, accent: 0xffb64a, skin: 0x6f6a5c, hair: 0x3a3122, trim: 0xc9a35a },
    look: { scale: 1.16, build: 1.26, hair: "helmet", gear: "plate", glow: 0xffb64a },
    special: {
      key: "kalkan",
      name: "DEMİR KALKAN",
      desc: "Kalkanını açar: gelen hasarı büyük ölçüde emer ve darbeyi geri yansıtır.",
      damage: 60,
      color: 0xffb64a,
    },
    combo: {
      name: "DEMİR OMUZ",
      keys: ["kick", "kick"],
      prompt: "K + K",
      effect: "armor",
      hits: 2,
      damage: 62,
      cost: 20,
      desc: "Zırhlı omuz darbesi. Vuruş sırasında geri tepmezsin."
    },
    fatality: {
      name: "EZİCİ PRES",
      keys: ["J", "K"],
      prompt: "J + K",
      desc: "Rakibi demir elleriyle ezer."
    },
  },
  {
    id: "zero",
    name: "ZERO",
    title: "BOŞLUK",
    element: "ZAMAN",
    blurb: "Kimse nereden geldiğini bilmiyor. Zamanı bir oyuncak gibi büküyor.",
    stats: { guc: 7, hiz: 8, savunma: 7 },
    combat: { hp: 980, speed: 5.0, jump: 8.7, power: 1.0, defense: 1.04, weight: 0.95, reach: 1.03 },
    palette: { primary: 0xd8dde8, secondary: 0x14161c, accent: 0x6ff0ff, skin: 0xeceff4, hair: 0xf2f5fa, trim: 0x8f9aa8 },
    look: { scale: 1.01, build: 0.98, hair: "mask", gear: "code", glow: 0x6ff0ff },
    special: {
      key: "zaman",
      name: "ZAMAN KIRILMASI",
      desc: "Rakibin çevresinde zamanı yavaşlatır, sonra boşluk dalgası savurur.",
      damage: 86,
      color: 0x6ff0ff,
    },
    combo: {
      name: "ZAMAN ÇATLAĞI",
      keys: ["light", "kick"],
      prompt: "J + K",
      effect: "shock",
      hits: 3,
      damage: 36,
      cost: 20,
      desc: "Rakibin zamanını çalar: yavaşlatır."
    },
    fatality: {
      name: "ZAMAN SIFIRI",
      keys: ["K", "L"],
      prompt: "K + L",
      desc: "Rakibi zamanda dondurup toza çevirir."
    },
  },
  {
    id: "kira",
    name: "KIRA",
    title: "İKİZ BIÇAK",
    element: "GÖLGE",
    blurb: "Gölgelerde büyümüş bir suikastçı. İki bıçağı da aynı anda konuşur.",
    stats: { guc: 7, hiz: 10, savunma: 5 },
    combat: { hp: 900, speed: 5.6, jump: 9.0, power: 1.0, defense: 0.94, weight: 0.9, reach: 1.02 },
    palette: { primary: 0x3b1f5e, secondary: 0x120b1c, accent: 0xc07bff, skin: 0xe0b596, hair: 0x1a1224, trim: 0x6d3fa8 },
    look: { scale: 0.97, build: 0.9, hair: "ponytail", gear: "blades", glow: 0xc07bff },
    special: {
      key: "hanclar",
      name: "İKİZ BIÇAK FIRTINASI",
      desc: "İleri atılıp üç hızlı bıçak darbesi indirir. Her darbe ayrı hasar verir.",
      damage: 52,
      color: 0xc07bff
    },
    combo: {
      name: "BİÇAK SPRİNTİ",
      keys: ["light", "light"],
      prompt: "J + J",
      effect: "launcher",
      hits: 4,
      damage: 30,
      cost: 20,
      desc: "Dört bıçak darbesi, son darbede havaya kaldırır."
    },
    fatality: {
      name: "BİÇAK YAĞMURU",
      keys: ["J", "K"],
      prompt: "J + K",
      desc: "Rakibi havaya kaldırıp bıçaklarla havada parçalar."
    }
  },
  {
    id: "gor",
    name: "GOR",
    title: "MAGMA DEVRİ",
    element: "LAV",
    blurb: "Yanardağın kalbinde doğdu. Öfkesi erimiş taş gibi akar.",
    stats: { guc: 10, hiz: 4, savunma: 8 },
    combat: { hp: 1150, speed: 4.0, jump: 7.6, power: 1.14, defense: 1.08, weight: 1.3, reach: 1.06 },
    palette: { primary: 0x2b1a17, secondary: 0x0f0806, accent: 0xff6a1a, skin: 0x6b4a3c, hair: 0x1a0f0a, trim: 0xff3d00 },
    look: { scale: 1.14, build: 1.24, hair: "horns", gear: "magma", glow: 0xff5a12 },
    special: {
      key: "magma",
      name: "MAGMA PATLAMASI",
      desc: "Yere vurup lav sütunları çıkarır. Yakındaki herkesi yakar.",
      damage: 120,
      color: 0xff5a12
    },
    combo: {
      name: "MAGMA OMUZ",
      keys: ["kick", "kick"],
      prompt: "K + K",
      effect: "armor",
      hits: 2,
      damage: 68,
      cost: 20,
      desc: "Erimiş zırhla yüklenir. Durduramazsın."
    },
    fatality: {
      name: "LAV MEZARI",
      keys: ["L", "K"],
      prompt: "L + K",
      desc: "Rakibi yere gömüp üstüne magma boşaltır."
    }
  },
  {
    id: "sena",
    name: "SENA",
    title: "RÜZGÂR RAHİBESİ",
    element: "RÜZGÂR",
    blurb: "Dağ tapınağının son bekçisi. Nefesi fırtınaya dönüşür.",
    stats: { guc: 6, hiz: 9, savunma: 7 },
    combat: { hp: 960, speed: 5.3, jump: 9.4, power: 0.98, defense: 1.02, weight: 0.92, reach: 1.05 },
    palette: { primary: 0x1f6b60, secondary: 0x0b201d, accent: 0x6ff0c8, skin: 0xd8b08c, hair: 0x14201e, trim: 0x38a894 },
    look: { scale: 0.99, build: 0.94, hair: "topknot", gear: "sash", glow: 0x6ff0c8 },
    special: {
      key: "kasirga",
      name: "KASIRGA",
      desc: "Rakibi kendine çekip hava akımıyla savurur. Menzili uzundur.",
      damage: 104,
      color: 0x6ff0c8
    },
    combo: {
      name: "RÜZGÂR SARMALI",
      keys: ["light", "kick"],
      prompt: "J + K",
      effect: "launcher",
      hits: 3,
      damage: 40,
      cost: 20,
      desc: "Kasırga gibi dönüp rakibi havada tutar."
    },
    fatality: {
      name: "GÖK SARMALI",
      keys: ["J", "L"],
      prompt: "J + L",
      desc: "Rakibi bir kasırgaya hapsedip gökyüzüne savurur."
    }
  },
  {
    id: "nyx",
    name: "NYX",
    title: "GECE CADISI",
    element: "KARANLIK",
    blurb: "Adı unutulmuş bir tarikatın son büyücüsü. Gölgeler onun emrinde.",
    stats: { guc: 8, hiz: 7, savunma: 6 },
    combat: { hp: 940, speed: 4.8, jump: 8.5, power: 1.06, defense: 0.99, weight: 0.95, reach: 1.04 },
    palette: { primary: 0x241436, secondary: 0x08050e, accent: 0xa66bff, skin: 0xd9c6e6, hair: 0x0d0816, trim: 0x5a2f8f },
    look: { scale: 1.0, build: 0.95, hair: "hoodlong", gear: "cloak", glow: 0xa66bff },
    special: {
      key: "siphon",
      name: "RUH SÖMÜRÜSÜ",
      desc: "Rakibin canını emer: hasar verir ve kendi canını yeniler.",
      damage: 96,
      color: 0xa66bff
    },
    combo: {
      name: "RUH ZİNCİRİ",
      keys: ["kick", "light"],
      prompt: "K + J",
      effect: "drain",
      hits: 3,
      damage: 42,
      cost: 20,
      desc: "Gölge zincirleri canını emer."
    },
    fatality: {
      name: "RUH ÇALMA",
      keys: ["L", "J"],
      prompt: "L + J",
      desc: "Rakibin ruhunu bedeninden çekip karanlığa hapseder."
    }
  },
  {
    id: "azra",
    name: "AZRA",
    title: "KUM KRALİÇESİ",
    element: "KUM",
    blurb: "Çölün ortasındaki kayıp sarayın son varisi. Kum onun emrinde bir ordu.",
    stats: { guc: 7, hiz: 8, savunma: 7 },
    combat: { hp: 980, speed: 5.2, jump: 9.0, power: 1.02, defense: 1.04, weight: 0.94, reach: 1.04 },
    palette: { primary: 0xc9a35a, secondary: 0x2a1e12, accent: 0xffd27a, skin: 0xc98f66, hair: 0x2a1a12, trim: 0x8a6a32 },
    look: { scale: 0.99, build: 0.95, hair: "long", gear: "sash", glow: 0xffd27a },
    special: {
      key: "kumfirtinasi",
      name: "KUM FIRTINASI",
      desc: "Kumdan bir kasırga savurur, rakibi sürükler ve yavaşlatır.",
      damage: 100,
      color: 0xffd27a
    },
    combo: {
      name: "KUM BURGACI",
      keys: ["light", "light"],
      prompt: "J + J",
      effect: "stun",
      hits: 3,
      damage: 36,
      cost: 20,
      desc: "Kum girdabında rakibi kör eder, sersemletir."
    },
    fatality: {
      name: "ÇÖL MEZARI",
      keys: ["K", "L"],
      prompt: "K + L",
      desc: "Rakibi kuma gömer, üstüne bir tümsek bırakır."
    }
  },
  {
    id: "orion",
    name: "ORION",
    title: "YÖRÜNGE KOMUTANI",
    element: "PLAZMA",
    blurb: "Yörünge istasyonunun son muhafızı. Zırhı yıldız tozuyla kaplı.",
    stats: { guc: 8, hiz: 6, savunma: 9 },
    combat: { hp: 1120, speed: 4.4, jump: 8.0, power: 1.10, defense: 1.12, weight: 1.18, reach: 1.06 },
    palette: { primary: 0x2b3f7a, secondary: 0x0a1024, accent: 0x64e0ff, skin: 0xb98d68, hair: 0x1a1a22, trim: 0x6f8fd0 },
    look: { scale: 1.06, build: 1.12, hair: "short", gear: "plate", glow: 0x64e0ff },
    special: {
      key: "yorunge",
      name: "YÖRÜNGE TOPU",
      desc: "Enerji topunu yörüngeye gönderip üstünden indirir.",
      damage: 112,
      color: 0x64e0ff
    },
    combo: {
      name: "YÖRÜNGE ÇARPMASI",
      keys: ["kick", "kick"],
      prompt: "K + K",
      effect: "wall",
      hits: 2,
      damage: 70,
      cost: 20,
      desc: "İtki motoruyla rakibi duvara yapıştırır."
    },
    fatality: {
      name: "BOŞLUĞA FIRLATMA",
      keys: ["J", "L"],
      prompt: "J + L",
      desc: "Rakibi yörüngeye fırlatıp atmosferde yakar."
    }
  },
  {
    id: "onyx",
    name: "ONYX",
    title: "KRİSTAL SURAT",
    element: "KRİSTAL",
    blurb: "Yüzü olmayan bir kristal muhafız. Kırıldıkça keskinleşiyor.",
    stats: { guc: 8, hiz: 7, savunma: 8 },
    combat: { hp: 1060, speed: 4.7, jump: 8.4, power: 1.08, defense: 1.10, weight: 1.12, reach: 1.03 },
    palette: { primary: 0x2a2f45, secondary: 0x080a12, accent: 0x9df0ff, skin: 0xb9c4d6, hair: 0x1a2030, trim: 0x6f8fa8 },
    look: { scale: 1.03, build: 1.06, hair: "mask", gear: "armor", glow: 0x9df0ff },
    special: {
      key: "kristal",
      name: "KRİSTAL KIRILMASI",
      desc: "Yere vurup kristal sütunlar çıkarır. Kesiği kanamaya devam eder.",
      damage: 106,
      color: 0x9df0ff
    },
    combo: {
      name: "KIRIK AYNA",
      keys: ["light", "kick"],
      prompt: "J + K",
      effect: "breaker",
      hits: 3,
      damage: 44,
      cost: 20,
      desc: "Kristal parçaları bloğu keser."
    },
    fatality: {
      name: "KRİSTAL TABUT",
      keys: ["L", "K"],
      prompt: "L + K",
      desc: "Rakibi kristalin içine hapsedip kırar."
    }
  },
  {
    id: "raze",
    name: "RAZE",
    title: "ASİT USTASI",
    element: "ASİT",
    blurb: "Kendi laboratuvarında kendini de yakmış bir kimyager. Artık acı hissetmiyor.",
    stats: { guc: 7, hiz: 8, savunma: 6 },
    combat: { hp: 950, speed: 5.1, jump: 8.8, power: 1.04, defense: 0.97, weight: 0.92, reach: 1.02 },
    palette: { primary: 0x3f7a2a, secondary: 0x0c1a08, accent: 0x9dff4a, skin: 0xb9a07c, hair: 0x8dff3a, trim: 0x2f5a1f },
    look: { scale: 0.98, build: 0.96, hair: "mohawk", gear: "code", glow: 0x9dff4a },
    special: {
      key: "asit",
      name: "ASİT YAĞMURU",
      desc: "Asit fıskiyeleri fırlatır. Vurduğu rakibin canını kemirmeye devam eder.",
      damage: 96,
      color: 0x9dff4a
    },
    combo: {
      name: "ZEHİR ZİNCİRİ",
      keys: ["kick", "light"],
      prompt: "K + J",
      effect: "shock",
      hits: 3,
      damage: 38,
      cost: 20,
      desc: "Asit izleri rakibi yavaşlatır, canını kemirir."
    },
    fatality: {
      name: "ASİT HAVUZU",
      keys: ["J", "K"],
      prompt: "J + K",
      desc: "Rakibi asit havuzuna iter ve erimesini izler."
    }
  }
];

export const CHARACTER_MAP = Object.fromEntries(CHARACTERS.map(c => [c.id, c]));
