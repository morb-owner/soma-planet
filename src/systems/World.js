export class World {
  constructor(game) {
    this.game = game;
    this.scene = game.scene;
    this.collectibles = [];
    this.platforms = [];
    this.areas = {};
    this.bossArena = null;
  }

  build() {
    // Ground plane
    const ground = BABYLON.MeshBuilder.CreateGround('ground', { width: 200, height: 200, subdivisions: 50 }, this.scene);
    const groundMat = new BABYLON.StandardMaterial('groundMat', this.scene);
    groundMat.diffuseColor = new BABYLON.Color3(0.1, 0.12, 0.2);
    groundMat.specularColor = new BABYLON.Color3(0.1, 0.1, 0.2);
    ground.material = groundMat;
    ground.receiveShadows = true;

    // Create islands/platforms
    this.createIslands();

    // Create collectibles
    this.createCollectibles();

    // Create boss arena
    this.createBossArena();

    // Create decorative elements
    this.createDecorations();
  }

  createIslands() {
    const islandConfigs = [
      { name: 'start', x: 0, z: 0, size: 15, height: 0.5, color: [0.3, 0.5, 0.8] },
      { name: 'forest', x: 30, z: 20, size: 12, height: 1.0, color: [0.2, 0.6, 0.3] },
      { name: 'castle', x: -25, z: 30, size: 14, height: 1.5, color: [0.5, 0.4, 0.7] },
      { name: 'cave', x: 20, z: -30, size: 10, height: 0.8, color: [0.4, 0.3, 0.5] },
    ];

    for (const cfg of islandConfigs) {
      const island = BABYLON.MeshBuilder.CreateBox('island_' + cfg.name, {
        width: cfg.size,
        height: cfg.height,
        depth: cfg.size,
      }, this.scene);
      island.position = new BABYLON.Vector3(cfg.x, cfg.height / 2 - 0.1, cfg.z);

      const mat = new BABYLON.StandardMaterial('islandMat_' + cfg.name, this.scene);
      mat.diffuseColor = new BABYLON.Color3(cfg.color[0], cfg.color[1], cfg.color[2]);
      mat.specularColor = new BABYLON.Color3(0.2, 0.2, 0.3);
      island.material = mat;
      island.receiveShadows = true;

      this.areas[cfg.name] = { mesh: island, unlocked: cfg.name === 'start', config: cfg };
    }
  }

  createCollectibles() {
    for (let i = 0; i < 20; i++) {
      const x = (Math.random() - 0.5) * 80;
      const z = (Math.random() - 0.5) * 80;
      const coin = BABYLON.MeshBuilder.CreateSphere('coin_' + i, { diameter: 0.6, segments: 8 }, this.scene);
      coin.position = new BABYLON.Vector3(x, 1.5, z);

      const mat = new BABYLON.StandardMaterial('coinMat_' + i, this.scene);
      mat.diffuseColor = new BABYLON.Color3(1, 0.84, 0);
      mat.emissiveColor = new BABYLON.Color3(0.3, 0.25, 0);
      mat.specularColor = new BABYLON.Color3(1, 1, 0.5);
      coin.material = mat;

      // Floating animation
      const anim = new BABYLON.Animation('coinFloat', 'position.y', 30, BABYLON.Animation.ANIMATIONTYPE_FLOAT, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);
      const keys = [
        { frame: 0, value: 1.5 },
        { frame: 30, value: 2.0 },
        { frame: 60, value: 1.5 },
      ];
      anim.setKeys(keys);
      coin.animations.push(anim);
      this.scene.beginAnimation(coin, 0, 60, true);

      // Rotation
      coin.rotation.y = Math.random() * Math.PI * 2;
      const rotAnim = new BABYLON.Animation('coinRot', 'rotation.y', 30, BABYLON.Animation.ANIMATIONTYPE_FLOAT, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);
      rotAnim.setKeys([
        { frame: 0, value: coin.rotation.y },
        { frame: 60, value: coin.rotation.y + Math.PI * 2 },
      ]);
      coin.animations.push(rotAnim);
      this.scene.beginAnimation(coin, 0, 60, true, 1, null, true);

      this.collectibles.push(coin);
    }
  }

  createBossArena() {
    const arena = BABYLON.MeshBuilder.CreateCylinder('bossArena', { diameter: 30, height: 0.2, tessellation: 32 }, this.scene);
    arena.position = new BABYLON.Vector3(0, 0.1, -60);
    const mat = new BABYLON.StandardMaterial('arenaMat', this.scene);
    mat.diffuseColor = new BABYLON.Color3(0.3, 0.1, 0.4);
    mat.emissiveColor = new BABYLON.Color3(0.1, 0.05, 0.15);
    arena.material = mat;
    arena.receiveShadows = true;
    this.bossArena = arena;
  }

  createDecorations() {
    // Floating crystals
    for (let i = 0; i < 15; i++) {
      const x = (Math.random() - 0.5) * 60;
      const z = (Math.random() - 0.5) * 60;
      const crystal = BABYLON.MeshBuilder.CreatePolyhedron('crystal_' + i, { type: 1, size: 0.5 }, this.scene);
      crystal.position = new BABYLON.Vector3(x, 2 + Math.random() * 3, z);
      crystal.rotation = new BABYLON.Vector3(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);

      const mat = new BABYLON.StandardMaterial('crystalMat_' + i, this.scene);
      mat.diffuseColor = new BABYLON.Color3(0.3 + Math.random() * 0.7, 0.3 + Math.random() * 0.7, 1.0);
      mat.emissiveColor = new BABYLON.Color3(0.1, 0.1, 0.3);
      mat.specularColor = new BABYLON.Color3(1, 1, 1);
      crystal.material = mat;
      crystal.receiveShadows = true;

      // Float animation
      const anim = new BABYLON.Animation('crystalFloat', 'position.y', 30, BABYLON.Animation.ANIMATIONTYPE_FLOAT, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);
      const baseY = crystal.position.y;
      anim.setKeys([
        { frame: 0, value: baseY },
        { frame: 30, value: baseY + 0.5 },
        { frame: 60, value: baseY },
      ]);
      crystal.animations.push(anim);
      this.scene.beginAnimation(crystal, 0, 60, true);
    }
  }

  unlockArea(name) {
    if (this.areas[name]) {
      this.areas[name].unlocked = true;
    }
  }
}
