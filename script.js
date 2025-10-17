// Get the canvas and its 2D rendering context
const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');

// ✨ GET THE AUDIO ELEMENT ✨
const backgroundMusic = document.getElementById('background-music');

// Set canvas dimensions to fill the window
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// --- Configuration ---
const G = 0.03; // Gravity
const PARTICLE_COUNT = 150; // Particles per firework explosion
const FIREWORK_CHANCE = 0.03; // Chance of a new firework launching each frame
const TEXT_MESSAGES = ["HAPPY", "DIWALI", "🎉"];
const TEXT_INTERVAL = 4000; // Time in ms between text changes

// Array to hold all active particles and fireworks
let particles = [];
let fireworks = [];
let currentMessageIndex = 0;

// Array of festive colors for the fireworks
const colors = ['#FFD700', '#FF4500', '#FF69B4', '#ADFF2F', '#1E90FF', '#FFFFFF'];

// --- Utility Functions ---
function random(min, max) {
    return Math.random() * (max - min) + min;
}

function randomChoice(arr) {
    return arr[Math.floor(random(0, arr.length))];
}

// --- Classes ---
// (Particle and Firework classes remain the same as before)

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = random(1, 3);
        this.alpha = 1;
        const angle = random(0, Math.PI * 2);
        const speed = random(1, 5);
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += G;
        this.alpha -= 0.02;
    }

    draw() {
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

class Firework {
    constructor(startX, startY, targetX, targetY) {
        this.x = startX;
        this.y = startY;
        this.startX = startX;
        this.startY = startY;
        this.targetX = targetX;
        this.targetY = targetY;
        this.distanceToTarget = Math.sqrt(Math.pow(targetX - startX, 2) + Math.pow(targetY - startY, 2));
        this.distanceTraveled = 0;
        this.angle = Math.atan2(targetY - startY, targetX - startX);
        this.speed = 2;
        this.acceleration = 1.05;
        this.brightness = random(50, 70);
        this.color = randomChoice(colors);
    }

    update() {
        this.speed *= this.acceleration;
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;
        this.distanceTraveled = Math.sqrt(Math.pow(this.x - this.startX, 2) + Math.pow(this.y - this.startY, 2));
    }

    draw() {
        ctx.beginPath();
        ctx.moveTo(this.x - Math.cos(this.angle) * 2, this.y - Math.sin(this.angle) * 2);
        ctx.lineTo(this.x, this.y);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        ctx.stroke();
    }
}


// --- Main Animation Logic ---
// (createExplosion, drawText, drawCredit functions are the same)

function createExplosion(x, y) {
    const color = randomChoice(colors);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle(x, y, color));
    }
}

function drawText() {
    ctx.save();
    const text = TEXT_MESSAGES[currentMessageIndex];
    ctx.font = 'bold 8vw "Segoe UI", sans-serif';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.7)';
    ctx.shadowBlur = 20;
    const jitterX = random(-1, 1);
    const jitterY = random(-1, 1);
    ctx.fillText(text, canvas.width / 2 + jitterX, canvas.height / 3 + jitterY);
    ctx.restore();
}

function drawCredit() {
    ctx.save();
    ctx.font = '16px "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText("Created by Prabhakar singh", 10, canvas.height - 10);
    ctx.restore();
}

function loop() {
    requestAnimationFrame(loop);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawText();
    drawCredit();
    ctx.globalAlpha = 1;

    if (Math.random() < FIREWORK_CHANCE) {
        fireworks.push(new Firework(
            random(0, canvas.width),
            canvas.height,
            random(0, canvas.width),
            random(0, canvas.height / 2)
        ));
    }

    fireworks.forEach((firework, i) => {
        firework.update();
        firework.draw();
        if (firework.distanceTraveled >= firework.distanceToTarget) {
            createExplosion(firework.targetX, firework.targetY);
            fireworks.splice(i, 1);
        }
    });

    particles.forEach((particle, i) => {
        particle.update();
        particle.draw();
        if (particle.alpha <= 0) {
            particles.splice(i, 1);
        }
    });
}

// --- Event Listeners and Timers ---

// ✨ ADD THIS EVENT LISTENER TO PLAY MUSIC ON FIRST CLICK ✨
let musicStarted = false;
window.addEventListener('click', () => {
    if (!musicStarted) {
        backgroundMusic.play().catch(e => console.error("Audio play failed:", e));
        musicStarted = true;
    }
});

setInterval(() => {
    currentMessageIndex = (currentMessageIndex + 1) % TEXT_MESSAGES.length;
    fireworks.push(new Firework(
        canvas.width / 2,
        canvas.height,
        canvas.width / 2,
        canvas.height / 3
    ));
}, TEXT_INTERVAL);

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

loop();