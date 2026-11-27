// GOBBLE DASH — World State & Simulation Engine

import { CONFIG } from './config.js';
import { SeededRandom } from './random.js';
import { SoundFX } from './audio.js';

export class World {
  constructor(seed = 1) {
    this.rng = new SeededRandom(seed);
    this.reset();
  }

  reset() {
    this.distance = 0;
    this.score = 0;
    this.cornCount = 0;
    this.lives = CONFIG.startLives;
    this.speed = CONFIG.runSpeed;
    this.gameOver = false;
    this.gameWon = false;
    this.paused = false;

    this.turkey = {
      x: 220,
      y: CONFIG.groundY,
      vy: 0,
      width: 64,
      height: 80,
      jumping: false,
      doubleJumping: false,
      sliding: false,
      slideTimer: 0,
      invincibleTimer: 0,
      animTimer: 0
    };

    this.farmer = {
      x: CONFIG.farmerStartX,
      y: CONFIG.groundY,
      speed: CONFIG.farmerSpeedBase,
      netSwingTimer: 0
    };

    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.floatingTexts = [];
    this.nextSpawnDistance = 60;
    this.shakeTimer = 0;
  }

  jump() {
    if (this.turkey.sliding) return; // Cannot jump while sliding
    if (!this.turkey.jumping) {
      this.turkey.vy = CONFIG.jumpForce;
      this.turkey.jumping = true;
      this.turkey.doubleJumping = false;
      SoundFX.jump();
      this.spawnFeathers(8);
    } else if (!this.turkey.doubleJumping) {
      this.turkey.vy = CONFIG.doubleJumpForce;
      this.turkey.doubleJumping = true;
      SoundFX.jump();
      this.spawnFeathers(10);
    }
  }

  slide(start) {
    if (start && !this.turkey.jumping) {
      this.turkey.sliding = true;
      this.turkey.slideTimer = 45; // frames
    } else if (!start && this.turkey.slideTimer <= 0) {
      this.turkey.sliding = false;
    }
  }

