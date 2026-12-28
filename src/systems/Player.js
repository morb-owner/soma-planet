export class Player {
  constructor(game) {
    this.game = game;
    this.scene = game.scene;

    // Create player mesh (capsule for now)
    this.mesh = BABYLON.MeshBuilder.CreateCapsule('player', { height: 1.8, radius: 0.4 }, this.scene);
    this.mesh.position = new BABYLON.Vector3(0, 0.9, 0);

    // Material
    this.material = new BABYLON.StandardMaterial('playerMat', this.scene);
    this.material.diffuseColor = new BABYLON.Color3(0.5, 0.3, 1.0);
    this.material.emissiveColor = new BABYLON.Color3(0.15, 0.08, 0.3);
    this.mesh.material = this.material;

    // Physics
    this.velocity = new BABYLON.Vector3(0, 0, 0);
    this.speed = 0.12;
    this.sprintSpeed = 0.2;
    this.jumpForce = 0.18;
    this.gravity = -0.015;
    this.isGrounded = true;
    this.isSprinting = false;
    this.facingAngle = 0;

    // Movement tracking
    this.distanceMoved = 0;
    this.lastPosition = this.mesh.position.clone();

    // Input state
    this.keys = {};
    this.joystick = { x: 0, y: 0, active: false };

    // Setup
    this.setupInput();
  }

  setupInput() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  update(deltaTime) {
    // Movement
    let dx = 0, dz = 0;

    // Keyboard
    if (this.keys['w'] || this.keys['arrowup']) dz += 1;
    if (this.keys['s'] || this.keys['arrowdown']) dz -= 1;
    if (this.keys['a'] || this.keys['arrowleft']) dx -= 1;
    if (this.keys['d'] || this.keys['arrowright']) dx += 1;

    // Joystick (mobile)
    if (this.joystick.active) {
      dx += this.joystick.x;
      dz -= this.joystick.y;
    }

    // Normalize
    const len = Math.sqrt(dx * dx + dz * dz);
    if (len > 0) {
      dx /= len;
      dz /= len;
    }

    const currentSpeed = this.isSprinting ? this.sprintSpeed : this.speed;

    // Apply movement
    this.mesh.position.x += dx * currentSpeed;
    this.mesh.position.z += dz * currentSpeed;

    // Face direction
    if (len > 0) {
      const angle = Math.atan2(dx, dz);
      this.mesh.rotation.y = angle;
      this.facingAngle = angle;
    }

    // Gravity
    this.velocity.y += this.gravity;
    this.mesh.position.y += this.velocity.y;

    // Ground collision
    if (this.mesh.position.y < 0.9) {
      this.mesh.position.y = 0.9;
      this.velocity.y = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }

    // Track distance
    const dist = BABYLON.Vector3.Distance(this.mesh.position, this.lastPosition);
    this.distanceMoved += dist;
    this.lastPosition = this.mesh.position.clone();

    // Update mission progress
    if (dist > 0.01) {
      this.game.gameManager.updateMissionProgress('move_100', dist);
    }

    // Collect coins (check proximity to collectible meshes)
    this.checkCollectibles();

    // Boss damage when near
    this.checkBossProximity();

    // Camera follow
    this.game.camera.target = this.mesh.position.clone();
    this.game.camera.target.y += 1;
  }

  checkBossProximity() {
    const bs = this.game.bossSystem;
    if (!bs || !bs.isActive || !bs.bossMesh) return;
    const dist = BABYLON.Vector3.Distance(this.mesh.position, bs.bossMesh.position);
    if (dist < 2.0) {
      // Auto damage when close to boss (fighting)
      if (Date.now() - (this._lastBossDmg || 0) > 500) {
        bs.damage(5);
        this._lastBossDmg = Date.now();
        this.game.gameManager.addXP(1, 'boss_fight');
        if (!bs.isActive) {
          this.game.ui.showMessage('👑 هزمتي الزعيم!');
        }
      }
    }
  }

  jump() {
    if (this.isGrounded) {
      this.velocity.y = this.jumpForce;
      this.isGrounded = false;
    }
  }

  sprint(active) {
    this.isSprinting = active;
  }

  checkCollectibles() {
    const collectibles = this.game.world.collectibles || [];
    for (let i = collectibles.length - 1; i >= 0; i--) {
      const c = collectibles[i];
      if (c && BABYLON.Vector3.Distance(this.mesh.position, c.position) < 1.5) {
        this.game.gameManager.addCoins(10);
        this.game.gameManager.addXP(10, 'collect');
        c.dispose();
        collectibles.splice(i, 1);
        this.game.ui.showMessage('🪙 +10 عملة!');
      }
    }
  }
}
