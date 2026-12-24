/* Solo en la versión web: cómo ponerla en la pantalla de inicio y uso sin conexión.
   En iPhone, lo guardado en Safari no pasa a la app de la pantalla de inicio: por eso se explica antes de rellenar nada. */
(() => {
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, ios = /iPhone|iPad|iPod/.test(navigator.userAgent), android = /Android/.test(navigator.userAgent);
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then((r) => { if (r.active) r.active.postMessage('fotos'); }).catch(() => {}));
  if (app) { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return; }
  let visto = false; try { visto = localStorage.getItem('web-v1') === '1'; } catch (e) {}
  if (visto || !(ios || android)) return;
  const comp = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>', el = document.createElement('div');
  el.id = 'inst'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'inst-t');
  el.innerHTML = '<div><img class="inst-i" src="icono-180.png" alt=""><h1 id="inst-t">Pon Mealtum en tu pantalla de inicio</h1><p>Así se abre como una app, a pantalla completa, y tus datos se guardan ahí.</p><ol>' +
    (ios ? '<li>Toca <b>Compartir</b> ' + comp + ' en Safari. Si no lo ves, está en el menú <b>•••</b>.</li><li>Elige <b>Añadir a pantalla de inicio</b>. Quizá tengas que bajar o tocar «Ver más».</li><li>Toca <b>Añadir</b> y abre Mealtum desde su icono.</li>'
      : '<li>Abre el menú <b>⋮</b> del navegador.</li><li>Elige <b>Instalar</b> o <b>Añadir a pantalla de inicio</b>.</li><li>Abre Mealtum desde su icono.</li>') +
    '</ol><button class="tool primary" id="inst-ok" hidden>Instalar</button><button class="tool" id="inst-no">Solo quiero verla aquí</button>' + (ios ? '<small>Lo que rellenes en Safari no pasa después a la app.</small>' : '') + '</div>';
  document.body.appendChild(el); document.body.classList.add('con-inst');
  const cierra = () => { el.remove(); document.body.classList.remove('con-inst'); try { localStorage.setItem('web-v1', '1'); } catch (e) {} };
  el.querySelector('#inst-no').addEventListener('click', cierra);
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); const b = el.querySelector('#inst-ok'); b.hidden = false; b.onclick = async () => { e.prompt(); await e.userChoice; b.hidden = true; }; });
})();
