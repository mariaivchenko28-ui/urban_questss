export const TILE = 16;
export const SCALE = 3;
export const DRAW_TILE = TILE * SCALE; // 48
export const COLS = 27; // tilemap_packed.png columns

// Helper to get source rect from tile index in packed sheet
export function tileRect(index) {
  const sx = (index % COLS) * TILE;
  const sy = Math.floor(index / COLS) * TILE;
  return { sx, sy, sw: TILE, sh: TILE };
}

// Tile indices (Kenney RPG Urban Pack, tilemap_packed.png, 27 cols x 18 rows, 16x16)
// Verified by sampling the packed sheet.
export const T = {
  // Ground
  GRASS: 28,          // solid grass
  GRASS_TL: 0,
  GRASS_T: 1,
  GRASS_TR: 2,
  GRASS_L: 27,
  GRASS_R: 29,
  GRASS_BL: 54,
  GRASS_B: 55,
  GRASS_BR: 56,
  GRASS_IN_TL: 3,
  GRASS_IN_TR: 4,
  GRASS_IN_BL: 30,
  GRASS_IN_BR: 31,

  DIRT: 6,
  DIRT2: 7,

  // Sidewalk / pavement
  SIDEWALK: 86,
  SIDEWALK2: 87,
  SIDEWALK_LIGHT: 88, // a bit different
  PAVEMENT: 113,
  PAVEMENT2: 114,

  // Road / asphalt
  ROAD: 486 - 27 - 54, // placeholder, will fix below
};

// Fix road tiles based on sampled rows (row 14 starts at 378, row 15 at 405, row 16 at 432, row 17 at 459)
T.ROAD = 378;        // asphalt
T.ROAD2 = 379;       // asphalt variant
T.ROAD3 = 405;       // asphalt
T.ROAD4 = 432;       // asphalt
T.ROAD5 = 459;       // asphalt
T.ROAD_DARK = 406;
T.ROAD_MARK = 433;    // road with marking
T.ROAD_MARK_V = 434;  // vertical-ish marking
T.ROAD_MARK_H = 435;  // horizontal-ish marking
T.ROAD_CROSS_V = 436; // crosswalk stripe
T.ROAD_CROSS_H = 437;
T.ROAD_LINE_V = 460;
T.ROAD_LINE_H = 461;
T.ROAD_CORNER = 407;
T.ROAD_EDGE = 462;
T.ROAD_EDGE2 = 463;
T.ROAD_CENTER = 464;
T.ROAD_CENTER2 = 465;
T.ROAD_YELLOW = 438;
T.ROAD_YELLOW2 = 439;
T.ROAD_GRATE = 440;
T.ROAD_GRATE2 = 441;
T.ROAD_PLAIN = 442;
T.ROAD_MANHOLE = 466;
T.ROAD_CRACK = 467;
T.ROAD_CRACK2 = 468;
T.ROAD_SOLID = 469;

// Building walls / roofs
T.WALL = 297;        // roof/wall gray
T.WALL2 = 270;
T.WALL3 = 271;
T.WALL_DARK = 298;
T.WALL_BROWN = 382;  // brown roof
T.WALL_BROWN2 = 383;
T.WALL_BROWN3 = 384;
T.ROOF_EDGE = 300;
T.ROOF_EDGE2 = 301;
T.ROOF_RED = 302;
T.ROOF_TOP = 273;
T.ROOF_TOP2 = 274;
T.ROOF_TOP3 = 275;

// Windows / doors / details
T.WINDOW = 359;      // window (light blue)
T.WINDOW2 = 360;
T.WINDOW3 = 361;
T.WINDOW_S = 386;
T.WINDOW_S2 = 387;
T.WINDOW_S3 = 388;
T.DOOR = 362;        // door/brown frame
T.DOOR2 = 363;
T.DOOR3 = 389;
T.DOOR_WOOD = 390;
T.SHOP_WINDOW = 392;
T.AWNING = 365;

// Props
T.TREE_TOP = 291;    // tree top (green round)
T.TREE_TRUNK = 318;  // trunk/stem
T.TREE_SMALL = 292;  // small tree
T.BUSH = 399;
T.BUSH2 = 400;
T.BUSH3 = 426;
T.BUSH4 = 427;
T.FLOWER = 453;
T.FLOWER2 = 454;
T.FLOWER3 = 480;
T.FLOWER4 = 481;

T.BENCH = 284;       // bench-ish brown
T.BENCH2 = 285;
T.BIN = 305;         // bin/can
T.BIN2 = 306;
T.HYDRANT = 279;     // hydrant-like
T.HYDRANT2 = 280;
T.SIGN = 281;
T.SIGN2 = 282;
T.SIGN3 = 283;
T.CONE = 393;
T.CONE2 = 394;
T.CONE3 = 395;
T.BARRIER = 396;
T.BARRIER2 = 397;
T.BARRIER3 = 398;
T.BOX = 307;
T.BOX2 = 308;
T.FENCE = 385;
T.FENCE2 = 412;
T.FENCE3 = 413;

// Water / fountain
T.WATER = 417;
T.WATER2 = 418;
T.WATER3 = 419;
T.WATER_EDGE = 443;
T.FOUNTAIN = 445;
T.FOUNTAIN2 = 446;
T.POOL = 444;
T.POOL_EDGE = 416;

