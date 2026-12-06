// RAGE ARENA — HARİTALAR
// Her arena kendi ışığını, zeminini, dekorunu ve hava efektlerini kurar.

export const ARENAS = [
  {
    id: "cehennem",
    name: "CEHENNEM ÇUKURU",
    subtitle: "Volkanik Dövme Ocağı",
    tag: "LAV",
    desc: "Erimiş kayaların ortasında dövülmüş bir savaş platformu. Zemin her adımda sıcak.",
    image: "assets/arenas/cehennem.jpg",
    bounds: 6.6,
    fog: [0x1a0705, 14, 46],
    ambient: [0x4a2418, 0.95],
    sky: 0x120504,
    exposure: 1.32
  },
  {
    id: "neon",
    name: "NEON LİMANI",
    subtitle: "Yağmurlu Çatı Katı",
    tag: "SİBER",
    desc: "Şehrin üstünde, reklam panolarının arasında bir çatı. Yağmur hep yağıyor.",
    image: "assets/arenas/neon.jpg",
    bounds: 7.0,
    fog: [0x070d1c, 16, 55],
    ambient: [0x3f4f86, 1.15],
    sky: 0x05070f,
    exposure: 1.45
  },
  {
    id: "buz",
    name: "BUZ ZİRVESİ",
    subtitle: "Kutup Tapınağı",
    tag: "BUZ",
    desc: "Kuzey ışıklarının altında donmuş bir zirve. Kaymak da dövüşün parçası.",
    image: "assets/arenas/buz.jpg",
    bounds: 6.8,
    fog: [0x0b1a26, 20, 60],
    ambient: [0x8fc4e8, 0.42],
    sky: 0x08131c,
    exposure: 0.76
  },
  {
    id: "tapinak",
    name: "KAYIP TAPINAK",
    subtitle: "Ormanın Kalbi",
    tag: "ANTİK",
    desc: "Sarmaşıkların sardığı taş bir sunak. Meşaleler hiç sönmüyor.",
    image: "assets/arenas/tapinak.jpg",
    bounds: 6.5,
    fog: [0x0f1a10, 15, 50],
    ambient: [0x7a9460, 0.8],
    sky: 0x070d07,
    exposure: 1.12
  },
  {
    id: "colosseum",
    name: "KOLEZYUM",
    subtitle: "Kum ve Taş",
    tag: "ANTİK",
    desc: "Bin yıllık tribünlerin altında kalan kum arenası. Meşaleler hiç sönmez, seyirci hiç susmaz.",
    image: "assets/arenas/colosseum.jpg",
    bounds: 7.2,
    fog: [0x1a120a, 18, 58],
    ambient: [0x8a6a44, 0.72],
    sky: 0x0e0805,
    exposure: 1.02
  },
  {
    id: "uzay",
    name: "YÖRÜNGE İSTASYONU",
    subtitle: "Sıfır Yerçekimi Güvertesi",
    tag: "UZAY",
    desc: "Gezegen halkalarının altında bir dövüş güvertesi. Her darbe metalde yankılanır.",
    image: "assets/arenas/uzay.jpg",
    bounds: 7.0,
    fog: [0x050a14, 20, 62],
    ambient: [0x6f90c4, 0.95],
    sky: 0x050a14,
    exposure: 1.12
  },
  {
    id: "orman",
    name: "LANETLİ ORMAN",
    subtitle: "Ay Işığı Açıklığı",
    tag: "DOĞA",
    desc: "Rünlerle kaplı bir taş halka. Ateş böcekleri dövüşün tek tanığı.",
    image: "assets/arenas/orman.jpg",
    bounds: 6.6,
    fog: [0x0a1410, 14, 46],
    ambient: [0x4e7a72, 0.66],
    sky: 0x050b0a,
    exposure: 0.94
  },
  {
    id: "firtina",
    name: "FIRTINA KIYISI",
    subtitle: "Kayalık Sahil",
    tag: "DENİZ",
    desc: "Dalgaların dövdüğü kara kum. Şimşek çaktığında arena bir an gündüze döner.",
    image: "assets/arenas/firtina.jpg",
    bounds: 7.0,
    fog: [0x0a1218, 16, 52],
    ambient: [0x86a2b8, 0.78],
    sky: 0x080f16,
    exposure: 0.98
  },
  {
    id: "kum",
    name: "ÇÖL MEYDANI",
    subtitle: "Kum Altındaki Saray",
    tag: "ÇÖL",
    desc: "Kumun yuttuğu bir sarayın avlusu. Her adımda toz bulutu kalkar, güneş göz kamaştırır.",
    image: "assets/arenas/kum.jpg",
    bounds: 7.0,
    fog: [0x241a0d, 18, 58],
    ambient: [0x9a7a4a, 0.85],
    sky: 0x100a06,
    exposure: 1.10
  },
  {
    id: "kristal",
    name: "KRİSTAL MAĞARA",
    subtitle: "Parlayan Damarlar",
    tag: "KRİSTAL",
    desc: "Mağaranın duvarları keskin kristallerle kaplı. Her darbe yankılanıp çoğalıyor.",
    image: "assets/arenas/kristal.jpg",
    bounds: 6.8,
    fog: [0x081018, 16, 50],
    ambient: [0x6f8fb0, 0.85],
    sky: 0x05080f,
    exposure: 1.05
  },
  {
    id: "asit",
    name: "ASİT FABRİKASI",
    subtitle: "Terk Edilmiş Reaktör",
    tag: "ASİT",
    desc: "Paslı borular ve yeşil asit havuzları. Platformun kenarında durmak bile riskli.",
    image: "assets/arenas/asit.jpg",
    bounds: 6.9,
    fog: [0x0a1408, 14, 48],
    ambient: [0x5e8a4a, 0.8],
    sky: 0x060a05,
    exposure: 1.0
  },
  {
    id: "sehir",
    name: "YIKIK ŞEHİR",
    subtitle: "Son Kavşak",
    tag: "KENT",
    desc: "Çökmüş gökdelenlerin arasında kalmış bir kavşak. Toz hâlâ havada asılı.",
    image: "assets/arenas/sehir.jpg",
    bounds: 7.2,
    fog: [0x140f12, 18, 60],
    ambient: [0x7a6a72, 0.8],
    sky: 0x0b080a,
    exposure: 1.0
  }
];

