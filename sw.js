const CACHE_NAME = 'finzakat-v1';
const ASSETS_TO_CACHE = [
  'index.html',
  'style.css',
  'app.js',
  'manifest.json',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// 1. Event Install - Mendaftarkan aset statis ke dalam cache internal
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('PWA Service Worker: Membuka cache dan menyimpan aset...');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// 2. Event Activate - Membersihkan cache lama jika ada pembaruan versi aplikasi
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('PWA Service Worker: Menghapus cache usang...', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

// 3. Event Fetch - Strategi 'Cache First, Fallback to Network' agar aplikasi bisa dibuka saat offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Jika aset ada di cache, gunakan itu. Jika tidak, ambil dari jaringan internet.
      return cachedResponse || fetch(event.request).catch(() => {
        // Fallback jika internet mati total dan aset tidak ada di cache
        if (event.request.mode === 'navigate') {
          return caches.match('index.html');
        }
      });
    })
  );
});