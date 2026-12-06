// RAGE ARENA — İNSAN ANATOMİLİ SAVAŞÇI
// Gerçek oranlı iskelet (pelvis → omurga → göğüs → boyun → kafa, iki eklemli kol/bacak),
// bacak IK ile yere basan ayaklar, ağırlık merkezi, ön hazırlık (anticipation),
// takip (follow-through), ikincil hareket (saç/pelerin/kumaş) ve yönlü hasar tepkileri.

const HIP_Y = 0.98;
const THIGH = 0.455;
const SHIN = 0.44;
const ANKLE_Y = 0.085;
const UPPER_ARM = 0.315;
const FOREARM = 0.29;
const HAND = 0.19;

const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeInCubic = t => t * t * t;
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
const smooth = t => t * t * (3 - 2 * t);
const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / Math.max(0.0001, b - a)));
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Saldırı klipleri: el hedefi / gövde dönüşü / ağırlık kayması eğrileri
// p: 0..1 ilerleme. Her klip kendi ritmini (hazırlık-vuruş-toparlanma) taşır.
function clipAttack(type, p) {
  const P = {
    hipDrop: 0, hipShift: 0, hipYaw: 0,
    spinePitch: 0, spineYaw: 0, spineRoll: 0,
    chestPitch: 0, chestYaw: 0, chestRoll: 0,
    headPitch: 0, headYaw: 0,
    armL: [-0.2, 0, -0.22], armR: [-0.2, 0, 0.22],
    elbowL: [-0.55, 0, 0], elbowR: [-0.55, 0, 0],
    wristL: [0, 0, 0], wristR: [0, 0, 0],
    footL: [0, 0], footR: [0, 0], footLift: 0, footPitchL: 0, footPitchR: 0,
    rootLean: 0, shrug: 0
  };

  if (type === "light" || type === "punch") {
    // Jab: kısa hazırlık, keskin uzanma, hızlı geri çekilme — ağırlık ön ayağa
    const wind = seg(p, 0, 0.14);
    const snap = seg(p, 0.14, 0.38);
    const hold = seg(p, 0.38, 0.48);
    const rec = seg(p, 0.48, 1);
    const ext = easeOutBack(snap) * (1 - easeInCubic(rec) * 0.95) * (1 - hold * 0.05);
    P.hipYaw = -0.18 * wind - 0.42 * ext + 0.16 * rec;
    P.chestYaw = -0.22 * wind - 0.72 * ext + 0.2 * rec;
    P.spineYaw = -0.12 * wind - 0.32 * ext + 0.1 * rec;
    P.armR = [-0.35 - wind * 0.35, 0.12 + wind * 0.08, 0.42 + ext * 0.55];
    P.elbowR = [lerp(-1.55, -0.05, ext), 0.05 * ext, 0];
    P.wristR = [0.15 * ext, -0.2 * ext, 0];
    P.armL = [-0.95 - wind * 0.15, -0.18, -0.55 - ext * 0.12];
    P.elbowL = [-1.85, 0, 0];
    P.hipDrop = 0.04 * wind + 0.08 * ext;
    P.hipShift = 0.04 * wind + 0.10 * ext;
    P.headPitch = 0.06 * ext;
    P.headYaw = -0.08 * ext;
    P.chestPitch = 0.06 * wind + 0.12 * ext;
    P.footR = [0.06 + 0.06 * ext, 0.02];
    P.footL = [-0.04, 0.04];
    P.footPitchR = 0.35 * ext;
    P.rootLean = 0.06 * ext;
  }

  if (type === "heavy") {
    // Ağır yumruk: derin yükleme, tüm gövde döner, takip uzun
    const wind = seg(p, 0, 0.30);
    const snap = seg(p, 0.30, 0.52);
    const rec = seg(p, 0.58, 1);
    const load = easeInOut(wind);
    const ext = easeOutCubic(snap) * (1 - easeInOut(rec) * 0.96);
    P.hipYaw = -0.55 * load + 0.95 * ext;
    P.spineYaw = -0.35 * load + 0.55 * ext;
    P.chestYaw = -0.65 * load + 1.05 * ext;
    P.spinePitch = 0.12 * load + 0.10 * ext;
    P.chestPitch = 0.18 * load + 0.14 * ext;
    P.armR = [-0.75 - load * 0.55, 0.25 - ext * 0.45, 0.35 + ext * 0.5];
    P.elbowR = [lerp(-2.05, -0.12, ext), 0, 0];
    P.wristR = [0.2 * ext, -0.15 * ext, 0];
    P.armL = [-0.55 - load * 0.2, -0.35, -0.55 - ext * 0.45];
    P.elbowL = [-1.75, 0, 0];
    P.hipDrop = 0.12 * load + 0.14 * ext;
    P.hipShift = 0.08 * load + 0.16 * ext;
    P.headPitch = 0.1 * ext;
    P.headYaw = -0.12 * ext;
    P.footR = [0.12 * load + 0.08 * ext, -0.05];
    P.footL = [-0.06, 0.06];
    P.footPitchR = 0.55 * ext;
    P.rootLean = 0.08 * load + 0.14 * ext;
    P.shrug = 0.12 * load;
  }

  if (type === "kick") {
    // Yuvarlak tekme: diz çek → kalça aç → bacak uzar, kollar denge
    const chamber = seg(p, 0, 0.24);
    const snap = seg(p, 0.24, 0.48);
    const rec = seg(p, 0.55, 1);
    const ch = easeOutCubic(chamber);
    const ext = easeOutCubic(snap) * (1 - easeInOut(rec));
    P.hipDrop = -0.04 - 0.10 * ch - 0.06 * ext;
    P.hipYaw = 0.55 * ch + 0.75 * ext;
    P.spineYaw = 0.22 * ch + 0.35 * ext;
    P.chestYaw = -0.35 * ch - 0.65 * ext;
    P.spinePitch = -0.12 * ch - 0.28 * ext;
    P.chestPitch = -0.18 * ch - 0.32 * ext;
    P.spineRoll = -0.18 * ch - 0.35 * ext;
    P.chestRoll = -0.12 * ext;
    P.armL = [-0.55 - 0.35 * ch, 0.15, -0.85 - 0.35 * ext];
    P.elbowL = [-0.95, 0, 0];
    P.armR = [0.35 + 0.45 * ch, -0.15, 0.75 + 0.35 * ext];
    P.elbowR = [-0.65, 0, 0];
    P.footR = [0.35 * ch + 0.85 * ext, -0.15 - 1.15 * ext];
    P.footPitchR = 0.55 * ch + 0.75 * ext;
    P.footL = [-0.08, 0.06 + 0.04 * ch];
    P.footPitchL = -0.15 * ext;
    P.headYaw = -0.25 * ext;
    P.headPitch = 0.08 * ext;
    P.rootLean = -0.06 * ext;
  }

  if (type === "sweep") {
    // Alçak süpürme: çök, bacak yere yakın döner
    const drop = easeOutCubic(seg(p, 0, 0.22));
    const swing = seg(p, 0.22, 0.55);
    const rec = seg(p, 0.62, 1);
    const s = easeOutCubic(swing) * (1 - easeInOut(rec));
    P.hipDrop = 0.52 * drop * (1 - rec * 0.8);
    P.hipYaw = -0.55 * drop - 0.95 * s;
    P.spineYaw = -0.35 * s;
    P.chestYaw = -0.55 * s;
    P.spinePitch = 0.38 * drop;
    P.chestPitch = 0.28 * drop;
    P.armL = [-0.45, 0.1, -0.95];
    P.elbowL = [-0.65, 0, 0];
    P.armR = [0.55, -0.1, 0.75];
    P.elbowR = [-0.55, 0, 0];
    P.footR = [0.55 + 0.65 * s, -0.05 - 0.35 * s];
    P.footPitchR = 0.85;
    P.footL = [-0.16, 0.28 - 0.18 * drop];
    P.footPitchL = 0.15;
    P.headPitch = 0.22 * drop;
    P.rootLean = 0.08 * drop;
  }

  if (type === "uppercut") {
    // Aparkat: çök → patlayıcı yukarı, kalça ve omuz birlikte
    const dip = seg(p, 0, 0.26);
    const rise = seg(p, 0.26, 0.52);
    const rec = seg(p, 0.60, 1);
    const d = easeInOut(dip);
    const r = easeOutCubic(rise) * (1 - easeInOut(rec) * 0.9);
    P.hipDrop = 0.22 * d - 0.14 * r;
    P.hipYaw = -0.25 * d + 0.55 * r;
    P.spinePitch = 0.22 * d - 0.32 * r;
    P.chestPitch = 0.28 * d - 0.42 * r;
    P.chestYaw = 0.15 * d + 0.55 * r;
    P.spineYaw = 0.12 * d + 0.28 * r;
    P.armR = [-1.85 * (1 - r * 0.15) + r * 0.35, 0.18 - 0.25 * r, 0.28 - r * 0.15];
    P.elbowR = [lerp(-2.0, -0.08, r), 0, 0];
    P.wristR = [-0.25 * r, 0, 0];
    P.armL = [-0.65 - 0.2 * d, -0.25, -0.45];
    P.elbowL = [-1.7, 0, 0];
    P.headPitch = 0.12 * d - 0.28 * r;
    P.footR = [0.05, -0.04 - 0.12 * r];
    P.footL = [-0.05, 0.05 + 0.04 * d];
    P.footPitchR = 0.55 * r;
    P.rootLean = 0.06 * d - 0.08 * r;
  }

  if (type === "special") {
    const charge = easeInOut(seg(p, 0, 0.36));
    const fire = easeOutCubic(seg(p, 0.36, 0.62));
    const rec = seg(p, 0.70, 1);
    const f = fire * (1 - easeInOut(rec) * 0.5);
    P.hipDrop = 0.18 * charge - 0.06 * f;
    P.hipYaw = -0.45 * charge + 0.85 * f;
    P.spinePitch = 0.22 * charge - 0.28 * f;
    P.chestPitch = 0.26 * charge - 0.35 * f;
    P.chestYaw = 0.15 * charge + 0.7 * f;
    P.armR = [-2.35 * charge + 1.7 * f, 0.22, 0.35 + 0.2 * f];
    P.elbowR = [lerp(-2.05, -0.1, f), 0, 0];
    P.armL = [-1.65 * charge, -0.4 * charge, -0.5 - 0.45 * charge];
    P.elbowL = [-2.15 * charge, 0, 0];
    P.headPitch = 0.12 * charge - 0.2 * f;
    P.footL = [-0.12 * charge, 0.08];
    P.footR = [0.14 * charge, -0.06];
    P.rootLean = 0.1 * charge + 0.14 * f;
    P.shrug = 0.2 * charge;
  }

  if (type === "combo") {
    const a = Math.sin(p * Math.PI * 3.2);
    const b = Math.sin(p * Math.PI * 3.2 + Math.PI);
    const w = Math.sin(Math.min(1, p * 1.05) * Math.PI);
    P.hipYaw = a * 0.42;
    P.spineYaw = a * 0.28;
    P.chestYaw = a * 0.55;
    P.hipDrop = 0.07 * w;
    P.hipShift = 0.08 * w;
    P.armR = [-0.45 + a * 0.55, 0.1, 0.45 + Math.max(0, a) * 0.45];
    P.elbowR = [lerp(-1.6, -0.15, Math.max(0, a)), 0, 0];
    P.armL = [-0.45 + b * 0.55, -0.1, -0.45 - Math.max(0, b) * 0.45];
    P.elbowL = [lerp(-1.6, -0.15, Math.max(0, b)), 0, 0];
    P.chestPitch = 0.1 * w;
    P.footR = [0.06 * a, 0];
    P.footL = [-0.06 * b, 0];
  }

  if (type === "throw") {
    const grab = seg(p, 0, 0.28);
    const lift = seg(p, 0.28, 0.55);
    const slam = seg(p, 0.55, 0.82);
    const g = easeOutCubic(grab);
    const l = easeOutCubic(lift);
    const s = easeInCubic(slam);
    P.hipDrop = 0.12 * g - 0.18 * l + 0.28 * s;
    P.hipYaw = 0.4 * g - 0.5 * l + 0.3 * s;
    P.spinePitch = 0.15 * g - 0.35 * l + 0.45 * s;
    P.chestPitch = 0.18 * g - 0.4 * l + 0.5 * s;
    P.armR = [-1.2 * g - 0.4 * l, 0.2, 0.55 + 0.3 * l];
    P.elbowR = [lerp(-1.5, -0.4, g + l * 0.5), 0, 0];
    P.armL = [-1.1 * g - 0.3 * l, -0.2, -0.5 - 0.25 * l];
    P.elbowL = [lerp(-1.5, -0.4, g + l * 0.5), 0, 0];
    P.rootLean = -0.08 * l + 0.12 * s;
    P.headPitch = 0.1 * g - 0.15 * l + 0.2 * s;
  }

  if (type === "air") {
    const s = easeOutCubic(seg(p, 0.05, 0.45)) * (1 - seg(p, 0.55, 1));
    P.hipDrop = 0.04;
    P.chestPitch = -0.12 * s;
    P.spinePitch = -0.08 * s;
    P.armR = [-0.55 - 0.4 * s, 0.15, 0.55 + 0.35 * s];
    P.elbowR = [lerp(-1.4, -0.2, s), 0, 0];
    P.armL = [-0.85, -0.2, -0.55];
    P.elbowL = [-1.4, 0, 0];
    P.footR = [0.1, -0.25 * s];
    P.footL = [-0.1, 0.15];
    P.footPitchR = 0.4 * s;
  }

  if (type === "dive") {
    const s = easeInOut(seg(p, 0, 0.55)) * (1 - seg(p, 0.7, 1) * 0.7);
    P.hipDrop = -0.04 - 0.08 * s;
    P.hipYaw = 0.4 * s;
    P.spinePitch = -0.45 * s;
    P.chestPitch = -0.55 * s;
    P.armL = [-1.55, 0.25, -0.85];
    P.armR = [-1.55, -0.25, 0.85];
    P.elbowL = [-0.85, 0, 0];
    P.elbowR = [-0.85, 0, 0];
    P.footL = [-0.12, 0.35 * s];
    P.footR = [0.12, 0.4 * s];
    P.footPitchL = 0.6;
    P.footPitchR = 0.7;
    P.rootLean = -0.25 * s;
  }

  if (type === "parry") {
    const s = Math.sin(Math.min(1, p * 1.4) * Math.PI);
    P.hipDrop = 0.04 * s;
    P.chestYaw = 0.25 * s;
    P.armL = [-1.7, 0.35, -0.2];
    P.armR = [-1.7, -0.25, 0.25];
    P.elbowL = [-2.2, 0, 0];
    P.elbowR = [-2.15, 0, 0];
    P.wristL = [0, 0.5, 0];
    P.wristR = [0, -0.5, 0];
  }

  return P;
}


