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
    // hızlı jab: omuzdan fırlayan yumruk, kalça ve göğüs döner
    const wind = seg(p, 0, 0.18);
    const snap = seg(p, 0.18, 0.40);
    const rec = seg(p, 0.50, 1);
    const ext = easeOutBack(snap) * (1 - easeInCubic(rec) * 0.92);
    P.hipYaw = -0.28 * snap + 0.12 * rec;
    P.chestYaw = -0.55 * snap * (1 - rec * 0.55);
    P.spineYaw = -0.25 * snap + 0.1 * rec;
    P.armR = [-0.25 - wind * 0.2, 0.18, 0.55 + ext * 0.35];
    P.elbowR = [lerp(-1.45, -0.08, ext), 0, 0];
    P.armL = [-0.65, -0.22, -0.5];
    P.elbowL = [-1.7, 0, 0];
    P.hipDrop = 0.06 * ext;
    P.hipShift = 0.07 * ext;
    P.headPitch = 0.04;
    P.chestPitch = 0.08 * ext;
    P.footR = [0.08, 0.03];
    P.footPitchR = 0.4 * ext;
  }
  if (type === "heavy") {
    const wind = seg(p, 0, 0.28);
    const snap = seg(p, 0.28, 0.5);
    const rec = seg(p, 0.62, 1);
    const ext = easeOutCubic(snap) * (1 - easeInOut(rec) * 0.95);
    P.hipYaw = -0.45 * wind + 0.7 * ext;
    P.spineYaw = -0.3 * wind + 0.45 * ext;
    P.chestYaw = -0.55 * wind + 0.8 * ext;
    P.armR = [-0.55 - wind * 0.3, 0.2 - ext * 0.35, 0.55 + ext * 0.3];
    P.elbowR = [lerp(-1.85, -0.25, ext), 0, 0];
    P.armL = [-0.5, -0.25, -0.4 - ext * 0.35];
    P.elbowL = [-1.6, 0, 0];
    P.hipDrop = 0.1 * ext + 0.05 * wind;
    P.hipShift = 0.11 * ext;
    P.chestPitch = 0.16 * ext;
    P.spinePitch = 0.08 * ext;
    P.headPitch = 0.08 * ext;
    P.footR = [0.1, -0.03];
    P.footPitchR = 0.5 * ext;
    P.rootLean = 0.1 * ext;
  }
  if (type === "kick") {
    const chamber = seg(p, 0, 0.22);
    const snap = seg(p, 0.22, 0.44);
    const rec = seg(p, 0.55, 1);
    const ext = easeOutCubic(snap) * (1 - easeInOut(rec));
    P.hipDrop = -0.06 - 0.08 * ext;
    P.hipYaw = 0.65 * chamber + 0.55 * ext;
    P.spineYaw = 0.28 * ext;
    P.chestYaw = -0.55 * ext;
    P.spinePitch = -0.22 * ext;
    P.chestPitch = -0.28 * ext;
    P.spineRoll = -0.28 * ext;
    P.armL = [-0.85, 0.1, -1.05];
    P.elbowL = [-0.85, 0, 0];
    P.armR = [0.65, -0.1, 0.95];
    P.elbowR = [-0.7, 0, 0];
    P.footR = [0.55 * chamber + 0.72 * ext, -0.2 - 1.05 * ext];
    P.footPitchR = 0.65 + 0.5 * ext;
    P.footL = [-0.06, 0.04];
    P.headYaw = -0.2 * ext;
  }
  if (type === "sweep") {
    const drop = easeOutCubic(seg(p, 0, 0.24));
    const swing = seg(p, 0.24, 0.55);
    const rec = seg(p, 0.65, 1);
    const s = easeOutCubic(swing) * (1 - easeInOut(rec));
    P.hipDrop = 0.5 * drop * (1 - rec * 0.85);
    P.hipYaw = -0.9 * s + 0.5 * drop;
    P.spineYaw = -0.45 * s;
    P.chestYaw = -0.6 * s;
    P.spinePitch = 0.35 * drop;
    P.chestPitch = 0.25 * drop;
    P.armL = [-0.35, 0, -1.05];
    P.elbowL = [-0.55, 0, 0];
    P.armR = [0.6, 0, 0.7];
    P.elbowR = [-0.5, 0, 0];
    P.footR = [0.62 + 0.5 * s, -0.02 - 0.24 * s];
    P.footPitchR = 0.9;
    P.footL = [-0.14, 0.34 - 0.2 * drop];
    P.footPitchL = 0.1;
    P.headPitch = 0.2 * drop;
  }
  if (type === "uppercut") {
    const dip = seg(p, 0, 0.24);
    const rise = seg(p, 0.24, 0.5);
    const rec = seg(p, 0.64, 1);
    const r = easeOutCubic(rise) * (1 - easeInOut(rec) * 0.9);
    P.hipDrop = 0.16 * dip - 0.1 * r;
    P.hipYaw = -0.3 * dip + 0.42 * r;
    P.spinePitch = 0.16 * dip - 0.22 * r;
    P.chestPitch = 0.2 * dip - 0.3 * r;
    P.chestYaw = 0.5 * r;
    P.armR = [-1.6 * (1 - r * 0.2), 0.2 - 0.2 * r, 0.35 - r * 0.2];
    P.elbowR = [lerp(-1.85, -0.12, r), 0, 0];
    P.armL = [-0.55, -0.2, -0.4];
    P.elbowL = [-1.6, 0, 0];
    P.headPitch = -0.2 * r;
    P.footR = [0.06, -0.03 - 0.1 * r];
    P.footPitchR = 0.6 * r;
    P.rootLean = -0.04 * r;
  }
  if (type === "special") {
    const charge = easeInOut(seg(p, 0, 0.34));
    const fire = easeOutCubic(seg(p, 0.34, 0.6));
    P.hipDrop = 0.16 * charge;
    P.hipYaw = -0.4 * charge + 0.7 * fire;
    P.spinePitch = 0.18 * charge - 0.2 * fire;
    P.chestPitch = 0.2 * charge - 0.28 * fire;
    P.chestYaw = 0.55 * fire;
    P.armR = [-2.2 * charge + 1.5 * fire, 0.2, 0.4];
    P.elbowR = [lerp(-1.9, -0.15, fire), 0, 0];
    P.armL = [-1.5 * charge, -0.35 * charge, -0.4 - 0.5 * charge];
    P.elbowL = [-2.1 * charge, 0, 0];
    P.headPitch = -0.15 * fire + 0.1 * charge;
    P.footL = [-0.1 * charge, 0.06];
    P.footR = [0.12 * charge, -0.05];
    P.rootLean = 0.12 * fire;
  }
  if (type === "combo") {
    const a = Math.sin(p * Math.PI * 3.1);
    const b = Math.sin(p * Math.PI * 3.1 + Math.PI);
    const w = Math.sin(Math.min(1, p * 1.05) * Math.PI);
    P.hipYaw = a * 0.35;
    P.spineYaw = a * 0.22;
    P.chestYaw = a * 0.5;
    P.armR = [-0.5 - Math.max(0, a) * 0.9, 0.15, 0.45 + Math.max(0, a) * 0.3];
    P.elbowR = [lerp(-1.5, -0.2, Math.max(0, a)), 0, 0];
    P.armL = [-0.5 - Math.max(0, b) * 0.9, -0.15, -0.45 - Math.max(0, b) * 0.3];
    P.elbowL = [lerp(-1.5, -0.2, Math.max(0, b)), 0, 0];
    P.hipDrop = 0.05 * w;
    P.hipShift = 0.05 * w;
    P.chestPitch = 0.1;
    P.headPitch = 0.05;
    P.footR = [0.06, 0.0];
    P.footPitchR = 0.3 * w;
  }
  if (type === "throw") {
    const grab = easeOutCubic(seg(p, 0, 0.2));
    const lift = easeInOut(seg(p, 0.2, 0.5));
    const slam = easeInCubic(seg(p, 0.5, 0.72));
    const rest = seg(p, 0.72, 1);
    P.hipDrop = 0.1 * grab - 0.16 * lift + 0.24 * slam;
    P.hipYaw = 0.35 * grab - 0.4 * lift;
    P.spinePitch = 0.1 * grab + 0.1 * lift - 0.4 * slam * (1 - rest);
    P.chestPitch = 0.12 * grab + 0.16 * lift - 0.5 * slam * (1 - rest);
    P.armL = [-1.55 * grab - 0.5 * lift, 0.25, -0.4 - 0.2 * grab];
    P.armR = [-1.55 * grab - 0.5 * lift, -0.25, 0.4 + 0.2 * grab];
    P.elbowL = [lerp(-0.6, -1.5, grab) + lift * 0.4, 0, 0];
    P.elbowR = [lerp(-0.6, -1.5, grab) + lift * 0.4, 0, 0];
    P.headPitch = 0.12;
    P.footL = [-0.08, 0.06];
    P.footR = [0.1, -0.02];
    P.rootLean = -0.06 * lift + 0.08 * slam;
  }
  if (type === "air") {
    const tuck = seg(p, 0, 0.2);
    const strike = seg(p, 0.2, 0.45);
    const s = easeOutCubic(strike);
    P.hipDrop = 0.05;
    P.spinePitch = 0.18 * tuck + 0.2 * s;
    P.chestPitch = 0.2 * tuck + 0.24 * s;
    P.armR = [-2.4 * tuck + 1.5 * s, 0.2, 0.4];
    P.elbowR = [lerp(-1.9, -0.2, s), 0, 0];
    P.armL = [-1.9 * tuck, -0.3, -0.4];
    P.elbowL = [-1.6, 0, 0];
    P.footL = [-0.12, 0.5 * tuck];
    P.footR = [0.06, 0.42 * tuck];
    P.headPitch = 0.16 * tuck;
  }
  if (type === "dive") {
    P.spinePitch = 0.3;
    P.chestPitch = 0.35;
    P.hipDrop = 0.05;
    P.armL = [-0.5, 0, -1.1];
    P.armR = [-0.5, 0, 1.1];
    P.elbowL = [-0.35, 0, 0];
    P.elbowR = [-0.35, 0, 0];
    P.footL = [-0.1, -0.35];
    P.footR = [0.1, -0.3];
    P.footPitchL = 0.6;
    P.footPitchR = 0.6;
    P.headPitch = -0.2;
  }
  if (type === "knee") {
    const s = easeOutCubic(seg(p, 0.15, 0.42)) * (1 - seg(p, 0.6, 1));
    P.hipDrop = -0.02 - 0.06 * s;
    P.hipYaw = 0.35 * s;
    P.spinePitch = 0.12 * s;
    P.chestPitch = 0.18 * s;
    P.armL = [-1.5, 0.2, -0.4];
    P.armR = [-1.5, -0.2, 0.4];
    P.elbowL = [-1.9, 0, 0];
    P.elbowR = [-1.9, 0, 0];
    P.footR = [0.3 * s, -0.35 * s];
    P.footPitchR = 0.8 * s;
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
      L: { hip: 0, knee: 0, foot: 0 },
      R: { hip: 0, knee: 0, foot: 0 }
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
    this.prevChestYaw = 0;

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
    // temel duruş: boksör stili, ağırlık arkada, çene kapalı
    const P = {
      pelvisY: 0, pelvisZ: 0, pelvisYaw: 0, pelvisRoll: 0, pelvisPitch: 0,
      spinePitch: 0.05, spineYaw: 0, spineRoll: 0,
      chestPitch: 0.08, chestYaw: 0, chestRoll: 0,
      neckPitch: -0.04, neckYaw: 0, neckRoll: 0,
      headPitch: -0.06, headYaw: 0, headRoll: 0,
      armL: [-0.85, 0.15, -0.35], armR: [-0.85, -0.15, 0.35],
      elbowL: [-1.65, 0, 0], elbowR: [-1.65, 0, 0],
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
      P.pelvisY = -0.38;
      P.pelvisZ = -0.02;
      P.spinePitch = 0.22;
      P.chestPitch = 0.24;
      P.headPitch = 0.08;
      P.armL = [-1.15, 0.22, -0.32];
      P.armR = [-1.15, -0.18, 0.32];
      P.elbowL = [-1.7, 0, 0];
      P.elbowR = [-1.7, 0, 0];
      P.footL = [-0.14, 0.08];
      P.footR = [0.14, -0.02];
      P.kneeOut = 0.32;
      return P;
    }

    if (st.grounded === false) {
      const rise = clamp(st.airPhase || 0.5, 0, 1);
      P.pelvisY = 0.04;
      P.spinePitch = 0.08 + rise * 0.06;
      P.chestPitch = 0.06 + rise * 0.08;
      P.armL = [-1.4 + rise * 0.55, 0.25, -0.7];
      P.armR = [-1.4 + rise * 0.55, -0.25, 0.7];
      P.elbowL = [-1.1, 0, 0];
      P.elbowR = [-1.1, 0, 0];
      P.footL = [-0.14, 0.18 + rise * 0.16];
      P.footR = [0.14, 0.1 + rise * 0.2];
      P.footPitchL = 0.45;
      P.footPitchR = 0.3;
      P.kneeOut = 0.14;
      return P;
    }

    if (st.moving) {
      this.phase += 0.85 * (st.moveSpeed || 9) * 0.12;
      const sp = st.phaseSpeed || 1;
      const s = Math.sin(this.phase * sp);
      const c = Math.cos(this.phase * sp);
      const stride = 0.19 * clamp(sp, 0.5, 1.6);
      P.pelvisY = Math.abs(c) * 0.024 - 0.02;
      P.pelvisYaw = s * 0.12;
      P.pelvisRoll = s * 0.05;
      P.spinePitch = 0.1;
      P.spineYaw = -s * 0.06;
      P.chestYaw = -s * 0.12;
      P.chestPitch = 0.1;
      P.headYaw = s * 0.05;
      P.armL = [-0.85 + s * 0.22, 0.15, -0.35];
      P.armR = [-0.85 - s * 0.22, -0.15, 0.35];
      P.elbowL = [-1.6 + Math.max(0, s) * 0.2, 0, 0];
      P.elbowR = [-1.6 + Math.max(0, -s) * 0.2, 0, 0];
      P.footL = [-0.105, 0.06 + s * stride];
      P.footR = [0.115, -0.03 - s * stride];
      P.footY = ANKLE_Y + Math.max(0, Math.sin(this.phase * sp + 0.9)) * 0.035;
      P.footPitchL = s > 0 ? 0.25 : -0.15;
      P.footPitchR = s < 0 ? 0.25 : -0.15;
      P.kneeOut = 0.1;
      return P;
    }

    // IDLE: dik ve dengeli gard — hafif nefes + küçük ağırlık kayması (eğik durma yok)
    const b = Math.sin(this.breath);
    const b2 = Math.sin(this.breath * 0.37);
    const sway = Math.sin(this.breath * 0.48);
    P.pelvisY = -0.02 + b * 0.006;
    P.pelvisZ = 0;
    P.pelvisYaw = sway * 0.02;
    P.pelvisRoll = sway * 0.012;
    P.spinePitch = 0.02 + b * 0.008;
    P.spineYaw = -sway * 0.012;
    P.chestPitch = 0.03 + b * 0.01;
    P.chestYaw = sway * 0.015;
    P.chestRoll = sway * 0.01;
    P.neckPitch = -0.02 + b2 * 0.008;
    P.headPitch = -0.02 + b * 0.008;
    P.headYaw = Math.sin(this.breath * 0.22) * 0.03;
    // klasik boks gardı — kollar önde, omuzlar dengeli
    P.armL = [-0.95 + b * 0.02, 0.18, -0.28];
    P.armR = [-0.92 + b * 0.02, -0.14, 0.30];
    P.elbowL = [-1.85 + b * 0.04, 0, 0];
    P.elbowR = [-1.90 + b * 0.04, 0, 0];
    P.footL = [-0.12, 0.06];
    P.footR = [0.12, -0.04];
    P.kneeOut = 0.08;
    return P;
  }

  // ————————————————————— KEMİK HAREKETİ —————————————————————
  update(dt, st, time) {
    const P = this.pose(st, time);
    this.time = time;
    this.breath += dt * 2.4;

    // yerde: sırtüstü serilme — kalça yere iner, gövde geriye yatar, bacaklar öne uzanır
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

    const rate = st.down ? 18 : st.attack ? 26 : st.hurt > 0 ? 30 : st.ko ? 6 : st.blocking ? 20 : 13;
    const k = 1 - Math.exp(-dt * rate);
    const C = this.cur;
    const lerp3 = (cur, tgt) => {
      cur[0] = lerp(cur[0], tgt[0], k);
      cur[1] = lerp(cur[1], tgt[1], k);
      cur[2] = lerp(cur[2], tgt[2], k);
    };

    C.pelvisY = lerp(C.pelvisY, P.pelvisY, k);
    C.pelvisZ = lerp(C.pelvisZ, P.pelvisZ, k);
    C.pelvisYaw = lerp(C.pelvisYaw, P.pelvisYaw, k);
    C.pelvisRoll = lerp(C.pelvisRoll, P.pelvisRoll, k);
    C.spinePitch = lerp(C.spinePitch, P.spinePitch, k);
    C.spineYaw = lerp(C.spineYaw, P.spineYaw, k);
    C.spineRoll = lerp(C.spineRoll, P.spineRoll, k);
    C.chestPitch = lerp(C.chestPitch, P.chestPitch, k);
    C.chestYaw = lerp(C.chestYaw, P.chestYaw, k);
    C.chestRoll = lerp(C.chestRoll, P.chestRoll, k);
    C.neckPitch = lerp(C.neckPitch, P.neckPitch, k);
    C.neckYaw = lerp(C.neckYaw, P.neckYaw, k);
    C.neckRoll = lerp(C.neckRoll, P.neckRoll, k);
    C.headPitch = lerp(C.headPitch, P.headPitch, k);
    C.headYaw = lerp(C.headYaw, P.headYaw, k);
    C.headRoll = lerp(C.headRoll, P.headRoll, k);
    C.rootLean = lerp(C.rootLean, P.rootLean, k);
    lerp3(C.armL, P.armL);
    lerp3(C.armR, P.armR);
    lerp3(C.elbowL, P.elbowL);
    lerp3(C.elbowR, P.elbowR);
    lerp3(C.wristL, P.wristL);
    lerp3(C.wristR, P.wristR);

    // uygula
    this.hipsGrp.position.y = HIP_Y + C.pelvisY;
    this.hipsGrp.position.z = C.pelvisZ;
    this.hipsGrp.rotation.set(0, C.pelvisYaw, C.pelvisRoll);
    this.spineLow.rotation.set(C.spinePitch * 0.55, C.spineYaw * 0.5, C.spineRoll * 0.5);
    this.spineUp.rotation.set(C.spinePitch * 0.45, C.spineYaw * 0.5, C.spineRoll * 0.5);
    this.chest.rotation.set(C.chestPitch, C.chestYaw, C.chestRoll);
    this.neck.rotation.set(C.neckPitch, C.neckYaw, C.neckRoll);
    this.head.rotation.set(C.headPitch, C.headYaw, C.headRoll);

    const set3 = (obj, arr) => obj.rotation.set(arr[0], arr[1], arr[2]);
    set3(this.arms.L.shoulder, C.armL);
    set3(this.arms.R.shoulder, C.armR);
    // dirsek: ön kol gövdeye doğru katlanır (pozitif x = öne katlanma)
    this.arms.L.elbow.rotation.set(-C.elbowL[0], C.elbowL[1], C.elbowL[2]);
    this.arms.R.elbow.rotation.set(-C.elbowR[0], C.elbowR[1], C.elbowR[2]);
    set3(this.arms.L.wrist, C.wristL);
    set3(this.arms.R.wrist, C.wristR);

    if (st.down) {
      // yerde yatış: gövde yana devrilmesin, sırtüstü kalsın
      this.rig.rotation.z = lerp(this.rig.rotation.z, 0, k);
      this.rig.rotation.x = lerp(this.rig.rotation.x, -0.15, k);
      this.rig.position.y = lerp(this.rig.position.y, 0.02, k);
    } else {
      this.rig.rotation.z = st.ko ? lerp(this.rig.rotation.z, this.facing * -1.15, Math.min(1, dt * 4.5)) : lerp(this.rig.rotation.z, 0, k);
      this.rig.rotation.x = lerp(this.rig.rotation.x, C.rootLean, k);
      this.rig.position.y = st.ko ? lerp(this.rig.position.y, 0.06, Math.min(1, dt * 4)) : lerp(this.rig.position.y, 0, k);
    }

    // ——— BACAK IK: ayaklar yere basar, dizler doğal bükülür ———
    this.rig.updateMatrixWorld(true);
    {
      this.solveLeg("L", P.footL[0], P.footY, P.footL[1], P.footPitchL || 0, dt, k, P.kneeOut);
      this.solveLeg("R", P.footR[0], P.footY, P.footR[1], P.footPitchR || 0, dt, k, P.kneeOut);
    }

    // ——— ikincil hareket ———
    const swingInfluence = clamp(Math.abs(C.chestYaw - this.prevChestYaw) * 30, 0, 1);
    this.prevChestYaw = C.chestYaw;
    if (this.hairBack) {
      this.hairBack.rotation.x = lerp(this.hairBack.rotation.x, -0.15 - swingInfluence * 0.4 + Math.sin(time * 2.4) * 0.04, 0.14);
    }
    if (this.tail) {
      this.tail.rotation.x = lerp(this.tail.rotation.x, -swingInfluence * 0.5 + Math.sin(time * 2.1) * 0.05, 0.12);
    }
    if (this.cloak) {
      this.cloak.rotation.x = lerp(this.cloak.rotation.x, 0.06 + swingInfluence * 0.35 + (st.moving ? 0.12 : 0), 0.1);
    }
    if (this.sash) {
      this.sash.rotation.z = 0.35 + Math.sin(time * 2.6) * 0.05 + swingInfluence * 0.2;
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

    // aura
    if (this.aura) {
      const a = st.aura || 0;
      this.aura.material.opacity = a * (0.32 + Math.sin(time * 6) * 0.14);
      this.aura.scale.setScalar(1 + (st.auraPulse || 0) * 0.35);
      this.aura.rotation.z = time * 1.2;
    }

    // gölge
    this.blob.position.y = 0.015;
    this.blob.scale.setScalar(Math.max(0.55, 1 - this.root.position.y * 0.2));
    this.blob.material.opacity = 0.4 * Math.max(0.15, 1 - this.root.position.y * 0.22);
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
    const kk = Math.min(1, k * 1.2);
    cur.hip = lerp(cur.hip, hipAngle, kk);
    cur.knee = lerp(cur.knee, kneeBend, kk);
    cur.foot = lerp(cur.foot, -(hipAngle + kneeBend) + (footPitch || 0), kk);

    leg.hip.rotation.x = cur.hip;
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
