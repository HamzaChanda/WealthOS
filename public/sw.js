// Minimal Service Worker for PWA compliance
self.addEventListener('install', (event) => {
  console.log('[PWA] Service Worker installing.');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('[PWA] Service Worker activated.');
});

self.addEventListener('fetch', (event) => {
  // Pass-through fetch handler for PWA criteria
  event.respondWith(fetch(event.request));
});
