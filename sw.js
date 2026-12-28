const CACHE_NAME = 'soma-planet-v1';
const OFFLINE_URL = '/';

const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/src/game.js',
  '/src/systems/Player.js',
  '/src/systems/World.js',
  '/src/systems/GameManager.js',
  '/src/systems/UI.js',
  '/src/systems/SaveSystem.js',
  '/src/systems/BossSystem.js',
  '/src/systems/ShopSystem.js',
  '/src/systems/MissionSystem.js',
  'https://cdn.babylonjs.com/babylon.js',
  'https://cdn.babylonjs.com/gui/babylon.gui.min.js',
  'https://cdn.babylonjs.com/loaders/babylonjs.loaders.min.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      if (response) return response;
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return response;
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
});
