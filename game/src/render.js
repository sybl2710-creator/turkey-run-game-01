// GOBBLE DASH — Canvas Rendering Engine with Rich Farmyard Visuals

import { CONFIG } from './config.js';

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  clear() {
    this.ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
  }

  drawBackground(world) {
    const ctx = this.ctx;
    const scrollDist = world.distance || 0;

    // 1. Dawn sky gradient (deep orange to gold)
    const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
    grad.addColorStop(0, '#7c2d12');
    grad.addColorStop(0.4, '#c2410c');
    grad.addColorStop(0.8, '#f97316');
    grad.addColorStop(1, '#fbbf24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    // 2. Big low Sun
    const sunX = 180 - (scrollDist * 0.05) % 300;
    const sunGrad = ctx.createRadialGradient(sunX, 120, 5, sunX, 120, 80);
    sunGrad.addColorStop(0, '#fef3c7');
    sunGrad.addColorStop(0.5, '#f59e0b');
    sunGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, 120, 80, 0, Math.PI * 2);
    ctx.fill();

    // 3. Drifting Clouds (parallax)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    const cloudOffset1 = (scrollDist * 0.1) % (CONFIG.width + 200);
    this.drawCloud(150 - cloudOffset1 + 100, 80, 70);
    this.drawCloud(600 - cloudOffset1 + 200, 110, 90);
    this.drawCloud(1000 - cloudOffset1 + 100, 70, 80);

    // 4. Distant Red Barn and Silo Silhouette
    const barnX = 300 - (scrollDist * 0.25) % (CONFIG.width + 400);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(barnX, CONFIG.groundY - 140, 140, 140);
    // Barn roof
    ctx.beginPath();
    ctx.moveTo(barnX - 15, CONFIG.groundY - 140);
    ctx.lineTo(barnX + 70, CONFIG.groundY - 205);
    ctx.lineTo(barnX + 155, CONFIG.groundY - 140);
    ctx.closePath();
    ctx.fillStyle = '#7f1d1d';
    ctx.fill();
    // Silo
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(barnX + 150, CONFIG.groundY - 160, 45, 160);
    ctx.beginPath();
    ctx.arc(barnX + 172, CONFIG.groundY - 160, 22.5, Math.PI, 0);
    ctx.fillStyle = '#6b7280';
    ctx.fill();

    // 5. Parallax Hills & Autumn Trees
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.groundY);
    const hillScroll = (scrollDist * 0.5) % CONFIG.width;
    for (let x = -hillScroll; x <= CONFIG.width + hillScroll; x += 180) {
      ctx.lineTo(x, CONFIG.groundY - 70);
      ctx.lineTo(x + 90, CONFIG.groundY - 25);
      ctx.lineTo(x + 180, CONFIG.groundY);
    }
    ctx.lineTo(CONFIG.width, CONFIG.groundY);
    ctx.lineTo(0, CONFIG.groundY);
    ctx.fill();

    // Autumn trees in background
    for (let x = 50 - (scrollDist * 0.6) % 300; x < CONFIG.width + 300; x += 300) {
      this.drawAutumnTree(x, CONFIG.groundY);
    }

    // 6. Wooden Fence Line
    ctx.fillStyle = '#78350f';
    const fenceScroll = (scrollDist * 0.9) % 100;
    for (let x = -fenceScroll; x < CONFIG.width + 100; x += 100) {
      ctx.fillRect(x, CONFIG.groundY - 35, 12, 35);
      ctx.fillRect(x - 10, CONFIG.groundY - 28, 120, 6);
      ctx.fillRect(x - 10, CONFIG.groundY - 15, 120, 6);
    }

    // 7. Rich Ground (Dirt Path)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, CONFIG.groundY, CONFIG.width, CONFIG.height - CONFIG.groundY);

    // Dirt path texture lines
    ctx.strokeStyle = '#572305';
    ctx.lineWidth = 2;
    const pathScroll = (scrollDist * 1.0) % 80;
    for (let x = -pathScroll; x < CONFIG.width + 80; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, CONFIG.groundY + 15);
      ctx.lineTo(x + 40, CONFIG.groundY + 30);
      ctx.stroke();
    }

    // 8. Lush Grass Edge & Tufts / Pumpkins
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, CONFIG.groundY, CONFIG.width, 12);
    ctx.fillStyle = '#16a34a';
    for (let x = - (scrollDist % 60); x < CONFIG.width + 60; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, CONFIG.groundY);
      ctx.lineTo(x + 8, CONFIG.groundY - 10);
      ctx.lineTo(x + 16, CONFIG.groundY);
      ctx.fill();
    }

    // Pumpkin patch decorations on ground
    for (let x = 200 - (scrollDist * 0.8) % 700; x < CONFIG.width + 200; x += 700) {
      this.drawPumpkin(x, CONFIG.groundY + 25);
    }
  }

  drawCloud(x, y, size) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, size * 0.4, 0, Math.PI * 2);
    ctx.arc(x + size * 0.35, y - size * 0.15, size * 0.35, 0, Math.PI * 2);
    ctx.arc(x + size * 0.7, y, size * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 247, 237, 0.35)';
    ctx.fill();
    ctx.restore();
  }

  drawAutumnTree(x, groundY) {
    const ctx = this.ctx;
    ctx.save();
    // Trunk
    ctx.fillStyle = '#572305';
    ctx.fillRect(x - 8, groundY - 70, 16, 70);
    // Foliage (orange/red clusters)
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(x, groundY - 80, 35, 0, Math.PI * 2);
    ctx.arc(x - 20, groundY - 65, 25, 0, Math.PI * 2);
    ctx.arc(x + 20, groundY - 65, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(x - 10, groundY - 90, 22, 0, Math.PI * 2);
    ctx.arc(x + 12, groundY - 85, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPumpkin(x, y) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.ellipse(x - 6, y, 10, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 6, y, 10, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stem
    ctx.fillStyle = '#15803d';
    ctx.fillRect(x - 2, y - 16, 4, 6);
    ctx.restore();
  }

  drawTurkey(turkey) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(turkey.x, turkey.y);

    if (turkey.invincibleTimer % 4 >= 2) {
      ctx.globalAlpha = 0.5;
    }

    if (turkey.sliding) {
      // Sliding turkey (sleek, low posture)
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(0, -20, 36, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      // Head tucked forward
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(28, -22, 14, 0, Math.PI * 2);
      ctx.fill();
      // Beak & Wattle
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(38, -24);
      ctx.lineTo(48, -20);
      ctx.lineTo(38, -16);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(36, -16, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Magnificent Fanned Tail Feathers (large, multi-colored)
      const colors = ['#f59e0b', '#d97706', '#b45309', '#dc2626', '#991b1b', '#f97316'];
      for (let i = 0; i < 6; i++) {
        const angle = -Math.PI * 0.75 + i * (Math.PI * 0.3);
        ctx.save();
        ctx.rotate(angle);
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.ellipse(-32, -35, 24, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Plump Body
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(0, -36, 32, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wing (flapping)
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.ellipse(-4, -38, 20, 14, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Neck & Head
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(20, -58, 16, 0, Math.PI * 2);
      ctx.fill();

      // Beak
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(32, -61);
      ctx.lineTo(46, -56);
      ctx.lineTo(32, -51);
      ctx.fill();

      // Bright Red Wattle
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(28, -48, 7, 0, Math.PI * 2);
      ctx.fill();

      // Eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(24, -64, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(25, -64, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Running Legs & Feet
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, -12);
      ctx.lineTo(-18, 0);
      ctx.moveTo(10, -12);
      ctx.lineTo(16, 0);
      ctx.stroke();

      // Feet toes
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(-14, 0);
      ctx.moveTo(12, 0);
      ctx.lineTo(20, 0);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawFarmer(farmer) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(farmer.x, farmer.y);

    // Farmer body (overalls & plaid shirt)
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(-22, -75, 44, 60);

    // Red plaid shirt sleeves/collar
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-24, -70, 10, 25);
    ctx.fillRect(14, -70, 10, 25);
    ctx.fillRect(-12, -80, 24, 12);

    // Head & Face
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, -92, 16, 0, Math.PI * 2);
    ctx.fill();

    // Angry determined eyebrows
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -100);
    ctx.lineTo(-2, -96);
    ctx.moveTo(2, -96);
    ctx.lineTo(8, -100);
    ctx.stroke();

    // Straw Hat
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-24, -110, 48, 8);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-16, -125, 32, 16);
    // Hat red ribbon
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-16, -113, 32, 4);

    // Long wooden handle reaching forward with large net
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(15, -55);
    ctx.lineTo(75, -60);
    ctx.stroke();

    // Net ring & mesh
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(88, -60, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(156, 163, 175, 0.25)';
    ctx.fill();

    // Mesh crosshatch
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(70, -75); ctx.lineTo(106, -45);
    ctx.moveTo(70, -45); ctx.lineTo(106, -75);
    ctx.stroke();

    ctx.restore();
  }

  drawObstacles(obstacles) {
    const ctx = this.ctx;
    obstacles.forEach(obs => {
      ctx.save();
      ctx.translate(obs.x, obs.y);

      if (obs.type === 'oven') {
        // Large Red-Hot Oven / Stove
        ctx.fillStyle = '#374151';
        ctx.fillRect(-obs.width / 2, -obs.height, obs.width, obs.height);
        // Stove top details / burners
        ctx.fillStyle = '#111827';
        ctx.fillRect(-obs.width / 2 + 6, -obs.height - 8, obs.width - 12, 8);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(-obs.width / 4, -obs.height - 4, 5, 0, Math.PI * 2);
        ctx.arc(obs.width / 4, -obs.height - 4, 5, 0, Math.PI * 2);
        ctx.fill();

        // Glowing fire door
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-obs.width / 2 + 8, -obs.height + 10, obs.width - 16, obs.height - 18);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-obs.width / 2 + 12, -obs.height + 15, obs.width - 24, obs.height - 28);

        // Smoke particles above oven
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(0, -obs.height - 20, 8, 0, Math.PI * 2);
        ctx.arc(6, -obs.height - 32, 11, 0, Math.PI * 2);
        ctx.fill();

      } else if (obs.type === 'knife') {
        // Real Carving Knife (large steel blade with glint, bolster, dark handle, angled)
        ctx.rotate(-0.45);
        // Handle (dark wood/grip)
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(-34, -12, 24, 14);
        ctx.fillStyle = '#374151';
        ctx.fillRect(-32, -10, 20, 10);
        // Silver bolster / guard
        ctx.fillStyle = '#9ca3af';
        ctx.fillRect(-12, -13, 6, 16);
        // Long steel carving blade
        ctx.fillStyle = '#f3f4f6';
        ctx.beginPath();
        ctx.moveTo(-6, -14);
        ctx.lineTo(48, -5);
        ctx.lineTo(-6, 6);
        ctx.closePath();
        ctx.fill();
        // Blade shading / bevel
        ctx.fillStyle = '#d1d5db';
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(42, -4);
        ctx.lineTo(-6, 6);
        ctx.closePath();
        ctx.fill();
        // Glint line
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-3, -7);
        ctx.lineTo(34, -5);
        ctx.lineTo(-3, -3);
        ctx.closePath();
        ctx.fill();

      } else {
        // Sturdy Wooden Fence
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-16, -obs.height, 8, obs.height);
        ctx.fillRect(8, -obs.height, 8, obs.height);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-20, -obs.height + 12, 40, 8);
        ctx.fillRect(-20, -obs.height + 32, 40, 8);
        // Post tops (pointed)
        ctx.beginPath();
        ctx.moveTo(-16, -obs.height);
        ctx.lineTo(-12, -obs.height - 10);
        ctx.lineTo(-8, -obs.height);
        ctx.moveTo(8, -obs.height);
        ctx.lineTo(12, -obs.height - 10);
        ctx.lineTo(16, -obs.height);
        ctx.fill();
      }

      ctx.restore();
    });
  }

  drawPickups(pickups) {
    const ctx = this.ctx;
    pickups.forEach(pk => {
      ctx.save();
      ctx.translate(pk.x, pk.y);

      if (pk.type === 'corn') {
        // Glowing Golden Corn Cob
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.ellipse(0, -18, 14, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        // Corn kernel grid highlight
        ctx.fillStyle = '#fbbf24';
        for (let dy = -26; dy <= -10; dy += 6) {
          ctx.fillRect(-6, dy, 12, 4);
        }
        // Green Husk leaves
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.moveTo(-14, -6);
        ctx.lineTo(0, -35);
        ctx.lineTo(14, -6);
        ctx.fill();
      } else {
        // Delicious Pumpkin Pie Slice
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(18, 0);
        ctx.lineTo(0, -28);
        ctx.closePath();
        ctx.fill();
        // Crust edge
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(0, -2, 6, 0, Math.PI);
        ctx.fill();
        // Whipped cream dollop
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -23, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });
  }

  drawParticles(particles) {
    const ctx = this.ctx;
    particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });
  }

  drawFloatingTexts(texts) {
    const ctx = this.ctx;
    texts.forEach(ft => {
      ctx.save();
      ctx.font = 'bold 18px sans-serif';
      ctx.fillStyle = ft.color;
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 6;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });
  }

  drawHUD(world) {
    const ctx = this.ctx;
    ctx.save();

    // HUD background bar
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, CONFIG.width, 50);

    // Distance & Meter
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`DIST: ${Math.floor(world.distance)}m`, 20, 32);

    // Score & Corn
    ctx.fillText(`SCORE: ${world.score}`, 180, 32);
    ctx.fillText(`CORN: ${world.cornCount}`, 300, 32);

    // Lives (Turkey heads)
    ctx.fillStyle = '#ef4444';
    let livesStr = '';
    for (let i = 0; i < world.lives; i++) {
      livesStr += '🦃 ';
    }
    ctx.font = '20px sans-serif';
    ctx.fillText(livesStr, 395, 33);

    // Danger / Farmer Distance Bar
    const farmerGap = world.turkey.x - world.farmer.x;
    const dangerRatio = Math.max(0, Math.min(1, 1 - farmerGap / 320));
    ctx.fillStyle = '#374151';
    ctx.fillRect(515, 17, 255, 18);
    ctx.fillStyle = dangerRatio > 0.7 ? '#dc2626' : '#f59e0b';
    ctx.fillRect(515, 17, 255 * dangerRatio, 18);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(515, 17, 255, 18);

    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('FARMER DANGER', 525, 30);

    ctx.restore();
  }

  drawTitleScreen() {
    const ctx = this.ctx;
    ctx.save();

    // 1. Draw Turkey on left and Farmer on right OUTSIDE the panel in margins
    ctx.save();
    ctx.translate(75, CONFIG.groundY);
    // Big proud turkey on left margin
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(0, -45, 42, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    const colors = ['#f59e0b', '#d97706', '#b45309', '#dc2626'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.ellipse(-42 - i * 5, -52 + i * 7, 22, 9, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(30, -72, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(44, -75); ctx.lineTo(58, -70); ctx.lineTo(44, -65); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(38, -58, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(CONFIG.width - 75, CONFIG.groundY);
    // Farmer on right margin
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(-26, -85, 52, 70);
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(0, -105, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-28, -125, 56, 9);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-18, -142, 36, 18);
    ctx.restore();

    // 2. Shrink title panel (less tall, leave bottom strip visible)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(130, 55, 540, 255, 14);
    } else {
      ctx.rect(130, 55, 540, 255);
    }
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.shadowColor = '#78350f';
    ctx.shadowBlur = 14;
    ctx.fillText('GOBBLE DASH', CONFIG.width / 2, 120);

    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#f97316';
    ctx.fillText("Turkey's Great Escape", CONFIG.width / 2, 155);

    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 4;
    ctx.fillText('Press SPACE, W, UP ARROW or CLICK to Run & Jump!', CONFIG.width / 2, 200);
    ctx.fillText('Avoid Hot Ovens & Carving Knives • Collect Golden Corn & Pies', CONFIG.width / 2, 230);
    ctx.fillText('Reach 1000m to burst through the Forest Gate & Escape!', CONFIG.width / 2, 260);

    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#10b981';
    ctx.fillText('PRESS ANY KEY OR CLICK TO START', CONFIG.width / 2, 295);

    ctx.restore();
  }

  drawCaughtScreen(world) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    ctx.textAlign = 'center';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillStyle = '#dc2626';
    ctx.shadowColor = '#7f1d1d';
    ctx.shadowBlur = 16;
    ctx.fillText('CAUGHT — THANKSGIVING DINNER', CONFIG.width / 2, 140);

    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#f3f4f6';
    ctx.shadowBlur = 4;
    ctx.fillText(`Distance Reached: ${Math.floor(world.distance)}m`, CONFIG.width / 2, 210);
    ctx.fillText(`Final Score: ${world.score}`, CONFIG.width / 2, 250);
    ctx.fillText(`Golden Corn Collected: ${world.cornCount}`, CONFIG.width / 2, 290);

    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('PRESS R OR CLICK TO RESTART', CONFIG.width / 2, 370);

    ctx.restore();
  }

  drawEscapedScreen(world) {
    const ctx = this.ctx;
    ctx.save();

    // 1. Draw bright sunlit clearing & green forest gate in background
    const skyGrad = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
    skyGrad.addColorStop(0, '#34d399');
    skyGrad.addColorStop(0.5, '#6ee7b7');
    skyGrad.addColorStop(1, '#a7f3d0');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    // Green hills & lush green trees
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.groundY);
    ctx.lineTo(CONFIG.width, CONFIG.groundY);
    ctx.lineTo(CONFIG.width, CONFIG.height);
    ctx.lineTo(0, CONFIG.height);
    ctx.fill();

    // Lush green background trees
    for (let x = 60; x < CONFIG.width; x += 180) {
      ctx.fillStyle = '#047857';
      ctx.beginPath();
      ctx.arc(x, CONFIG.groundY - 50, 45, 0, Math.PI * 2);
      ctx.arc(x - 25, CONFIG.groundY - 35, 30, 0, Math.PI * 2);
      ctx.arc(x + 25, CONFIG.groundY - 35, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(x - 10, CONFIG.groundY - 65, 25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grand Wooden Forest Gate Arch at center
    const gateX = CONFIG.width / 2;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(gateX - 110, CONFIG.groundY - 180, 20, 180);
    ctx.fillRect(gateX + 90, CONFIG.groundY - 180, 20, 180);
    // Arch crossbeam / top banner
    ctx.fillRect(gateX - 130, CONFIG.groundY - 195, 260, 25);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(gateX - 120, CONFIG.groundY - 190, 240, 15);

    // Gate sign "FREEDOM"
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.fillText('FOREST GATE — FREEDOM', gateX, CONFIG.groundY - 178);

    // Confetti leaves
    const confettiColors = ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6'];
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = confettiColors[i % confettiColors.length];
      const cx = (i * 123) % CONFIG.width;
      const cy = (i * 77) % (CONFIG.height - 50);
      ctx.fillRect(cx, cy, 8, 8);
    }

    // 2. Lighter scrim behind text card only
    ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(CONFIG.width / 2 - 360, 65, 720, 310, 16);
    } else {
      ctx.rect(CONFIG.width / 2 - 360, 65, 720, 310);
    }
    ctx.fill();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillStyle = '#10b981';
    ctx.shadowColor = '#065f46';
    ctx.shadowBlur = 14;
    ctx.fillText('ESCAPED — FREEDOM!', CONFIG.width / 2, 135);

    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#f3f4f6';
    ctx.shadowBlur = 4;
    ctx.fillText(`Distance: ${Math.floor(world.distance)}m (FOREST GATE REACHED)`, CONFIG.width / 2, 205);
    ctx.fillText(`Final Score: ${world.score}`, CONFIG.width / 2, 245);
    ctx.fillText(`Golden Corn: ${world.cornCount}`, CONFIG.width / 2, 285);

    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', CONFIG.width / 2, 345);

    ctx.restore();
  }
}
