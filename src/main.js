import { GameEngine } from './engine/GameEngine.js';

const canvas = document.getElementById('renderCanvas');
const engine = new GameEngine(canvas);

const loadBar = document.getElementById('loadBar');
const loading = document.getElementById('loading');

let progress = 0;
const progressInterval = setInterval(() => {
  progress += Math.random() * 15;
  if (progress > 90) progress = 90;
  loadBar.style.width = progress + '%';
}, 200);

engine.onReady = () => {
  clearInterval(progressInterval);
  loadBar.style.width = '100%';
  setTimeout(() => {
    loading.style.opacity = '0';
    loading.style.transition = 'opacity 0.5s';
    setTimeout(() => loading.remove(), 500);
  }, 300);
};

engine.init().then(() => {
  engine.run();
  console.log('SOMA PLANET initialized');
});
