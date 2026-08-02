/* ==========================================================
   sw.js — minimal service worker for installability + basic
   offline resilience. Deliberately simple:
     - Never intercepts /api/* (admin routes, anything server-side)
       or cross-origin requests (Clerk's own auth calls) — those
       always go straight to the network, untouched.
     - Page navigations: network-first, so signed-in/signed-out
       state is always fresh; falls back to a cached copy (or the
       offline page) only when there's genuinely no connection.
     - Static assets (Next's hashed build files, images, icons):
       cache-first, since a hashed filename never changes content.
   ========================================================== */

const CACHE_NAME = 'bookmarket-v1';
const OFFLINE_URL = '/offline.html';
const PRECACHE_URLS = [OFFLINE_URL, '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only ever handle same-origin GET requests. Everything else (API
  // calls, Clerk's cross-origin auth requests, POST/PUT/etc.) is left
  // completely alone so nothing about auth or data mutations is ever
  // served from cache.
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Page navigations — network-first so you never see stale
  // signed-in/out state; cache (or the offline page) is purely a
  // fallback for when there's no connection at all.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match(OFFLINE_URL)))
    );
    return;
  }

  // Static assets — cache-first (Next's build assets are hashed by
  // content, so a cache hit is always correct; images/icons rarely
  // change either).
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/img/') ||
    url.pathname.startsWith('/icon-') ||
    url.pathname === '/apple-touch-icon.png' ||
    url.pathname === '/maskable-icon-512.png'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        });
      })
    );
  }
});
