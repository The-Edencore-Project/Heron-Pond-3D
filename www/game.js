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
scene.fog = new THREE.FogExp2(0x0a3d62, 0.015); // Deep water fog

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 30);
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

// --- Helper: Create Emoji Sprite ---
function createEmojiSprite(emoji, size) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.font = "100px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, 64, 64);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(size, size, 1);
    return sprite;
}

// --- Environment: The Pond Background ---
// A large plane at the back to act as the water gradient
const bgGeometry = new THREE.PlaneGeometry(200, 200);
const bgMaterial = new THREE.MeshBasicMaterial({ color: 0x1a759f });
const bgMesh = new THREE.Mesh(bgGeometry, bgMaterial);
bgMesh.position.z = -50;
scene.add(bgMesh);

// --- The Fish ---
const fish = {
    sprite: createEmojiSprite('🐟', 4),
    x: 0, y: -5, z: 0,
    targetX: 0, targetY: -5,
    angle: 0
};
scene.add(fish.sprite);

// --- The Heron ---
const heron = {
    sprite: createEmojiSprite('🦢', 6),
    x: 0, y: 20, z: 0,
    active: false,
    diving: false,
    diveSpeed: 0,
    cooldown: 2000
};
scene.add(heron.sprite);

// --- Lilies ---
let lilies = [];

function spawnLily() {
    const lilySprite = createEmojiSprite('🪷', 3);
    lilySprite.position.set(
        (Math.random() - 0.5) * 40, // X
        20, // Y (start above screen)
        (Math.random() - 0.5) * 5 // Z (slight depth)
    );
    scene.add(lilySprite);
    lilies.push({
        sprite: lilySprite,
        x: lilySprite.position.x,
        y: lilySprite.position.y,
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
    // Convert screen coords to 3D space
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
    heron.active = false;
    heron.diving = false;
    heron.y = 20;
    heron.cooldown = 2000;
    
    // Clear lilies
    lilies.forEach(l => scene.remove(l.sprite));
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
        heron.x = (Math.random() - 0.5) * 30;
        heron.y = 20;
        heron.active = true;
        heron.diving = false;
    }

    if (heron.active && !heron.diving) {
        heron.x += (fish.x - heron.x) * 0.02;
        heron.y = 15 + Math.sin(time * 0.002) * 2;

        // Dive if fish is high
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
        if (dist < 2) {
            gameOver();
            return;
        }

        if (heron.y < -25) {
            heron.active = false;
            heron.diving = false;
            heron.cooldown = 4000 + Math.random() * 3000;
        }
    }

    heron.sprite.position.set(heron.x, heron.y, 0);
}

function update(deltaTime) {
    if (!gameRunning) return;
    time += deltaTime;

    // Tilt logic
    if (tiltX !== 0 || tiltY !== 0) {
        fish.targetX = tiltX * 15;
        fish.targetY = -5 + tiltY * 10;
    }

    // Constrain fish Y (stay in water, above sand)
    fish.targetY = Math.max(-15, Math.min(10, fish.targetY));

    // Move fish
    fish.x += (fish.targetX - fish.x) * 0.08;
    fish.y += (fish.targetY - fish.y) * 0.08;
    
    // Calculate angle for facing direction
    const dx = fish.targetX - fish.x;
    const dy = fish.targetY - fish.y;
    if (Math.abs(dx) > 0.1) {
        // Flip sprite based on direction
        fish.sprite.scale.x = dx > 0 ? 4 : -4;
    }
    fish.sprite.position.set(fish.x, fish.y, 0);

    // Spawn Lilies
    if (Math.random() < 0.02) spawnLily();

    // Update Lilies
    for (let i = lilies.length - 1; i >= 0; i--) {
        const l = lilies[i];
        l.y -= l.speed;
        l.sprite.position.y = l.y;
        l.sprite.position.x += Math.sin(time * 0.002 + i) * 0.01; // Sway

        // Collision
        const dist = Math.hypot(fish.x - l.x, fish.y - l.y);
        if (dist < 2.5) {
            score++;
            updateScoreUI();
            scene.remove(l.sprite);
            lilies.splice(i, 1);
            continue;
        }

        // Remove if off bottom
        if (l.y < -20) {
            scene.remove(l.sprite);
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

    // Make the fish bob slightly
    if (gameRunning) {
        fish.sprite.position.y += Math.sin(time * 0.005) * 0.02;
    }

    // Heron bobbing
    if (heron.active && !heron.diving) {
        heron.sprite.position.y = heron.y + Math.sin(time * 0.003) * 0.5;
    }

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