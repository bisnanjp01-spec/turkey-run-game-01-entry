// All canvas drawing: sky, scenery, turkey, farmer, obstacles, power-ups,
// HUD and every screen. Nothing here loads anything — every pixel is drawn
// from code, so the game works from static files with no network request.
import { CANVAS_W, CANVAS_H, GROUND_Y, LEGS } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// A small heart from two circles and a triangle — reads at any size.
function heart(ctx, cx, cy, s, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(cx - s * 0.45, cy - s * 0.1, s * 0.5, 0, Math.PI * 2);
  ctx.arc(cx + s * 0.45, cy - s * 0.1, s * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.92, cy);
  ctx.lineTo(cx + s * 0.92, cy);
  ctx.lineTo(cx, cy + s * 0.9);
  ctx.closePath();
  ctx.fill();
}

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  draw(game) {
    const ctx = this.ctx;
    const leg = LEGS[game.world.legIndex];
    this.drawSky(leg, game.world.scrollX, game.world.legIndex);
    this.drawScenery(leg, game.world.scrollX, game.world.legIndex);
    this.drawGround(leg, game.world.scrollX);
    this.drawPowerups(game);
    this.drawObstacles(game);
    if (game.state === 'playing' || game.state === 'paused') {
      this.drawTurkey(game);
      this.drawFarmer(game);
    }
    if (game.state === 'title') this.drawTitleTurkey();
    this.drawHud(game);
    if (game.world.bannerTime > 0 && game.state === 'playing') this.drawBanner(game.world.banner);
    if (game.toastTime > 0) this.drawToast(game.toast);
    if (game.state === 'title') this.drawTitle(game);
    if (game.state === 'paused') this.drawPaused();
    if (game.state === 'caught') this.drawCaught(game);
    if (game.state === 'escaped') this.drawEscaped(game);
    if (game.gap < 25 && game.state === 'playing') this.drawDangerVignette();
  }

  drawSky(leg, scrollX, legIndex) {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, leg.skyTop);
    g.addColorStop(0.55, leg.skyMid);
    g.addColorStop(1, leg.skyBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CANVAS_W, GROUND_Y + 4);
    // Sun by day, moon by night (leg 5).
    if (legIndex === 4) {
      ctx.fillStyle = '#f8f9fa';
      ellipse(ctx, 1080, 110, 42, 42);
      ctx.fillStyle = '#dee2e6';
      ellipse(ctx, 1066, 100, 10, 10);
      ellipse(ctx, 1092, 122, 7, 7);
      ctx.fillStyle = 'rgba(248,249,250,0.85)';
      for (let i = 0; i < 40; i++) {
        const sx = (i * 173 + scrollX * 0.02) % 1280;
        const sy = (i * 97) % 220 + 20;
        ctx.fillRect(sx, sy, 3, 3);
      }
    } else {
      ctx.fillStyle = legIndex === 3 ? '#ffb703' : '#ffd60a';
      ellipse(ctx, 1100, 96, 52, 52);
      ctx.fillStyle = 'rgba(255,214,10,0.35)';
      ellipse(ctx, 1100, 96, 70, 70);
    }
    // Clouds drift slowly.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 340 - scrollX * 0.15) % 1500 + 1500) % 1500 - 110;
      const cy = 60 + (i % 3) * 52;
      ellipse(ctx, cx, cy, 62, 20);
      ellipse(ctx, cx + 42, cy + 6, 44, 16);
      ellipse(ctx, cx - 44, cy + 8, 40, 14);
    }
  }

  drawScenery(leg, scrollX, legIndex) {
    const ctx = this.ctx;
    // Far hills.
    ctx.fillStyle = legIndex === 4 ? '#1b4332' : '#6a994e';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= CANVAS_W; x += 80) {
      const y = GROUND_Y - 90 - Math.sin((x + scrollX * 0.3) * 0.004) * 46;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(CANVAS_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // Near trees / corn / barn silhouettes, by leg.
    for (let i = 0; i < 10; i++) {
      const spacing = 190;
      const base = i * spacing - ((scrollX * 0.6) % spacing);
      const variant = Math.abs(Math.sin(i * 7.3 + legIndex * 3.1)) ;
      const x = base;
      if (legIndex === 1) {
        // Corn stalks.
        ctx.strokeStyle = '#588157';
        ctx.lineWidth = 7;
        for (let s = 0; s < 3; s++) {
          const sx = x + s * 26;
          ctx.beginPath(); ctx.moveTo(sx, GROUND_Y); ctx.lineTo(sx + 6, GROUND_Y - 150 - variant * 40); ctx.stroke();
          ctx.fillStyle = '#ffd60a';
          ellipse(ctx, sx + 8, GROUND_Y - 110 - variant * 30, 8, 20);
        }
      } else if (legIndex === 2) {
        // Barn in the distance every other slot.
        if (i % 3 === 0) {
          ctx.fillStyle = '#9c2b2e';
          ctx.fillRect(x, GROUND_Y - 150, 150, 150);
          ctx.fillStyle = '#6d1a1d';
          ctx.beginPath(); ctx.moveTo(x - 12, GROUND_Y - 150); ctx.lineTo(x + 75, GROUND_Y - 210); ctx.lineTo(x + 162, GROUND_Y - 150); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#f4f1de';
          ctx.fillRect(x + 58, GROUND_Y - 84, 34, 84);
        } else {
          ctx.fillStyle = '#386641';
          ellipse(ctx, x + 30, GROUND_Y - 120, 46, 70);
          ctx.fillStyle = '#6b4226';
          ctx.fillRect(x + 22, GROUND_Y - 70, 16, 70);
        }
      } else if (legIndex === 3) {
        // Kitchen garden: fence posts and pumpkin patch.
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(x, GROUND_Y - 60, 10, 60);
        ctx.fillRect(x + 60, GROUND_Y - 60, 10, 60);
        ctx.fillStyle = '#e36414';
        ellipse(ctx, x + 130, GROUND_Y - 18, 26, 18);
      } else if (legIndex === 4) {
        // Pines at night.
        ctx.fillStyle = '#081c15';
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 190); ctx.lineTo(x - 46, GROUND_Y - 60); ctx.lineTo(x + 46, GROUND_Y - 60); ctx.closePath(); ctx.fill();
        ctx.fillRect(x - 7, GROUND_Y - 62, 14, 62);
      } else {
        // Farmyard trees.
        ctx.fillStyle = '#386641';
        ellipse(ctx, x + 30, GROUND_Y - 130, 52, 76);
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(x + 22, GROUND_Y - 74, 16, 74);
      }
    }
  }

  drawGround(leg, scrollX) {
    const ctx = this.ctx;
    ctx.fillStyle = leg.ground;
    ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
    ctx.fillStyle = leg.grass;
    ctx.fillRect(0, GROUND_Y, CANVAS_W, 14);
    // Scrolling dirt dashes.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 14; i++) {
      const x = ((i * 130 - scrollX) % 1400 + 1400) % 1400 - 60;
      ctx.fillRect(x, GROUND_Y + 44, 52, 8);
      ctx.fillRect(x + 30, GROUND_Y + 84, 34, 7);
    }
  }

  drawPowerups(game) {
    const ctx = this.ctx;
    for (const p of game.powerups.items) {
      const bobY = Math.sin(p.bob) * 7;
      const x = p.x, y = p.y + bobY;
      ctx.save();
      ctx.shadowColor = 'rgba(255,215,0,0.8)';
      ctx.shadowBlur = 14;
      if (p.kind === 'corn') {
        ctx.fillStyle = '#ffd60a';
        ellipse(ctx, x + 26, y + 26, 14, 26);
        ctx.strokeStyle = '#e6a700';
        ctx.lineWidth = 2;
        for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + 26 + k * 7, y + 6); ctx.lineTo(x + 26 + k * 7, y + 46); ctx.stroke(); }
        ctx.fillStyle = '#588157';
        ctx.beginPath(); ctx.moveTo(x + 26, y + 48); ctx.lineTo(x + 12, y + 62); ctx.lineTo(x + 40, y + 62); ctx.closePath(); ctx.fill();
      } else if (p.kind === 'feather') {
        ctx.fillStyle = '#caf0f8';
        ctx.beginPath(); ctx.ellipse(x + 26, y + 26, 12, 26, 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#0077b6'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 26, y + 2); ctx.lineTo(x + 26, y + 50); ctx.stroke();
      } else if (p.kind === 'sauce') {
        ctx.fillStyle = '#ff4d00';
        rr(ctx, x + 6, y + 4, 40, 44, 8); ctx.fill();
        // A little chilli: red body, green stem.
        ctx.fillStyle = '#e63946';
        ctx.beginPath(); ctx.ellipse(x + 26, y + 28, 10, 15, 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#588157';
        ctx.fillRect(x + 30, y + 8, 5, 10);
        ctx.fillStyle = '#ffd60a';
        ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('HOT', x + 26, y + 46);
      } else if (p.kind === 'decoy') {
        this.drawTurkeyFigure(x - 6, y + 6, 0.8, 0, false);
        ctx.fillStyle = '#e0aaff';
        ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('DECOY', x + 26, y - 8);
      } else if (p.kind === 'haystack') {
        ctx.fillStyle = '#dda15e';
        ctx.beginPath(); ctx.moveTo(x, y + 52); ctx.quadraticCurveTo(x + 26, y - 22, x + 52, y + 52); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#bc6c25'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 10, y + 40); ctx.quadraticCurveTo(x + 26, y + 8, x + 42, y + 40); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('HIDE (H)', x + 26, y - 8);
      }
      ctx.restore();
    }
  }

  drawObstacles(game) {
    const ctx = this.ctx;
    for (const o of game.obstacles.items) {
      const x = o.x, top = GROUND_Y - o.h;
      ctx.save();
      if (o.kind === 'fence') {
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(x + 4, top, 10, o.h);
        ctx.fillRect(x + o.w - 14, top, 10, o.h);
        ctx.fillStyle = '#a47148';
        ctx.fillRect(x, top + 12, o.w, 10);
        ctx.fillRect(x, top + 40, o.w, 10);
      } else if (o.kind === 'haybale') {
        ctx.fillStyle = '#e9c46a';
        ellipse(ctx, x + o.w / 2, top + o.h / 2, o.w / 2, o.h / 2);
        ctx.strokeStyle = '#b0893c'; ctx.lineWidth = 3;
        ellipse(ctx, x + o.w / 2, top + o.h / 2, o.w / 2 - 12, o.h / 2 - 12);
        ctx.beginPath(); ctx.moveTo(x + 8, top + 20); ctx.lineTo(x + o.w - 8, top + 20); ctx.stroke();
      } else if (o.kind === 'pumpkin') {
        ctx.fillStyle = '#e36414';
        ellipse(ctx, x + o.w / 2, top + o.h / 2 + 6, o.w / 2, o.h / 2);
        ctx.strokeStyle = '#9c4a0c'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(x + o.w / 2, top + o.h / 2 + 6, o.w / 4, o.h / 2, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#588157';
        ctx.fillRect(x + o.w / 2 - 4, top - 8, 8, 14);
      } else if (o.kind === 'oven') {
        ctx.fillStyle = '#2b2d42';
        rr(ctx, x, top, o.w, o.h, 8); ctx.fill();
        ctx.fillStyle = '#ff6d00';
        const flick = 0.7 + Math.sin(o.phase * 3 + performance.now() / 160) * 0.3;
        ctx.globalAlpha = flick;
        rr(ctx, x + 16, top + 40, o.w - 32, 44, 6); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffd60a';
        ellipse(ctx, x + o.w / 2, top + 62, 16, 10);
        ctx.fillStyle = '#8d99ae';
        ctx.fillRect(x + o.w / 2 - 20, top - 22, 40, 24);
        ctx.fillStyle = '#ffb703';
        ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('HOT!', x + o.w / 2, top - 28);
      } else if (o.kind === 'puddle') {
        ctx.fillStyle = '#6f4e37';
        ellipse(ctx, x + o.w / 2, GROUND_Y - 8, o.w / 2, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ellipse(ctx, x + o.w / 2 - 18, GROUND_Y - 11, 22, 5);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('GRAVY!', x + o.w / 2, GROUND_Y - 22);
      } else if (o.kind === 'rake') {
        ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(x + 6, GROUND_Y); ctx.lineTo(x + o.w - 6, GROUND_Y - 22); ctx.stroke();
        ctx.strokeStyle = '#adb5bd'; ctx.lineWidth = 4;
        for (let t = 0; t < 4; t++) {
          ctx.beginPath(); ctx.moveTo(x + o.w - 34 + t * 10, GROUND_Y - 16); ctx.lineTo(x + o.w - 30 + t * 10, GROUND_Y - 30); ctx.stroke();
        }
      } else if (o.kind === 'trap') {
        ctx.fillStyle = '#6c757d';
        ctx.fillRect(x + 4, GROUND_Y - 12, o.w - 8, 10);
        ctx.strokeStyle = '#495057'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x + 8, GROUND_Y - 12); ctx.lineTo(x + 20, GROUND_Y - 26); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + o.w - 8, GROUND_Y - 12); ctx.lineTo(x + o.w - 20, GROUND_Y - 26); ctx.stroke();
        ctx.fillStyle = '#ff4d00';
        ellipse(ctx, x + o.w / 2, GROUND_Y - 16, 7, 7);
      } else if (o.kind === 'knife') {
        const swing = Math.sin(o.phase) * 0.5;
        ctx.save();
        ctx.translate(x + o.w / 2, GROUND_Y - 150);
        ctx.rotate(swing);
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(-7, 0, 14, 52);
        ctx.fillStyle = '#dee2e6';
        ctx.beginPath(); ctx.moveTo(-13, 52); ctx.lineTo(13, 52); ctx.lineTo(0, 150); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#adb5bd'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 52); ctx.lineTo(0, 140); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(x + o.w / 2 - 4, GROUND_Y - 158, 8, 12);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('KNIFE!', x + o.w / 2, GROUND_Y - 164);
      } else if (o.kind === 'dog') {
        const hop = Math.abs(Math.sin(o.phase)) * 46;
        const dy = GROUND_Y - hop;
        ctx.fillStyle = '#9c6644';
        ellipse(ctx, x + o.w / 2, dy - 34, 42, 26);
        ellipse(ctx, x + o.w - 12, dy - 52, 20, 18);
        ctx.beginPath(); ctx.moveTo(x + o.w - 26, dy - 66); ctx.lineTo(x + o.w - 18, dy - 44); ctx.lineTo(x + o.w - 8, dy - 64); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#7f4f24';
        ellipse(ctx, x + 6, dy - 40, 14, 10);
        ctx.fillStyle = '#000';
        ellipse(ctx, x + o.w - 4, dy - 54, 3, 3);
        ctx.strokeStyle = '#9c6644'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(x + 10, dy - 18); ctx.lineTo(x + 26, dy - 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + o.w - 22, dy - 18); ctx.lineTo(x + o.w - 8, dy - 8); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // The turkey, drawn at (x, baselineY) with a scale and a run-cycle phase.
  // Standing, jumping, sliding and hiding are all the same bird, posed.
  drawTurkeyFigure(x, baselineY, scale, runPhase, sliding) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, baselineY);
    ctx.scale(scale, scale);
    if (sliding) {
      // Low slide: body horizontal, legs tucked.
      ctx.fillStyle = '#7b4b26';
      ellipse(ctx, 30, -22, 42, 18);
      ctx.fillStyle = '#a47148';
      ellipse(ctx, 66, -26, 14, 12);
      ctx.fillStyle = '#f4a261';
      ctx.beginPath(); ctx.moveTo(78, -30); ctx.lineTo(96, -24); ctx.lineTo(78, -20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e63946';
      ellipse(ctx, 70, -14, 5, 9);
      ctx.fillStyle = '#000';
      ellipse(ctx, 68, -30, 3, 3);
      // Tail feathers trail behind.
      ctx.fillStyle = '#b0893c';
      for (let f = 0; f < 3; f++) {
        ctx.beginPath(); ctx.ellipse(-6 - f * 8, -26 - f * 4, 16, 7, -0.4, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      const bob = Math.sin(runPhase) * 3;
      // Tail fan.
      for (let f = -2; f <= 2; f++) {
        ctx.fillStyle = f % 2 === 0 ? '#b0893c' : '#7b4b26';
        ctx.save();
        ctx.translate(-16, -46 + bob);
        ctx.rotate(f * 0.42);
        ctx.beginPath(); ctx.ellipse(0, -34, 13, 36, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e07a5f';
        ctx.beginPath(); ctx.ellipse(0, -58, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // Body.
      ctx.fillStyle = '#7b4b26';
      ellipse(ctx, 8, -44 + bob, 34, 40);
      // Wing.
      ctx.fillStyle = '#5e3a1c';
      ctx.beginPath(); ctx.ellipse(2, -42 + bob, 20, 26, 0.5, 0, Math.PI * 2); ctx.fill();
      // Legs, scissoring with the run cycle.
      ctx.strokeStyle = '#f4a261'; ctx.lineWidth = 5;
      const swing = Math.sin(runPhase) * 12;
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-6 + swing, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -10); ctx.lineTo(20 - swing, 0); ctx.stroke();
      // Neck + head.
      ctx.strokeStyle = '#7b4b26'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(30, -70 + bob); ctx.lineTo(40, -88 + bob); ctx.stroke();
      ctx.fillStyle = '#a47148';
      ellipse(ctx, 42, -94 + bob, 15, 14);
      // Beak + wattle + eye.
      ctx.fillStyle = '#f4a261';
      ctx.beginPath(); ctx.moveTo(54, -98 + bob); ctx.lineTo(70, -92 + bob); ctx.lineTo(54, -88 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e63946';
      ellipse(ctx, 48, -82 + bob, 5, 10);
      ctx.fillStyle = '#000';
      ellipse(ctx, 46, -98 + bob, 3, 3);
      // Red head crest.
      ctx.fillStyle = '#e63946';
      ellipse(ctx, 40, -108 + bob, 6, 5);
    }
    ctx.restore();
  }

  drawTurkey(game) {
    const t = game.turkey;
    const ctx = this.ctx;
    if (t.hiding) {
      // Hidden: only a haystack and two suspicious eyes.
      ctx.fillStyle = '#dda15e';
      ctx.beginPath(); ctx.moveTo(t.x - 10, GROUND_Y); ctx.quadraticCurveTo(t.x + 32, GROUND_Y - 120, t.x + 74, GROUND_Y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#bc6c25'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(t.x + 8, GROUND_Y - 20); ctx.quadraticCurveTo(t.x + 32, GROUND_Y - 70, t.x + 56, GROUND_Y - 20); ctx.stroke();
      ctx.fillStyle = '#000';
      ellipse(ctx, t.x + 24, GROUND_Y - 52, 4, 4);
      ellipse(ctx, t.x + 40, GROUND_Y - 52, 4, 4);
      return;
    }
    if (t.sauceTime > 0) {
      ctx.save();
      ctx.globalAlpha = 0.35 + Math.sin(performance.now() / 60) * 0.15;
      ctx.fillStyle = '#ff4d00';
      ellipse(ctx, t.x + 30, t.y - 48, 52, 58);
      ctx.restore();
    }
    if (t.shield) {
      ctx.save();
      ctx.strokeStyle = 'rgba(202,240,248,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(t.x + 30, t.y - 48, 62, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    this.drawTurkeyFigure(t.x, t.y, 1, t.runPhase, t.sliding);
    if (t.dashing) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = '#ffd60a';
      for (let i = 1; i <= 3; i++) ellipse(ctx, t.x - i * 34, t.y - 48, 26, 30);
      ctx.restore();
    }
  }

  drawFarmer(game) {
    const ctx = this.ctx;
    const f = game.farmer;
    const offset = f.screenOffset(game.gap);
    const x = game.turkey.x - offset;
    if (x < -160) return; // too far behind to see
    const y = GROUND_Y;
    const runPhase = game.runClock * 11;
    const swing = Math.sin(runPhase) * 14;
    ctx.save();
    // Straw hat.
    ctx.fillStyle = '#e9c46a';
    ellipse(ctx, x, y - 168, 46, 10);
    ctx.fillStyle = '#dda15e';
    ctx.fillRect(x - 26, y - 196, 52, 28);
    // Head, angry.
    ctx.fillStyle = '#f2c094';
    ellipse(ctx, x, y - 152, 20, 20);
    ctx.fillStyle = '#fff';
    ellipse(ctx, x - 7, y - 156, 5, 4);
    ellipse(ctx, x + 7, y - 156, 5, 4);
    ctx.fillStyle = '#000';
    ellipse(ctx, x - 7, y - 155, 2, 2);
    ellipse(ctx, x + 7, y - 155, 2, 2);
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 12, y - 166); ctx.lineTo(x - 3, y - 163); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 12, y - 166); ctx.lineTo(x + 3, y - 163); ctx.stroke();
    ctx.fillStyle = '#7f4f24';
    ctx.fillRect(x - 20, y - 172, 40, 8);
    // Plaid shirt + overalls.
    ctx.fillStyle = '#b23a48';
    rr(ctx, x - 26, y - 134, 52, 62, 8); ctx.fill();
    ctx.strokeStyle = '#7f1d2d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 26, y - 112); ctx.lineTo(x + 26, y - 112); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 134); ctx.lineTo(x, y - 72); ctx.stroke();
    ctx.fillStyle = '#4361ee';
    ctx.fillRect(x - 24, y - 76, 48, 40);
    ctx.fillRect(x - 24, y - 76, 10, 44);
    ctx.fillRect(x + 14, y - 76, 10, 44);
    // Legs running.
    ctx.strokeStyle = '#2b2d42'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(x - 10, y - 36); ctx.lineTo(x - 16 + swing, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 10, y - 36); ctx.lineTo(x + 16 - swing, y); ctx.stroke();
    // Boots.
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(x - 24 + swing, y - 10, 20, 10);
    ctx.fillRect(x + 8 - swing, y - 10, 20, 10);
    // Pitchfork, raised when sprinting.
    const armAngle = f.state === 'SPRINT' || f.state === 'HUNT' ? -0.9 : -0.3;
    ctx.save();
    ctx.translate(x + 26, y - 118);
    ctx.rotate(armAngle);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -84); ctx.stroke();
    ctx.strokeStyle = '#adb5bd'; ctx.lineWidth = 4;
    for (let pr = -1; pr <= 1; pr++) {
      ctx.beginPath(); ctx.moveTo(pr * 10, -84); ctx.lineTo(pr * 10, -104); ctx.stroke();
    }
    ctx.restore();
    // State tag + taunt.
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    const tag = f.state === 'GIVEUP' ? 'GIVING UP!' : f.state === 'SEARCH' ? 'SEARCHING…' : f.state === 'SPRINT' ? 'SPRINTING!' : f.state === 'HUNT' ? 'HUNTING!' : 'CHASING';
    ctx.fillStyle = f.state === 'GIVEUP' ? '#588157' : '#e63946';
    rr(ctx, x - 44, y - 232, 88, 22, 6); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(tag, x, y - 217);
    if (f.tauntTime > 0 && f.taunt) {
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      rr(ctx, x - 110, y - 268, 220, 28, 8); ctx.fill();
      ctx.fillStyle = '#222';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(f.taunt, x, y - 249);
    }
    ctx.restore();
  }

  drawHud(game) {
    const ctx = this.ctx;
    if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') return;
    // Top bar.
    ctx.fillStyle = 'rgba(20,12,6,0.72)';
    rr(ctx, 16, 14, 1248, 64, 12); ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('SCORE ' + Math.floor(game.score).toLocaleString('en-US'), 34, 46);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('BEST ' + Math.max(game.highScore, Math.floor(game.score)).toLocaleString('en-US'), 34, 68);
    // Distance + progress.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(Math.floor(game.world.distanceM) + ' m / 3000 m  ·  ' + game.world.leg.name, 640, 42);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, 440, 52, 400, 12, 6); ctx.fill();
    ctx.fillStyle = '#80ed99';
    rr(ctx, 440, 52, 400 * game.world.progress, 12, 6); ctx.fill();
    for (let l = 1; l < 5; l++) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(440 + 400 * (l / 5) - 1, 50, 2, 16);
    }
    // Hearts, drawn as shapes so they render in any browser.
    for (let h = 0; h < 3; h++) {
      heart(ctx, 1172 + h * 32, 44, 13, h < game.hearts ? '#e63946' : 'rgba(255,255,255,0.25)');
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(game.turkey.shield ? 'SHIELD UP' : game.hideCharges > 0 ? 'HIDE READY (H)' : '', 1246, 70);
    // Combo.
    if (game.combo >= 3) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd60a';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('COMBO x' + game.combo, 640, 116);
    }
    // Farmer gap bar (bottom left): labels, bar, status line — each on its own row.
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(20,12,6,0.72)';
    rr(ctx, 16, 640, 420, 60, 12); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('GIBLET', 30, 660);
    ctx.fillText('FARMER BRAM', 330, 660);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, 30, 668, 300, 12, 6); ctx.fill();
    ctx.fillStyle = game.gap < 25 ? '#e63946' : game.gap < 50 ? '#ffb703' : '#80ed99';
    rr(ctx, 30, 668, 300 * (game.gap / 100), 12, 6); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(game.farmer.state === 'SEARCH' ? 'He lost you!' : game.gap < 25 ? 'RUN! HE IS RIGHT BEHIND YOU!' : 'Gap ' + Math.round(game.gap), 30, 694);
    // Stamina bar (bottom right).
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(20,12,6,0.72)';
    rr(ctx, 1000, 640, 264, 56, 12); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('DASH (Shift)', 1246, 664);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, 1016, 672, 232, 12, 6); ctx.fill();
    ctx.fillStyle = '#4cc9f0';
    rr(ctx, 1016, 672, 232 * (game.turkey.stamina / 100), 12, 6); ctx.fill();
    // Mute hint.
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.sound.muted ? 'MUTED (M)' : 'M — mute · P — pause', 640, 706);
  }

  drawBanner(text) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(20,12,6,0.78)';
    rr(ctx, 240, 150, 800, 76, 14); ctx.fill();
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text.split(' — ')[0], 640, 184);
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.fillText(text.split(' — ')[1] || '', 640, 212);
    ctx.restore();
  }

  drawToast(text) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(20,12,6,0.8)';
    rr(ctx, 440, 240, 400, 44, 10); ctx.fill();
    ctx.fillStyle = '#80ed99';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 640, 270);
    ctx.restore();
  }

  drawTitleTurkey() {
    // A big hero turkey on the title screen.
    this.drawTurkeyFigure(1010, 560, 2.1, 0.6, false);
  }

  drawTitle(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(29,19,11,0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText('PARDON RUN', 640, 150);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText("Giblet's Great Escape", 640, 198);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#ffe8a3';
    ctx.fillText('Thanksgiving dinner is at 6pm. Do not be it.', 640, 236);
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.fillText('Farmer Bram is coming for you. Run 3000 m — farmyard, cornfield,', 640, 300);
    ctx.fillText('barn, kitchen garden, wild woods — and earn your pardon.', 640, 328);
    // Controls card.
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    rr(ctx, 330, 360, 620, 150, 14); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('HOW TO RUN', 640, 390);
    ctx.font = '19px sans-serif';
    ctx.fillText('SPACE / CLICK — jump (twice for a double jump)', 640, 420);
    ctx.fillText('↓ / S or low click — slide under ·  SHIFT / double-click — dash through', 640, 446);
    ctx.fillText('H — hide in a haystack when you have one ·  P — pause ·  M — mute', 640, 472);
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(game.highScore > 0 ? 'BEST SCORE: ' + game.highScore.toLocaleString('en-US') : 'NO ESCAPE YET — BE THE FIRST', 640, 556);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    const blink = Math.sin(performance.now() / 300) > -0.2;
    if (blink) ctx.fillText('PRESS SPACE OR CLICK TO RUN', 640, 610);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText('5 legs · 9 dangers · 5 power-ups · a farmer who hunts, searches and sprints', 640, 650);
  }

  drawPaused() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(20,12,6,0.7)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText('PAUSED', 640, 330);
    ctx.font = '22px sans-serif';
    ctx.fillText('Giblet catches his breath. Press P to keep running.', 640, 380);
  }

  drawEndShell(title, titleColor, lines, game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(20,12,6,0.78)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = titleColor;
    ctx.font = 'bold 76px sans-serif';
    ctx.fillText(title, 640, 170);
    ctx.fillStyle = '#fff';
    ctx.font = '24px sans-serif';
    let y = 226;
    for (const line of lines) { ctx.fillText(line, 640, y); y += 36; }
    // Stats card.
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    rr(ctx, 390, y + 16, 500, 168, 14); ctx.fill();
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('SCORE  ' + game.score.toLocaleString('en-US'), 640, y + 56);
    ctx.fillStyle = '#fff';
    ctx.font = '21px sans-serif';
    ctx.fillText('Distance  ' + Math.floor(game.world.distanceM) + ' m of 3000 m', 640, y + 90);
    ctx.fillText('Golden corn  ' + game.corn + '   ·   Near misses  ' + game.nearMisses + '   ·   Legs cleared  ' + game.legsCleared, 640, y + 122);
    ctx.fillText('Best score  ' + Math.max(game.highScore, game.score).toLocaleString('en-US'), 640, y + 154);
    const blink = Math.sin(performance.now() / 300) > -0.2;
    if (blink) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, y + 216);
    }
  }

  drawCaught(game) {
    this.drawEndShell('CAUGHT!', '#e63946', [
      'Farmer Bram got you at ' + Math.floor(game.world.distanceM) + ' m.',
      game.hearts <= 0 ? 'Three strikes — the oven was already warm.' : 'He closed the gap. Dinner is served...',
      'The other turkeys will remember your bravery. Probably.',
    ], game);
  }

  drawEscaped(game) {
    this.drawEndShell('PARDONED!', '#80ed99', [
      'Giblet outran Farmer Bram all 3000 m to the wild woods!',
      'OFFICIAL PARDON: this turkey shall NOT be Thanksgiving dinner.',
      'Signed, the President of the Farmyard (a very relieved turkey).',
    ], game);
  }

  drawDangerVignette() {
    const ctx = this.ctx;
    const pulse = 0.16 + Math.sin(performance.now() / 130) * 0.08;
    const g = ctx.createRadialGradient(640, 360, 260, 640, 360, 720);
    g.addColorStop(0, 'rgba(230,57,70,0)');
    g.addColorStop(1, 'rgba(230,57,70,' + pulse + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
}
