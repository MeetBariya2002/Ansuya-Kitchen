(() => {
  const demoMode = window.ANSUYA_SUPABASE_CONFIG?.environment === 'demo';
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    if (demoMode) {
      navigator.serviceWorker.register('./service-worker.js')
        .catch(error => console.error('Service worker registration failed:', error));
    } else {
      const workerUrl = new URL('./service-worker.js', location.href).href;
      navigator.serviceWorker.getRegistrations()
        .then(registrations => Promise.all(registrations
          .filter(registration => [registration.installing, registration.waiting, registration.active]
            .some(worker => worker && worker.scriptURL === workerUrl))
          .map(registration => registration.unregister())))
        .catch(error => console.error('Service worker cleanup failed:', error));
    }
  }
  if (!demoMode && 'caches' in window) {
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('ansuya-cloud-static-'))
        .map(key => caches.delete(key))))
      .catch(error => console.error('Demo cache cleanup failed:', error));
  }

  const queue = document.getElementById('syncQueue');
  if (queue) queue.addEventListener('click', () => {
    const message = document.getElementById('feedback');
    if (message) {
      message.hidden = false;
      message.textContent = navigator.onLine
        ? 'Online again. This demo has no server sync endpoint configured.'
        : 'Offline. Cached pages remain available; queued write operations must be synced by a configured backend.';
    }
  });
})();