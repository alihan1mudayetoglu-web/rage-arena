
import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// KARAKTERLER
const characters = [
    ["REX", 0xb51b20],
    ["KAI", 0x1455c5],
    ["BRUTUS", 0x277b43],
    ["FROST", 0x8bdcff],
    ["TITAN", 0xd8a52b],
    ["VOLT", 0x873bd2],
    ["AKUMA", 0x941b1b],
    ["NOVA", 0xe65bba],
    ["RAGNAR", 0x987044],
    ["ZERO", 0xcccccc],
    ["VENOM", 0x35a52d],
    ["PHANTOM", 0x52228b],
    ["CYBER", 0x8497a8],
    ["INFERNO", 0xe66b1c],
    ["AETHER", 0xf0dca1]
];

const playerSelect = document.getElementById("playerSelect");
const enemySelect = document.getElementById("enemySelect");

characters.forEach((character, index) => {
    const a = new Option(character[0], index);
    const b = new Option(character[0], index);
    playerSelect.add(a);
    enemySelect.add(b);
});

enemySelect.value = "1";

// THREE.JS
let scene, camera, renderer;
let player, enemy;
let running = false;
let healthPlayer = 100;
let healthEnemy = 100;
let time = 99;
let timerInterval;
let keys = {};
let jumpVelocity = 0;
let attackCooldown = 0;
let enemyCooldown = 1;
let block = false;

const arena = document.getElementById("arena");

function createScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x100707);
    scene.fog = new THREE.Fog(0x100707, 12, 30);

    camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );

    camera.position.set(0, 5, 13);
    camera.lookAt(0, 1.6, 0);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    arena.innerHTML = "";
    arena.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambient);

    const redLight = new THREE.PointLight(0xff1717, 100, 20);
    redLight.position.set(-5, 5, 2);
    scene.add(redLight);

    const blueLight = new THREE.PointLight(0x164fff, 100, 20);
    blueLight.position.set(5, 5, 2);
    scene.add(blueLight);

    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 25),
        new THREE.MeshStandardMaterial({
            color: 0x292020,
            roughness: 0.8
        })
    );

    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    // ARENA DUVARLARI
    for (let i = -1; i <= 1; i++) {
        const pillar = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 6, 0.5),
            new THREE.MeshStandardMaterial({ color: 0x4b2020 })
        );

        pillar.position.set(i * 7, 3, -4);
        scene.add(pillar);
    }

    const backWall = new THREE.Mesh(
        new THREE.BoxGeometry(18, 7, 0.5),
        new THREE.MeshStandardMaterial({ color: 0x241010 })
    );

    backWall.position.set(0, 3, -5);
    scene.add(backWall);

    // ARENA ZEMİN IŞIKLARI
    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(5, 0.06, 8, 100),
        new THREE.MeshBasicMaterial({ color: 0xc21c1c })
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05;
    scene.add(ring);
}

// 3D KARAKTER OLUŞTURMA
function createFighter(color, x) {
    const group = new THREE.Group();

    const material = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.55,
        metalness: 0.25
    });

    const dark = new THREE.MeshStandardMaterial({
        color: 0x171717,
        roughness: 0.7
    });

    function part(geometry, mat, position) {
        const mesh = new THREE.Mesh(geometry, mat);
        mesh.position.set(...position);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        return mesh;
    }

    // GÖVDE
    part(new THREE.BoxGeometry(0.85, 1.1, 0.5),
        material, [0, 1.65, 0]);

    // KAFA
    part(new THREE.SphereGeometry(0.35, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xd9a17c }),
        [0, 2.45, 0]);

    // SAÇ
    part(new THREE.SphereGeometry(0.37, 20, 12, 0, Math.PI * 2, 0, 1.1),
        dark, [0, 2.57, 0]);

    // BACAKLAR
    part(new THREE.BoxGeometry(0.3, 0.95, 0.35),
        dark, [-0.23, 0.65, 0]);

    part(new THREE.BoxGeometry(0.3, 0.95, 0.35),
        dark, [0.23, 0.65, 0]);

    // KOLLAR
    const leftArm = part(
        new THREE.BoxGeometry(0.3, 0.9, 0.35),
        material, [-0.65, 1.65, 0]
    );

    const rightArm = part(
        new THREE.BoxGeometry(0.3, 0.9, 0.35),
        material, [0.65, 1.65, 0]
    );

    leftArm.rotation.z = -0.15;
    rightArm.rotation.z = 0.15;

    // GÖZLER
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });

    part(new THREE.BoxGeometry(0.07, 0.06, 0.04),
        eyeMaterial, [-0.12, 2.47, 0.32]);

    part(new THREE.BoxGeometry(0.07, 0.06, 0.04),
        eyeMaterial, [0.12, 2.47, 0.32]);

    group.position.set(x, 0, 0);
    scene.add(group);

    return group;
}

// OYUNU BAŞLAT
document.getElementById("startButton").onclick = () => {
    startGame();
};

