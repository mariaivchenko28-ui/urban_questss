export const ACHIEVEMENTS = [
  {
    id: 'first_step',
    title: 'Первый шаг',
    desc: 'Выполните первое задание.',
    icon: '👣',
    target: 1,
    stat: 'questsCompletedTotal',
  },
  {
    id: 'lawful_citizen',
    title: 'Законопослушный гражданин',
    desc: 'Перейдите дорогу строго по зебре 5 раз.',
    icon: '🚦',
    target: 5,
    stat: 'crosswalkCrossings',
  },
  {
    id: 'explorer',
    title: 'Исследователь',
    desc: 'Осмотрите все скамейки и урны в поисках секретов.',
    icon: '🔎',
    target: null, // computed from level data
    stat: 'secretsFound',
  },
  {
    id: 'jack_of_all_trades',
    title: 'Мастер на все руки',
    desc: 'Выполните все задания во всех районах.',
    icon: '🛠️',
    target: null, // computed from total quests
    stat: 'questsCompletedTotal',
  },
  {
    id: 'speedrunner',
    title: 'Спидраннер',
    desc: 'Закройте любой уровень быстрее 2 минут.',
    icon: '⏱️',
    target: 1,
    stat: 'speedrunLevels',
  },
];

const SAVE_KEY = 'urban_quests_save_v1';

export class AchievementManager {
  constructor() {
    this.unlocked = {}; // id -> timestamp
    this.stats = {
      questsCompletedTotal: 0,
      crosswalkCrossings: 0,
      secretsFound: 0,
      secretsTotal: 0,
      questsTotal: 0,
      speedrunLevels: 0,
      benchesInspected: 0,
      binsInspected: 0,
    };
    this.inspectedProps = {}; // propId -> true
    this.onUnlock = null; // callback(achievement)
    this._dirty = false;
  }

  bindTotals({ questsTotal, secretsTotal }) {
    if (questsTotal != null) this.stats.questsTotal = questsTotal;
    if (secretsTotal != null) this.stats.secretsTotal = secretsTotal;
  }

  getDef(id) { return ACHIEVEMENTS.find(a => a.id === id); }

  isUnlocked(id) { return !!this.unlocked[id]; }

  getProgress(id) {
    const def = this.getDef(id);
    if (!def) return { current: 0, target: 1, pct: 0 };
    let target = def.target;
    if (id === 'explorer') target = this.stats.secretsTotal || 0;
    if (id === 'jack_of_all_trades') target = this.stats.questsTotal || 0;
    let current = this.stats[def.stat] || 0;
    if (id === 'explorer') current = this.stats.secretsFound || 0;
    if (target <= 0) return { current, target: target || 0, pct: 0 };
    return { current: Math.min(current, target), target, pct: Math.min(1, current / target) };
  }

  unlock(id) {
    if (this.unlocked[id]) return false;
    const def = this.getDef(id);
    if (!def) return false;
    this.unlocked[id] = Date.now();
    this._dirty = true;
    if (this.onUnlock) this.onUnlock(def);
    return true;
  }

  check(id) {
    if (this.unlocked[id]) return false;
    const p = this.getProgress(id);
    if (p.target > 0 && p.current >= p.target) {
      return this.unlock(id);
    }
    return false;
  }

  inc(stat, amount = 1) {
    if (typeof this.stats[stat] !== 'number') this.stats[stat] = 0;
    this.stats[stat] += amount;
    this._dirty = true;
    // auto-check related achievements
    for (const a of ACHIEVEMENTS) {
      if (a.stat === stat) this.check(a.id);
    }
  }

  setStat(stat, value) {
    this.stats[stat] = value;
    this._dirty = true;
    for (const a of ACHIEVEMENTS) {
      if (a.stat === stat) this.check(a.id);
    }
  }

  markPropInspected(propId) {
    if (this.inspectedProps[propId]) return false;
    this.inspectedProps[propId] = true;
    this.stats.secretsFound = Object.keys(this.inspectedProps).length;
    this._dirty = true;
    this.check('explorer');
    return true;
  }

  isPropInspected(propId) { return !!this.inspectedProps[propId]; }

  export() {
    return {
      unlocked: this.unlocked,
      stats: this.stats,
      inspectedProps: this.inspectedProps,
    };
  }

  import(data) {
    if (!data) return;
    if (data.unlocked) this.unlocked = { ...data.unlocked };
    if (data.stats) this.stats = { ...this.stats, ...data.stats };
    if (data.inspectedProps) this.inspectedProps = { ...data.inspectedProps };
  }

  resetProgress() {
    this.unlocked = {};
    this.stats.questsCompletedTotal = 0;
    this.stats.crosswalkCrossings = 0;
    this.stats.secretsFound = 0;
    this.stats.speedrunLevels = 0;
    this.stats.benchesInspected = 0;
    this.stats.binsInspected = 0;
    this.inspectedProps = {};
    this._dirty = true;
  }
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeSave(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota/private mode
  }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
}