export class Fighter3D {
  constructor(character, scene, THREE, facing = 1) {
    this.THREE = THREE;
    this.char = character;
    this.scene = scene;
    this.facing = facing;
    this.materials = [];
    this.glowParts = [];
    this.phase = 0;
    this.breath = Math.random() * 6;
    this.time = 0;
    this.hips = { y: HIP_Y, z: 0 };
    this.springs = [];
    this.footAngles = {
      L: { hip: 0, knee: 0, foot: 0, vHip: 0, vKnee: 0, vFoot: 0 },
      R: { hip: 0, knee: 0, foot: 0, vHip: 0, vKnee: 0, vFoot: 0 }
    };
    this.cur = {
      pelvisY: 0, pelvisZ: 0, pelvisYaw: 0, pelvisRoll: 0, pelvisPitch: 0,
      spinePitch: 0, spineYaw: 0, spineRoll: 0,
      chestPitch: 0, chestYaw: 0, chestRoll: 0,
      neckPitch: 0, neckYaw: 0, neckRoll: 0,
      headPitch: 0, headYaw: 0, headRoll: 0,
      armL: [-0.2, 0, -0.22], armR: [-0.2, 0, 0.22],
      elbowL: [-0.55, 0, 0], elbowR: [-0.55, 0, 0],
      wristL: [0, 0, 0], wristR: [0, 0, 0],
      rootLean: 0, shrug: 0
    };
    // hız kanalları (yay-sönüm fizik motoru)
    this.vel = {
      pelvisY: 0, pelvisZ: 0, pelvisYaw: 0, pelvisRoll: 0,
      spinePitch: 0, spineYaw: 0, spineRoll: 0,
      chestPitch: 0, chestYaw: 0, chestRoll: 0,
      neckPitch: 0, neckYaw: 0, neckRoll: 0,
      headPitch: 0, headYaw: 0, headRoll: 0,
      rootLean: 0,
      armL: [0, 0, 0], armR: [0, 0, 0],
      elbowL: [0, 0, 0], elbowR: [0, 0, 0],
      wristL: [0, 0, 0], wristR: [0, 0, 0]
    };
    // ağırlık merkezi / momentum kalıntısı
    this.com = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    this.angMom = { pitch: 0, yaw: 0, roll: 0 }; // gövde açısal momentum
    this.squash = 1; // iniş sıkışması (1 = normal)
    this.landT = 0;
    this.prevChestYaw = 0;
    this.prevGrounded = true;
    this.sec = { // ikincil hareket yayları
      hair: { x: 0, v: 0 },
      cloak: { x: 0, v: 0 },
      tail: { x: 0, v: 0 },
      sash: { z: 0.35, v: 0 }
    };

    this.root = new THREE.Group();
    this.rig = new THREE.Group();
    this.root.add(this.rig);
    scene.add(this.root);

    this.build();
  }