function startGame() {
    document.getElementById("menu").classList.add("hidden");
    document.getElementById("game").classList.remove("hidden");
    document.getElementById("message").textContent = "";

    if (timerInterval) clearInterval(timerInterval);

    if (renderer) {
        renderer.dispose();
        arena.innerHTML = "";
    }

    healthPlayer = 100;
    healthEnemy = 100;
    time = 99;
    jumpVelocity = 0;
    attackCooldown = 0;
    enemyCooldown = 1;
    keys = {};

    document.getElementById("timer").textContent = time;

    const p = characters[Number(playerSelect.value)];
    const e = characters[Number(enemySelect.value)];

    document.getElementById("playerName").textContent = p[0];
    document.getElementById("enemyName").textContent = e[0];

    updateHealth();

    createScene();

    player = createFighter(p[1], -2.5);
    enemy = createFighter(e[1], 2.5);

    running = true;

    timerInterval = setInterval(() => {
        if (!running) return;

        time--;
        document.getElementById("timer").textContent = time;

        if (time <= 0) {
            finishGame();
        }
    }, 1000);

    animate();
}

// KLAVYE
window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();

    if ([" ", "arrowleft", "arrowright", "arrowup"].includes(key)) {
        e.preventDefault();
    }

    keys[key] = true;

    if (!running || e.repeat) return;

    if (key === "w" && player.position.y === 0) {
        jumpVelocity = 0.18;
    }

    if (key === "j") attack(8, "YUMRUK");
    if (key === "k") attack(12, "TEKME");
    if (key === "l") attack(20, "ÖZEL GÜÇ");
});

window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function attack(damage, type) {
    if (!running || attackCooldown > 0) return;

    attackCooldown = 0.45;

    if (Math.abs(player.position.x - enemy.position.x) < 3.3) {
        if (keys[" "]) return;

        healthEnemy = Math.max(0, healthEnemy - damage);
        updateHealth();

        enemy.position.x += 0.15;
        showMessage(type);

        if (healthEnemy <= 0) {
            finishGame("KAZANDIN!");
        }
    } else {
        showMessage("MENZİL DIŞINDA!");
    }
}

// BASİT YAPAY ZEKA
function updateEnemy(delta) {
    if (!running) return;

    enemyCooldown -= delta;

    const distance = enemy.position.x - player.position.x;

    if (Math.abs(distance) > 2.2) {
        enemy.position.x -= Math.sign(distance) * delta * 1.1;
    } else if (enemyCooldown <= 0) {
        enemyCooldown = 2.2;

        if (!block) {
            healthPlayer = Math.max(0, healthPlayer - 6);
            updateHealth();

            showMessage("RAKİP SALDIRDI!");

            if (healthPlayer <= 0) {
                finishGame("KAYBETTİN!");
            }
        }
    }
}

// OYUNCU
function updatePlayer(delta) {
    if (!running) return;

    const speed = 4 * delta;

    if (keys["a"]) player.position.x -= speed;
    if (keys["d"]) player.position.x += speed;

    player.position.x = THREE.MathUtils.clamp(
        player.position.x, -5, 5
    );

    if (jumpVelocity !== 0 || player.position.y > 0) {
        player.position.y += jumpVelocity;
        jumpVelocity -= 0.008;

        if (player.position.y <= 0) {
            player.position.y = 0;
            jumpVelocity = 0;
        }
    }

    block = !!keys[" "];

    if (block) {
        player.rotation.z = 0.08;
    } else {
        player.rotation.z = 0;
    }

    if (attackCooldown > 0) {
        attackCooldown -= delta;
    }
}

function updateHealth() {
    document.getElementById("playerHealth").style.width =
        healthPlayer + "%";

    document.getElementById("enemyHealth").style.width =
        healthEnemy + "%";
}

function showMessage(text) {
    const el = document.getElementById("message");
    el.textContent = text;

    setTimeout(() => {
        if (el.textContent === text) el.textContent = "";
    }, 700);
}

function finishGame(message) {
    if (!running) return;

    running = false;
    clearInterval(timerInterval);

    if (message) {
        document.getElementById("message").textContent = message;
    } else if (healthPlayer > healthEnemy) {
        document.getElementById("message").textContent = "KAZANDIN!";
    } else if (healthEnemy > healthPlayer) {
        document.getElementById("message").textContent = "KAYBETTİN!";
    } else {
        document.getElementById("message").textContent = "BERABERE!";
    }
}

// ANİMASYON
let previousTime = 0;

function animate(now = 0) {
    if (!running) return;

    requestAnimationFrame(animate);

    const delta = Math.min((now - previousTime) / 1000, 0.05);
    previousTime = now;

    updatePlayer(delta);
    updateEnemy(delta);

    if (player) {
        player.rotation.y = 0;
    }

    if (enemy) {
        enemy.rotation.y = 0;
    }

    renderer.render(scene, camera);
}

// EKRAN BOYUTU
window.addEventListener("resize", () => {
    if (!camera || !renderer) return;

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});

// MENÜYE DÖN
document.getElementById("restartButton").onclick = () => {
    running = false;
    clearInterval(timerInterval);

    document.getElementById("game").classList.add("hidden");
    document.getElementById("menu").classList.remove("hidden");
};
