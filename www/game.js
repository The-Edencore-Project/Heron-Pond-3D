import * as THREE from 'three';

// --- DOM Elements ---
const canvas = document.getElementById('gameCanvas');
const startScreen = document.getElementById('startScreen');
const gameUI = document.getElementById('gameUI');
const gameOverScreen = document.getElementById('gameOver');
const scoreEl = document.getElementById('score');
const highscoreEl = document.getElementById('highscore');
const finalScoreEl = document.getElementById('finalScore');

// --- Game State ---
let gameRunning = false;
let score = 0;
let highScore = parseInt(localStorage.getItem('heronHighScore3D') || '0', 10);
let time = 0;
let tiltX = 0, tiltY = 0;
let lastTouchTime = 0;

// --- Three.js Setup ---
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a3d62, 0.03); // Deep water fog

// Side-on isometric-ish camera looking down into the pond
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 10, 20);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(0, 20, 10);
scene.add(dirLight);

// --- Environment: The 3D Water Volume ---
// Large dark blue plane at the back
const bgGeometry = new THREE.PlaneGeometry(200, 200);
const bgMaterial = new THREE.MeshBasicMaterial({ color: 0x073b4c });
const bgMesh = new THREE.Mesh(bgGeometry, bgMaterial);
bgMesh.position.z = -30;
scene.add(bgMesh);

// --- The 3D Fish (Custom Geometry) ---
const fishGroup = new THREE.Group();
const bodyGeo = new THREE.SphereGeometry(1, 16, 16);
bodyGeo.scale(1, 0.6, 0.8);
const fishMat = new THREE.MeshStandardMaterial({ color: 0xffa902, roughness: 0.4 });
const bodyMesh = new THREE.Mesh(bodyGeo, fishMat);
fishGroup.add(bodyMesh);

const tailGeo = new THREE.ConeGeometry(0.6, 1.2, 4);
tailGeo.rotateZ(Math.PI / 2);
const tailMat = new THREE.MeshStandardMaterial({ color: 0xf77f00 });
const tailMesh = new THREE.Mesh(tailGeo, tailMat);
tailMesh.position.x = -1.1;
fishGroup.add(tailMesh);

const eyeGeo = new THREE.SphereGeometry(0.15, 8, 8);
const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
eyeL.position.set(0.6, 0.2, 0.5);
fishGroup.add(eyeL);
const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
eyeR.position.set(0.6, 0.2, -0.5);
fishGroup.add(eyeR);

fishGroup.position.set(0, -5, 5);
scene.add(fishGroup);

const fish = {
    group: fishGroup,
    x: 0, y: -5, z: 5,
    targetX: 0, targetY: -5
};

// --- The 3D Heron (Custom Beak) ---
const heronGroup = new THREE.Group();
// The beak (a sharp cone)
const beakGeo = new THREE.ConeGeometry(0.8, 4, 8);
beakGeo.rotateX(Math.PI); // Point down
const beakMat = new THREE.MeshStandardMaterial({ color: 0xe0e0e0, roughness: 0.2 });
const beakMesh = new THREE.Mesh(beakGeo, beakMat);
beakMesh.position.y = -1;
heronGroup.add(beakMesh);

// The head (a sphere behind the beak)
const headGeo = new THREE.SphereGeometry(1.2, 16, 16);
const headMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fa });
const headMesh = new THREE.Mesh(headGeo, headMat);
headMesh.position.y = 1.5;
heronGroup.add(headMesh);

heronGroup.position.set(0, 20, 0);
scene.add(heronGroup);

const heron = {
    group: heronGroup,
    x: 0, y: 20, z: 0,
    active: false,
    diving: false,
    diveSpeed: 0,
    cooldown: 2000
};

// --- 3D Lily Pads ---
let lilies = [];
const lilyGeo = new THREE.CylinderGeometry(1, 1, 0.1, 8);
const lilyMat = new THREE.MeshStandardMaterial({ color: 0x52b69a, roughness: 0.8 });

function spawnLily() {
    const lilyMesh = new THREE.Mesh(lilyGeo, lilyMat);
    
    // Spawn at random Z depth
    const zDepth = -5 + Math.random() * 15; 
    lilyMesh.position.set(
        (Math.random() - 0.5) * 40,
        15,
        zDepth
    );
    
    // Rotate slightly for organic feel
    lilyMesh.rotation.z = Math.random() * Math.PI;
    
    scene.add(lilyMesh);
    lilies.push({
        mesh: lilyMesh,
        x: lilyMesh.position.x,
        y: lilyMesh.position.y,
        z: zDepth,
        speed: 0.05 + Math.random() * 0.05
    });
}

// --- Input Handling ---
window.addEventListener('touchstart', (e) => {
    if (!gameRunning) return;
    lastTouchTime = performance.now();
    tiltX = 0; tiltY = 0;
    updateFishTarget(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

window.addEventListener('mousemove', (e) => {
    if (!gameRunning) return;
    tiltX = 0; tiltY = 0;
    updateFishTarget(e.clientX, e.clientY);
});

function updateFishTarget(clientX, clientY) {
    // Convert screen coords to 3D space on the Z=5 plane
    const vector = new THREE.Vector3(
        (clientX / window.innerWidth) * 2 - 1,
        -(clientY / window.innerHeight) * 2 + 1,
        0.5
    );
    vector.unproject(camera);
    const dir = vector.sub(camera.position).normalize();
    const distance = -camera.position.z / dir.z;
    const pos = camera.position.clone().add(dir.multiplyScalar(distance));
    
    fish.targetX = pos.x;
    fish.targetY = pos.y;
}

if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', e => {
        if (!gameRunning) return;
        if (performance.now() - lastTouchTime < 1500) return;
        tiltX = Math.max(-1, Math.min(1, e.gamma / 45));
        tiltY = Math.max(-1, Math.min(1, e.beta / 45));
    });
}

