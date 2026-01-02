const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
const btn = document.getElementById('celebrateBtn');
const flame = document.querySelector('.flame');

let width = window.innerWidth;
let height = window.innerHeight;
let particles = [];
let animationId;

// Resize canvas
window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
});
canvas.width = width;
canvas.height = height;

// Confetti Particle
class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = -10;
        const colors = ['#ff6b81', '#ff4757', '#ffd700', '#ffffff', '#a29bfe'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.size = Math.random() * 8 + 4;
        this.speedY = Math.random() * 3 + 2;
        this.speedX = Math.random() * 2 - 1;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 5 - 2.5;
    }

    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.rotation += this.rotationSpeed;

        if (this.y > height) {
            this.y = -10;
            this.x = Math.random() * width;
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
    }
}

function startConfetti() {
    // Create new particles
    for (let i = 0; i < 5; i++) {
        particles.push(new Particle());
    }

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Update and draw partciles
    particles.forEach((p, index) => {
        p.update();
        p.draw();

        // Remove particles if too many to keep performance
        if (particles.length > 300 && p.y > height) {
            particles.splice(index, 1);
        }
    });

    animationId = requestAnimationFrame(startConfetti);
}

// Slide Logic
function nextSlide(slideNumber) {
    // Hide all slides
    document.querySelectorAll('.slide').forEach(slide => {
        slide.classList.remove('active');
    });

    // Show target slide
    document.getElementById('slide' + slideNumber).classList.add('active');

    // Handle Background Transitions
    // Reset all backgrounds
    document.querySelectorAll('.bg-layer').forEach(bg => {
        bg.classList.remove('active');
    });

    // Activate specific background based on slide
    // Slide 1: No specific BG (starts with stars/parallax)
    // Slide 2: bg1
    // Slide 3: bg2
    // Slide 4: bg3
    // Slide 5: bg4 or keep bg3? Let's use bg4.

    if (slideNumber >= 2) {
        // We map slide 2 -> bg-layer-1, slide 3 -> bg-layer-2, etc.
        // So index = slideNumber - 1
        const bgId = 'bg-layer-' + (slideNumber - 1);
        const bgEl = document.getElementById(bgId);
        if (bgEl) {
            bgEl.classList.add('active');
        } else {
            // If we run out of BGs (e.g. Slide 5 maps to bg-layer-4), make sure it exists or fallback
            // We added bg-layer-4 in HTML, so this should work for slide 5.
        }
    }

    // Attempt to play music on first interaction (Slide 1 -> 2)
    if (slideNumber === 2) {
        const audio = document.getElementById('bgm');
        audio.volume = 0.5;
        audio.play().catch(e => console.log("Audio auto-play prevented, waiting for next interaction"));
    }
}

// Interaction
let isBlowOut = false;

btn.addEventListener('click', () => {
    if (!isBlowOut) {
        // First click: Blow out candle and start music/confetti
        flame.style.animation = 'none';
        flame.style.opacity = '0';
        flame.style.transform = 'scale(0)';
        flame.style.transition = 'all 0.5s ease-out';

        btn.textContent = "Cheers! \uD83C\uDF89";
        startConfetti();

        // Add a nice pop effect to the button
        btn.style.transform = "scale(0.95)";
        setTimeout(() => btn.style.transform = "scale(1)", 100);

        // Ensure music is playing (in case it didn't start earlier)
        const audio = document.getElementById('bgm');
        if (audio.paused) {
            audio.play();
        }

        isBlowOut = true;
    } else {
        // Subsequent clicks could add more confetti bursts
        for (let i = 0; i < 20; i++) {
            particles.push(new Particle());
        }
    }
});
