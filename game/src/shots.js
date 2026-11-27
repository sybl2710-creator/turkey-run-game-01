// GOBBLE DASH — Deterministic Shot Staging & Autopilot

import { CONFIG } from './config.js';

export function setupShotMode(world) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seedParam = params.get('seed');
  if (seedParam) {
    world.rng.seed = parseInt(seedParam, 10) >>> 0;
    world.reset();
  }

  let shotState = 'title';
  if (shot === 'start') {
    shotState = 'title';
  } else if (shot === 'play') {
    shotState = 'play';
    const seed = seedParam ? parseInt(seedParam, 10) : 1;
    if (seed === 7) {
      // 4-chase.jpg: denser moment (~580m), farmer very close, two ovens, knife mid-fall, pie pickup
      world.distance = 580;
      world.score = 2950;
      world.cornCount = 19;
      world.lives = 2;
      world.turkey.x = 360;
      world.farmer.x = 270;
      world.obstacles = [
        { type: 'oven', x: 520, y: CONFIG.groundY, width: 48, height: 42, active: true },
        { type: 'oven', x: 690, y: CONFIG.groundY, width: 48, height: 42, active: true },
        { type: 'knife', x: 440, y: 270, width: 38, height: 38, active: true }
      ];
      world.pickups = [
        { type: 'pie', x: 605, y: 250, width: 32, height: 32, active: true }
      ];
    } else {
      // 2-play.jpg: turkey mid-jump over oven, upright with wings spread
      world.distance = 250;
      world.score = 1250;
      world.cornCount = 8;
      world.lives = 3;
      world.turkey.x = 380;
      world.turkey.y = 300;
      world.turkey.jumping = true;
      world.turkey.sliding = false;
      world.turkey.vy = -3;
      world.farmer.x = 180;
      world.obstacles = [
        { type: 'oven', x: 460, y: CONFIG.groundY, width: 48, height: 44, active: true },
        { type: 'knife', x: 400, y: 250, width: 52, height: 48, active: true }
      ];
      world.pickups = [
        { type: 'corn', x: 530, y: 270, width: 38, height: 38, active: true },
        { type: 'corn', x: 570, y: 270, width: 38, height: 38, active: true }
      ];
    }
  } else if (shot === 'end') {
    shotState = 'escaped';
    world.distance = 1000;
    world.score = 5200;
    world.cornCount = 35;
    world.gameWon = true;
  }

  return shotState;
}
