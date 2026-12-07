import { loadImage, clamp, rectsOverlap, distance, formatTime } from './engine/utils.js';
import { Input } from './engine/input.js';
import { Renderer } from './engine/renderer.js';
import { GameMap } from './engine/map.js';
import { Player } from './player.js';
import { Audio } from './audio.js';
import { UI } from './ui.js';
import { ACHIEVEMENTS, AchievementManager, loadSave, writeSave, clearSave } from './achievements.js';
import { createQuestState, getLevelQuests, countLevelDone, countTotalDone, isLevelComplete, getActiveQuestForHUD, buildLevels } from './quests.js';
import { DRAW_TILE, T } from './tiles.js';

const canvas = document.getElementById('game');
const ui = new UI();
const input = new Input(window);

const GAME = {
  state: 'menu', // menu | chapter | playing | pausedModal | levelComplete | gameComplete
  levels: [],
  levelIndex: 0,
  map: null,
  level: null,
  player: null,
  renderer: null,
  tilemap: null,
  quests: null,
  achievements: null,
  save: null,
  cars: [],
  pedestrians: [],
  npcs: [],
  props: [],
  floatingTexts: [],
  levelStartTime: 0,
  levelElapsed: 0,
  totalPlayTime: 0,
  lastTime: 0,
  interactTarget: null,
  dialogContext: null,
  crosswalk: { wasOnRoad: false, crossedRoad: false, crossedIllegally: false, usedCrosswalk: false, cooldown: 0 },
  completedLevels: {},
  levelTimes: {},
};

function $(id) { return document.getElementById(id); }

async function boot() {
  // Load tilemap
  const candidates = [
    'assets/Tilemap/tilemap_packed.png',
    'assets/tilemap_packed.png',
    'Tilemap/tilemap_packed.png',
    'tilemap_packed.png',
  ];
  let tilemap = null;
  let lastErr = null;
  for (const src of candidates) {
    try { tilemap = await loadImage(src); break; } catch (e) { lastErr = e; }
  }
  if (!tilemap) {
    // try the non-packed as fallback
    for (const src of ['assets/Tilemap/tilemap.png','Tilemap/tilemap.png','tilemap.png']) {
      try { tilemap = await loadImage(src); console.warn('Using non-packed tilemap:', src); break; } catch (e) { lastErr = e; }
    }
  }
  if (!tilemap) {
    showFatalError('Не удалось загрузить тайлмап. Проверьте, что папка assets/Tilemap/tilemap_packed.png находится рядом с index.html.\n\n' + (lastErr?.message || ''));
    return;
  }

  GAME.tilemap = tilemap;
  GAME.renderer = new Renderer(canvas, tilemap);
  GAME.levels = buildLevels();
  GAME.achievements = new AchievementManager();
  GAME.quests = createQuestState();

  // totals for achievements
  const secretsTotal = GAME.levels.reduce((sum, l) => sum + (l.props || []).filter(p => p.type === 'secret' || p.type === 'bench' || p.type === 'bin').length, 0);
  const questsTotal = Object.keys(GAME.quests).length;
  GAME.achievements.bindTotals({ secretsTotal, questsTotal });

  // hook achievement unlock
  GAME.achievements.onUnlock = (def) => {
    Audio.achievement();
    ui.showToast({ label: 'Достижение получено!', title: `${def.icon} ${def.title}`, desc: def.desc, type: 'achievement' });
    persistSave();
  };

  // load save
  GAME.save = loadSave();
  if (GAME.save) {
    applySave(GAME.save);
  }
  ui.setContinueEnabled(!!GAME.save && !!GAME.save.started);

  wireUI();
  GAME.state = 'menu';
  ui.showMenu(true);
  ui.showHUD(false);

  requestAnimationFrame(loop);
}

function showFatalError(msg) {
  const wrap = document.getElementById('game-wrap');
  wrap.innerHTML = `<div style="padding:40px;color:#ffe8c0;font-family:Segoe UI,sans-serif;max-width:700px;line-height:1.7">
    <h2 style="margin-top:0;color:#ffcc66">Ошибка запуска</h2>
    <p>${msg.replace(/\n/g,'<br>')}</p>
    <p style="color:#d8c8a0">Подсказка: запустите игру через локальный сервер (например <code>python -m http.server</code>) в папке проекта.</p>
  </div>`;
}

function wireUI() {
  ui.btnNewGame.addEventListener('click', () => {
    Audio.unlock();
    startNewGame();
  });
  ui.btnContinue.addEventListener('click', () => {
    Audio.unlock();
    continueGame();
  });
  ui.btnStartChapter.addEventListener('click', () => {
    Audio.unlock();
    ui.showChapterScreen(false);
    beginLevel(GAME.levelIndex);
  });
  ui.btnNextChapter.addEventListener('click', () => {
    ui.showLevelComplete(false);
    const next = GAME.levelIndex + 1;
    if (next < GAME.levels.length) {
      GAME.levelIndex = next;
      showChapterIntro(next);
    } else {
      showFinalScreen();
    }
  });
  ui.btnReplay.addEventListener('click', () => {
    ui.showLevelComplete(false);
    replayLevel(GAME.levelIndex);
  });
  ui.btnPlayAgain.addEventListener('click', () => {
    ui.showGameComplete(false);
    startNewGame();
  });
  ui.btnFinalAchievements.addEventListener('click', () => {
    openAchievements();
  });

  ui.journalClose.addEventListener('click', closeJournal);
  ui.achievementsClose.addEventListener('click', closeAchievements);
  ui.onChoice = handleDialogueChoice;

  // click outside modal to close (for journal/achievements)
  ui.journal.addEventListener('click', (e) => { if (e.target === ui.journal) closeJournal(); });
  ui.achievements.addEventListener('click', (e) => { if (e.target === ui.achievements) closeAchievements(); });
}

function startNewGame() {
  clearSave();
  GAME.save = null;
  GAME.achievements.resetProgress();
  // rebind totals
  const secretsTotal = GAME.levels.reduce((sum, l) => sum + (l.props || []).filter(p => p.type === 'secret' || p.type === 'bench' || p.type === 'bin').length, 0);
  const questsTotal = Object.keys(createQuestState()).length;
  GAME.achievements.bindTotals({ secretsTotal, questsTotal });
  GAME.quests = createQuestState();
  GAME.completedLevels = {};
  GAME.levelTimes = {};
  GAME.levelIndex = 0;
  GAME.state = 'chapter';
  ui.showMenu(false);
  ui.hideAllOverlays();
  ui.showHUD(false);
  showChapterIntro(0);
  persistSave();
}

