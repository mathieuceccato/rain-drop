/** @type {HTMLCanvasElement} */
const canvas = document.getElementById('rainCanvas');
const ctx = canvas.getContext('2d');

let drops = [];
let particles = [];
const colors = ['#00f2ff', '#7000ff', '#ff00d9', '#00ff9d'];

function init() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  drops = [];
  particles = [];
  for (let i = 0; i < 60; i++) { // Densité aérée
    drops.push(new Drop());
  }
}

class SmokeParticle {
  constructor(x, y, color, z) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.z = z;
    this.opacity = 0.15 * z; // Très faible opacité
    this.size = (Math.random() * 30 + 20) * z; // Plus large pour diffuser
    this.fadeSpeed = 0.002; // Disparaît très lentement
  }

  update() {
    this.y -= 0.2; // Monte très légèrement
    this.opacity -= this.fadeSpeed;
  }

  draw() {
    if (this.opacity <= 0) return;

    // Création d'un halo diffus plutôt qu'un cercle plein
    const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
    const rgb = this.hexToRgb(this.color);
    grad.addColorStop(0, `rgba(${rgb}, ${this.opacity})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);

    ctx.beginPath();
    ctx.fillStyle = grad;
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }

  hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  }
}

class Drop {
  constructor() {
    this.reset();
    this.y = Math.random() * canvas.height;
  }

  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * -canvas.height;
    this.z = Math.random();

    const groundStart = canvas.height * 0.75;
    const groundEnd = canvas.height * 0.98;
    this.groundY = groundStart + (this.z * (groundEnd - groundStart));

    this.speed = (this.z * 4) + 3;
    this.len = (this.z * 12) + 6;
    this.width = (this.z * 1.2) + 0.3;

    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.isSplashing = false;
    this.splashRadius = 0;
    this.opacity = 1;
    this.hasEmittedSmoke = false;
  }

  draw() {
    ctx.save();
    if (!this.isSplashing) {
      ctx.shadowBlur = this.z * 8;
      ctx.shadowColor = this.color;
      ctx.beginPath();
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.width;
      ctx.lineCap = 'round';
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x, this.y + this.len);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(this.x, this.groundY, this.splashRadius, this.splashRadius * 0.2, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${this.hexToRgb(this.color)}, ${this.opacity * 0.5})`;
      ctx.stroke();
    }
    ctx.restore();
  }

  update() {
    if (!this.isSplashing) {
      this.y += this.speed;
      if (this.y + this.len >= this.groundY) {
        this.isSplashing = true;
        if (!this.hasEmittedSmoke) {
          particles.push(new SmokeParticle(this.x, this.groundY, this.color, this.z));
          this.hasEmittedSmoke = true;
        }
      }
    } else {
      this.splashRadius += this.z * 1 + 0.5;
      this.opacity -= 0.04;
      if (this.opacity <= 0) this.reset();
    }
    this.draw();
  }

  hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  }
}

function animate() {
  // Fond avec un léger "motion blur"
  ctx.fillStyle = 'rgba(1, 1, 3, 0.2)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 1. Dessiner la fumée diffuse en premier
  particles = particles.filter(p => p.opacity > 0);
  particles.forEach(p => {
    p.update();
    p.draw();
  });

  // 2. Dessiner la pluie par dessus
  drops.sort((a, b) => a.z - b.z);
  drops.forEach(drop => drop.update());

  requestAnimationFrame(animate);
}

window.addEventListener('resize', init);
init();
animate();