export const ARENA_MAP = Object.fromEntries(ARENAS.map(a => [a.id, a]));

export function buildArena(arena, scene, THREE) {
  const group = new THREE.Group();
  scene.add(group);
  const animators = [];
  const disposables = [];

  const std = (color, opts = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.1, ...opts });
    disposables.push(m);
    return m;
  };
  const glow = (color, opacity = 1) => {
    const m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity });
    disposables.push(m);
    return m;
  };
  const add = (mesh, x, y, z) => {
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  const cyl = (rt, rb, h, seg, mat) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);

  // ——— ORTAK: DÖVÜŞ PLATFORMU ———
  const bw = arena.bounds;

  function crowd() {
    const mat = new THREE.MeshStandardMaterial({ color: 0x07070a, roughness: 1 });
    disposables.push(mat);
    const count = 34;
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.7, 3, 8), mat);
      body.position.set(
        (Math.random() - 0.5) * (bw * 2 + 4),
        -0.2,
        -3.2 - Math.random() * 4.5 - (side === 1 ? 1 : 0)
      );
      body.rotation.y = Math.random() * 0.6 - 0.3;
      group.add(body);
      const base = body.position.y;
      const phase = Math.random() * Math.PI * 2;
      animators.push(t => { body.position.y = base + Math.sin(t * 2.4 + phase) * 0.06; });
    }
  }

  function rimLight(color, x, y, z, intensity = 120) {
    const light = new THREE.PointLight(color, intensity, 26, 2);
    light.position.set(x, y, z);
    group.add(light);
    return light;
  }

  // ——— ARENA: CEHENNEM ———
  if (arena.id === "cehennem") {
    const floorMat = std(0x1d1714, { roughness: 0.95 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(bw * 2 + 6, 22), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    // LAV ÇATLAKLARI
    for (let i = 0; i < 12; i++) {
      const crack = new THREE.Mesh(
        new THREE.PlaneGeometry(0.14 + Math.random() * 0.3, 1.6 + Math.random() * 3.4),
        glow(0xff4400, 0.85)
      );
      crack.rotation.x = -Math.PI / 2;
      crack.rotation.z = Math.random() * Math.PI;
      crack.position.set((Math.random() - 0.5) * (bw * 2 + 4), 0.012, (Math.random() - 0.5) * 18 - 2);
      group.add(crack);
      const m = crack.material;
      const base = m.opacity;
      animators.push(t => { m.opacity = base * (0.65 + Math.sin(t * 1.7 + i) * 0.3); });
    }

    // MERKEZ HALKASI
    const ring = new THREE.Mesh(new THREE.RingGeometry(bw - 0.9, bw - 0.75, 64), glow(0xff3b00, 0.5));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    group.add(ring);

    // LAV HAVUZU (arka)
    const lava = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), glow(0xff3a00));
    lava.rotation.x = -Math.PI / 2;
    lava.position.set(0, -0.4, -9);
    group.add(lava);
    const lavaLight = new THREE.PointLight(0xff4400, 140, 30, 2);
    lavaLight.position.set(0, 1.2, -8);
    group.add(lavaLight);
    animators.push(t => { lavaLight.intensity = 130 + Math.sin(t * 1.3) * 35; });

    // KAYA SÜTUNLARI
    for (let i = 0; i < 10; i++) {
      const h = 4 + Math.random() * 6;
      const rock = cyl(0.5 + Math.random() * 0.4, 1.2, h, 6, std(0x1c0d0b, { roughness: 1 }));
      rock.rotation.y = Math.random() * Math.PI;
      add(rock, (i % 2 ? 1 : -1) * (bw + 1.6 + Math.random() * 4), h / 2 - 0.4, -4 - Math.random() * 8);
      if (i % 3 === 0) {
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.5, 6), glow(0xff5a00, 0.7));
        add(cap, rock.position.x, h - 0.4, rock.position.z);
      }
    }

    // KOR PARÇACIKLARI
    const count = 320;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = Math.random() * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 26 - 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xff7a22, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false });
    disposables.push(pm);
    const points = new THREE.Points(g, pm);
    group.add(points);
    animators.push((t, dt) => {
      const p = g.attributes.position.array;
      for (let i = 0; i < count; i++) {
        p[i * 3 + 1] += dt * (0.5 + (i % 7) * 0.12);
        if (p[i * 3 + 1] > 11) p[i * 3 + 1] = 0;
      }
      g.attributes.position.needsUpdate = true;
    });

    rimLight(0xff3a00, -bw, 4, -3, 95);
    rimLight(0xff7722, bw, 3, -1, 80);
    rimLight(0xffffff, 0, 9, 6, 90);
    crowd();
  }

  // ——— ARENA: NEON ———
  if (arena.id === "neon") {
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(bw * 2 + 4, 0.4, 15),
      std(0x141a26, { roughness: 0.4, metalness: 0.65 })
    );
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    group.add(floor);

    // ZEMİN IZGARASI
    const gridMat = glow(0x33e0ff, 0.35);
    for (let i = -bw; i <= bw; i += 1.4) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, 13), gridMat);
      l.position.set(i, 0.01, -1);
      group.add(l);
    }
    for (let z = -7; z <= 5; z += 1.4) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(bw * 2, 0.02, 0.035), gridMat);
      l.position.set(0, 0.01, z);
      group.add(l);
    }

    // KENAR NEON ŞERİTLER
    [-1, 1].forEach(side => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 14), glow(side < 0 ? 0xff2f7a : 0x2fe6ff));
      strip.position.set(side * bw, 0.14, -1);
      group.add(strip);
    });

    // GÖKDELENLER
    const winMat = glow(0x7ad8ff, 0.55);
    for (let i = 0; i < 22; i++) {
      const h = 6 + Math.random() * 22;
      const w = 2.5 + Math.random() * 3.4;
      const b = box(w, h, 3, std(0x0a0f18, { roughness: 0.9 }));
      add(b, (i % 2 ? 1 : -1) * (bw + 3 + Math.random() * 16), h / 2 - 1, -10 - Math.random() * 16);
      for (let k = 0; k < 4; k++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.18, 0.5), winMat);
        win.position.set(b.position.x + (Math.random() - 0.5) * w * 0.7, 1 + Math.random() * (h - 1), b.position.z + 1.55);
        group.add(win);
      }
    }

    // HOLO REKLAM PANOLARI
    const signs = [
      { c: 0xff2f7a, x: -bw - 3, y: 5.5, w: 4.2, h: 1.6 },
      { c: 0x2fe6ff, x: bw + 3.4, y: 7.2, w: 4.6, h: 1.9 },
      { c: 0xffd34a, x: -2.5, y: 8.4, w: 5.4, h: 1.4 }
    ];
    signs.forEach((s, i) => {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), glow(s.c, 0.5));
      sign.position.set(s.x, s.y, -9.5);
      group.add(sign);
      const light = new THREE.PointLight(s.c, 90, 18, 2);
      light.position.set(s.x * 0.6, s.y, -6);
      group.add(light);
      animators.push(t => {
        sign.material.opacity = 0.35 + Math.abs(Math.sin(t * (1.1 + i * 0.4))) * 0.4;
      });
    });

    // YAĞMUR
    const count = 700;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 34;
      pos[i * 3 + 1] = Math.random() * 18;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 26;
      vel[i] = 12 + Math.random() * 14;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0x9fd8ff, size: 0.055, transparent: true, opacity: 0.55, depthWrite: false });
    disposables.push(pm);
    group.add(new THREE.Points(g, pm));
    animators.push((t, dt) => {
      const p = g.attributes.position.array;
      for (let i = 0; i < count; i++) {
        p[i * 3 + 1] -= vel[i] * dt;
        if (p[i * 3 + 1] < 0) { p[i * 3 + 1] = 18; p[i * 3] = (Math.random() - 0.5) * 34; }
      }
      g.attributes.position.needsUpdate = true;
    });

    rimLight(0xff2f7a, -bw + 1, 3.2, 2, 150);
    rimLight(0x2fe6ff, bw - 1, 3.2, 2, 150);
    rimLight(0xffffff, 0, 8, 7, 70);
    crowd();
  }

  // ——— ARENA: BUZ ———
  if (arena.id === "buz") {
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(bw + 2.4, bw + 3.2, 0.7, 48),
      std(0x27455a, { roughness: 0.45, metalness: 0.18 })
    );
    floor.position.y = -0.35;
    floor.receiveShadow = true;
    group.add(floor);

    const sheen = new THREE.Mesh(new THREE.CircleGeometry(bw + 2.2, 48), glow(0xbfeaff, 0.05));
    sheen.rotation.x = -Math.PI / 2;
    sheen.position.y = 0.01;
    group.add(sheen);

    // BUZ DİKİTLERİ
    for (let i = 0; i < 16; i++) {
      const h = 1.6 + Math.random() * 5;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.45 + Math.random() * 0.5, h, 5), std(0x5f9cb8, { roughness: 0.2, metalness: 0.4, transparent: true, opacity: 0.92 }));
      spike.rotation.z = (Math.random() - 0.5) * 0.3;
      add(spike, (i % 2 ? 1 : -1) * (bw + 1.4 + Math.random() * 4), h / 2 - 0.3, -4 - Math.random() * 9);
    }

    // DAĞLAR
    for (let i = 0; i < 9; i++) {
      const h = 10 + Math.random() * 14;
      const mt = new THREE.Mesh(new THREE.ConeGeometry(6 + Math.random() * 4, h, 4), std(0x1b2a38, { roughness: 1 }));
      add(mt, (i - 4) * 9 + (Math.random() - 0.5) * 4, h / 2 - 2, -22 - Math.random() * 10);
    }

    // KUZEY IŞIKLARI
    const aurora = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 26),
      new THREE.MeshBasicMaterial({ color: 0x38ffcc, transparent: true, opacity: 0.1, depthWrite: false })
    );
    aurora.position.set(0, 14, -30);
    group.add(aurora);
    const aurora2 = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 20),
      new THREE.MeshBasicMaterial({ color: 0x8a6bff, transparent: true, opacity: 0.1, depthWrite: false })
    );
    aurora2.position.set(4, 17, -31);
    group.add(aurora2);
    animators.push(t => {
      aurora.material.opacity = 0.08 + Math.abs(Math.sin(t * 0.4)) * 0.12;
      aurora2.material.opacity = 0.06 + Math.abs(Math.cos(t * 0.31)) * 0.12;
      aurora.rotation.z = Math.sin(t * 0.2) * 0.05;
    });

    // KAR
    const count = 520;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 32;
      pos[i * 3 + 1] = Math.random() * 16;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xffffff, size: 0.1, transparent: true, opacity: 0.8, depthWrite: false });
    disposables.push(pm);
    group.add(new THREE.Points(g, pm));
    animators.push((t, dt) => {
      const p = g.attributes.position.array;
      for (let i = 0; i < count; i++) {
        p[i * 3 + 1] -= dt * (0.9 + (i % 5) * 0.2);
        p[i * 3] += Math.sin(t + i) * dt * 0.35;
        if (p[i * 3 + 1] < 0) p[i * 3 + 1] = 16;
      }
      g.attributes.position.needsUpdate = true;
    });

    rimLight(0x66ccff, -bw, 4, 3, 120);
    rimLight(0xffffff, bw, 4, 3, 90);
    rimLight(0x7af0d0, 0, 7, -6, 110);
  }

  // ——— ARENA: TAPINAK ———
  if (arena.id === "tapinak") {
    const floor = new THREE.Mesh(new THREE.BoxGeometry(bw * 2 + 5, 0.6, 15), std(0x3b4032, { roughness: 1 }));
    floor.position.y = -0.3;
    floor.receiveShadow = true;
    group.add(floor);

    const moss = new THREE.Mesh(new THREE.PlaneGeometry(bw * 2 + 4, 13), std(0x2c3a22, { roughness: 1, transparent: true, opacity: 0.55 }));
    moss.rotation.x = -Math.PI / 2;
    moss.position.y = 0.01;
    group.add(moss);

    // TAŞ BLOKLAR
    for (let i = 0; i < 12; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.9 + Math.random(), 0.14, 0.9 + Math.random()), std(0x4a4f3c, { roughness: 1 }));
      s.rotation.y = Math.random();
      add(s, (Math.random() - 0.5) * bw * 2, 0.07, (Math.random() - 0.5) * 11);
      s.castShadow = false;
    }

    // SÜTUNLAR
    [-1, 1].forEach(side => {
      for (let i = 0; i < 4; i++) {
        const h = 6 + Math.random() * 1.5;
        const col = cyl(0.5, 0.6, h, 10, std(0x5a5f48, { roughness: 1 }));
        add(col, side * (bw + 0.8 + i * 1.1), h / 2, -1.5 - i * 2.4);
        const top = box(1.4, 0.35, 1.4, std(0x4a4f3c));
        add(top, col.position.x, h + 0.1, col.position.z);
      }
    });

    // ARKA DUVAR + KAPI
    const wall = box(bw * 2 + 4, 8, 0.8, std(0x33382a, { roughness: 1 }));
    add(wall, 0, 4, -7.4);
    const door = box(3.4, 5.2, 0.2, std(0x14160f));
    add(door, 0, 2.6, -6.9);
    const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4), glow(0xff9b3d, 0.35));
    doorGlow.position.set(0, 2.4, -6.75);
    group.add(doorGlow);
    animators.push(t => { doorGlow.material.opacity = 0.25 + Math.abs(Math.sin(t * 0.8)) * 0.2; });

    // MEŞALELER
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 2.4;
      const post = cyl(0.09, 0.13, 1.6, 6, std(0x2a2216));
      add(post, x, 0.8, -5.6);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.7, 6), glow(0xffa53d, 0.95));
      add(flame, x, 1.9, -5.6);
      const light = new THREE.PointLight(0xff9b3d, 40, 9, 2);
      light.position.set(x, 2, -5.2);
      group.add(light);
      const base = 1.9;
      animators.push(t => {
        flame.scale.y = 0.8 + Math.sin(t * 9 + i) * 0.22;
        flame.position.y = base + Math.sin(t * 7 + i) * 0.05;
        light.intensity = 32 + Math.sin(t * 11 + i) * 12;
      });
    }

    // AĞAÇLAR / ORMAN
    for (let i = 0; i < 14; i++) {
      const h = 5 + Math.random() * 6;
      const trunk = cyl(0.2, 0.4, h, 6, std(0x241d14));
      add(trunk, (i % 2 ? 1 : -1) * (bw + 2 + Math.random() * 6), h / 2, -6 - Math.random() * 9);
      const leaves = new THREE.Mesh(new THREE.SphereGeometry(1.4 + Math.random(), 8, 6), std(0x1f3a1c, { roughness: 1 }));
      add(leaves, trunk.position.x, h, trunk.position.z);
    }

    // ATEŞ BÖCEKLERİ
    const count = 140;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = 0.5 + Math.random() * 5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20 - 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xc8ff7a, size: 0.1, transparent: true, opacity: 0.85, depthWrite: false });
    disposables.push(pm);
    group.add(new THREE.Points(g, pm));
    animators.push((t, dt) => {
      const p = g.attributes.position.array;
      for (let i = 0; i < count; i++) {
        p[i * 3] += Math.sin(t * 0.9 + i) * dt * 0.6;
        p[i * 3 + 1] += Math.cos(t * 1.3 + i) * dt * 0.4;
        p[i * 3 + 2] += Math.cos(t * 0.7 + i) * dt * 0.4;
      }
      g.attributes.position.needsUpdate = true;
    });

    rimLight(0xff9b3d, -bw, 4, 2, 110);
    rimLight(0x88c070, bw, 4, 2, 90);
    rimLight(0xffffff, 0, 9, 6, 60);
  }


  // ——— ARENA: KOLEZYUM ———
  if (arena.id === "colosseum") {
    const sand = std(0x6b5236, { roughness: 1 });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(bw + 2.6, 40), sand);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    // kum halkaları
    for (let i = 1; i <= 3; i++) {
      const r = new THREE.Mesh(new THREE.RingGeometry(bw * (i / 4), bw * (i / 4) + 0.05, 48), glow(0x2a1e12, 0.5));
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.012;
      group.add(r);
    }

    // taş tribün basamakları
    for (let i = 0; i < 6; i++) {
      const step = cyl(bw + 3.4 + i * 1.1, bw + 3.6 + i * 1.1, 0.7, 36, std(0x3a2f22, { roughness: 1 }));
      step.position.y = 0.35 + i * 0.62;
      step.receiveShadow = true;
      group.add(step);
    }

    // kemerler
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 2.6;
      const h = 6.4 + (i % 2) * 1.2;
      const col = cyl(0.42, 0.52, h, 8, std(0x4a3d2c, { roughness: 1 }));
      add(col, x, h / 2 + 1.4, -10.5);
      const cap = box(1.3, 0.4, 1.3, std(0x3d3224));
      add(cap, x, h + 1.6, -10.5);
    }
    const arcTop = box(26, 1.6, 1.2, std(0x3a2f22));
    add(arcTop, 0, 9.6, -10.5);

    // meşaleler
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 2.9;
      const post = cyl(0.1, 0.16, 1.7, 6, std(0x241a11));
      add(post, x, 0.85, bw + 1.4);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.8, 6), glow(0xffb04a, 0.95));
      add(flame, x, 2.05, bw + 1.4);
      const light = new THREE.PointLight(0xffa33d, 34, 10, 2);
      light.position.set(x, 2.2, bw + 1.2);
      group.add(light);
      animators.push(t => { flame.scale.y = 0.85 + Math.sin(t * 8 + i) * 0.2; light.intensity = 28 + Math.sin(t * 10 + i) * 10; });
    }

    crowd();

    // toz
    const count = 180;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = Math.random() * 6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20 - 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xd8b98a, size: 0.08, transparent: true, opacity: 0.5, depthWrite: false });
    disposables.push(pm);
    group.add(new THREE.Points(g, pm));

    rimLight(0xffa33d, -bw, 4.5, 2, 95);
    rimLight(0x9fc2ff, bw, 5, 1, 70);
  }

  // ——— ARENA: UZAY ———
  if (arena.id === "uzay") {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(bw * 2 + 4, 0.5, bw * 2 + 4), std(0x3b4652, { roughness: 0.55, metalness: 0.55 }));
    deck.position.y = -0.25;
    deck.receiveShadow = true;
    group.add(deck);

    const mat = new THREE.Mesh(new THREE.CircleGeometry(bw * 1.05, 48), std(0x4d5f70, { roughness: 0.85, metalness: 0.2 }));
    mat.rotation.x = -Math.PI / 2;
    mat.position.y = 0.008;
    mat.receiveShadow = true;
    group.add(mat);

    const seamMat = glow(0x54e0ff, 0.75);
    for (let i = -3; i <= 3; i++) {
      const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.07, bw * 2), seamMat);
      seam.rotation.x = -Math.PI / 2;
      seam.position.set(i * 1.9, 0.012, 0);
      group.add(seam);
      const seam2 = new THREE.Mesh(new THREE.PlaneGeometry(bw * 2, 0.07), seamMat);
      seam2.rotation.x = -Math.PI / 2;
      seam2.position.set(0, 0.012, i * 1.9);
      group.add(seam2);
    }

    // gözlem penceresi + yıldızlar
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshBasicMaterial({ color: 0x061423, transparent: true, opacity: 0.95 }));
    glass.position.set(0, 6, -13);
    group.add(glass);
    for (let i = 0; i < 140; i++) {
      const star = new THREE.Mesh(new THREE.SphereGeometry(0.03 + Math.random() * 0.05, 5, 4), glow(0xdff2ff, 0.9));
      star.position.set((Math.random() - 0.5) * 28, 2 + Math.random() * 10, -12.9);
      group.add(star);
    }
    const planet = new THREE.Mesh(new THREE.SphereGeometry(4.4, 24, 18), new THREE.MeshStandardMaterial({ color: 0x2b4a72, roughness: 1, emissive: 0x0a1c34, emissiveIntensity: 0.8 }));
    planet.position.set(-9, 6.4, -13.2);
    group.add(planet);
    const ring = new THREE.Mesh(new THREE.RingGeometry(5.4, 7.4, 40), new THREE.MeshBasicMaterial({ color: 0x6fa8d6, transparent: true, opacity: 0.32, side: THREE.DoubleSide }));
    ring.position.copy(planet.position);
    ring.rotation.x = 1.15;
    ring.rotation.z = 0.3;
    group.add(ring);

    // konsollar / kablolar
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 2.4;
      const panel = box(1.8, 1.2, 0.5, std(0x2d3742, { metalness: 0.7, roughness: 0.4 }));
      add(panel, x, 0.6, bw + 2.2);
      const led = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.08), glow(i % 2 ? 0x54e0ff : 0xff4f3d, 0.9));
      led.position.set(x, 1.0, bw + 1.94);
      group.add(led);
    }

    for (let i = 0; i < 10; i++) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3 + Math.random() * 4, 4), std(0x141a20));
      add(cable, (Math.random() - 0.5) * 18, 5 + Math.random() * 2, -6 - Math.random() * 4);
      cable.rotation.z = (Math.random() - 0.5) * 0.4;
    }

    const lightA = new THREE.PointLight(0x54e0ff, 90, 24, 2);
    lightA.position.set(-bw, 4, 3);
    group.add(lightA);
    const lightB = new THREE.PointLight(0xff4f3d, 70, 22, 2);
    lightB.position.set(bw, 4, 3);
    group.add(lightB);
    animators.push(t => {
      lightA.intensity = 78 + Math.sin(t * 1.6) * 22;
      lightB.intensity = 60 + Math.sin(t * 2.1 + 1) * 18;
    });

    // toz / kıvılcım
    const count = 120;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 24;
      pos[i * 3 + 1] = Math.random() * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0x9fe8ff, size: 0.07, transparent: true, opacity: 0.65, depthWrite: false });
    disposables.push(pm);
    group.add(new THREE.Points(g, pm));
    animators.push((t, dt) => {
      const arr = g.attributes.position.array;
      for (let i = 0; i < count; i++) arr[i * 3 + 1] += dt * 0.25;
      g.attributes.position.needsUpdate = true;
    });

    rimLight(0xffffff, 0, 9, 4, 55);
  }

  // ——— ARENA: ORMAN ———
  if (arena.id === "orman") {
    const moss = std(0x24331f, { roughness: 1 });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(bw + 2.4, bw + 3, 0.6, 40), moss);
    floor.position.y = -0.3;
    floor.receiveShadow = true;
    group.add(floor);

    const circle = new THREE.Mesh(new THREE.RingGeometry(bw - 0.5, bw - 0.2, 64), glow(0x8f6bff, 0.55));
    circle.rotation.x = -Math.PI / 2;
    circle.position.y = 0.02;
    group.add(circle);
    animators.push(t => { circle.material.opacity = 0.35 + Math.abs(Math.sin(t * 0.9)) * 0.3; });

    // rün taşları
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = bw + 1.2;
      const stone = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9 + Math.random() * 0.8, 0.5), std(0x3a3f33, { roughness: 1 }));
      add(stone, Math.cos(a) * r, 0.4, Math.sin(a) * r);
      stone.rotation.y = -a;
      const rune = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.5), glow(0x8f6bff, 0.85));
      rune.position.set(Math.cos(a) * (r - 0.28), 0.55, Math.sin(a) * (r - 0.28));
      rune.rotation.y = -a + Math.PI / 2;
      group.add(rune);
    }

    // ağaçlar
    for (let i = 0; i < 16; i++) {
      const h = 6 + Math.random() * 7;
      const x = (i % 2 ? 1 : -1) * (bw + 2.4 + Math.random() * 6);
      const z = -4 - Math.random() * 12;
      const trunk = cyl(0.26, 0.5, h, 7, std(0x1b1710));
      add(trunk, x, h / 2, z);
      trunk.rotation.z = (Math.random() - 0.5) * 0.18;
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.8 + Math.random() * 1.2, 8, 6), std(0x152a18, { roughness: 1 }));
      add(canopy, x, h - 0.4, z);
    }

    // ay ışığı huzmeleri
    for (let i = 0; i < 3; i++) {
      const beam = new THREE.Mesh(new THREE.ConeGeometry(1.4, 12, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide }));
      beam.position.set((i - 1) * 4.5, 6, -5);
      beam.rotation.x = 0.18;
      group.add(beam);
    }

    const light = new THREE.PointLight(0x8f6bff, 80, 24, 2);
    light.position.set(0, 5, -3);
    group.add(light);
    animators.push(t => { light.intensity = 66 + Math.sin(t * 1.1) * 20; });

    // ateş böcekleri
    const count = 200;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = 0.4 + Math.random() * 6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 22 - 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xd8ff9a, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false });
    disposables.push(pm);
    group.add(new THREE.Points(g, pm));
    animators.push((t, dt) => {
      const arr = g.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3] += Math.sin(t * 0.8 + i) * dt * 0.5;
        arr[i * 3 + 1] += Math.cos(t * 1.2 + i) * dt * 0.35;
      }
      g.attributes.position.needsUpdate = true;
    });

    rimLight(0x8f6bff, -bw, 4, 3, 90);
    rimLight(0x7fffcf, bw, 4, 3, 70);
  }

  // ——— ARENA: FIRTINA ———
  if (arena.id === "firtina") {
    const wetSand = std(0x2b2a26, { roughness: 0.55, metalness: 0.2 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(bw * 2 + 8, 24), wetSand);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    // deniz
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 40, 24, 12), new THREE.MeshStandardMaterial({ color: 0x0e2430, roughness: 0.3, metalness: 0.4 }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -0.35, -22);
    group.add(sea);
    const basePos = sea.geometry.attributes.position.array.slice();
    animators.push((t) => {
      const arr = sea.geometry.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = basePos[i], y = basePos[i + 1];
        arr[i + 2] = Math.sin(x * 0.18 + t * 1.4) * 0.35 + Math.cos(y * 0.22 + t * 1.1) * 0.28;
      }
      sea.geometry.attributes.position.needsUpdate = true;
    });

    // kayalar
    for (let i = 0; i < 12; i++) {
      const r = 0.8 + Math.random() * 1.6;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), std(0x23262a, { roughness: 1 }));
      add(rock, (i % 2 ? 1 : -1) * (bw + 1.4 + Math.random() * 4), r * 0.45, -1 - Math.random() * 9);
      rock.rotation.set(Math.random(), Math.random(), Math.random());
    }

    // mangallar
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 3.4;
      const post = cyl(0.12, 0.2, 1.5, 6, std(0x1a1a1a));
      add(post, x, 0.75, bw + 1.2);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.32, 0.34, 10), std(0x24201c));
      add(bowl, x, 1.6, bw + 1.2);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 6), glow(0xff8a3d, 0.95));
      add(flame, x, 2.1, bw + 1.2);
      const light = new THREE.PointLight(0xff7a2d, 46, 11, 2);
      light.position.set(x, 2.2, bw + 1);
      group.add(light);
      animators.push(t => {
        flame.scale.y = 0.8 + Math.sin(t * 9 + i) * 0.25;
        flame.scale.x = 0.9 + Math.sin(t * 7 + i) * 0.15;
        light.intensity = 38 + Math.sin(t * 12 + i) * 16;
      });
    }

    // şimşek
    const flash = new THREE.PointLight(0xbfe4ff, 0, 60, 2);
    flash.position.set(0, 16, -12);
    group.add(flash);
    let nextFlash = 3;
    animators.push((t, dt) => {
      nextFlash -= dt;
      if (nextFlash <= 0) {
        nextFlash = 4 + Math.random() * 6;
        flash.intensity = 320;
      }
      flash.intensity = Math.max(0, flash.intensity - dt * 900);
    });

    // yağmur
    const count = 320;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = Math.random() * 16;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 22;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xa8c8dd, size: 0.05, transparent: true, opacity: 0.55, depthWrite: false });
    disposables.push(pm);
    group.add(new THREE.Points(g, pm));
    animators.push((t, dt) => {
      const arr = g.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] -= dt * 14;
        if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 16;
      }
      g.attributes.position.needsUpdate = true;
    });

    rimLight(0xff7a2d, -bw, 4, 3, 90);
    rimLight(0x88c8ff, bw, 5, 2, 75);
  }

  // ——— ARENA: ÇÖL MEYDANI ———
  if (arena.id === "kum") {
    const sand = std(0x6b573a, { roughness: 1 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(bw * 2 + 14, 30), sand);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    const platform = cyl(bw + 0.9, bw + 1.3, 0.34, 40, std(0x655034, { roughness: 0.95 }));
    add(platform, 0, -0.15, 0);
    const ring = new THREE.Mesh(new THREE.RingGeometry(bw + 0.2, bw + 0.42, 48), glow(0xffd27a, 0.32));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.012;
    group.add(ring);

    // kırık sütunlar
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      const r = bw + 2.2 + Math.random() * 2.4;
      const h = 2.4 + Math.random() * 4.2;
      const col = cyl(0.42, 0.52, h, 9, std(0x7f6d4a, { roughness: 0.95 }));
      add(col, Math.cos(a) * r, h / 2, Math.sin(a) * r - 3);
      col.rotation.z = (Math.random() - 0.5) * 0.12;
      const cap = box(1.2, 0.34, 1.2, std(0x6d5f44));
      add(cap, col.position.x, h + 0.1, col.position.z);
    }
    // kum tepeleri
    for (let i = 0; i < 6; i++) {
      const dune = new THREE.Mesh(new THREE.SphereGeometry(2.4 + Math.random() * 2.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), sand);
      dune.position.set((i - 2.5) * 5.5, -0.4, -14 - Math.random() * 6);
      dune.scale.y = 0.35;
      group.add(dune);
    }
    // toz
    const count = 240;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = Math.random() * 6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xffe0a8, size: 0.07, transparent: true, opacity: 0.4, depthWrite: false });
    disposables.push(pm);
    group.add(new THREE.Points(g, pm));
    animators.push((t, dt) => {
      const arr = g.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3] += dt * (0.9 + Math.sin(t + i) * 0.4);
        if (arr[i * 3] > 13) arr[i * 3] = -13;
      }
      g.attributes.position.needsUpdate = true;
    });
    rimLight(0xffcf8a, -bw, 4, 3, 70);
    rimLight(0xff9a4a, bw, 3.5, -2, 48);
  }

  // ——— ARENA: KRİSTAL MAĞARA ———
  if (arena.id === "kristal") {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(bw * 2 + 10, 26), std(0x161824, { roughness: 0.5, metalness: 0.3 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    const platform = cyl(bw + 0.8, bw + 1.1, 0.3, 6, std(0x232a3a, { roughness: 0.4, metalness: 0.4 }));
    add(platform, 0, -0.14, 0);
    platform.rotation.y = Math.PI / 6;

    const crystals = [];
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = bw + 1.4 + Math.random() * 6;
      const h = 1.4 + Math.random() * 4.6;
      const mat = new THREE.MeshStandardMaterial({
        color: 0x8fe6ff, roughness: 0.18, metalness: 0.1,
        transparent: true, opacity: 0.82, emissive: 0x2a8fb0, emissiveIntensity: 0.9
      });
      disposables.push(mat);
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.28 + Math.random() * 0.4, h, 5), mat);
      add(shard, Math.cos(a) * r, h / 2 - 0.2, Math.sin(a) * r - 3.5);
      shard.rotation.z = (Math.random() - 0.5) * 0.4;
      shard.rotation.x = (Math.random() - 0.5) * 0.3;
      crystals.push({ shard, phase: Math.random() * 6.28, base: h });
    }
    animators.push(t => {
      for (const c of crystals) {
        const p = 0.85 + Math.sin(t * 1.6 + c.phase) * 0.15;
        c.shard.material.emissiveIntensity = 0.55 + p * 0.8;
        c.shard.scale.y = 0.97 + Math.sin(t * 1.2 + c.phase) * 0.03;
      }
    });
    // tavan kristalleri
    for (let i = 0; i < 10; i++) {
      const h = 1.6 + Math.random() * 3;
      const mat = new THREE.MeshStandardMaterial({ color: 0x7fd8f0, roughness: 0.2, transparent: true, opacity: 0.7, emissive: 0x1f6f8a, emissiveIntensity: 0.8 });
      disposables.push(mat);
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.3, h, 5), mat);
      add(shard, (Math.random() - 0.5) * 18, 8.4 - h / 2, -6 - Math.random() * 8);
      shard.rotation.x = Math.PI;
    }
    rimLight(0x9df0ff, -bw, 4.5, 2, 130);
    rimLight(0x5fa8ff, bw, 4, -3, 95);
  }

  // ——— ARENA: ASİT FABRİKASI ———
  if (arena.id === "asit") {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(bw * 2 + 12, 28), std(0x363c3d, { roughness: 0.65, metalness: 0.45 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    // platform ızgarası
    const grateMat = std(0x4c554a, { roughness: 0.55, metalness: 0.65 });
    const platform = box(bw * 2 + 1.4, 0.26, 5.2, grateMat);
    add(platform, 0, -0.12, 0);
    for (let i = 0; i < 14; i++) {
      const bar = box(bw * 2 + 1.2, 0.06, 0.08, std(0x141714, { metalness: 0.7, roughness: 0.5 }));
      add(bar, 0, 0.02, -2.4 + i * 0.38);
    }

    // asit havuzları
    for (const [x, z, r] of [[-bw - 3.4, -4, 2.6], [bw + 3.6, -3, 3.0], [-bw - 5.5, 4, 2.2], [bw + 5.8, 5, 2.4]]) {
      const pool = new THREE.Mesh(new THREE.CircleGeometry(r, 24), glow(0x7dff3a, 0.85));
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(x, -0.28, z);
      group.add(pool);
      const light = new THREE.PointLight(0x7dff3a, 60, 16, 2);
      light.position.set(x, 1.2, z);
      group.add(light);
      animators.push(t => {
        pool.scale.setScalar(1 + Math.sin(t * 1.1 + x) * 0.03);
        pool.material.opacity = 0.7 + Math.sin(t * 2.2 + z) * 0.15;
      });
    }

    // borular ve tanklar
    for (let i = 0; i < 6; i++) {
      const tank = cyl(0.8, 0.8, 3.2, 12, std(0x4a4f46, { metalness: 0.55, roughness: 0.6 }));
      add(tank, (i - 2.5) * 3.6, 1.6, -9 - Math.random() * 4);
      const pipe = cyl(0.16, 0.16, 14, 8, std(0x3a3f36, { metalness: 0.6 }));
      add(pipe, (i - 2.5) * 3.6, 3.3, -7.4);
      pipe.rotation.z = Math.PI / 2;
    }
    // buhar
    const count = 200;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 24;
      pos[i * 3 + 1] = Math.random() * 9;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xa8ff8a, size: 0.11, transparent: true, opacity: 0.3, depthWrite: false });
    disposables.push(pm);
    group.add(new THREE.Points(g, pm));
    animators.push((t, dt) => {
      const arr = g.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] += dt * 0.8;
        if (arr[i * 3 + 1] > 9) arr[i * 3 + 1] = 0;
      }
      g.attributes.position.needsUpdate = true;
    });
    // tavan lambaları — platformu aydınlatır
    for (const [lx, lz] of [[-bw * 0.55, -1.2], [bw * 0.55, -1.2], [0, 2.2]]) {
      const lampMat = glow(0xd8ffe0, 0.9);
      const lamp = box(1.8, 0.08, 0.34, lampMat);
      add(lamp, lx, 5.4, lz);
      const pl = new THREE.PointLight(0xe8ffd8, 48, 14, 2);
      pl.position.set(lx, 5.0, lz);
      group.add(pl);
    }

    rimLight(0x9dff4a, -bw, 4, 2, 110);
    rimLight(0xffd24a, bw, 5, -4, 60);
  }

  // ——— ARENA: YIKIK ŞEHİR ———
  if (arena.id === "sehir") {
    const asphalt = std(0x2a2d33, { roughness: 0.9 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(bw * 2 + 16, 34), asphalt);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    // yol çizgileri
    for (let i = 0; i < 12; i++) {
      const line = box(0.22, 0.02, 1.6, glow(0xd8c46a, 0.5));
      add(line, (Math.random() - 0.5) * 2.4, 0.02, -16 + i * 2.6);
    }
    const platform = cyl(bw + 0.7, bw + 0.9, 0.2, 32, std(0x24262c, { roughness: 0.85 }));
    add(platform, 0, -0.09, 0);

    // yıkık binalar
    for (let i = 0; i < 10; i++) {
      const w = 2.6 + Math.random() * 4;
      const h = 6 + Math.random() * 14;
      const b = box(w, h, 2.6 + Math.random() * 4, std(0x2e3138, { roughness: 0.95 }));
      add(b, (i % 2 ? 1 : -1) * (bw + 3.4 + Math.random() * 7), h / 2, -6 - Math.random() * 14);
      b.rotation.y = (Math.random() - 0.5) * 0.5;
      // kırık pencere ışıkları
      const win = box(w * 0.28, 0.5, 0.06, glow(0xffb066, 0.7));
      add(win, b.position.x, h * 0.55, b.position.z + 1.4);
    }
    // terk edilmiş araçlar
    for (let i = 0; i < 5; i++) {
      const car = box(1.8, 0.7, 3.4, std(0x2b2f36, { metalness: 0.4, roughness: 0.7 }));
      add(car, (i % 2 ? 1 : -1) * (bw + 1.8 + Math.random() * 4), 0.36, 2 - Math.random() * 10);
      car.rotation.y = Math.random() * 0.8;
      car.rotation.z = (Math.random() - 0.5) * 0.12;
    }
    // toz
    const count = 260;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = Math.random() * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 22;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xd8c8b0, size: 0.08, transparent: true, opacity: 0.32, depthWrite: false });
    disposables.push(pm);
    group.add(new THREE.Points(g, pm));
    animators.push((t, dt) => {
      const arr = g.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3] += dt * 0.6;
        if (arr[i * 3] > 15) arr[i * 3] = -15;
      }
      g.attributes.position.needsUpdate = true;
    });
    // sokak lambaları
    for (const [lx, lz] of [[-bw - 1.2, 1.6], [bw + 1.2, 1.6], [-bw - 1.2, -5.2], [bw + 1.2, -5.2]]) {
      const pole = cyl(0.09, 0.11, 5.2, 8, std(0x3a3f46, { metalness: 0.6, roughness: 0.5 }));
      add(pole, lx, 2.6, lz);
      const headLamp = box(1.0, 0.14, 0.4, glow(0xffd9a0, 0.95));
      add(headLamp, lx, 5.2, lz);
      const pl = new THREE.PointLight(0xffd9a0, 55, 13, 2);
      pl.position.set(lx, 4.9, lz);
      group.add(pl);
    }

    rimLight(0xff9a4a, -bw, 4, 3, 120);
    rimLight(0x4aa8ff, bw, 5, -3, 90);
  }

  // uzaktaki dekor gölge üretmesin — ağır haritalarda FPS korunur
  group.traverse(o => {
    if (o.isMesh && (Math.hypot(o.position.x, o.position.z) > 7 || o.position.y > 3.2)) o.castShadow = false;
  });

  return {
    group,
    update(t, dt) { for (const fn of animators) fn(t, dt); },
    dispose() {
      group.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach(m => m.dispose());
        }
      });
      scene.remove(group);
      disposables.forEach(m => m.dispose());
    }
  };
}