function continueGame() {
  if (!GAME.save) { startNewGame(); return; }
  GAME.state = 'chapter';
  ui.showMenu(false);
  ui.hideAllOverlays();
  ui.showHUD(false);
  const idx = clamp(GAME.save.currentLevelIndex ?? 0, 0, GAME.levels.length - 1);
  GAME.levelIndex = idx;
  showChapterIntro(idx);
}

function showChapterIntro(index) {
  const level = GAME.levels[index];
  const quests = getLevelQuests(GAME.quests, level.id);
  ui.showChapterIntro(level, quests);
  ui.showChapterScreen(true);
  GAME.state = 'chapter';
}

function beginLevel(index) {
  GAME.levelIndex = index;
  GAME.level = GAME.levels[index];
  GAME.map = new GameMap(GAME.level);
  GAME.player = new Player(0, 0, T.PLAYER);
  GAME.player.setTilePos(GAME.level.spawn.x, GAME.level.spawn.y);
  GAME.cars = (GAME.level.cars || []).map(c => ({ ...c, ox: c.x, oy: c.y, wait: 0, hornCooldown: 0 }));
  GAME.pedestrians = (GAME.level.pedestrians || []).map(p => ({ ...p, ox: p.x, oy: p.y, wait: 0 }));
  GAME.npcs = (GAME.level.npcs || []).map(n => ({ ...n, px: n.x * DRAW_TILE, py: n.y * DRAW_TILE }));
  GAME.props = (GAME.level.props || []).map(p => ({ ...p, collected: !!p.collected }));
  GAME.floatingTexts = [];
  GAME.interactTarget = null;
  GAME.dialogContext = null;
  GAME.crosswalk = { wasOnRoad: false, crossedRoad: false, crossedIllegally: false, usedCrosswalk: false, cooldown: 0 };
  GAME.levelStartTime = performance.now();
  GAME.levelElapsed = 0;
  GAME.state = 'playing';
  ui.showHUD(true);
  ui.hideAllOverlays();
  syncHud();
  persistSave();
}

function replayLevel(index) {
  // reset quest states for this level
  const level = GAME.levels[index];
  const qs = getLevelQuests(GAME.quests, level.id);
  for (const q of qs) {
    q.status = 'available';
    q.progress = 0;
    if (q.id === 'q2_market') q.objective = 'Собрать ингредиенты (0/2)';
    if (q.id === 'q3_signs') q.objective = 'Проверить дорожные знаки (0/3)';
  }
  // reset level-specific npc/prop state in save-friendly way by rebuilding level objects
  // easiest: reload level definitions into GAME.levels
  GAME.levels = buildLevels();
  GAME.level = GAME.levels[index];
  beginLevel(index);
}

function persistSave() {
  const data = {
    version: 1,
    started: true,
    currentLevelIndex: GAME.levelIndex,
    quests: GAME.quests,
    achievements: GAME.achievements.export(),
    completedLevels: GAME.completedLevels,
    levelTimes: GAME.levelTimes,
  };
  writeSave(data);
  GAME.save = data;
  ui.setContinueEnabled(true);
}

function applySave(save) {
  if (!save) return;
  if (save.achievements) GAME.achievements.import(save.achievements);
  if (save.completedLevels) GAME.completedLevels = { ...save.completedLevels };
  if (save.levelTimes) GAME.levelTimes = { ...save.levelTimes };
  if (save.quests) {
    // merge into fresh quest state to keep structure
    const fresh = createQuestState();
    for (const id of Object.keys(fresh)) {
      if (save.quests[id]) {
        fresh[id].status = save.quests[id].status || fresh[id].status;
        fresh[id].progress = save.quests[id].progress ?? fresh[id].progress;
        fresh[id].objective = save.quests[id].objective || fresh[id].objective;
      }
    }
    GAME.quests = fresh;
  }
  // Ensure totals
  const secretsTotal = GAME.levels.reduce((sum, l) => sum + (l.props || []).filter(p => p.type === 'secret' || p.type === 'bench' || p.type === 'bin').length, 0);
  const questsTotal = Object.keys(GAME.quests).length;
  GAME.achievements.bindTotals({ secretsTotal, questsTotal });
}

function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (ts - (GAME.lastTime || ts)) / 1000);
  GAME.lastTime = ts;

  update(dt);
  render();
  input.endFrame();
}

function update(dt) {
  if (GAME.state !== 'playing') {
    handleGlobalKeys();
    return;
  }

  // handle modal toggles
  if (ui.isDialogueOpen()) {
    handleDialogueInput();
    return;
  }
  if (ui.isJournalOpen() || ui.isAchievementsOpen()) {
    if (input.wasPressed('Escape', 'j', 'J', 'Tab')) {
      closeJournal();
      closeAchievements();
    }
    handleGlobalKeys();
    return;
  }

  // toggle menus
  if (input.wasPressed('j', 'J')) { openJournal(); return; }
  if (input.wasPressed('Tab')) { openAchievements(); return; }

  // movement
  const blocked = getBlockingRects();
  GAME.player.update(dt, input, GAME.map, blocked);

  // cars
  updateCars(dt);
  // pedestrians
  updatePedestrians(dt);

  // crosswalk tracking
  trackCrosswalk();

  // interaction target
  GAME.interactTarget = findInteractTarget();
  if (GAME.interactTarget) {
    ui.showInteractionHint(true, GAME.interactTarget.label);
  } else {
    ui.showInteractionHint(false);
  }

  if (input.wasPressed('e', 'E', ' ', 'Space', 'Enter')) {
    if (GAME.interactTarget) {
      performInteraction(GAME.interactTarget);
    }
  }

  // level timer
  GAME.levelElapsed += dt;
  syncHud();
}

function handleGlobalKeys() {
  // ESC closes modals handled elsewhere
}

function getBlockingRects() {
  const rects = [];
  // NPCs block
  for (const n of GAME.npcs) {
    rects.push({ x: n.px + 6, y: n.py + 12, w: 36, h: 30 });
  }
  // cars block
  for (const c of GAME.cars) {
    const b = getCarBounds(c);
    // don't block the player fully by car rect in a harsh way? but cars should block.
    rects.push(b);
  }
  return rects;
}

function getCarBounds(c) {
  // simple bounds per car type
  if (c.axis === 'x') return { x: c.x + 4, y: c.y + 10, w: 88, h: 28 };
  return { x: c.x + 8, y: c.y + 6, w: 32, h: 70 };
}