// --- Game Logic ---
function initGame() {
    score = 0;
    time = 0;
    fish.x = 0; fish.y = -5;
    fish.targetX = 0; fish.targetY = -5;
    fish.group.position.set(0, -5, 5);
    
    heron.active = false;
    heron.diving = false;
    heron.y = 20;
    heron.cooldown = 2000;
    heron.group.position.set(0, 20, 0);
    
    lilies.forEach(l => scene.remove(l.mesh));
    lilies = [];
    
    updateScoreUI();
}

function updateScoreUI() {
    scoreEl.textContent = score;
    highscoreEl.textContent = highScore;
}

function gameOver() {
    gameRunning = false;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('heronHighScore3D', highScore.toString());
    }
    finalScoreEl.textContent = score;
    updateScoreUI();
    gameOverScreen.style.display = 'flex';
}

function updateHeron(deltaTime) {
    heron.cooldown -= deltaTime;

    if (!heron.active && heron.cooldown <= 0) {
        heron.x = (Math.random() - 0.5) * 20;
        heron.y = 20;
        heron.active = true;
        heron.diving = false;
    }

    if (heron.active && !heron.diving) {
        heron.x += (fish.x - heron.x) * 0.02;
        heron.y = 15 + Math.sin(time * 0.002) * 2;

        if (fish.y > 0 && Math.random() < (0.008 * deltaTime) / 16) {
            heron.diving = true;
            heron.diveSpeed = 0.2;
        }
    }

    if (heron.diving) {
        heron.diveSpeed += 0.005 * (deltaTime / 16);
        const angle = Math.atan2(fish.y - heron.y, fish.x - heron.x);
        heron.x += Math.cos(angle) * heron.diveSpeed;
        heron.y += Math.sin(angle) * heron.diveSpeed;

        const dist = Math.hypot(fish.x - heron.x, fish.y - heron.y);
        if (dist < 2.5) {
            gameOver();
            return;
        }

        if (heron.y < -25) {
            heron.active = false;
            heron.diving = false;
            heron.cooldown = 4000 + Math.random() * 3000;
        }
    }

    heron.group.position.set(heron.x, heron.y, 0);
    
    // Tilt the heron to point at the fish when diving
    if (heron.diving) {
        const angle = Math.atan2(fish.y - heron.y, fish.x - heron.x);
        heron.group.rotation.z = angle - Math.PI / 2;
    } else {
        heron.group.rotation.z = 0;
    }
}

function update(deltaTime) {
    if (!gameRunning) return;
    time += deltaTime;

    if (tiltX !== 0 || tiltY !== 0) {
        fish.targetX = tiltX * 15;
        fish.targetY = -5 + tiltY * 10;
    }

    fish.targetY = Math.max(-15, Math.min(5, fish.targetY));

    // Smooth movement
    fish.x += (fish.targetX - fish.x) * 0.08;
    fish.y += (fish.targetY - fish.y) * 0.08;
    
    // Angle the fish towards its target
    const dx = fish.targetX - fish.x;
    if (Math.abs(dx) > 0.1) {
        fish.group.rotation.y = dx > 0 ? Math.PI / 2 : -Math.PI / 2;
        fish.group.scale.x = dx > 0 ? 1 : -1;
    }
    fish.group.position.set(fish.x, fish.y, fish.z);

    if (Math.random() < 0.02) spawnLily();

    for (let i = lilies.length - 1; i >= 0; i--) {
        const l = lilies[i];
        l.y -= l.speed;
        l.mesh.position.y = l.y;
        l.mesh.position.x += Math.sin(time * 0.002 + i) * 0.01;
        l.mesh.rotation.y += 0.01;

        const dist = Math.hypot(fish.x - l.x, fish.y - l.y);
        if (dist < 2.5) {
            score++;
            updateScoreUI();
            scene.remove(l.mesh);
            lilies.splice(i, 1);
            continue;
        }

        if (l.y < -20) {
            scene.remove(l.mesh);
            lilies.splice(i, 1);
        }
    }

    updateHeron(deltaTime);
}

// --- Main Loop ---
let lastTime = performance.now();
function animate() {
    requestAnimationFrame(animate);
    const deltaTime = performance.now() - lastTime;
    lastTime = performance.now();

    update(deltaTime);
    renderer.render(scene, camera);
}

// --- Event Listeners ---
document.getElementById('startBtn').addEventListener('click', () => {
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    gameUI.style.display = 'flex';
    gameRunning = true;
    initGame();
});

document.getElementById('restartBtn').addEventListener('click', () => {
    gameOverScreen.style.display = 'none';
    gameUI.style.display = 'flex';
    gameRunning = true;
    initGame();
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Boot
updateScoreUI();
animate();