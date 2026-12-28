export class MissionSystem {
  constructor(game) {
    this.game = game;
  }

  updateProgress(missionId, amount) {
    const gm = this.game.gameManager;
    const mission = gm.missions.find(m => m.id === missionId);
    if (!mission || mission.completed) return;
    mission.progress += amount;
    if (mission.progress >= mission.target) {
      mission.completed = true;
      this.game.ui.showMissionCompleted(mission);
    }
  }

  claim(missionId) {
    const gm = this.game.gameManager;
    const mission = gm.missions.find(m => m.id === missionId);
    if (!mission || mission.completed || mission.claimed) return false;
    mission.claimed = true;
    gm.addXP(mission.reward.xp);
    gm.addCoins(mission.reward.coins);
    this.game.ui.showMessage(`🎁 تم استلام مكافأة: ${mission.name}`);
    this.game.saveSystem.save();
    return true;
  }

  getAvailable() {
    return this.game.gameManager.missions.filter(m => !m.claimed);
  }

  getCompleted() {
    return this.game.gameManager.missions.filter(m => m.completed);
  }
}