function updateCars(dt) {
  const playerHb = GAME.player.getHitbox();
  for (const c of GAME.cars) {
    c.wait = Math.max(0, c.wait - dt);
    c.hornCooldown = Math.max(0, c.hornCooldown - dt);
    let nx = c.x, ny = c.y;
    const sp = c.speed * dt;
    if (c.axis === 'x') {
      nx += (c.dir === 'right' ? sp : -sp);
      if (c.dir === 'right' && nx > c.maxX) nx = c.minX;
      if (c.dir === 'left' && nx < c.minX) nx = c.maxX;
    } else {
      ny += (c.dir === 'down' ? sp : -sp);
      if (c.dir === 'down' && ny > c.maxY) ny = c.minY;
      if (c.dir === 'up' && ny < c.minY) ny = c.maxY;
    }

    const nextBounds = { ...getCarBounds({ ...c, x: nx, y: ny }) };

    // stop before player on crosswalk / near front
    const lookAhead = getLookAheadRect(c, 28);
    const playerNear = rectsOverlap(lookAhead, inflateRect(playerHb, 4, 4));
    // also stop if another car too close ahead
    let carAhead = false;
    for (const other of GAME.cars) {
      if (other.id === c.id) continue;
      if (rectsOverlap(lookAhead, getCarBounds(other))) { carAhead = true; break; }
    }

    if (playerNear || carAhead) {
      // wait, and honk occasionally when player is in front
      if (playerNear && c.hornCooldown <= 0) {
        // only honk if player is on road (not just standing nearby)
        if (GAME.map.rectHitsRoad(playerHb) || rectsOverlap(getCarBounds(c), inflateRect(playerHb, 10, 10))) {
          Audio.carHorn();
          c.hornCooldown = 2.5;
        }
      }
      c.wait = Math.max(c.wait, 0.15);
      continue;
    }

    c.x = nx; c.y = ny;
  }
}

function getLookAheadRect(c, dist) {
  const b = getCarBounds(c);
  if (c.axis === 'x') {
    if (c.dir === 'right') return { x: b.x + b.w, y: b.y, w: dist, h: b.h };
    return { x: b.x - dist, y: b.y, w: dist, h: b.h };
  } else {
    if (c.dir === 'down') return { x: b.x, y: b.y + b.h, w: b.w, h: dist };
    return { x: b.x, y: b.y - dist, w: b.w, h: dist };
  }
}

function inflateRect(r, dx, dy) { return { x: r.x - dx, y: r.y - dy, w: r.w + dx * 2, h: r.h + dy * 2 }; }

function updatePedestrians(dt) {
  for (const p of GAME.pedestrians) {
    p.wait -= dt;
    if (p.wait > 0) continue;
    const sp = p.speed * dt * p.dir;
    if (p.axis === 'x') {
      p.x += sp;
      if (p.x < p.min) { p.x = p.min; p.dir = 1; p.wait = 0.8; }
      if (p.x > p.max) { p.x = p.max; p.dir = -1; p.wait = 0.8; }
    } else {
      p.y += sp;
      if (p.y < p.min) { p.y = p.min; p.dir = 1; p.wait = 0.8; }
      if (p.y > p.max) { p.y = p.max; p.dir = -1; p.wait = 0.8; }
    }
  }
}

function trackCrosswalk() {
  const hb = GAME.player.getHitbox();
  const onRoad = GAME.map.rectHitsRoad(hb);
  const onCrosswalk = GAME.map.rectHitsCrosswalk(hb);

  // Determine if player is on road tiles that are NOT crosswalk
  let onIllegalRoad = false;
  if (onRoad) {
    // sample hitbox corners/center for road-but-not-crosswalk
    const points = [
      [hb.x + 2, hb.y + 2],
      [hb.x + hb.w - 2, hb.y + 2],
      [hb.x + 2, hb.y + hb.h - 2],
      [hb.x + hb.w - 2, hb.y + hb.h - 2],
      [hb.x + hb.w / 2, hb.y + hb.h / 2],
    ];
    for (const [px, py] of points) {
      const col = Math.floor(px / DRAW_TILE);
      const row = Math.floor(py / DRAW_TILE);
      if (GAME.map.isRoadAt(col, row) && !GAME.map.isCrosswalkAt(col, row)) {
        onIllegalRoad = true;
        break;
      }
    }
  }

  if (onRoad) {
    GAME.crosswalk.wasOnRoad = true;
    if (onCrosswalk) GAME.crosswalk.usedCrosswalk = true;
    if (onIllegalRoad) GAME.crosswalk.crossedIllegally = true;
  } else {
    // just left road
    if (GAME.crosswalk.wasOnRoad) {
      if (GAME.crosswalk.usedCrosswalk && !GAME.crosswalk.crossedIllegally) {
        GAME.crosswalk.cooldown = (GAME.crosswalk.cooldown || 0);
        // count crossing
        GAME.achievements.inc('crosswalkCrossings', 1);
        showFloatingText(GAME.player.x + DRAW_TILE / 2, GAME.player.y - 10, 'Переход по зебре +1', '#a8f0a0');
        Audio.pickup();
        persistSave();
      }
      GAME.crosswalk.wasOnRoad = false;
      GAME.crosswalk.usedCrosswalk = false;
      GAME.crosswalk.crossedIllegally = false;
    }
  }
}

function showFloatingText(x, y, text, color = '#fff') {
  GAME.floatingTexts.push({ x, y, text, color, life: 1.2, maxLife: 1.2 });
}

function findInteractTarget() {
  const p = GAME.player.getCenter();
  const reach = 42;

  // NPCs
  let best = null;
  let bestDist = Infinity;
  for (const n of GAME.npcs) {
    const cx = n.px + DRAW_TILE / 2;
    const cy = n.py + DRAW_TILE / 2;
    const d = distance(p.x, p.y, cx, cy);
    if (d < reach && d < bestDist) {
      bestDist = d;
      best = { kind: 'npc', npc: n, label: 'Поговорить' };
    }
  }

  // Props / quest items
  for (const prop of GAME.props) {
    if (prop.collected) continue;
    if (!isPropVisible(prop)) continue;
    const cx = prop.x * DRAW_TILE + DRAW_TILE / 2;
    const cy = prop.y * DRAW_TILE + DRAW_TILE / 2;
    const d = distance(p.x, p.y, cx, cy);
    if (d < reach && d < bestDist) {
      bestDist = d;
      const label = prop.type === 'bench' ? 'Осмотреть скамейку'
        : prop.type === 'bin' ? 'Осмотреть урну'
        : prop.type === 'secret' ? 'Осмотреть'
        : prop.type === 'soda' ? 'Осмотреть автомат'
        : prop.type === 'fountain' ? 'Осмотреть фонтан'
        : prop.type === 'signCheck' ? 'Проверить знак'
        : prop.type === 'questItem' ? 'Взять'
        : 'Осмотреть';
      best = { kind: 'prop', prop, label };
    }
  }

  return best;
}

