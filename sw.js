const CACHE_NAME = 'chess-pwa-v1';

// تثبيت وتفعيل فوري بدون قائمة ملفات ثابتة
self.addEventListener('install', (event) => {
    self.skipWaiting();
});

// حذف أي كاش قديم عند تحديث الإصدار
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

// تخزين أي ملف يُطلب تلقائياً والعمل أوفلاين عند انقطاع الشبكة
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    event.respondWith(
        fetch(event.request)
            .then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return networkResponse;
            })
            .catch(() => caches.match(event.request))
    );
});

