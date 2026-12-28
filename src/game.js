import { GameEngine } from './engine/GameEngine.js';
import { Player } from './systems/Player.js';
import { World } from './systems/World.js';
import { GameManager } from './systems/GameManager.js';
import { UI } from './systems/UI.js';
import { SaveSystem } from './systems/SaveSystem.js';
import { BossSystem } from './systems/BossSystem.js';
import { ShopSystem } from './systems/ShopSystem.js';
import { MissionSystem } from './systems/MissionSystem.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('renderCanvas');
    this.engine = new GameEngine(this.canvas);
    this.scene = null;
    this.camera = null;
    this.player = null;
    this.world = null;
    this.gameManager = null;
    this.ui = null;
    this.saveSystem = null;
    this.isRunning = false;
  }

  async init() {
    await this.engine.init();
    this.scene = this.engine.scene;
    this.camera = this.engine.camera;

    // Initialize systems
    this.gameManager = new GameManager(this);
    this.player = new Player(this);
    this.world = new World(this);
    this.ui = new UI(this);
    this.saveSystem = new SaveSystem(this);
    this.bossSystem = new BossSystem(this);
    this.shopSystem = new ShopSystem(this);
    this.missionSystem = new MissionSystem(this);

    // Build world
    this.world.build();

    // Load saved data
    this.saveSystem.init();

    // Connect boss system to game manager
    this.gameManager.setBossSystem(this.bossSystem);

    // Initialize UI
    this.ui.init();

    // Start game loop
    this.startLoop();

    // Welcome message
    setTimeout(() => {
      this.ui.showMessage('مرحباً يا سوما! استكشفي كوكبك 🌌');
    }, 2000);

    // Give initial XP
    setTimeout(() => this.gameManager.addXP(50, 'welcome'), 3000);

    // Register service worker for offline
    this.registerServiceWorker();
  }

  startLoop() {
    this.isRunning = true;
    this.engine.engine.runRenderLoop(() => {
      if (this.isRunning) {
        this.player.update(0.016);
        this.scene.render();
      }
    });
  }

  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then(() => {
        console.log('Service Worker registered');
      }).catch((err) => {
        console.error('Service Worker registration failed:', err);
      });
    }
  }

  dispose() {
    this.isRunning = false;
    this.engine.dispose();
  }
}

// Bootstrap
const game = new Game();

const loadBar = document.getElementById('loadBar');
const loading = document.getElementById('loading');

let progress = 0;
const progressInterval = setInterval(() => {
  progress += Math.random() * 15;
  if (progress > 90) progress = 90;
  loadBar.style.width = progress + '%';
}, 200);

game.engine.onReady = () => {
  clearInterval(progressInterval);
  loadBar.style.width = '100%';
  setTimeout(() => {
    loading.style.opacity = '0';
    loading.style.transition = 'opacity 0.5s';
    setTimeout(() => loading.remove(), 500);
  }, 300);
};

game.init().then(() => {
  console.log('SOMA PLANET initialized');
  window.gameInstance = game;
}).catch((err) => {
  console.error('Failed to initialize game:', err);
  loading.innerHTML = '<h1>خطأ في التحميل</h1><p>' + err.message + '</p>';
});