function isPropVisible(prop) {
  if (prop.type === 'questItem') {
    const q = GAME.quests[prop.questId];
    if (!q) return false;
    if (q.status !== 'active') return false;
    // For collect quests with collectKey, hide if already collected
    if (prop.collectKey && q.collectibles && q.collectibles[prop.collectKey]) return false;
    return true;
  }
  if (prop.type === 'signCheck') {
    const q = GAME.quests[prop.questId];
    if (!q) return false;
    if (q.status !== 'active') return false;
    if (q.signs && q.signs[prop.signId]) return false;
    return true;
  }
  return true;
}

function performInteraction(target) {
  if (target.kind === 'npc') {
    openNpcDialog(target.npc);
  } else if (target.kind === 'prop') {
    interactWithProp(target.prop);
  }
}

function openNpcDialog(npc) {
  const dialog = resolveNpcDialog(npc);
  if (!dialog) return;
  GAME.dialogContext = { npc, node: dialog.nodeId, dialogDef: npc.dialog };
  Audio.dialogOpen();
  ui.openDialogue({
    name: npc.name,
    role: npc.role,
    text: dialog.text,
    choices: dialog.choices,
    portraitColor: '#efe2c0',
    portraitEmoji: getNpcEmoji(npc)
  });
}

function getNpcEmoji(npc) {
  if (npc.role && npc.role.toLowerCase().includes('полиц')) return '👮';
  if (npc.role && npc.role.toLowerCase().includes('мэр')) return '🎩';
  if (npc.role && npc.role.toLowerCase().includes('почт')) return '📮';
  if (npc.role && npc.role.toLowerCase().includes('курьер')) return '📦';
  if (npc.role && npc.role.toLowerCase().includes('инжен')) return '🛠️';
  if (npc.role && npc.role.toLowerCase().includes('продав')) return '🧃';
  if (npc.role && npc.role.toLowerCase().includes('худож')) return '🎨';
  if (npc.role && npc.role.toLowerCase().includes('реб')) return '🧒';
  if (npc.name.includes('Роза')) return '👵';
  if (npc.name.includes('София')) return '👧';
  if (npc.name.includes('Тим')) return '🧒';
  if (npc.role && npc.role.toLowerCase().includes('сосед')) return '👵';
  return '🙂';
}

function resolveNpcDialog(npc) {
  const d = npc.dialog;
  if (!d) return null;

  // Special cases per NPC/quest state
  const q1 = GAME.quests.q1_find_scarf;
  const q1d = GAME.quests.q1_delivery;
  const q1s = GAME.quests.q1_soda;
  const q2r = GAME.quests.q2_regulator;
  const q2m = GAME.quests.q2_market;
  const q2a = GAME.quests.q2_artist;
  const q2k = GAME.quests.q2_kid;
  const q3m = GAME.quests.q3_mayor;
  const q3d = GAME.quests.q3_delivery;
  const q3s = GAME.quests.q3_signs;
  const q3c = GAME.quests.q3_cat;
  const q3f = GAME.quests.q3_final;

  // Grandma (level 1)
  if (npc.id === 'grandma') {
    if (q1.status === 'available') return node(d, 'start');
    if (q1.status === 'active') return node(d, 'progress');
    if (q1.status === 'ready') return node(d, 'complete');
    return node(d, 'after');
  }
  // Courier level 1
  if (npc.id === 'courier') {
    if (q1d.status === 'available') return node(d, 'start');
    if (q1d.status === 'active') return node(d, 'progress');
    if (q1d.status === 'ready' || q1d.status === 'done') return node(d, 'after');
    return node(d, 'after');
  }
  // Maxim
  if (npc.id === 'maxim') {
    if (q1d.status === 'active') return node(d, 'waiting');
    if (q1d.status === 'done') return node(d, 'after');
    return node(d, 'start');
  }
  // mechanic
  if (npc.id === 'mechanic') {
    if (q1s.status === 'available') return node(d, 'start');
    if (q1s.status === 'active') return node(d, 'progress');
    if (q1s.status === 'ready') return node(d, 'complete');
    return node(d, 'after');
  }

  // Level 2
  if (npc.id === 'regulator') {
    if (q2r.status === 'available') return node(d, 'start');
    if (q2r.status === 'active') return node(d, 'progress');
    if (q2r.status === 'ready') return node(d, 'complete');
    return node(d, 'after');
  }
  if (npc.id === 'seller') {
    if (q2m.status === 'available') return node(d, 'start');
    if (q2m.status === 'active') return node(d, 'progress');
    if (q2m.status === 'ready') return node(d, 'complete');
    return node(d, 'after');
  }
  if (npc.id === 'artist') {
    if (q2a.status === 'available') return node(d, 'start');
    if (q2a.status === 'active') return node(d, 'progress');
    if (q2a.status === 'ready') return node(d, 'complete');
    return node(d, 'after');
  }
  if (npc.id === 'lostkid') {
    if (q2k.status === 'available') return node(d, 'start');
    if (q2k.status === 'active') return node(d, 'progress');
    return node(d, 'after');
  }
  if (npc.id === 'sofia') {
    if (q2k.status === 'active') return node(d, 'start');
    return node(d, 'after');
  }

  // Level 3
  if (npc.id === 'mayor') {
    if (q3m.status === 'available') return node(d, 'start');
    if (q3m.status === 'active') return node(d, 'progress');
    if (q3m.status === 'ready') return node(d, 'complete');
    return node(d, 'after');
  }
  if (npc.id === 'courier2') {
    if (q3d.status === 'available') return node(d, 'start');
    if (q3d.status === 'active') return node(d, 'progress');
    return node(d, 'after');
  }
  if (npc.id === 'engineer') {
    if (q3s.status === 'available') return node(d, 'start');
    if (q3s.status === 'active') return node(d, 'progress');
    if (q3s.status === 'ready') return node(d, 'complete');
    return node(d, 'after');
  }
  if (npc.id === 'lostcat') {
    if (q3c.status === 'available') return node(d, 'start');
    if (q3c.status === 'active') return node(d, 'progress');
    if (q3c.status === 'ready') return node(d, 'complete');
    return node(d, 'after');
  }
  if (npc.id === 'oldfriend' || npc.id === 'oldfriend2') {
    if (!q3f._metFriends) return node(d, 'start');
    return node(d, 'after');
  }

  // fallback
  const first = Object.keys(d)[0];
  return node(d, first);
}

function node(dialogDef, nodeId) {
  const n = dialogDef[nodeId];
  if (!n) return null;
  return { nodeId, text: n.text, choices: n.choices || [] };
}

function handleDialogueInput() {
  if (input.wasPressed('Escape')) {
    closeDialogue();
    return;
  }
  // number keys
  const keys = ['1','2','3','4','5','6','7','8','9'];
  for (let i = 0; i < keys.length; i++) {
    if (input.wasPressed(keys[i])) {
      const btn = ui.dialogueChoices.children[i];
      if (btn) btn.click();
      return;
    }
  }
}

