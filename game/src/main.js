// GOBBLE DASH — Main Entry Point & Game Loop

import { CONFIG } from './config.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { InputHandler } from './input.js';
import { SoundFX } from './audio.js';
import { setupShotMode } from './shots.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    window.__shotError = 'Canvas not found';
    return;
  }
  const ctx = canvas.getContext('2d');
  const input = new InputHandler();
  const world = new World(1);
  const renderer = new Renderer(ctx);

  let gameState = setupShotMode(world); // 'title', 'play', 'caught', 'escaped'
  const isShotMode = new URLSearchParams(window.location.search).has('shot');

  let paintCount = 0;

  function update() {
    if (gameState === 'play') {
      const isAutopilot = isShotMode;
      world.update(input, isAutopilot);

      if (world.gameOver) {
        gameState = 'caught';
      } else if (world.gameWon) {
        gameState = 'escaped';
      }
    } else {
      if (input.isAnyPressed()) {
        if (gameState === 'title') {
          gameState = 'play';
          world.reset();
        } else if (gameState === 'caught' || gameState === 'escaped') {
          gameState = 'play';
          world.reset();
        }
      }
      if (input.isPressed('KeyR')) {
        gameState = 'play';
        world.reset();
      }
    }

    if (input.isPressed('KeyM')) {
      SoundFX.toggleMute();
    }
  }

  function render() {
    renderer.clear();

    if (world.shakeTimer > 0) {
      ctx.save();
      const dx = (Math.random() - 0.5) * 6;
      const dy = (Math.random() - 0.5) * 6;
      ctx.translate(dx, dy);
    }

    renderer.drawBackground(world);
    renderer.drawObstacles(world.obstacles);
    renderer.drawPickups(world.pickups);
    renderer.drawTurkey(world.turkey);
    renderer.drawFarmer(world.farmer);
    renderer.drawParticles(world.particles);
    renderer.drawFloatingTexts(world.floatingTexts);
    renderer.drawHUD(world);

    if (gameState === 'title') {
      renderer.drawTitleScreen();
    } else if (gameState === 'caught') {
      renderer.drawCaughtScreen(world);
    } else if (gameState === 'escaped') {
      renderer.drawEscapedScreen(world);
    }

    if (world.shakeTimer > 0) {
      ctx.restore();
    }

    paintCount++;
    if (isShotMode && paintCount >= 2 && !window.__shotReady) {
      window.__shotReady = true;
    }
  }

  // 60 FPS fixed loop
  const interval = 1000 / CONFIG.targetFps;
  let lastTime = performance.now();
  let accumulator = 0;

  function loop(currentTime) {
    try {
      const delta = currentTime - lastTime;
      lastTime = currentTime;
      accumulator += delta;

      while (accumulator >= interval) {
        update();
        accumulator -= interval;
      }

      render();
      requestAnimationFrame(loop);
    } catch (err) {
      window.__shotError = err.message;
    }
  }

  requestAnimationFrame(loop);
});
