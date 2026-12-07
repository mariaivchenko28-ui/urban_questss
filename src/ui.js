export function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class UI {
  constructor() {
    this.hud = document.getElementById('hud');
    this.hudChapter = document.getElementById('hud-chapter');
    this.hudLevelName = document.getElementById('hud-level-name');
    this.hudQuest = document.getElementById('hud-quest');
    this.hudQuestsCount = document.getElementById('hud-quests-count');
    this.hudTime = document.getElementById('hud-time');

    this.interactionHint = document.getElementById('interaction-hint');
    this.interactionHintText = document.getElementById('interaction-hint-text');

    this.dialogue = document.getElementById('dialogue');
    this.dialogueName = document.getElementById('dialogue-name');
    this.dialogueRole = document.getElementById('dialogue-role');
    this.dialogueText = document.getElementById('dialogue-text');
    this.dialogueChoices = document.getElementById('dialogue-choices');
    this.dialoguePortrait = document.getElementById('dialogue-portrait');

    this.journal = document.getElementById('journal');
    this.journalList = document.getElementById('journal-list');
    this.journalSub = document.getElementById('journal-sub');
    this.journalClose = document.getElementById('journal-close');

    this.achievements = document.getElementById('achievements');
    this.achievementsList = document.getElementById('achievements-list');
    this.achievementsSub = document.getElementById('achievements-sub');
    this.achievementsClose = document.getElementById('achievements-close');

    this.toastContainer = document.getElementById('toast-container');

    this.menu = document.getElementById('menu');
    this.chapterScreen = document.getElementById('chapter-screen');
    this.levelComplete = document.getElementById('level-complete');
    this.gameComplete = document.getElementById('game-complete');

    this.chapterBadge = document.getElementById('chapter-badge');
    this.chapterTitle = document.getElementById('chapter-title');
    this.chapterDesc = document.getElementById('chapter-desc');
    this.chapterObjectives = document.getElementById('chapter-objectives');

    this.completeTitle = document.getElementById('complete-title');
    this.completeDesc = document.getElementById('complete-desc');
    this.completeStats = document.getElementById('complete-stats');
    this.finalStats = document.getElementById('final-stats');

    this.btnNewGame = document.getElementById('btn-new-game');
    this.btnContinue = document.getElementById('btn-continue');
    this.btnStartChapter = document.getElementById('btn-start-chapter');
    this.btnNextChapter = document.getElementById('btn-next-chapter');
    this.btnReplay = document.getElementById('btn-replay');
    this.btnPlayAgain = document.getElementById('btn-play-again');
    this.btnFinalAchievements = document.getElementById('btn-final-achievements');

    this.onChoice = null;
    this.dialogueOpen = false;
    this.journalOpen = false;
    this.achievementsOpen = false;
  }

  showHUD(show) { this.hud.classList.toggle('hidden', !show); }

  setHUD({ chapter, levelName, questText, questsDone, questsTotal, time }) {
    if (chapter) this.hudChapter.textContent = chapter;
    if (levelName) this.hudLevelName.textContent = levelName;
    if (questText !== undefined) this.hudQuest.textContent = questText;
    if (questsDone !== undefined && questsTotal !== undefined) this.hudQuestsCount.textContent = `${questsDone}/${questsTotal}`;
    if (time !== undefined) this.hudTime.textContent = time;
  }

  showInteractionHint(show, text = 'Поговорить') {
    this.interactionHint.classList.toggle('hidden', !show);
    if (show) this.interactionHintText.textContent = text;
  }

  openDialogue({ name, role, text, choices, portraitColor = '#d8c8a0', portraitEmoji = '🙂' }) {
    this.dialogueName.textContent = name;
    this.dialogueRole.textContent = role || '';
    this.dialogueText.textContent = text;
    this.dialoguePortrait.innerHTML = '';
    this.dialoguePortrait.style.background = portraitColor;
    this.dialoguePortrait.textContent = portraitEmoji;

    this.dialogueChoices.innerHTML = '';
    choices.forEach((choice, i) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = `<span class="choice-key">${i + 1}.</span>${esc(choice.label)}`;
      btn.addEventListener('click', () => {
        if (this.onChoice) this.onChoice(i, choice);
      });
      this.dialogueChoices.appendChild(btn);
    });

    this.dialogue.classList.remove('hidden');
    this.dialogueOpen = true;
  }

  closeDialogue() {
    this.dialogue.classList.add('hidden');
    this.dialogueOpen = false;
    this.dialogueChoices.innerHTML = '';
  }

  isDialogueOpen() { return this.dialogueOpen; }
  isJournalOpen() { return this.journalOpen; }
  isAchievementsOpen() { return this.achievementsOpen; }
  isModalOpen() { return this.dialogueOpen || this.journalOpen || this.achievementsOpen; }

  openJournal(quests, levelName) {
    this.journalSub.textContent = levelName || '';
    this.journalList.innerHTML = '';
    if (!quests.length) {
      this.journalList.innerHTML = '<div class="empty-state">Пока заданий нет.</div>';
    } else {
      for (const q of quests) {
        const status = q.status === 'done' ? 'done' : (q.status === 'active' || q.status === 'ready') ? 'active' : 'locked';
        const statusLabel = q.status === 'done' ? 'Выполнено' : q.status === 'ready' ? 'Сдать' : q.status === 'active' ? 'В процессе' : 'Доступно';
        const item = document.createElement('div');
        item.className = 'quest-item';
        item.innerHTML = `
          <div class="quest-item-header">
            <div class="quest-item-title">${esc(q.title)}</div>
            <div class="quest-badge ${status}">${statusLabel}</div>
          </div>
          <div class="quest-item-desc">${esc(q.desc)}</div>
          <div class="quest-item-progress">${esc(q.objective)}</div>
        `;
        this.journalList.appendChild(item);
      }
    }
    this.journal.classList.remove('hidden');
    this.journalOpen = true;
  }

  closeJournal() {
    this.journal.classList.add('hidden');
    this.journalOpen = false;
  }

  openAchievements(achievements, progressFn) {
    this.achievementsList.innerHTML = '';
    for (const a of achievements) {
      const p = progressFn(a.id);
      const unlocked = p.current >= p.target && p.target > 0 ? true : false;
      // use actual unlocked state passed via progressFn? We'll pass object instead.
      const card = document.createElement('div');
      const isUnlocked = !!a._unlocked;
      card.className = `ach-card ${isUnlocked ? 'unlocked' : 'locked'}`;
      const pct = p.target > 0 ? Math.min(100, Math.round((p.current / p.target) * 100)) : 0;
      card.innerHTML = `
        <div class="ach-icon">${a.icon}</div>
        <div class="ach-body">
          <div class="ach-title">${esc(a.title)}</div>
          <div class="ach-desc">${esc(a.desc)}</div>
          <div class="ach-progress-row">
            <div class="ach-bar"><div class="ach-bar-fill" style="width:${pct}%"></div></div>
            <div class="ach-progress-text">${p.current}/${p.target}</div>
          </div>
          <div class="ach-status">${isUnlocked ? 'Открыто' : 'Не открыто'}</div>
        </div>
      `;
      this.achievementsList.appendChild(card);
    }
    const unlockedCount = achievements.filter(a => a._unlocked).length;
    this.achievementsSub.textContent = `Открыто: ${unlockedCount} из ${achievements.length}. Прогресс сохраняется автоматически.`;
    this.achievements.classList.remove('hidden');
    this.achievementsOpen = true;
  }

  closeAchievements() {
    this.achievements.classList.add('hidden');
    this.achievementsOpen = false;
  }

  showToast({ label = 'Уведомление', title, desc = '', type = '' }) {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      <div class="toast-label">${esc(label)}</div>
      <div class="toast-title">${esc(title)}</div>
      ${desc ? `<div class="toast-desc">${esc(desc)}</div>` : ''}
    `;
    this.toastContainer.appendChild(el);
    setTimeout(() => { el.remove(); }, 3400);
  }

  showMenu(show) { this.menu.classList.toggle('hidden', !show); }
  showChapterScreen(show) { this.chapterScreen.classList.toggle('hidden', !show); }
  showLevelComplete(show) { this.levelComplete.classList.toggle('hidden', !show); }
  showGameComplete(show) { this.gameComplete.classList.toggle('hidden', !show); }

  setContinueEnabled(enabled) {
    this.btnContinue.disabled = !enabled;
    this.btnContinue.style.opacity = enabled ? '1' : '0.55';
  }

  showChapterIntro(level, quests) {
    this.chapterBadge.textContent = `Глава ${level.chapter}`;
    this.chapterTitle.textContent = level.name;
    this.chapterDesc.textContent = level.description;
    this.chapterObjectives.innerHTML = '<h3>Задания главы</h3>' +
      quests.map(q => `<div class="objective-row"><span class="dot">●</span><span>${esc(q.title)}</span></div>`).join('');
    this.showChapterScreen(true);
  }

  showLevelCompleteScreen(level, stats) {
    this.completeTitle.textContent = level.name;
    this.completeDesc.textContent = `Вы помогли жителям района «${level.name}». Город стал чуточку лучше.`;
    this.completeStats.innerHTML = `
      <div class="stat-card"><span class="stat-value">${stats.questsDone}/${stats.questsTotal}</span><span class="stat-label">Квесты</span></div>
      <div class="stat-card"><span class="stat-value">${stats.time}</span><span class="stat-label">Время</span></div>
      <div class="stat-card"><span class="stat-value">${stats.secrets}</span><span class="stat-label">Секреты</span></div>
    `;
    this.showLevelComplete(true);
  }

  showFinalScreen(stats) {
    this.finalStats.innerHTML = `
      <div class="stat-card"><span class="stat-value">${stats.questsDone}/${stats.questsTotal}</span><span class="stat-label">Квесты всего</span></div>
      <div class="stat-card"><span class="stat-value">${stats.achievements}</span><span class="stat-label">Ачивки</span></div>
      <div class="stat-card"><span class="stat-value">${stats.secrets}</span><span class="stat-label">Секреты</span></div>
    `;
    this.showGameComplete(true);
  }

  hideAllOverlays() {
    this.closeDialogue();
    this.closeJournal();
    this.closeAchievements();
    this.showChapterScreen(false);
    this.showLevelComplete(false);
    this.showGameComplete(false);
  }
}
