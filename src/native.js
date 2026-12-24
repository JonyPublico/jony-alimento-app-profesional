// Puente con las funciones del móvil. En navegador no hace nada y la app sigue funcionando.
import { Capacitor, CapacitorHttp, registerPlugin } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Browser } from '@capacitor/browser';
import { App } from '@capacitor/app';
import { Health } from '@capgo/capacitor-health';

// Solo la parte nativa del plugin: la versión web pesa mucho y aquí no hace falta
const Barcode = registerPlugin('CapacitorBarcodeScanner');
const on = Capacitor.isNativePlatform();
const quiet = (p) => Promise.resolve(p).catch(() => {});
const cancelled = (e) => /cancel/i.test(String((e && e.message) || e));
const idOf = (k) => { let h = 7; for (const c of k) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) % 2000000000 + 1; };
const live = new Map();
let allowed = null;

async function schedule(k, t) {
  if (allowed === null) { const r = await LocalNotifications.requestPermissions(); allowed = r.display === 'granted'; }
  if (!allowed || !live.has(k)) return; // pudo pararse mientras se pedía permiso
  await LocalNotifications.schedule({ notifications: [{ id: idOf(k), title: '¡Tiempo!', body: t.label, schedule: { at: new Date(t.end), allowWhileIdle: true } }] });
}
// iOS puede vaciar el almacenamiento web si falta espacio: se guarda una copia en un archivo de la app
const COPY = 'jony-datos.json';
let saving = on, last = '';
function saveCopy() {
  if (!saving) return;
  try {
    const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); }
    if (!o['onb-v1'] && !o['target-v1']) return;
    const data = JSON.stringify(o); if (data === last) return; last = data;
    quiet(Filesystem.writeFile({ path: COPY, data, directory: Directory.Data, encoding: Encoding.UTF8 }));
  } catch (e) { /* se reintenta en el siguiente aviso */ }
}
async function restoreCopy() {
  if (localStorage.getItem('onb-v1') || localStorage.getItem('target-v1')) return;
  try {
    const f = await Filesystem.readFile({ path: COPY, directory: Directory.Data, encoding: Encoding.UTF8 }), o = JSON.parse(f.data);
    // Si la persona ya ha empezado de nuevo mientras se leía, no se pisa nada
    if (!o['onb-v1'] && !o['target-v1'] || localStorage.getItem('onb-v1')) return;
    Object.keys(o).forEach((k) => localStorage.setItem(k, o[k])); location.reload();
  } catch (e) { /* primera vez: no hay copia */ }
}
window.Native = {
  on, ios: Capacitor.getPlatform() === 'ios',
  // Pasos de los últimos 7 días desde Salud (iPhone) o Health Connect (Android). Solo lectura.
  async steps(pedir) {
    try {
      if (!(await Health.isAvailable()).available) return { error: 'no' };
      if (pedir) await Health.requestAuthorization({ read: ['steps'], write: [] });
    } catch (e) { return { error: 'no' }; }
    try {
      const a = new Date(); a.setHours(0, 0, 0, 0); a.setDate(a.getDate() - 6);
      const r = await Health.queryAggregated({ dataType: 'steps', startDate: a.toISOString(), endDate: new Date().toISOString(), bucket: 'day', aggregation: 'sum' }), days = {};
      for (const x of r.samples) { const d = new Date(x.startDate), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); days[k] = (days[k] || 0) + Math.round(x.value); }
      return { days };
    } catch (e) { return { error: 'permiso' }; }
  },
  // Lee un código de barras con la cámara. Devuelve { code } o { error: 'cancelado' | 'permiso' | 'fallo' }
  async scan() {
    if (!on) return { error: 'fallo' };
    try {
      const r = await Barcode.scanBarcode({ hint: 17, scanInstructions: 'Apunta al código de barras del producto', scanButton: false, scanText: ' ', cameraDirection: 1, scanOrientation: 1, vibrateOnScan: true, cancelButtonAccessibilityLabel: 'Cerrar', torchButtonOnAccessibilityLabel: 'Apagar la linterna', torchButtonOffAccessibilityLabel: 'Encender la linterna', android: { scanningLibrary: 'zxing' } });
      return r && r.ScanResult ? { code: String(r.ScanResult) } : { error: 'fallo' };
    } catch (e) { const c = String((e && e.code) || ''); return { error: /0006$/.test(c) || cancelled(e) ? 'cancelado' : /0007$/.test(c) ? 'permiso' : 'fallo' }; }
  },
  // Abre una web encima de la app, con su botón para volver
  async web(url) { try { await Browser.open({ url, presentationStyle: 'popover' }); return true; } catch (e) { return false; } },
  async json(url) {
    if (on) { const r = await CapacitorHttp.get({ url, headers: { 'User-Agent': 'JonyMeAlimento (' + Capacitor.getPlatform() + ')', Accept: 'application/json' }, connectTimeout: 10000, readTimeout: 10000 }); return { status: r.status, data: typeof r.data === 'string' ? JSON.parse(r.data) : r.data }; }
    const c = new AbortController(), t = setTimeout(() => c.abort(), 10000);
    try { const r = await fetch(url, { signal: c.signal }); let data = null; try { data = await r.json(); } catch (e) { /* sin cuerpo */ } return { status: r.status, data }; } finally { clearTimeout(t); }
  },
  tap() { if (on) quiet(Haptics.impact({ style: ImpactStyle.Light })); },
  success() { if (on) quiet(Haptics.notification({ type: NotificationType.Success })); },
  // Mantiene una notificación programada por cada temporizador en marcha
  sync(timers) {
    if (!on) return;
    for (const k of Object.keys(timers)) if (!timers[k].done && !live.has(k)) { live.set(k, 1); quiet(schedule(k, timers[k])); }
    for (const k of [...live.keys()]) if (!timers[k] || timers[k].done) { live.delete(k); quiet(LocalNotifications.cancel({ notifications: [{ id: idOf(k) }] })); }
  },
  async cancelAll() { if (!on) return; try { const p = await LocalNotifications.getPending(); if (p.notifications.length) await LocalNotifications.cancel({ notifications: p.notifications.map((n) => ({ id: n.id })) }); } catch (e) { /* sin permiso no hay nada que cancelar */ } },
  async shareText(text) { try { await Share.share({ text }); return true; } catch (e) { return cancelled(e); } },
  async shareFile(name, data) {
    try {
      const f = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: name, files: [f.uri] }); return true;
    } catch (e) { return false; }
  },
  async forget() { if (!on) return; saving = false; await quiet(Filesystem.deleteFile({ path: COPY, directory: Directory.Data })); },
  theme(dark) { if (on) quiet(StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light })); }
};
if (on) {
  restoreCopy(); setInterval(saveCopy, 20000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveCopy(); });
  window.addEventListener('load', () => setTimeout(() => quiet(SplashScreen.hide({ fadeOutDuration: 300 })), 150));
  // Botón Atrás de Android: cierra lo que esté abierto antes de salir
  App.addListener('backButton', () => {
    const vis = (id) => { const e = document.getElementById(id); return e && !e.hidden; };
    if (vis('cook')) return document.getElementById('cook-exit').click();
    if (vis('overlay')) return window.closeSheet();
    if (vis('super')) return window.closeSuper();
    if (vis('onb')) { const b = document.getElementById('o-back'); return b ? b.click() : App.exitApp(); }
    if (document.body.dataset.tab !== 'menu') return window.setTab('menu');
    App.exitApp();
  });
}