  // ————————————————————— MALZEME —————————————————————
  mat(color, opts = {}) {
    const m = new this.THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.08, ...opts });
    this.materials.push(m);
    return m;
  }

  emat(color, intensity = 1) {
    const m = new this.THREE.MeshBasicMaterial({ color });
    this.materials.push(m);
    return m;
  }

  part(geo, material, parent, x = 0, y = 0, z = 0) {
    const mesh = new this.THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // kas profili: lathe ile organik silindir (üstte kalın, eklemde ince)
  limb(profile, material, parent, opts = {}) {
    const THREE = this.THREE;
    const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
    const geo = new THREE.LatheGeometry(pts, opts.seg || 14);
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // ————————————————————— İSKELET + GÖVDE —————————————————————
  build() {
    const THREE = this.THREE;
    const p = this.char.palette;
    const look = this.char.look || {};
    const s = look.scale || 1;
    const b = look.build || 1;

    const skinMat = this.mat(p.skin, { roughness: 0.66, metalness: 0.02 });
    const suitMat = this.mat(p.primary, { roughness: 0.62, metalness: 0.1 });
    const darkMat = this.mat(p.secondary, { roughness: 0.8, metalness: 0.08 });
    const trimMat = this.mat(p.trim, { roughness: 0.45, metalness: 0.45 });
    const hairMat = this.mat(p.hair, { roughness: 0.85, metalness: 0.02 });
    const gloveMat = this.mat(this.char.look && this.char.look.gear === "wraps" ? 0x9c1d1d : p.secondary, { roughness: 0.85 });
    const glowMat = this.emat(p.accent);
    this.glowParts.push(glowMat);

    this.mats = { skinMat, suitMat, darkMat, trimMat, hairMat, glowMat, gloveMat };
    this.rig.scale.setScalar(s);

    // PELVIS
    this.hipsGrp = new THREE.Group();
    this.hipsGrp.position.y = HIP_Y;
    this.rig.add(this.hipsGrp);

    const pelvis = this.limb([
      [0.0, -0.145], [0.14, -0.13], [0.17, -0.03], [0.182, 0.06], [0.165, 0.13], [0.0, 0.15]
    ], suitMat, this.hipsGrp);
    pelvis.scale.set(1.0 * b, 1, 0.7);

    // kalça kumaşı (kemer hattı)
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.178 * b, 0.186 * b, 0.075, 18), trimMat);
    belt.scale.z = 0.74;
    belt.position.y = 0.11;
    belt.castShadow = true;
    this.hipsGrp.add(belt);

    // OMURGA
    this.spineLow = new THREE.Group();
    this.spineLow.position.y = 0.1;
    this.hipsGrp.add(this.spineLow);

    this.spineUp = new THREE.Group();
    this.spineUp.position.y = 0.16;
    this.spineLow.add(this.spineUp);

    this.chest = new THREE.Group();
    this.chest.position.y = 0.17;
    this.spineUp.add(this.chest);

    // karın (bel incelir)
    this.limb([
      [0.0, -0.03], [0.152, -0.02], [0.162, 0.06], [0.178, 0.14], [0.196, 0.2], [0.0, 0.21]
    ], suitMat, this.spineLow).scale.set(b, 1, 0.7);

    // göğüs kafesi: geniş omuz, dar bel
    const torso = this.limb([
      [0.0, -0.03], [0.185, -0.02], [0.212, 0.06], [0.238, 0.15], [0.232, 0.24], [0.185, 0.285], [0.0, 0.295]
    ], suitMat, this.chest);
    torso.scale.set(1.0 * b, 1, 0.7);

    // göğüs kasları
    [-1, 1].forEach(side => {
      const pec = new THREE.Mesh(new THREE.SphereGeometry(0.098 * b, 14, 10), suitMat);
      pec.scale.set(1.3, 0.78, 0.55);
      pec.position.set(side * 0.086 * b, 0.175, 0.128);
      pec.castShadow = true;
      this.chest.add(pec);
    });
    // karın kası blokları
    for (let row = 0; row < 3; row++) {
      [-1, 1].forEach(side => {
        const ab = new THREE.Mesh(new THREE.SphereGeometry(0.045 * b, 8, 6), suitMat);
        ab.scale.set(1, 0.72, 0.42);
        ab.position.set(side * 0.043 * b, 0.09 - row * 0.062, 0.128 - row * 0.006);
        this.spineLow.add(ab);
      });
    }
    // sırt / trapez
    const traps = new THREE.Mesh(new THREE.SphereGeometry(0.16 * b, 14, 10), suitMat);
    traps.scale.set(1.25, 0.5, 0.66);
    traps.position.set(0, 0.268, -0.035);
    this.chest.add(traps);
    [-1, 1].forEach(side => {
      const lat = new THREE.Mesh(new THREE.SphereGeometry(0.11 * b, 12, 8), suitMat);
      lat.scale.set(0.62, 1.15, 0.46);
      lat.position.set(side * 0.165 * b, 0.06, -0.03);
      this.chest.add(lat);
    });

    // BOYUN
    this.neck = new THREE.Group();
    this.neck.position.y = 0.29;
    this.chest.add(this.neck);

    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 12), skinMat);
    neckMesh.position.y = 0.045;
    neckMesh.castShadow = true;
    this.neck.add(neckMesh);
    // boyun kasları (sternokleidomastoid)
    [-1, 1].forEach(side => {
      const scm = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.09, 3, 6), skinMat);
      scm.position.set(side * 0.038, 0.02, 0.035);
      scm.rotation.z = side * -0.18;
      this.neck.add(scm);
    });

    // KAFA
    this.head = new THREE.Group();
    this.head.position.y = 0.11;
    this.neck.add(this.head);
    this.buildHead(skinMat, hairMat, glowMat, trimMat);
    this.head.scale.setScalar(1.1);

    // ————————————————————— KOLLAR —————————————————————
    this.arms = {};
    this.hands = {};
    [-1, 1].forEach(side => {
      const key = side < 0 ? "L" : "R";
      const clav = new THREE.Group();
      clav.position.set(side * 0.055 * b, 0.24, 0.0);
      this.chest.add(clav);

      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.125 * b, -0.035, 0);
      clav.add(shoulder);

      // omuz kapsülü
      const delt = new THREE.Mesh(new THREE.SphereGeometry(0.078 * b, 14, 12), suitMat);
      delt.scale.set(1.0, 1.2, 1.0);
      delt.castShadow = true;
      shoulder.add(delt);

      // üst kol: biceps şişkinliği
      const upper = this.limb([
        [0.0, -0.005], [0.066, 0.0], [0.072, -0.075], [0.062, -0.17], [0.05, -0.29], [0.0, -0.31]
      ], suitMat, shoulder);
      upper.scale.x = 1.0 * b;

      const elbow = new THREE.Group();
      elbow.position.y = -UPPER_ARM;
      shoulder.add(elbow);

      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.05 * b, 12, 10), skinMat);
      elbowJoint.scale.set(1, 0.9, 0.95);
      elbow.add(elbowJoint);

      const fore = this.limb([
        [0.0, 0.02], [0.055, 0.0], [0.062, -0.075], [0.046, -0.19], [0.034, -0.275], [0.0, -0.29]
      ], skinMat, elbow);
      fore.scale.x = b;

      const wrist = new THREE.Group();
      wrist.position.y = -FOREARM;
      elbow.add(wrist);

      const hand = this.buildHand(gloveMat, skinMat, b);
      wrist.add(hand.group);

      this.arms[key] = { shoulder, elbow, wrist, clav, delt };
      this.hands[key] = hand;
    });

    // ————————————————————— BACAKLAR —————————————————————
    this.legs = {};
    this.feet = {};
    this._tmpVec = new THREE.Vector3();
    this._tmpVec2 = new THREE.Vector3();
    [-1, 1].forEach(side => {
      const key = side < 0 ? "L" : "R";
      const hip = new THREE.Group();
      hip.position.set(side * 0.092 * b, -0.03, 0);
      this.hipsGrp.add(hip);

      const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.082 * b, 12, 10), suitMat);
      hip.add(hipJoint);

      const thigh = this.limb([
        [0.0, 0.02], [0.1, 0.0], [0.106, -0.11], [0.086, -0.27], [0.06, -0.43], [0.0, -0.45]
      ], suitMat, hip);
      thigh.scale.x = b;

      const knee = new THREE.Group();
      knee.position.y = -THIGH;
      hip.add(knee);

      const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.058 * b, 12, 10), suitMat);
      kneeJoint.scale.set(1, 0.95, 1.1);
      knee.add(kneeJoint);

      const shin = this.limb([
        [0.0, 0.02], [0.055, 0.0], [0.068, -0.075], [0.05, -0.22], [0.036, -0.4], [0.0, -0.43]
      ], darkMat, knee);
      shin.scale.x = b;

      const ankle = new THREE.Group();
      ankle.position.y = -SHIN;
      knee.add(ankle);

      const foot = this.buildFoot(trimMat, b);
      ankle.add(foot.group);

      this.legs[key] = { hip, knee, ankle };
      this.feet[key] = foot.group;
      this.ankles = this.ankles || {};
      this.ankles[key] = ankle;
      this.footMeshes = this.footMeshes || {};
      this.footMeshes[key] = foot;
    });

    // ekipman
    this.buildHeadgear(p, look, hairMat, glowMat, trimMat);
    this.buildGear(p, look, { suitMat, darkMat, trimMat, glowMat, hairMat, skinMat });

    // gölge
    const blob = new THREE.Mesh(
      new THREE.CircleGeometry(0.52, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false })
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.015;
    this.blob = blob;
    this.root.add(blob);

    // aura
    const aura = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.74, 40),
      new THREE.MeshBasicMaterial({ color: p.accent, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    aura.rotation.x = -Math.PI / 2;
    aura.position.y = 0.02;
    this.aura = aura;
    this.root.add(aura);

    this.applyStandingPose();
  }

  buildHead(skinMat, hairMat, glowMat, trimMat) {
    const THREE = this.THREE;
    const b = (this.char.look && this.char.look.build) || 1;

    // kafatası
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.118, 24, 20), skinMat);
    skull.scale.set(0.96, 1.2, 1.0);
    skull.position.y = 0.085;
    skull.castShadow = true;
    this.head.add(skull);

    // alın / şakak
    const forehead = new THREE.Mesh(new THREE.SphereGeometry(0.102, 18, 12), skinMat);
    forehead.scale.set(1.0, 0.66, 0.7);
    forehead.position.set(0, 0.145, 0.035);
    this.head.add(forehead);

    // çene ve alt yüz
    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.086, 0.115, 14, 1), skinMat);
    jaw.scale.set(1.1, 1, 0.9);
    jaw.position.set(0, -0.018, 0.02);
    jaw.rotation.x = 0.08;
    this.head.add(jaw);

    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), skinMat);
    chin.scale.set(1.3, 0.85, 1.0);
    chin.position.set(0, -0.052, 0.082);
    this.head.add(chin);

    // elmacık kemikleri
    [-1, 1].forEach(side => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.039, 10, 8), skinMat);
      cheek.scale.set(1.1, 0.72, 0.7);
      cheek.position.set(side * 0.062, 0.055, 0.082);
      this.head.add(cheek);
      // kulak
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), skinMat);
      ear.scale.set(0.42, 1.15, 0.72);
      ear.position.set(side * 0.11, 0.082, -0.005);
      ear.rotation.y = side * 0.28;
      this.head.add(ear);
    });

    // kaş çıkıntısı
    const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.024, 0.035), skinMat);
    browRidge.position.set(0, 0.142, 0.108);
    browRidge.rotation.x = 0.12;
    this.head.add(browRidge);

    // burun
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.07, 8), skinMat);
    nose.position.set(0, 0.078, 0.125);
    nose.rotation.x = Math.PI * 0.52;
    nose.scale.set(1, 1, 1.2);
    this.head.add(nose);
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), skinMat);
    nostril.scale.set(1.35, 0.7, 0.8);
    nostril.position.set(0, 0.05, 0.115);
    this.head.add(nostril);

    // dudaklar
    const lipMat = this.mat(0x8d4a45, { roughness: 0.55 });
    const lipU = new THREE.Mesh(new THREE.CapsuleGeometry(0.0115, 0.036, 3, 8), lipMat);
    lipU.rotation.z = Math.PI / 2;
    lipU.scale.set(1, 1, 0.7);
    lipU.position.set(0, 0.012, 0.112);
    this.head.add(lipU);
    const lipD = lipU.clone();
    lipD.position.y = -0.008;
    lipD.scale.set(0.92, 1, 0.7);
    this.head.add(lipD);

    // gözler: sklera + iris + pupil + kapak
    const eyeWhite = this.mat(0xf2efe9, { roughness: 0.25 });
    const irisMat = this.mat(this.char.palette.accent, { roughness: 0.3, metalness: 0.1 });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x08080a });
    this.materials.push(pupilMat);
    this.eyes = [];
    const eyeDark = new THREE.MeshBasicMaterial({ color: 0x1b1113 });
    const eyeWhiteM = new THREE.MeshBasicMaterial({ color: 0xf7f2e9 });
    this.materials.push(eyeDark, eyeWhiteM);
    [-1, 1].forEach(side => {
      // göz yuvası: koyu, hafif çökük kutu
      const socket = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.03, 0.012), eyeDark);
      socket.position.set(side * 0.043, 0.104, 0.128);
      socket.rotation.y = side * 0.12;
      this.head.add(socket);

      // sklera
      const white = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.02, 0.012), eyeWhiteM);
      white.position.set(side * 0.043, 0.104, 0.134);
      this.head.add(white);

      // iris + pupil (parlak)
      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.019, 0.02, 0.012), irisMat);
      iris.position.set(side * 0.043, 0.104, 0.139);
      this.head.add(iris);

      const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.02, 0.012), pupilMat);
      pupil.position.set(side * 0.043, 0.104, 0.142);
      this.head.add(pupil);

      // üst kapak gölgesi
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.011, 0.012), this.mat(0xb4855f, { roughness: 0.8 }));
      lid.position.set(side * 0.043, 0.1155, 0.136);
      lid.rotation.z = side * -0.06;
      this.head.add(lid);

      this.eyes.push(iris);
    });

    // kaşlar
    [-1, 1].forEach(side => {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.042, 3, 6), hairMat);
      brow.rotation.z = Math.PI / 2 + side * 0.22;
      brow.position.set(side * 0.046, 0.145, 0.122);
      this.head.add(brow);
    });
  }

  buildHand(gloveMat, skinMat, b) {
    const THREE = this.THREE;
    const group = new THREE.Group();
    const isGlove = this.char.look && this.char.look.gear === "wraps";

    // avuç
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.095, 0.038), gloveMat);
    palm.position.y = -0.04;
    palm.castShadow = true;
    group.add(palm);
    // bilek
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.06, 10), isGlove ? gloveMat : skinMat);
    cuff.position.y = 0.005;
    group.add(cuff);

    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const base = new THREE.Group();
      base.position.set((i - 1.5) * 0.0175, -0.088, 0.0);
      group.add(base);
      const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0088, 0.026, 3, 6), gloveMat);
      seg1.position.y = -0.015;
      base.add(seg1);
      const mid = new THREE.Group();
      mid.position.y = -0.031;
      base.add(mid);
      const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0082, 0.022, 3, 6), gloveMat);
      seg2.position.y = -0.013;
      mid.add(seg2);
      mid.rotation.x = -1.15;
      base.rotation.x = -1.1;
      base.rotation.z = (i - 1.5) * 0.05;
      fingers.push({ base, mid });
    }
    // başparmak
    const thumbBase = new THREE.Group();
    thumbBase.position.set(-0.034 * (this.facing > 0 ? 1 : 1), -0.055, 0.02);
    thumbBase.rotation.z = 0.85;
    thumbBase.rotation.x = -0.5;
    group.add(thumbBase);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.03, 3, 6), gloveMat);
    thumb.position.y = -0.018;
    thumbBase.add(thumb);

    // eldiven dolgusu
    if (isGlove) {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), gloveMat);
      pad.scale.set(1, 1.1, 1.15);
      pad.position.set(0, -0.03, 0.012);
      group.add(pad);
    }

    return { group, palm, fingers, thumbBase };
  }

  buildFoot(bootMat, b) {
    const THREE = this.THREE;
    const group = new THREE.Group();

    // yuvarlak bot gövdesi (tek parça, kutu görünümü yok)
    const bodyMat = bootMat;
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), bodyMat);
    body.scale.set(0.042 * b, 0.046, 0.108);
    body.position.set(0, -0.03, 0.048);
    body.castShadow = true;
    group.add(body);

    // burun
    const toe = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), bodyMat);
    toe.scale.set(0.038 * b, 0.033, 0.05);
    toe.position.set(0, -0.04, 0.125);
    toe.castShadow = true;
    group.add(toe);

    // topuk
    const heel = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), bodyMat);
    heel.scale.set(0.04 * b, 0.05, 0.042);
    heel.position.set(0, -0.032, -0.03);
    heel.castShadow = true;
    group.add(heel);

    // taban (ince, gövdeden dar)
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.07 * b, 0.016, 0.175), this.mats.darkMat);
    sole.position.set(0, -0.069, 0.046);
    sole.castShadow = true;
    group.add(sole);

    // dil / üst kısım
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.055 * b, 0.02, 0.07), bodyMat);
    tongue.position.set(0, -0.005, 0.058);
    tongue.rotation.x = -0.16;
    group.add(tongue);

    // bileklik
    const ankleWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.07, 12), bodyMat);
    ankleWrap.position.y = 0.012;
    ankleWrap.castShadow = true;
    group.add(ankleWrap);
    // bağcık
    const lace = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6), this.mats.trimMat);
    lace.rotation.z = Math.PI / 2;
    lace.position.set(0, -0.012, 0.075);
    group.add(lace);

    return { group, sole, toe };
  }

  // ————————————————————— SAÇ / MASKE / MİĞFER —————————————————————
  buildHeadgear(p, look, hairMat, glowMat, trimMat) {
    const THREE = this.THREE;
    const style = look.hair;

    if (style === "short" || style === "spiky" || style === "long" || style === "ponytail" || style === "topknot") {
      // sadece kafanın üstünü ve arkasını kaplar; yüz açık kalır
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.108, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.31),
        hairMat
      );
      cap.scale.set(1.02, 1.2, 1.06);
      cap.position.set(0, 0.098, -0.008);
      cap.castShadow = true;
      this.head.add(cap);
      // arka saç kütlesi
      const backMass = new THREE.Mesh(new THREE.SphereGeometry(0.098, 18, 14), hairMat);
      backMass.scale.set(0.98, 1.2, 0.8);
      backMass.position.set(0, 0.095, -0.04);
      backMass.castShadow = true;
      this.head.add(backMass);
      // saçlı deri çizgisi (alın üstünde ince)
      const hairline = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.012, 8, 24, Math.PI), hairMat);
      hairline.position.set(0, 0.155, 0.012);
      hairline.rotation.set(-1.18, 0, 0);
      this.head.add(hairline);
    }

    if (style === "spiky") {
      for (let i = 0; i < 12; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.13, 5), hairMat);
        const a = (i / 12) * Math.PI * 2;
        const r = 0.055;
        spike.position.set(Math.cos(a) * r, 0.2 + Math.sin(i) * 0.012, Math.sin(a) * r - 0.01);
        spike.rotation.z = -Math.cos(a) * 0.75;
        spike.rotation.x = Math.sin(a) * 0.75;
        this.head.add(spike);
      }
    }

    if (style === "bald") {
      const beard = new THREE.Mesh(new THREE.SphereGeometry(0.098, 14, 10, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.3), hairMat);
      beard.scale.set(1.0, 1.15, 1.0);
      beard.position.set(0, 0.012, 0.008);
      this.head.add(beard);
    }

    if (style === "mohawk") {
      for (let i = 0; i < 7; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.2 - i * 0.012, 4), hairMat);
        spike.position.set(0, 0.175 + Math.sin((i / 7) * Math.PI) * 0.05, 0.08 - i * 0.035);
        spike.rotation.x = -0.2 + i * 0.12;
        this.head.add(spike);
      }
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.012, 6, 20, Math.PI), glowMat);
      band.position.set(0, 0.125, 0);
      band.rotation.set(Math.PI / 2, 0, 0);
      this.head.add(band);
    }

    if (style === "long") {
      const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.26, 4, 12), hairMat);
      back.position.set(0, 0.02, -0.075);
      back.scale.set(1.05, 1, 0.7);
      this.head.add(back);
      this.hairBack = back;
      [-1, 1].forEach(side => {
        const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.2, 3, 8), hairMat);
        strand.position.set(side * 0.085, 0.03, 0.02);
        strand.rotation.z = side * 0.12;
        this.head.add(strand);
      });
    }

    if (style === "ponytail") {
      const tail = new THREE.Group();
      tail.position.set(0, 0.13, -0.075);
      this.head.add(tail);
      const t1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.2, 4, 10), hairMat);
      t1.position.set(0, -0.03, -0.03);
      t1.rotation.x = -0.5;
      tail.add(t1);
      const t2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.2, 4, 10), hairMat);
      t2.position.set(0, -0.19, -0.13);
      t2.rotation.x = -0.2;
      tail.add(t2);
      this.tail = tail;
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.011, 6, 12), glowMat);
      tie.position.set(0, 0.0, 0.0);
      tie.rotation.x = Math.PI / 2;
      tail.add(tie);
    }

    if (style === "topknot") {
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), hairMat);
      knot.position.set(0, 0.215, -0.03);
      this.head.add(knot);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.01, 6, 12), glowMat);
      band.position.set(0, 0.185, -0.03);
      band.rotation.x = Math.PI / 2;
      this.head.add(band);
      const braid = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.16, 3, 8), hairMat);
      braid.position.set(0, 0.16, -0.145);
      braid.rotation.x = -0.85;
      this.head.add(braid);
      this.hairBack = braid;
    }

    if (style === "hood" || style === "hoodlong") {
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.78),
        this.mats.darkMat
      );
      hood.position.set(0, 0.09, -0.012);
      hood.scale.set(1.0, 1.2, 1.12);
      this.head.add(hood);
      const inner = new THREE.Mesh(new THREE.CircleGeometry(0.075, 18), new THREE.MeshBasicMaterial({ color: 0x050308 }));
      inner.position.set(0, 0.075, 0.083);
      this.materials.push(inner.material);
      this.head.add(inner);
      if (style === "hoodlong") {
        const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.32, 4, 10), hairMat);
        back.position.set(0, -0.09, -0.09);
        back.scale.set(1, 1, 0.72);
        this.head.add(back);
        this.hairBack = back;
      }
    }

    if (style === "helmet") {
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.68), trimMat);
      helm.position.y = 0.09;
      helm.scale.set(1.0, 1.2, 1.06);
      this.head.add(helm);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.026, 0.02), this.emat(p.accent));
      visor.position.set(0, 0.095, 0.098);
      this.head.add(visor);
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.08, 0.2), this.mat(p.accent, { metalness: 0.8, roughness: 0.3 }));
      crest.position.set(0, 0.2, -0.012);
      this.head.add(crest);
    }

    if (style === "mask") {
      const mask = new THREE.Mesh(new THREE.SphereGeometry(0.108, 22, 18), this.mat(0xeef2f7, { roughness: 0.18, metalness: 0.4 }));
      mask.scale.set(0.98, 1.15, 1.0);
      mask.position.y = 0.085;
      this.head.add(mask);
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.02, 0.02), this.emat(p.accent));
      slit.position.set(0, 0.095, 0.098);
      this.head.add(slit);
      const jawPlate = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.035, 0.02), this.mat(0x9aa4b0, { metalness: 0.8, roughness: 0.3 }));
      jawPlate.position.set(0, 0.0, 0.098);
      this.head.add(jawPlate);
    }

    if (style === "horns") {
      [-1, 1].forEach(side => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.2, 7), this.mat(0x2a1a14, { roughness: 0.9 }));
        horn.position.set(side * 0.082, 0.19, 0.0);
        horn.rotation.set(-0.2, 0, side * 0.6);
        this.head.add(horn);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.06, 7), this.emat(p.accent));
        tip.position.set(side * 0.108, 0.275, -0.012);
        tip.rotation.set(-0.2, 0, side * 0.6);
        this.head.add(tip);
      });
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.03), this.mat(0x1a0f0a));
      brow.position.set(0, 0.128, 0.088);
      this.head.add(brow);
    }
  }

  // ————————————————————— EKİPMAN —————————————————————
  buildGear(p, look, m) {
    const THREE = this.THREE;
    const gear = look.gear;
    const b = look.build || 1;

    if (gear === "wraps") {
      [-1, 1].forEach(side => {
        const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.04, 0.13, 10), this.mats.gloveMat);
        wrap.position.y = -0.215;
        this.arms[side < 0 ? "L" : "R"].elbow.add(wrap);
      });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 16), this.mats.gloveMat);
      band.position.y = 0.315;
      band.rotation.x = Math.PI / 2;
      this.chest.add(band);
    }

    if (gear === "hood" || gear === "mask") {
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.5, 0.014), this.mat(p.accent, { roughness: 0.85 }));
      sash.position.set(0.1 * b, 0.14, 0.13);
      sash.rotation.z = 0.35;
      sash.rotation.y = 0.12;
      this.chest.add(sash);
      this.sash = sash;
    }

    if (gear === "mask") {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.72, 0.012), this.mat(0xd8dde4, { metalness: 0.92, roughness: 0.18 }));
      blade.position.set(0, 0.2, -0.145);
      blade.rotation.z = 0.5;
      this.chest.add(blade);
    }

    if (gear === "stone" || gear === "magma") {
      const rockMat = this.mat(gear === "stone" ? 0x5f6a45 : 0x241512, { roughness: 1, metalness: 0.05 });
      [-1, 1].forEach(side => {
        const pad = new THREE.Mesh(new THREE.DodecahedronGeometry(0.115, 0), rockMat);
        pad.scale.set(1.3, 0.85, 1.15);
        pad.position.set(side * 0.185 * b, 0.235, 0);
        this.chest.add(pad);
        if (gear === "magma") {
          const vein = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.011, 4, 14), this.emat(p.accent));
          vein.position.set(side * 0.185 * b, 0.235, 0.02);
          vein.rotation.y = Math.PI / 2;
          this.chest.add(vein);
        }
      });
      if (gear === "magma") {
        const chestGlow = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), this.emat(p.accent));
        chestGlow.position.set(0, 0.14, 0.125);
        this.chest.add(chestGlow);
      }
    }

    if (gear === "armor") {
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), this.emat(p.accent));
      core.position.set(0, 0.175, 0.125);
      this.chest.add(core);
      this.core = core;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.007, 6, 26), this.emat(p.accent));
      halo.position.set(0, 0.175, 0.125);
      this.chest.add(halo);
      this.halo = halo;
    }

    if (gear === "plate") {
      const plateMat = this.mat(p.trim, { metalness: 0.85, roughness: 0.3 });
      const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.06), plateMat);
      chestPlate.position.set(0, 0.16, 0.105);
      chestPlate.rotation.x = -0.06;
      this.chest.add(chestPlate);
      const furnace = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.07), this.emat(p.accent));
      furnace.position.set(0, 0.16, 0.14);
      this.chest.add(furnace);
      [-1, 1].forEach(side => {
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), plateMat);
        pauldron.position.set(side * 0.185 * b, 0.235, 0);
        pauldron.scale.set(1.3, 1, 1.15);
        this.chest.add(pauldron);
      });
    }

    if (gear === "blades") {
      [-1, 1].forEach(side => {
        const sheath = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.025), this.mat(0x1a1424, { metalness: 0.4 }));
        sheath.position.set(side * 0.1 * b, 0.13, -0.145);
        sheath.rotation.z = side * 0.28;
        this.chest.add(sheath);
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.08, 8), this.mat(p.accent, { metalness: 0.8, roughness: 0.3 }));
        hilt.position.set(side * 0.15 * b, 0.32, -0.145);
        hilt.rotation.z = side * 0.28;
        this.chest.add(hilt);
      });
    }

    if (gear === "sash") {
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.6, 0.014), this.mat(p.accent, { roughness: 0.85 }));
      sash.position.set(-0.085, 0.02, 0.125);
      sash.rotation.z = -0.2;
      this.chest.add(sash);
      this.sash = sash;
      const beads = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.01, 5, 18), this.emat(p.accent));
      beads.position.set(0, 0.29, 0.02);
      beads.rotation.x = Math.PI / 2.15;
      this.chest.add(beads);
    }

    if (gear === "cloak" || gear === "hood" || gear === "hoodlong") {
      const cloak = new THREE.Mesh(
        new THREE.ConeGeometry(0.3, 0.85, 14, 1, true),
        this.mat(p.secondary, { roughness: 1, side: THREE.DoubleSide })
      );
      cloak.position.set(0, 0.02, -0.03);
      this.chest.add(cloak);
      this.cloak = cloak;
      if (gear === "cloak") {
        const runes = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.006, 4, 26), this.emat(p.accent));
        runes.position.set(0, 0.14, -0.012);
        runes.rotation.x = Math.PI / 2;
        this.chest.add(runes);
      }
    }

    if (gear === "code") {
      this.cubes = [];
      for (let i = 0; i < 6; i++) {
        const cube = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), this.emat(p.accent));
        this.head.add(cube);
        this.cubes.push({ mesh: cube, a: (i / 6) * Math.PI * 2, r: 0.18 + (i % 3) * 0.04, sp: 0.8 + i * 0.15 });
      }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.005, 4, 32), this.emat(p.accent));
      ring.rotation.x = Math.PI / 2.2;
      ring.position.y = 0.03;
      this.head.add(ring);
      this.codeRing = ring;
    }
  }

  applyStandingPose() {
    this.hipsGrp.position.y = HIP_Y;
    this.baseFoot = {
      L: [-0.105, ANKLE_Y, 0.06],
      R: [0.105, ANKLE_Y, -0.03]
    };
  }

  // ————————————————————— POZ ÜRETİMİ —————————————————————
  pose(st, time) {
    // temel duruş: dik, ağırlık dengeli, boks gardına hazır
    const P = {
      pelvisY: 0, pelvisZ: 0, pelvisYaw: 0, pelvisRoll: 0, pelvisPitch: 0,
      spinePitch: 0.03, spineYaw: 0, spineRoll: 0,
      chestPitch: 0.04, chestYaw: 0, chestRoll: 0,
      neckPitch: -0.02, neckYaw: 0, neckRoll: 0,
      headPitch: -0.02, headYaw: 0, headRoll: 0,
      armL: [-0.95, 0.15, -0.3], armR: [-0.95, -0.12, 0.3],
      elbowL: [-1.75, 0, 0], elbowR: [-1.75, 0, 0],
      wristL: [0, 0, 0], wristR: [0, 0, 0],
      rootLean: 0, shrug: 0,
      footL: [this.baseFoot.L[0], this.baseFoot.L[2]],
      footR: [this.baseFoot.R[0], this.baseFoot.R[2]],
      footY: ANKLE_Y, footPitchL: 0, footPitchR: 0,
      kneeOut: 0.08
    };

    // yerde yatma (fatality / nakavt sonrası) — ko'dan önce kontrol
    if (st.down) {
      P.rootLean = 0;
      P.pelvisY = -0.68;
      P.pelvisZ = 0.18;
      P.pelvisYaw = 0.08;
      P.pelvisRoll = 0.06;
      P.spinePitch = -0.42;
      P.chestPitch = -0.35;
      P.chestYaw = -0.12;
      P.neckPitch = 0.4;
      P.headPitch = 0.3;
      P.headYaw = 0.25;
      P.armL = [-0.3, 0.1, -1.15];
      P.armR = [-0.25, -0.1, 1.1];
      P.elbowL = [-0.4, 0, 0];
      P.elbowR = [-0.35, 0, 0];
      P.footL = [-0.2, 0.92];
      P.footR = [0.18, 1.05];
      P.kneeOut = 0.18;
      return P;
    }

    if (st.ko) {
      const settle = Math.min(1, (st.koTime || 0) / 0.55);
      const e = easeOutCubic(settle);
      P.pelvisY = -0.62 * e;
      P.pelvisZ = -0.18 * e;
      P.spinePitch = -0.15 - 0.2 * e;
      P.chestPitch = -0.1 - 0.24 * e;
      P.headPitch = 0.35 * e;
      P.headYaw = this.facing * 0.4 * e;
      P.armL = [0.6 - e * 1.9, 0.5, -1.0 - e * 0.4];
      P.armR = [0.6 - e * 1.7, -0.4, 1.0 + e * 0.4];
      P.elbowL = [-0.5, 0, 0];
      P.elbowR = [-0.6, 0, 0];
      P.footL = [-0.14, 0.5 * e];
      P.footR = [0.16, 0.34 * e];
      P.footPitchL = 0.5;
      P.footPitchR = 0.35;
      P.kneeOut = 0.3;
      return P;
    }

    if (st.attack) {
      const a = clipAttack(st.attack.type, clamp(st.attack.phase, 0, 1));
      P.pelvisY = -a.hipDrop;
      P.pelvisZ = a.hipShift;
      P.pelvisYaw = a.hipYaw;
      P.spinePitch += a.spinePitch;
      P.spineYaw += a.spineYaw;
      P.spineRoll += a.spineRoll;
      P.chestPitch += a.chestPitch;
      P.chestYaw += a.chestYaw;
      P.chestRoll += a.chestRoll;
      P.headPitch += a.headPitch;
      P.headYaw += a.headYaw - a.chestYaw * 0.55;
      P.armL = a.armL;
      P.armR = a.armR;
      P.elbowL = a.elbowL;
      P.elbowR = a.elbowR;
      P.footL = [this.baseFoot.L[0] + a.footL[0], this.baseFoot.L[2] + a.footL[1]];
      P.footR = [this.baseFoot.R[0] + a.footR[0], this.baseFoot.R[2] + a.footR[1]];
      P.footPitchL = a.footPitchL;
      P.footPitchR = a.footPitchR;
      P.rootLean = a.rootLean;
      P.footY = ANKLE_Y;
      return P;
    }

    if (st.hurt > 0) {
      const k = clamp(st.hurt, 0, 1);
      const dir = st.hurtDir || 1;
      const high = st.hurtHigh ? 1 : 0;
      P.pelvisY = -0.04 * k;
      P.pelvisZ = -0.09 * k;
      P.spinePitch = -0.22 * k - high * 0.12 * k;
      P.spineYaw = 0.2 * k * dir;
      P.chestPitch = -0.26 * k - high * 0.2 * k;
      P.chestYaw = 0.3 * k * dir;
      P.chestRoll = 0.12 * k * dir;
      P.neckPitch = high ? 0.34 * k : 0.16 * k;
      P.headPitch = high ? 0.4 * k : 0.14 * k;
      P.headYaw = 0.28 * k * dir;
      P.armL = [-0.35 + 0.5 * k, 0.2 * k, -0.75 - 0.2 * k];
      P.armR = [-0.35 + 0.35 * k, -0.15 * k, 0.75 + 0.2 * k];
      P.elbowL = [-1.1 - 0.4 * k, 0, 0];
      P.elbowR = [-1.1 - 0.4 * k, 0, 0];
      P.footL = [this.baseFoot.L[0] - 0.05 * k, this.baseFoot.L[2] - 0.05 * k];
      P.footR = [this.baseFoot.R[0] + 0.04 * k, this.baseFoot.R[2] - 0.03 * k];
      P.kneeOut = 0.14;
      return P;
    }

    if (st.stun > 0) {
      const k = clamp(st.stun, 0, 1);
      const wob = Math.sin(time * 7) * k;
      P.pelvisY = -0.1 * k;
      P.pelvisRoll = wob * 0.12;
      P.spinePitch = 0.1 * k;
      P.chestRoll = wob * 0.16;
      P.headRoll = wob * 0.22;
      P.headYaw = wob * 0.3;
      P.headPitch = 0.16 * k;
      P.armL = [-0.25 + wob * 0.2, 0.3, -0.9];
      P.armR = [-0.25 - wob * 0.2, -0.3, 0.9];
      P.elbowL = [-0.5, 0, 0];
      P.elbowR = [-0.5, 0, 0];
      P.kneeOut = 0.16;
      return P;
    }

    if (st.blocking) {
      const tight = st.crouching ? 1 : 0;
      P.pelvisY = -0.09 - tight * 0.28;
      P.spinePitch = 0.16;
      P.chestPitch = 0.2;
      P.chestYaw = 0.12;
      P.armL = [-1.55, 0.32, -0.28];
      P.armR = [-1.55, -0.2, 0.34];
      P.elbowL = [-2.15, 0, 0];
      P.elbowR = [-2.1, 0, 0];
      P.wristL = [0, 0.4, 0];
      P.wristR = [0, -0.4, 0];
      P.headPitch = 0.12;
      P.footL = [-0.12, 0.02];
      P.footR = [0.115, -0.09];
      P.kneeOut = 0.16;
      return P;
    }

    if (st.crouching) {
      // alçak gard: kalça düşer, dizler dışa, kollar yüzü korur
      P.pelvisY = -0.42;
      P.pelvisZ = 0.02;
      P.pelvisYaw = 0.04;
      P.spinePitch = 0.28;
      P.chestPitch = 0.32;
      P.chestYaw = 0.06;
      P.headPitch = 0.1;
      P.neckPitch = 0.06;
      P.armL = [-1.35, 0.28, -0.22];
      P.armR = [-1.32, -0.22, 0.24];
      P.elbowL = [-1.95, 0, 0];
      P.elbowR = [-1.9, 0, 0];
      P.footL = [-0.16, 0.1];
      P.footR = [0.16, 0.02];
      P.kneeOut = 0.38;
      P.footPitchL = 0.12;
      P.footPitchR = 0.08;
      return P;
    }

    if (st.grounded === false) {
      // zıplama: yükselişte bacaklar çekilir, kollar açılır; inişte hazırlık
      const rise = clamp(st.airPhase || 0.5, 0, 1);
      const tuck = 1 - Math.min(1, Math.abs(rise - 0.45)) * 1.4; // en yüksekte max tuck
      const t = clamp(tuck, 0, 1);
      P.pelvisY = 0.02 + t * 0.04;
      P.spinePitch = 0.04 + rise * 0.1;
      P.chestPitch = 0.02 + rise * 0.12;
      P.armL = [-1.55 + t * 0.7, 0.35, -0.85];
      P.armR = [-1.55 + t * 0.7, -0.35, 0.85];
      P.elbowL = [-0.95 - t * 0.2, 0, 0];
      P.elbowR = [-0.95 - t * 0.2, 0, 0];
      P.footL = [-0.12, 0.22 + t * 0.28];
      P.footR = [0.12, 0.18 + t * 0.32];
      P.footPitchL = 0.55 + t * 0.25;
      P.footPitchR = 0.45 + t * 0.3;
      P.kneeOut = 0.12 + t * 0.1;
      P.headPitch = -0.06 * rise;
      return P;
    }

    if (st.moving) {
      // yürüme / koşma: karşıt kol-bacak, ağırlık transferi, adım yüksekliği
      const spd = clamp(st.moveSpeed || 9, 3, 16);
      const run = clamp((spd - 5) / 8, 0, 1); // 0 yürüme, 1 koşma
      this.phase += (0.55 + run * 0.55) * spd * 0.11;
      const sp = st.phaseSpeed || 1;
      const s = Math.sin(this.phase * sp);
      const c = Math.cos(this.phase * sp);
      const stride = (0.16 + run * 0.12) * clamp(sp, 0.5, 1.8);
      const bob = Math.abs(c);
      P.pelvisY = bob * (0.028 + run * 0.02) - 0.018 - run * 0.01;
      P.pelvisYaw = s * (0.1 + run * 0.06);
      P.pelvisRoll = s * (0.04 + run * 0.03);
      P.spinePitch = 0.06 + run * 0.12;
      P.spineYaw = -s * (0.05 + run * 0.04);
      P.chestYaw = -s * (0.14 + run * 0.1);
      P.chestPitch = 0.06 + run * 0.1;
      P.chestRoll = s * 0.04 * run;
      P.headYaw = s * 0.06;
      P.headPitch = -run * 0.04;
      // kollar bacakların tersi yönde sallanır
      const armAmp = 0.28 + run * 0.35;
      P.armL = [-0.9 + s * armAmp, 0.12, -0.32 - s * 0.12];
      P.armR = [-0.9 - s * armAmp, -0.12, 0.32 + s * 0.12];
      P.elbowL = [-1.55 + Math.max(0, s) * (0.25 + run * 0.15), 0, 0];
      P.elbowR = [-1.55 + Math.max(0, -s) * (0.25 + run * 0.15), 0, 0];
      P.footL = [-0.11, 0.04 + s * stride];
      P.footR = [0.12, -0.02 - s * stride];
      const lift = Math.max(0, Math.sin(this.phase * sp + 0.85));
      P.footY = ANKLE_Y + lift * (0.04 + run * 0.05);
      P.footPitchL = s > 0 ? (0.3 + run * 0.15) : (-0.18 - run * 0.1);
      P.footPitchR = s < 0 ? (0.3 + run * 0.15) : (-0.18 - run * 0.1);
      P.kneeOut = 0.1 + run * 0.04;
      P.rootLean = run * 0.08;
      return P;
    }

    // IDLE: dik, ağırlıklı boks gardı — gövde dik, çene kapalı, nefes
    const b = Math.sin(this.breath);
    const b2 = Math.sin(this.breath * 0.37);
    const sway = Math.sin(this.breath * 0.42);
    P.pelvisY = -0.02 + b * 0.007;
    P.pelvisZ = 0;
    P.pelvisYaw = 0.03 + sway * 0.015;
    P.pelvisRoll = sway * 0.008;
    // neredeyse dik omurga — eğilme yok
    P.spinePitch = 0.0 + b * 0.006;
    P.spineYaw = -0.015 - sway * 0.008;
    P.chestPitch = 0.01 + b * 0.008;
    P.chestYaw = 0.05 + sway * 0.012;
    P.chestRoll = sway * 0.006;
    P.neckPitch = 0.0 + b2 * 0.006;
    P.headPitch = 0.0 + b * 0.006;
    P.headYaw = Math.sin(this.breath * 0.2) * 0.03;
    // gard: dirsekler aşağı, yumruklar yüz hizasında — omuzlar düşük
    P.armL = [-0.75 + b * 0.02, 0.28, -0.42];
    P.armR = [-0.72 + b * 0.02, -0.18, 0.45];
    P.elbowL = [-1.55 + b * 0.04, 0, 0];
    P.elbowR = [-1.6 + b * 0.04, 0, 0];
    P.wristL = [0.1, 0.15, 0];
    P.wristR = [0.1, -0.12, 0];
    P.footL = [-0.13, 0.07];
    P.footR = [0.14, -0.05];
    P.kneeOut = 0.09;
    P.footPitchL = 0.03;
    P.footPitchR = 0.02;
    return P;
  }

  // ————————————————————— KEMİK HAREKETİ + FİZİK MOTORU —————————————————————
  // Kritik sönümlü yaylar, açısal momentum, COM lag, iniş squash, ikincil hareket
  spring1(cur, velKey, target, stiffness, damping, dt, V) {
    // x'' = -k(x - target) - c x'
    const x = cur;
    const v = V[velKey];
    const a = -stiffness * (x - target) - damping * v;
    const nv = v + a * dt;
    const nx = x + nv * dt;
    V[velKey] = nv;
    return nx;
  }

  spring3(curArr, velArr, targetArr, stiffness, damping, dt) {
    for (let i = 0; i < 3; i++) {
      const a = -stiffness * (curArr[i] - targetArr[i]) - damping * velArr[i];
      velArr[i] += a * dt;
      curArr[i] += velArr[i] * dt;
    }
  }

  // kanal bazlı sertlik: saldırı hızlı, idle yumuşak, hasar ani
  channelRates(st) {
    if (st.down) return { body: 90, limb: 70, head: 50, damp: 18 };
    if (st.attack) return { body: 140, limb: 160, head: 110, damp: 22 };
    if (st.hurt > 0) return { body: 180, limb: 200, head: 160, damp: 16 }; // ani tepki, az sönüm = overshoot
    if (st.ko) return { body: 28, limb: 22, head: 18, damp: 12 };
    if (st.blocking) return { body: 100, limb: 120, head: 90, damp: 20 };
    if (st.crouching) return { body: 95, limb: 100, head: 80, damp: 18 };
    if (st.grounded === false) return { body: 70, limb: 80, head: 60, damp: 14 };
    if (st.moving) return { body: 85, limb: 95, head: 75, damp: 16 };
    return { body: 55, limb: 65, head: 50, damp: 14 }; // idle — ağır, yumuşak
  }

  update(dt, st, time) {
    const P = this.pose(st, time);
    this.time = time;
    this.breath += dt * 2.4;
    dt = Math.min(dt, 0.033); // stabilite

    // yerde override
    if (st.down) {
      P.rootLean = 0;
      P.pelvisY = -0.66;
      P.pelvisZ = 0.12;
      P.pelvisYaw = 0.05;
      P.pelvisRoll = 0.05;
      P.spinePitch = -0.38;
      P.chestPitch = -0.3;
      P.chestYaw = -0.15;
      P.neckPitch = 0.35;
      P.headPitch = 0.25;
      P.headYaw = 0.2;
      P.armL = [-0.35, 0, -1.05];
      P.armR = [-0.3, 0, 1.0];
      P.elbowL = [-0.45, 0, 0];
      P.elbowR = [-0.4, 0, 0];
      P.footL = [-0.18, 0.88];
      P.footR = [0.16, 1.0];
      P.kneeOut = 0.16;
    }

    // ——— İNİŞ SQUASH / STRETCH ———
    const impact = st.landImpact || 0;
    if (impact > 0.05) {
      this.landT = Math.max(this.landT, impact);
    }
    if (this.landT > 0) {
      this.landT = Math.max(0, this.landT - dt * 3.2);
      // squash-y: kalça düşer, gövde sıkışır, sonra rebound
      const s = this.landT;
      const squash = Math.sin(Math.min(1, s) * Math.PI);
      P.pelvisY -= 0.12 * squash;
      P.spinePitch += 0.1 * squash;
      P.chestPitch += 0.08 * squash;
      P.kneeOut = (P.kneeOut || 0.08) + 0.12 * squash;
      this.squash = 1 - 0.08 * squash;
    } else {
      this.squash = lerp(this.squash, 1, 1 - Math.exp(-dt * 8));
    }

    // ——— HAREKET MOMENTUMU → GÖVDE ———
    const vx = st.vx || 0;
    const vy = st.vy || 0;
    const face = st.facing || this.facing || 1;
    // COM lag: ağırlık merkezi hızı yavaş takip eder
    this.com.vx = lerp(this.com.vx, vx, 1 - Math.exp(-dt * 6));
    this.com.vy = lerp(this.com.vy, vy, 1 - Math.exp(-dt * 8));
    const leanFromMove = clamp(this.com.vx * face * 0.035, -0.14, 0.14);
    const pitchFromVert = clamp(-this.com.vy * 0.02, -0.12, 0.1);
    if (!st.attack && !st.down && !st.ko) {
      P.rootLean += leanFromMove;
      P.spinePitch += pitchFromVert * 0.5;
      P.chestPitch += pitchFromVert * 0.35;
      // karşı bacak yükü hissi
      P.pelvisRoll += clamp(this.com.vx * face * 0.02, -0.08, 0.08);
    }

    // ——— AÇISAL MOMENTUM (saldırı / hasar sonrası follow-through) ———
    if (st.attack) {
      const ph = st.attack.phase || 0;
      // vuruş anında impuls
      if (ph > 0.2 && ph < 0.45) {
        const type = st.attack.type;
        const power = type === "heavy" || type === "kick" || type === "special" ? 1.2 : type === "light" ? 0.55 : 0.85;
        this.angMom.yaw += (-0.8 * power - this.angMom.yaw) * dt * 14;
        this.angMom.pitch += (0.25 * power - this.angMom.pitch) * dt * 10;
      }
    }
    if (st.hurt > 0.3) {
      const dir = st.hurtDir || 1;
      this.angMom.yaw += dir * 1.4 * st.hurt * dt * 20;
      this.angMom.pitch -= (st.hurtHigh ? 0.9 : 0.35) * st.hurt * dt * 18;
      this.angMom.roll += dir * 0.5 * st.hurt * dt * 12;
    }
    // sönüm
    this.angMom.pitch *= Math.exp(-dt * 5.5);
    this.angMom.yaw *= Math.exp(-dt * 5.0);
    this.angMom.roll *= Math.exp(-dt * 6.0);
    if (!st.down && !st.ko) {
      P.spinePitch += this.angMom.pitch * 0.35;
      P.chestPitch += this.angMom.pitch * 0.45;
      P.spineYaw += this.angMom.yaw * 0.3;
      P.chestYaw += this.angMom.yaw * 0.55;
      P.chestRoll += this.angMom.roll * 0.4;
      P.headPitch += this.angMom.pitch * 0.2;
      P.headYaw += this.angMom.yaw * 0.25;
    }

    // ——— YAY-SÖNÜM ENTEGRASYONU ———
    const rates = this.channelRates(st);
    const kBody = rates.body;
    const kLimb = rates.limb;
    const kHead = rates.head;
    // kritik sönüme yakın: c ≈ 2*sqrt(k) * ratio
    const dampBody = rates.damp * Math.sqrt(kBody) * 0.22;
    const dampLimb = rates.damp * Math.sqrt(kLimb) * 0.22;
    const dampHead = rates.damp * Math.sqrt(kHead) * 0.22;

    const C = this.cur;
    const V = this.vel;

    const s1 = (key, target, k, d) => {
      C[key] = this.spring1(C[key], key, target, k, d, dt, V);
    };

    s1("pelvisY", P.pelvisY, kBody, dampBody);
    s1("pelvisZ", P.pelvisZ, kBody, dampBody);
    s1("pelvisYaw", P.pelvisYaw, kBody * 0.9, dampBody);
    s1("pelvisRoll", P.pelvisRoll, kBody * 0.9, dampBody);
    s1("spinePitch", P.spinePitch, kBody, dampBody);
    s1("spineYaw", P.spineYaw, kBody, dampBody);
    s1("spineRoll", P.spineRoll, kBody, dampBody);
    s1("chestPitch", P.chestPitch, kBody * 1.05, dampBody);
    s1("chestYaw", P.chestYaw, kBody * 1.1, dampBody);
    s1("chestRoll", P.chestRoll, kBody, dampBody);
    s1("neckPitch", P.neckPitch, kHead, dampHead);
    s1("neckYaw", P.neckYaw, kHead, dampHead);
    s1("neckRoll", P.neckRoll, kHead, dampHead);
    s1("headPitch", P.headPitch, kHead * 0.9, dampHead);
    s1("headYaw", P.headYaw, kHead * 0.9, dampHead);
    s1("headRoll", P.headRoll, kHead, dampHead);
    s1("rootLean", P.rootLean, kBody * 0.8, dampBody);

    this.spring3(C.armL, V.armL, P.armL, kLimb, dampLimb, dt);
    this.spring3(C.armR, V.armR, P.armR, kLimb, dampLimb, dt);
    this.spring3(C.elbowL, V.elbowL, P.elbowL, kLimb * 1.1, dampLimb, dt);
    this.spring3(C.elbowR, V.elbowR, P.elbowR, kLimb * 1.1, dampLimb, dt);
    this.spring3(C.wristL, V.wristL, P.wristL || [0, 0, 0], kLimb * 0.85, dampLimb, dt);
    this.spring3(C.wristR, V.wristR, P.wristR || [0, 0, 0], kLimb * 0.85, dampLimb, dt);

    // ——— UYGULA ———
    this.hipsGrp.position.y = HIP_Y + C.pelvisY;
    this.hipsGrp.position.z = C.pelvisZ;
    this.hipsGrp.rotation.set(0, C.pelvisYaw, C.pelvisRoll);
    // squash: dikey ölçek
    const sq = this.squash;
    this.rig.scale.set(1 + (1 - sq) * 0.15, sq, 1 + (1 - sq) * 0.1);

    this.spineLow.rotation.set(C.spinePitch * 0.55, C.spineYaw * 0.5, C.spineRoll * 0.5);
    this.spineUp.rotation.set(C.spinePitch * 0.45, C.spineYaw * 0.5, C.spineRoll * 0.5);
    this.chest.rotation.set(C.chestPitch, C.chestYaw, C.chestRoll);
    this.neck.rotation.set(C.neckPitch, C.neckYaw, C.neckRoll);
    this.head.rotation.set(C.headPitch, C.headYaw, C.headRoll);

    const set3 = (obj, arr) => obj.rotation.set(arr[0], arr[1], arr[2]);
    set3(this.arms.L.shoulder, C.armL);
    set3(this.arms.R.shoulder, C.armR);
    this.arms.L.elbow.rotation.set(-C.elbowL[0], C.elbowL[1], C.elbowL[2]);
    this.arms.R.elbow.rotation.set(-C.elbowR[0], C.elbowR[1], C.elbowR[2]);
    set3(this.arms.L.wrist, C.wristL);
    set3(this.arms.R.wrist, C.wristR);

    const k = 1 - Math.exp(-dt * (st.down ? 18 : 12));
    if (st.down) {
      this.rig.rotation.z = lerp(this.rig.rotation.z, 0, k);
      this.rig.rotation.x = lerp(this.rig.rotation.x, -0.15, k);
      this.rig.position.y = lerp(this.rig.position.y, 0.02, k);
    } else {
      this.rig.rotation.z = st.ko
        ? lerp(this.rig.rotation.z, this.facing * -1.15, Math.min(1, dt * 4.5))
        : lerp(this.rig.rotation.z, 0, k);
      this.rig.rotation.x = lerp(this.rig.rotation.x, C.rootLean, k);
      this.rig.position.y = st.ko
        ? lerp(this.rig.position.y, 0.06, Math.min(1, dt * 4))
        : lerp(this.rig.position.y, 0, k);
    }

    // ——— BACAK IK ———
    this.rig.updateMatrixWorld(true);
    const footY = (P.footY != null ? P.footY : ANKLE_Y) * sq;
    this.solveLeg("L", P.footL[0], footY, P.footL[1], P.footPitchL || 0, dt, k, P.kneeOut || 0.08);
    this.solveLeg("R", P.footR[0], footY, P.footR[1], P.footPitchR || 0, dt, k, P.kneeOut || 0.08);

    // ——— İKİNCİL HAREKET (yay) ———
    const yawDelta = C.chestYaw - this.prevChestYaw;
    this.prevChestYaw = C.chestYaw;
    const impulse = clamp(yawDelta * 40 + Math.abs(vx) * 0.08, -2.5, 2.5);
    const moveBoost = st.moving ? 0.15 : 0;
    const airBoost = st.grounded === false ? 0.2 : 0;

    // hair spring
    {
      const s = this.sec.hair;
      const target = -0.15 - Math.abs(impulse) * 0.15 - moveBoost - airBoost + Math.sin(time * 2.4) * 0.03;
      const a = -48 * (s.x - target) - 9 * s.v + impulse * 0.4;
      s.v += a * dt;
      s.x += s.v * dt;
      if (this.hairBack) this.hairBack.rotation.x = s.x;
    }
    {
      const s = this.sec.tail;
      const target = -Math.abs(impulse) * 0.2 - moveBoost * 0.5 + Math.sin(time * 2.1) * 0.04;
      const a = -40 * (s.x - target) - 8 * s.v + impulse * 0.35;
      s.v += a * dt;
      s.x += s.v * dt;
      if (this.tail) this.tail.rotation.x = s.x;
    }
    {
      const s = this.sec.cloak;
      const target = 0.06 + Math.abs(impulse) * 0.2 + moveBoost + airBoost * 0.5;
      const a = -35 * (s.x - target) - 7 * s.v + impulse * 0.25;
      s.v += a * dt;
      s.x += s.v * dt;
      if (this.cloak) this.cloak.rotation.x = s.x;
    }
    {
      const s = this.sec.sash;
      const target = 0.35 + Math.sin(time * 2.6) * 0.05 + impulse * 0.08;
      const a = -50 * (s.z - target) - 10 * s.v;
      s.v += a * dt;
      s.z += s.v * dt;
      if (this.sash) this.sash.rotation.z = s.z;
    }

    if (this.cubes) {
      this.cubes.forEach(c => {
        const ang = c.a + time * c.sp;
        c.mesh.position.set(Math.cos(ang) * c.r, 0.06 + Math.sin(ang * 1.7) * 0.09, Math.sin(ang) * c.r);
        c.mesh.rotation.x = time * c.sp;
        c.mesh.rotation.y = time * c.sp * 1.3;
      });
    }
    if (this.codeRing) this.codeRing.rotation.z = time * 0.8;
    if (this.halo) this.halo.rotation.z = time * 1.5;

    if (this.aura) {
      const a = st.aura || 0;
      this.aura.material.opacity = a * (0.32 + Math.sin(time * 6) * 0.14);
      this.aura.scale.setScalar(1 + (st.auraPulse || 0) * 0.35);
      this.aura.rotation.z = time * 1.2;
    }

    this.blob.position.y = 0.015;
    this.blob.scale.setScalar(Math.max(0.55, 1 - this.root.position.y * 0.2) * (0.9 + 0.1 * sq));
    this.blob.material.opacity = 0.4 * Math.max(0.15, 1 - this.root.position.y * 0.22);

    this.prevGrounded = st.grounded !== false;
  }


  // iki eklemli bacak çözümü (kalça + diz), ayak bileği yere paralel kalır
  solveLeg(key, footX, footY, footZ, footPitch, dt, k, kneeOut) {
    const leg = this.legs[key];
    if (!leg) return;
    const hipLocal = leg.hip.position;
    // hedefi kalça uzayına taşı
    const target = this._tmpVec.set(footX, footY, footZ);
    this.rig.localToWorld(target);
    this.hipsGrp.worldToLocal(target);
    const vx = target.x - hipLocal.x;
    const vy = target.y - hipLocal.y;
    const vz = target.z - hipLocal.z;

    const dist = clamp(Math.sqrt(vx * vx + vy * vy + vz * vz), 0.24, THIGH + SHIN - 0.012);
    const cosKnee = clamp((THIGH * THIGH + SHIN * SHIN - dist * dist) / (2 * THIGH * SHIN), -1, 1);
    const kneeBend = Math.PI - Math.acos(cosKnee);
    const cosHip = clamp((THIGH * THIGH + dist * dist - SHIN * SHIN) / (2 * THIGH * dist), -1, 1);
    const hipOffset = Math.acos(cosHip);

    // sagittal düzlemde hedef açısı (0 = dümdüz aşağı)
    const phi = Math.atan2(vz, -vy);
    const hipAngle = -(phi + hipOffset);
    const sideLean = Math.atan2(vx, -vy) * 0.75;

    const cur = this.footAngles[key];
    // yay-sönüm ile ayak IK — ani hedef değişiminde overshoot yok, doğal geçiş
    const stiff = 90;
    const damp = 14;
    const step = (pos, velKey, target) => {
      const a = -stiff * (pos - target) - damp * cur[velKey];
      cur[velKey] += a * dt;
      return pos + cur[velKey] * dt;
    };
    cur.hip = step(cur.hip, "vHip", hipAngle);
    cur.knee = step(cur.knee, "vKnee", kneeBend);
    cur.foot = step(cur.foot, "vFoot", -(hipAngle + kneeBend) + (footPitch || 0));

    leg.hip.rotation.x = cur.hip;
    const kk = Math.min(1, (k || 0.2) * 1.2);
    leg.hip.rotation.z = lerp(leg.hip.rotation.z, kneeOut * (key === "L" ? 1 : -1) + sideLean, kk);
    leg.hip.rotation.y = lerp(leg.hip.rotation.y, (key === "L" ? 1 : -1) * 0.06, kk);
    leg.knee.rotation.x = cur.knee;
    if (this.ankles && this.ankles[key]) this.ankles[key].rotation.x = cur.foot;
  }

  // ————————————————————— KONTROL —————————————————————
  flash(intensity = 1) {
    this.materials.forEach(m => {
      if (m.emissive) {
        m.emissive.setHex(0xffffff);
        m.emissiveIntensity = 0.35 * intensity;
      }
    });
    clearTimeout(this._flashTimer);
    this._flashTimer = setTimeout(() => this.resetFlash(), 80);
  }

  resetFlash() {
    this.materials.forEach(m => {
      if (m.emissive) {
        m.emissive.setHex(0x000000);
        m.emissiveIntensity = 0;
      }
    });
  }

  dispose() {
    this.scene.remove(this.root);
    this.root.traverse(o => {
      if (o.geometry) o.geometry.dispose();
    });
    this.materials.forEach(m => m.dispose());
  }
}
