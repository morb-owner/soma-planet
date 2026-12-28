export class BossSystem {
  constructor(game) {
    this.game = game;
    this.scene = game.scene;
    this.bossMesh = null;
    this.bossHpBar = null;
    this.isActive = false;
    this.currentBossIndex = 0;
    this.bossHp = 0;
    this.bossMaxHp = 0;
  }

  spawn(bossIndex) {
    this.currentBossIndex = bossIndex;
    this.isActive = true;
    this.bossMaxHp = 500 + bossIndex * 300;
    this.bossHp = this.bossMaxHp;

    // Remove existing boss
    if (this.bossMesh) this.bossMesh.dispose();

    // Create boss mesh (larger, red/purple)
    this.bossMesh = BABYLON.MeshBuilder.CreateSphere('boss', { diameter: 2.5, segments: 24 }, this.scene);
    this.bossMesh.position = new BABYLON.Vector3(0, 1.25, -60);
    const bossMat = new BABYLON.StandardMaterial('bossMat', this.scene);
    bossMat.diffuseColor = new BABYLON.Color3(1, 0.2, 0.3);
    bossMat.emissiveColor = new BABYLON.Color3(0.5, 0, 0.1);
    this.bossMesh.material = bossMat;
    this.bossMesh.receiveShadows = true;

    // Boss health UI
    this.showBossUI();

    // Rotate boss
    const anim = new BABYLON.Animation('bossRot', 'rotation.y', 30, BABYLON.Animation.ANIMATIONTYPE_FLOAT, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);
    anim.setKeys([
      { frame: 0, value: 0 },
      { frame: 60, value: Math.PI * 2 },
    ]);
    this.bossMesh.animations.push(anim);
    this.scene.beginAnimation(this.bossMesh, 0, 60, true);

    // Floating
    const floatAnim = new BABYLON.Animation('bossFloat', 'position.y', 30, BABYLON.Animation.ANIMATIONTYPE_FLOAT, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);
    floatAnim.setKeys([
      { frame: 0, value: 1.25 },
      { frame: 30, value: 2.0 },
      { frame: 60, value: 1.25 },
    ]);
    this.bossMesh.animations.push(floatAnim);
    this.scene.beginAnimation(this.bossMesh, 0, 60, true);
  }

  damage(amount) {
    if (!this.isActive) return false;
    this.bossHp -= amount;
    if (this.bossHp <= 0) {
      this.bossHp = 0;
      this.defeat();
      return true;
    }
    this.updateBossHP();
    return false;
  }

  defeat() {
    this.isActive = false;
    this.updateBossHP();
    this.game.ui.showBossUI(false);
    this.game.saveSystem.save();
  }

  updateBossHP() {
    const bar = document.getElementById('bossHpFill');
    const label = document.getElementById('bossHpLabel');
    if (bar && label) {
      const pct = this.isActive ? (this.bossHp / this.bossMaxHp) * 100 : 0;
      bar.style.width = pct + '%';
      label.textContent = this.isActive ? `الزعيم ${this.currentBossIndex}` : '';
    }
  }

  showBossUI() {
    const container = document.getElementById('bossContainer');
    if (container) container.style.display = 'block';
    this.updateBossHP();
  }

  hideBossUI() {
    const container = document.getElementById('bossContainer');
    if (container) container.style.display = 'none';
  }
}