function closeDialogue() {
  ui.closeDialogue();
  GAME.dialogContext = null;
}

function handleDialogueChoice(index, choice) {
  Audio.dialogNext();
  const ctx = GAME.dialogContext;
  if (!ctx) { closeDialogue(); return; }

  // apply action
  if (choice.action) {
    applyAction(choice.action, ctx.npc);
  }

  if (choice.next) {
    const nextNode = node(ctx.dialogDef, choice.next);
    if (nextNode) {
      GAME.dialogContext.node = choice.next;
      ui.openDialogue({
        name: ctx.npc.name,
        role: ctx.npc.role,
        text: nextNode.text,
        choices: nextNode.choices,
        portraitColor: '#efe2c0',
        portraitEmoji: getNpcEmoji(ctx.npc)
      });
      return;
    }
  }

  closeDialogue();
  syncHud();
  checkLevelCompletion();
  persistSave();
}

function applyAction(action, npc) {
  switch (action.type) {
    case 'acceptQuest':
      acceptQuest(action.questId);
      break;
    case 'completeQuest':
      completeQuest(action.questId);
      break;
    case 'deliverItem':
      deliverItem(action.questId, action.item);
      break;
    case 'foundPerson':
      foundPerson(action.questId, npc);
      break;
    case 'meetOldFriends':
      meetOldFriends(npc);
      break;
    default:
      break;
  }
}

function acceptQuest(questId) {
  const q = GAME.quests[questId];
  if (!q || q.status !== 'available') return;
  q.status = 'active';
  q.progress = q.progress || 0;
  if (questId === 'q2_market') {
    q.collectibles = q.collectibles || {};
    q.objective = `Собрать ингредиенты (${q.progress}/${q.target})`;
  }
  if (questId === 'q3_signs') {
    q.signs = q.signs || {};
    q.objective = `Проверить дорожные знаки (${q.progress}/${q.target})`;
  }
  Audio.questAccept();
  ui.showToast({ label: 'Новое задание', title: q.title, desc: q.objective, type: '' });
  showFloatingText(GAME.player.x + DRAW_TILE/2, GAME.player.y - 10, 'Задание принято!', '#ffe08a');
  syncHud();
  persistSave();
}

function completeQuest(questId) {
  const q = GAME.quests[questId];
  if (!q) return;
  if (q.status !== 'ready' && q.status !== 'active') {
    // Some quests can be completed directly when conditions met (like q1_soda turned in by dialog after ready)
    // allow ready only
    if (q.status !== 'ready') return;
  }
  if (q.status !== 'ready') return;
  q.status = 'done';
  q.progress = q.target;
  q.objective = 'Задание выполнено';
  GAME.achievements.inc('questsCompletedTotal', 1);
  // speedrunner check is on level completion; but also track
  Audio.questComplete();
  ui.showToast({ label: 'Задание выполнено', title: q.title, desc: 'Отличная работа!', type: '' });
  showFloatingText(GAME.player.x + DRAW_TILE/2, GAME.player.y - 10, 'Квест выполнен!', '#a8f0a0');
  syncHud();
  checkLevelCompletion();
  persistSave();
  // Handing the documents to the mayor also wraps up the delivery quest
  if (questId === 'q3_mayor') {
    finishDelivery('q3_delivery');
  }
}

function deliverItem(questId, item) {
  const q = GAME.quests[questId];
  if (!q) return;
  if (q.status === 'active') {
    finishDelivery(questId);
  }
}

function finishDelivery(questId) {
  const q = GAME.quests[questId];
  if (!q || q.status === 'done') return;
  q.status = 'done';
  q.progress = q.target;
  q.objective = 'Задание выполнено';
  // For delivery quest, completing at recipient is the turn-in
  GAME.achievements.inc('questsCompletedTotal', 1);
  Audio.questComplete();
  ui.showToast({ label: 'Задание выполнено', title: q.title, desc: 'Посылка доставлена!', type: '' });
  showFloatingText(GAME.player.x + DRAW_TILE / 2, GAME.player.y - 10, 'Доставлено!', '#a8f0a0');
  syncHud();
  checkLevelCompletion();
  persistSave();
}

function foundPerson(questId, npc) {
  const q = GAME.quests[questId];
  if (!q || q.status !== 'active') return;
  q.status = 'ready';
  q.progress = 1;
  q.objective = 'Вернитесь к маме Софии';
  // auto-complete on report? We'll complete when talking to mom after finding.
  // But easier: mark ready and mom completes on next dialog.
  // For simplicity, make it complete when player goes back to mom.
  ui.showToast({ label: 'Цель обновлена', title: q.title, desc: 'София найдена! Вернитесь к её маме.', type: '' });
  Audio.pickup();
  // Also mark a flag so mom dialog can complete
  q._found = true;
  // change mom dialog state by making quest ready; mom will see progress/complete logic
  // We'll handle in resolveNpcDialog: if q2_kid ready -> mom gives thanks and completes.
  syncHud();
  persistSave();
}

function meetOldFriends(npc) {
  const q = GAME.quests.q3_final;
  if (!q) return;
  if (q.status === 'available') q.status = 'active';
  q._met = q._met || {};
  q._met[npc.id] = true;
  const metCount = Object.keys(q._met).length;
  q.progress = Math.min(q.target, metCount >= 1 ? 1 : 0); // meeting either is enough to progress, but nicer to meet both
  // require meeting at least one? Let's require one meeting to count as "talked", but both give flavor.
  // To be forgiving: one is enough.
  if (metCount >= 1) {
    q._metFriends = true;
    q.status = 'ready';
    q.objective = 'Поговорите с мэром или завершите дела в районе';
  }
  // actually complete final quest automatically when met
  if (q.status === 'ready') {
    q.status = 'done';
    q.objective = 'Задание выполнено';
    GAME.achievements.inc('questsCompletedTotal', 1);
    Audio.questComplete();
    ui.showToast({ label: 'Задание выполнено', title: q.title, desc: 'Старые друзья рады вас видеть!', type: '' });
    syncHud();
    checkLevelCompletion();
    persistSave();
  }
}

