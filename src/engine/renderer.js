import { TILE, DRAW_TILE, COLS, tileRect } from '../tiles.js';

export class Renderer {
  constructor(canvas, tilemap) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.tilemap = tilemap; // HTMLImageElement
    this.width = canvas.width;
    this.height = canvas.height;
    this.camera = { x: 0, y: 0 };
  }

  clear(color = '#4a8a4a') {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  setCamera(x, y, mapPixelW, mapPixelH) {
    // center camera on x,y
    const hw = this.width / 2;
    const hh = this.height / 2;
    this.camera.x = Math.round(clamp(x - hw, 0, Math.max(0, mapPixelW - this.width)));
    this.camera.y = Math.round(clamp(y - hh, 0, Math.max(0, mapPixelH - this.height)));
  }

  worldToScreen(wx, wy) {
    return { x: wx - this.camera.x, y: wy - this.camera.y };
  }

  drawTile(index, wx, wy, opts = {}) {
    if (index === null || index === undefined || index < 0) return;
    const { sx, sy } = tileRect(index);
    const dx = Math.round(wx - this.camera.x);
    const dy = Math.round(wy - this.camera.y);
    const dw = DRAW_TILE;
    const dh = DRAW_TILE;
    // cull
    if (dx + dw < 0 || dy + dh < 0 || dx > this.width || dy > this.height) return;
    this.ctx.save();
    if (opts.alpha !== undefined) this.ctx.globalAlpha = opts.alpha;
    this.ctx.drawImage(this.tilemap, sx, sy, TILE, TILE, dx, dy, dw, dh);
    this.ctx.restore();
  }

  drawTileAtGrid(index, col, row, layerOffsetY = 0) {
    this.drawTile(index, col * DRAW_TILE, row * DRAW_TILE + layerOffsetY);
  }

  drawRect(wx, wy, w, h, color, fill = true) {
    const x = Math.round(wx - this.camera.x);
    const y = Math.round(wy - this.camera.y);
    this.ctx.fillStyle = color;
    this.ctx.strokeStyle = color;
    if (fill) this.ctx.fillRect(x, y, w, h);
    else this.ctx.strokeRect(x, y, w, h);
  }

  drawText(text, wx, wy, opts = {}) {
    const {
      font = '10px "Trebuchet MS", sans-serif',
      color = '#fff',
      align = 'center',
      baseline = 'middle',
      stroke = null,
      strokeWidth = 3,
      maxWidth = undefined,
    } = opts;
    const x = Math.round(wx - this.camera.x);
    const y = Math.round(wy - this.camera.y);
    this.ctx.font = font;
    this.ctx.textAlign = align;
    this.ctx.textBaseline = baseline;
    if (stroke) {
      this.ctx.lineWidth = strokeWidth;
      this.ctx.strokeStyle = stroke;
      this.ctx.strokeText(text, x, y, maxWidth);
    }
    this.ctx.fillStyle = color;
    this.ctx.fillText(text, x, y, maxWidth);
  }

  drawBubble(wx, wy, text, opts = {}) {
    // small floating label centered at wx,wy
    const { bg = 'rgba(30,24,14,0.85)', color = '#fff6d6', font = 'bold 14px "Trebuchet MS", sans-serif', paddingX = 8, paddingY = 4 } = opts;
    this.ctx.font = font;
    const metrics = this.ctx.measureText(text);
    const tw = Math.ceil(metrics.width);
    const bw = tw + paddingX * 2;
    const bh = 20 + paddingY;
    const x = Math.round(wx - this.camera.x - bw / 2);
    const y = Math.round(wy - this.camera.y - bh / 2);
    // bg
    this.ctx.fillStyle = bg;
    roundRect(this.ctx, x, y, bw, bh, 6);
    this.ctx.fill();
    this.ctx.strokeStyle = '#d4a85a';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    // text
    this.ctx.fillStyle = color;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(text, x + bw / 2, y + bh / 2 + 1);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
