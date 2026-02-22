// Service Worker for ArticleForge PWA
// Enables offline functionality, background sync, and intelligent caching

const CACHE_NAME = 'articleforge-v1';
const RUNTIME_CACHE = 'articleforge-runtime-v1';
const API_CACHE = 'articleforge-api-v1';

const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/styles.css',
  '/manifest.json'
];

// Install event - cache essential assets
self.addEventListener('install', (event) => {
  console.log('[ServiceWorker] Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[ServiceWorker] Caching app shell');
      return cache.addAll(ASSETS_TO_CACHE).catch(() => {
        console.log('[ServiceWorker] Some assets failed to cache (expected in dev)');
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[ServiceWorker] Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && 
              cacheName !== RUNTIME_CACHE && 
              cacheName !== API_CACHE) {
            console.log('[ServiceWorker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - intelligent caching strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests and cross-origin requests
  if (request.method !== 'GET' || url.origin !== location.origin) {
    return;
  }

  // API requests (Claude API calls)
  if (url.pathname.includes('/api/') || url.hostname.includes('anthropic.com')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful API responses
          if (response.status === 200) {
            const clone = response.clone();
            caches.open(API_CACHE).then((cache) => {
              cache.put(request, clone);
            });
          }
          return response;
        })
        .catch(() => {
          // Return cached API response if offline
          return caches.match(request).then((cached) => {
            return cached || new Response(
              JSON.stringify({ offline: true, cached: true }),
              { headers: { 'Content-Type': 'application/json' } }
            );
          });
        })
    );
    return;
  }

  // Static assets - cache first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      
      return fetch(request).then((response) => {
        if (!response || response.status !== 200 || response.type === 'error') {
          return response;
        }

        // Cache successful responses
        const clone = response.clone();
        caches.open(RUNTIME_CACHE).then((cache) => {
          cache.put(request, clone);
        });

        return response;
      }).catch(() => {
        // Return cached or offline page
        return caches.match(request) || 
               caches.match('/offline.html') ||
               new Response('Offline - Please check your connection', { status: 503 });
      });
    })
  );
});

// Background sync for publishing
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-articles') {
    console.log('[ServiceWorker] Syncing articles...');
    event.waitUntil(
      // Sync pending article publishes
      self.clients.matchAll().then((clients) => {
        clients.forEach((client) => {
          client.postMessage({
            type: 'SYNC_ARTICLES',
            timestamp: Date.now()
          });
        });
      })
    );
  }
});

// Message handling
self.addEventListener('message', (event) => {
  console.log('[ServiceWorker] Message received:', event.data);

  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'CLEAR_CACHES') {
    caches.keys().then((cacheNames) => {
      cacheNames.forEach((cacheName) => {
        caches.delete(cacheName);
      });
    });
  }
});

// Periodic background sync (experimental)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'check-articles') {
    console.log('[ServiceWorker] Periodic sync - checking articles');
    event.waitUntil(
      // Check for any pending articles to sync
      Promise.resolve()
    );
  }
});

console.log('[ServiceWorker] Loaded and ready');
