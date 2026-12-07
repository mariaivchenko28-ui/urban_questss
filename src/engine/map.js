import { DRAW_TILE, isSolid, isCrosswalk, isRoad, T } from '../tiles.js';
import { clamp } from './utils.js';

export class GameMap {
  constructor(def) {
    this.id = def.id;
    this.name = def.name;
    this.width = def.width;
    this.height = def.height;
    this.pixelWidth = this.width * DRAW_TILE;
    this.pixelHeight = this.height * DRAW_TILE;
    this.base = def.base;       // 2D array [row][col] of tile index
    this.overlay = def.overlay; // 2D array [row][col] of tile index or 0
    this.solidExtra = new Set((def.solidExtra || []).map(([c,r]) => `${c},${r}`));
    this.solidRemove = new Set((def.solidRemove || []).map(([c,r]) => `${c},${r}`));
    this.zones = def.zones || []; // named rects {name,x,y,w,h} in tiles
    this.spawn = def.spawn; // {x,y} in tiles
  }

  inBounds(col, row) {
    return col >= 0 && row >= 0 && col < this.width && row < this.height;
  }

  getBase(col, row) {
    if (!this.inBounds(col, row)) return T.GRASS;
    return this.base[row][col] || T.GRASS;
  }

  getOverlay(col, row) {
    if (!this.inBounds(col, row)) return 0;
    return (this.overlay[row] && this.overlay[row][col]) || 0;
  }

  isSolidAt(col, row) {
    if (!this.inBounds(col, row)) return true;
    const key = `${col},${row}`;
    if (this.solidRemove.has(key)) return false;
    if (this.solidExtra.has(key)) return true;
    const o = this.getOverlay(col, row);
    if (o && isSolid(o)) return true;
    // some base tiles can be solid too (water)
    const b = this.getBase(col, row);
    if (isSolid(b)) return true;
    return false;
  }

  isCrosswalkAt(col, row) {
    const b = this.getBase(col, row);
    return isCrosswalk(b);
  }

  isRoadAt(col, row) {
    const b = this.getBase(col, row);
    return isRoad(b);
  }

  // AABB collision against tile grid. rect is in pixels {x,y,w,h}
  canMove(rect) {
    const left = Math.floor(rect.x / DRAW_TILE);
    const right = Math.floor((rect.x + rect.w - 1) / DRAW_TILE);
    const top = Math.floor(rect.y / DRAW_TILE);
    const bottom = Math.floor((rect.y + rect.h - 1) / DRAW_TILE);
    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        if (this.isSolidAt(col, row)) return false;
      }
    }
    return true;
  }

  rectHitsCrosswalk(rect) {
    const left = Math.floor(rect.x / DRAW_TILE);
    const right = Math.floor((rect.x + rect.w - 1) / DRAW_TILE);
    const top = Math.floor(rect.y / DRAW_TILE);
    const bottom = Math.floor((rect.y + rect.h - 1) / DRAW_TILE);
    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        if (this.isCrosswalkAt(col, row)) return true;
      }
    }
    return false;
  }

  rectHitsRoad(rect) {
    const left = Math.floor(rect.x / DRAW_TILE);
    const right = Math.floor((rect.x + rect.w - 1) / DRAW_TILE);
    const top = Math.floor(rect.y / DRAW_TILE);
    const bottom = Math.floor((rect.y + rect.h - 1) / DRAW_TILE);
    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        if (this.isRoadAt(col, row)) return true;
      }
    }
    return false;
  }

  clampCameraTarget(x, y, viewW, viewH) {
    return {
      x: clamp(x, viewW / 2, this.pixelWidth - viewW / 2),
      y: clamp(y, viewH / 2, this.pixelHeight - viewH / 2),
    };
  }
}
