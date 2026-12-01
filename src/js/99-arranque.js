/* Arranque: primer dibujo, avisos de conexión y registro del modo sin internet. */

window.addEventListener('online', () => {
  useTiles = true;
  tileFail = 0;
  reqDraw();
});
window.addEventListener('offline', () => {
  useTiles = false;
  reqDraw();
});
document.getElementById('modal').addEventListener('click', (e) => {
  if (e.target.id === 'modal') closeModal();
});
applyHC();
resize();
fitBounds(OUTER, 0.05);
render();
requestAnimationFrame(() => {
  resize();
  if (!cur) fitBounds(OUTER, 0.05);
});
setTimeout(() => {
  resize();
  if (!cur && !follow) fitBounds(OUTER, 0.05);
}, 400);
$('gst').textContent = useTiles ? 'Toca ◎ para ver dónde estás' : 'Sin internet: calles guardadas';
try {
  lyApply();
} catch (e) {
  console.error(e);
}
window.__booted = true;
var _c = document.getElementById('crash');
if (_c) _c.remove();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)))
  navigator.serviceWorker
    .register('sw.js')
    .then((r) => {
      r.addEventListener('updatefound', () => {
        const w = r.installing;
        w &&
          w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller)
              toast('🔄 Nueva versión lista · toca para actualizar', 15000, () => location.reload());
          });
      });
    })
    .catch(() => {});