// Vehicles (multi-tile sprites, use top-left as reference; but easier to draw as single tiles or composed)
T.CAR_YELLOW_UP_1 = 420;
T.CAR_YELLOW_UP_2 = 421;
T.CAR_YELLOW_UP_3 = 422;
T.CAR_YELLOW_DOWN_1 = 423;
T.CAR_YELLOW_DOWN_2 = 424;
T.CAR_YELLOW_DOWN_3 = 425;
T.CAR_RED_UP_1 = 474;
T.CAR_RED_UP_2 = 475;
T.CAR_RED_UP_3 = 476;
T.CAR_RED_DOWN_1 = 477;
T.CAR_RED_DOWN_2 = 478;
T.CAR_RED_DOWN_3 = 479;
T.CAR_SIDE_1 = 447;
T.CAR_SIDE_2 = 448;
T.CAR_SIDE_3 = 449;
T.CAR_SIDE_4 = 450;
T.CAR_SIDE_5 = 451;
T.CAR_SIDE_6 = 452;

// Characters (single-tile sprites)
T.PLAYER = 401;
T.NPC_1 = 402;
T.NPC_2 = 403;
T.NPC_3 = 404;
T.NPC_4 = 428;
T.NPC_5 = 429;
T.NPC_6 = 430;
T.NPC_7 = 431;
T.NPC_8 = 455;
T.NPC_9 = 456;
T.NPC_10 = 457;
T.NPC_11 = 458;
T.NPC_12 = 482;
T.NPC_13 = 483;
T.NPC_14 = 484;
T.NPC_15 = 485;
T.NPC_OLD1 = 374;
T.NPC_OLD2 = 375;
T.NPC_OLD3 = 376;
T.NPC_OLD4 = 377;
T.NPC_KID1 = 293;
T.NPC_KID2 = 294;
T.NPC_KID3 = 295;
T.NPC_KID4 = 296;
T.NPC_KID5 = 320;
T.NPC_KID6 = 321;
T.NPC_KID7 = 322;
T.NPC_KID8 = 323;

// Decorative / misc
T.SHADOW = 272;
T.POST = 299;
T.STAIRS = 366;
T.CROSS = 414;
T.CROSS2 = 415;
T.PLATE = 364;
T.PLATE2 = 391;
T.AWNING2 = 392;

// Which tiles are solid (block movement). We use a set for quick lookup.
export const SOLID_TILES = new Set([
  T.WALL, T.WALL2, T.WALL3, T.WALL_DARK, T.WALL_BROWN, T.WALL_BROWN2, T.WALL_BROWN3,
  T.ROOF_EDGE, T.ROOF_EDGE2, T.ROOF_RED, T.ROOF_TOP, T.ROOF_TOP2, T.ROOF_TOP3,
  T.WINDOW, T.WINDOW2, T.WINDOW3, T.WINDOW_S, T.WINDOW_S2, T.WINDOW_S3,
  T.SHOP_WINDOW, T.AWNING, T.AWNING2,
  T.WATER, T.WATER2, T.WATER3, T.WATER_EDGE, T.FOUNTAIN, T.FOUNTAIN2, T.POOL, T.POOL_EDGE,
  T.TREE_TOP, T.TREE_TRUNK, T.TREE_SMALL,
  T.BUSH, T.BUSH2, T.BUSH3, T.BUSH4,
  T.BIN, T.BIN2, T.HYDRANT, T.HYDRANT2, T.SIGN, T.SIGN2, T.SIGN3,
  T.CONE, T.CONE2, T.CONE3, T.BARRIER, T.BARRIER2, T.BARRIER3,
  T.BOX, T.BOX2, T.FENCE, T.FENCE2, T.FENCE3,
  T.POST,
  // building body tiles we use
  354, 355, 356, 357, 358, 381, 409, 410, 411, 412, 413, 440, 441, 470, 471, 472, 473,
]);

// Tiles that count as "crosswalk" (for achievement)
export const CROSSWALK_TILES = new Set([
  T.ROAD_CROSS_V, T.ROAD_CROSS_H, T.ROAD_CENTER, T.ROAD_CENTER2,
  408, 436, 437, 464, 465, 490 // 490 won't match but harmless
]);

// Tiles that count as "road" (danger/vehicle area)
export const ROAD_TILES = new Set([
  T.ROAD, T.ROAD2, T.ROAD3, T.ROAD4, T.ROAD5, T.ROAD_DARK, T.ROAD_MARK, T.ROAD_MARK_V, T.ROAD_MARK_H,
  T.ROAD_CROSS_V, T.ROAD_CROSS_H, T.ROAD_LINE_V, T.ROAD_LINE_H, T.ROAD_CORNER, T.ROAD_EDGE, T.ROAD_EDGE2,
  T.ROAD_CENTER, T.ROAD_CENTER2, T.ROAD_YELLOW, T.ROAD_YELLOW2, T.ROAD_GRATE, T.ROAD_GRATE2,
  T.ROAD_PLAIN, T.ROAD_MANHOLE, T.ROAD_CRACK, T.ROAD_CRACK2, T.ROAD_SOLID,
  380, 406, 407, 433, 434, 435, 436, 437, 438, 439, 440, 441, 442, 460, 461, 462, 463, 464, 465, 466, 467, 468, 469
]);

export function isSolid(index) {
  return SOLID_TILES.has(index);
}
export function isCrosswalk(index) {
  return CROSSWALK_TILES.has(index);
}
export function isRoad(index) {
  return ROAD_TILES.has(index);
}
