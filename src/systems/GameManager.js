export class GameManager {
  constructor(game) {
    this.game = game;

    // Player stats
    this.level = 1;
    this.xp = 0;
    this.xpPerLevel = 100;
    this.coins = 0;
    this.hp = 100;
    this.maxHp = 100;

    // Skins system
    this.skins = [
      { id: 'default', name: 'البنفسجي', rarity: 'Common', color: '#8957FF', price: 0, unlocked: true, icon: '🟣' },
      { id: 'cosmic', name: 'الكوني', rarity: 'Rare', color: '#43B9FF', price: 500, unlocked: false, icon: '🔵' },
      { id: 'golden', name: 'الذهبي', rarity: 'Epic', color: '#FFC857', price: 1500, unlocked: false, icon: '🟡' },
      { id: 'neon', name: 'النéon', rarity: 'Legendary', color: '#00FF88', price: 5000, unlocked: false, icon: '🟢' },
      { id: 'void', name: 'الهاوية', rarity: 'Mythical', color: '#FF00FF', price: 15000, unlocked: false, icon: '🟣' },
      { id: 'soma', name: 'سوما الأسطوري', rarity: 'Exclusive', color: '#FFD700', price: 0, unlocked: false, icon: '👑' },
    ];
    this.unlockedSkins = [true, false, false, false, false, false];
    this.currentSkin = 0;

    // Developer messages per level
    this.devMessages = [
      null, // level 0
      "سوما، كل خطوة جديدة في رحلتك تستحق الاحتفال. أتمنى أن تكون أيامك جميلة دائمًا.",
      "وصلتِ إلى أول تحدٍ كبير! أنا فخور بكل تقدم تحققينه، استمري يا سوما.",
      "عشرة مستويات من المغامرة! أتمنى أن تظل ابتسامتك أجمل مكافأة في هذه الرحلة.",
      "العالم أكبر مما تتخيلين، وهناك دائمًا شيء جميل ينتظرك في الطريق.",
      "هذه ليست نهاية الرحلة يا سوما، إنها بداية فصل جديد من المغامرات.",
      "أنا أحبك جداً يا سوما 🌚♥",
      "أنت أغلى كوكب في قلبي يا سوما ✨",
      "سوما، أنت نجمتي المفضلة 🌟♥",
      "كل مستوى تصل إليه يفخر بي يا سوما 👑",
    ];
    this.discoveredMessages = new Set();

    // Boss messages
    this.bossMessages = [
      null,
      null,
      null,
      null,
      "سوما، لقد هزمتي الزعيم الأول! أنت أقوى مما تتصورين 🌟♥",
      null,
      null,
      null,
      null,
      "سوما، الزعيم الثاني يضعف أمام إصرارك! أنا فخور بك كثيراً 🌚♥",
    ];

    // Missions
    this.missions = [
      { id: 'move_100', name: 'امشي 100 متر', description: 'تحرك لمسافة 100 متر في العالم', type: 'explore', target: 100, progress: 0, reward: { xp: 50, coins: 30 }, completed: false, claimed: false },
      { id: 'collect_5', name: 'اجمع 5 عملات', description: 'اجمع 5 عملات كونية من العالم', type: 'collect', target: 5, progress: 0, reward: { xp: 100, coins: 50 }, completed: false, claimed: false },
      { id: 'level_5', name: 'انطلقي للمستوى 5', description: 'اصلي للمستوى الخامس لمواجهة أول زعيم', type: 'level', target: 5, progress: 1, reward: { xp: 200, coins: 100 }, completed: false, claimed: false },
      { id: 'daily', name: 'مكافأة يومية', description: 'ارجعي غداً للحصول على المكافأة اليومية', type: 'daily', target: 1, progress: 0, reward: { xp: 100, coins: 100 }, completed: false, claimed: false },
    ];

    // Achievements
    this.achievements = [
      { id: 'first_step', name: 'خطوة أولى', description: 'ابدئي رحلتك في كوكب سوما', icon: '👣', unlocked: false },
      { id: 'level_5', name: 'المستوى الخامس', description: 'انطلقي للمستوى الخامس', icon: '⭐', unlocked: false },
      { id: 'level_10', name: 'المستوى العاشر', description: 'انطلقي للمستوى العاشر', icon: '🌟', unlocked: false },
      { id: 'boss_1', name: 'قاهر الزعيم الأول', description: 'هزيمتي الزعيم الأول', icon: '👑', unlocked: false },
      { id: 'collector', name: 'جامع العملات', description: 'اجمعي 100 عملة', icon: '🪙', unlocked: false },
    ];

    // Opened areas
    this.openedAreas = {
      start: true,
      forest: false,
      castle: false,
      cave: false,
      bossArena: false,
    };

    // Boss progress
    this.bossProgress = {
      currentBoss: null,
      bossHp: 0,
      bossMaxHp: 0,
      defeated: 0,
      inBattle: false,
    };

    // Daily reward
    this.dailyRewardDate = null;

    // Movement tracking
    this.distanceMoved = 0;
    this.lastPlayerPos = null;

    // Boss reference
    this.bossSystem = null;
  }

  setBossSystem(bossSystem) {
    this.bossSystem = bossSystem;
  }

  addXP(amount, reason = '') {
    this.xp += amount;
    const newLevel = this.calculateLevelFromXP(this.xp);
    let leveledUp = false;

    while (newLevel > this.level) {
      this.level++;
      leveledUp = true;
      this.coins += this.level * 10;
      this.hp = this.maxHp;
      this.unlockSkinByLevel(this.level);
      this.checkAchievements();
    }

    // Discover message for this level
    if (this.devMessages[this.level] && !this.discoveredMessages.has(this.level)) {
      this.discoveredMessages.add(this.level);
      this.game.ui.showDevMessage(this.devMessages[this.level]);
    }

    // Boss every 5 levels
    if (leveledUp && this.level % 5 === 0 && this.level > 0) {
      this.bossSystem?.spawn(this.level / 5);
    }

    this.game.ui.updateHUD();
    this.game.saveSystem.save();

    return { leveledUp, newLevel: this.level, xp: this.xp };
  }

  calculateLevelFromXP(xp) {
    let level = 1;
    let xpNeeded = 100;
    let remaining = xp;
    while (remaining >= xpNeeded) {
      remaining -= xpNeeded;
      level++;
      xpNeeded = Math.floor(100 * Math.pow(1.5, level - 1));
    }
    return level;
  }

  getXPForNextLevel() {
    return Math.floor(100 * Math.pow(1.5, this.level - 1));
  }

  getXPProgress() {
    const xpForCurrent = this.getXPForPreviousLevel();
    const xpForNext = this.getXPForNextLevel();
    const current = this.xp - xpForCurrent;
    const needed = xpForNext - xpForCurrent;
    return { current, needed, percent: Math.min(100, (current / needed) * 100) };
  }

  getXPForPreviousLevel() {
    let xp = 0;
    let needed = 100;
    for (let l = 1; l < this.level; l++) {
      xp += needed;
      needed = Math.floor(100 * Math.pow(1.5, l));
    }
    return xp;
  }

  addCoins(amount) {
    this.coins += amount;
    this.checkAchievements();
    this.game.ui.updateHUD();
    this.game.saveSystem.save();
  }

  spendCoins(amount) {
    if (this.coins >= amount) {
      this.coins -= amount;
      this.game.ui.updateHUD();
      this.game.saveSystem.save();
      return true;
    }
    return false;
  }

  unlockSkinByLevel(level) {
    // Auto-unlock skins at certain levels
    if (level >= 3) this.unlockedSkins[1] = true;
    if (level >= 5) this.unlockedSkins[2] = true;
    if (level >= 7) this.unlockedSkins[3] = true;
    if (level >= 10) this.unlockedSkins[4] = true;
    if (level >= 15) this.unlockedSkins[5] = true;
  }

  buySkin(index) {
    const skin = this.skins[index];
    if (this.unlockedSkins[index]) return { success: false, message: 'مفتوح بالفعل' };
    if (this.spendCoins(skin.price)) {
      this.unlockedSkins[index] = true;
      this.currentSkin = index;
      this.game.ui.refreshSkins();
      this.game.ui.updateHUD();
      this.game.saveSystem.save();
      return { success: true, message: `تم فتح سكن ${skin.name}!` };
    }
    return { success: false, message: 'لا توجد عملات كافية' };
  }

  equipSkin(index) {
    if (!this.unlockedSkins[index]) return false;
    this.currentSkin = index;
    this.game.ui.refreshSkins();
    this.game.ui.updateHUD();
    this.game.saveSystem.save();
    return true;
  }

  startBossBattle(bossIndex) {
    this.bossProgress.inBattle = true;
    this.bossProgress.currentBoss = bossIndex;
    const hp = 500 + (bossIndex * 300);
    this.bossProgress.bossHp = hp;
    this.bossProgress.bossMaxHp = hp;
    this.game.ui.showBossUI(true);
    this.game.ui.showDevMessage(this.bossMessages[this.level] || `سوما،واجهتي الزعيم ${bossIndex}! استعدي للمعركة! 💪`);
  }

  damageBoss(amount) {
    if (!this.bossProgress.inBattle) return;
    this.bossProgress.bossHp -= amount;
    if (this.bossProgress.bossHp <= 0) {
      this.defeatBoss();
    }
    this.game.ui.updateBossHP();
  }

  defeatBoss() {
    this.bossProgress.inBattle = false;
    this.bossProgress.defeated++;
    const rewardXP = 500 * this.bossProgress.currentBoss;
    const rewardCoins = 200 * this.bossProgress.currentBoss;
    this.addXP(rewardXP, 'boss');
    this.addCoins(rewardCoins);
    this.unlockSkinByLevel(this.level);
    this.openedAreas.bossArena = true;

    this.game.ui.showBossUI(false);
    this.bossSystem?.hideBossUI();
    this.game.ui.showDevMessage(this.bossMessages[this.level] || `سوما، لقد هزمت الزعيم! أنا فurcht بك جداً 🌚♥`);
    this.game.ui.showVictoryScreen(rewardXP, rewardCoins);
    this.game.saveSystem.save();
  }

  checkAchievements() {
    for (const ach of this.achievements) {
      if (ach.unlocked) continue;
      let unlocked = false;
      switch (ach.id) {
        case 'first_step': unlocked = this.level >= 1; break;
        case 'level_5': unlocked = this.level >= 5; break;
        case 'level_10': unlocked = this.level >= 10; break;
        case 'boss_1': unlocked = this.bossProgress.defeated >= 1; break;
        case 'collector': unlocked = this.coins >= 100; break;
      }
      if (unlocked) {
        ach.unlocked = true;
        this.game.ui.showAchievementUnlocked(ach);
        this.addXP(50, 'achievement');
      }
    }
  }

  claimMission(missionId) {
    const mission = this.missions.find(m => m.id === missionId);
    if (!mission || mission.completed || mission.claimed) return false;
    mission.claimed = true;
    this.addXP(mission.reward.xp);
    this.addCoins(mission.reward.coins);
    this.game.ui.showMessage(`تم استلام المكافأة! +${mission.reward.xp} XP`);
    return true;
  }

  updateMissionProgress(missionId, amount) {
    const mission = this.missions.find(m => m.id === missionId);
    if (!mission || mission.completed) return;
    mission.progress += amount;
    if (mission.progress >= mission.target) {
      mission.completed = true;
      this.game.ui.showMissionCompleted(mission);
    }
  }

  claimDailyReward() {
    const today = new Date().toDateString();
    if (this.dailyRewardDate === today) return false;
    this.dailyRewardDate = today;
    this.addXP(100);
    this.addCoins(100);
    this.game.ui.showMessage('مكافأة يومية! +100 XP +100 عملة 🎁');
    this.game.saveSystem.save();
    return true;
  }
}