function interactWithProp(prop) {
  // Secret/inspectable props
  if (prop.type === 'bench' || prop.type === 'bin' || prop.type === 'secret') {
    const wasNew = GAME.achievements.markPropInspected(prop.id);
    if (wasNew) {
      Audio.secret();
      ui.showToast({ label: 'Секрет найден', title: prop.name, desc: prop.type === 'secret' ? 'Скрытая находка!' : 'Осмотрено место.', type: '' });
    } else {
      Audio.interact();
    }
    openPropDialog(prop, wasNew ? 'Вы нашли что-то интересное!' : null);
    persistSave();
    return;
  }

  if (prop.type === 'fountain') {
    // If market quest active and water not collected, collect water
    const q = GAME.quests.q2_market;
    if (q && q.status === 'active' && (!q.collectibles || !q.collectibles.water)) {
      q.collectibles = q.collectibles || {};
      q.collectibles.water = true;
      q.progress = (q.collectibles.apples ? 1 : 0) + (q.collectibles.water ? 1 : 0);
      q.objective = `Собрать ингредиенты (${q.progress}/${q.target})`;
      if (q.progress >= q.target) { q.status = 'ready'; q.objective = 'Вернитесь к Марине'; }
      Audio.pickup();
      ui.showToast({ label: 'Предмет получен', title: 'Вода для лимонада', desc: q.status === 'ready' ? 'Все ингредиенты собраны!' : 'Осталось собрать ещё.', type: '' });
      syncHud(); persistSave();
      openPropDialog(prop, 'Вы набрали чистую воду для лимонада.');
      return;
    }
    Audio.interact();
    openPropDialog(prop);
    return;
  }

  if (prop.type === 'soda') {
    const q = GAME.quests.q1_soda;
    if (q && q.status === 'active') {
      q.status = 'ready';
      q.progress = 1;
      q.objective = 'Вернитесь к тёте Лене';
      Audio.pickup();
      ui.showToast({ label: 'Задание обновлено', title: 'Автомат починен!', desc: 'Вернитесь к тёте Лене.', type: '' });
      showFloatingText(GAME.player.x + DRAW_TILE/2, GAME.player.y - 10, 'Автомат работает!', '#a8f0a0');
      syncHud(); persistSave();
      openPropDialog(prop, 'Вы подтянули кнопку, встряхнули автомат — и он ожил! Газировка снова в деле.');
      return;
    }
    Audio.interact();
    openPropDialog(prop);
    return;
  }

  if (prop.type === 'signCheck') {
    const q = GAME.quests[prop.questId];
    if (q && q.status === 'active') {
      q.signs = q.signs || {};
      if (!q.signs[prop.signId]) {
        q.signs[prop.signId] = true;
        q.progress = Object.keys(q.signs).length;
        q.objective = `Проверить дорожные знаки (${q.progress}/${q.target})`;
        if (q.progress >= q.target) { q.status = 'ready'; q.objective = 'Вернитесь к инженеру Свете'; }
        Audio.pickup();
        ui.showToast({ label: 'Проверено', title: prop.name, desc: q.status === 'ready' ? 'Все знаки проверены!' : `Проверено ${q.progress}/${q.target}`, type: '' });
        syncHud(); persistSave();
      }
    } else {
      Audio.interact();
    }
    openPropDialog(prop);
    return;
  }

  if (prop.type === 'questItem') {
    const q = GAME.quests[prop.questId];
    if (!q || q.status !== 'active') { Audio.interact(); openPropDialog(prop); return; }

    // collectible (market)
    if (prop.collectKey) {
      q.collectibles = q.collectibles || {};
      if (!q.collectibles[prop.collectKey]) {
        q.collectibles[prop.collectKey] = true;
        q.progress = (q.collectibles.apples ? 1 : 0) + (q.collectibles.water ? 1 : 0);
        q.objective = `Собрать ингредиенты (${q.progress}/${q.target})`;
        prop.collected = true;
        if (q.progress >= q.target) { q.status = 'ready'; q.objective = 'Вернитесь к Марине'; }
        Audio.pickup();
        ui.showToast({ label: 'Предмет получен', title: prop.name, desc: q.status === 'ready' ? 'Все ингредиенты собраны!' : `Собрано ${q.progress}/${q.target}`, type: '' });
        showFloatingText(GAME.player.x + DRAW_TILE/2, GAME.player.y - 10, `+ ${prop.name}`, '#ffe08a');
        syncHud(); persistSave();
      }
      return;
    }

    // normal pickup quest item
    prop.collected = true;
    q.progress = Math.min(q.target, q.progress + 1);
    if (q.progress >= q.target) {
      q.status = 'ready';
      // tailor objective
      if (q.id === 'q1_find_scarf') q.objective = 'Вернитесь к бабушке Розе';
      else if (q.id === 'q2_regulator') q.objective = 'Вернитесь к регулировщику Олегу';
      else if (q.id === 'q2_artist') q.objective = 'Вернитесь к художнику Денису';
      else if (q.id === 'q3_mayor') q.objective = 'Вернитесь к мэру Виктору';
      else if (q.id === 'q3_cat') q.objective = 'Вернитесь к Тиму';
      else q.objective = 'Вернитесь к заказчику';
    }
    Audio.pickup();
    ui.showToast({ label: 'Предмет найден', title: prop.name, desc: q.status === 'ready' ? 'Можно возвращаться!' : 'Продолжайте поиск.', type: '' });
    showFloatingText(GAME.player.x + DRAW_TILE/2, GAME.player.y - 10, `+ ${prop.name}`, '#ffe08a');
    syncHud(); persistSave();
    return;
  }

  Audio.interact();
  openPropDialog(prop);
}

function openPropDialog(prop, extraLine = null) {
  const text = extraLine ? `${prop.text}\n\n${extraLine}` : prop.text;
  ui.openDialogue({
    name: prop.name,
    role: 'Осмотр',
    text,
    choices: [{ label: 'Понятно', next: null }],
    portraitEmoji: prop.type === 'bench' ? '🪑' : prop.type === 'bin' ? '🗑️' : prop.type === 'secret' ? '✨' : prop.type === 'soda' ? '🥤' : prop.type === 'fountain' ? '⛲' : prop.type === 'signCheck' ? '🚸' : '📦'
  });
}

function syncHud() {
  if (!GAME.level) return;
  const q = getActiveQuestForHUD(GAME.quests, GAME.level.id);
  const counts = countLevelDone(GAME.quests, GAME.level.id);
  ui.setHUD({
    chapter: `Глава ${GAME.level.chapter}`,
    levelName: GAME.level.name,
    questText: q.hudText,
    questsDone: counts.done,
    questsTotal: counts.total,
    time: formatTime(GAME.levelElapsed * 1000)
  });
}

function openJournal() {
  if (GAME.state !== 'playing') return;
  const qs = getLevelQuests(GAME.quests, GAME.level.id);
  ui.openJournal(qs, GAME.level.name);
  Audio.interact();
}
function closeJournal() { ui.closeJournal(); }
function openAchievements() {
  const list = ACHIEVEMENTS.map(a => ({ ...a, _unlocked: GAME.achievements.isUnlocked(a.id) }));
  ui.openAchievements(list, (id) => GAME.achievements.getProgress(id));
  Audio.interact();
}
function closeAchievements() { ui.closeAchievements(); }