  spawnFeathers(count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: this.turkey.x + this.turkey.width / 2,
        y: this.turkey.y - 30,
        vx: this.rng.range(-4, 4),
        vy: this.rng.range(-5, -2),
        size: this.rng.range(4, 8),
        color: this.rng.chance(0.5) ? '#d97706' : '#b45309',
        life: 45
      });
    }
  }

  addFloatingText(text, x, y, color = '#fbbf24') {
    this.floatingTexts.push({ text, x, y, vy: -1.5, life: 50, color });
  }

  spawnEntities() {
    if (this.distance < this.nextSpawnDistance && this.distance < CONFIG.winDistance - 100) return;
    this.nextSpawnDistance = this.distance + this.rng.int(80, 140);

    const typeRoll = this.rng.next();
    if (typeRoll < 0.35) {
      // Oven obstacle (large, prominent)
      this.obstacles.push({
        type: 'oven',
        x: CONFIG.width + 60,
        y: CONFIG.groundY,
        width: 60,
        height: 52,
        active: true
      });
    } else if (typeRoll < 0.65) {
      // Carving knife hanging / flying
      this.obstacles.push({
        type: 'knife',
        x: CONFIG.width + 60,
        y: this.rng.chance(0.5) ? CONFIG.groundY - 95 : CONFIG.groundY - 40,
        width: 44,
        height: 44,
        active: true
      });
    } else if (typeRoll < 0.85) {
      // Pickup: Corn arc or Pie
      const pickupType = this.rng.chance(0.7) ? 'corn' : 'pie';
      this.pickups.push({
        type: pickupType,
        x: CONFIG.width + 60,
        y: CONFIG.groundY - this.rng.int(40, 110),
        width: 38,
        height: 38,
        active: true
      });
    } else {
      // Wooden fence
      this.obstacles.push({
        type: 'fence',
        x: CONFIG.width + 60,
        y: CONFIG.groundY,
        width: 42,
        height: 62,
        active: true
      });
    }
  }

  update(inputs, isAutopilot = false) {
    if (this.paused || this.gameOver || this.gameWon) return;

    // Speed ramping
    this.speed = Math.min(CONFIG.maxSpeed, CONFIG.runSpeed + this.distance * CONFIG.speedIncRate);
    this.distance += this.speed * 0.05; // Metres progression

    if (this.distance >= CONFIG.winDistance) {
      this.gameWon = true;
      SoundFX.win();
      return;
    }

    // Input handling
    if (isAutopilot) {
      const nearestObs = this.obstacles.find(o => o.active && o.x > this.turkey.x - 20 && o.x < this.turkey.x + 250);
      if (nearestObs && !this.turkey.jumping) {
        if (nearestObs.type === 'knife' && nearestObs.y > CONFIG.groundY - 60) {
          this.slide(true);
        } else {
          this.jump();
        }
      } else {
        this.slide(false);
      }
    } else {
      if (inputs.isPressed('Space') || inputs.isPressed('ArrowUp') || inputs.isPressed('KeyW')) {
        this.jump();
      }
      if (inputs.isDown('ArrowDown') || inputs.isDown('KeyS')) {
        this.slide(true);
      } else {
        this.slide(false);
      }
      if (inputs.isPressed('KeyG')) {
        SoundFX.gobble();
        this.spawnFeathers(6);
      }
    }

    // Turkey physics
    if (this.turkey.jumping) {
      this.turkey.y += this.turkey.vy;
      this.turkey.vy += CONFIG.gravity;
      if (this.turkey.y >= CONFIG.groundY) {
        this.turkey.y = CONFIG.groundY;
        this.turkey.jumping = false;
        this.turkey.doubleJumping = false;
        this.turkey.vy = 0;
      }
    }

    // Slide timer
    if (this.turkey.sliding) {
      this.turkey.slideTimer--;
      if (this.turkey.slideTimer <= 0) {
        this.turkey.sliding = false;
      }
      this.turkey.height = 42;
      this.turkey.y = CONFIG.groundY + 15;
    } else {
      this.turkey.height = 80;
    }

    // Invincibility countdown
    if (this.turkey.invincibleTimer > 0) {
      this.turkey.invincibleTimer--;
    }

    // Farmer pursuit AI
    const targetFarmerX = CONFIG.width * 0.18 + (CONFIG.startLives - this.lives) * 30;
    if (this.farmer.x < targetFarmerX) {
      this.farmer.x += 0.35;
    } else if (this.farmer.x > targetFarmerX) {
      this.farmer.x -= 0.35;
    }

    // Check if farmer catches player
    const farmerDistance = this.turkey.x - this.farmer.x;
    if (farmerDistance < CONFIG.farmerCatchDistance) {
      this.lives = 0;
      this.gameOver = true;
      SoundFX.hit();
      return;
    }

    // Spawn new obstacles & pickups
    this.spawnEntities();

    // Update obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.x -= this.speed;

      if (obs.active && this.turkey.invincibleTimer <= 0) {
        const tBox = {
          x: this.turkey.x - this.turkey.width / 2,
          y: this.turkey.y - this.turkey.height,
          w: this.turkey.width,
          h: this.turkey.height
        };
        const oBox = {
          x: obs.x - obs.width / 2,
          y: obs.y - obs.height,
          w: obs.width,
          h: obs.height
        };

        if (
          tBox.x < oBox.x + oBox.w &&
          tBox.x + tBox.w > oBox.x &&
          tBox.y < oBox.y + oBox.h &&
          tBox.y + tBox.h > oBox.y
        ) {
          obs.active = false;
          this.lives--;
          this.turkey.invincibleTimer = 60;
          this.farmer.x -= 40;
          this.shakeTimer = 18;
          SoundFX.hit();
          this.spawnFeathers(20);
          this.addFloatingText('-1 LIFE!', this.turkey.x, this.turkey.y - 50, '#ef4444');

          if (this.lives <= 0) {
            this.gameOver = true;
          }
        }
      }

      if (obs.x < -120) {
        this.obstacles.splice(i, 1);
      }
    }

    // Update pickups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.x -= this.speed;

      if (pk.active) {
        const tBox = {
          x: this.turkey.x - this.turkey.width / 2,
          y: this.turkey.y - this.turkey.height,
          w: this.turkey.width,
          h: this.turkey.height
        };
        const pBox = {
          x: pk.x - pk.width / 2,
          y: pk.y - pk.height,
          w: pk.width,
          h: pk.height
        };

        if (
          tBox.x < pBox.x + pBox.w &&
          tBox.x + tBox.w > pBox.x &&
          tBox.y < pBox.y + pBox.h &&
          tBox.y + tBox.h > pBox.y
        ) {
          pk.active = false;
          if (pk.type === 'corn') {
            this.cornCount++;
            this.score += 100;
            SoundFX.corn();
            this.addFloatingText('+100 CORN', pk.x, pk.y, '#fbbf24');
          } else if (pk.type === 'pie') {
            if (this.lives < CONFIG.maxLives) {
              this.lives++;
              SoundFX.corn();
              this.addFloatingText('+1 LIFE!', pk.x, pk.y, '#10b981');
            } else {
              this.score += 250;
              SoundFX.corn();
              this.addFloatingText('+250 BONUS', pk.x, pk.y, '#3b82f6');
            }
          }
        }
      }

      if (pk.x < -120) {
        this.pickups.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25;
      p.life--;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy;
      ft.life--;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer--;
    }
  }
}
