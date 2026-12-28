export class UI {
  constructor(game) {
    this.game = game;
    this.messageTimeout = null;
    this.currentPanel = null;
  }

  init() {
    // Setup touch controls
    this.setupJoystick();
    this.setupButtons();
    this.updateHUD();
  }

  updateHUD() {
    const gm = this.game.gameManager;
    if (!gm) return;

    const levelVal = document.getElementById('levelVal');
    const coinsVal = document.getElementById('coinsVal');
    const hpVal = document.getElementById('hpVal');
    const xpFill = document.getElementById('xpFill');

    if (levelVal) levelVal.textContent = gm.level;
    if (coinsVal) coinsVal.textContent = gm.coins;
    if (hpVal) hpVal.textContent = gm.hp;
    if (xpFill) {
      const progress = gm.getXPProgress();
      xpFill.style.width = progress.percent + '%';
    }
  }

  showMessage(text, duration = 3000) {
    const box = document.getElementById('messageBox');
    if (!box) return;
    box.textContent = text;
    box.classList.add('show');
    if (this.messageTimeout) clearTimeout(this.messageTimeout);
    this.messageTimeout = setTimeout(() => {
      box.classList.remove('show');
    }, duration);
  }

  showDevMessage(text) {
    const box = document.getElementById('messageBox');
    if (!box) return;
    box.innerHTML = '<strong>💌 رسالة من المطور:</strong><br>' + text;
    box.classList.add('show');
    if (this.messageTimeout) clearTimeout(this.messageTimeout);
    this.messageTimeout = setTimeout(() => {
      box.classList.remove('show');
    }, 6000);
  }

  showBossUI(show) {
    const container = document.getElementById('bossContainer');
    if (container) {
      container.style.display = show ? 'block' : 'none';
    }
  }

  updateBossHP() {
    const bar = document.getElementById('bossHpFill');
    const label = document.getElementById('bossHpLabel');
    const gm = this.game.gameManager;
    if (bar && label && gm.bossProgress.inBattle) {
      const pct = (gm.bossProgress.bossHp / gm.bossProgress.bossMaxHp) * 100;
      bar.style.width = pct + '%';
      label.textContent = `الزعيم ${gm.bossProgress.currentBoss}`;
    } else if (bar && label) {
      bar.style.width = '0%';
      label.textContent = '';
    }
  }

  showMissionCompleted(mission) {
    this.showMessage(`✅ مهمة مكتملة: ${mission.name}! +${mission.reward.xp} XP`);
  }

  showAchievementUnlocked(ach) {
    this.showMessage(`🏆 إنجاز: ${ach.name}! ${ach.icon}`);
  }

  showVictoryScreen(xp, coins) {
    this.showMessage(`🎉 انتصار! +${xp} XP +${coins} عملة!`);
  }

  setupJoystick() {
    const joystick = document.getElementById('joystick');
    if (!joystick) return;

    let startX = 0, startY = 0;
    let active = false;

    const handleStart = (e) => {
      e.preventDefault();
      const touch = e.touches ? e.touches[0] : e;
      const rect = joystick.getBoundingClientRect();
      startX = rect.left + rect.width / 2;
      startY = rect.top + rect.height / 2;
      active = true;
    };

    const handleMove = (e) => {
      if (!active) return;
      e.preventDefault();
      const touch = e.touches ? e.touches[0] : e;
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = 40;

      if (dist > maxDist) {
        const angle = Math.atan2(dy, dx);
        const clampedX = Math.cos(angle) * maxDist;
        const clampedY = Math.sin(angle) * maxDist;
        joystick.style.transform = `translate(${clampedX}px, ${clampedY}px)`;
      } else {
        joystick.style.transform = `translate(${dx}px, ${dy}px)`;
      }

      // Normalize for movement
      const normDist = Math.min(dist, maxDist) / maxDist;
      const angle = Math.atan2(dy, dx);
      this.game.player.joystick.x = Math.cos(angle) * normDist;
      this.game.player.joystick.y = Math.sin(angle) * normDist;
      this.game.player.joystick.active = true;
    };

    const handleEnd = (e) => {
      e.preventDefault();
      active = false;
      joystick.style.transform = 'translate(0, 0)';
      this.game.player.joystick.active = false;
      this.game.player.joystick.x = 0;
      this.game.player.joystick.y = 0;
    };

    joystick.addEventListener('touchstart', handleStart, { passive: false });
    joystick.addEventListener('touchmove', handleMove, { passive: false });
    joystick.addEventListener('touchend', handleEnd, { passive: false });
    joystick.addEventListener('mousedown', handleStart);
    joystick.addEventListener('mousemove', handleMove);
    joystick.addEventListener('mouseup', handleEnd);
  }

  setupButtons() {
    const jumpBtn = document.getElementById('jumpBtn');
    const interactBtn = document.getElementById('interactBtn');
    const shopBtn = document.getElementById('shopBtn');
    const shopPanel = document.getElementById('shopPanel');

    if (jumpBtn) {
      jumpBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.game.player.jump(); }, { passive: false });
      jumpBtn.addEventListener('mousedown', () => this.game.player.jump());
    }

    if (shopBtn && shopPanel) {
      shopBtn.addEventListener('click', () => {
        shopPanel.style.display = shopPanel.style.display === 'block' ? 'none' : 'block';
        this.renderShop();
      });
    }

    if (interactBtn) {
      interactBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.interact(); }, { passive: false });
      interactBtn.addEventListener('mousedown', () => this.interact());
    }
  }

  interact() {
    // Check for nearby collectibles, NPCs, etc.
    this.game.gameManager.addXP(5, 'interact');
    this.showMessage('🔍 استكشاف...');
  }

  renderShop() {
    const panel = document.getElementById('shopItems');
    if (!panel) return;
    panel.innerHTML = '';
    const shop = this.game.shopSystem;
    if (!shop) return;

    // Available items
    const available = shop.getAvailable();
    if (available.length === 0) {
      panel.innerHTML = '<div style="text-align:center;color:#888;font-size:0.8rem;padding:8px;">كل العناصر مفتوحة!</div>';
      return;
    }

    for (const item of available) {
      const div = document.createElement('div');
      div.className = 'shop-item';
      div.innerHTML = `
        <span>${item.icon} ${item.name} <span style="color:#888;font-size:0.7rem;">(${item.rarity})</span></span>
        <button ${this.game.gameManager.coins < item.price ? 'disabled' : ''} onclick="window.gameInstance.shopSystem.buy('${item.id}')">${item.price} 🪙</button>
      `;
      panel.appendChild(div);
    }
  }
}