function checkLevelCompletion() {
  if (!GAME.level) return;
  const levelId = GAME.level.id;
  if (!isLevelComplete(GAME.quests, levelId)) return;
  if (GAME.completedLevels[levelId]) return; // already completed

  GAME.completedLevels[levelId] = true;
  GAME.levelTimes[levelId] = GAME.levelElapsed;

  // speedrunner achievement
  if (GAME.levelElapsed <= 120) {
    GAME.achievements.inc('speedrunLevels', 1);
  }

  persistSave();

  // show completion screen after a short delay so last dialog/toast can be seen
  setTimeout(() => {
    if (GAME.state !== 'playing') return;
    GAME.state = 'levelComplete';
    const counts = countLevelDone(GAME.quests, levelId);
    const secretsInLevel = (GAME.level.props || []).filter(p => p.type === 'secret' || p.type === 'bench' || p.type === 'bin').length;
    const secretsFoundInLevel = (GAME.level.props || []).filter(p => (p.type === 'secret' || p.type === 'bench' || p.type === 'bin') && GAME.achievements.isPropInspected(p.id)).length;
    ui.showHUD(false);
    ui.showInteractionHint(false);
    ui.showLevelCompleteScreen(GAME.level, {
      questsDone: counts.done,
      questsTotal: counts.total,
      time: formatTime(GAME.levelElapsed * 1000),
      secrets: `${secretsFoundInLevel}/${secretsInLevel}`
    });
    Audio.questComplete();
  }, 600);
}

function showFinalScreen() {
  GAME.state = 'gameComplete';
  const total = countTotalDone(GAME.quests);
  const achUnlocked = ACHIEVEMENTS.filter(a => GAME.achievements.isUnlocked(a.id)).length;
  const secretsTotal = GAME.levels.reduce((sum, l) => sum + (l.props || []).filter(p => p.type === 'secret' || p.type === 'bench' || p.type === 'bin').length, 0);
  const secretsFound = GAME.achievements.stats.secretsFound || 0;
  ui.showHUD(false);
  ui.showFinalScreen({
    questsDone: total.done,
    questsTotal: total.total,
    achievements: `${achUnlocked}/${ACHIEVEMENTS.length}`,
    secrets: `${secretsFound}/${secretsTotal}`
  });
}

function render() {
  const r = GAME.renderer;
  if (!r || !GAME.map || !GAME.level) {
    // draw menu background
    if (r) {
      r.clear('#3f6a3f');
    }
    return;
  }

  r.clear('#5a8c4a');
  const map = GAME.map;
  const level = GAME.level;

  // camera follow player
  const center = GAME.player.getCenter();
  r.setCamera(center.x, center.y, map.pixelWidth, map.pixelHeight);

  // draw base tiles
  const startCol = Math.floor(r.camera.x / DRAW_TILE) - 1;
  const endCol = Math.floor((r.camera.x + r.width) / DRAW_TILE) + 1;
  const startRow = Math.floor(r.camera.y / DRAW_TILE) - 1;
  const endRow = Math.floor((r.camera.y + r.height) / DRAW_TILE) + 1;

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      if (col < 0 || row < 0 || col >= map.width || row >= map.height) continue;
      const base = map.getBase(col, row);
      r.drawTile(base, col * DRAW_TILE, row * DRAW_TILE);
    }
  }

  // draw overlay tiles (buildings/props baked into map)
  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      if (col < 0 || row < 0 || col >= map.width || row >= map.height) continue;
      const ov = map.getOverlay(col, row);
      if (ov) r.drawTile(ov, col * DRAW_TILE, row * DRAW_TILE);
    }
  }

  // draw quest item markers / props indicators (for visible quest items)
  for (const prop of GAME.props) {
    if (prop.collected) continue;
    if (!isPropVisible(prop)) continue;
    if (prop.type === 'questItem') {
      const wx = prop.x * DRAW_TILE + DRAW_TILE / 2;
      const wy = prop.y * DRAW_TILE - 6 + Math.sin(performance.now() / 250) * 3;
      r.drawBubble(wx, wy, '!', { bg: 'rgba(240,200,60,0.95)', color: '#4a3200' });
    } else if (prop.type === 'signCheck') {
      const wx = prop.x * DRAW_TILE + DRAW_TILE / 2;
      const wy = prop.y * DRAW_TILE - 6 + Math.sin(performance.now() / 250) * 3;
      r.drawBubble(wx, wy, '?', { bg: 'rgba(160,160,160,0.92)', color: '#fff' });
    } else if (prop.type === 'secret' && !GAME.achievements.isPropInspected(prop.id)) {
      // subtle sparkle
      const wx = prop.x * DRAW_TILE + DRAW_TILE / 2;
      const wy = prop.y * DRAW_TILE + 6 + Math.sin(performance.now() / 300) * 2;
      r.drawText('✦', wx, wy, { font: '16px sans-serif', color: 'rgba(255,255,180,0.85)', stroke: 'rgba(0,0,0,0.25)', strokeWidth: 2 });
    }
  }

  // collect drawable entities for Y-sorting
  const drawables = [];

  // player
  drawables.push({ y: GAME.player.getHitbox().y + GAME.player.getHitbox().h, draw: () => GAME.player.draw(r) });

  // npcs
  for (const n of GAME.npcs) {
    drawables.push({ y: n.py + DRAW_TILE - 6, draw: () => drawNpc(n, r) });
  }

  // pedestrians
  for (const p of GAME.pedestrians) {
    drawables.push({ y: p.y + DRAW_TILE - 6, draw: () => drawPedestrian(p, r) });
  }

  // cars
  for (const c of GAME.cars) {
    const b = getCarBounds(c);
    drawables.push({ y: b.y + b.h, draw: () => drawCar(c, r) });
  }

  drawables.sort((a,b) => a.y - b.y);
  for (const d of drawables) d.draw();

  // interaction hint marker above target
  if (GAME.interactTarget && GAME.state === 'playing' && !ui.isModalOpen()) {
    const t = GAME.interactTarget;
    let wx, wy;
    if (t.kind === 'npc') { wx = t.npc.px + DRAW_TILE/2; wy = t.npc.py - 8; }
    else { wx = t.prop.x * DRAW_TILE + DRAW_TILE/2; wy = t.prop.y * DRAW_TILE - 8; }
    const bob = Math.sin(performance.now() / 180) * 2;
    r.drawBubble(wx, wy + bob, 'E', { bg: 'rgba(40,30,18,0.92)', color: '#ffe8a0' });
  }

  // NPC quest markers
  for (const n of GAME.npcs) {
    const marker = getNpcMarker(n);
    if (!marker) continue;
    const wx = n.px + DRAW_TILE/2;
    const wy = n.py - 10 + Math.sin(performance.now() / 220) * 2;
    r.drawBubble(wx, wy, marker.text, { bg: marker.bg, color: marker.color });
  }

  // floating texts
  updateAndDrawFloatingTexts(r);

  // vignette / subtle overlay
  // (skip for simplicity/perf)
}

