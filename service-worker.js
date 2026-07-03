const CACHE = 'mis-finanzas-v8';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/tokens.css',
  './css/base.css',
  './css/lock.css',
  './css/layout.css',
  './css/components.css',
  './js/app.js',
  './js/core/db.js',
  './js/core/eventBus.js',
  './js/core/format.js',
  './js/core/dom.js',
  './js/core/toast.js',
  './js/core/registry.js',
  './js/core/router.js',
  './js/core/theme.js',
  './js/core/icons.js',
  './js/modules/security/security.store.js',
  './js/modules/security/security.module.js',
  './js/modules/dashboard/dashboard.module.js',
  './js/modules/accounts/accounts.constants.js',
  './js/modules/accounts/accounts.store.js',
  './js/modules/accounts/accounts.view.js',
  './js/modules/accounts/accounts.module.js',
  './js/modules/transactions/transactions.constants.js',
  './js/modules/transactions/transactions.store.js',
  './js/modules/transactions/transactions.view.js',
  './js/modules/transactions/transactions.module.js',
  './js/modules/budgets/budgets.store.js',
  './js/modules/budgets/budgets.view.js',
  './js/modules/budgets/budgets.module.js',
  './js/modules/goals/goals.constants.js',
  './js/modules/goals/goals.store.js',
  './js/modules/goals/goals.view.js',
  './js/modules/goals/goals.module.js',
  './js/modules/debts/debts.constants.js',
  './js/modules/debts/debts.store.js',
  './js/modules/debts/debts.view.js',
  './js/modules/debts/debts.module.js',
  './js/modules/backup/backup.view.js',
  './js/modules/backup/backup.module.js',
  './js/modules/quickadd/quickadd.module.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e=>{
  if(e.request.method!=='GET') return;
  e.respondWith(
    caches.match(e.request).then(cached=>{
      const network = fetch(e.request).then(res=>{
        if(res && res.status===200 && e.request.url.startsWith(self.location.origin)){
          const clone = res.clone();
          caches.open(CACHE).then(c=>c.put(e.request, clone));
        }
        return res;
      }).catch(()=>cached);
      return cached || network;
    })
  );
});
