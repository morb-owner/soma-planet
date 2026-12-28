export class SaveSystem {
  constructor(game) {
    this.game = game;
    this.storageKey = 'soma_planet_save_v1';
    this.autoSaveInterval = 30000; // 30 seconds
    this.lastAutoSave = 0;
  }

  init() {
    // Load saved data
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        this.applyData(data);
        console.log('SaveSystem: loaded saved game');
      } catch (e) {
        console.error('SaveSystem: failed to load save', e);
      }
    }

    // Auto-save loop
    setInterval(() => {
      if (Date.now() - this.lastAutoSave > this.autoSaveInterval) {
        this.save();
      }
    }, 5000);
  }

  applyData(data) {
    const gm = this.game.gameManager;
    if (data.level !== undefined) gm.level = data.level;
    if (data.xp !== undefined) gm.xp = data.xp;
    if (data.coins !== undefined) gm.coins = data.coins;
    if (data.hp !== undefined) gm.hp = data.hp;
    if (data.maxHp !== undefined) gm.maxHp = data.maxHp;
    if (data.unlockedSkins !== undefined) gm.unlockedSkins = data.unlockedSkins;
    if (data.currentSkin !== undefined) gm.currentSkin = data.currentSkin;
    if (data.discoveredMessages !== undefined) gm.discoveredMessages = data.discoveredMessages;
    if (data.missions !== undefined) gm.missions = data.missions;
    if (data.achievements !== undefined) gm.achievements = data.achievements;
    if (data.openedAreas !== undefined) gm.openedAreas = data.openedAreas;
    if (data.bossProgress !== undefined) gm.bossProgress = data.bossProgress;
    if (data.dailyRewardDate !== undefined) gm.dailyRewardDate = data.dailyRewardDate;

    // Update UI
    if (this.game.ui) {
      this.game.ui.updateHUD();
      this.game.ui.refreshSkins();
    }
  }

  save() {
    const gm = this.game.gameManager;
    const data = {
      level: gm.level,
      xp: gm.xp,
      coins: gm.coins,
      hp: gm.hp,
      maxHp: gm.maxHp,
      unlockedSkins: gm.unlockedSkins,
      currentSkin: gm.currentSkin,
      discoveredMessages: gm.discoveredMessages,
      missions: gm.missions,
      achievements: gm.achievements,
      openedAreas: gm.openedAreas,
      bossProgress: gm.bossProgress,
      dailyRewardDate: gm.dailyRewardDate,
      savedAt: Date.now(),
    };

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
      this.lastAutoSave = Date.now();
      console.log('SaveSystem: game saved');
    } catch (e) {
      console.error('SaveSystem: failed to save', e);
    }
  }

  reset() {
    localStorage.removeItem(this.storageKey);
    location.reload();
  }
}