function drawNpc(n, r) {
  // shadow
  const ctx = r.ctx;
  const sx = n.px + DRAW_TILE / 2;
  const sy = n.py + DRAW_TILE - 4;
  const screen = r.worldToScreen(sx, sy);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(screen.x, screen.y, 11, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  r.drawTile(n.sprite, n.px, n.py);
}

function drawPedestrian(p, r) {
  const ctx = r.ctx;
  const sx = p.x + DRAW_TILE / 2;
  const sy = p.y + DRAW_TILE - 4;
  const screen = r.worldToScreen(sx, sy);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(screen.x, screen.y, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  r.drawTile(p.sprite, p.x, p.y);
}

function drawCar(c, r) {
  // draw a simple composed car using tiles from the pack
  // We'll use the car sprite tiles depending on direction/kind.
  const ctx = r.ctx;
  const b = getCarBounds(c);
  const screen = r.worldToScreen(b.x + b.w/2, b.y + b.h - 2);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(screen.x, screen.y, b.w/2 - 4, 5, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();

  if (c.axis === 'x') {
    // draw a horizontal car as 2 tiles side by side using available side tiles
    // Use car side tiles (447-452) as approximation; tint by kind via overlay
    const baseTile = c.kind === 'red' ? 474 : 420; // use vertical car sprites as fallback
    // Better: compose from side sprites
    const t1 = c.kind === 'red' ? 447 : 450;
    const t2 = c.kind === 'red' ? 448 : 451;
    const t3 = c.kind === 'red' ? 449 : 452;
    // draw 2 tiles wide
    r.drawTile(t1, c.x, c.y);
    r.drawTile(t2, c.x + DRAW_TILE, c.y);
    // small direction indicator (headlights) - draw a tiny rect
    const dirScreen = r.worldToScreen(c.dir === 'right' ? c.x + DRAW_TILE*2 - 6 : c.x + 2, c.y + 18);
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,180,0.9)';
    ctx.fillRect(dirScreen.x, dirScreen.y, 4, 6);
    ctx.restore();
  } else {
    // vertical car: 3 tiles stacked look exists in pack (420-422 etc)
    const top = c.kind === 'red' ? (c.dir === 'down' ? 477 : 474) : (c.dir === 'down' ? 423 : 420);
    const mid = c.kind === 'red' ? (c.dir === 'down' ? 478 : 475) : (c.dir === 'down' ? 424 : 421);
    const bot = c.kind === 'red' ? (c.dir === 'down' ? 479 : 476) : (c.dir === 'down' ? 425 : 422);
    r.drawTile(top, c.x, c.y);
    r.drawTile(mid, c.x, c.y + DRAW_TILE * 0.75);
    r.drawTile(bot, c.x, c.y + DRAW_TILE * 1.5);
  }
}

function getNpcMarker(n) {
  // determine marker based on quest state
  const qState = GAME.quests;
  const check = (qid) => qState[qid];
  const q1 = check('q1_find_scarf');
  const q1d = check('q1_delivery');
  const q1s = check('q1_soda');
  const q2r = check('q2_regulator');
  const q2m = check('q2_market');
  const q2a = check('q2_artist');
  const q2k = check('q2_kid');
  const q3m = check('q3_mayor');
  const q3d = check('q3_delivery');
  const q3s = check('q3_signs');
  const q3c = check('q3_cat');
  const q3f = check('q3_final');

  function markerFor(q) {
    if (!q) return null;
    if (q.status === 'available') return { text:'!', bg:'rgba(245,210,60,0.95)', color:'#5a3a00' };
    if (q.status === 'active') return { text:'?', bg:'rgba(170,170,170,0.92)', color:'#fff' };
    if (q.status === 'ready') return { text:'?', bg:'rgba(100,200,100,0.95)', color:'#103a10' };
    return null;
  }

  if (n.id === 'grandma') return markerFor(q1);
  if (n.id === 'courier') return markerFor(q1d);
  if (n.id === 'maxim') return (q1d && q1d.status === 'active') ? {text:'?', bg:'rgba(100,200,100,0.95)', color:'#103a10'} : null;
  if (n.id === 'mechanic') return markerFor(q1s);

  if (n.id === 'regulator') return markerFor(q2r);
  if (n.id === 'seller') return markerFor(q2m);
  if (n.id === 'artist') return markerFor(q2a);
  if (n.id === 'lostkid') {
    if (q2k && q2k.status === 'available') return { text:'!', bg:'rgba(245,210,60,0.95)', color:'#5a3a00' };
    if (q2k && q2k.status === 'active' && q2k._found) return { text:'?', bg:'rgba(100,200,100,0.95)', color:'#103a10' };
    if (q2k && q2k.status === 'active') return { text:'?', bg:'rgba(170,170,170,0.92)', color:'#fff' };
    if (q2k && q2k.status === 'ready') return { text:'?', bg:'rgba(100,200,100,0.95)', color:'#103a10' };
    return null;
  }
  if (n.id === 'sofia') {
    if (q2k && q2k.status === 'active' && !q2k._found) return { text:'!', bg:'rgba(245,210,60,0.95)', color:'#5a3a00' };
    return null;
  }

  if (n.id === 'mayor') return markerFor(q3m);
  if (n.id === 'courier2') return markerFor(q3d);
  if (n.id === 'engineer') return markerFor(q3s);
  if (n.id === 'lostcat') return markerFor(q3c);
  if (n.id === 'oldfriend' || n.id === 'oldfriend2') {
    if (q3f && q3f.status !== 'done' && !q3f._metFriends) return { text:'!', bg:'rgba(245,210,60,0.95)', color:'#5a3a00' };
    return null;
  }
  return null;
}

function updateAndDrawFloatingTexts(r) {
  const dt = 1/60;
  for (let i = GAME.floatingTexts.length - 1; i >= 0; i--) {
    const f = GAME.floatingTexts[i];
    f.life -= dt;
    f.y -= 18 * dt;
    if (f.life <= 0) { GAME.floatingTexts.splice(i,1); continue; }
    const alpha = clamp(f.life / 0.4, 0, 1);
    r.ctx.save();
    r.ctx.globalAlpha = alpha;
    r.drawText(f.text, f.x, f.y, { font: 'bold 13px "Trebuchet MS", sans-serif', color: f.color, stroke: 'rgba(0,0,0,0.6)', strokeWidth: 3 });
    r.ctx.restore();
  }
}

// Start the game
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => boot());
} else {
  boot();
}
