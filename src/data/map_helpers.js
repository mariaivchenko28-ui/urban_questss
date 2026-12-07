export function makeGrid(w, h, fill = 0) {
  return Array.from({ length: h }, () => Array.from({ length: w }, () => fill));
}

export function fillRect(grid, x, y, w, h, val) {
  for (let row = y; row < y + h; row++) {
    for (let col = x; col < x + w; col++) {
      if (row >= 0 && row < grid.length && col >= 0 && col < grid[0].length) grid[row][col] = val;
    }
  }
}

export function setTile(grid, x, y, val) {
  if (y >= 0 && y < grid.length && x >= 0 && x < grid[0].length) grid[y][x] = val;
}

export function placeBigHouse(overlay, x, y, w, h, opts = {}) {
  const { style = 'gray', doorX = 1, doorY = null } = opts;
  const roofL = style === 'brown' ? 382 : 270;
  const roofM = style === 'brown' ? 383 : 297;
  const roofR = style === 'brown' ? 384 : 271;
  const wall = 298;
  const windowT = 387;
  const door = 363;
  const dy = doorY !== null ? doorY : y + h - 1;
  for (let row = y; row < y + h; row++) {
    for (let col = x; col < x + w; col++) {
      const isTop = row === y;
      const isBottom = row === y + h - 1;
      const isLeft = col === x;
      const isRight = col === x + w - 1;
      if (isTop) {
        setTile(overlay, col, row, isLeft ? roofL : isRight ? roofR : roofM);
      } else if (isBottom) {
        if (col === x + doorX) setTile(overlay, col, row, door);
        else setTile(overlay, col, row, wall);
      } else {
        if (isLeft || isRight) setTile(overlay, col, row, wall);
        else if ((col + row) % 2 === 0) setTile(overlay, col, row, windowT);
        else setTile(overlay, col, row, 297);
      }
    }
  }
}

export function placeTree(overlay, x, y) { setTile(overlay, x, y, 426); }
export function placeSmallTree(overlay, x, y) { setTile(overlay, x, y, 399); }
export function placeBench(overlay, x, y) { setTile(overlay, x, y, 284); }
export function placeBin(overlay, x, y) { setTile(overlay, x, y, 305); }
export function placeFlower(overlay, x, y) { setTile(overlay, x, y, 453); }
export function placeHydrant(overlay, x, y) { setTile(overlay, x, y, 279); }
export function placeCone(overlay, x, y) { setTile(overlay, x, y, 394); }

export function roadRect(base, x, y, w, h) {
  for (let row = y; row < y + h; row++) {
    for (let col = x; col < x + w; col++) {
      setTile(base, col, row, ((col + row) % 2 === 0) ? 378 : 379);
    }
  }
}
export function hRoad(base, x, y, len) {
  for (let i = 0; i < len; i++) setTile(base, x + i, y, (i % 2 === 0) ? 378 : 379);
}
export function vRoad(base, x, y, len) {
  for (let i = 0; i < len; i++) setTile(base, x, y + i, (i % 2 === 0) ? 378 : 379);
}
export function crosswalkH(base, x, y, w) {
  for (let col = x; col < x + w; col++) setTile(base, col, y, 464);
}
export function crosswalkV(base, x, y, h) {
  for (let row = y; row < y + h; row++) setTile(base, x, row, 436);
}
export function sidewalkRect(base, x, y, w, h) {
  for (let row = y; row < y + h; row++) {
    for (let col = x; col < x + w; col++) {
      setTile(base, col, row, ((col + row) % 2 === 0) ? 86 : 87);
    }
  }
}
