import { DRAW_TILE } from './tiles.js';
import { Audio } from './audio.js';

export class Player {
  constructor(x, y, spriteIndex) {
    this.x = x; // pixel position (top-left of sprite)
    this.y = y;
    this.sprite = spriteIndex;
    this.w = DRAW_TILE;
    this.h = DRAW_TILE;
    // hitbox: 10x10 base pixels in lower part of 16x16 sprite => scaled 30x30
    // sprite is 48x48. lower part: offset y = 18px from top, x centered: (48-30)/2=9
    this.hb = { ox: 9, oy: 21, w: 30, h: 24 };
    this.speed = 150; // pixels per second
    this.dir = 'down';
    this.moving = false;
    this.animTimer = 0;
    this.stepTimer = 0;
    this.bob = 0;
  }

  getHitbox() {
    return { x: this.x + this.hb.ox, y: this.y + this.hb.oy, w: this.hb.w, h: this.hb.h };
  }

  getCenter() {
    const hb = this.getHitbox();
    return { x: hb.x + hb.w / 2, y: hb.y + hb.h / 2 };
  }

  setTilePos(col, row) {
    // place so hitbox is centered on tile
    this.x = col * DRAW_TILE + (DRAW_TILE - this.w) / 2;
    this.y = row * DRAW_TILE + (DRAW_TILE - this.h) / 2;
  }

  update(dt, input, map, blocked) {
    let dx = 0, dy = 0;
    if (input.isDown('ArrowLeft', 'a')) { dx -= 1; this.dir = 'left'; }
    if (input.isDown('ArrowRight', 'd')) { dx += 1; this.dir = 'right'; }
    if (input.isDown('ArrowUp', 'w')) { dy -= 1; this.dir = 'up'; }
    if (input.isDown('ArrowDown', 's')) { dy += 1; this.dir = 'down'; }

    this.moving = dx !== 0 || dy !== 0;
    if (this.moving && dx !== 0 && dy !== 0) {
      const inv = 1 / Math.sqrt(2);
      dx *= inv; dy *= inv;
    }

    const moveX = dx * this.speed * dt;
    const moveY = dy * this.speed * dt;

    // Move axis separately to avoid sticking
    if (moveX !== 0) {
      const next = { ...this.getHitbox(), x: this.getHitbox().x + moveX };
      if (map.canMove(next) && !this._hitsBlocked(next, blocked)) {
        this.x += moveX;
      }
    }
    if (moveY !== 0) {
      const next = { ...this.getHitbox(), y: this.getHitbox().y + moveY };
      if (map.canMove(next) && !this._hitsBlocked(next, blocked)) {
        this.y += moveY;
      }
    }

    // clamp to map
    const hb = this.getHitbox();
    const minX = -this.hb.ox;
    const minY = -this.hb.oy;
    const maxX = map.pixelWidth - this.hb.w - this.hb.ox;
    const maxY = map.pixelHeight - this.hb.h - this.hb.oy;
    this.x = Math.max(minX, Math.min(maxX, this.x));
    this.y = Math.max(minY, Math.min(maxY, this.y));

    // animation
    if (this.moving) {
      this.animTimer += dt;
      this.bob = Math.sin(this.animTimer * 10) * 1.5;
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        Audio.step();
        this.stepTimer = 0.32;
      }
    } else {
      this.bob = 0;
      this.animTimer = 0;
      this.stepTimer = 0;
    }
  }

  _hitsBlocked(rect, blockedRects) {
    if (!blockedRects) return false;
    for (const b of blockedRects) {
      if (rect.x < b.x + b.w && rect.x + rect.w > b.x && rect.y < b.y + b.h && rect.y + rect.h > b.y) {
        return true;
      }
    }
    return false;
  }

  draw(renderer) {
    const bob = this.moving ? Math.round(this.bob) : 0;
    // small shadow
    const hb = this.getHitbox();
    const sx = hb.x + hb.w / 2;
    const sy = hb.y + hb.h - 2;
    const ctx = renderer.ctx;
    const screen = renderer.worldToScreen(sx, sy);
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(screen.x, screen.y, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    renderer.drawTile(this.sprite, this.x, this.y + bob);
  }
}
