  /* ---- Sustituciones ---- */
  const SUBS = [
    [/arroz|basmati/i, 'Cuscús o pasta (mismo peso en crudo). Patata cocida (unas 4 veces el peso en crudo).'],
    [/macarron|pasta/i, 'Arroz o cuscús (mismo peso en crudo). Gnocchis (casi el doble de peso).'],
    [/cusc/i, 'Arroz o pasta (mismo peso en crudo).'],
    [/gnocchi/i, 'Pasta (la mitad de peso en crudo) o patata cocida (mismo peso).'],
    [/pechuga|pollo/i, 'Contramuslos o pavo (mismo peso). Atún: 2 latas por cada 130 g de pollo.'],
    [/carne picada/i, 'Pollo o pavo picado (mismo peso, menos grasa).'],
    [/salm[oó]n/i, 'Merluza u otro pescado blanco (mismo peso, menos kcal) o pechuga de pollo.'],
    [/entrecot/i, 'Hamburguesas de vacuno o carne picada (mismo peso).'],
    [/at[uú]n/i, '2 huevos por cada lata, o unos 65 g de pechuga por lata.'],
    [/huevo/i, '1 lata de atún por cada 2 huevos, o 60 g de pechuga.'],
    [/queso rallado|emmental|lonchas de queso/i, 'Cualquier otro queso que se funda (mismo peso).'],
    [/cottage/i, 'Yogur griego (mismo peso).'],
    [/yogur/i, 'Queso cottage (mismo peso).'],
    [/tortillas? (de trigo|grandes)/i, 'Pan de molde (2 rebanadas por tortilla) o pan de barra.'],
    [/pan de hamburguesa|panes/i, 'Pan de barra o 2 rebanadas de pan de molde por pan.'],
    [/tomate frito/i, 'Tomate triturado con 1 cucharada de aceite (más ligero).'],
    [/mayonesa/i, 'Yogur griego con un chorrito de limón (la mitad de kcal).'],
    [/patata/i, 'Boniato (mismo peso) o arroz (un cuarto del peso en crudo).'],
    [/leche/i, 'Bebida de avena o soja (mismo volumen).'],
    [/pl[aá]tano/i, 'Una manzana o pera mediana (menos kcal) o 150 g de uvas.'],
    [/alubias|lentejas/i, 'Garbanzos cocidos (mismo peso).'],
    [/jam[oó]n serrano/i, 'Fiambre de pavo (mismo peso, menos grasa).'],
    [/pavo/i, 'Jamón cocido (mismo peso).'],
    [/bacon/i, 'Jamón serrano en tiras (mismo peso).'],
    [/nata/i, 'Leche evaporada (mismo volumen).']
  ];
  const subsFor = (t) => { for (let i = 0; i < SUBS.length; i++) if (SUBS[i][0].test(t)) return SUBS[i][1]; return null; };

  /* ================= Plan ================= */
  const DAYS = [
    { day: 'Lunes', short: 'Lun' }, { day: 'Martes', short: 'Mar' }, { day: 'Miércoles', short: 'Mié' },
    { day: 'Jueves', short: 'Jue' }, { day: 'Viernes', short: 'Vie' }, { day: 'Sábado', short: 'Sáb' }, { day: 'Domingo', short: 'Dom' }
  ];
  const SLOT_LABEL = ['Desayuno', 'Comida', 'Merienda', 'Cena'];
  const SLOT_NAME = ['el desayuno', 'la comida', 'la merienda', 'la cena'];
  const SLOT_CAT = ['light', 'main', 'light', 'main'];
  const DEFAULT_PLAN = [
    ['bowl-avena', 'macarrones-atun', 'yogur-avena', 'huevos-rotos'],
    ['bowl-avena', 'arroz-pollo-soja', 'yogur-avena', 'fajitas'],
    ['bowl-avena', 'gnocchis-pollo', 'yogur-avena', 'ensaladilla'],
    ['bowl-avena', 'burrito-bowl', 'yogur-avena', 'entrecot-revuelto'],
    ['bowl-avena', 'quesadillas', 'yogur-avena', 'pizza-tortilla'],
    ['bowl-avena', 'macarrones-carne', 'yogur-avena', 'salmon-patata'],
    ['bowl-avena', 'arroz-3-delicias', 'yogur-avena', 'pollo-cuscus']
  ];

  /* ================= Utilidades ================= */
  const $ = (s) => document.querySelector(s);
  var syncReady = false, syncRef = null, syncTimer = null, syncBusy = false, syncState = 'local', syncLast = 0, syncErr = '';
  var storageOk = true, lastWriteOk = true, bootDone = false;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) {
      try { localStorage.setItem(k, v); lastWriteOk = true; } catch (e) { lastWriteOk = false; }
      onStoreSet(k);
    }
  };
  (function () { try { const k = '__test'; localStorage.setItem(k, '1'); storageOk = localStorage.getItem(k) === '1'; localStorage.removeItem(k); } catch (e) { storageOk = false; } })();

  function applyTheme(v) {
    if (v === 'light' || v === 'dark') document.documentElement.setAttribute('data-theme', v); else document.documentElement.removeAttribute('data-theme');
    store.set('theme', v === 'light' || v === 'dark' ? v : 'auto');
    const b = document.getElementById('theme-btn'); if (b) b.textContent = v === 'light' ? '☀️' : v === 'dark' ? '🌙' : '🌓';
  }
  applyTheme(store.get('theme'));
  function applyFs(v) { document.documentElement.style.fontSize = v === 'sm' ? '15px' : v === 'lg' ? '18px' : ''; store.set('fs-v1', v || 'md'); }
  function applyCompact(on) { document.body.classList.toggle('compact', !!on); store.set('compact-v1', on ? '1' : '0'); }
  applyFs(store.get('fs-v1')); applyCompact(store.get('compact-v1') === '1');
  const isoDate = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const todayIdx = (new Date().getDay() + 6) % 7;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function weekStart() {
    const d = new Date(); d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return isoDate(d);
  }

  /* ---- Platos propios y sobras ---- */
  let customDishes = [];
  try { customDishes = JSON.parse(store.get('custom-v1') || '[]') || []; } catch (e) { customDishes = []; }
  customDishes.forEach((c) => { if (c && c.id && c.name) { c.custom = true; c.needs = c.needs || []; DISHES[c.id] = c; } });
  function makeLeftovers() {
    Object.keys(DISHES).forEach((k) => {
      const m = DISHES[k];
      if (m.left || m.cat !== 'main' || DISHES['L:' + k]) return;
      DISHES['L:' + k] = {
        id: 'L:' + k, left: true, base: k, cat: 'main', kcal: m.kcal, prot: m.prot, c: m.c, fi: m.fi, emoji: '♻️',
        name: 'Sobras: ' + m.name, time: '3 min', items: m.items,
        steps: [
          'Saca el tupper de la nevera y pásalo a un plato apto para microondas. Si lleva salsa, añade un chorrito de agua.',
          'Caliéntalo 2-3 minutos, removiendo a la mitad. Tiene que quedar bien caliente por dentro. @150',
          'Prueba y rectifica de sal. Si el plato llevaba queso o huevo frito, añádelo ahora.'
        ],
        tip: 'Guarda las sobras en un tupper en la nevera en menos de 1 hora tras cocinar y cómelas en 24-48 horas. El arroz, mejor al día siguiente.',
        needs: []
      };
    });
  }
  makeLeftovers();
  const needsOf = (id) => { const m = DISHES[id]; return (m.left ? (DISHES[m.base] || {}).needs : m.needs) || []; };
  const fatOf = (m) => Math.max(0, Math.round((m.kcal - 4 * (m.prot || 0) - 4 * (m.c || 0)) / 9));

  let abMode = store.get('ab-mode') === '1';
  let forced = null;
  try { const o = JSON.parse(store.get('ab-force') || 'null'); if (o && o.w === weekStart()) forced = o.v; } catch (e) {}
  const weekIdx = () => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(1970, 0, 5)) / 604800000);
  };
  const activeWeek = () => forced || (abMode ? (weekIdx() % 2 ? 'B' : 'A') : 'A');
  const planKey = () => activeWeek() === 'B' ? 'planb-v1' : 'plan-v1';
  const portKey = () => activeWeek() === 'B' ? 'portionsb-v1' : 'portions-v1';
  let needB = false;
  function loadPlan() {
    try {
      const p = JSON.parse(store.get(planKey()));
      if (Array.isArray(p) && p.length === 7 && p.every((r) => Array.isArray(r) && r.length === 4 && r.every((id) => DISHES[id]))) return p;
    } catch (e) {}
    if (activeWeek() === 'B') needB = true;
    return DEFAULT_PLAN.map((r) => r.slice());
  }
  let plan = loadPlan();
  const savePlan = () => store.set(planKey(), JSON.stringify(plan));

  let settings = { kcal: 3300, prot: 120, gym: [1, 1, 1, 0, 1, 1, 1], budget: 0, water: 3000, kcalRest: 0, uiRings: true, uiStreak: true, uiWater: true, uiMood: true, auto: false, goal: 'gain', name: '', avoid: [], body: null, mate: null, diet: 'todo', nope: [], maxMin: 0, gear: { cal: 1, bat: 1 } };
  try { const o = JSON.parse(store.get('target-v1') || 'null'); if (o && o.kcal >= 1200) settings = { kcal: +o.kcal, prot: +o.prot || 120, gym: (Array.isArray(o.gym) && o.gym.length === 7) ? o.gym : [1, 1, 1, 0, 1, 1, 1], budget: +o.budget || 0, water: +o.water || 3000, kcalRest: +o.kcalRest || 0, uiRings: o.uiRings !== false, uiStreak: o.uiStreak !== false, uiWater: o.uiWater !== false, uiMood: o.uiMood !== false, auto: o.auto === true, goal: ['gain', 'keep', 'lose'].indexOf(o.goal) >= 0 ? o.goal : 'gain', name: String(o.name || '').slice(0, 24), avoid: Array.isArray(o.avoid) ? o.avoid : [], body: o.body || null, mate: cleanMate(o.mate), ...cleanTastes(o) }; } catch (e) {}
  function loadPortions() { try { return JSON.parse(store.get(portKey()) || '{}') || {}; } catch (e) { return {}; } }
  let portions = loadPortions();
  const savePortions = () => store.set(portKey(), JSON.stringify(portions));
  const PF = [1, 1.2, 0.8];
  const BOOT_DAY = isoDate(new Date());
  const pf = (i, s) => (portions[i + '-' + s] || 1) * SC();
  const pfLabel = (f) => f < 1 ? 'pequeña' : f > 1 ? 'grande' : 'normal';

  var weekRolled = false, prevWeek = null;
  try { prevWeek = JSON.parse(store.get('prev-v1') || 'null'); } catch (e) { prevWeek = null; }
  let doneSet = new Set();
  let extras = {};
  let hist = [];
  try { hist = JSON.parse(store.get('hist-v1') || '[]') || []; } catch (e) { hist = []; }
  let likes = {};
  try { likes = JSON.parse(store.get('likes-v1') || '{}') || {}; } catch (e) { likes = {}; }
  const saveLikes = () => store.set('likes-v1', JSON.stringify(likes));
  let photos = {};
  try { photos = JSON.parse(store.get('photos-v1') || '{}') || {}; } catch (e) { photos = {}; }
  let mood = {};
  try { mood = JSON.parse(store.get('mood-v1') || '{}') || {}; } catch (e) { mood = {}; }
  let ate = {};
  try { ate = JSON.parse(store.get('ate-v1') || '{}') || {}; } catch (e) { ate = {}; }
  let notes = {};
  try { notes = JSON.parse(store.get('notes-v1') || '{}') || {}; } catch (e) { notes = {}; }
  const noteKey = (id) => (DISHES[id] && DISHES[id].left) ? DISHES[id].base : id;
  let ratings = {};
  try { ratings = JSON.parse(store.get('ratings-v1') || '{}') || {}; } catch (e) { ratings = {}; }
  let water = {}, supp = { list: [], log: {} }, pantry = {}, spend = {}, phase = null, bodyPhotos = [];
  try { water = JSON.parse(store.get('water-v1') || '{}') || {}; } catch (e) { water = {}; }
  try { const so = JSON.parse(store.get('supp-v1') || 'null'); if (so && Array.isArray(so.list)) supp = { list: so.list, log: so.log || {} }; } catch (e) {}
  try { pantry = JSON.parse(store.get('pantry-v1') || '{}') || {}; } catch (e) { pantry = {}; }
  try { spend = JSON.parse(store.get('spend-v1') || '{}') || {}; } catch (e) { spend = {}; }
  try { phase = JSON.parse(store.get('phase-v1') || 'null'); } catch (e) { phase = null; }
  try { bodyPhotos = JSON.parse(store.get('body-v1') || '[]') || []; } catch (e) { bodyPhotos = []; }
  let xtpl = [];
  try { xtpl = JSON.parse(store.get('xtpl-v1') || '[]') || []; } catch (e) { xtpl = []; }
  const photoKey = (i, s) => weekStart() + '_' + i + '_' + s;
  const dayISO = (i) => { const q = weekStart().split('-'); return isoDate(new Date(+q[0], +q[1] - 1, +q[2] + i)); };
  const hhmm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  try {
    const o = JSON.parse(store.get('done-v1') || 'null');
    if (o && o.w === weekStart()) { doneSet = new Set(o.k || []); extras = o.x || {}; }
    else if (o && o.w && o.s && (o.s.n || []).some((n) => n > 0)) {
      weekRolled = true;
      prevWeek = { w: o.w, k: o.k || [], x: o.x || {}, pl: o.pl || plan, pt: o.pt || portions }; store.set('prev-v1', JSON.stringify(prevWeek));
      hist = hist.filter((x) => x.w !== o.w); hist.push({ w: o.w, s: o.s }); hist = hist.slice(-12);
      store.set('hist-v1', JSON.stringify(hist));
    }
  } catch (e) {}
  function summaryOf(pl, po, dn, ex) {
    const s = { kcal: [], prot: [], n: [] };
    for (let i = 0; i < 7; i++) {
      let k = 0, pr = 0, n = 0;
      pl[i].forEach((id, sl) => {
        if (dn.has(i + '-' + sl) && DISHES[id]) { const f = (po[i + '-' + sl] || 1) * SC(); k += Math.round(DISHES[id].kcal * f); pr += Math.round((DISHES[id].prot || 0) * f); n++; }
      });
      ((ex || {})[i] || []).forEach((x) => { k += x.k || 0; pr += x.p || 0; });
      s.kcal.push(k); s.prot.push(pr); s.n.push(n);
    }
    return s;
  }
  function weekSummary() { return summaryOf(plan, portions, doneSet, extras); }
  const saveDone = () => {
    const txt = JSON.stringify({ w: weekStart(), k: Array.from(doneSet), x: extras, s: weekSummary(), pl: plan, pt: portions });
    store.set('done-v1', txt);
    if (store.get('done-v1') !== txt) { lastWriteOk = false; if (typeof updateSaveStatus === 'function') updateSaveStatus(); }
  };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ================= Menú ================= */
  const xsum = (i, key) => (extras[i] || []).reduce((sum, x) => sum + (x[key] || 0), 0);
  const targetKcal = (i) => (!settings.gym[i] && settings.kcalRest > 0) ? settings.kcalRest : settings.kcal;
  const dayKcal = (i) => plan[i].reduce((sum, id, s) => sum + Math.round(DISHES[id].kcal * pf(i, s)), 0) + xsum(i, 'k');
  const dayProt = (i) => plan[i].reduce((sum, id, s) => sum + Math.round((DISHES[id].prot || 0) * pf(i, s)), 0) + xsum(i, 'p');
  const dayMacros = (i) => plan[i].reduce((a, id, s) => { const m = DISHES[id], f = pf(i, s); a.c += Math.round((m.c || 0) * f); a.f += Math.round(fatOf(m) * f); a.fi += Math.round((m.fi || 0) * f); return a; }, { c: 0, f: 0, fi: 0 });
  let selDay = todayIdx;

  function daySummary(i) {
    const total = dayKcal(i), prot = dayProt(i);
    let te = xsum(i, 'k'), tpe = xsum(i, 'p'), next = -1, tce = 0;
    plan[i].forEach((id, s) => {
      if (doneSet.has(i + '-' + s)) { te += Math.round(DISHES[id].kcal * pf(i, s)); tpe += Math.round((DISHES[id].prot || 0) * pf(i, s)); tce += Math.round((DISHES[id].c || 0) * pf(i, s)); }
      else if (next < 0) next = s;
    });
    const pct = total ? Math.min(100, Math.round(te / total * 100)) : 0;
    const gap = targetKcal(i) - total;
    const mc = dayMacros(i), lowMeals = [];
    plan[i].forEach((id, s) => { if (Math.round((DISHES[id].prot || 0) * pf(i, s)) < (SLOT_CAT[s] === 'main' ? 30 : 20)) lowMeals.push(['el desayuno', 'la comida', 'la merienda', 'la cena'][s]); });
    const notes = (gap > 250 && settings.goal !== 'lose' ? 'Te faltan unas ' + (Math.round(gap / 50) * 50) + ' kcal para tu objetivo. ' : '') + (prot < settings.prot ? 'Proteína baja: faltan ' + (settings.prot - prot) + ' g. ' : '') + (mc.fi < 25 ? 'Fibra baja: apunta a 25-30 g con fruta, legumbres o avena. ' : '') + (lowMeals.length ? 'Poca proteína en: ' + lowMeals.join(', ') + ' (busca unos 30 g).' : '');
    const tip = notes.split(/(?<=\.) /)[0], foot = next < 0 ? '<p class="hoy-done">¡Día completado! ' + te + ' kcal y ' + tpe + ' g de proteína.</p>' : '';
    let pre = '';
    const ts = ate[dayISO(i)];
    if (i === todayIdx && settings.gym[i] && ts && doneSet.has(i + '-1')) {
      const kc = Math.round(DISHES[plan[i][1]].kcal * pf(i, 1)), mins = kc < 700 ? 75 : kc < 1000 ? 105 : 135;
      const at = ts + mins * 60000;
      pre = '<p class="sub">Comiste a las ' + hhmm(new Date(ts)) + '. ' + (Date.now() >= at ? 'Ya puedes ir a entrenar.' : 'Entrena a partir de las ' + hhmm(new Date(at)) + ' (comida de ' + kc + ' kcal).' + '<button data-act="gymtimer" data-at="' + at + '">Avísame</button>') + ' Es una orientación general: hazle caso a tu cuerpo.</p>';
    }
    const barra = (l, v, m, k) => '<div class="mb"><span>' + l + '</span><b>' + v + ' <small>/ ' + m + ' g</small></b><i><u data-w="' + k + '" style="width:' + (m ? Math.min(100, Math.round(v / m * 100)) : 0) + '%"></u></i></div>';
    const tfe = plan[i].reduce((n, id, s) => n + (doneSet.has(i + '-' + s) ? Math.round(fatOf(DISHES[id]) * pf(i, s)) : 0), 0), C = 2 * Math.PI * 52;
    return '<section class="hoy"><p class="k">' + (i === todayIdx ? 'Hoy' : DAYS[i].day) + (abMode || forced ? ' · Menú ' + activeWeek() : '') + (settings.gym[i] ? '<span class="gymtag">' + icon('gym') + 'Entreno</span>' : '') + '</p>' +
      (settings.uiRings ? '<div class="hoy-g"><div class="ring kc" role="img" aria-label="' + te + ' de ' + total + ' kilocalorías"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-width="11"/><circle data-k="kcal" data-to="' + (C * pct / 100).toFixed(1) + '" cx="60" cy="60" r="52" fill="none" stroke="' + (pct ? 'var(--saffron)' : 'none') + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + (C * pct / 100).toFixed(1) + ' 330" transform="rotate(-90 60 60)"/></svg><div><b>' + te.toLocaleString('es-ES') + '</b><small>de ' + total.toLocaleString('es-ES') + ' kcal</small></div></div>' +
        '<div class="mbs">' + barra('Proteína', tpe, prot, 'p') + barra('Carbos', tce, mc.c, 'c') + barra('Grasas', tfe, mc.f, 'g') + '</div></div>'
        : '<div class="nums"><b>' + te + '</b><span>de ' + total + ' kcal</span></div><div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>') +
      pre + mateDay(i) + (tip ? '<p class="sub">' + tip + '</p>' : '') + foot + '</section>';
  }

  function extrasHTML(i) {
    const list = extras[i] || [];
    return '<div class="extras"><h3>Fuera del plan</h3>' +
      (list.length ? '<ul>' + list.map((x, n) => '<li><span>' + esc(x.n) + '</span><b>' + x.k + ' kcal</b><button data-act="xdel" data-d="' + i + '" data-n="' + n + '" aria-label="Quitar">' + icon('x') + '</button></li>').join('') + '</ul>'
        : '<p class="empty-note" style="margin:0 0 12px">Si comes algo que no está en el menú, apúntalo aquí y el día lo cuenta.</p>') +
      '<button class="tool" data-act="xadd" data-d="' + i + '">' + icon('plus') + 'Añadir comida extra</button></div>';
  }

  function renderMenu() {
    let totalKcal = 0, totalProt = 0;
    for (let d = 0; d < 7; d++) { totalKcal += dayKcal(d); totalProt += dayProt(d); }
    const i = selDay;
    const moodHTML = () => {
      const m = mood[dayISO(i)] || {};
      const row = (k, label) => '<div class="mrow"><span>' + label + '</span><div>' + [1, 2, 3, 4, 5].map((n) => '<button data-act="mood" data-d="' + i + '" data-k="' + k + '" data-v="' + n + '" aria-pressed="' + (m[k] === n) + '">' + n + '</button>').join('') + '</div></div>';
      return '<div class="mood"><h3>Cómo te ha ido</h3>' + row('s', 'Sueño') + row('e', 'Energía') + '<p class="empty-note" style="margin:0">1 = fatal, 5 = genial. Sirve para ver si comer más te da más energía.</p></div>';
    };
    $('#menu').innerHTML = daySummary(i) + '<section class="day" id="day-' + i + '">' +
      plan[i].map((id, s) => mealHTML(DISHES[id], i, s, i === todayIdx && s === [0, 1, 2, 3].find((x) => !doneSet.has(i + '-' + x)))).join('') + '</section>' + extrasHTML(i) + (settings.uiMood ? moodHTML() : '') + (settings.uiWater ? waterHTML(i) : '');
    animRings(); countTo($('#st-kcal'), Math.round(totalKcal / 7)); countTo($('#st-prot'), Math.round(totalProt / 7));
  }

  let comodinFilter = 'all', comodinQuery = '';
  $('#days').innerHTML = DAYS.map((D, i) =>
    '<button class="chip' + (i === todayIdx ? ' is-today' : '') + '" data-day="' + i + '"' + (i === todayIdx ? ' aria-current="true"' : '') + ' aria-label="' + D.day + '">' + D.short + '</button>').join('');

  function setActiveDay(i) {
    document.querySelectorAll('.chip').forEach((c) => {
      if (+c.dataset.day === i) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
    });
  }
  $('#days').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    selDay = +b.dataset.day;
    setActiveDay(selDay); lastRing = {};
    renderMenu(); replay($('#menu'), 'anim');
  });

  /* ================= Ventana emergente ================= */
  let lastBtn = null;
  let sheetT = null;
  function openSheet(html, btn) {
    clearTimeout(sheetT); $('#overlay').classList.remove('bye');
    $('#sheet-body').innerHTML = html;
    lastBtn = btn || null;
    $('#overlay').hidden = false;
    document.body.style.overflow = 'hidden';
    $('#sheet-body').scrollTop = 0;
    $('#close').focus();
  }
  function closeSheet() {
    clearTimeout(sheetT); $('#overlay').classList.add('bye');
    sheetT = setTimeout(() => { $('#overlay').hidden = true; $('#overlay').classList.remove('bye'); }, reduceMotion ? 0 : 200);
    if (!cook) document.body.style.overflow = '';
    if (lastBtn && document.body.contains(lastBtn)) lastBtn.focus();
  }
  $('#close').addEventListener('click', closeSheet);
  $('#overlay').addEventListener('click', (e) => { if (e.target === $('#overlay')) closeSheet(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#overlay').hidden && !$('#overlay').classList.contains('bye')) closeSheet(); });

  function timerText(secs) {
    const m = Math.floor(secs / 60), s = secs % 60;
    return (m ? m + ' min' : '') + (m && s ? ' ' : '') + (s ? s + ' s' : '');
  }

  let recChecks = null;
  function openRecipe(id, btn, d, sl) {
    const m = DISHES[id];
    const f = d === null || d === undefined ? SC() : pf(d, sl), fb = d === null || d === undefined ? mfLoose(m) : mf(d, sl), ft = f + fb;
    const po = d === null || d === undefined ? 1 : (portions[d + '-' + sl] || 1), inP = !(d === null || d === undefined);
    const rk = ratings[noteKey(m.id)] || 0;
    const starRow = '<div class="stars"><span>Tu nota</span>' + [1, 2, 3, 4, 5].map((n) => '<button data-rate="' + n + '" aria-pressed="' + (rk >= n) + '" aria-label="' + n + ' estrellas">★</button>').join('') + '</div>';
    const likeButtons = '<div class="tools" style="margin:12px 0 0"><button class="tool" data-like="1" aria-pressed="' + (likes[m.id] === 1) + '">' + icon('heart') + 'Me gusta</button><button class="tool" data-like="-1" aria-pressed="' + (likes[m.id] === -1) + '">' + icon('ban') + 'No me gusta</button></div>';
    const portionNote = fb ? '<p class="field-note">Cantidades para cocinar para ti y ' + esc(settings.mate.name) + '. Con más cantidad, algún paso puede tardar un poco más.</p>' : Math.abs(f - 1) < 0.02 ? '' : '<p class="field-note">Cantidades calculadas para tu ración' + (po !== 1 ? ' ' + pfLabel(po) : '') + ' (' + Math.round(m.kcal * f) + ' kcal). Si un paso menciona piezas sueltas, manda esta lista.</p>';
    recChecks = { ing: {}, step: {} };
    const rTile = (v, l) => '<div><b>' + v + '</b><small>' + l + '</small></div>';
    const stepsRaw = m.steps.map((raw) => { const mt = raw.match(/^(.*?)\s*@(\d+)$/); return { text: scaleGrams(mt ? mt[1] : raw, ft), secs: mt ? +mt[2] : 0 }; });
    const stepsHTML = stepsRaw.map((s, idx) => '<div class="step-row" data-step="' + idx + '"><span class="sn">' + (idx + 1) + '</span><div style="flex:1"><p class="stxt">' + esc(s.text) + '</p>' +
      (s.secs ? '<button class="timer-btn" data-tid="' + m.id + '#' + idx + '" data-secs="' + s.secs + '" data-label="' + esc(m.name) + ', paso ' + (idx + 1) + '">' + icon('timer') + '' + timerText(s.secs) + '</button>' : '') + '</div></div>').join('');
    openSheet(
      artHero(m) +
      '<p class="rkick">' + (m.cat === 'main' ? 'Comida o cena' : 'Desayuno o merienda') + ' · ' + esc(m.time) + ' · ≈ ' + eur(dishCost(m.id) * ft) + (fb ? ' los dos' : '') + '</p><h2 class="rtitle" id="r-title">' + esc(m.name) + '</h2>' +
      '<div class="rmeta">' + rTile(Math.round(m.kcal * f), 'kcal') + rTile(Math.round((m.prot || 0) * f) + ' g', 'proteína') + rTile(Math.round((m.c || 0) * f) + ' g', 'carbos') + rTile(Math.round(fatOf(m) * f) + ' g', 'grasas') + rTile((m.fi || 0) ? Math.round((m.fi || 0) * f) + ' g' : '–', 'fibra') + '</div>' +
      splitHTML(m, f, fb) + '<button class="cta-cook" data-cook="' + m.id + '"' + (d === null || d === undefined ? '' : ' data-cd="' + d + '" data-cs="' + sl + '"') + '>' + icon('flame') + 'Cocinar paso a paso</button>' + (inP ? '' : '<button class="tool wide2" data-addmenu="' + m.id + '">' + icon('plus') + 'Añadir a mi menú</button>') +
      likeButtons + starRow +
      '<h3>Ingredientes</h3>' + portionNote + '<ul class="ring-list" id="rec-ing">' + m.items.map((it, idx) => { const so = subsFor(it); return '<li data-ing="' + idx + '"><span class="sb">' + icon('check') + '</span><span class="txt">' + esc(scaleItem(it, ft, fb > 0)) + splitOf(it, f, fb) + '</span>' + (so ? '<button class="sub-btn" data-subi aria-label="Ver sustitutos">' + icon('swap') + '</button>' : '') + (so ? '<div class="sub-note" hidden style="flex-basis:100%">Sustituto: ' + esc(so) + '</div>' : '') + '</li>'; }).join('') + '</ul>' +
      '<h3>Paso a paso</h3><div class="rprog"><div class="bar-mini"><i id="rec-prog-i" style="width:0%"></i></div><span id="rec-prog-t">0/' + m.steps.length + '</span></div>' +
      '<div id="rec-steps">' + stepsHTML + '</div>' +
      '<div class="tip"><b>El truco del chef.</b> ' + esc(m.tip) + '</div>' +
      '<h3>Mis notas</h3><p class="field-note" style="margin:0 0 6px">Se muestran en este plato cada vez que sale en tu menú.</p>' +
      '<textarea class="b-text" id="n-text" rows="3" style="margin-top:0" placeholder="Ej. Me sobró arroz, ponle menos"></textarea>' +
      '<div class="tools"><button class="tool" data-note-save>Guardar nota</button></div>' +
      (sampleFn ? '<div class="tools"><button class="tool" data-ask-chef="' + m.id + '">' + icon('chat') + 'Preguntar al chef sobre este plato</button></div>' : '') +
      (m.custom ? '<div class="tools"><button class="tool" data-del-dish="' + m.id + '">' + icon('trash') + 'Borrar mi plato</button></div>' : '') +
      '<p class="bon">¡Buen provecho!</p>', btn);
    $('#sheet-body').dataset.rid = m.id;
    if ($('#n-text')) $('#n-text').value = notes[noteKey(m.id)] || '';
    syncTimers();
  }
  function updateRecProg() {
    if (!recChecks) return;
    const n = document.querySelectorAll('#rec-steps .step-row').length, done = Object.keys(recChecks.step).filter((k) => recChecks.step[k]).length;
    const bar = $('#rec-prog-i'), txt = $('#rec-prog-t');
    if (bar) bar.style.width = (n ? Math.round(done / n * 100) : 0) + '%';
    if (txt) txt.textContent = done + '/' + n;
  }
  function openSwap(i, s, btn) {
    const cat = SLOT_CAT[s], cur = DISHES[plan[i][s]];
    const used = new Set(); plan.forEach((r) => r.forEach((id) => used.add(id)));
    const all = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => !m.left && m.cat === cat && m.id !== cur.id && cabe(m));
    const row = (m, extra) => '<button class="opt" data-pick="' + m.id + '">' + artTile(m, 'sm') +
      '<span><b>' + esc(m.name) + (ratings[m.id] ? ' ★' + ratings[m.id] : '') + '</b><small>' + (extra || m.time) + '</small></span><span class="k">' + kcOf(m) + ' kcal</span></button>';
    const byRate = (a, b) => (ratings[b.id] || 3) - (ratings[a.id] || 3); all.sort(byRate);
    const liked = all.filter((m) => likes[m.id] === 1), disliked = all.filter((m) => likes[m.id] === -1), rest = all.filter((m) => !likes[m.id]);
    const free = rest.filter((m) => !used.has(m.id)), inMenu = rest.filter((m) => used.has(m.id));
    let sobras = [];
    if (cat === 'main') {
      const seen = {};
      plan.forEach((r, di) => r.forEach((id, ds) => {
        const m = DISHES[id];
        if (di * 4 + ds < i * 4 + s && m.cat === 'main' && !m.left && !seen[id] && DISHES['L:' + id]) {
          seen[id] = 1; sobras.push({ m: DISHES['L:' + id], from: DAYS[di].short + ' ' + SLOT_NAME[ds].replace(/^la |^el /, '') });
        }
      }));
    }
    openSheet(
      '<div class="chef"><span class="big" aria-hidden="true">' + icon('swap') + '</span><div><small>Cambiar plato</small>' +
      '<h2 id="r-title">' + DAYS[i].day + ': ' + SLOT_NAME[s] + '</h2></div></div>' +
      '<p class="cur">Ahora: ' + esc(cur.name) + ' (' + kcOf(cur) + ' kcal)</p>' +
      (sobras.length ? '<h3>Sobras (cocina doble)</h3><p class="field-note" style="margin:0 0 4px">Cocinas el doble un día y te ahorras cocinar otro. La compra se ajusta sola.</p>' + sobras.map((x) => row(x.m, 'cocinado ' + x.from)).join('') : '') +
      (liked.length ? '<h3>Tus favoritos</h3>' + liked.map((m) => row(m)).join('') : '') +
      (free.length ? '<h3>Del revulsivo</h3>' + free.map((m) => row(m)).join('') : '') +
      (inMenu.length ? '<h3>Ya en el menú</h3>' + inMenu.map((m) => row(m)).join('') : '') +
      (disliked.length ? '<h3>Descartados</h3>' + disliked.map((m) => row(m)).join('') : ''), btn);
    $('#sheet-body').dataset.d = i; $('#sheet-body').dataset.s = s;
  }

  let toastTimer;
  function toast(msg, undoFn) {
    const area = $('#toast-area');
    area.innerHTML = '<div class="dock-item"><span class="lbl"></span>' + (undoFn ? '<button id="undo">Deshacer</button>' : '') + '</div>';
    area.querySelector('.lbl').textContent = msg;
    if (undoFn) area.querySelector('#undo').addEventListener('click', () => { undoFn(); area.innerHTML = ''; });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { area.innerHTML = ''; }, 6000);
  }

  function applySwap(i, s, newId) {
    const oldId = plan[i][s], wasDone = doneSet.has(i + '-' + s);
    plan[i][s] = newId; doneSet.delete(i + '-' + s); delete portions[i + '-' + s];
    savePlan(); saveDone(); savePortions(); refreshAll();
    closeSheet();
    toast(DISHES[oldId].name + ' → ' + DISHES[newId].name, () => {
      plan[i][s] = oldId; if (wasDone) doneSet.add(i + '-' + s);
      savePlan(); saveDone(); refreshAll();
    });
  }

  $('#sheet-body').addEventListener('input', (e) => {
    const t = e.target;
    if (t.classList && t.classList.contains('pn')) { pantry[t.dataset.pn] = Math.max(0, parseFloat(String(t.value).replace(',', '.')) || 0); savePantry(); renderList(); }
    if (t.dataset && t.dataset.exp) { expiry[t.dataset.exp] = t.value; saveExpiry(); }
  });
  $('#sheet-body').addEventListener('click', (e) => {
    const pick = e.target.closest('.opt');
    if (pick && pick.dataset.pick) { applySwap(+$('#sheet-body').dataset.d, +$('#sheet-body').dataset.s, pick.dataset.pick); return; }
    const tb = e.target.closest('.timer-btn');
    if (tb) { if (tb.classList.contains('ok')) { delete timers[tb.dataset.tid]; syncTimers(); } else if (tb.classList.contains('done')) { ackTimer(tb.dataset.tid); delete timers[tb.dataset.tid]; syncTimers(); } else toggleTimer(tb.dataset.tid, +tb.dataset.secs, tb.dataset.label); return; }
    const xp = e.target.closest('[data-xp]');
    if (xp) { const q = XPRESETS[+xp.dataset.xp]; $('#x-name').value = q[0]; $('#x-kcal').value = q[1]; $('#x-prot').value = q[2]; return; }
    const xt = e.target.closest('[data-xt]');
    if (xt) { const q = xtpl[+xt.dataset.xt]; $('#x-name').value = q.n; $('#x-kcal').value = q.k; $('#x-prot').value = q.p || ''; return; }
    const xd = e.target.closest('[data-xtdel]');
    if (xd) { xtpl.splice(+xd.dataset.xtdel, 1); store.set('xtpl-v1', JSON.stringify(xtpl)); const dd0 = +$('#x-save').dataset.d; openExtra(dd0, lastBtn); return; }
    const uib = e.target.closest('[data-ui]');
    if (uib) {
      const k = uib.dataset.ui; settings[k] = !settings[k]; store.set('target-v1', JSON.stringify(settings));
      uib.setAttribute('aria-pressed', settings[k]); if (k === 'auto') refreshAll(); renderMenu(); renderStreak(); return;
    }
    const fsb = e.target.closest('[data-fs]');
    if (fsb) { applyFs(fsb.dataset.fs); document.querySelectorAll('[data-fs]').forEach((b) => b.setAttribute('aria-pressed', b === fsb ? 'true' : 'false')); return; }
    const cpb = e.target.closest('[data-compact]');
    if (cpb) { const on = store.get('compact-v1') !== '1'; applyCompact(on); cpb.setAttribute('aria-pressed', on ? 'true' : 'false'); return; }
    const th = e.target.closest('[data-th]');
    if (th) { applyTheme(th.dataset.th); document.querySelectorAll('[data-th]').forEach((b) => b.setAttribute('aria-pressed', b === th ? 'true' : 'false')); return; }
    const sb = e.target.closest('[data-subi]');
    if (sb) { const nt = sb.parentElement.querySelector('.sub-note'); if (nt) nt.hidden = !nt.hidden; return; }
    const bt = e.target.closest('[data-bt]');
    if (bt) { const r = lastRounds[+bt.dataset.bt]; if (r && !timers[r.key]) toggleTimer(r.key, r.secs, r.label); toast('Temporizador en marcha: ' + r.label); return; }
    const lid = e.target.closest('[data-likeid]');
    if (lid) { const id0 = lid.dataset.likeid; if (likes[id0] === 1) delete likes[id0]; else likes[id0] = 1; saveLikes(); lid.setAttribute('aria-pressed', likes[id0] === 1 ? 'true' : 'false'); refreshAll(); return; }
    const lk = e.target.closest('[data-like]');
    if (lk) { toggleLike(lk); return; }
    const gd = e.target.closest('[data-gd]');
    if (gd) {
      const n = +gd.dataset.gd; settings.gym[n] = settings.gym[n] ? 0 : 1;
      store.set('target-v1', JSON.stringify(settings)); gd.setAttribute('aria-pressed', settings.gym[n] ? 'true' : 'false'); renderMenu(); return;
    }
    const wk = e.target.closest('[data-wk]');
    if (wk) {
      forced = wk.dataset.wk; store.set('ab-force', JSON.stringify({ w: weekStart(), v: forced }));
      reloadPlan(); closeSheet(); toast('Ahora usas el menú ' + forced + '.'); return;
    }
    const ns = e.target.closest('[data-note-save]');
    if (ns) {
      const nk = noteKey($('#sheet-body').dataset.rid), tx = $('#n-text').value.trim().slice(0, 240);
      if (tx) notes[nk] = tx; else delete notes[nk];
      store.set('notes-v1', JSON.stringify(notes)); refreshAll(); toast(tx ? 'Nota guardada.' : 'Nota borrada.'); return;
    }
    const bg = e.target.closest('[data-budget]');
    if (bg) { const q = bg.dataset.budget.split(','); applySwap(+q[0], +q[1], q[2]); return; }
    const am = e.target.closest('[data-addmenu]'); if (am) { openAdd(am.dataset.addmenu, lastBtn); return; }
    const at = e.target.closest('[data-addto]'); if (at) { const q = at.dataset.addto.split(','); selDay = +q[0]; setActiveDay(selDay); applySwap(+q[0], +q[1], q[2]); return; }
    const av = e.target.closest('[data-avoid]');
    if (av) { const k = av.dataset.avoid, ix = settings.avoid.indexOf(k); if (ix >= 0) settings.avoid.splice(ix, 1); else settings.avoid.push(k); av.setAttribute('aria-pressed', ix < 0); store.set('target-v1', JSON.stringify(settings)); applyAvoid(); refreshAll(); return; }
    const ckb = e.target.closest('[data-cook]');
    if (ckb) { const dd = ckb.dataset.cd, ss = ckb.dataset.cs; closeSheet(); openCook(ckb.dataset.cook, dd === undefined ? null : +dd, ss === undefined ? null : +ss); return; }
    const ingr = e.target.closest('#rec-ing [data-ing]');
    if (ingr && recChecks) { const k = ingr.dataset.ing; recChecks.ing[k] = !recChecks.ing[k]; ingr.classList.toggle('on', !!recChecks.ing[k]); return; }
    const stepr = e.target.closest('#rec-steps .step-row');
    if (stepr && !e.target.closest('.timer-btn') && recChecks) { const k = stepr.dataset.step; recChecks.step[k] = !recChecks.step[k]; stepr.classList.toggle('on', !!recChecks.step[k]); updateRecProg(); return; }
    const rt = e.target.closest('[data-rate]');
    if (rt) {
      const nk = noteKey($('#sheet-body').dataset.rid), v = +rt.dataset.rate;
      if (ratings[nk] === v) delete ratings[nk]; else ratings[nk] = v;
      store.set('ratings-v1', JSON.stringify(ratings));
      document.querySelectorAll('#sheet-body [data-rate]').forEach((b) => b.setAttribute('aria-pressed', (ratings[nk] || 0) >= +b.dataset.rate ? 'true' : 'false'));
      refreshAll(); return;
    }
    const pwk = e.target.closest('[data-pw]');
    if (pwk) { togglePrevMeal(pwk.dataset.pw, pwk.checked); return; }
    const ask = e.target.closest('[data-ask-chef]');
    if (ask) {
      const dd0 = DISHES[ask.dataset.askChef]; closeSheet(); setTab('chef');
      $('#chef-input').value = 'Estoy haciendo «' + (dd0 ? dd0.name : 'este plato') + '». '; $('#chef-input').focus(); return;
    }
    const igl = e.target.closest('[data-imgoal]');
    if (igl) { igl.setAttribute('aria-pressed', igl.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); return; }
    const gdn = e.target.closest('[data-goday]');
    if (gdn) { closeSheet(); goDay(+gdn.dataset.goday); return; }
    const pt = e.target.closest('[data-pt]');
    if (pt) { const id0 = pt.dataset.pt; pantry[id0] = pantry[id0] > 0 ? 0 : 1; savePantry(); pt.setAttribute('aria-pressed', pantry[id0] > 0 ? 'true' : 'false'); renderList(); return; }
    const ea = e.target.closest('[data-exp-add]');
    if (ea) { expiry[ea.dataset.expAdd] = isoDate(new Date(Date.now() + 5 * 86400000)); saveExpiry(); openPantry(lastBtn); return; }
    const sda = e.target.closest('[data-supp-add]');
    if (sda) { const nm = SUPP_PRESETS[+sda.dataset.suppAdd]; if (supp.list.indexOf(nm) < 0) supp.list.push(nm); saveSupp(); renderMenu(); openSupps(lastBtn); return; }
    const sdd = e.target.closest('[data-supp-del]');
    if (sdd) { supp.list.splice(+sdd.dataset.suppDel, 1); saveSupp(); renderMenu(); openSupps(lastBtn); return; }
    const bdl = e.target.closest('[data-body-del]');
    if (bdl) { removePhoto('body', bdl.dataset.bodyDel).then(() => renderBody()); renderBody(); closeSheet(); toast('Foto quitada.'); return; }
    const rb = e.target.closest('[data-restore-base]');
    if (rb) { delete hiddenBase[rb.dataset.restoreBase]; saveHiddenBase(); renderList(); openSettings(lastBtn); return; }
    const tg = e.target.closest('[data-tdee-goal]');
    if (tg) { settings.kcal = +tg.dataset.tdeeGoal; store.set('target-v1', JSON.stringify(settings)); renderMenu(); toast('Objetivo: ' + settings.kcal + ' kcal al día.'); return; }
    const rp = e.target.closest('[data-rm-photo]');
    if (rp) { removePhoto('meal', rp.dataset.rmPhoto).then(() => { renderMenu(); renderAlbum(); }); renderMenu(); renderAlbum(); closeSheet(); toast('Foto quitada.'); return; }
    const ph = e.target.closest('[data-photo-open]');
    if (ph) { openPhoto(ph.dataset.photoOpen, ph); return; }
    const dd = e.target.closest('[data-del-dish]');
    if (dd) { deleteCustom(dd.dataset.delDish); return; }
    const id = e.target.id;
    if (id === 's-save') {
      const k = parseInt($('#s-kcal').value, 10), pr = parseInt($('#s-prot').value, 10), bu = Math.max(0, parseInt($('#s-budget').value, 10) || 0), wa = Math.min(8000, Math.max(1000, parseInt($('#s-water').value, 10) || 3000)), kr = Math.max(0, parseInt($('#s-krest').value, 10) || 0);
      if (!(k >= 1200 && k <= 6000) || !(pr >= 40 && pr <= 300)) { toast('Calorías entre 1200 y 6000, proteína entre 40 y 300 g.'); return; }
      settings = Object.assign({}, settings, { kcal: k, prot: pr, budget: bu, water: wa, kcalRest: (kr >= 1200 && kr <= 6000) ? kr : 0 }); store.set('target-v1', JSON.stringify(settings));
      refreshAll(); closeSheet(); toast('Objetivos guardados.');
    } else if (id === 'p-save') {
      const v = parseFloat($('#p-val').value.replace(',', '.'));
      if (!(v >= 0 && v < 500)) { toast('Escribe un precio válido.'); return; }
      userPrices[e.target.dataset.id] = Math.round(v * 100) / 100; pdates[e.target.dataset.id] = Date.now();
      store.set('pdates-v1', JSON.stringify(pdates)); store.set('prices-v1', JSON.stringify(userPrices)); renderList(); closeSheet(); toast('Precio guardado.');
    } else if (id === 'p-reset') {
      delete userPrices[e.target.dataset.id]; delete pdates[e.target.dataset.id];
      store.set('pdates-v1', JSON.stringify(pdates)); store.set('prices-v1', JSON.stringify(userPrices)); renderList(); closeSheet(); toast('Precio original restaurado.');
    } else if (id === 'pn-add') pantryAction('add');
    else if (id === 'pn-sub') pantryAction('sub');
    else if (id === 'pn-clear') pantryAction('clear');
    else if (id === 'supp-save') {
      const nm = $('#supp-name').value.trim().slice(0, 40);
      if (nm && supp.list.indexOf(nm) < 0) { supp.list.push(nm); saveSupp(); renderMenu(); }
      openSupps(lastBtn);
    } else if (id === 'sp-save') {
      const v = parseFloat($('#sp-val').value.replace(',', '.'));
      if (!(v > 0 && v < 2000)) { toast('Escribe el total del ticket.'); return; }
      spend[weekStart()] = { real: Math.round(v * 100) / 100, planned: Math.round(Object.keys(costs).reduce((a, k) => a + costs[k], 0) * 100) / 100 };
      store.set('spend-v1', JSON.stringify(spend)); renderHist(); closeSheet(); toast('Gasto guardado: ' + eur(v));
    } else if (id === 'rep-img') makeReport(lastBtn);
    else if (id === 'month-btn2') openMonthly(lastBtn);
    else if (id === 'trainer-go') makeTrainerImage(lastBtn);
    else if (id === 'cf-go') chefCreate();
    else if (id === 'im-go') chefImprove();
    else if (id === 'cf-photo') { chefFileMode = 'fridge'; $('#chef-photo').click(); }
    else if (id === 'x-est') estimateExtraText();
    else if (id === 'tk-read') readTicket();
    else if (id === 'tk-apply') applyTicket();
    else if (id === 'bt-all') {
      lastRounds.forEach((r) => { if (!timers[r.key]) toggleTimer(r.key, r.secs, r.label); });
      toast('Todos los temporizadores en marcha. Deja la pantalla encendida.');
    } else if (id === 'go-ticket') { closeSheet(); setTab('compra'); setTimeout(() => openTicket(null), 200); }
    else if (id === 'ap-go') onAddProductGo();
    else if (id === 'sh-save') { const x = extras_shop.find((y) => y.k === e.target.dataset.k); if (x) { x.p = Math.max(0, parseFloat($('#sh-val').value.replace(',', '.')) || 0); saveShopExtra(); renderList(); closeSheet(); toast('Precio guardado.'); } }
    else if (id === 'ab-toggle') {
      abMode = !abMode; forced = null; store.set('ab-mode', abMode ? '1' : '0'); store.set('ab-force', 'null');
      reloadPlan(); closeSheet(); toast(abMode ? 'Menús A y B activados. Cada lunes cambia.' : 'Vuelves a un solo menú.');
    } else if (id === 'sync-now') {
      if (!syncRef) toast('La copia en tu cuenta no está disponible en esta vista. Abre el enlace dentro de Claude.');
      else pushState().then(() => toast(syncState === 'cloud' ? 'Copia guardada en tu cuenta.' : 'No se pudo guardar en tu cuenta (' + syncErr + ').'));
    } else if (id === 'x-save') saveExtra(+e.target.dataset.d);
    else if (id === 'c-save') saveCustom();
    else if (id === 'b-copy') copyBackup();
    else if (id === 'b-file') saveBackupFile();
    else if (id === 'b-restore') restoreBackup();
  });

  function onAct(e) {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'recipe') openRecipe(b.dataset.id, b, b.dataset.d === undefined ? null : +b.dataset.d, b.dataset.s === undefined ? null : +b.dataset.s);
    else if (act === 'portion') {
      const k = b.dataset.d + '-' + b.dataset.s, cur = portions[k] || 1;
      const next = PF[(PF.indexOf(cur) + 1) % PF.length];
      if (next === 1) delete portions[k]; else portions[k] = next;
      savePortions(); refreshAll();
    }
    else if (act === 'addmenu') openAdd(b.dataset.id, b);
    else if (act === 'fav') { const id0 = b.dataset.id; if (likes[id0] === 1) delete likes[id0]; else likes[id0] = 1; saveLikes(); document.querySelectorAll('[data-act="fav"][data-id="' + id0 + '"]').forEach((x) => x.setAttribute('aria-pressed', likes[id0] === 1)); if (likes[id0]) b.classList.add('pop'); renderMenu(); }
    else if (act === 'swap') openSwap(+b.dataset.d, +b.dataset.s, b);
    else if (act === 'more') openMore(b.dataset.id, +b.dataset.d, +b.dataset.s, b);
    else if (act === 'xadd') openExtra(+b.dataset.d, b);
    else if (act === 'xdel') { (extras[+b.dataset.d] || []).splice(+b.dataset.n, 1); saveDone(); renderMenu(); }
    else if (act === 'done') {
      const k = b.dataset.d + '-' + b.dataset.s, di = +b.dataset.d;
      if (doneSet.has(k)) doneSet.delete(k); else doneSet.add(k);
      if (+b.dataset.s === 1 && di === todayIdx && settings.gym[di]) {
        if (doneSet.has(k)) ate[dayISO(di)] = Date.now(); else delete ate[dayISO(di)];
        store.set('ate-v1', JSON.stringify(ate));
      }
      saveDone(); renderMenu(); renderStreak(); if (doneSet.has(k)) { Native.success(); document.querySelectorAll('#menu .check[data-d="' + di + '"][data-s="' + b.dataset.s + '"]').forEach((c) => c.classList.add('pop')); }
      if (doneSet.has(k) && [0, 1, 2, 3].every((sl) => doneSet.has(di + '-' + sl)) && store.get('cele-' + dayISO(di)) !== '1') { store.set('cele-' + dayISO(di), '1'); celebrate(); }
    }
    else if (act === 'mood') {
      const iso = dayISO(+b.dataset.d), v = +b.dataset.v, k = b.dataset.k;
      mood[iso] = mood[iso] || {};
      if (mood[iso][k] === v) delete mood[iso][k]; else mood[iso][k] = v;
      store.set('mood-v1', JSON.stringify(mood)); renderMenu();
    }
    else if (act === 'gymtimer') {
      const key = 'gym-' + dayISO(todayIdx);
      if (!timers[key]) toggleTimer(key, Math.max(30, Math.round((+b.dataset.at - Date.now()) / 1000)), 'Ya puedes ir a entrenar ');
      toast((Native.on ? 'Te aviso aunque bloquees el móvil.' : 'Te aviso con un sonido. Deja la pantalla encendida.'));
    }
    else if (act === 'photo') { pendingPhoto = { i: +b.dataset.d, s: +b.dataset.s }; try { localStorage.setItem('pending-photo', JSON.stringify(pendingPhoto)); } catch (e) {} $('#photo-input').click(); }
    else if (act === 'photoview') openPhoto(photoKey(+b.dataset.d, +b.dataset.s), b);
    else if (act === 'surprise') surprise(+b.dataset.d, +b.dataset.s);
    else if (act === 'cook') openCook(b.dataset.id, +b.dataset.d, +b.dataset.s);
    else if (act === 'water') {
      const iso = dayISO(+b.dataset.d); water[iso] = Math.max(0, (water[iso] || 0) + (+b.dataset.v));
      store.set('water-v1', JSON.stringify(water)); renderMenu();
    }
    else if (act === 'supp') {
      const iso = dayISO(+b.dataset.d), nm = supp.list[+b.dataset.n]; supp.log[iso] = supp.log[iso] || [];
      const ix = supp.log[iso].indexOf(nm); if (ix >= 0) supp.log[iso].splice(ix, 1); else supp.log[iso].push(nm);
      store.set('supp-v1', JSON.stringify(supp)); renderMenu();
    }
    else if (act === 'suppedit') openSupps(b);
  }
  $('#menu').addEventListener('click', onAct);
  $('#comodin').addEventListener('click', onAct);
  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('.fchip'); if (!b) return;
    comodinFilter = b.dataset.f;
    document.querySelectorAll('.fchip').forEach((c) => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
    renderComodin();
  });

  /* ================= Temporizadores ================= */
  const timers = {};
  let ticker = null, actx = null, wakeLock = null, dockSig = '';

  function unlockAudio() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
    } catch (e) {}
  }
  function beep() {
    try {
      unlockAudio(); if (!actx) return;
      for (let n = 0; n < 3; n++) {
        const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + n * 0.45;
        o.connect(g); g.connect(actx.destination); o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.4, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
        o.start(t0); o.stop(t0 + 0.35);
      }
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) {}
  }
  var alarmLoop = null;
  function startAlarm() {
    if (alarmLoop) return;
    beep();
    let rings = 0;
    alarmLoop = setInterval(() => {
      const pending = Object.keys(timers).filter((k) => timers[k].done && !timers[k].ack);
      if (!pending.length) { clearInterval(alarmLoop); alarmLoop = null; return; }
      rings++; if (rings >= 14) { pending.forEach((k) => { timers[k].ack = true; }); clearInterval(alarmLoop); alarmLoop = null; syncTimers(); return; }
      beep();
    }, 4000);
  }
  function ackTimer(k) { if (timers[k]) timers[k].ack = true; }
  async function lockScreen() {
    try {
      if (navigator.wakeLock && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      }
    } catch (e) {}
  }
  function unlockScreen() { try { if (wakeLock) wakeLock.release(); } catch (e) {} wakeLock = null; }

  const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  function toggleTimer(key, secs, label) {
    if (timers[key]) delete timers[key];
    else {
      timers[key] = { end: Date.now() + secs * 1000, label: label, done: false };
      unlockAudio(); lockScreen();
      if (!ticker) ticker = setInterval(onTick, 250);
    }
    syncTimers();
  }

  function onTick() {
    const now = Date.now(); let fired = false;
    Object.keys(timers).forEach((k) => { const t = timers[k]; if (!t.done && now >= t.end) { t.done = true; t.ack = false; fired = true; } });
    if (fired) startAlarm();
    syncTimers();
  }

  function syncTimers() {
    const keys = Object.keys(timers), now = Date.now(); Native.sync(timers);
    if (!keys.length && ticker) { clearInterval(ticker); ticker = null; }
    if (!keys.some((k) => !timers[k].done)) unlockScreen(); else if (!wakeLock) lockScreen();
    if (!keys.some((k) => timers[k].done && !timers[k].ack) && alarmLoop) { clearInterval(alarmLoop); alarmLoop = null; }

    /* botones dentro de la receta */
    document.querySelectorAll('#sheet-body .timer-btn, #cook .timer-btn').forEach((b) => {
      const t = timers[b.dataset.tid], secs = +b.dataset.secs;
      b.classList.toggle('run', !!t && !t.done);
      b.classList.toggle('done', !!t && t.done && !t.ack);
      b.classList.toggle('ok', !!t && t.done && !!t.ack);
      b.textContent = !t ? 'Temporizador: ' + timerText(secs) : (t.done && !t.ack ? '¡Listo! Toca para apagar la alarma' : t.done ? 'Hecho' : clock(t.end - now) + ' (parar)');
    });

    /* barra inferior */
    const sig = keys.map((k) => k + (timers[k].done ? '!' : '')).join('|');
    const area = $('#timer-area');
    if (sig !== dockSig) {
      dockSig = sig;
      area.innerHTML = '';
      keys.forEach((k) => {
        const t = timers[k], div = document.createElement('div');
        div.className = 'dock-item' + (t.done ? (t.ack ? ' done' : ' done ring') : ''); div.dataset.k = k;
        div.innerHTML = '<span class="lbl"></span><b class="clock"></b><button>' + (t.done ? 'OK' : 'Parar') + '</button>';
        div.querySelector('.lbl').textContent = t.label;
        div.querySelector('button').addEventListener('click', () => { if (t.done) ackTimer(k); delete timers[k]; syncTimers(); });
        area.appendChild(div);
      });
    }
    area.querySelectorAll('.dock-item').forEach((div) => {
      const t = timers[div.dataset.k];
      if (t) div.querySelector('.clock').textContent = t.done ? '¡Listo!' : clock(t.end - now);
    });
    const ct = document.getElementById('cook-timers');
    if (ct && cook) {
      const sig2 = keys.map((k) => k + (timers[k].done ? '!' : '')).join('|');
      if (ct.dataset.sig !== sig2) {
        ct.dataset.sig = sig2;
        ct.innerHTML = keys.map((k) => '<div class="ct' + (timers[k].done ? (timers[k].ack ? ' done' : ' done ring') : '') + '" data-k="' + k + '"><span>' + esc(timers[k].label) + '</span><b class="cl"></b><button data-cook-stop="' + k + '">' + (timers[k].done ? 'OK' : 'Parar') + '</button></div>').join('');
      }
      ct.querySelectorAll('.ct').forEach((div) => { const t = timers[div.dataset.k]; if (t) div.querySelector('.cl').textContent = t.done ? '¡Listo!' : clock(t.end - now); });
    }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Object.keys(timers).some((k) => !timers[k].done)) { onTick(); lockScreen(); } });

  /* ================= Compra ================= */
  function p(n, s, pl) { return n + ' ' + (n === 1 ? s : pl); }
  function ce(t, size) { return Math.max(1, Math.ceil(t / size - 1e-9)); }
  function kgf(g) { return g >= 1000 ? String(Math.round(g / 10) / 100).replace('.', ',') + ' kg' : g + ' g'; }
  const same = (txt) => () => txt;

  const GROUPS = [
    { k: 'carb', title: 'Carbohidratos y masas' },
    { k: 'prot', title: 'Proteínas y carnes' },
    { k: 'lact', title: 'Lácteos, salsas y despensa' },
    { k: 'verd', title: 'Verduras' },
    { k: 'desa', title: 'Desayuno y merienda' },
    { k: 'fruta', title: 'Fruta' }
  ];
  /* Fruta de temporada: sale sola en la lista en sus meses */
  const SEASON = (a, z) => { const m = new Date().getMonth() + 1; return a <= z ? m >= a && m <= z : m >= a || m <= z; };
  const ITEMS = [
    ['macarrones', 'carb', (t) => p(ce(t, 500), 'paquete', 'paquetes') + ' de macarrones'],
    ['arroz', 'carb', (t) => p(ce(t, 1000), 'paquete', 'paquetes') + ' de arroz normal (redondo o largo)'],
    ['basmati', 'carb', (t) => p(ce(t, 500), 'paquete', 'paquetes') + ' de arroz basmati'],
    ['gnocchis', 'carb', (t) => p(ce(t, 500), 'paquete', 'paquetes') + ' de gnocchis frescos'],
    ['cuscus', 'carb', (t) => p(ce(t, 500), 'paquete', 'paquetes') + ' de cuscús'],
    ['tortillas', 'carb', (t) => p(ce(t, 8), 'paquete', 'paquetes') + ' de tortillas de trigo grandes'],
    ['panes', 'carb', (t) => p(ce(t, 4), 'paquete', 'paquetes') + ' de panes de hamburguesa grandes'],
    ['patatas', 'carb', (t) => p(ce(t, 2000), 'malla', 'mallas') + ' de patatas'],
    ['ensaladilla', 'carb', (t) => p(ce(t, 350), 'bolsa', 'bolsas') + ' de preparado de ensaladilla rusa congelada'],
    ['maiz', 'carb', (t) => p(ce(t, 150), 'lata pequeña', 'latas pequeñas') + ' de maíz dulce'],
    ['alubias', 'carb', (t) => p(ce(t, 240), 'bote', 'botes') + ' de alubias rojas cocidas'],
    ['lentejas', 'carb', (t) => p(ce(t, 400), 'bote', 'botes') + ' de lentejas cocidas'],
    ['pan-rallado', 'carb', same('1 bolsa de pan rallado')],
    ['pan', 'carb', (t) => p(ce(t, 1), 'barra', 'barras') + ' de pan'],
    ['pan-molde', 'carb', (t) => p(ce(t, 16), 'paquete', 'paquetes') + ' de pan de molde'],

    ['pollo-empanado', 'prot', (t) => p(ce(t, 400), 'paquete', 'paquetes') + ' de tiras de pollo empanado (congelado)'],
    ['entrecot', 'prot', (t) => p(ce(t, 1), 'entrecot', 'entrecots') + ' de vacuno Angus'],
    ['salmon', 'prot', (t) => p(ce(t, 250), 'lomo grande', 'lomos grandes') + ' de salmón fresco o congelado'],
    ['pechuga', 'prot', (t) => p(ce(t, 500), 'bandeja', 'bandejas') + ' de pechuga de pollo'],
    ['contramuslos', 'prot', (t) => p(ce(t, 500), 'bandeja', 'bandejas') + ' de contramuslos de pollo deshuesados'],
    ['carne-picada', 'prot', (t) => p(ce(t, 500), 'bandeja', 'bandejas') + ' de carne picada mixta o de pollo'],
    ['bacon', 'prot', (t) => p(ce(t, 150), 'paquete', 'paquetes') + ' de bacon en tiras'],
    ['atun', 'prot', (t) => ce(t, 1) + ' latas de atún al natural'],
    ['jamon', 'prot', (t) => p(ce(t, 100), 'sobre', 'sobres') + ' de jamón serrano en lonchas (100 g)'],
    ['hamburguesas', 'prot', (t) => p(ce(t, 2), 'pack', 'packs') + ' de 2 hamburguesas gruesas de vacuno o cerdo'],
    ['fiambre-pavo', 'prot', (t) => p(ce(t, 100), 'sobre', 'sobres') + ' de fiambre de pavo en lonchas'],
    ['huevos', 'prot', (t) => p(ce(t, 12), 'docena', 'docenas') + ' de huevos'],

    ['cottage', 'lact', (t) => p(ce(t, 200), 'tarrina', 'tarrinas') + ' de queso cottage'],
    ['rallado', 'lact', (t) => p(ce(t, 200), 'bolsa', 'bolsas') + ' de queso rallado para fundir'],
    ['emmental', 'lact', same('Queso emmental (en lonchas o rallado)')],
    ['lonchas', 'lact', (t) => p(ce(t, 10), 'sobre', 'sobres') + ' de queso en lonchas'],
    ['nata', 'lact', (t) => p(ce(t, 200), 'brik', 'briks') + ' de nata para cocinar (200 ml)'],
    ['cherry', 'lact', same('Bandeja de tomates cherry')],
    ['tomates', 'lact', (t) => p(ce(t, 1), 'tomate', 'tomates') + ' de ensalada'],
    ['aguacates', 'lact', (t) => p(ce(t, 1), 'aguacate', 'aguacates')],
    ['mayonesa', 'lact', same('Bote de mayonesa')],
    ['tomate-frito', 'lact', (t) => p(ce(t, 400), 'bote', 'botes') + ' de tomate frito estilo casero'],
    ['guacamole', 'lact', (t) => p(ce(t, 150), 'bote', 'botes') + ' de guacamole fresco'],
    ['aceite', 'lact', same('Aceite de oliva virgen extra')],
    ['soja', 'lact', same('Salsa de soja')],
    ['pimenton', 'lact', same('Pimentón (o comino)')],
    ['curry', 'lact', same('Curry en polvo')],
    ['ajo', 'lact', same('1 cabeza de ajos')],

    ['avena', 'desa', (t) => p(ce(t, 1000), 'paquete grande', 'paquetes grandes') + ' de avena (1 kg)'],
    ['chia', 'desa', same('1 bolsa de semillas de chía')],
    ['cacahuete', 'desa', same('1 bote de crema de cacahuete')],
    ['leche', 'desa', (t) => p(ce(t, 1000), 'litro', 'litros') + ' de leche entera'],
    ['yogur', 'desa', (t) => 'Yogur griego (' + kgf(t) + ' en total)'],
    ['miel', 'desa', same('1 bote de miel')],
    ['platanos', 'desa', (t) => p(ce(t, 1), 'plátano', 'plátanos')],
    ['proteina', 'desa', (t) => p(ce(t, 1000), 'bote', 'botes') + ' de proteína en polvo (1 kg)'],
    ['frutos-rojos', 'fruta', (t) => p(ce(t, 300), 'bolsa', 'bolsas') + ' de frutos rojos congelados (300 g)'],

    ['melon', 'fruta', same('1 melón piel de sapo (unos 2 kg)'), SEASON(6, 9)],
    ['sandia', 'fruta', same('1 trozo de sandía (unos 2 kg)'), SEASON(6, 9)],
    ['mandarinas', 'fruta', same('1 malla de mandarinas (1 kg)'), SEASON(10, 2)],
    ['fresas', 'fruta', same('1 tarrina de fresas (500 g)'), SEASON(3, 5)],
  ['espaguetis', 'carb', (t) => p(ce(t, 500), 'paquete', 'paquetes') + ' de espaguetis'],
    ['fideos', 'carb', (t) => p(ce(t, 250), 'paquete', 'paquetes') + ' de fideos de arroz'],
    ['quinoa', 'carb', (t) => p(ce(t, 500), 'paquete', 'paquetes') + ' de quinoa'],
    ['garbanzos', 'carb', (t) => p(ce(t, 400), 'bote', 'botes') + ' de garbanzos cocidos'],
    ['boniato', 'carb', (t) => p(ce(t, 1000), 'kilo', 'kilos') + ' de boniatos'],
    ['pita', 'carb', (t) => p(ce(t, 5), 'paquete', 'paquetes') + ' de pan de pita'],
    ['ternera', 'prot', (t) => p(ce(t, 300), 'bandeja', 'bandejas') + ' de tiras de ternera'],
    ['solomillo-cerdo', 'prot', (t) => p(ce(t, 500), 'solomillo', 'solomillos') + ' de cerdo (unos 500 g)'],
    ['chorizo', 'prot', (t) => p(ce(t, 200), 'sarta', 'sartas') + ' de chorizo para guisar'],
    ['merluza', 'prot', (t) => p(ce(t, 400), 'bolsa', 'bolsas') + ' de lomos de merluza (400 g)'],
    ['gambas', 'prot', (t) => p(ce(t, 250), 'bolsa', 'bolsas') + ' de gambas peladas congeladas'],
    ['salmon-ahumado', 'prot', (t) => p(ce(t, 100), 'sobre', 'sobres') + ' de salmón ahumado'],
    ['tofu', 'prot', (t) => p(ce(t, 250), 'bloque', 'bloques') + ' de tofu firme'],
    ['soja-tex', 'prot', (t) => p(ce(t, 250), 'paquete', 'paquetes') + ' de soja texturizada fina'],
    ['skyr', 'lact', (t) => p(ce(t, 450), 'tarrina', 'tarrinas') + ' de skyr natural'],
    ['bebida-soja', 'desa', (t) => p(ce(t, 1000), 'litro', 'litros') + ' de bebida de soja con calcio'],
    ['yogur-soja', 'lact', (t) => p(ce(t, 500), 'tarrina', 'tarrinas') + ' de yogur de soja (500 g)'],
    ['proteina-veg', 'desa', (t) => Math.round(t) + ' g de proteína vegetal en polvo'],
    ['levadura-nut', 'desa', () => '1 bote de levadura nutricional'],
    ['agave', 'desa', () => '1 bote de sirope de agave'],
    ['seitan', 'prot', (t) => p(ce(t, 250), 'paquete', 'paquetes') + ' de seitán'],
    ['parmesano', 'lact', (t) => p(ce(t, 200), 'cuña', 'cuñas') + ' de queso parmesano'],
    ['mozzarella', 'lact', (t) => p(ce(t, 125), 'bola', 'bolas') + ' de mozzarella fresca'],
    ['feta', 'lact', (t) => p(ce(t, 200), 'tarrina', 'tarrinas') + ' de queso feta'],
    ['queso-crema', 'lact', (t) => p(ce(t, 200), 'tarrina', 'tarrinas') + ' de queso crema'],
    ['tomate-triturado', 'lact', (t) => p(ce(t, 400), 'bote', 'botes') + ' de tomate triturado'],
    ['leche-coco', 'lact', (t) => p(ce(t, 400), 'lata', 'latas') + ' de leche de coco'],
    ['pesto', 'lact', (t) => p(ce(t, 190), 'bote', 'botes') + ' de pesto'],
    ['hummus', 'lact', (t) => p(ce(t, 240), 'tarrina', 'tarrinas') + ' de hummus'],
    ['caldo', 'lact', (t) => p(ce(t, 1000), 'brik', 'briks') + ' de caldo (1 litro)'],
    ['canela', 'lact', same('Canela molida')],
    ['cebolla', 'verd', (t) => p(ce(t, 1), 'cebolla', 'cebollas')],
    ['pimiento', 'verd', (t) => p(ce(t, 1), 'pimiento', 'pimientos')],
    ['calabacin', 'verd', (t) => p(ce(t, 1), 'calabacín', 'calabacines')],
    ['pepino', 'verd', (t) => p(ce(t, 1), 'pepino', 'pepinos')],
    ['limon', 'verd', (t) => p(ce(t, 1), 'limón', 'limones')],
    ['zanahoria', 'verd', (t) => p(ce(t, 500), 'bolsa', 'bolsas') + ' de zanahorias'],
    ['brocoli', 'verd', (t) => p(ce(t, 400), 'brócoli', 'brócolis')],
    ['judias', 'verd', (t) => p(ce(t, 400), 'bolsa', 'bolsas') + ' de judías verdes congeladas'],
    ['espinacas', 'verd', (t) => p(ce(t, 300), 'bolsa', 'bolsas') + ' de espinacas'],
    ['champinones', 'verd', (t) => p(ce(t, 250), 'bandeja', 'bandejas') + ' de champiñones'],
    ['guisantes', 'verd', (t) => p(ce(t, 400), 'bolsa', 'bolsas') + ' de guisantes congelados'],
    ['lechuga', 'verd', same('1 lechuga romana')],
    ['granola', 'desa', (t) => p(ce(t, 400), 'paquete', 'paquetes') + ' de granola'],
    ['nueces', 'desa', (t) => p(ce(t, 200), 'bolsa', 'bolsas') + ' de nueces peladas'],
    ['chocolate', 'desa', (t) => p(ce(t, 100), 'tableta', 'tabletas') + ' de chocolate negro'],
    ['manzana', 'fruta', (t) => p(ce(t, 1), 'manzana', 'manzanas')],
    ['mango', 'fruta', (t) => p(ce(t, 1), 'mango', 'mangos')],
    ['pina', 'fruta', (t) => p(ce(t, 350), 'lata', 'latas') + ' de piña en su jugo']
    ];


  /* ---- Precios: w = confirmado en web (mercastic.es, 19 sep 2026), e = estimación, u = puesto por ti ---- */
  const PRICE = {
    'espaguetis': { p: 1.00, s: 'e', size: 500, u: 'paquete de espaguetis' },
    'fideos': { p: 1.60, s: 'e', size: 250, u: 'paquete de fideos de arroz' },
    'quinoa': { p: 2.60, s: 'e', size: 500, u: 'paquete de quinoa' },
    'garbanzos': { p: 0.85, s: 'e', size: 400, u: 'bote de garbanzos cocidos' },
    'boniato': { p: 2.20, s: 'e', size: 1000, u: 'kilo de boniatos' },
    'pita': { p: 1.20, s: 'e', size: 5, u: 'paquete de pan de pita' },
    'ternera': { p: 4.60, s: 'e', size: 300, u: 'bandeja de tiras de ternera' },
    'solomillo-cerdo': { p: 4.20, s: 'e', size: 500, u: 'solomillo de cerdo (unos 500 g)' },
    'chorizo': { p: 2.10, s: 'e', size: 200, u: 'sarta de chorizo para guisar' },
    'merluza': { p: 5.50, s: 'e', size: 400, u: 'bolsa de lomos de merluza (400 g)' },
    'gambas': { p: 4.20, s: 'e', size: 250, u: 'bolsa de gambas peladas congeladas' },
    'salmon-ahumado': { p: 3.30, s: 'e', size: 100, u: 'sobre de salmón ahumado' },
    'tofu': { p: 1.80, s: 'e', size: 250, u: 'bloque de tofu firme' },
    'soja-tex': { p: 1.60, s: 'e', size: 250, u: 'paquete de soja texturizada' },
    'skyr': { p: 1.90, s: 'e', size: 450, u: 'tarrina de skyr' },
    'bebida-soja': { p: 1.05, s: 'e', size: 1000, u: 'litro de bebida de soja' },
    'yogur-soja': { p: 1.60, s: 'e', size: 500, u: 'tarrina de yogur de soja (500 g)' },
    'proteina-veg': { p: 24, s: 'e', size: 1000, u: 'bote de proteína vegetal de 1 kg (precio aproximado, revísalo)' },
    'levadura-nut': { p: 3.50, s: 'e', size: 0, u: 'bote de levadura nutricional' },
    'agave': { p: 2.60, s: 'e', size: 0, u: 'bote de sirope de agave' },
    'seitan': { p: 2.80, s: 'e', size: 250, u: 'paquete de seitán' },
    'parmesano': { p: 3.60, s: 'e', size: 200, u: 'cuña de queso parmesano' },
    'mozzarella': { p: 0.95, s: 'e', size: 125, u: 'bola de mozzarella fresca' },
    'feta': { p: 2.20, s: 'e', size: 200, u: 'tarrina de queso feta' },
    'queso-crema': { p: 1.40, s: 'e', size: 200, u: 'tarrina de queso crema' },
    'tomate-triturado': { p: 0.60, s: 'e', size: 400, u: 'bote de tomate triturado' },
    'leche-coco': { p: 1.50, s: 'e', size: 400, u: 'lata de leche de coco' },
    'pesto': { p: 1.80, s: 'e', size: 190, u: 'bote de pesto' },
    'hummus': { p: 1.30, s: 'e', size: 240, u: 'tarrina de hummus' },
    'caldo': { p: 1.10, s: 'e', size: 1000, u: 'brik de caldo (1 litro)' },
    'canela': { p: 1.00, s: 'e', size: 0, u: 'canela molida' },
    'cebolla': { p: 0.25, s: 'e', size: 1, u: 'cebolla' },
    'pimiento': { p: 0.45, s: 'e', size: 1, u: 'pimiento' },
    'calabacin': { p: 0.50, s: 'e', size: 1, u: 'calabacín' },
    'pepino': { p: 0.40, s: 'e', size: 1, u: 'pepino' },
    'limon': { p: 0.30, s: 'e', size: 1, u: 'limón' },
    'zanahoria': { p: 0.80, s: 'e', size: 500, u: 'bolsa de zanahorias' },
    'brocoli': { p: 1.30, s: 'e', size: 400, u: 'brócoli' },
    'judias': { p: 1.30, s: 'e', size: 400, u: 'bolsa de judías verdes congeladas' },
    'espinacas': { p: 1.50, s: 'e', size: 300, u: 'bolsa de espinacas' },
    'champinones': { p: 1.30, s: 'e', size: 250, u: 'bandeja de champiñones' },
    'guisantes': { p: 1.10, s: 'e', size: 400, u: 'bolsa de guisantes congelados' },
    'lechuga': { p: 1.10, s: 'e', size: 0, u: 'lechuga romana' },
    'granola': { p: 2.60, s: 'e', size: 400, u: 'paquete de granola' },
    'nueces': { p: 2.70, s: 'e', size: 200, u: 'bolsa de nueces peladas' },
    'chocolate': { p: 1.50, s: 'e', size: 100, u: 'tableta de chocolate negro' },
    'manzana': { p: 0.35, s: 'e', size: 1, u: 'manzana' },
    'mango': { p: 1.40, s: 'e', size: 1, u: 'mango' },
    'pina': { p: 1.60, s: 'e', size: 350, u: 'lata de piña en su jugo' },
    mandarinas: { p: 1.80, s: 'e', size: 0, u: 'malla de 1 kg' },
    fresas: { p: 2.50, s: 'e', size: 0, u: 'tarrina de 500 g' },
    macarrones: { p: 0.80, s: 'w', size: 500, u: 'paquete de 500 g' },
    arroz: { p: 1.15, s: 'w', size: 1000, u: 'paquete de 1 kg (arroz redondo)' },
    basmati: { p: 1.10, s: 'w', size: 500, u: 'paquete de 500 g' },
    gnocchis: { p: 1.00, s: 'u', size: 500, u: 'paquete de 500 g' },
    cuscus: { p: 1.00, s: 'e', size: 500, u: 'paquete de 500 g' },
    tortillas: { p: 1.35, s: 'e', size: 8, u: 'paquete de 8 tortillas' },
    panes: { p: 1.30, s: 'e', size: 4, u: 'paquete de 4 panes' },
    patatas: { p: 1.90, s: 'e', size: 2000, u: 'malla de 2 kg' },
    ensaladilla: { p: 1.60, s: 'e', size: 350, u: 'bolsa de preparado' },
    maiz: { p: 0.35, s: 'e', size: 150, u: 'lata pequeña' },
    alubias: { p: 0.95, s: 'e', size: 240, u: 'bote de 400 g' },
    lentejas: { p: 0.85, s: 'e', size: 400, u: 'bote de 400 g' },
    'pan-rallado': { p: 0.80, s: 'e', size: 0, u: 'bolsa' },
    pan: { p: 0.55, s: 'e', size: 1, u: 'barra de pan' },
    'pan-molde': { p: 1.35, s: 'e', size: 16, u: 'paquete de pan de molde' },

    'pollo-empanado': { p: 3.50, s: 'e', size: 400, u: 'paquete de 400 g' },
    entrecot: { p: 4.50, s: 'e', size: 1, u: 'entrecot de unos 250 g' },
    salmon: { p: 4.10, s: 'e', size: 250, u: 'lomo de unos 250 g' },
    pechuga: { p: 3.10, s: 'w', size: 500, u: 'bandeja de 500 g (6,20 €/kg)' },
    contramuslos: { p: 2.10, s: 'w', size: 500, u: 'bandeja de 500 g (4,20 €/kg de contramuslo; deshuesados puede costar más)' },
    'carne-picada': { p: 3.80, s: 'e', size: 500, u: 'bandeja de 500 g' },
    bacon: { p: 1.90, s: 'e', size: 150, u: 'paquete de bacon' },
    atun: { p: 0.85, s: 'e', size: 1, u: 'lata' },
    jamon: { p: 2.10, s: 'e', size: 100, u: 'sobre de 100 g' },
    'fiambre-pavo': { p: 1.25, s: 'e', size: 100, u: 'sobre de 100 g' },
    huevos: { p: 3.00, s: 'w', size: 12, u: 'docena de huevos M' },
    hamburguesas: { p: 2.60, s: 'e', size: 2, u: 'pack de 2 hamburguesas' },

    cottage: { p: 1.35, s: 'w', size: 200, u: 'tarrina' },
    rallado: { p: 1.90, s: 'w', size: 200, u: 'bolsa de 200 g' },
    emmental: { p: 1.80, s: 'e', size: 0, u: 'bolsa de emmental' },
    lonchas: { p: 1.60, s: 'e', size: 10, u: 'sobre de lonchas' },
    nata: { p: 1.00, s: 'e', size: 200, u: 'brik de 200 ml' },
    cherry: { p: 1.30, s: 'e', size: 0, u: 'bandeja' },
    tomates: { p: 0.40, s: 'e', size: 1, u: 'tomate de ensalada' },
    aguacates: { p: 0.95, s: 'e', size: 1, u: 'aguacate' },
    mayonesa: { p: 1.65, s: 'e', size: 0, u: 'bote' },
    'tomate-frito': { p: 1.10, s: 'e', size: 400, u: 'bote de 400 g' },
    guacamole: { p: 3.95, s: 'w', size: 500, u: 'bote de 500 g' },
    aceite: { p: 4.27, s: 'w', size: 0, u: 'litro de aceite de oliva virgen extra (4,27 €/l)' },
    soja: { p: 1.20, s: 'e', size: 0, u: 'botella' },
    pimenton: { p: 1.00, s: 'e', size: 0, u: 'bote' },
    curry: { p: 1.20, s: 'e', size: 0, u: 'bote' },
    ajo: { p: 0.50, s: 'e', size: 0, u: 'cabeza de ajos' },

    avena: { p: 1.60, s: 'e', size: 1000, u: 'paquete de 1 kg' },
    chia: { p: 2.50, s: 'e', size: 0, u: 'bolsa' },
    cacahuete: { p: 2.40, s: 'e', size: 0, u: 'bote' },
    leche: { p: 0.96, s: 'w', size: 1000, u: 'litro de leche entera' },
    yogur: { p: 2.90, s: 'e', size: 1000, frac: true, u: 'kilo de yogur griego' },
    miel: { p: 3.20, s: 'e', size: 0, u: 'bote' },
    proteina: { p: 22.00, s: 'e', size: 1000, u: 'bote de proteína de 1 kg (precio aproximado, revísalo)' },
    'frutos-rojos': { p: 2.50, s: 'e', size: 300, u: 'bolsa de frutos rojos 300 g (precio aproximado)' },
    platanos: { p: 0.27, s: 'w', size: 1, u: 'plátano (1,80 €/kg, unos 150 g cada uno)' },

    melon: { p: 1.40, s: 'w', size: 0, u: 'melón piel de sapo de 2 kg (0,70 €/kg)' },
    sandia: { p: 1.20, s: 'w', size: 0, u: 'trozo de sandía de 2 kg (0,60 €/kg)' }
  };
  const PRICE_TS = Date.UTC(2026, 8, 19);
  let pdates = {};
  try { pdates = JSON.parse(store.get('pdates-v1') || '{}') || {}; } catch (e) { pdates = {}; }
  let userPrices = {};
  try { userPrices = JSON.parse(store.get('prices-v1') || '{}') || {}; } catch (e) { userPrices = {}; }
  const eur = (x) => x.toFixed(2).replace('.', ',') + ' €';
  function priceInfo(id, t) {
    const pr = PRICE[id]; if (!pr) return null;
    const own = userPrices[id] !== undefined;
    const unit = own ? userPrices[id] : pr.p;
    const packs = pr.frac ? t / pr.size : (pr.size ? ce(t, pr.size) : 1);
    const age = (Date.now() - (own ? (pdates[id] || PRICE_TS) : PRICE_TS)) / 864e5;
    const kind = own ? 'u' : pr.s;
    return { unit: unit, packs: packs, cost: unit * packs, kind: kind, old: kind !== 'e' && age > 30 };
  }
  let costs = {}, kinds = {}, stale = {};

  /* ---- Orden por pasillos (aproximado; cada tienda es distinta) ---- */
  const AISLES = [
    { k: 'fv', title: 'Fruta y verdura' }, { k: 'char', title: 'Charcutería y quesos' }, { k: 'carn', title: 'Carnicería' },
    { k: 'pesc', title: 'Pescadería' }, { k: 'lact', title: 'Lácteos y huevos' }, { k: 'pan', title: 'Panadería' },
    { k: 'pasta', title: 'Pasta, arroz y legumbres' }, { k: 'cons', title: 'Conservas y salsas' }, { k: 'desp', title: 'Despensa' }, { k: 'cong', title: 'Congelados' }
  ];
  const AISLE_OF = {
    mandarinas: 'fv', fresas: 'fv',
    'espaguetis': 'pasta',
    'fideos': 'pasta',
    'quinoa': 'pasta',
    'garbanzos': 'pasta',
    'boniato': 'fv',
    'pita': 'pan',
    'ternera': 'carn',
    'solomillo-cerdo': 'carn',
    'chorizo': 'char',
    'merluza': 'pesc',
    'gambas': 'cong',
    'salmon-ahumado': 'pesc',
    'tofu': 'lact', 'skyr': 'lact', 'bebida-soja': 'lact', 'yogur-soja': 'lact', 'seitan': 'lact', 'proteina-veg': 'desp', 'levadura-nut': 'desp', 'agave': 'desp',
    'soja-tex': 'pasta',
    'parmesano': 'char',
    'mozzarella': 'char',
    'feta': 'char',
    'queso-crema': 'char',
    'tomate-triturado': 'cons',
    'leche-coco': 'cons',
    'pesto': 'cons',
    'hummus': 'char',
    'caldo': 'cons',
    'canela': 'desp',
    'cebolla': 'fv',
    'pimiento': 'fv',
    'calabacin': 'fv',
    'pepino': 'fv',
    'limon': 'fv',
    'zanahoria': 'fv',
    'brocoli': 'fv',
    'judias': 'cong',
    'espinacas': 'fv',
    'champinones': 'fv',
    'guisantes': 'cong',
    'lechuga': 'fv',
    'granola': 'desp',
    'nueces': 'desp',
    'chocolate': 'desp',
    'manzana': 'fv',
    'mango': 'fv',
    'pina': 'cons',
    tomates: 'fv', cherry: 'fv', aguacates: 'fv', ajo: 'fv', patatas: 'fv', platanos: 'fv', melon: 'fv', sandia: 'fv',
    jamon: 'char', 'fiambre-pavo': 'char', bacon: 'char', rallado: 'char', emmental: 'char', lonchas: 'char', cottage: 'char', guacamole: 'char',
    pechuga: 'carn', contramuslos: 'carn', 'carne-picada': 'carn', hamburguesas: 'carn', entrecot: 'carn', salmon: 'pesc',
    leche: 'lact', yogur: 'lact', nata: 'lact', huevos: 'lact',
    tortillas: 'pan', panes: 'pan', pan: 'pan', 'pan-molde': 'pan', 'pan-rallado': 'pan',
    macarrones: 'pasta', arroz: 'pasta', basmati: 'pasta', gnocchis: 'pasta', cuscus: 'pasta', alubias: 'pasta', lentejas: 'pasta', avena: 'pasta',
    atun: 'cons', maiz: 'cons', 'tomate-frito': 'cons', mayonesa: 'cons', soja: 'cons',
    aceite: 'desp', pimenton: 'desp', curry: 'desp', proteina: 'desp', chia: 'desp', cacahuete: 'desp', miel: 'desp',
    ensaladilla: 'cong', 'pollo-empanado': 'cong', 'frutos-rojos': 'cong',
  };
  let aisleMode = store.get('aisle-mode') === '1';


  /* ---- Catálogo extra: productos que no salen de ningún plato, para tener de donde elegir ---- */
  const EXTRA_CATALOG = [
    { g: 'Fruta y verdura', items: [
      ['Manzanas', 1.60], ['Peras', 1.80], ['Naranjas', 1.20], ['Fresas', 2.20], ['Uvas', 2.50], ['Kiwis', 1.90],
      ['Zanahorias', 0.90], ['Cebollas', 0.95], ['Pimientos', 1.70], ['Brócoli', 1.30], ['Champiñones', 1.40], ['Lechuga', 0.95], ['Espinacas congeladas', 1.10]
    ]},
    { g: 'Panadería y dulces', items: [
      ['Croissants', 1.80], ['Magdalenas', 1.70], ['Galletas María', 1.20], ['Cereales de chocolate', 2.60], ['Barritas de cereales', 2.10], ['Mermelada', 1.75], ['Nocilla o crema de cacao', 2.30]
    ]},
    { g: 'Bebidas', items: [
      ['Agua (pack de botellas)', 2.50], ['Zumo de naranja', 1.60], ['Refresco de cola', 1.50], ['Bebida isotónica', 1.80], ['Café molido', 3.20], ['Infusiones', 1.90], ['Batido de proteína', 1.20]
    ]},
    { g: 'Congelados y snacks', items: [
      ['Pizza congelada', 2.80], ['Helado', 3.50], ['Palomitas', 1.40], ['Patatas fritas de bolsa', 1.60], ['Frutos secos', 2.90], ['Verdura congelada variada', 1.50]
    ]},
    { g: 'Higiene y limpieza', items: [
      ['Papel higiénico', 4.50], ['Gel de ducha', 2.60], ['Champú', 3.10], ['Desodorante', 2.40], ['Detergente para la ropa', 5.90], ['Lavavajillas', 2.30], ['Bolsas de basura', 2.10], ['Pasta de dientes', 2.00]
    ]},
    { g: 'Otros', items: [
      ['Pilas', 3.00], ['Papel de cocina', 2.50], ['Film transparente', 1.80], ['Velas de cumpleaños', 1.00]
    ]}
  ];
  let extras_shop = [];
  try { extras_shop = JSON.parse(store.get('shop-extra-v1') || '[]') || []; } catch (e) { extras_shop = []; }
  const saveShopExtra = () => store.set('shop-extra-v1', JSON.stringify(extras_shop));
  const shopKeyCatalog = (name) => 'cat-' + name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');

  const checked = new Set();
  try { JSON.parse(store.get('compra-v2') || '[]').forEach((k) => checked.add(k)); } catch (e) {}
  let hideDone = store.get('compra-hide') === '1';
  let hiddenBase = {};
  try { hiddenBase = JSON.parse(store.get('hidden-base-v1') || '{}') || {}; } catch (e) { hiddenBase = {}; }
  const saveHiddenBase = () => store.set('hidden-base-v1', JSON.stringify(hiddenBase));
  let visibleIds = [];

  const TICK = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function computeNeed(pl, po) {
    const need = {}, custom = [];
    pl.forEach((r, i) => r.forEach((id, s) => {
      const f = (po[i + '-' + s] || 1) * SC() + mfOf(pl, i, s);
      needsOf(id).forEach((n) => { need[n[0]] = (need[n[0]] || 0) + n[1] * f; });
      const base = DISHES[id].left ? DISHES[DISHES[id].base] : DISHES[id];
      if (base && base.custom) (base.extraItems || base.items).forEach((t, n) => { const key = 'cx-' + base.id + '-' + n; if (!custom.some((c) => c.key === key)) custom.push({ key: key, txt: t }); });
    }));
    return { need: need, custom: custom };
  }
  function netNeed(full) {
    const net = {};
    Object.keys(full).forEach((k) => {
      const pr = PRICE[k]; let v = full[k];
      if (pr && pr.size === 0) v = pantry[k] > 0 ? 0 : v; else v = Math.max(0, v - (pantry[k] || 0));
      net[k] = v;
    });
    return net;
  }
  let lastFull = {}, bought = {};
  function renderList() {
    const cn = computeNeed(plan, portions), custom = cn.custom, need = netNeed(cn.need);
    lastFull = cn.need;
    visibleIds = []; costs = {}; kinds = {}; stale = {}; bought = {};
    const groups = aisleMode ? AISLES : GROUPS;
    const keyOf = aisleMode ? (it) => AISLE_OF[it[0]] : (it) => it[1];
    let html = groups.map((g) => {
      const its = ITEMS.filter((it) => keyOf(it) === g.k && !hiddenBase[it[0]] && (it[3] || need[it[0]] > 0));
      if (!its.length) return '';
      return '<section class="group" data-g="' + g.k + '"><h3><span>' + g.title + '</span><span class="cnt"></span></h3><ul>' +
        its.map((it) => {
          visibleIds.push(it[0]);
          const info = priceInfo(it[0], need[it[0]] || 1);
          if (info) { costs[it[0]] = info.cost; kinds[it[0]] = info.kind; if (info.old) stale[it[0]] = true; bought[it[0]] = PRICE[it[0]].size ? info.packs * PRICE[it[0]].size : 1; }
          const price = info ? '<button class="price ' + info.kind + '" data-price="' + it[0] + '" aria-label="Precio, tocar para cambiarlo">' + (info.kind === 'e' ? '≈ ' : '') + (info.old ? '! ' : '') + eur(info.cost) + '</button>' : '';
          return '<li data-key="' + it[0] + '"><label class="item"><input type="checkbox" data-key="' + it[0] + '"><span class="box">' + TICK + '</span><span class="txt">' + it[2](need[it[0]] || 1) + '</span></label>' + price + '<button class="li-del" data-del-base="' + it[0] + '" aria-label="Quitar de la lista">' + icon('x') + '</button></li>';
        }).join('') + '</ul></section>';
    }).join('');
    if (custom.length) {
      html += '<section class="group" data-g="cx"><h3><span>De tus platos</span><span class="cnt"></span></h3><ul>' +
        custom.map((c) => { visibleIds.push(c.key); return '<li data-key="' + c.key + '"><label class="item"><input type="checkbox" data-key="' + c.key + '"><span class="box">' + TICK + '</span><span class="txt">' + esc(c.txt) + '</span></label></li>'; }).join('') + '</ul></section>';
    }
    if (extras_shop.length) {
      html += '<section class="group" data-g="ex"><h3><span>Añadidos por ti</span><span class="cnt"></span></h3><ul>' +
        extras_shop.map((x) => {
          visibleIds.push(x.k); if (x.p > 0) { costs[x.k] = x.p; kinds[x.k] = 'u'; }
          const price = x.p > 0 ? '<button class="price u" data-shopprice="' + x.k + '">' + eur(x.p) + '</button>' : '';
          return '<li data-key="' + x.k + '"><label class="item"><input type="checkbox" data-key="' + x.k + '"><span class="box">' + TICK + '</span><span class="txt">' + esc(x.n) + '</span></label>' + price + '<button class="li-del" data-del-shop="' + x.k + '" aria-label="Quitar de la lista">' + icon('x') + '</button></li>';
        }).join('') + '</ul></section>';
    }
    $('#list').innerHTML = html;
    updateList();
  }

  function saveChecked() {
    store.set('compra-v2', JSON.stringify(Array.from(checked)));
    store.set('compra-hide', hideDone ? '1' : '0');
  }

  function updateList() {
    let done = 0, all = 0, left = 0, sure = 0;
    document.querySelectorAll('#list .group').forEach((g) => {
      const lis = g.querySelectorAll('li'); let d = 0;
      lis.forEach((li) => {
        const k = li.dataset.key, on = checked.has(k);
        li.querySelector('input').checked = on;
        li.classList.toggle('done', on);
        if (on) d++;
        const c = costs[k] || 0;
        all += c; if (!on) left += c;
        if (kinds[k] === 'w' || kinds[k] === 'u') sure++;
      });
      done += d;
      g.querySelector('.cnt').textContent = d + '/' + lis.length;
      g.classList.toggle('all-done', d === lis.length);
    });
    const total = visibleIds.length, pending = total - done, pct = total ? Math.round(done / total * 100) : 0;
    $('#prog-main').textContent = done + ' de ' + total + ' en casa';
    $('#prog-sub').textContent = pending === 0 ? 'No falta nada' : (pending === 1 ? 'Falta 1' : 'Faltan ' + pending);
    $('#meter-fill').style.width = pct + '%';
    $('#meter').setAttribute('aria-valuenow', pct);
    $('#pending-pill').textContent = pending;
    $('#cost-all').textContent = eur(all);
    $('#st-cost').textContent = '≈ ' + Math.round(all) + ' €';
    $('#bb-left').textContent = 'Te queda: ' + eur(left);
    $('#bb-count').textContent = pending === 0 ? 'Todo listo' : (pending === 1 ? 'Falta 1' : 'Faltan ' + pending);
    $('#cost-left').textContent = eur(left);
    $('#cost-note').textContent = 'Precios orientativos. Los marcados con ≈ son estimaciones. Toca un precio para poner el de tu tienda.' + (Object.keys(stale).length ? ' Hay ' + Object.keys(stale).length + (Object.keys(stale).length === 1 ? ' precio' : ' precios') + ' con más de un mes: revísa' + (Object.keys(stale).length === 1 ? 'lo.' : 'los.') : '');
    $('#ticket').classList.toggle('hide-done', hideDone);
    $('#ticket').classList.toggle('is-complete', pending === 0);
    $('#hide-btn').setAttribute('aria-pressed', hideDone ? 'true' : 'false');
    $('#aisle-btn').setAttribute('aria-pressed', aisleMode ? 'true' : 'false');
    $('#budget-btn').hidden = !(settings.budget > 0);
    if (settings.budget > 0) $('#cost-note').textContent += ' Presupuesto: ' + settings.budget + ' €. ' + (all > settings.budget ? 'Te pasas ' + eur(all - settings.budget) + '.' : 'Te sobran ' + eur(settings.budget - all) + '.');
  }

  $('#list').addEventListener('change', (e) => {
    const k = e.target.dataset && e.target.dataset.key; if (!k) return;
    if (e.target.checked) checked.add(k); else checked.delete(k);
    saveChecked(); updateList();
  });
  $('#hide-btn').addEventListener('click', () => { hideDone = !hideDone; saveChecked(); updateList(); });
  $('#aisle-btn').addEventListener('click', () => { aisleMode = !aisleMode; store.set('aisle-mode', aisleMode ? '1' : '0'); renderList(); });

  function openPrice(id, btn) {
    const pr = PRICE[id]; if (!pr) return;
    const own = userPrices[id] !== undefined, cur = own ? userPrices[id] : pr.p;
    const li = document.querySelector('#list li[data-key="' + id + '"] .txt');
    const days = Math.floor((Date.now() - (own ? (pdates[id] || PRICE_TS) : PRICE_TS)) / 864e5);
    const src = (own ? 'Este precio lo has puesto tú.' : (pr.s === 'w' ? 'Precio orientativo de supermercado (septiembre de 2026).' : pr.s === 'u' ? 'Precio orientativo de supermercado (septiembre de 2026).' : 'Es una estimación: cambia según la tienda y la zona.')) + (pr.s !== 'e' || own ? ' Tiene ' + days + (days === 1 ? ' día' : ' días') + (days > 30 ? ': puede haber cambiado, revísalo.' : '.') : '');
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('tag') + '</span><div><small>Precio</small><h2 id="r-title">' + (li ? li.textContent : id) + '</h2></div></div>' +
      '<p class="intro">Precio de 1 ' + pr.u + '. ' + src + '</p>' +
      '<div class="w-form" style="margin-top:14px"><label>Precio en euros<input id="p-val" type="text" inputmode="decimal" value="' + String(cur.toFixed(2)).replace('.', ',') + '"></label>' +
      '<button class="tool primary" id="p-save" data-id="' + id + '">Guardar precio</button></div>' +
      (own ? '<div class="tools"><button class="tool" id="p-reset" data-id="' + id + '">Volver al precio original</button></div>' : ''), btn);
  }
  $('#list').addEventListener('click', (e) => {
    const b = e.target.closest('.price'); if (b) { openPrice(b.dataset.price, b); return; }
    const sp = e.target.closest('[data-shopprice]'); if (sp) { openShopPrice(sp.dataset.shopprice, sp); return; }
    const ds = e.target.closest('[data-del-shop]'); if (ds) { delShopItem(ds.dataset.delShop); return; }
    const db_ = e.target.closest('[data-del-base]'); if (db_) { hideBaseItem(db_.dataset.delBase); return; }
  });
  function openShopPrice(k, btn) {
    const x = extras_shop.find((y) => y.k === k); if (!x) return;
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('tag') + '</span><div><small>Precio</small><h2 id="r-title">' + esc(x.n) + '</h2></div></div>' +
      '<div class="w-form" style="margin-top:0"><label class="wide">Precio en euros<input id="sh-val" type="text" inputmode="decimal" value="' + String(x.p.toFixed(2)).replace('.', ',') + '"></label>' +
      '<button class="tool primary wide" id="sh-save" data-k="' + k + '">Guardar precio</button></div>', btn);
  }

  let armed = false, armTimer;
  $('#reset-btn').addEventListener('click', function () {
    const b = this;
    if (!armed) {
      armed = true; b.textContent = 'Toca otra vez para confirmar';
      armTimer = setTimeout(() => { armed = false; b.innerHTML = icon('undo') + 'Desmarcar todo'; }, 3000);
      return;
    }
    clearTimeout(armTimer); armed = false; b.innerHTML = icon('undo') + 'Desmarcar todo';
    checked.clear(); saveChecked(); updateList();
  });

  /* ================= Peso ================= */
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const fmtDate = (iso) => { const q = iso.split('-'); return +q[2] + ' ' + MES[+q[1] - 1]; };
  const dayNum = (iso) => { const q = iso.split('-'); return Date.UTC(+q[0], +q[1] - 1, +q[2]) / 86400000; };
  const fmtKg = (x) => x.toFixed(1).replace('.', ',');
  let weights = [];
  try { weights = JSON.parse(store.get('peso-v1') || '[]').filter((x) => x && x.d && x.w > 0).map((x) => x.t ? x : { d: x.d, w: x.w, t: dayNum(x.d) * 86400000 }); } catch (e) { weights = []; }
  const saveWeights = () => store.set('peso-v1', JSON.stringify(weights));
  function dailyWeights() {
    const byDay = {};
    weights.forEach((x) => { if (!byDay[x.d] || x.t > byDay[x.d].t) byDay[x.d] = x; });
    return Object.keys(byDay).sort().map((d) => byDay[d]);
  }

  function weeklyRate(list) {
    const last = list[list.length - 1];
    const recent = list.filter((x) => dayNum(x.d) >= dayNum(last.d) - 28);
    const span = recent.length > 1 ? dayNum(last.d) - dayNum(recent[0].d) : 0;
    if (recent.length < 2 || span < 7) return null;
    const n = recent.length, xs = recent.map((x) => dayNum(x.d)), ys = recent.map((x) => x.w);
    const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
    let num = 0, den = 0;
    for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) * (xs[i] - mx); }
    return den ? (num / den) * 7 : 0;
  }

  function advice(list) {
    const wk = weeklyRate(list);
    if (wk === null) return '<b>Sigue anotando.</b> Con dos semanas de datos te digo cómo vas. Pésate siempre en las mismas condiciones, por ejemplo los domingos al levantarte.';
    const rate = (wk >= 0 ? '+' : '') + fmtKg(wk) + ' kg por semana';
    if (settings.goal === 'keep') return Math.abs(wk) <= 0.2 ? '<b>Te mantienes (' + rate + ').</b> Justo lo que buscas. Sigue igual.' : '<b>Tu peso se mueve (' + rate + ').</b> ' + (wk > 0 ? 'Quita' : 'Añade') + ' unas 150 kcal al día y revisa en dos semanas.';
    if (settings.goal === 'lose') return wk < -0.8 ? '<b>Bajas demasiado rápido (' + rate + ').</b> Añade unas 200 kcal al día. Si te notas sin energía, consulta con un profesional.' : wk <= -0.2 ? '<b>Vas bien (' + rate + ').</b> Es un ritmo que puedes sostener. Sigue igual.' : '<b>El peso apenas baja (' + rate + ').</b> Revisa que apuntas todo lo que comes. Si es así, quita unas 150 kcal al día.';
    if (wk < 0) return '<b>Estás perdiendo peso (' + rate + ').</b> Necesitas comer más: sube unas 200 kcal al día y revisa en dos semanas.';
    if (wk < 0.2) return '<b>Subes despacio (' + rate + ').</b> Añade unas 200 kcal al día y revisa en dos semanas.';
    if (wk <= 0.55) return '<b>Vas bien (' + rate + ').</b> Entre 0,25 y 0,5 kg a la semana es un buen ritmo de volumen. Sigue igual.';
    return '<b>Subes rápido (' + rate + ').</b> Parte de lo que ganas puede ser grasa. Quita unas 200 kcal al día y revisa en dos semanas.';
  }

  function adviceButton(list) {
    const wk = weeklyRate(list);
    if (wk === null || settings.goal !== 'gain' || (settings.avoid || []).length) return '';
    if (wk < 0.2) return '<div class="tools"><button class="tool primary" data-adv="up">' + icon('plus') + 'Aplicar +200 kcal: batido en todas las meriendas</button></div>';
    if (wk > 0.55) return '<div class="tools"><button class="tool primary" data-adv="down">' + icon('minus') + 'Aplicar -200 kcal: cenas en ración pequeña</button></div>';
    return '';
  }

  function applyAdvice(kind) {
    const snap = { plan: JSON.stringify(plan), portions: JSON.stringify(portions), done: Array.from(doneSet) };
    if (kind === 'up') {
      plan.forEach((r, i) => { r[2] = 'batido'; doneSet.delete(i + '-2'); delete portions[i + '-2']; });
    } else {
      for (let i = 0; i < 7; i++) { portions[i + '-3'] = 0.8; }
    }
    savePlan(); savePortions(); saveDone(); refreshAll();
    toast(kind === 'up' ? 'Meriendas cambiadas por el batido (+200 kcal al día).' : 'Cenas en ración pequeña (-200 kcal al día).', () => {
      plan = JSON.parse(snap.plan); portions = JSON.parse(snap.portions); doneSet = new Set(snap.done);
      savePlan(); savePortions(); saveDone(); refreshAll();
    });
  }
  $('#w-advice').addEventListener('click', (e) => { const b = e.target.closest('[data-adv]'); if (b) applyAdvice(b.dataset.adv); });

  function renderHist() {
    const line = (s, label) => {
      const n = s.n.reduce((a, b) => a + b, 0);
      const days = s.n.filter((x, i) => x > 0 || s.kcal[i] > 0).length;
      const kcal = s.kcal.reduce((a, b) => a + b, 0);
      return '<li><span>' + label + '</span><b>' + n + ' de 28 comidas' + (days ? ', ' + Math.round(kcal / days) + ' kcal al día' : '') + '</b></li>';
    };
    let html = line(weekSummary(), 'Esta semana');
    hist.slice().reverse().forEach((r) => { html += line(r.s, 'Semana del ' + fmtDate(r.w)); });
    if (!hist.length) html += '<li><span>Las semanas se guardan solas cada lunes.</span></li>';
    $('#w-hist').innerHTML = html;
    renderMood(); renderAlbum(); renderBody(); renderTdee(); renderPhase(); $('#s-chart').innerHTML = spendChartSVG();
    $('#k-chart').innerHTML = kcalChartSVG();
  }

  const tgt = () => settings.goal === 'lose' ? [-0.7, -0.3] : settings.goal === 'keep' ? [-0.05, 0.05] : [0.25, 0.5];
  const tgtTxt = () => settings.goal === 'lose' ? '-0,3 a -0,7 kg por semana' : settings.goal === 'keep' ? 'mantener el peso' : '+0,25 a +0,5 kg por semana';
  const CW = 320, CH = 190, CL = 36, CR = 14, CT = 14, CB = 40;
  const legend = () => '<rect x="' + CL + '" y="' + (CH - 16) + '" width="14" height="8" rx="2" fill="#F2B01E" opacity=".45"/><text x="' + (CL + 20) + '" y="' + (CH - 9) + '" font-size="10" fill="var(--muted)">Zona objetivo: ' + tgtTxt() + '</text>';

  function emptyChartSVG() {
    const inner = CH - CT - CB;
    let s = '<svg viewBox="0 0 ' + CW + ' ' + CH + '" role="img" aria-label="Gráfica del peso, todavía sin datos">';
    for (let i = 0; i <= 3; i++) {
      const y = CT + i * inner / 3;
      s += '<line x1="' + CL + '" x2="' + (CW - CR) + '" y1="' + y + '" y2="' + y + '" stroke="var(--line)" stroke-width="1"/>';
    }
    ['Sem 0', '2', '4', '6', '8'].forEach((t, i) => {
      const x = CL + i * (CW - CL - CR) / 4;
      s += '<text x="' + x + '" y="' + (CH - CB + 16) + '" text-anchor="' + (i === 0 ? 'start' : 'middle') + '" font-size="10" fill="var(--muted)">' + t + '</text>';
    });
    s += '<text x="' + (CL - 6) + '" y="' + (CT + 4) + '" text-anchor="end" font-size="10" fill="var(--muted)">kg</text>';
    const dn = settings.goal === 'lose', kp = settings.goal === 'keep', y0 = dn ? CT + 14 : kp ? CT + inner / 2 : CT + inner - 14, ya = dn ? CT + inner - 66 : kp ? y0 - 10 : CT + 16, yb = dn ? CT + inner - 22 : kp ? y0 + 10 : CT + 66;
    s += '<polygon points="' + (CL + 6) + ',' + y0 + ' ' + (CW - CR) + ',' + ya + ' ' + (CW - CR) + ',' + yb + '" fill="#F2B01E" opacity=".28"/>';
    s += '<line x1="' + (CL + 6) + '" y1="' + y0 + '" x2="' + (CW - CR) + '" y2="' + (ya + yb) / 2 + '" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 5"/>';
    s += '<text x="' + (CL + (CW - CL - CR) / 2) + '" y="' + (CT + inner - 6) + '" text-anchor="middle" font-size="12" fill="var(--muted)">Tu peso aparecerá aquí</text>';
    return s + legend() + '</svg>';
  }

  function chartSVG(list) {
    const first = list[0], d0 = dayNum(first.d), dl = dayNum(list[list.length - 1].d);
    const d1 = Math.max(dl, d0 + 56), weeks = (d1 - d0) / 7;
    const ws = list.map((x) => x.w), TG = tgt(), T0 = first.w + TG[0] * weeks, T1 = first.w + TG[1] * weeks;
    let lo = Math.floor(Math.min(Math.min.apply(null, ws), T0) - 0.5);
    let hi = Math.ceil(Math.max(Math.max.apply(null, ws), T1) + 0.5);
    if (hi - lo < 2) hi = lo + 2;
    const Xd = (n) => CL + (n - d0) / (d1 - d0) * (CW - CL - CR);
    const Y = (w) => CT + (hi - w) / (hi - lo) * (CH - CT - CB);
    const step = (hi - lo) <= 5 ? 1 : 2;
    let s = '<svg viewBox="0 0 ' + CW + ' ' + CH + '" role="img" aria-label="Gráfica del peso">';
    for (let v = lo; v <= hi; v += step) {
      s += '<line x1="' + CL + '" x2="' + (CW - CR) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--line)" stroke-width="1"/>' +
        '<text x="' + (CL - 6) + '" y="' + (Y(v) + 3.5) + '" text-anchor="end" font-size="10" fill="var(--muted)">' + v + '</text>';
    }
    s += '<polygon points="' + Xd(d0).toFixed(1) + ',' + Y(first.w).toFixed(1) + ' ' + Xd(d1).toFixed(1) + ',' + Y(T1).toFixed(1) + ' ' + Xd(d1).toFixed(1) + ',' + Y(T0).toFixed(1) + '" fill="#F2B01E" opacity=".28"/>';
    s += '<line x1="' + Xd(d0).toFixed(1) + '" y1="' + Y(first.w).toFixed(1) + '" x2="' + Xd(d1).toFixed(1) + '" y2="' + Y((T0 + T1) / 2).toFixed(1) + '" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="5 5"/>';
    if (list.length > 1) {
      s += '<polyline fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="' +
        list.map((x) => Xd(dayNum(x.d)).toFixed(1) + ',' + Y(x.w).toFixed(1)).join(' ') + '"/>';
    }
    list.forEach((x) => { s += '<circle cx="' + Xd(dayNum(x.d)).toFixed(1) + '" cy="' + Y(x.w).toFixed(1) + '" r="4.5" fill="#F2B01E" stroke="var(--ink)" stroke-width="2"/>'; });
    const end = new Date(d1 * 86400000);
    const endIso = end.getUTCFullYear() + '-' + String(end.getUTCMonth() + 1).padStart(2, '0') + '-' + String(end.getUTCDate()).padStart(2, '0');
    s += '<text x="' + CL + '" y="' + (CH - CB + 16) + '" font-size="10" fill="var(--muted)">' + fmtDate(first.d) + '</text>' +
      '<text x="' + (CW - CR) + '" y="' + (CH - CB + 16) + '" text-anchor="end" font-size="10" fill="var(--muted)">' + fmtDate(endIso) + '</text>';
    return s + legend() + '</svg>';
  }

  function renderWeight() {
    const list = dailyWeights();
    if (!list.length) {
      $('#w-now').innerHTML = '';
      $('#w-chart').innerHTML = emptyChartSVG() + '<p>Todavía no hay datos. Anota tu peso de hoy y verás aquí tu evolución.</p>';
      $('#w-advice').innerHTML = settings.goal === 'gain' ? '<b>Tu objetivo:</b> subir entre 0,25 y 0,5 kg a la semana.' : settings.goal === 'keep' ? '<b>Tu objetivo:</b> que el peso no se mueva más de 0,2 kg a la semana.' : '<b>Tu objetivo:</b> bajar entre 0,25 y 0,75 kg a la semana.';
      $('#w-list').innerHTML = '';
      renderHist(); updateSaveStatus();
      return;
    }
    const last = list[list.length - 1], first = list[0], diff = last.w - first.w;
    $('#w-now').innerHTML = '<b>' + fmtKg(last.w) + ' kg</b><span>' + (list.length > 1 ? (diff >= 0 ? '+' : '') + fmtKg(diff) + ' kg desde el ' + fmtDate(first.d) : 'el ' + fmtDate(last.d)) + '</span>';
    $('#w-chart').innerHTML = chartSVG(list);
    $('#w-advice').innerHTML = advice(list) + adviceButton(list);
    $('#w-list').innerHTML = weights.slice().sort((a, b) => b.t - a.t).slice(0, 20).map((x) =>
      '<li><span>' + fmtDate(x.d) + (x.t % 86400000 ? ' ' + hhmm(new Date(x.t)) : '') + '</span><b>' + fmtKg(x.w) + ' kg</b><button data-del="' + x.t + '">Borrar</button></li>').join('');
    renderHist(); updateSaveStatus();
  }

  $('#w-date').value = isoDate(new Date());
  $('#w-save').addEventListener('click', () => {
    const w = parseFloat($('#w-kg').value.replace(',', '.')), d = $('#w-date').value;
    if (!(w >= 30 && w <= 250) || !d) { toast('Escribe un peso entre 30 y 250 kg y una fecha.'); return; }
    const wr = Math.round(w * 10) / 10, now = Date.now(), lastE = weights[weights.length - 1];
    if (!(lastE && lastE.d === d && lastE.w === wr && now - lastE.t < 5000)) weights.push({ d: d, w: wr, t: now });
    saveWeights();
    const ok = store.get('peso-v1') === JSON.stringify(weights);
    $('#w-kg').value = ''; renderWeight();
    if (ok) toast('Peso guardado: ' + fmtKg(wr) + ' kg (' + weights.length + (weights.length === 1 ? ' registro' : ' registros') + ')');
    else { lastWriteOk = false; updateSaveStatus(); toast('No se ha podido guardar en este navegador. Usa Copiar código en Ajustes.'); }
  });
  $('#w-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    weights = weights.filter((x) => String(x.t) !== b.dataset.del); saveWeights(); renderWeight();
  });



  /* ---- Comidas fuera del plan ---- */
  const XPRESETS = [['Pizza entera', 1600, 60], ['Hamburguesa con patatas', 1100, 45], ['Bocadillo', 650, 28], ['Kebab', 900, 40], ['Helado', 300, 5]];
  function openExtra(d, btn) {
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('plus') + '</span><div><small>' + DAYS[d].day + '</small><h2 id="r-title">Comida fuera del plan</h2></div></div>' +
      '<p class="intro">Apunta lo que has comido y el día lo cuenta. Los atajos son cifras orientativas.</p>' +
      '<div class="tools">' + XPRESETS.map((q, n) => '<button class="tool" data-xp="' + n + '">' + q[0] + '</button>').join('') + '</div>' +
      (xtpl.length ? '<p class="field-note" style="margin:0 0 6px">Tus plantillas</p><div class="tools">' + xtpl.map((q, n) => '<span class="xt-row"><button class="tool" data-xt="' + n + '">' + icon('star') + '' + esc(q.n) + '</button><button class="tool" data-xtdel="' + n + '" aria-label="Borrar plantilla">' + icon('x') + '</button></span>').join('') + '</div>' : '') +
      '<div class="w-form"><label class="wide">Qué has comido<input id="x-name" type="text" placeholder="Ej. Pizza con amigos" autocomplete="off"></label>' +
      '<label>Calorías<input id="x-kcal" type="text" inputmode="numeric"></label>' +
      '<label>Proteína (g)<input id="x-prot" type="text" inputmode="numeric" placeholder="Opcional"></label>' +
      (sampleFn ? '<button class="tool wide" id="x-est" type="button">' + icon('sparkles') + 'Estimar calorías con el chef</button><p class="field-note wide" id="x-est-note" style="margin:0"></p>' : '') +
      '<label class="wide" style="display:flex;align-items:center;gap:10px"><input type="checkbox" id="x-tpl" style="width:22px;height:22px;margin:0"> Guardar como plantilla para la próxima vez</label>' +
      '<button class="tool primary" id="x-save" data-d="' + d + '">Guardar</button></div>', btn);
  }
  function saveExtra(d) {
    const name = $('#x-name').value.trim() || 'Comida extra', k = parseInt($('#x-kcal').value, 10), pr = parseInt($('#x-prot').value, 10) || 0;
    if (!(k > 0 && k < 5000)) { toast('Escribe las calorías (entre 1 y 5000).'); return; }
    (extras[d] = extras[d] || []).push({ n: name.slice(0, 40), k: k, p: pr });
    if ($('#x-tpl') && $('#x-tpl').checked && !xtpl.some((q) => q.n === name.slice(0, 40))) { xtpl.unshift({ n: name.slice(0, 40), k: k, p: pr }); xtpl = xtpl.slice(0, 10); store.set('xtpl-v1', JSON.stringify(xtpl)); }
    saveDone(); renderMenu(); closeSheet(); toast('Añadido: ' + name.slice(0, 40));
  }
  function toggleLike(btn) {
    const id = $('#sheet-body').dataset.rid, v = +btn.dataset.like;
    if (likes[id] === v) delete likes[id]; else likes[id] = v;
    saveLikes();
    document.querySelectorAll('#sheet-body [data-like]').forEach((b) => b.setAttribute('aria-pressed', likes[id] === +b.dataset.like ? 'true' : 'false'));
    refreshAll();
  }

  /* ================= Generar semana, lotes y ajustes ================= */
  function armButton(btn, label, fn) {
    let armed = false, t;
    btn.addEventListener('click', () => {
      if (!armed) {
        armed = true; btn.textContent = 'Toca otra vez para confirmar';
        t = setTimeout(() => { armed = false; btn.innerHTML = label; }, 3000);
        return;
      }
      clearTimeout(t); armed = false; btn.innerHTML = label; fn();
    });
  }

  function tagsOf(m) {
    const n = (m.needs || []).map((x) => x[0]), has = (k) => n.indexOf(k) >= 0, t = [];
    if (has('macarrones') || has('gnocchis') || has('espaguetis')) t.push('pasta');
    if (has('arroz') || has('basmati') || has('cuscus')) t.push('arroz');
    if (has('pechuga') || has('contramuslos') || has('pollo-empanado')) t.push('pollo');
    if (has('salmon')) t.push('salmon');
    if (has('atun')) t.push('atun');
    if (has('merluza') || has('gambas')) t.push('pescado');
    if (has('garbanzos') || has('lentejas') || has('alubias')) t.push('legumbre');
    if (has('ternera') || has('solomillo-cerdo')) t.push('carne');
    if (has('carne-picada') || has('hamburguesas') || has('entrecot')) t.push('carne');
    if (has('tortillas')) t.push('tortilla');
    if (has('patatas')) t.push('patata');
    return t;
  }

  function generatePlan(base) {
    const mains = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => m.cat === 'main' && cabe(m));
    if (mains.length < 3) return fixAvoided(base).plan;
    base = fixAvoided(base).plan;
    const sc0 = SC(), mt = settings.mate, minP = Math.max(settings.prot / sc0, mt ? Math.min(mt.prot / mt.kcal, 0.07) * settings.kcal / sc0 : 0);
    const used = new Set(), np = base.map((r) => r.slice());
    const wP = settings.auto ? 24 : 4;
    if (settings.auto) pickLights(np, minP, sc0);
    [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5).forEach((i) => {
      const light = DISHES[np[i][0]], snack = DISHES[np[i][2]];
      const need = targetKcal(i) / sc0 - light.kcal - snack.kcal, baseP = (light.prot || 0) + (snack.prot || 0);
      let pool = mains.filter((m) => !used.has(m.id) && likes[m.id] !== -1 && ratings[m.id] !== 1);
      if (pool.length < 2) pool = mains.filter((m) => !used.has(m.id));
      if (pool.length < 2) pool = mains;
      let best = null, bestScore = 1e9;
      pool.forEach((a) => pool.forEach((b) => {
        if (a.id === b.id) return;
        let sc = Math.abs(a.kcal + b.kcal - need);
        const pr = baseP + (a.prot || 0) + (b.prot || 0);
        if (pr < minP) sc += (minP - pr) * wP;
        if (settings.gym[i] && Math.max(a.c || 0, b.c || 0) < 90) sc += 200;
        const tb = tagsOf(b);
        tagsOf(a).forEach((t) => { if (tb.indexOf(t) >= 0) sc += 250; });
        sc -= (likes[a.id] === 1 ? 120 : 0) + ((ratings[a.id] || 3) - 3) * 45;
        sc -= (likes[b.id] === 1 ? 120 : 0) + ((ratings[b.id] || 3) - 3) * 45;
        if (settings.maxMin && i < 5) sc += (minsOf(a) > settings.maxMin ? 500 : 0) + (minsOf(b) > settings.maxMin ? 500 : 0);
        if (settings.budget) sc += Math.max(0, (dishCost(a.id) + dishCost(b.id)) * sc0 - settings.budget / 7 * 0.68) * 90;
        sc += Math.random() * 120;
        if (sc < bestScore) { bestScore = sc; best = [a, b]; }
      }));
      const pair = settings.gym[i] ? best.slice().sort((x, y) => (y.c || 0) - (x.c || 0)) : best;
      np[i][1] = pair[0].id; np[i][3] = pair[1].id; used.add(best[0].id); used.add(best[1].id);
    });
    return np;
  }

  // Con objetivos propios, elige también desayuno y merienda para llegar a la proteína sin repetir demasiado
  function pickLights(np, minP, sc0) {
    const L = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => m.cat === 'light' && cabe(m) && likes[m.id] !== -1), uses = {};
    if (L.length < 4) return;
    np.forEach((row, i) => {
      const kc = targetKcal(i) / sc0 * 0.4, want = minP * (settings.diet === 'todo' ? 0.42 : 0.5);
      let best = null, bs = 1e9;
      L.forEach((a) => L.forEach((b) => {
        if (a.id === b.id) return;
        const u = (uses[a.id] || 0) + (uses[b.id] || 0);
        const sc = Math.max(0, want - (a.prot || 0) - (b.prot || 0)) * 16 + Math.abs(a.kcal + b.kcal - kc) * 0.5 + u * 110 + (Math.max(uses[a.id] || 0, uses[b.id] || 0) > 2 ? 900 : 0) - (likes[a.id] === 1 ? 80 : 0) - (likes[b.id] === 1 ? 80 : 0) + Math.random() * 90;
        if (sc < bs) { bs = sc; best = [a.id, b.id]; }
      }));
      row[0] = best[0]; row[2] = best[1]; best.forEach((k) => { uses[k] = (uses[k] || 0) + 1; });
    });
  }

  function generateWeek() {
    plan = generatePlan(plan); portions = {}; doneSet = new Set();
    savePlan(); savePortions(); saveDone(); refreshAll(); replay($('#menu'), 'anim');
    toast('Semana nueva para unas ' + settings.kcal + ' kcal al día. Puedes cambiar cualquier plato.');
  }

  function reloadPlan() {
    plan = loadPlan(); portions = loadPortions(); doneSet = new Set(); extras = {};
    if (needB) { plan = generatePlan(plan); savePlan(); needB = false; }
    applyAvoid(); saveDone(); refreshAll();
  }

  function resetPlan() {
    plan = fixAvoided(DEFAULT_PLAN).plan; portions = {}; doneSet = new Set();
    savePlan(); savePortions(); saveDone(); refreshAll();
    toast('Menú original restaurado.');
  }

  armButton($('#gen-btn'), icon('dice') + 'Generar semana', generateWeek);
  armButton($('#orig-btn'), icon('undo') + 'Menú original', resetPlan);

  const BATCH = [
    { emoji: '🍚', name: 'Arroz', ids: ['arroz', 'basmati'], days: 2, mins: 12, tip: 'Extiéndelo en una bandeja para que se enfríe rápido y guárdalo en la nevera en menos de 1 hora. No lo guardes más de 2 días; si no, congela raciones.' },
    { emoji: '🍝', name: 'Pasta', ids: ['macarrones'], days: 3, mins: 10, tip: 'Cuécela 1 minuto menos y aliñala con un chorrito de aceite para que no se pegue.' },
    { emoji: '🍗', name: 'Pollo', ids: ['pechuga', 'contramuslos'], days: 3, mins: 8, tip: 'Dóralo entero o en taquitos y guárdalo en tuppers. Recaliéntalo hasta que esté bien caliente por dentro.' },
    { emoji: '🥩', name: 'Carne picada', ids: ['carne-picada'], days: 3, mins: 6, tip: 'Dórala con sal y guárdala sin salsa. La mezclas con el tomate al recalentar.' }
  ];
  let lastRounds = [];

  function openBatch(btn) {
    const short = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], slotShort = ['desayuno', 'comida', 'merienda', 'cena'];
    lastRounds = [];
    let body = '';
    BATCH.forEach((c) => {
      const uses = [];
      plan.forEach((r, i) => r.forEach((id, s) => {
        let g = 0;
        needsOf(id).forEach((n) => { if (c.ids.indexOf(n[0]) >= 0) g += n[1] * tf(i, s); });
        if (g > 0) uses.push({ i: i, s: s, g: Math.round(g) });
      }));
      if (uses.length < 2) return;
      uses.sort((a, b) => a.i * 4 + a.s - (b.i * 4 + b.s));
      const batches = [];
      uses.forEach((u) => {
        const last = batches[batches.length - 1];
        if (last && u.i <= last.first + c.days - 1) last.list.push(u); else batches.push({ first: u.i, list: [u] });
      });
      const total = uses.reduce((sum, u) => sum + u.g, 0);
      body += '<div class="batch"><h4>' + c.emoji + ' ' + c.name + ': ' + total + ' g en crudo, ' + uses.length + ' usos</h4>' +
        batches.map((bt, n) => {
          const idx = lastRounds.length;
          lastRounds.push({ key: 'batch-' + c.name + '-' + (n + 1), label: c.emoji + ' ' + c.name + ', tanda ' + (n + 1), secs: c.mins * 60 });
          return '<p><b>Tanda ' + (n + 1) + ' (' + bt.list.reduce((sum, u) => sum + u.g, 0) + ' g):</b> ' + bt.list.map((u) => short[u.i] + ' ' + slotShort[u.s]).join(', ') +
            ' <button class="tool" data-bt="' + idx + '">▶️ ' + c.mins + ' min</button></p>';
        }).join('') + '<p>' + c.tip + '</p></div>';
    });
    let html = '<div class="chef"><span class="big" aria-hidden="true">' + icon('pot') + '</span><div><small>Cocinar por lotes</small><h2 id="r-title">Preparación de la semana</h2></div></div>' +
      '<p class="intro">Cocina de una vez lo que se repite en el menú y ahórrate tiempo entre semana. Cada tanda se cocina la víspera o el mismo día del primer uso.</p>';
    if (lastRounds.length) {
      const order = BATCH.filter((c) => lastRounds.some((r) => r.label.indexOf(c.name) >= 0)).sort((a, b) => b.mins - a.mins).map((c) => c.emoji + ' ' + c.name + ' (' + c.mins + ' min)').join(', ');
      html += '<p class="field-note">Empieza por lo que más tarda: ' + order + '.</p><div class="tools"><button class="tool primary" id="bt-all">' + icon('pot') + 'Empezar todos los temporizadores</button></div>';
    }
    html += body || '<p class="intro">Con el menú actual no hay nada que se repita lo bastante para cocinar por lotes.</p>';
    openSheet(html, btn);
  }
  $('#batch-btn').addEventListener('click', (e) => openBatch(e.currentTarget));
  $('#nocook-btn').addEventListener('click', noCookMode);

  /* ---- Ajustes y copia de seguridad ---- */
  const BACKUP_KEYS = ['plan-v1', 'done-v1', 'compra-v2', 'compra-hide', 'peso-v1', 'portions-v1', 'target-v1', 'prices-v1', 'hist-v1', 'likes-v1', 'custom-v1', 'planb-v1', 'portionsb-v1', 'ab-mode', 'ab-force', 'mood-v1', 'pdates-v1', 'xtpl-v1', 'theme', 'notes-v1', 'prev-v1', 'ratings-v1', 'pantry-v1', 'expiry-v1', 'shop-extra-v1', 'hidden-base-v1', 'spend-v1', 'water-v1', 'supp-v1', 'phase-v1', 'fs-v1', 'compact-v1', 'onb-v1'];
  function exportCode() {
    const data = {};
    BACKUP_KEYS.forEach((k) => { const v = store.get(k); if (v !== null) data[k] = v; });
    return JSON.stringify({ v: 1, data: data });
  }

  /* ---- Copia automática en tu cuenta (solo si esta vista lo permite) ---- */
  const SYNC_SET = new Set(BACKUP_KEYS);
  const getKts = () => { try { return JSON.parse(localStorage.getItem('sync-kts') || '{}') || {}; } catch (e) { return {}; } };
  const setKts = (o) => { try { localStorage.setItem('sync-kts', JSON.stringify(o)); } catch (e) {} };
  function onStoreSet(k) {
    if (!bootDone) return;
    let ok = false; try { ok = SYNC_SET.has(k); } catch (e) { ok = false; }
    if (!ok) return;
    const kts = getKts(); kts[k] = Date.now(); setKts(kts);
    if (syncReady) schedulePush();
  }
  function schedulePush() { if (!syncRef) return; clearTimeout(syncTimer); syncTimer = setTimeout(pushState, 1200); }
  /* Sube solo las claves que han cambiado en este dispositivo y respeta las que otro dispositivo cambió después */
  async function pushState() {
    if (!syncRef) return;
    if (syncBusy) { schedulePush(); return; }
    syncBusy = true;
    try {
      const snap = await syncRef.get();
      const remote = snap.exists ? (snap.data() || {}) : {};
      const rKeys = remote.keys || {}, rKts = remote.kts || {}, legacy = remote.ts || 0;
      const kts = getKts(), legacyLocal = +localStorage.getItem('sync-ts') || 0;
      const outKeys = Object.assign({}, rKeys), outKts = Object.assign({}, rKts);
      let changed = false;
      BACKUP_KEYS.forEach((k) => {
        const v = store.get(k); if (v === null) return;
        const lts = kts[k] !== undefined ? kts[k] : legacyLocal;
        const rts = rKts[k] !== undefined ? rKts[k] : (rKeys[k] !== undefined ? legacy : -1);
        if (rKeys[k] === undefined || lts > rts) { outKeys[k] = v; outKts[k] = lts || Date.now(); changed = true; }
      });
      if (changed) await syncRef.set({ ts: Date.now(), keys: outKeys, kts: outKts });
      syncState = 'cloud'; syncErr = ''; syncLast = Date.now();
    } catch (e) { syncState = 'error'; syncErr = (e && e.code) || 'error'; setTimeout(schedulePush, 30000); }
    syncBusy = false; updateSaveStatus();
  }
  async function initSync() {
    try {
      if (!window.claude || !window.claude.use) return;
      const db = await window.claude.use('db'), user = await window.claude.use('user');
      if (!db || !user) return;
      const uid = await user.id(); if (!uid) return;
      syncRef = db.doc('data/users/' + uid + '/state');
      const snap = await syncRef.get();
      const remote = snap.exists ? (snap.data() || {}) : null;
      const rKeys = (remote && remote.keys) || {}, rKts = (remote && remote.kts) || {}, legacy = (remote && remote.ts) || 0;
      const kts = getKts(), legacyLocal = +localStorage.getItem('sync-ts') || 0;
      let pulled = false;
      Object.keys(rKeys).forEach((k) => {
        if (!SYNC_SET.has(k) || typeof rKeys[k] !== 'string') return;
        const rts = rKts[k] !== undefined ? rKts[k] : legacy, has = store.get(k) !== null;
        const lts = kts[k] !== undefined ? kts[k] : (has ? legacyLocal : 0);
        if (has && store.get(k) === rKeys[k]) { kts[k] = Math.max(kts[k] || 0, rts); }
        else if (!has || rts > lts) { try { localStorage.setItem(k, rKeys[k]); } catch (e) {} kts[k] = rts; pulled = true; }
      });
      setKts(kts);
      if (pulled) {
        syncState = 'cloud'; try { location.reload(); } catch (e) {}
        setTimeout(() => { if (!syncReady) { syncReady = true; pushState(); } }, 2500);
        return;
      }
      syncReady = true; syncState = 'cloud';
      mergeCloudPhotos(db, uid);
      await pushState();
    } catch (e) { syncState = 'error'; syncErr = (e && e.code) || 'error'; }
    updateSaveStatus();
  }
  function updateSaveStatus() {
    let t;
    if (!storageOk || !lastWriteOk) t = 'Este navegador no está guardando los datos de la página. Lo que apuntes se puede perder: usa Copiar código en Ajustes.';
    else if (syncState === 'cloud') t = 'Guardado en este dispositivo y en tu cuenta' + (syncLast ? ' (última copia a las ' + hhmm(new Date(syncLast)) + ')' : '') + '.';
    else if (syncState === 'error') t = 'Guardado en este dispositivo. La copia en tu cuenta ha fallado (' + syncErr + '). Vuelvo a intentarlo.';
    else t = 'Guardado en este dispositivo.';
    ['save-status', 's-save-status', 'menu-status'].forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = t; });
    const w = document.getElementById('warn');
    if (w) { w.hidden = storageOk && lastWriteOk; w.textContent = 'Este navegador no guarda los datos de esta página: lo que apuntes se perderá al cerrarla. Ábrela en Safari o usa Copiar código en Ajustes.'; }
  }

  function openSettings(btn) {
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('gear') + '</span><div><small>Ajustes</small><h2 id="r-title">Objetivos y datos</h2></div></div>' +
      '<h3>Tus objetivos diarios</h3>' +
      '<div class="w-form" style="margin-top:0"><label>Calorías<input id="s-kcal" type="text" inputmode="numeric" value="' + settings.kcal + '"></label>' +
      '<label>Proteína mínima (g)<input id="s-prot" type="text" inputmode="numeric" value="' + settings.prot + '"></label>' +
      '<label class="wide">Presupuesto semanal de la compra (€, 0 = sin límite)<input id="s-budget" type="text" inputmode="numeric" value="' + (settings.budget || 0) + '"></label>' +
      '<label class="wide">Calorías en días de descanso (0 = las mismas)<input id="s-krest" type="text" inputmode="numeric" value="' + (settings.kcalRest || 0) + '"></label>' +
      '<label class="wide">Objetivo de agua (ml al día)<input id="s-water" type="text" inputmode="numeric" value="' + (settings.water || 3000) + '"></label>' +
      '<button class="tool primary" id="s-save">Guardar objetivos</button></div>' +
      '<p class="field-note">El menú te avisa si un día se queda por debajo, y "Generar semana" los usa para elegir platos.</p>' +
      '<div class="tools"><button class="tool primary" id="redo-onb">' + icon('target') + 'Calcular mis objetivos</button></div><div class="tools"><button class="tool" data-ui="auto" aria-pressed="' + !!settings.auto + '">Ajustar raciones a mis calorías</button></div><p class="field-note">Cambia las cantidades de las recetas y de la compra. Los platos base están pensados para unas 3.300 kcal al día.</p>' +
      tastesHTML() + '<h3>Alergias y alimentos que no como</h3><div class="tools">' + AVOID.map((a) => '<button class="tool" data-avoid="' + a[0] + '" aria-pressed="' + (settings.avoid.indexOf(a[0]) >= 0) + '">' + a[1] + '</button>').join('') + '</div><p class="field-note">Al activar uno, cambio los platos del menú que lo llevan. Con alergias, comprueba siempre las etiquetas.</p>' +
      '<h3>Una olla, dos objetivos</h3><p class="field-note" style="margin-top:0">' + (settings.mate ? 'Cocinas para ti y ' + esc(settings.mate.name) + ' (' + settings.mate.kcal + ' kcal al día).' : 'Añade a otra persona: cocinas una vez y te digo cuánto va en cada plato.') + '</p><div class="tools"><button class="tool" data-mate-edit>' + icon('pot') + (settings.mate ? 'Editar a ' + esc(settings.mate.name) : 'Añadir a alguien') + '</button></div>' +
      '<h3>Menú A y B</h3>' +
      '<div class="tools"><button class="tool" id="ab-toggle" aria-pressed="' + abMode + '">Alternar A y B cada semana</button></div>' +
      '<div class="tools"><button class="tool" data-wk="A" aria-pressed="' + (activeWeek() === 'A') + '">Usar el menú A</button><button class="tool" data-wk="B" aria-pressed="' + (activeWeek() === 'B') + '">Usar el menú B</button></div>' +
      '<p class="field-note">Con A y B activados, cada lunes cambia de menú. Cambiar de menú a mitad de semana borra lo que llevas marcado esa semana.</p>' +
      '<h3>Tamaño de letra y tarjetas</h3>' +
      '<div class="tools"><button class="tool" data-fs="sm" aria-pressed="' + (store.get('fs-v1') === 'sm') + '">A−</button><button class="tool" data-fs="md" aria-pressed="' + (['sm', 'lg'].indexOf(store.get('fs-v1')) < 0) + '">A</button><button class="tool" data-fs="lg" aria-pressed="' + (store.get('fs-v1') === 'lg') + '">A+</button><button class="tool" data-compact aria-pressed="' + (store.get('compact-v1') === '1') + '">Tarjetas compactas</button></div>' +
      '<h3>Personaliza tu Hoy</h3>' +
      '<div class="tools"><button class="tool" data-ui="uiRings" aria-pressed="' + settings.uiRings + '">Anillos de progreso</button><button class="tool" data-ui="uiStreak" aria-pressed="' + settings.uiStreak + '">Racha y logros</button><button class="tool" data-ui="uiWater" aria-pressed="' + settings.uiWater + '">Agua y suplementos</button><button class="tool" data-ui="uiMood" aria-pressed="' + settings.uiMood + '">Sueño y energía</button></div>' +
      '<h3>Aspecto</h3>' +
      '<div class="tools"><button class="tool" data-th="auto" aria-pressed="' + (['light', 'dark'].indexOf(store.get('theme')) < 0) + '">Automático</button><button class="tool" data-th="light" aria-pressed="' + (store.get('theme') === 'light') + '">Claro</button><button class="tool" data-th="dark" aria-pressed="' + (store.get('theme') === 'dark') + '">Oscuro</button></div>' +
      '<h3>Días de entreno</h3>' +
      '<div class="tools">' + DAYS.map((D, i) => '<button class="tool" data-gd="' + i + '" aria-pressed="' + (settings.gym[i] ? 'true' : 'false') + '">' + D.short + '</button>').join('') + '</div>' +
      '<p class="field-note">Entrenas después de comer. Esos días la comida lleva más carbohidratos y la merienda es la de recuperación.</p>' +
      '<h3>Productos quitados de la compra</h3>' +
      (Object.keys(hiddenBase).length ? '<div class="tools">' + Object.keys(hiddenBase).map((id) => '<button class="tool" data-restore-base="' + id + '">' + icon('undo') + '' + esc(PNAMES[id] || id) + '</button>').join('') + '</div>' : '<p class="field-note">No has quitado ninguno.</p>') +
      '<h3>Precios sin confirmar</h3>' +
      (function () { const n = Object.keys(PRICE).filter((k) => PRICE[k].s === 'e' && userPrices[k] === undefined).length; return '<p class="field-note">' + n + ' productos usan un precio estimado.</p><div class="tools"><button class="tool" id="go-ticket">' + icon('receipt') + 'Importar un ticket para afinarlos</button></div>'; })() +
      '<h3>Copia de seguridad</h3>' +
      '<p class="field-note" id="s-save-status"></p>' +
      (syncRef ? '<div class="tools"><button class="tool" id="sync-now">' + icon('cloud') + 'Guardar en mi cuenta ahora</button></div>' : '') +
      '<p class="intro">Copia el código y guárdalo en tus notas. Para restaurarlo, pégalo aquí debajo.</p>' +
      '<p class="field-note">' + lastBackupText() + '</p>' +
      '<div class="tools"><button class="tool" id="b-copy">Copiar código</button><button class="tool" id="b-file">Guardar como archivo</button></div>' +
      '<textarea class="b-text" id="b-text" spellcheck="false" aria-label="Código de copia de seguridad"></textarea>' +
      '<div class="tools"><button class="tool" id="b-restore">Restaurar desde el código</button></div>' + aboutHTML(), btn);
    $('#b-text').value = exportCode();
    updateSaveStatus();
  }
  $('#gear').addEventListener('click', (e) => openSettings(e.currentTarget));
  async function saveBackupFile() {
    if (Native.on) { if (await Native.shareFile('jony-me-alimento-copia.json', exportCode())) { store.set('last-backup', String(Date.now())); refreshGear(); } return; }
    let dl = null;
    try { if (window.claude && window.claude.use) dl = await window.claude.use('downloads'); } catch (e) { dl = null; }
    if (!dl) { toast('Aquí no puedo guardar archivos. Usa "Copiar código".'); return; }
    try { await dl.save({ filename: 'menu-semanal-copia.json', data: exportCode() }); store.set('last-backup', String(Date.now())); refreshGear(); toast('Copia guardada.'); }
    catch (e) { if (!e || e.code !== 'declined') toast('No se pudo guardar el archivo. Usa "Copiar código".'); }
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
    } catch (e) { return false; }
  }
  async function copyBackup() {
    const ta = $('#b-text'); ta.value = exportCode();
    if (await copyText(ta.value)) { store.set('last-backup', String(Date.now())); refreshGear(); toast('Código copiado.'); }
    else { ta.focus(); ta.select(); toast('Selecciona el texto y cópialo a mano.'); }
  }
  function listText() {
    const lines = ['Mi compra' + (settings.mate ? ' para dos' : '') + ' (Jony me Alimento)'];
    document.querySelectorAll('#list li').forEach((li) => {
      if (li.classList.contains('done')) return;
      const pr = li.querySelector('.price');
      lines.push('- ' + li.querySelector('.txt').textContent + (pr ? ' (' + pr.textContent + ')' : ''));
    });
    lines.push('Total aproximado: ' + $('#cost-left').textContent);
    return lines.join('\n');
  }
  $('#copy-list').addEventListener('click', async () => { if (Native.on && await Native.shareText(listText())) return; toast((await copyText(listText())) ? 'Lista copiada. Pégala donde quieras.' : 'No pude copiarla. Prueba de nuevo.'); });
  function lastBackupText() {
    const last = +store.get('last-backup') || 0;
    if (!last) return 'Todavía no has hecho ninguna copia.';
    const d = Math.floor((Date.now() - last) / 864e5);
    return 'Última copia: ' + (d === 0 ? 'hoy' : d === 1 ? 'ayer' : 'hace ' + d + ' días') + '.';
  }
  function refreshGear() {
    const last = +store.get('last-backup') || 0;
    const hasData = weights.length > 0 || Object.keys(portions).length > 0 || hist.length > 0 || JSON.stringify(plan) !== JSON.stringify(DEFAULT_PLAN);
    $('#gear').classList.toggle('dot', hasData && Date.now() - last > 14 * 864e5);
  }
  let restoreArmed = false;
  function restoreBackup() {
    let o = null;
    try { o = JSON.parse($('#b-text').value); } catch (e) {}
    if (!o || o.v !== 1 || !o.data || typeof o.data !== 'object') { toast('Ese código no es válido.'); return; }
    if (!restoreArmed) {
      restoreArmed = true; $('#b-restore').textContent = 'Toca otra vez: se sustituirán tus datos';
      setTimeout(() => { restoreArmed = false; const b = $('#b-restore'); if (b) b.textContent = 'Restaurar desde el código'; }, 4000);
      return;
    }
    BACKUP_KEYS.forEach((k) => { if (typeof o.data[k] === 'string') store.set(k, o.data[k]); });
    { const kk = getKts(), now = Date.now(); BACKUP_KEYS.forEach((k) => { if (typeof o.data[k] === 'string') kk[k] = now; }); setKts(kk); }
    location.reload();
  }


  /* ---- Crear mi propio plato ---- */
  function openCustom(btn) {
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('pen') + '</span><div><small>Revulsivo</small><h2 id="r-title">Mi propio plato</h2></div></div>' +
      '<p class="intro">Crea un plato tuyo y úsalo como cualquier otro. Sus ingredientes aparecerán en la lista de la compra, sin precio.</p>' +
      '<div class="w-form"><label class="wide">Nombre<input id="c-name" type="text" placeholder="Ej. Pasta de mi madre" autocomplete="off"></label>' +
      '<label>Emoji<input id="c-emoji" type="text" value="🍽️"></label>' +
      '<label>Sirve para<select id="c-cat"><option value="main">Comida o cena</option><option value="light">Desayuno o merienda</option></select></label>' +
      '<label>Calorías<input id="c-kcal" type="text" inputmode="numeric"></label>' +
      '<label>Proteína (g)<input id="c-prot" type="text" inputmode="numeric"></label>' +
      '<label>Carbohidratos (g)<input id="c-carb" type="text" inputmode="numeric"></label>' +
      '<label>Fibra (g)<input id="c-fib" type="text" inputmode="numeric"></label>' +
      '<label class="wide">Tiempo<input id="c-time" type="text" value="20 min"></label>' +
      '<label class="wide">Ingredientes (uno por línea)<textarea id="c-items" rows="4" placeholder="200 g de pasta&#10;1 lata de atún"></textarea></label>' +
      '<label class="wide">Pasos (uno por línea)<textarea id="c-steps" rows="4" placeholder="Cuece la pasta&#10;Mezcla con el atún"></textarea></label>' +
      '<label class="wide">Truco (opcional)<input id="c-tip" type="text"></label>' +
      '<button class="tool primary wide" id="c-save">Guardar plato</button></div>', btn);
  }
  function saveCustom() {
    const name = $('#c-name').value.trim(), kcal = parseInt($('#c-kcal').value, 10);
    const items = $('#c-items').value.split('\n').map((x) => x.trim()).filter(Boolean);
    let steps = $('#c-steps').value.split('\n').map((x) => x.trim()).filter(Boolean);
    if (!name) { toast('Ponle un nombre al plato.'); return; }
    if (!(kcal > 0 && kcal < 5000)) { toast('Escribe las calorías (entre 1 y 5000).'); return; }
    if (!items.length) { toast('Añade al menos un ingrediente.'); return; }
    if (!steps.length) steps = ['Prepáralo a tu manera.'];
    const dish = {
      id: 'c-' + Date.now().toString(36), custom: true, cat: $('#c-cat').value, kcal: kcal, prot: parseInt($('#c-prot').value, 10) || 0,
      c: parseInt($('#c-carb').value, 10) || 0, fi: parseInt($('#c-fib').value, 10) || 0,
      emoji: Array.from($('#c-emoji').value.trim() || '🍽️')[0], name: name.slice(0, 60), time: $('#c-time').value.trim() || '20 min',
      items: items, steps: steps, tip: $('#c-tip').value.trim() || 'Ajusta las cantidades a tu gusto.', needs: []
    };
    customDishes.push(dish); DISHES[dish.id] = dish; makeLeftovers();
    store.set('custom-v1', JSON.stringify(customDishes));
    renderComodin(); closeSheet(); toast('Plato creado. Lo tienes en Recetas.');
  }
  function deleteCustom(id) {
    if (plan.some((r) => r.some((x) => x === id || x === 'L:' + id))) { toast('Está en tu menú. Cámbialo primero y luego bórralo.'); return; }
    customDishes = customDishes.filter((c) => c.id !== id);
    delete DISHES[id]; delete DISHES['L:' + id]; delete likes[id]; saveLikes();
    store.set('custom-v1', JSON.stringify(customDishes));
    refreshAll(); closeSheet(); toast('Plato borrado.');
  }
  $('#new-dish').addEventListener('click', (e) => openCustom(e.currentTarget));

  /* ---- Gráfica de calorías de la semana ---- */
  function kcalChartSVG() {
    const W = 320, H = 200, L = 40, R = 10, T = 12, B = 44;
    const sum = weekSummary(), planned = [0, 1, 2, 3, 4, 5, 6].map(dayKcal);
    const top = Math.max(settings.kcal, Math.max.apply(null, planned), Math.max.apply(null, sum.kcal)) * 1.06;
    const max = Math.ceil(top / 1000) * 1000;
    const Y = (v) => T + (1 - v / max) * (H - T - B), bw = (W - L - R) / 7, base = H - B;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Calorías por día de esta semana">';
    for (let v = 0; v <= max; v += 1000) {
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--line)" stroke-width="1"/><text x="' + (L - 6) + '" y="' + (Y(v) + 3.5) + '" text-anchor="end" font-size="10" fill="var(--muted)">' + v + '</text>';
    }
    DAYS.forEach((D, i) => {
      const x = L + i * bw + bw * 0.16, w = bw * 0.68;
      s += '<rect x="' + x.toFixed(1) + '" y="' + Y(planned[i]).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, base - Y(planned[i])).toFixed(1) + '" rx="4" fill="var(--line)"/>';
      if (sum.kcal[i] > 0) s += '<rect x="' + x.toFixed(1) + '" y="' + Y(sum.kcal[i]).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, base - Y(sum.kcal[i])).toFixed(1) + '" rx="4" fill="var(--ink)"/>';
      s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 26) + '" text-anchor="middle" font-size="10" fill="' + (i === todayIdx ? 'var(--ink)' : 'var(--muted)') + '" font-weight="' + (i === todayIdx ? 700 : 400) + '">' + D.short + '</text>';
    });
    DAYS.forEach((D, i) => { const x = L + i * bw + bw * 0.16, w = bw * 0.68; s += '<line x1="' + (x - 3).toFixed(1) + '" x2="' + (x + w + 3).toFixed(1) + '" y1="' + Y(targetKcal(i)) + '" y2="' + Y(targetKcal(i)) + '" stroke="#F2B01E" stroke-width="2.5" stroke-dasharray="5 4"/>'; });
    s += '<rect x="' + L + '" y="' + (H - 14) + '" width="10" height="8" rx="2" fill="var(--ink)"/><text x="' + (L + 14) + '" y="' + (H - 7) + '" font-size="10" fill="var(--muted)">Hecho</text>' +
      '<rect x="' + (L + 62) + '" y="' + (H - 14) + '" width="10" height="8" rx="2" fill="var(--line)"/><text x="' + (L + 76) + '" y="' + (H - 7) + '" font-size="10" fill="var(--muted)">Previsto</text>' +
      '<line x1="' + (L + 134) + '" x2="' + (L + 148) + '" y1="' + (H - 10) + '" y2="' + (H - 10) + '" stroke="#F2B01E" stroke-width="2" stroke-dasharray="4 3"/><text x="' + (L + 152) + '" y="' + (H - 7) + '" font-size="10" fill="var(--muted)">Tu objetivo</text>';
    return s + '</svg>';
  }


  /* ---- Fotos: IndexedDB en el dispositivo + copia en tu cuenta ---- */
  let pendingPhoto = null, photoCol = null, photosInit = null;
  const PDB = {
    db: null,
    open() { return new Promise((res) => { try { const rq = indexedDB.open('jony-fotos', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('p'); rq.onsuccess = () => { PDB.db = rq.result; res(true); }; rq.onerror = () => res(false); rq.onblocked = () => res(false); } catch (e) { res(false); } }); },
    put(k, v) { return new Promise((res) => { if (!PDB.db) { res(false); return; } try { const t = PDB.db.transaction('p', 'readwrite'); t.objectStore('p').put(v, k); t.oncomplete = () => res(true); t.onerror = () => res(false); t.onabort = () => res(false); } catch (e) { res(false); } }); },
    get(k) { return new Promise((res) => { if (!PDB.db) { res(null); return; } try { const rq = PDB.db.transaction('p').objectStore('p').get(k); rq.onsuccess = () => res(rq.result || null); rq.onerror = () => res(null); } catch (e) { res(null); } }); },
    del(k) { return new Promise((res) => { if (!PDB.db) { res(false); return; } try { const t = PDB.db.transaction('p', 'readwrite'); t.objectStore('p').delete(k); t.oncomplete = () => res(true); t.onerror = () => res(false); } catch (e) { res(false); } }); },
    all() { return new Promise((res) => { if (!PDB.db) { res(null); return; } try { const out = {}, rq = PDB.db.transaction('p').objectStore('p').openCursor(); rq.onsuccess = () => { const c = rq.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); }; rq.onerror = () => res(null); } catch (e) { res(null); } }); }
  };
  function lsSavePhotos() {
    const tryWrite = () => { try { localStorage.setItem('photos-v1', JSON.stringify(photos)); localStorage.setItem('body-v1', JSON.stringify(bodyPhotos)); return localStorage.getItem('photos-v1') !== null; } catch (e) { return false; } };
    let n = 0; while (!tryWrite() && n++ < 60) { const ks = Object.keys(photos); if (ks.length > 1) delete photos[ks[0]]; else if (bodyPhotos.length > 1) bodyPhotos.shift(); else return false; }
    return n < 60;
  }
  const cloudId = (kind, key) => kind === 'meal' ? 'm' + String(key).replace(/-/g, '').replace(/_/g, 'x') : 'b' + key;
  async function cloudPutPhoto(kind, key, o) { if (!photoCol) return false; try { await photoCol.doc(cloudId(kind, key)).set({ kind: kind, k: String(key), d: o.d, t: o.t, data: o.data }); return true; } catch (e) { return false; } }
  async function cloudDelPhoto(kind, key) { if (!photoCol) return; try { await photoCol.doc(cloudId(kind, key)).delete(); } catch (e) {} }
  const photoMsg = (r) => r.local && r.cloud ? 'Foto guardada en este dispositivo y en tu cuenta ' : r.local ? 'Foto guardada en este dispositivo (la copia en tu cuenta no está disponible en esta vista)' : r.cloud ? 'Foto guardada en tu cuenta, pero este navegador no la guarda en el dispositivo.' : 'No se ha podido guardar la foto. Prueba con otra o libera espacio.';

  async function savePhoto(kind, key, o) {
    const res = { local: false, cloud: false }, dropped = [];
    if (kind === 'meal') { photos[key] = o.data; const ks = Object.keys(photos); while (ks.length > 40) { const k0 = ks.shift(); delete photos[k0]; dropped.push(['meal', k0]); } }
    else { bodyPhotos.push({ d: o.d, t: o.t, data: o.data }); while (bodyPhotos.length > 24) { const x = bodyPhotos.shift(); dropped.push(['body', x.t]); } }
    if (PDB.db) {
      const id = (kind === 'meal' ? 'm|' : 'b|') + key;
      res.local = await PDB.put(id, { kind: kind, d: o.d, t: o.t, data: o.data });
      if (res.local) { const back = await PDB.get(id); res.local = !!(back && back.data === o.data); }
      for (const dk of dropped) await PDB.del((dk[0] === 'meal' ? 'm|' : 'b|') + dk[1]);
    } else res.local = lsSavePhotos();
    res.cloud = await cloudPutPhoto(kind, key, o);
    dropped.forEach((dk) => cloudDelPhoto(dk[0], dk[1]));
    if (!res.local && !res.cloud) { if (kind === 'meal') delete photos[key]; else bodyPhotos = bodyPhotos.filter((x) => x.t !== o.t); }
    return res;
  }
  async function removePhoto(kind, key) {
    if (kind === 'meal') delete photos[key]; else bodyPhotos = bodyPhotos.filter((x) => String(x.t) !== String(key));
    if (PDB.db) await PDB.del((kind === 'meal' ? 'm|' : 'b|') + key); else lsSavePhotos();
    await cloudDelPhoto(kind, key);
  }
  async function initPhotos() {
    const ok = await PDB.open();
    if (ok) {
      const all = await PDB.all();
      if (all) {
        let migrated = true;
        for (const k of Object.keys(photos)) { if (!all['m|' + k]) { const o = { kind: 'meal', d: k.split('_')[0], t: Date.now(), data: photos[k] }; if (await PDB.put('m|' + k, o)) all['m|' + k] = o; else migrated = false; } }
        for (const x of bodyPhotos) { if (!all['b|' + x.t]) { const o = { kind: 'body', d: x.d, t: x.t, data: x.data }; if (await PDB.put('b|' + x.t, o)) all['b|' + x.t] = o; else migrated = false; } }
        photos = {}; bodyPhotos = [];
        Object.keys(all).sort().forEach((k) => { const o = all[k]; if (k.charAt(0) === 'm') photos[k.slice(2)] = o.data; else bodyPhotos.push({ d: o.d, t: o.t, data: o.data }); });
        bodyPhotos.sort((a, b) => a.t - b.t);
        if (migrated) { try { localStorage.removeItem('photos-v1'); localStorage.removeItem('body-v1'); } catch (e) {} }
      }
    }
    renderMenu(); renderAlbum(); renderBody();
  }
  async function mergeCloudPhotos(db, uid) {
    try {
      photoCol = db.collection('data/users/' + uid + '/state/photos');
      await photosInit;
      const snap = await photoCol.get(), seen = {};
      for (const doc of snap.docs) {
        const o = doc.data() || {}; if (!o.data || !o.kind) continue;
        const key = o.kind === 'body' ? o.t : o.k; seen[o.kind + '|' + key] = true;
        const have = o.kind === 'body' ? bodyPhotos.some((x) => x.t === o.t) : !!photos[o.k];
        if (!have) {
          if (o.kind === 'body') { bodyPhotos.push({ d: o.d, t: o.t, data: o.data }); bodyPhotos.sort((a, b) => a.t - b.t); if (PDB.db) await PDB.put('b|' + o.t, { kind: 'body', d: o.d, t: o.t, data: o.data }); }
          else { photos[o.k] = o.data; if (PDB.db) await PDB.put('m|' + o.k, { kind: 'meal', d: o.d, t: o.t, data: o.data }); }
        }
      }
      if (!PDB.db) lsSavePhotos();
      for (const k of Object.keys(photos)) if (!seen['meal|' + k]) await cloudPutPhoto('meal', k, { d: k.split('_')[0], t: Date.now(), data: photos[k] });
      for (const x of bodyPhotos.slice()) if (!seen['body|' + x.t]) await cloudPutPhoto('body', x.t, x);
      renderMenu(); renderAlbum(); renderBody();
    } catch (e) {}
  }

  async function decodeImage(file) {
    if (window.createImageBitmap) { try { return await createImageBitmap(file); } catch (e) {} }
    try {
      const url = URL.createObjectURL(file);
      const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
      try { URL.revokeObjectURL(url); } catch (e) {}
      return img;
    } catch (e) {}
    return await new Promise((res, rej) => { const rd = new FileReader(); rd.onerror = rej; rd.onload = () => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = rd.result; }; rd.readAsDataURL(file); });
  }
  function shrinkImage(file, cb0, maxSide) {
    let fin = false; const cb = (v) => { if (fin) return; fin = true; cb0(v); };
    setTimeout(() => cb(null), 25000);
    decodeImage(file).then((img) => {
      const w0 = img.width || img.naturalWidth, h0 = img.height || img.naturalHeight;
      const sc = Math.min(1, (maxSide || 480) / Math.max(w0, h0)), cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(w0 * sc)); cv.height = Math.max(1, Math.round(h0 * sc));
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      try { if (img.close) img.close(); } catch (e) {}
      const data = cv.toDataURL('image/jpeg', 0.7);
      cb(data && data.length > 100 ? data : null);
    }).catch(() => cb(null));
  }
  $('#photo-input').addEventListener('change', (e) => {
    const inp = e.target, f = inp.files && inp.files[0]; if (!f) return;
    let pp = pendingPhoto; if (!pp) { try { pp = JSON.parse(localStorage.getItem('pending-photo') || 'null'); } catch (x) { pp = null; } }
    if (!pp) { inp.value = ''; toast('No sé a qué comida va la foto. Vuelve a pulsar la cámara en la comida.'); return; }
    pendingPhoto = null; toast('Procesando la foto…');
    shrinkImage(f, async (data) => {
      inp.value = '';
      if (!data) { toast('No pude leer la foto. Hazla de nuevo o elige otra.'); return; }
      const r = await savePhoto('meal', photoKey(pp.i, pp.s), { d: isoDate(new Date()), t: Date.now(), data: data });
      renderMenu(); renderAlbum(); toast(photoMsg(r));
    }, 480);
  });
  function photoLabel(key) {
    const q = key.split('_'), w = q[0].split('-');
    const wk = new Date(+w[0], +w[1] - 1, +w[2]);
    return DAYS[+q[1]].short + ' ' + SLOT_NAME[+q[2]].replace(/^la |^el /, '') + (q[0] === weekStart() ? '' : ' · ' + fmtDate(q[0]));
  }
  function openPhoto(key, btn) {
    const data = photos[key]; if (!data) return;
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('camera') + '</span><div><small>Álbum de comidas</small><h2 id="r-title">' + photoLabel(key) + '</h2></div></div>' +
      '<img class="photo-full" src="' + data + '" alt="Foto de la comida">' +
      '<div class="tools"><button class="tool" data-rm-photo="' + key + '">Quitar foto</button></div>', btn);
  }
  function renderAlbum() {
    const keys = Object.keys(photos).reverse();
    $('#album').innerHTML = keys.length
      ? keys.map((k) => '<button data-photo-open="' + k + '" aria-label="' + photoLabel(k) + '"><img src="' + photos[k] + '" alt=""><span>' + photoLabel(k) + '</span></button>').join('')
      : '<p class="empty-note" style="grid-column:1/-1;margin:0">Toca la cámara en una comida y guarda una foto. Se guardan en este dispositivo y, si tu vista lo permite, también en tu cuenta.</p>';
  }

  /* ---- Sueño y energía ---- */
  function renderMood() {
    const rows = [];
    const add = (iso, kcal) => { const m = mood[iso]; if (m && (m.e || m.s)) rows.push({ iso: iso, s: m.s, e: m.e, kcal: kcal }); };
    const sum = weekSummary();
    for (let i = 0; i < 7; i++) add(dayISO(i), sum.kcal[i]);
    hist.forEach((r) => { const q = r.w.split('-'); for (let i = 0; i < 7; i++) add(isoDate(new Date(+q[0], +q[1] - 1, +q[2] + i)), r.s.kcal[i]); });
    rows.sort((a, b) => a.iso < b.iso ? 1 : -1);
    const withE = rows.filter((r) => r.e && r.kcal > 0);
    const hi = withE.filter((r) => r.kcal >= settings.kcal - 150), lo = withE.filter((r) => r.kcal < settings.kcal - 150);
    const avg = (a) => a.reduce((s, r) => s + r.e, 0) / a.length;
    let html;
    if (hi.length >= 3 && lo.length >= 3) {
      const a = avg(hi), b = avg(lo);
      html = '<b>' + (a > b + 0.3 ? 'Comer cerca de tu objetivo te da más energía.' : a < b - 0.3 ? 'No se nota más energía los días que comes más.' : 'La energía es parecida los dos tipos de día.') + '</b> Días que llegas al objetivo: ' + fmtKg(a) + ' de 5. Días que te quedas corto: ' + fmtKg(b) + ' de 5.';
    } else {
      html = '<b>Anota cada noche cómo has dormido y tu energía</b> (al pie de cada día en Menú). Con al menos 3 días llegando al objetivo y 3 quedándote corto, te digo si comer más te da más energía. Llevas ' + rows.filter((r) => r.e).length + ' días con energía anotada.';
    }
    if (rows.length) html += '<br><br>' + rows.slice(0, 7).map((r) => fmtDate(r.iso) + ': sueño ' + (r.s || '-') + ', energía ' + (r.e || '-') + (r.kcal ? ', ' + r.kcal + ' kcal' : '')).join('<br>');
    $('#mood-box').innerHTML = html;
  }

  /* ---- Modo súper ---- */
  let superLock = null;
  async function superWake(on) {
    try {
      if (on) { if (navigator.wakeLock && !superLock) { superLock = await navigator.wakeLock.request('screen'); superLock.addEventListener('release', () => { superLock = null; }); } }
      else if (superLock) { superLock.release(); superLock = null; }
    } catch (e) { superLock = null; }
  }
  function renderSuper() {
    const groups = [];
    document.querySelectorAll('#list .group').forEach((g) => {
      groups.push({ title: g.querySelector('h3 span').textContent, items: Array.prototype.map.call(g.querySelectorAll('li'), (li) => ({
        key: li.dataset.key, txt: li.querySelector('.txt').textContent, price: li.querySelector('.price') ? li.querySelector('.price').textContent : '', on: checked.has(li.dataset.key) })) });
    });
    let pending = 0; groups.forEach((g) => g.items.forEach((x) => { if (!x.on) pending++; }));
    const tick = '<svg viewBox="0 0 16 16" width="22" height="22" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    $('#super').innerHTML = '<div class="super-top"><div><b>' + $('#bb-left').textContent + '</b><small>' + (pending === 0 ? 'Todo listo' : pending === 1 ? 'Falta 1 producto' : 'Faltan ' + pending + ' productos') + '</small></div><button id="super-close">Salir</button></div>' +
      groups.map((g) => {
        const sorted = g.items.filter((x) => !x.on).concat(g.items.filter((x) => x.on));
        return '<h3>' + g.title + '</h3>' + sorted.map((x) => '<div class="srow' + (x.on ? ' on' : '') + '" role="checkbox" aria-checked="' + x.on + '" tabindex="0" data-skey="' + x.key + '"><span class="sb">' + (x.on ? tick : '') + '</span><span>' + esc(x.txt) + '</span>' + (x.price ? '<span class="sp">' + esc(x.price) + '</span>' : '') + '</div>').join('');
      }).join('');
  }
  function openSuper() { renderSuper(); $('#super').hidden = false; document.body.style.overflow = 'hidden'; $('#super').scrollTop = 0; superWake(true); }
  function closeSuper() { $('#super').hidden = true; document.body.style.overflow = ''; superWake(false); }
  $('#super-btn').addEventListener('click', openSuper);
  $('#super').addEventListener('click', (e) => {
    if (e.target.closest('#super-close')) { closeSuper(); return; }
    const r = e.target.closest('.srow'); if (!r) return;
    const k = r.dataset.skey;
    if (checked.has(k)) checked.delete(k); else checked.add(k);
    saveChecked(); updateList();
    const st = $('#super').scrollTop; renderSuper(); $('#super').scrollTop = st;
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !$('#super').hidden) superWake(true); });


  /* ---- Resumen de la semana ---- */
  function openWeekly(btn) {
    const s = weekSummary();
    const idx = [0, 1, 2, 3, 4, 5, 6].filter((i) => s.n[i] > 0 || s.kcal[i] > 0);
    const n = s.n.reduce((a, b) => a + b, 0);
    const avgK = idx.length ? Math.round(idx.reduce((a, i) => a + s.kcal[i], 0) / idx.length) : 0;
    const avgP = idx.length ? Math.round(idx.reduce((a, i) => a + s.prot[i], 0) / idx.length) : 0;
    let best = null, worst = null;
    idx.forEach((i) => { if (best === null || s.kcal[i] > s.kcal[best]) best = i; if (worst === null || s.kcal[i] < s.kcal[worst]) worst = i; });
    const wl = dailyWeights(), last = wl[wl.length - 1], prev = wl[wl.length - 2];
    const eaten = [];
    plan.forEach((r, i) => r.forEach((id, sl) => {
      if ((sl === 1 || sl === 3) && doneSet.has(i + '-' + sl)) { const m = DISHES[id].left ? DISHES[DISHES[id].base] : DISHES[id]; if (m && !eaten.some((x) => x.id === m.id)) eaten.push(m); }
    }));
    const en = [];
    for (let i = 0; i < 7; i++) { const m = mood[dayISO(i)]; if (m && m.e) en.push(m.e); }
    const tile = (b, sm) => '<div><b>' + b + '</b><small>' + sm + '</small></div>';
    let html = '<div class="chef"><span class="big" aria-hidden="true">' + icon('calendar') + '</span><div><small>Resumen de la semana</small><h2 id="r-title">Cómo ha ido</h2></div></div>' +
      '<div class="wk-tiles">' + tile(n + ' de 28', 'comidas hechas') + tile(avgK ? avgK + ' kcal' : '–', 'media al día') + tile(avgP ? avgP + ' g' : '–', 'proteína media') +
      tile(last ? fmtKg(last.w) + ' kg' + (prev ? ' (' + (last.w - prev.w >= 0 ? '+' : '') + fmtKg(last.w - prev.w) + ')' : '') : '–', 'último peso') +
      tile($('#cost-all').textContent, 'compra estimada') + tile(en.length ? fmtKg(en.reduce((a, b) => a + b, 0) / en.length) + ' de 5' : '–', 'energía media') + '</div>';
    const pwh = hist.filter((x) => x.w === prevWeekStart())[0];
    if (pwh && idx.length) {
      const ps = pwh.s, pidx = [0, 1, 2, 3, 4, 5, 6].filter((i) => ps.n[i] > 0 || ps.kcal[i] > 0);
      const pn = ps.n.reduce((a, b) => a + b, 0), pk = pidx.length ? Math.round(pidx.reduce((a, i) => a + ps.kcal[i], 0) / pidx.length) : 0, pp = pidx.length ? Math.round(pidx.reduce((a, i) => a + ps.prot[i], 0) / pidx.length) : 0;
      const dl = (a, b, u, inv) => { const d = a - b, cls = d === 0 ? '' : ((d > 0) !== !!inv ? 'up' : 'down'); return '<b class="delta ' + cls + '">' + (d > 0 ? '+' : '') + d + u + '</b>'; };
      html += '<h3>Frente a la semana pasada</h3><ul class="w-list" style="margin:0">' +
        '<li><span>Comidas hechas</span>' + dl(n, pn, '') + '</li><li><span>Calorías al día</span>' + dl(avgK, pk, ' kcal') + '</li><li><span>Proteína al día</span>' + dl(avgP, pp, ' g') + '</li>' +
        (spend[weekStart()] && spend[pwh.w] ? '<li><span>Gasto de la compra</span>' + dl(Math.round(spend[weekStart()].real), Math.round(spend[pwh.w].real), ' €', true) + '</li>' : '') + '</ul>';
    }
    if (best !== null && idx.length > 1) html += '<p class="intro">Tu día más fuerte fue el ' + DAYS[best].day.toLowerCase() + ' (' + s.kcal[best] + ' kcal) y el más flojo el ' + DAYS[worst].day.toLowerCase() + ' (' + s.kcal[worst] + ' kcal).</p>';
    else if (!idx.length) html += '<p class="intro">Todavía no has marcado ninguna comida esta semana.</p>';
    html += '<h3>¿Qué platos repetirías?</h3>' + (eaten.length ? eaten.map((m) => '<div class="repeat">' + artTile(m, 'sm') + '<span>' + esc(m.name) + '</span><button class="tool" data-likeid="' + m.id + '" aria-pressed="' + (likes[m.id] === 1) + '">' + icon('heart') + 'Repetir</button></div>').join('') : '<p class="empty-note">Marca comidas como hechas y aparecerán aquí.</p>');
    html += '<p class="field-note">Los platos que marques como favoritos salen primero al cambiar y "Generar semana" los prefiere.</p><div class="tools"><button class="tool" id="rep-img">' + icon('camera') + 'Crear imagen del resumen</button><button class="tool" id="month-btn2">' + icon('calendar') + 'Informe del mes</button></div>';
    openSheet(html, btn);
  }
  $('#week-btn').addEventListener('click', (e) => openWeekly(e.currentTarget));

  /* ---- Presupuesto ---- */
  function dishCost(id) {
    let c = 0;
    needsOf(id).forEach((n) => {
      const pr = PRICE[n[0]]; if (!pr) return;
      const unit = userPrices[n[0]] !== undefined ? userPrices[n[0]] : pr.p;
      c += pr.size ? unit * n[1] / pr.size : 0.15;
    });
    return c;
  }
  function openBudget(btn) {
    const all = Object.keys(costs).reduce((a, k) => a + costs[k], 0);
    const used = new Set(); plan.forEach((r) => r.forEach((id) => used.add(id)));
    const pool = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => !m.left && m.cat === 'main' && !used.has(m.id) && likes[m.id] !== -1);
    const rows = [];
    plan.forEach((r, i) => [1, 3].forEach((sl) => {
      const cur = DISHES[r[sl]]; if (cur.left) return;
      const cc = dishCost(cur.id);
      const cands = pool.filter((m) => Math.abs(m.kcal - cur.kcal) / cur.kcal <= 0.18 && dishCost(m.id) < cc * 0.8).sort((a, b) => dishCost(a.id) - dishCost(b.id));
      if (cands.length) rows.push({ i: i, s: sl, cur: cur, to: cands[0], save: cc - dishCost(cands[0].id) });
    }));
    rows.sort((a, b) => b.save - a.save);
    let html = '<div class="chef"><span class="big" aria-hidden="true">' + icon('coins') + '</span><div><small>Presupuesto</small><h2 id="r-title">Ajustar la compra</h2></div></div>' +
      '<p class="intro">Compra estimada: <b>' + eur(all) + '</b>. Tu presupuesto: <b>' + settings.budget + ' €</b>. ' + (all > settings.budget ? 'Te pasas ' + eur(all - settings.budget) + '.' : 'Vas dentro del presupuesto.') + ' Los ahorros usan precios en parte estimados.</p>';
    html += rows.length ? '<h3>Cambios que ahorran</h3>' + rows.slice(0, 6).map((x) =>
      '<button class="opt" data-budget="' + x.i + ',' + x.s + ',' + x.to.id + '">' + artTile(x.to, 'sm') + '<span><b>' + DAYS[x.i].short + ' ' + SLOT_NAME[x.s].replace(/^la |^el /, '') + ': ' + esc(x.to.name) + '</b><small>en vez de ' + esc(x.cur.name) + ', ahorras unos ' + eur(x.save) + '</small></span><span class="k">' + x.to.kcal + ' kcal</span></button>').join('')
      : '<p class="intro">No encuentro platos más baratos con calorías parecidas. Prueba a bajar alguna ración o a corregir precios.</p>';
    openSheet(html, btn);
  }
  $('#budget-btn').addEventListener('click', (e) => openBudget(e.currentTarget));

  /* ---- Importar ticket ---- */
  const TK = [
    ['salmon-ahumado', /SALM[OÓ]N\s+AHUM/i], ['tomate-triturado', /TOMATE\s+TRIT/i], ['leche-coco', /COCO/i], ['bebida-soja', /BEB\S*\s+(DE\s+)?SOJA|SOJA\s+(CALCIO|BEBIDA)/i], ['yogur-soja', /YOG\S*\s+(DE\s+)?SOJA/i], ['seitan', /SEIT[AÁ]N/i], ['levadura-nut', /LEVADURA\s+NUT/i], ['agave', /AGAVE/i], ['queso-crema', /QUESO\s+(CREMA|UNTAR)/i], ['espaguetis', /ESPAGUET/i], ['fideos', /FIDEOS|NOODLE/i], ['quinoa', /QUINOA/i], ['garbanzos', /GARBANZO/i], ['boniato', /BONIATO/i], ['pita', /PITA/i], ['ternera', /TERNERA/i], ['solomillo-cerdo', /SOLOMILLO/i], ['chorizo', /CHORIZO/i], ['merluza', /MERLUZA/i], ['gambas', /GAMBA/i], ['tofu', /TOFU/i], ['soja-tex', /TEXTURIZ/i], ['skyr', /SKYR/i], ['parmesano', /PARMES/i], ['mozzarella', /MOZZ/i], ['feta', /FETA/i], ['pesto', /PESTO/i], ['hummus', /HUMMUS/i], ['brocoli', /BR[OÓ]COL/i], ['zanahoria', /ZANAHOR/i], ['espinacas', /ESPINACA/i], ['champinones', /CHAMPI/i], ['guisantes', /GUISANTE/i], ['granola', /GRANOLA/i], ['nueces', /NUECES|NUEZ/i],
    ['tomate-frito', /TOMATE\s+FRITO/i], ['basmati', /BASMATI/i], ['arroz', /ARROZ/i], ['gnocchis', /GNOCCH|[ÑN]OQUI/i], ['cuscus', /CUSC|COUS/i],
    ['macarrones', /MACARR|ESPAGUET|PASTA/i], ['tortillas', /TORTILLAS?.*TRIGO|FAJITA/i], ['panes', /PAN.*HAMBURG/i], ['pan-molde', /PAN.*MOLDE/i], ['pan-rallado', /PAN\s+RALLADO/i],
    ['pan', /PAN\s+(BARRA|CRISTAL|R[UÚ]STICO)|BARRA\s+DE\s+PAN/i], ['ensaladilla', /ENSALADILLA/i], ['frutos-rojos', /FRUTOS?\s+ROJOS|BERRIES/i], ['proteina', /PROTE[IÍ]NA|WHEY/i], ['maiz', /MA[IÍ]Z/i], ['alubias', /ALUBIA/i], ['lentejas', /LENTEJA/i],
    ['pollo-empanado', /EMPANAD|CRISPY|TIRAS.*POLLO/i], ['entrecot', /ENTRECOT|ANGUS/i], ['salmon', /SALM[OÓ]N/i], ['contramuslos', /CONTRAMUSL/i], ['pechuga', /PECHUGA/i],
    ['carne-picada', /PICADA/i], ['bacon', /BACON|PANCETA/i], ['atun', /AT[UÚ]N/i], ['jamon', /JAM[OÓ]N\s+SERRANO|SERRANO/i], ['fiambre-pavo', /PAVO/i], ['huevos', /HUEVOS/i],
    ['hamburguesas', /HAMBURGUESA/i], ['cottage', /COTTAGE/i], ['rallado', /RALLADO/i], ['emmental', /EMMENTAL/i], ['lonchas', /LONCHAS/i], ['nata', /\bNATA\b/i],
    ['cherry', /CHERRY/i], ['aguacates', /AGUACATE/i], ['mayonesa', /MAYONESA/i], ['guacamole', /GUACAMOLE/i], ['aceite', /ACEITE.*OLIVA|AOVE/i], ['soja', /SOJA/i],
    ['pimenton', /PIMENT[OÓ]N/i], ['curry', /CURRY/i], ['ajo', /\bAJOS?\b/i], ['avena', /AVENA/i], ['chia', /CH[IÍ]A/i], ['cacahuete', /CACAHUETE/i], ['leche', /\bLECHE\b/i], ['miel', /\bMIEL\b/i],
    ['tomates', /TOMATE/i]
  ];
  function parseTicket(text) {
    const out = {};
    text.split(/\r?\n/).forEach((line) => {
      const m = line.match(/^\s*(?:(\d+)\s+)?(.+?)\s+(\d+[.,]\d{2})(?:\s*€)?(?:\s+(\d+[.,]\d{2})(?:\s*€)?)?\s*$/);
      if (!m) return;
      const qty = +m[1] || 1, a = parseFloat(m[3].replace(',', '.')), b = m[4] ? parseFloat(m[4].replace(',', '.')) : null;
      const unit = b !== null ? a : a / qty;
      for (let i = 0; i < TK.length; i++) if (TK[i][1].test(m[2])) { if (!out[TK[i][0]] && unit > 0 && unit < 200) out[TK[i][0]] = { unit: Math.round(unit * 100) / 100, desc: m[2].trim() }; break; }
    });
    return out;
  }
  function openTicket(btn) {
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('receipt') + '</span><div><small>Precios reales</small><h2 id="r-title">Importar ticket</h2></div></div>' +
      '<p class="intro">Pega aquí el texto de tu ticket de compra (una línea por producto). Reconozco lo que coincide con tu lista y te dejo elegir qué precios actualizar.</p>' +
      '<textarea class="b-text" id="tk-text" spellcheck="false" placeholder="1 MACARRON FINO HACENDADO 0,80&#10;2 LECHE ENTERA HACENDADO 0,96 1,92"></textarea>' +
      '<div class="tools"><button class="tool primary" id="tk-read">Leer ticket</button></div><div id="tk-out"></div>', btn);
  }
  function readTicket() {
    const found = parseTicket($('#tk-text').value), ids = Object.keys(found);
    if (!ids.length) { $('#tk-out').innerHTML = '<p class="intro">No he reconocido ningún producto de tu lista. Comprueba que pegaste una línea por producto con su precio al final.</p>'; return; }
    $('#tk-out').innerHTML = '<h3>He encontrado ' + ids.length + '</h3><p class="field-note">Desmarca los que no coincidan (por ejemplo, si el envase es de otro tamaño).</p>' +
      ids.map((id) => '<label class="tk-row"><input type="checkbox" data-tk="' + id + '" checked><span>' + esc(found[id].desc) + '<br><small style="color:var(--muted)">' + esc(PRICE[id] ? PRICE[id].u : id) + '</small></span><b>' + eur(found[id].unit) + '</b></label>').join('') +
      '<div class="tools"><button class="tool primary" id="tk-apply">Aplicar precios</button></div>';
    $('#tk-out').dataset.found = JSON.stringify(found);
  }
  function applyTicket() {
    let found = {}; try { found = JSON.parse($('#tk-out').dataset.found || '{}'); } catch (e) {}
    let n = 0;
    document.querySelectorAll('#tk-out [data-tk]').forEach((cb) => {
      if (cb.checked && found[cb.dataset.tk] && PRICE[cb.dataset.tk]) { userPrices[cb.dataset.tk] = found[cb.dataset.tk].unit; pdates[cb.dataset.tk] = Date.now(); n++; }
    });
    store.set('prices-v1', JSON.stringify(userPrices)); store.set('pdates-v1', JSON.stringify(pdates));
    renderList(); closeSheet(); toast(n + (n === 1 ? ' precio actualizado.' : ' precios actualizados.'));
  }
  $('#ticket-btn').addEventListener('click', (e) => openTicket(e.currentTarget));


  /* ================= Ronda 6: funciones nuevas ================= */
  const goDay = (n) => { if (n < 0 || n > 6) return; selDay = n; setActiveDay(n); renderMenu(); };
  (function () {
    let tx = null, ty = null;
    const v = $('#view-menu');
    v.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
    v.addEventListener('touchend', (e) => {
      if (tx === null) return;
      const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; tx = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 45 && !e.target.closest('input,textarea,.mrow,.opt')) goDay(selDay + (dx < 0 ? 1 : -1));
    }, { passive: true });
  })();

  /* ---- Vista de semana ---- */
  function openWeekGrid(btn) {
    let html = '<div class="chef"><span class="big" aria-hidden="true">' + icon('grid') + '</span><div><small>Semana' + (abMode || forced ? ' · Menú ' + activeWeek() : '') + '</small><h2 id="r-title">De un vistazo</h2></div></div><p class="intro">Toca un día para verlo.</p>';
    html += DAYS.map((D, i) => {
      const cm = DISHES[plan[i][1]], ce = DISHES[plan[i][3]];
      return '<button class="opt" data-goday="' + i + '" style="grid-template-columns:52px 1fr auto"><span class="e" style="font-family:var(--display);font-weight:800;font-size:1rem">' + D.short + '</span>' +
        '<span><b>' + esc(cm.name) + '</b><small>' + esc(ce.name) + '</small></span><span class="k">' + dayKcal(i) + ' kcal</span></button>';
    }).join('');
    openSheet(html, btn);
  }
  $('#grid-btn').addEventListener('click', (e) => openWeekGrid(e.currentTarget));

  /* ---- Sorpréndeme ---- */
  function surprise(i, s) {
    const cur = DISHES[plan[i][s]], cat = SLOT_CAT[s];
    const used = new Set(); plan.forEach((r) => r.forEach((id) => used.add(id)));
    const pool = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => !m.left && m.cat === cat && m.id !== cur.id && likes[m.id] !== -1 && !used.has(m.id) && cabe(m));
    const fit = (tol, carb) => pool.filter((m) => Math.abs(m.kcal - cur.kcal) / cur.kcal <= tol && Math.abs((m.prot || 0) - (cur.prot || 0)) <= Math.max(12, (cur.prot || 0) * 0.25) && (!carb || (m.c || 0) >= 90));
    const gymComida = s === 1 && settings.gym[i];
    let c = fit(0.15, gymComida); if (!c.length) c = fit(0.15, false); if (!c.length) c = fit(0.3, false); if (!c.length) c = pool;
    if (!c.length) { toast('No encuentro otro plato libre. Prueba con Cambiar.'); return; }
    const bag = []; c.forEach((m) => { for (let n = 0; n < (likes[m.id] === 1 ? 3 : 1); n++) bag.push(m); });
    applySwap(i, s, bag[Math.floor(Math.random() * bag.length)].id);
  }

  /* ---- Despensa ---- */
  const PNAMES = { macarrones: 'Macarrones', 'espaguetis': 'Espaguetis', 'fideos': 'Fideos de arroz', 'quinoa': 'Quinoa', 'garbanzos': 'Garbanzos', 'boniato': 'Boniato', 'pita': 'Pita', 'ternera': 'Ternera', 'solomillo-cerdo': 'Solomillo de cerdo', 'chorizo': 'Chorizo', 'merluza': 'Merluza', 'gambas': 'Gambas', 'salmon-ahumado': 'Salmón ahumado', 'tofu': 'Tofu', 'soja-tex': 'Soja texturizada', 'bebida-soja': 'Bebida de soja', 'yogur-soja': 'Yogur de soja', 'proteina-veg': 'Proteína vegetal', 'levadura-nut': 'Levadura nutricional', 'agave': 'Sirope de agave', 'seitan': 'Seitán', 'skyr': 'Skyr', 'parmesano': 'Parmesano', 'mozzarella': 'Mozzarella', 'feta': 'Feta', 'queso-crema': 'Queso crema', 'tomate-triturado': 'Tomate triturado', 'leche-coco': 'Leche de coco', 'pesto': 'Pesto', 'hummus': 'Hummus', 'caldo': 'Caldo', 'canela': 'Canela', 'cebolla': 'Cebolla', 'pimiento': 'Pimiento', 'calabacin': 'Calabacín', 'pepino': 'Pepino', 'limon': 'Limones', 'zanahoria': 'Zanahoria', 'brocoli': 'Brócoli', 'judias': 'Judías verdes', 'espinacas': 'Espinacas', 'champinones': 'Champiñones', 'guisantes': 'Guisantes', 'lechuga': 'Lechuga', 'granola': 'Granola', 'nueces': 'Nueces', 'chocolate': 'Chocolate', 'manzana': 'Manzana', 'mango': 'Mango', 'pina': 'Piña', arroz: 'Arroz', basmati: 'Arroz basmati', gnocchis: 'Gnocchis', cuscus: 'Cuscús', tortillas: 'Tortillas de trigo', panes: 'Panes de hamburguesa', patatas: 'Patatas', ensaladilla: 'Ensaladilla congelada', maiz: 'Maíz', alubias: 'Alubias cocidas', lentejas: 'Lentejas cocidas', 'pan-rallado': 'Pan rallado', pan: 'Pan de barra', 'pan-molde': 'Pan de molde', 'pollo-empanado': 'Pollo empanado', entrecot: 'Entrecot', salmon: 'Salmón', pechuga: 'Pechuga de pollo', contramuslos: 'Contramuslos', 'carne-picada': 'Carne picada', bacon: 'Bacon', atun: 'Atún (latas)', jamon: 'Jamón serrano', 'fiambre-pavo': 'Fiambre de pavo', huevos: 'Huevos', hamburguesas: 'Hamburguesas', cottage: 'Queso cottage', rallado: 'Queso rallado', emmental: 'Queso emmental', lonchas: 'Queso en lonchas', nata: 'Nata para cocinar', cherry: 'Tomates cherry', tomates: 'Tomates', aguacates: 'Aguacates', mayonesa: 'Mayonesa', 'tomate-frito': 'Tomate frito', guacamole: 'Guacamole', aceite: 'Aceite de oliva', soja: 'Salsa de soja', pimenton: 'Pimentón', curry: 'Curry', ajo: 'Ajos', avena: 'Avena', chia: 'Chía', cacahuete: 'Crema de cacahuete', leche: 'Leche', yogur: 'Yogur griego', miel: 'Miel', platanos: 'Plátanos', proteina: 'Proteína en polvo', 'frutos-rojos': 'Frutos rojos congelados' };
  const PUNIT = { leche: 'ml', 'pita': 'ud', 'leche-coco': 'ml', 'caldo': 'ml', 'canela': 'ud', 'cebolla': 'ud', 'pimiento': 'ud', 'calabacin': 'ud', 'pepino': 'ud', 'limon': 'ud', 'lechuga': 'ud', 'manzana': 'ud', 'mango': 'ud', nata: 'ml', tortillas: 'ud', panes: 'ud', atun: 'ud', huevos: 'ud', aguacates: 'ud', tomates: 'ud', platanos: 'ud', proteina: 'g', 'frutos-rojos': 'g', entrecot: 'ud', pan: 'ud', 'pan-molde': 'reb.', hamburguesas: 'ud', maiz: 'g' };
  let expiry = {};
  try { expiry = JSON.parse(store.get('expiry-v1') || '{}') || {}; } catch (e) { expiry = {}; }
  const saveExpiry = () => store.set('expiry-v1', JSON.stringify(expiry));
  const savePantry = () => store.set('pantry-v1', JSON.stringify(pantry));
  function openPantry(btn) {
    const ids = ITEMS.filter((it) => PNAMES[it[0]] && PRICE[it[0]]).map((it) => it[0]);
    const today0 = isoDate(new Date());
    const withExp = ids.filter((id) => pantry[id] > 0 && expiry[id]).map((id) => ({ id: id, days: Math.round((dayNum(expiry[id]) - dayNum(today0))) })).sort((a, b) => a.days - b.days);
    const soon = withExp.filter((x) => x.days <= 3);
    const rows = ids.map((id) => {
      const exp = expiry[id] ? '<input type="date" data-exp="' + id + '" value="' + expiry[id] + '">' : '<button class="tool" data-exp-add="' + id + '" style="padding:6px 10px;font-size:.82rem">+ Caducidad</button>';
      return PRICE[id].size === 0
        ? '<div class="pn-row"><span>' + PNAMES[id] + '</span><button class="tool" data-pt="' + id + '" aria-pressed="' + (pantry[id] > 0) + '">Tengo</button></div>'
        : '<label class="pn-row"><span>' + PNAMES[id] + '</span><input class="pn" data-pn="' + id + '" type="number" inputmode="decimal" min="0" value="' + (pantry[id] || '') + '" placeholder="0"><small>' + (PUNIT[id] || 'g') + '</small></label>' + '<div class="exp-row' + (expiry[id] && dayNum(expiry[id]) - dayNum(today0) <= 3 ? ' warn' : '') + '"><span>Caduca</span>' + exp + '</div>';
    }).join('');
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('jar') + '</span><div><small>Compra</small><h2 id="r-title">Tu despensa</h2></div></div>' +
      '<p class="intro">Apunta lo que tienes en casa y la lista de la compra lo resta sola. Pon fecha de caducidad para que te avise a tiempo.</p>' +
      (soon.length ? '<p class="field-note" style="color:var(--tomato);font-weight:700">Caduca pronto: ' + soon.map((x) => PNAMES[x.id] + (x.days <= 0 ? ' (hoy)' : ' (' + x.days + ' d)')).join(', ') + '</p>' : '') +
      '<div class="tools"><button class="tool primary" id="pn-add">Sumar lo que compré</button><button class="tool" id="pn-sub">Restar lo que gasté esta semana</button><button class="tool" id="pn-clear">Vaciar</button></div>' + rows, btn);
  }
  $('#pantry-btn').addEventListener('click', (e) => openPantry(e.currentTarget));
  function pantryAction(kind) {
    if (kind === 'add') Object.keys(bought).forEach((k) => { const pr = PRICE[k]; pantry[k] = pr.size === 0 ? 1 : Math.round(((pantry[k] || 0) + bought[k]) * 100) / 100; });
    else if (kind === 'sub') Object.keys(lastFull).forEach((k) => { const pr = PRICE[k]; if (!pr) return; if (pr.size === 0) return; pantry[k] = Math.max(0, Math.round(((pantry[k] || 0) - lastFull[k]) * 100) / 100); });
    else pantry = {};
    savePantry(); renderList(); openPantry(lastBtn); toast(kind === 'add' ? 'Compra sumada a la despensa.' : kind === 'sub' ? 'Gasto de la semana restado.' : 'Despensa vacía.');
  }

  /* ---- Semana siguiente ---- */
  function openNextWeek(btn) {
    let pl = plan, po = portions, note = '';
    if (abMode) {
      const other = activeWeek() === 'A' ? 'B' : 'A';
      try {
        const p2 = JSON.parse(store.get(other === 'B' ? 'planb-v1' : 'plan-v1'));
        if (Array.isArray(p2) && p2.length === 7 && p2.every((r) => Array.isArray(r) && r.length === 4 && r.every((id) => DISHES[id]))) {
          pl = p2; po = JSON.parse(store.get(other === 'B' ? 'portionsb-v1' : 'portions-v1') || '{}') || {};
        } else note = 'El menú ' + other + ' todavía no existe: se crea la primera vez que lo usas. Mostrando el menú actual.';
      } catch (e) {}
      if (!note) note = 'Menú ' + other + '.';
    } else note = 'Sin menús A y B: la semana siguiente repite el menú actual.';
    const cn = computeNeed(pl, po), need = netNeed(cn.need);
    let total = 0;
    const lines = ITEMS.filter((it) => need[it[0]] > 0 && !it[3]).map((it) => {
      const info = priceInfo(it[0], need[it[0]]); total += info ? info.cost : 0;
      return '<li><span>' + it[2](need[it[0]]) + '</span><b>' + (info ? (info.kind === 'e' ? '≈ ' : '') + eur(info.cost) : '') + '</b></li>';
    }).join('');
    const days = DAYS.map((D, i) => '<li><span>' + D.short + '</span><b style="font-size:.9rem;text-align:right">' + esc(DISHES[pl[i][1]].name) + '<br>' + esc(DISHES[pl[i][3]].name) + '</b></li>').join('');
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('next') + '</span><div><small>Semana siguiente</small><h2 id="r-title">Para preparar la compra</h2></div></div>' +
      '<p class="intro">' + note + ' Total estimado: <b>' + eur(total) + '</b> (con tu despensa restada).</p>' +
      '<h3>Menú</h3><ul class="w-list" style="margin:0">' + days + '</ul><h3>Lista</h3><ul class="w-list" style="margin:0">' + lines + '</ul>', btn);
  }
  $('#next-btn').addEventListener('click', (e) => openNextWeek(e.currentTarget));

  /* ---- Gasto real ---- */
  function openSpend(btn) {
    const cur = spend[weekStart()];
    const planned = Object.keys(costs).reduce((a, k) => a + costs[k], 0);
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('coins') + '</span><div><small>Compra</small><h2 id="r-title">Gasto real</h2></div></div>' +
      '<p class="intro">Apunta el total de tu ticket. Previsto para esta semana: <b>' + eur(planned) + '</b>.</p>' +
      '<div class="w-form"><label class="wide">Total del ticket (€)<input id="sp-val" type="text" inputmode="decimal" value="' + (cur ? String(cur.real).replace('.', ',') : '') + '" placeholder="Ej. 84,30"></label>' +
      '<button class="tool primary wide" id="sp-save">Guardar gasto</button></div>', btn);
  }
  $('#spend-btn').addEventListener('click', (e) => openSpend(e.currentTarget));
  function spendChartSVG() {
    const W = 320, H = 190, L = 40, R = 10, T = 12, B = 44;
    const wks = Object.keys(spend).sort().slice(-8);
    if (!wks.length) return '<p style="margin:10px 12px">Cuando apuntes el total de un ticket aparecerá aquí lo gastado frente a lo previsto.</p>';
    const max = Math.ceil(Math.max.apply(null, wks.map((w) => Math.max(spend[w].real, spend[w].planned))) * 1.1 / 20) * 20 || 20;
    const Y = (v) => T + (1 - v / max) * (H - T - B), bw = (W - L - R) / wks.length, base = H - B;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gasto semanal de la compra">';
    for (let v = 0; v <= max; v += max / 4) s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--line)"/><text x="' + (L - 6) + '" y="' + (Y(v) + 3.5) + '" text-anchor="end" font-size="10" fill="var(--muted)">' + Math.round(v) + '</text>';
    wks.forEach((w, i) => {
      const x = L + i * bw + bw * 0.12, ww = bw * 0.36, e = spend[w];
      s += '<rect x="' + x.toFixed(1) + '" y="' + Y(e.planned).toFixed(1) + '" width="' + ww.toFixed(1) + '" height="' + Math.max(0, base - Y(e.planned)).toFixed(1) + '" rx="3" fill="var(--line)"/>' +
        '<rect x="' + (x + ww + 2).toFixed(1) + '" y="' + Y(e.real).toFixed(1) + '" width="' + ww.toFixed(1) + '" height="' + Math.max(0, base - Y(e.real)).toFixed(1) + '" rx="3" fill="var(--ink)"/>' +
        '<text x="' + (x + ww).toFixed(1) + '" y="' + (H - 26) + '" text-anchor="middle" font-size="10" fill="var(--muted)">' + fmtDate(w) + '</text>';
    });
    return s + '<rect x="' + L + '" y="' + (H - 14) + '" width="10" height="8" rx="2" fill="var(--ink)"/><text x="' + (L + 14) + '" y="' + (H - 7) + '" font-size="10" fill="var(--muted)">Real</text><rect x="' + (L + 52) + '" y="' + (H - 14) + '" width="10" height="8" rx="2" fill="var(--line)"/><text x="' + (L + 66) + '" y="' + (H - 7) + '" font-size="10" fill="var(--muted)">Previsto</text></svg>';
  }

  /* ---- Calorías reales de mantenimiento y bloques ---- */
  const GOAL_D = () => settings.goal === 'lose' ? -400 : settings.goal === 'keep' ? 0 : 440;
  function tdeeEstimate() {
    const kc = [], s = weekSummary();
    s.kcal.forEach((k, i) => { if (s.n[i] >= 3) kc.push(k); });
    hist.slice(-4).forEach((r) => r.s.kcal.forEach((k, i) => { if ((r.s.n[i] || 0) >= 3) kc.push(k); }));
    const wk = weeklyRate(dailyWeights());
    if (kc.length < 8 || wk === null) return { days: kc.length, ok: false };
    const avg = kc.reduce((a, b) => a + b, 0) / kc.length;
    return { ok: true, days: kc.length, avg: Math.round(avg), wk: wk, tdee: Math.round(avg - wk * 7700 / 7) };
  }
  function renderTdee() {
    const t = tdeeEstimate();
    if (!t.ok) {
      $('#tdee-box').innerHTML = '<b>Todavía no hay datos suficientes.</b> Necesito al menos 8 días con 3 o más comidas marcadas y dos semanas de pesos. Llevas ' + t.days + ' días válidos.';
      return;
    }
    const goal = Math.max(1400, Math.round((t.tdee + GOAL_D()) / 50) * 50);
    $('#tdee-box').innerHTML = '<b>Tu gasto real ronda las ' + t.tdee + ' kcal al día.</b> Has comido de media ' + t.avg + ' kcal en ' + t.days + ' días y tu peso cambia ' + (t.wk >= 0 ? '+' : '') + fmtKg(t.wk) + ' kg por semana. ' +
      (settings.goal === 'lose' ? 'Para bajar unos 0,4 kg a la semana' : settings.goal === 'keep' ? 'Para mantenerte' : 'Para subir unos 0,4 kg a la semana') + ', apunta a unas <b>' + goal + ' kcal</b>. Es una estimación: solo vale si marcas todo lo que comes.' +
      '<div class="tools"><button class="tool primary" data-tdee-goal="' + goal + '">Usar ' + goal + ' kcal como objetivo</button></div>';
  }
  const PHASES = { vol: { n: 'Volumen', w: 12, d: 440 }, man: { n: 'Mantenimiento', w: 4, d: 0 }, def: { n: 'Definición', w: 8, d: -400 } };
  function renderPhase() {
    const box = $('#phase-box');
    if (!phase || !PHASES[phase.type]) {
      box.innerHTML = '<b>Sin bloque activo.</b> Define un bloque para ver tu progreso y que te avise al terminar.' +
        '<div class="tools">' + Object.keys(PHASES).map((k) => '<button class="tool" data-phase="' + k + '">' + PHASES[k].n + ' (' + PHASES[k].w + ' sem.)</button>').join('') + '</div>';
      return;
    }
    const P = PHASES[phase.type], q = phase.start.split('-'), start = new Date(+q[0], +q[1] - 1, +q[2]);
    const weeksDone = Math.floor((Date.now() - start.getTime()) / 604800000), cur = Math.min(P.w, weeksDone + 1);
    const end = new Date(start.getTime() + P.w * 604800000);
    if (weeksDone >= P.w) {
      box.innerHTML = '<b>¡Has terminado el bloque de ' + P.n.toLowerCase() + '!</b> Han pasado ' + P.w + ' semanas. Elige el siguiente paso:' +
        '<div class="tools">' + Object.keys(PHASES).filter((k) => k !== phase.type).map((k) => '<button class="tool primary" data-phase="' + k + '">Pasar a ' + PHASES[k].n.toLowerCase() + '</button>').join('') + '<button class="tool" data-phase="' + phase.type + '">Repetir</button></div>';
      return;
    }
    box.innerHTML = '<b>' + P.n + ': semana ' + cur + ' de ' + P.w + '.</b> Termina el ' + fmtDate(isoDate(end)) + '.<div class="bar-mini"><i style="width:' + Math.round(cur / P.w * 100) + '%"></i></div>' +
      '<div class="tools"><button class="tool" data-phase-end>Terminar el bloque</button></div>';
  }
  function startPhase(k) {
    if (k === 'def' && settings.body && settings.body.age < 18) { toast('Con menos de 18 años no propongo definición. Consulta con tu médico.'); return; }
    settings.goal = { vol: 'gain', man: 'keep', def: 'lose' }[k];
    const P = PHASES[k]; phase = { type: k, start: isoDate(new Date()), weeks: P.w };
    store.set('phase-v1', JSON.stringify(phase));
    const t = tdeeEstimate(); let msg = 'Bloque de ' + P.n.toLowerCase() + ' iniciado.';
    const protPerKg = k === 'def' ? 2.2 : k === 'man' ? 1.8 : 1.6;
    const wl = dailyWeights(), w0 = wl.length ? wl[wl.length - 1].w : null;
    if (t.ok) { settings.kcal = Math.max(1400, Math.round((t.tdee + P.d) / 50) * 50); msg += ' Objetivo ajustado a ' + settings.kcal + ' kcal'; }
    if (w0) { settings.prot = Math.round(w0 * protPerKg / 5) * 5; msg += (t.ok ? ' y ' : ' Proteína ajustada a ') + settings.prot + ' g de proteína'; }
    settings.water = k === 'def' ? 3500 : 3000; msg += (t.ok || w0 ? ' y ' : ' Agua puesta en ') + (settings.water / 1000).toFixed(1).replace('.', ',') + ' L al día.';
    store.set('target-v1', JSON.stringify(settings)); renderMenu();
    if (!t.ok && !w0) msg += ' Cuando tenga datos suficientes te propondré el objetivo de calorías.';
    renderPhase(); toast(msg);
  }

  /* ---- Suplementos ---- */
  const SUPP_PRESETS = ['Creatina (3-5 g al día)', 'Proteína en polvo', 'Multivitamínico', 'Omega-3', 'Vitamina D'];
  function waterHTML(i) {
    const iso = dayISO(i), ml = water[iso] || 0, goal = settings.water || 3000, pc = Math.min(100, Math.round(ml / goal * 100)), taken = supp.log[iso] || [];
    const L = (v) => (v / 1000).toFixed(v % 1000 ? 2 : 1).replace('.', ',');
    return '<div class="mood wat"><h3>Agua y suplementos</h3>' +
      '<div class="mrow"><span>Agua</span><div><button data-act="water" data-d="' + i + '" data-v="-250" aria-label="Quitar un vaso">−</button><button data-act="water" data-d="' + i + '" data-v="250" style="flex:2">+250 ml</button><button data-act="water" data-d="' + i + '" data-v="500" style="flex:2">+500 ml</button></div></div>' +
      '<p class="empty-note" style="margin:0">' + L(ml) + ' de ' + L(goal) + ' L</p><div class="bar-mini"><i style="width:' + pc + '%"></i></div>' +
      (supp.list.length ? '<p class="field-note" style="margin:10px 0 2px">Suplementos de hoy</p>' + supp.list.map((n, ix) => '<button class="tool" data-act="supp" data-d="' + i + '" data-n="' + ix + '" aria-pressed="' + (taken.indexOf(n) >= 0) + '">' + esc(n) + '</button>').join('') : '') +
      '<div><button class="tool" data-act="suppedit">' + icon('pen') + (supp.list.length ? 'Editar suplementos' : 'Añadir suplementos') + '</button></div></div>';
  }
  function openSupps(btn) {
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('jar') + '</span><div><small>Suplementos</small><h2 id="r-title">Tus suplementos</h2></div></div>' +
      '<p class="intro">Añade lo que tomes para marcarlo cada día. Si tienes dudas o tomas medicación, consulta con un profesional sanitario.</p>' +
      (supp.list.length ? supp.list.map((n, ix) => '<div class="repeat"><span>' + esc(n) + '</span><button class="tool" data-supp-del="' + ix + '">Quitar</button></div>').join('') : '<p class="empty-note">Todavía no tienes ninguno.</p>') +
      '<h3>Sugerencias</h3><div class="tools">' + SUPP_PRESETS.map((n, ix) => '<button class="tool" data-supp-add="' + ix + '">' + icon('plus') + '' + n + '</button>').join('') + '</div>' +
      '<div class="w-form"><label class="wide">Otro<input id="supp-name" type="text" placeholder="Ej. Magnesio" autocomplete="off"></label><button class="tool primary wide" id="supp-save">Añadir</button></div>', btn);
  }
  const saveSupp = () => store.set('supp-v1', JSON.stringify(supp));

  /* ---- Fotos de progreso ---- */
  function renderBody() {
    $('#body-album').innerHTML = bodyPhotos.length
      ? bodyPhotos.slice().reverse().map((x) => '<button data-body-open="' + x.t + '" aria-label="Foto del ' + fmtDate(x.d) + '"><img src="' + x.data + '" alt=""><span>' + fmtDate(x.d) + '</span></button>').join('')
      : '<p class="empty-note" style="grid-column:1/-1;margin:0">Añade una foto cada pocas semanas, con la misma luz y postura, para ver tu cambio. Se guardan en este dispositivo y, si tu vista lo permite, también en tu cuenta.</p>';
  }
  $('#body-add').addEventListener('click', () => $('#body-input').click());
  $('#body-input').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const inp = e.target; toast('Procesando la foto…');
    shrinkImage(f, async (data) => {
      inp.value = '';
      if (!data) { toast('No pude leer la foto. Hazla de nuevo o elige otra.'); return; }
      const t = Date.now(), r = await savePhoto('body', t, { d: isoDate(new Date()), t: t, data: data });
      renderBody(); toast(photoMsg(r));
    }, 560);
  });
  $('#body-album').addEventListener('click', (e) => {
    const b = e.target.closest('[data-body-open]'); if (!b) return;
    const x = bodyPhotos.find((y) => String(y.t) === b.dataset.bodyOpen); if (!x) return;
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('camera') + '</span><div><small>Fotos de progreso</small><h2 id="r-title">' + fmtDate(x.d) + '</h2></div></div><img class="photo-full" src="' + x.data + '" alt="Foto de progreso">' +
      '<div class="tools"><button class="tool" data-body-del="' + x.t + '">Quitar foto</button></div>', b);
  });

  /* ---- Imagen del resumen semanal ---- */
  function makeReport(btn) {
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
    const g = cv.getContext && cv.getContext('2d');
    if (!g) { toast('Este navegador no puede crear la imagen.'); return; }
    const s = weekSummary(), idx = [0, 1, 2, 3, 4, 5, 6].filter((i) => s.n[i] > 0 || s.kcal[i] > 0);
    const n = s.n.reduce((a, b) => a + b, 0), avgK = idx.length ? Math.round(idx.reduce((a, i) => a + s.kcal[i], 0) / idx.length) : 0, avgP = idx.length ? Math.round(idx.reduce((a, i) => a + s.prot[i], 0) / idx.length) : 0;
    const wl = dailyWeights(), lw = wl[wl.length - 1];
    const T = (txt, x, y, size, w, col, al) => { g.font = w + ' ' + size + 'px "Bricolage Grotesque", "Trebuchet MS", sans-serif'; g.fillStyle = col; g.textAlign = al || 'left'; g.fillText(txt, x, y); };
    g.fillStyle = '#14291E'; g.fillRect(0, 0, 1080, 1350);
    T('Jony me', 70, 130, 44, 500, '#9BB0A1'); T('Alimento', 70, 215, 100, 800, '#F0664F');
    T('Resumen de la semana del ' + fmtDate(weekStart()), 70, 275, 34, 500, '#E7F0E2');
    const tile = (x, y, big, small) => { g.fillStyle = '#1F3A2B'; g.beginPath(); if (g.roundRect) g.roundRect(x, y, 300, 170, 26); else g.rect(x, y, 300, 170); g.fill(); T(big, x + 26, y + 88, 58, 800, '#E7F0E2'); T(small, x + 26, y + 138, 28, 500, '#9BB0A1'); };
    tile(70, 330, n + ' de 28', 'comidas hechas'); tile(390, 330, avgK ? avgK + ' kcal' : '–', 'media al día'); tile(710, 330, avgP ? avgP + ' g' : '–', 'proteína media');
    tile(70, 530, lw ? fmtKg(lw.w) + ' kg' : '–', 'último peso'); tile(390, 530, $('#cost-all').textContent, 'compra prevista'); tile(710, 530, water[dayISO(todayIdx)] ? (water[dayISO(todayIdx)] / 1000).toFixed(1).replace('.', ',') + ' L' : '–', 'agua de hoy');
    T('Calorías por día', 70, 790, 40, 700, '#E7F0E2');
    const max = Math.max(settings.kcal, Math.max.apply(null, s.kcal), Math.max.apply(null, [0, 1, 2, 3, 4, 5, 6].map(dayKcal))) * 1.05, base = 1230, hh = 360, bw = 100;
    [0, 1, 2, 3, 4, 5, 6].forEach((i) => {
      const x = 70 + i * 143, pl = dayKcal(i) / max * hh, ea = s.kcal[i] / max * hh;
      g.fillStyle = '#2A4A38'; g.fillRect(x, base - pl, bw, pl); g.fillStyle = '#F2B01E'; g.fillRect(x, base - ea, bw, ea);
      T(DAYS[i].short, x + bw / 2, base + 42, 28, 600, '#9BB0A1', 'center');
    });
    g.strokeStyle = '#F0664F'; g.setLineDash([12, 10]); g.lineWidth = 3; g.beginPath(); g.moveTo(60, base - settings.kcal / max * hh); g.lineTo(1020, base - settings.kcal / max * hh); g.stroke(); g.setLineDash([]);
    T('Hecho', 70, 1310, 26, 500, '#F2B01E'); T('Previsto', 220, 1310, 26, 500, '#7FA08A'); T('Objetivo ' + settings.kcal + ' kcal', 420, 1310, 26, 500, '#F0664F');
    let url; try { url = cv.toDataURL('image/png'); } catch (e) { toast('No se pudo crear la imagen.'); return; }
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('camera') + '</span><div><small>Resumen de la semana</small><h2 id="r-title">Tu imagen</h2></div></div>' +
      '<img class="photo-full" src="' + url + '" alt="Resumen de la semana"><p class="field-note">Mantén pulsada la imagen para guardarla o compartirla.</p>', btn);
  }

  $('#phase-box').addEventListener('click', (e) => {
    const b = e.target.closest('[data-phase]');
    if (b) { startPhase(b.dataset.phase); return; }
    if (e.target.closest('[data-phase-end]')) { phase = null; store.set('phase-v1', 'null'); renderPhase(); toast('Bloque terminado.'); }
  });
  $('#tdee-box').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tdee-goal]'); if (!b) return;
    settings.kcal = +b.dataset.tdeeGoal; store.set('target-v1', JSON.stringify(settings)); renderMenu(); toast('Objetivo: ' + settings.kcal + ' kcal al día.');
  });
  $('#jk-search').addEventListener('input', (e) => { comodinQuery = e.target.value; renderComodin(); });


  /* ================= Chef IA ================= */
  let sampleFn = null, chefCaps = null, chefCtl = null, chefBusy = false, chefLast = null, chefFile = null, chefFileMode = null;
  let chefLog = [];
  try { chefLog = JSON.parse(store.get('chef-v1') || '[]') || []; } catch (e) { chefLog = []; }
  let chefTier = store.get('chef-tier') === 'default' ? 'default' : 'quick';
  const persistChef = () => { chefLog = chefLog.filter((x) => !x.pending).slice(-24); store.set('chef-v1', JSON.stringify(chefLog)); };
  const SLOT_TXT = ['Desayuno', 'Comida', 'Merienda', 'Cena'];

  const CHEF_RULES = 'Eres el "Chef IA" de la app "Jony me Alimento": un cocinero y entrenador de nutrición práctico que ayuda a una persona a comer bien según el objetivo que indica el CONTEXTO.\n' +
    'Reglas:\n' +
    '- Responde en español de España, tuteando, con tono cercano y directo. Sé breve (120-180 palabras) salvo que te pidan una receta.\n' +
    '- Usa los datos del CONTEXTO. No inventes datos personales, precios exactos ni resultados. Los macros y calorías son aproximados y debes decirlo si das cifras.\n' +
    '- Platos fáciles, con ingredientes de supermercado español y raciones para 1 persona. Respeta siempre lo que NO come según el CONTEXTO. Tiene airfryer.\n' +
    '- Nunca propongas dietas extremas, ayunos ni conductas de riesgo. No des consejos médicos ni sobre medicación: si hay dudas de salud o suplementos, recomienda hablar con un profesional sanitario.\n' +
    '- Si no sabes algo, dilo con claridad.';

  function chefContext() {
    const L = [], i = todayIdx, wl = dailyWeights(), lw = wl[wl.length - 1], wr = wl.length > 1 ? weeklyRate(wl) : null;
    L.push('Objetivo: ' + GOALS[settings.goal][0].toLowerCase() + '.' + (lw ? ' Último peso: ' + fmtKg(lw.w) + ' kg (' + fmtDate(lw.d) + ').' : '') + (wr !== null ? ' Tendencia: ' + (wr >= 0 ? '+' : '') + fmtKg(wr) + ' kg por semana.' : ''));
    L.push('Objetivos diarios: ' + settings.kcal + ' kcal' + (settings.kcalRest > 0 ? ' (' + settings.kcalRest + ' kcal los días de descanso)' : '') + ' y al menos ' + settings.prot + ' g de proteína.' + (settings.budget > 0 ? ' Presupuesto semanal de la compra: ' + settings.budget + ' €.' : ''));
    L.push('Gimnasio: entrena después de comer ' + (DAYS.filter((D, n) => settings.gym[n]).map((D) => D.day).join(', ') || 'ningún día') + '.');
    L.push('Alimentación: ' + DIETS[settings.diet][0].toLowerCase() + '.' + (settings.nope.length ? ' No le gusta: ' + NOPE.filter((n) => settings.nope.indexOf(n[0]) >= 0).map((n) => n[1].toLowerCase()).join(', ') + '.' : '') + (settings.maxMin ? ' Entre semana cocina en ' + settings.maxMin + ' minutos como mucho.' : ''));
    L.push('No come: ' + (AVOID.filter((a) => settings.avoid.indexOf(a[0]) >= 0).map((a) => a[1]).join(', ') || 'sin restricciones indicadas') + '. ' + (settings.gear.cal ? 'Tiene horno o airfryer.' : 'No tiene horno ni airfryer.') + (settings.gear.bat ? '' : ' No tiene batidora.'));
    if (settings.mate) L.push('Cocina el mismo plato para otra persona con objetivo de ' + settings.mate.kcal + ' kcal al día. Su alimentación: ' + DIETS[settings.mate.diet][0].toLowerCase() + '. No come: ' + (AVOID.filter((a) => settings.mate.avoid.indexOf(a[0]) >= 0).map((a) => a[1]).join(', ') || 'sin restricciones indicadas') + '.');
    let eatenK = xsum(i, 'k'), eatenP = xsum(i, 'p');
    const today = plan[i].map((id, s) => {
      const m = DISHES[id], f = pf(i, s), done = doneSet.has(i + '-' + s);
      if (done) { eatenK += Math.round(m.kcal * f); eatenP += Math.round((m.prot || 0) * f); }
      return SLOT_TXT[s] + ': ' + m.name + ' (' + Math.round(m.kcal * f) + ' kcal, ' + Math.round((m.prot || 0) * f) + ' g prot' + (done ? ', HECHO' : ', pendiente') + ')';
    });
    L.push('HOY (' + DAYS[i].day + '): ' + today.join('; ') + '. Llevas comido ' + eatenK + ' kcal y ' + eatenP + ' g de proteína.' + ((extras[i] || []).length ? ' Extras: ' + extras[i].map((x) => x.n + ' ' + x.k + ' kcal').join(', ') + '.' : ''));
    L.push('SEMANA: ' + DAYS.map((D, n) => D.short + ' comida ' + DISHES[plan[n][1]].name + ', cena ' + DISHES[plan[n][3]].name).join(' | '));
    const fav = Object.keys(likes).filter((k) => likes[k] === 1 && DISHES[k]).map((k) => DISHES[k].name), bad = Object.keys(likes).filter((k) => likes[k] === -1 && DISHES[k]).map((k) => DISHES[k].name);
    if (fav.length) L.push('Platos favoritos: ' + fav.join(', ') + '.');
    if (bad.length) L.push('Platos que no le gustan: ' + bad.join(', ') + '.');
    const pan = Object.keys(pantry).filter((k) => pantry[k] > 0 && PNAMES[k]).map((k) => PNAMES[k] + (PRICE[k] && PRICE[k].size === 0 ? '' : ' ' + pantry[k] + ' ' + (PUNIT[k] || 'g')));
    if (pan.length) L.push('En casa (despensa): ' + pan.join(', ') + '.');
    if (water[dayISO(i)]) L.push('Agua de hoy: ' + (water[dayISO(i)] / 1000).toFixed(2).replace('.', ',') + ' L.');
    return L.join('\n').slice(0, 6000);
  }
  const ITEM_IDS = () => Object.keys(PNAMES).map((k) => k + '=' + PNAMES[k] + ' (' + (PRICE[k] && PRICE[k].size === 0 ? 'presencia: amt 1' : (PUNIT[k] || 'g')) + ')').join(', ');
  const RECIPE_SCHEMA = '{"ideas":[{"name":"Nombre corto","emoji":"🍝","cat":"main","time":"20 min","kcal":950,"prot":55,"carb":110,"fibra":6,"items":[{"t":"150 g de macarrones (en crudo)","id":"macarrones","amt":150},{"t":"1 chorrito de limón","id":null,"amt":0}],"steps":["Paso claro con su tiempo, por ejemplo: cuece la pasta 10 minutos.","..."],"tip":"Un truco breve"}]}';
  const RECIPE_RULES = 'Devuelve SOLO un JSON con esta forma exacta (sin texto antes ni después):\n' + RECIPE_SCHEMA + '\n' +
    '- "cat" es "main" (comida o cena) o "light" (desayuno o merienda).\n' +
    '- Cada ingrediente lleva "t" (texto con cantidad real para 1 persona), "id" (uno de esta lista si coincide con el producto, si no null) y "amt" (cantidad total en la unidad de esa lista; para "presencia" pon 1). Lista de ids: ';
  const RECIPE_TAIL = '\n- Entre 4 y 7 pasos, claros y con tiempos cuando haga falta. Cifras coherentes: kcal ≈ 4×proteína + 4×carbohidratos + 9×grasas.';

  function cleanRecipe(r) {
    if (!r || typeof r !== 'object') return null;
    const name = String(r.name || '').trim().slice(0, 60); if (!name) return null;
    const num = (v, lo, hi) => { const n = Math.round(Number(v)); return isFinite(n) && n >= lo && n <= hi ? n : null; };
    const kcal = num(r.kcal, 200, 2500); if (kcal === null) return null;
    const items = (Array.isArray(r.items) ? r.items : []).map((x) => typeof x === 'string' ? { t: x.trim(), id: null, amt: 0 } : { t: String((x && x.t) || '').trim().slice(0, 90), id: x && x.id ? String(x.id) : null, amt: Number(x && x.amt) || 0 }).filter((x) => x.t);
    const steps = (Array.isArray(r.steps) ? r.steps : []).map((x) => String(x).trim().slice(0, 300)).filter(Boolean).slice(0, 10);
    if (!items.length || !steps.length) return null;
    return { name: name, emoji: Array.from(String(r.emoji || '🍽️').trim() || '🍽️')[0], cat: r.cat === 'light' ? 'light' : 'main', time: String(r.time || '20 min').slice(0, 24),
      kcal: kcal, prot: num(r.prot, 0, 300) || 0, c: num(r.carb, 0, 500) || 0, fi: num(r.fibra, 0, 100) || 0, items: items.slice(0, 14), steps: steps, tip: String(r.tip || '').slice(0, 200) };
  }
  function recipeToDish(r) {
    const needs = [], extra = [];
    r.items.forEach((x) => {
      if (x.id && PRICE[x.id] && x.amt > 0) needs.push([x.id, x.amt]);
      else if (x.id && PRICE[x.id] && PRICE[x.id].size === 0) needs.push([x.id, 1]);
      else extra.push(x.t);
    });
    const steps = r.steps.map((s) => {
      if (/@\d+$/.test(s)) return s;
      const m = s.match(/(\d+)(?:\s*(?:-|–|a|o)\s*(\d+))?\s*min/i);
      if (!m) return s;
      const mins = +(m[2] || m[1]);
      return mins >= 1 && mins <= 90 ? s + ' @' + (mins * 60) : s;
    });
    return { id: 'c-' + Date.now().toString(36) + Math.floor(Math.random() * 99), custom: true, chefMade: true, cat: r.cat, kcal: r.kcal, prot: r.prot, c: r.c, fi: r.fi,
      emoji: r.emoji, name: r.name, time: r.time, items: r.items.map((x) => x.t), extraItems: extra, steps: steps, tip: r.tip || 'Ajusta las cantidades a tu gusto.', needs: needs };
  }
  function chefSaveRecipe(li, ri) {
    const r = chefLog[li] && chefLog[li].rec && chefLog[li].rec[ri]; if (!r) return null;
    if (r.saved && DISHES[r.saved]) return r.saved;
    const d = recipeToDish(r);
    customDishes.push(d); DISHES[d.id] = d; makeLeftovers();
    store.set('custom-v1', JSON.stringify(customDishes));
    r.saved = d.id; persistChef(); renderComodin(); return d.id;
  }
  function cleanEstimate(o) {
    if (!o || typeof o !== 'object') return null;
    const n = (v, hi) => { const x = Math.round(Number(v)); return isFinite(x) && x >= 0 && x <= hi ? x : 0; };
    const kcal = n(o.kcal, 4000); if (!kcal) return null;
    return { name: String(o.name || 'Comida').trim().slice(0, 60), kcal: kcal, prot: n(o.prot, 300), c: n(o.carb, 500), g: n(o.grasa, 300), conf: ['baja', 'media', 'alta'].indexOf(o.confianza) >= 0 ? o.confianza : 'baja', nota: String(o.nota || '').slice(0, 220) };
  }

  /* ---- Formato del texto del chef ---- */
  function mdHTML(t) {
    const lines = esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n'); let out = '', ul = false;
    lines.forEach((l) => {
      const m = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (m) { if (!ul) { out += '<ul>'; ul = true; } out += '<li>' + m[1] + '</li>'; }
      else { if (ul) { out += '</ul>'; ul = false; } if (l.trim()) out += '<p>' + l.replace(/^#+\s*/, '') + '</p>'; }
    });
    return out + (ul ? '</ul>' : '');
  }
  const CHEF_ERR = {
    not_granted: 'No has dado permiso al chef. Pulsa el botón otra vez y acepta el aviso de Claude.',
    sampling_disabled: 'Claude no está disponible en esta cuenta.', capability_disabled: 'El chef no está disponible en esta vista.', not_declared: 'El chef no está disponible en esta versión.',
    rate_limited: 'Demasiadas consultas seguidas o has llegado a tu límite de uso. Prueba dentro de un rato.', session_expired: 'Tu sesión de Claude ha caducado. Vuelve a iniciarla.',
    refused: 'El chef no puede responder a eso. Reformula la petición.', empty_completion: 'No he recibido respuesta. Prueba con algo más sencillo.',
    invalid_json: 'No he podido leer la respuesta del chef.', prompt_too_large: 'La conversación es demasiado larga: empieza una nueva.',
    upstream_error: 'Ha fallado la conexión con Claude.', image_rejected: 'No puedo usar esa foto. Prueba con otra.', images_unavailable: 'Esta vista no permite enviar fotos.', invalid_request: 'No he podido preparar la petición.'
  };

  /* ---- Pantalla del chef ---- */
  function chefCardHTML(r, li, ri) {
    const saved = r.saved && DISHES[r.saved], fat = fatOf({ kcal: r.kcal, prot: r.prot, c: r.c });
    const slots = r.cat === 'main' ? [[1, 'comida'], [3, 'cena']] : [[0, 'desayuno'], [2, 'merienda']];
    return '<div class="rcard"><div class="chef">' + artTile({ custom: true, id: 'ia-' + esc(r.name), emoji: r.emoji }, 'mid') + '<div><small>' + (r.cat === 'main' ? 'Comida o cena' : 'Desayuno o merienda') + '</small><h2 style="font-size:1.35rem">' + esc(r.name) + '</h2></div></div>' +
      '<div class="meta"><span>' + icon('timer') + '' + esc(r.time) + '</span><span>' + icon('flame') + '' + r.kcal + ' kcal</span><span>' + r.prot + ' g</span><span>' + r.c + ' g</span><span>' + fat + ' g</span><span>' + r.fi + ' g</span></div>' +
      '<h3>Ingredientes</h3><ul class="ing">' + r.items.map((x) => '<li>' + esc(x.t) + '</li>').join('') + '</ul>' +
      '<h3>Paso a paso</h3><ol class="steps">' + r.steps.map((s) => '<li>' + esc(s.replace(/\s*@\d+$/, '')) + '</li>').join('') + '</ol>' +
      (r.tip ? '<div class="tip"><b>El truco del chef.</b> ' + esc(r.tip) + '</div>' : '') +
      '<div class="tools"><button class="tool' + (saved ? '' : ' primary') + '" data-chef-save="' + li + ',' + ri + '">' + (saved ? 'Guardado en el Revulsivo' : 'Guardar en el Revulsivo') + '</button></div>' +
      '<div class="tools">' + slots.map((sl) => '<button class="tool" data-chef-use="' + li + ',' + ri + ',' + sl[0] + '">Usarlo hoy: ' + sl[1] + '</button>').join('') + '</div></div>';
  }
  function chefEstHTML(e, li) {
    return '<div class="rcard"><div class="chef"><span class="big" aria-hidden="true">' + icon('camera') + '</span><div><small>Estimación por foto · fiabilidad ' + e.conf + '</small><h2 style="font-size:1.35rem">' + esc(e.name) + '</h2></div></div>' +
      '<div class="meta"><span>' + icon('flame') + '' + e.kcal + ' kcal</span><span>' + e.prot + ' g</span><span>' + e.c + ' g</span><span>' + e.g + ' g</span></div>' +
      (e.nota ? '<p class="intro">' + esc(e.nota) + '</p>' : '') + '<p class="field-note">Es una estimación a ojo: puede fallar bastante.</p>' +
      '<div class="tools"><button class="tool primary" data-chef-extra="' + li + '">Apuntar como comida extra de hoy</button></div></div>';
  }
  function renderChef() {
    const off = $('#chef-off'), acts = $('#chef-actions');
    if (sampleFn === null && chefInitDone) {
      off.hidden = false;
      off.innerHTML = '<b>El chef IA no está disponible en esta vista.</b> Solo funciona cuando abres la página dentro de Claude con tu sesión iniciada, y necesita que aceptes usar tu cuenta. Prueba a abrir el enlace desde claude.ai.';
    } else if (!chefInitDone) { off.hidden = false; off.textContent = 'Conectando con Claude…'; } else off.hidden = true;
    const on = !!sampleFn;
    document.querySelectorAll('#chef-actions .tool, #chef-send').forEach((b) => { b.disabled = !on || chefBusy; });
    $('#ca-photo').hidden = !(chefCaps && chefCaps.images);
    $('#chef-tier').textContent = chefTier === 'quick' ? 'Rápido' : 'Detallado'; $('#chef-tier').setAttribute('aria-pressed', chefTier === 'default' ? 'true' : 'false');
    $('#chef-stop').hidden = !chefBusy; $('#chef-send').hidden = chefBusy;
    let html = '';
    if (!chefLog.length) html = '<div class="bub c"><p><b>¡Hola! Soy tu chef.</b></p><p>Puedo inventar platos con tus objetivos, cocinar con lo que tengas en casa, revisar tu semana o contestar lo que quieras sobre comida. Prueba con un botón de arriba o escríbeme.</p></div>';
    chefLog.forEach((en, li) => {
      if (en.r === 'u') html += '<div class="bub u">' + mdHTML(en.t) + '</div>';
      else {
        if (en.t || en.pending || en.err) html += '<div class="bub c' + (en.pending ? ' pend' : '') + (en.err && !en.t ? ' err' : '') + '" data-bub="' + li + '">' +
          (en.pending && !en.t ? '<span class="dots">' + esc(en.status || 'El chef está pensando') + '</span>' : en.t ? mdHTML(en.t) : '') +
          (en.err ? '<p>' + esc(CHEF_ERR[en.err] || CHEF_ERR.upstream_error) + '</p>' + (chefLast && li === chefLog.length - 1 && en.err !== 'cancelled' ? '<div class="tools"><button class="tool" id="chef-retry">Reintentar</button></div>' : '') : '') + '</div>';
        (en.rec || []).forEach((r, ri) => { html += chefCardHTML(r, li, ri); });
        if (en.est) html += chefEstHTML(en.est, li);
      }
    });
    $('#chef-log').innerHTML = html;
  }
  function chefBubbleUpdate(li, text) {
    const el = document.querySelector('#chef-log [data-bub="' + li + '"]');
    if (el) { el.classList.remove('pend'); el.innerHTML = mdHTML(text); }
  }
  function chefScroll() { try { window.scrollTo({ top: document.body.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' }); } catch (e) {} }

  /* ---- Llamada al chef ---- */
  function turnsFromLog() {
    const turns = [];
    chefLog.filter((x) => !x.pending).slice(-10).forEach((en) => {
      if (en.r === 'u') turns.push({ role: 'user', content: String(en.t).slice(0, 3000) });
      else {
        const txt = en.t || (en.rec && en.rec.length ? 'Te propuse estos platos: ' + en.rec.map((r) => r.name + ' (' + r.kcal + ' kcal, ' + r.prot + ' g de proteína)').join('; ') + '.' : en.est ? 'Estimé «' + en.est.name + '»: ' + en.est.kcal + ' kcal.' : '');
        if (txt) turns.push({ role: 'assistant', content: String(txt).slice(0, 3000) });
      }
    });
    while (turns.length && turns[0].role !== 'user') turns.shift();
    return turns;
  }
  async function chefCall(o) {
    if (!sampleFn) { toast('El chef IA no está disponible en esta vista.'); return; }
    if (chefBusy) return;
    chefBusy = true; chefLast = o; chefCtl = new AbortController();
    if (o.userText) chefLog.push({ r: 'u', t: o.userText });
    const en = { r: 'c', t: '', pending: true, status: o.status || 'El chef está pensando' }; chefLog.push(en);
    const li = chefLog.length - 1;
    renderChef(); chefScroll();
    const opts = { signal: chefCtl.signal, cache: false, modelTier: o.tier || 'default' };
    if (o.images) opts.images = o.images;
    try {
      if (o.kind === 'json') {
        const data = await sampleFn.json(o.input, opts);
        if (o.est) { const e = cleanEstimate(data); if (!e) throw { code: 'invalid_json' }; en.est = e; en.t = o.intro || ''; }
        else {
          const arr = Array.isArray(data) ? data : (data && (data.ideas || data.recetas || data.recipes)) || [];
          const rec = arr.map(cleanRecipe).filter(Boolean).slice(0, 3);
          if (!rec.length) throw { code: 'invalid_json' };
          en.rec = rec; en.t = o.intro || '';
        }
      } else {
        opts.onText = (u) => { en.t = u.text; chefBubbleUpdate(li, u.text); };
        const res = await sampleFn(o.input, opts);
        en.t = res.text + (res.truncated ? '\n\n(Respuesta cortada: pídeme que sea más breve o que la divida.)' : '');
      }
      delete en.pending; delete en.err; chefLast = null;
    } catch (e) {
      const code = (e && e.code) || 'upstream_error';
      if (e && e.text && o.kind !== 'json') en.t = e.text;
      if (code === 'cancelled') { if (!en.t) chefLog.pop(); else { delete en.pending; en.t += '\n\n(Detenido.)'; } chefLast = null; }
      else { delete en.pending; en.err = code; }
    }
    chefBusy = false; chefCtl = null; persistChef(); renderChef(); chefScroll();
  }
  const chefChatInput = (text) => [{ role: 'user', content: CHEF_RULES + '\n\nCONTEXTO DE LA APP (datos reales del usuario):\n' + chefContext() }].concat(turnsFromLog());
  function chefSend() {
    const ta = $('#chef-input'), text = ta.value.trim(); if (!text || chefBusy) return;
    ta.value = '';
    chefLog.push({ r: 'u', t: text }); // se añade aquí para que entre en el historial
    const input = chefChatInput(text); chefLog.pop();
    chefCall({ kind: 'text', input: input, userText: text, tier: chefTier, status: 'El chef está pensando' });
  }

  /* ---- Acciones rápidas ---- */
  function chefCreateDefaults(cat) { return cat === 'light' ? { kcal: 650, prot: 30 } : { kcal: Math.max(600, Math.round((settings.kcal - 1250) / 2 / 50) * 50), prot: 55 }; }
  function openChefForm(mode, btn) {
    chefFile = null; chefFileMode = null;
    const d = chefCreateDefaults('main'), fridge = mode === 'fridge', hasPantry = Object.keys(pantry).some((k) => pantry[k] > 0);
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon(fridge ? 'fridge' : 'sparkles') + '</span><div><small>Chef IA</small><h2 id="r-title">' + (fridge ? 'Con lo que tengo' : 'Crear platos') + '</h2></div></div>' +
      '<p class="intro">' + (fridge ? 'Dime qué tienes en casa y te propongo platos que cumplan tus objetivos.' : 'Cuéntame qué te apetece o deja el campo vacío y me invento algo a tu medida.') + '</p>' +
      '<div class="w-form"><label class="wide">' + (fridge ? 'Qué tienes en casa' : 'Qué te apetece (opcional)') + '<textarea id="cf-text" rows="3" placeholder="' + (fridge ? 'Ej. arroz, 2 latas de atún, huevos, queso' : 'Ej. algo con pollo y muy saciante') + '"></textarea></label>' +
      '<label>Para<select id="cf-cat"><option value="main">Comida o cena</option><option value="light">Desayuno o merienda</option></select></label>' +
      '<label>Cuántas ideas<select id="cf-n"><option value="1">1</option><option value="3" selected>3</option></select></label>' +
      '<label>Calorías<input id="cf-kcal" type="text" inputmode="numeric" value="' + d.kcal + '"></label>' +
      '<label>Proteína mín. (g)<input id="cf-prot" type="text" inputmode="numeric" value="' + d.prot + '"></label>' +
      '<label class="wide">Tiempo máximo<select id="cf-time"><option value="15">15 minutos</option><option value="25" selected>25 minutos</option><option value="40">40 minutos</option></select></label>' +
      '<label class="wide cf-check"><input type="checkbox" id="cf-nooven"> Sin horno ni airfryer</label>' +
      (hasPantry ? '<label class="wide cf-check"><input type="checkbox" id="cf-pantry" ' + (fridge ? 'checked' : '') + '> Usar mi despensa</label>' : '') +
      (chefCaps && chefCaps.images ? '<button class="tool wide" id="cf-photo" type="button">' + icon('camera') + 'Añadir foto de la nevera</button>' : '') +
      '<button class="tool primary wide" id="cf-go">' + (fridge ? 'Buscar platos' : 'Crear') + '</button></div>', btn);
    $('#sheet-body').dataset.mode = mode;
  }
  function chefCreate() {
    const g = (id) => $('#' + id), text = g('cf-text').value.trim(), cat = g('cf-cat').value, n = +g('cf-n').value;
    const kcal = parseInt(g('cf-kcal').value, 10) || chefCreateDefaults(cat).kcal, prot = parseInt(g('cf-prot').value, 10) || 0, mins = g('cf-time').value;
    const mode = $('#sheet-body').dataset.mode, usePantry = g('cf-pantry') ? g('cf-pantry').checked : false;
    const pan = Object.keys(pantry).filter((k) => pantry[k] > 0 && PNAMES[k]).map((k) => PNAMES[k] + (PRICE[k] && PRICE[k].size === 0 ? '' : ' ' + pantry[k] + ' ' + (PUNIT[k] || 'g')));
    const img = chefFile; chefFile = null;
    let task = 'TAREA: crea ' + n + ' plato' + (n > 1 ? 's distintos' : '') + ' para ' + (cat === 'main' ? 'una comida o cena' : 'un desayuno o merienda') + '.\n' +
      (mode === 'fridge' ? 'Ingredientes que tiene en casa: ' + (text || 'los que ves en la foto') + '. Prioriza esos ingredientes y añade solo lo mínimo imprescindible.\n' : (text ? 'Petición: ' + text + '\n' : 'Sin petición concreta: elige algo que le guste según su contexto.\n')) +
      (usePantry && pan.length ? 'Despensa disponible: ' + pan.join(', ') + '. Aprovéchala.\n' : '') +
      (img ? 'Te adjunto una foto de su nevera o despensa: identifica los ingredientes que se vean y úsalos.\n' : '') +
      'Objetivo por ración: unas ' + kcal + ' kcal (±10 %) y al menos ' + prot + ' g de proteína. Tiempo máximo: ' + mins + ' minutos.' + (g('cf-nooven').checked ? ' Sin horno ni airfryer.' : ' Puede usar airfryer.');
    const input = CHEF_RULES + '\n\nCONTEXTO:\n' + chefContext() + '\n\n' + task + '\n' + RECIPE_RULES + ITEM_IDS() + RECIPE_TAIL;
    closeSheet(); setTab('chef');
    chefCall({ kind: 'json', input: input, images: img || undefined, userText: (mode === 'fridge' ? 'Con lo que tengo: ' + (text || '(foto)') : 'Crear ' + n + ' plato' + (n > 1 ? 's' : '') + (text ? ': ' + text : '')) + ' · ' + kcal + ' kcal, ' + prot + ' g de proteína', intro: 'Aquí tienes ' + (n > 1 ? 'mis ideas' : 'mi propuesta') + ' (los macros son aproximados):', status: 'El chef está cocinando ideas', tier: 'default' });
  }
  function openChefImprove(btn) {
    const seen = {}, opts = [];
    plan.forEach((r, i) => r.forEach((id) => { const m = DISHES[id]; const b = m.left ? DISHES[m.base] : m; if (b && !seen[b.id]) { seen[b.id] = 1; opts.push(b); } }));
    const goals = ['Más proteína', 'Más calorías', 'Más barato', 'Más rápido', 'Sin horno', 'Menos grasa', 'Más saciante'];
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('wrench') + '</span><div><small>Chef IA</small><h2 id="r-title">Mejorar un plato</h2></div></div>' +
      '<p class="intro">Elige un plato de tu menú y qué quieres cambiar. Te devuelvo una versión nueva que puedes guardar.</p>' +
      '<div class="w-form"><label class="wide">Plato<select id="im-dish">' + opts.map((m) => '<option value="' + m.id + '">' + esc(m.name) + '</option>').join('') + '</select></label></div>' +
      '<div class="tools">' + goals.map((x) => '<button class="tool" data-imgoal="' + x + '" aria-pressed="false">' + x + '</button>').join('') + '</div>' +
      '<div class="w-form"><label class="wide">Algo más (opcional)<input id="im-extra" type="text" placeholder="Ej. sin usar el microondas" autocomplete="off"></label><button class="tool primary wide" id="im-go">Mejorar</button></div>', btn);
  }
  function chefImprove() {
    const m = DISHES[$('#im-dish').value]; if (!m) return;
    const goals = Array.prototype.filter.call(document.querySelectorAll('#sheet-body [data-imgoal]'), (b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.imgoal);
    const extra = $('#im-extra').value.trim();
    if (!goals.length && !extra) { toast('Elige al menos un objetivo o escribe algo.'); return; }
    const task = 'TAREA: mejora este plato y devuelve UNA versión nueva (con otro nombre).\nPlato actual: ' + m.name + ' (' + m.kcal + ' kcal, ' + (m.prot || 0) + ' g de proteína, ' + (m.c || 0) + ' g de carbohidratos). Ingredientes: ' + m.items.join('; ') + '. Pasos: ' + m.steps.map((s) => s.replace(/\s*@\d+$/, '')).join(' | ') + '\n' +
      'Qué quiere cambiar: ' + (goals.join(', ') || 'lo que indica abajo') + '.' + (extra ? ' Nota: ' + extra + '.' : '') + '\nMantén lo bueno del plato y respeta sus gustos y objetivos.';
    const input = CHEF_RULES + '\n\nCONTEXTO:\n' + chefContext() + '\n\n' + task + '\n' + RECIPE_RULES + ITEM_IDS() + RECIPE_TAIL;
    closeSheet(); setTab('chef');
    chefCall({ kind: 'json', input: input, userText: 'Mejorar «' + m.name + '»: ' + (goals.join(', ') || extra), intro: 'Esta es la versión mejorada:', status: 'El chef está retocando el plato', tier: 'default' });
  }
  function chefWeek() {
    const s = weekSummary(), L = [];
    for (let i = 0; i < 7; i++) {
      const mo = mood[dayISO(i)];
      L.push(DAYS[i].short + ': previsto ' + dayKcal(i) + ' kcal y ' + dayProt(i) + ' g de proteína; comido ' + s.kcal[i] + ' kcal y ' + s.prot[i] + ' g (' + s.n[i] + ' de 4 comidas marcadas)' + (mo ? '; sueño ' + (mo.s || '-') + ', energía ' + (mo.e || '-') : '') + (water[dayISO(i)] ? '; agua ' + (water[dayISO(i)] / 1000).toFixed(1) + ' L' : '') + (settings.gym[i] ? '; gimnasio' : ''));
    }
    const t = tdeeEstimate(), used = new Set(); plan.forEach((r) => r.forEach((id) => used.add(id)));
    const pool = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => !m.left && !used.has(m.id) && m.cat === 'main').slice(0, 14).map((m) => m.name);
    const prev = hist.slice(-3).map((r) => fmtDate(r.w) + ': ' + r.s.n.reduce((a, b) => a + b, 0) + ' de 28 comidas').join('; ');
    const task = 'TAREA: analiza la semana del usuario con estos datos y responde en español con 4 apartados cortos en negrita: **Lo que va bien**, **Lo que mejorar** (3 puntos concretos y accionables), **Ajuste de calorías** (di si subir, bajar o mantener y cuánto, según su tendencia de peso y lo que realmente come) y **Plato para probar** (uno de esta lista del Revulsivo: ' + pool.join(', ') + '). Máximo 200 palabras.\n\nDATOS DE LA SEMANA:\n' + L.join('\n') +
      (t.ok ? '\nEstimación de gasto real: ' + t.tdee + ' kcal al día (comiendo ' + t.avg + ' kcal de media).' : '\nAún no hay datos suficientes para estimar su gasto real.') + (prev ? '\nSemanas anteriores: ' + prev + '.' : '');
    chefCall({ kind: 'text', input: CHEF_RULES + '\n\nCONTEXTO:\n' + chefContext() + '\n\n' + task, userText: 'Analiza mi semana', tier: 'default', status: 'El chef está revisando tu semana' });
  }
  function chefToday() {
    const i = todayIdx; let k = xsum(i, 'k'), pr = xsum(i, 'p'); const pending = [];
    plan[i].forEach((id, s) => { const m = DISHES[id], f = pf(i, s); if (doneSet.has(i + '-' + s)) { k += Math.round(m.kcal * f); pr += Math.round((m.prot || 0) * f); } else pending.push(SLOT_TXT[s] + ': ' + m.name + ' (' + Math.round(m.kcal * f) + ' kcal, ' + Math.round((m.prot || 0) * f) + ' g)'); });
    const rk = pending.length ? pending.reduce((a, x) => a + (+(x.match(/\((\d+) kcal/) || [0, 0])[1]), 0) : 0, rp = pending.length ? pending.reduce((a, x) => a + (+(x.match(/, (\d+) g\)/) || [0, 0])[1]), 0) : 0;
    const task = 'TAREA: hoy lleva ' + k + ' kcal y ' + pr + ' g de proteína. Le quedan por hacer: ' + (pending.join('; ') || 'nada del menú') + ' (' + rk + ' kcal y ' + rp + ' g). Su objetivo es ' + settings.kcal + ' kcal y ' + settings.prot + ' g. Dile en 2 frases cuánto le falta o le sobra y dale 2 ideas concretas y sencillas para ajustar el día (cambios del menú o extras rápidos). Máximo 120 palabras.';
    chefCall({ kind: 'text', input: CHEF_RULES + '\n\nCONTEXTO:\n' + chefContext() + '\n\n' + task, userText: '¿Qué me falta hoy?', tier: 'quick', status: 'El chef está echando cuentas' });
  }
  function chefEstimate(file) {
    const task = 'TAREA: en la foto hay un plato de comida. Estima lo que ves y su contenido nutricional para la ración que se ve. Responde SOLO con JSON: {"name":"nombre del plato","kcal":800,"prot":40,"carb":90,"grasa":30,"confianza":"baja|media|alta","nota":"qué has asumido, en una frase"}. Sé prudente: si dudas del tamaño de la ración, di "baja" en la confianza.';
    setTab('chef');
    chefCall({ kind: 'json', est: true, input: CHEF_RULES + '\n\n' + task, images: file, userText: 'Calorías de una foto', intro: 'Esto es lo que veo:', status: 'El chef está mirando la foto', tier: 'default' });
  }

  /* ---- Eventos ---- */
  $('#chef-actions').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ca]'); if (!b || b.disabled) return;
    const k = b.dataset.ca;
    if (k === 'create' || k === 'fridge') openChefForm(k, b);
    else if (k === 'improve') openChefImprove(b);
    else if (k === 'week') chefWeek();
    else if (k === 'today') chefToday();
    else if (k === 'photo') { chefFileMode = 'calories'; $('#chef-photo').click(); }
    else if (k === 'textest') { setTab('menu'); goDay(todayIdx); openExtra(todayIdx, b); }
  });
  $('#chef-send').addEventListener('click', chefSend);
  $('#chef-input').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); chefSend(); } });
  $('#chef-stop').addEventListener('click', () => { if (chefCtl) chefCtl.abort(); });
  $('#chef-clear').addEventListener('click', () => { if (chefCtl) chefCtl.abort(); chefLog = []; chefLast = null; persistChef(); renderChef(); });
  $('#chef-tier').addEventListener('click', () => { chefTier = chefTier === 'quick' ? 'default' : 'quick'; store.set('chef-tier', chefTier); renderChef(); toast(chefTier === 'quick' ? 'Respuestas rápidas.' : 'Respuestas más detalladas (tardan más).'); });
  $('#chef-photo').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    if (chefFileMode === 'calories') chefEstimate(f);
    else { chefFile = f; const bt = $('#cf-photo'); if (bt) bt.textContent = 'Foto añadida'; }
  });
  $('#chef-log').addEventListener('click', (e) => {
    if (e.target.closest('#chef-retry')) { const o = chefLast; chefLog.pop(); if (o && o.userText && chefLog.length && chefLog[chefLog.length - 1].r === 'u') chefLog.pop(); if (o) chefCall(o); return; }
    const sv = e.target.closest('[data-chef-save]');
    if (sv) { const q = sv.dataset.chefSave.split(','); const id = chefSaveRecipe(+q[0], +q[1]); if (id) { renderChef(); toast('Guardado en el Revulsivo.'); } return; }
    const us = e.target.closest('[data-chef-use]');
    if (us) {
      const q = us.dataset.chefUse.split(','), id = chefSaveRecipe(+q[0], +q[1]); if (!id) return;
      applySwap(todayIdx, +q[2], id); renderChef(); setTab('menu'); goDay(todayIdx); return;
    }
    const ex = e.target.closest('[data-chef-extra]');
    if (ex) {
      const en = chefLog[+ex.dataset.chefExtra]; if (!en || !en.est) return;
      (extras[todayIdx] = extras[todayIdx] || []).push({ n: en.est.name, k: en.est.kcal, p: en.est.prot });
      saveDone(); renderMenu(); toast('Apuntado en hoy: ' + en.est.name); return;
    }
  });
  var chefInitDone = false;
  async function initChef() {
    try {
      if (window.claude && window.claude.use) {
        sampleFn = await window.claude.use('sample') || null;
        if (sampleFn && sampleFn.limits) chefCaps = await sampleFn.limits().catch(() => null);
      }
    } catch (e) { sampleFn = null; }
    chefInitDone = true; renderChef(); refreshTicketPhotoBtn();
  }


  /* ================= Modo cocina ================= */
  var cook = null;
  let cookLock = null;
  async function cookWake(on) {
    try {
      if (on) { if (navigator.wakeLock && !cookLock) { cookLock = await navigator.wakeLock.request('screen'); cookLock.addEventListener('release', () => { cookLock = null; }); } }
      else if (cookLock) { cookLock.release(); cookLock = null; }
    } catch (e) { cookLock = null; }
  }
  function parseStep(raw) { const mt = String(raw).match(/^(.*?)\s*@(\d+)$/); return mt ? { text: mt[1], secs: +mt[2] } : { text: String(raw), secs: 0 }; }
  function openCook(id, d, s) {
    const m = DISHES[id]; if (!m) return;
    cook = { m: m, a: (d === undefined || d === null || isNaN(d)) ? SC() : pf(d, s), b: (d === undefined || d === null || isNaN(d)) ? mfLoose(m) : mf(d, s), step: 0, ticks: {}, d: (d === undefined || d === null || isNaN(d)) ? null : d, s: (s === undefined || s === null || isNaN(s)) ? null : s };
    cook.f = cook.a + cook.b; renderCook(); $('#cook').hidden = false; document.body.style.overflow = 'hidden'; cookWake(true); syncTimers();
  }
  function closeCook() { $('#cook').hidden = true; document.body.style.overflow = ''; cookWake(false); cook = null; }
  function renderCook() {
    if (!cook) return;
    const m = cook.m, n = m.steps.length, st = cook.step, total = n + 2;
    const tick = '<svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    let body;
    if (st === 0) {
      body = '<p class="cook-count">Prepara todo</p><h2 class="cook-step" style="font-size:1.5rem">Ingredientes</h2><ul class="cook-ing">' +
        m.items.map((it, i) => '<li class="' + (cook.ticks[i] ? 'on' : '') + '" data-ci="' + i + '"><span class="sb">' + (cook.ticks[i] ? tick : '') + '</span><span>' + esc(scaleItem(it, cook.f, cook.b > 0)) + splitOf(it, cook.a, cook.b) + '</span></li>').join('') + '</ul>' +
        '<p class="field-note">Toca los que ya tengas a mano. Con el botón de abajo empiezas.</p>';
    } else if (st <= n) {
      const ps = parseStep(m.steps[st - 1]);
      body = '<p class="cook-count">Paso ' + st + ' de ' + n + '</p><p class="cook-step">' + esc(scaleGrams(ps.text, cook.f)) + '</p>' +
        (ps.secs ? '<button class="timer-btn" data-tid="' + m.id + '#' + (st - 1) + '" data-secs="' + ps.secs + '" data-label="' + esc(m.name) + ', paso ' + st + '">' + icon('timer') + '' + timerText(ps.secs) + '</button>' : '');
    } else {
      body = (cook.b ? '' : artHero(m, 'done')) + '<h2 class="cook-step" style="text-align:center">¡Listo! Buen provecho</h2>' + splitHTML(m, cook.a, cook.b) +
        (m.tip ? '<div class="tip cook-tip"><b>El truco del chef.</b> ' + esc(m.tip) + '</div>' : '') +
        (cook.d !== null && !doneSet.has(cook.d + '-' + cook.s) ? '<div class="tools" style="justify-content:center"><button class="tool primary" id="cook-done">' + icon('check') + 'Marcar como hecha</button></div>' : '');
    }
    $('#cook').innerHTML = '<div class="cook-top">' + artTile(m, 'sm') + '<div><small>Modo cocina</small><b>' + esc(m.name) + '</b></div><button id="cook-exit">Salir</button></div>' +
      '<div class="cook-prog"><i style="width:' + Math.round(st / (total - 1) * 100) + '%"></i></div><div class="cook-timers" id="cook-timers"></div>' +
      '<div class="cook-body"><div class="cstep">' + body + '</div></div>' +
      '<div class="cook-nav"><button id="cook-prev"' + (st === 0 ? ' disabled' : '') + '>Atrás</button><button id="cook-next" class="primary">' + (st === 0 ? 'Empezar' : st > n ? 'Terminar' : 'Siguiente') + '</button></div>';
    syncTimers();
  }
  $('#cook').addEventListener('click', (e) => {
    if (!cook) return;
    if (e.target.closest('#cook-exit')) { closeCook(); return; }
    if (e.target.closest('#cook-next')) { if (cook.step > cook.m.steps.length) closeCook(); else { cook.step++; renderCook(); $('#cook .cook-body').scrollTop = 0; } return; }
    if (e.target.closest('#cook-prev')) { if (cook.step > 0) { cook.step--; renderCook(); } return; }
    const ing = e.target.closest('[data-ci]'); if (ing) { cook.ticks[ing.dataset.ci] = !cook.ticks[ing.dataset.ci]; renderCook(); return; }
    const tb = e.target.closest('.timer-btn'); if (tb) { if (tb.classList.contains('done') || tb.classList.contains('ok')) { ackTimer(tb.dataset.tid); delete timers[tb.dataset.tid]; syncTimers(); } else toggleTimer(tb.dataset.tid, +tb.dataset.secs, tb.dataset.label); return; }
    const cs = e.target.closest('[data-cook-stop]'); if (cs) { ackTimer(cs.dataset.cookStop); delete timers[cs.dataset.cookStop]; syncTimers(); return; }
    if (e.target.closest('#cook-done')) {
      const k = cook.d + '-' + cook.s;
      if (!doneSet.has(k)) {
        doneSet.add(k);
        if (cook.s === 1 && cook.d === todayIdx && settings.gym[cook.d]) { ate[dayISO(cook.d)] = Date.now(); store.set('ate-v1', JSON.stringify(ate)); }
        saveDone(); renderMenu();
      }
      closeCook(); toast('Comida marcada como hecha.'); return;
    }
  });
  (function () {
    let tx = null, ty = null; const v = $('#cook');
    v.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
    v.addEventListener('touchend', (e) => {
      if (tx === null || !cook) return;
      const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; tx = null;
      if (Math.abs(dx) < 80 || Math.abs(dy) > 60) return;
      if (dx < 0) { if (cook.step <= cook.m.steps.length) { cook.step++; renderCook(); } } else if (cook.step > 0) { cook.step--; renderCook(); }
    }, { passive: true });
  })();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && cook) cookWake(true); });

  /* ================= Estimar una comida por texto ================= */
  async function estimateExtraText() {
    if (!sampleFn) { toast('El chef IA no está disponible en esta vista.'); return; }
    const txt = ($('#x-name') && $('#x-name').value || '').trim();
    if (!txt) { toast('Escribe primero qué has comido, con cantidades si puedes.'); return; }
    const bt = $('#x-est'), note = $('#x-est-note');
    bt.disabled = true; bt.textContent = 'Estimando…'; if (note) note.textContent = '';
    const prompt = CHEF_RULES + '\n\nTAREA: estima las calorías y los macros de esta comida a partir de la descripción: «' + txt.slice(0, 300) + '». Si da cantidades, úsalas; si no, supón una ración normal de una persona joven. Responde SOLO con JSON: {"name":"nombre corto","kcal":800,"prot":40,"carb":90,"grasa":30,"confianza":"baja|media|alta","nota":"qué has asumido, en una frase"}.';
    try {
      const est = cleanEstimate(await sampleFn.json(prompt, { cache: false, modelTier: 'quick' }));
      if (!est) throw { code: 'invalid_json' };
      if (!$('#x-kcal')) return;
      $('#x-kcal').value = est.kcal; $('#x-prot').value = est.prot || '';
      if (note) note.textContent = '≈ ' + est.kcal + ' kcal, ' + est.prot + ' g de proteína, ' + est.c + ' g de carbohidratos. Fiabilidad ' + est.conf + '. ' + est.nota + ' Ajusta los números si no cuadran.';
    } catch (e) {
      const code = (e && e.code) || 'upstream_error';
      toast(CHEF_ERR[code] || CHEF_ERR.upstream_error);
    }
    if ($('#x-est')) { $('#x-est').disabled = false; $('#x-est').textContent = 'Estimar calorías con el chef'; }
  }


  /* ================= Semana pasada e informe del mes ================= */
  function prevWeekStart() { const q = weekStart().split('-'); return isoDate(new Date(+q[0], +q[1] - 1, +q[2] - 7)); }
  function openPrevWeek(btn) {
    if (!prevWeek || prevWeek.w !== prevWeekStart() || !prevWeek.pl) {
      openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('prev') + '</span><div><small>Semana pasada</small><h2 id="r-title">Sin datos</h2></div></div><p class="intro">No tengo guardada la semana pasada. Se guarda sola cada lunes si marcaste alguna comida.</p>', btn);
      return;
    }
    const dn = new Set(prevWeek.k), q = prevWeek.w.split('-');
    let html = '<div class="chef"><span class="big" aria-hidden="true">' + icon('prev') + '</span><div><small>Semana del ' + fmtDate(prevWeek.w) + '</small><h2 id="r-title">Semana pasada</h2></div></div><p class="intro">Marca lo que sí comiste y no apuntaste. Se actualiza tu historial.</p>';
    html += DAYS.map((D, i) => {
      const rows = prevWeek.pl[i].map((id, s) => {
        const m = DISHES[id]; if (!m) return '';
        return '<label class="tk-row"><input type="checkbox" data-pw="' + i + '-' + s + '"' + (dn.has(i + '-' + s) ? ' checked' : '') + '><span>' + m.emoji + ' ' + esc(m.name) + '<br><small style="color:var(--muted)">' + ['Desayuno', 'Comida', 'Merienda', 'Cena'][s] + '</small></span><b>' + Math.round(m.kcal * ((prevWeek.pt || {})[i + '-' + s] || 1)) + '</b></label>';
      }).join('');
      const dd = isoDate(new Date(+q[0], +q[1] - 1, +q[2] + i));
      return '<h3>' + D.day + ' ' + fmtDate(dd) + '</h3>' + rows;
    }).join('');
    openSheet(html, btn);
  }
  function togglePrevMeal(key, on) {
    if (!prevWeek) return;
    const set = new Set(prevWeek.k); if (on) set.add(key); else set.delete(key);
    prevWeek.k = Array.from(set); store.set('prev-v1', JSON.stringify(prevWeek));
    const s = summaryOf(prevWeek.pl, prevWeek.pt || {}, set, prevWeek.x);
    hist = hist.filter((x) => x.w !== prevWeek.w); hist.push({ w: prevWeek.w, s: s }); hist.sort((a, b) => a.w < b.w ? -1 : 1); hist = hist.slice(-12);
    store.set('hist-v1', JSON.stringify(hist)); renderHist();
  }
  $('#prevw-btn').addEventListener('click', (e) => openPrevWeek(e.currentTarget));

  function openMonthly(btn) {
    const weeks = hist.filter((x) => x.w >= isoDate(new Date(Date.now() - 42 * 86400000))).slice(-5).map((x) => ({ w: x.w, s: x.s }));
    if (weekSummary().n.some((n) => n > 0)) weeks.push({ w: weekStart(), s: weekSummary(), cur: true });
    const rows = weeks.map((wk) => {
      const idx = [0, 1, 2, 3, 4, 5, 6].filter((i) => wk.s.n[i] > 0 || wk.s.kcal[i] > 0), n = wk.s.n.reduce((a, b) => a + b, 0);
      const q = wk.w.split('-'), a = dayNum(wk.w), ws = dailyWeights().filter((x) => dayNum(x.d) >= a && dayNum(x.d) <= a + 6);
      return { w: wk.w, cur: wk.cur, n: n, k: idx.length ? Math.round(idx.reduce((s, i) => s + wk.s.kcal[i], 0) / idx.length) : 0, p: idx.length ? Math.round(idx.reduce((s, i) => s + wk.s.prot[i], 0) / idx.length) : 0,
        kg: ws.length ? ws.reduce((s, x) => s + x.w, 0) / ws.length : null, sp: spend[wk.w] ? spend[wk.w].real : null };
    });
    let html = '<div class="chef"><span class="big" aria-hidden="true">' + icon('calendar') + '</span><div><small>Últimas semanas</small><h2 id="r-title">Informe del mes</h2></div></div>';
    if (!rows.length) { openSheet(html + '<p class="intro">Todavía no hay semanas con comidas marcadas. Marca tus comidas unos días y vuelve.</p>', btn); return; }
    const tot = rows.reduce((s, r) => s + r.n, 0), maxN = rows.length * 28, valid = rows.filter((r) => r.k > 0);
    const avgK = valid.length ? Math.round(valid.reduce((s, r) => s + r.k, 0) / valid.length) : 0, avgP = valid.length ? Math.round(valid.reduce((s, r) => s + r.p, 0) / valid.length) : 0;
    const wl = dailyWeights().filter((x) => dayNum(x.d) >= dayNum(rows[0].w)), dk = wl.length > 1 ? wl[wl.length - 1].w - wl[0].w : null;
    const best = rows.slice().sort((a, b) => b.n - a.n)[0];
    html += '<div class="wk-tiles"><div><b>' + Math.round(tot / maxN * 100) + ' %</b><small>comidas cumplidas</small></div><div><b>' + (avgK || '–') + '</b><small>kcal al día de media</small></div><div><b>' + (avgP ? avgP + ' g' : '–') + '</b><small>proteína media</small></div><div><b>' + (dk === null ? '–' : (dk >= 0 ? '+' : '') + fmtKg(dk) + ' kg') + '</b><small>cambio de peso</small></div></div>';
    const W = 320, H = 170, L = 38, R = 8, T = 10, B = 34, max = Math.ceil(Math.max(settings.kcal, Math.max.apply(null, rows.map((r) => r.k))) * 1.05 / 500) * 500 || 500;
    const Y = (v) => T + (1 - v / max) * (H - T - B), bw = (W - L - R) / rows.length;
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Calorías al día por semana">';
    for (let v = 0; v <= max; v += 500) svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--line)"/><text x="' + (L - 5) + '" y="' + (Y(v) + 3.5) + '" text-anchor="end" font-size="9" fill="var(--muted)">' + v + '</text>';
    rows.forEach((r, i) => { const x = L + i * bw + bw * 0.2, w = bw * 0.6; svg += '<rect x="' + x.toFixed(1) + '" y="' + Y(r.k).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, (H - B) - Y(r.k)).toFixed(1) + '" rx="4" fill="' + (r.cur ? 'var(--saffron)' : 'var(--ink)') + '"/><text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 18) + '" text-anchor="middle" font-size="9" fill="var(--muted)">' + fmtDate(r.w) + '</text>'; });
    svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(settings.kcal) + '" y2="' + Y(settings.kcal) + '" stroke="#F0664F" stroke-width="2" stroke-dasharray="5 4"/><text x="' + (L + 2) + '" y="' + (H - 4) + '" font-size="9" fill="var(--muted)">Barras: kcal al día · línea: tu objetivo</text></svg>';
    html += '<div class="w-chart" style="margin-top:14px">' + svg + '</div><h3>Semana a semana</h3><ul class="w-list" style="margin:0">' +
      rows.map((r) => '<li><span>' + fmtDate(r.w) + (r.cur ? ' (esta)' : '') + '</span><b style="font-size:.9rem;text-align:right">' + r.n + '/28 · ' + (r.k || '–') + ' kcal · ' + (r.p || '–') + ' g' + (r.kg ? ' · ' + fmtKg(r.kg) + ' kg' : '') + (r.sp ? ' · ' + Math.round(r.sp) + ' €' : '') + '</b></li>').join('') + '</ul>';
    html += '<p class="intro">' + (best && best.n ? 'Tu mejor semana fue la del ' + fmtDate(best.w) + ' con ' + best.n + ' comidas hechas. ' : '') + (dk !== null ? (dk >= 0.5 ? 'En estas semanas has subido ' + fmtKg(dk) + ' kg.' : 'Tu peso casi no se ha movido: mira el consejo de la pestaña Peso.') : 'Apunta tu peso cada semana para ver el cambio.') + '</p>';
    openSheet(html, btn);
  }
  $('#month-btn').addEventListener('click', (e) => openMonthly(e.currentTarget));


  /* ================= Ronda 8: rachas y logros ================= */
  function computeStreak() {
    const dn = (dd) => { const s = summaryOf(plan, portions, doneSet, extras); return s.n[dd] >= 4; };
    let streak = 0, cursor = todayIdx, weeksBack = 0, pw = null;
    while (weeksBack < 8) {
      const s = weeksBack === 0 ? weekSummary() : (pw && pw.w === isoDate(new Date(dayNum(weekStart()) * 86400000 - weeksBack * 604800000)) ? summaryOf(pw.pl, pw.pt || {}, new Set(pw.k), pw.x) : (hist.filter((x) => x.w === isoDate(new Date(dayNum(weekStart()) * 86400000 - weeksBack * 604800000)))[0] || {}).s);
      if (!s) break;
      for (let i = cursor; i >= 0; i--) { if (s.n[i] >= 4) streak++; else return streak; }
      cursor = 6; weeksBack++;
    }
    return streak;
  }
  const BADGES = [
    { k: 'first', n: 'Primera comida', ok: () => Object.keys(pantry).length >= 0 && (doneSet.size > 0 || hist.some((h) => h.s.n.some((x) => x > 0))) },
    { k: 'week1', n: '1 semana completa', ok: () => weekSummary().n.reduce((a, b) => a + b, 0) >= 28 || hist.some((h) => h.s.n.reduce((a, b) => a + b, 0) >= 28) },
    { k: 'streak7', n: '7 días seguidos', ok: () => computeStreak() >= 7 },
    { k: 'streak30', n: '30 días seguidos', ok: () => computeStreak() >= 30 },
    { k: 'weigh4', n: '4 pesos anotados', ok: () => dailyWeights().length >= 4 },
    { k: 'chef1', n: 'Primer plato del chef', ok: () => customDishes.some((c) => c.chefMade) },
    { k: 'gain', n: 'Primer objetivo de peso', ok: () => { const w = dailyWeights(), x = w.length > 1 ? w[w.length - 1].w - w[0].w : 0; return settings.goal === 'lose' ? x <= -1 : settings.goal === 'keep' ? w.length >= 6 && Math.abs(x) <= 1 : x >= 1; } },
    { k: 'prices', n: '20 precios reales', ok: () => Object.keys(userPrices).length >= 20 }
  ];
  function renderStreak() {
    const box = $('#streak-box'); if (!box) return;
    if (!settings.uiStreak) { box.hidden = true; return; }
    const s = computeStreak(), unlocked = BADGES.filter((b) => b.ok());
    if (s < 1 && !unlocked.length) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = icon('flame') + (s >= 1 ? '<b>' + s + '</b><span>día' + (s === 1 ? '' : 's') + ' seguidos con las 4 comidas</span>' : '<span>Cumple hoy las 4 comidas para empezar racha</span>') +
      '<button class="tool" id="badges-btn" style="margin-left:auto">' + icon('medal') + 'Logros (' + unlocked.length + '/' + BADGES.length + ')</button>';
  }
  function openBadges(btn) {
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('medal') + '</span><div><small>Progreso</small><h2 id="r-title">Tus logros</h2></div></div>' +
      '<div class="badges">' + BADGES.map((b) => '<span class="badge' + (b.ok() ? ' on' : '') + '">' + icon('medal') + b.n + '</span>').join('') + '</div>' +
      '<p class="field-note" style="margin-top:14px">Se calculan con lo que ya tienes guardado: racha de días, semanas, pesos y precios.</p>', btn);
  }
  document.addEventListener('click', (e) => { if (e.target.closest('#badges-btn')) openBadges(e.target.closest('#badges-btn')); });


  /* ================= Ajuste automático semanal ================= */
  function maybeProposeAdjust() {
    if (todayIdx !== 6 || store.get('adjust-shown') === weekStart()) return;
    const t = tdeeEstimate(); if (!t.ok) return;
    const goal = Math.max(1400, Math.round((t.tdee + GOAL_D()) / 50) * 50);
    if (Math.abs(goal - settings.kcal) < 150) return;
    store.set('adjust-shown', weekStart());
    setTimeout(() => {
      const area = $('#toast-area'); if (!area) return;
      area.innerHTML = '<div class="dock-item"><span class="lbl"></span><button id="adj-yes">Ajustar</button><button id="adj-no">No, gracias</button></div>';
      area.querySelector('.lbl').textContent = 'Con tu ritmo de esta semana, tu objetivo debería ser ' + goal + ' kcal (ahora ' + settings.kcal + ').';
      area.querySelector('#adj-yes').addEventListener('click', () => { settings.kcal = goal; store.set('target-v1', JSON.stringify(settings)); renderMenu(); area.innerHTML = ''; toast('Objetivo actualizado a ' + goal + ' kcal.'); });
      area.querySelector('#adj-no').addEventListener('click', () => { area.innerHTML = ''; });
    }, 1400);
  }


  /* ================= Informe para el entrenador ================= */
  function openTrainer(btn) {
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('coach') + '</span><div><small>Para compartir</small><h2 id="r-title">Informe para el entrenador</h2></div></div>' +
      '<p class="intro">Genera una imagen con tu menú semanal, objetivos y peso, lista para enviar por WhatsApp o guardar.</p>' +
      '<div class="tools"><button class="tool primary" id="trainer-go">' + icon('camera') + 'Generar imagen</button></div>', btn);
  }
  function makeTrainerImage(btn) {
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1620;
    const g = cv.getContext && cv.getContext('2d'); if (!g) { toast('Este navegador no puede crear la imagen.'); return; }
    const T = (t, x, y, s, w, c, al) => { g.font = w + ' ' + s + 'px "Bricolage Grotesque", "Trebuchet MS", sans-serif'; g.fillStyle = c; g.textAlign = al || 'left'; g.fillText(t, x, y); };
    const wrap = (t, x, y, s, w, maxW, lh, col) => { g.font = w + ' ' + s + 'px "Figtree", sans-serif'; g.fillStyle = col; const words = t.split(' '); let line = '', yy = y; words.forEach((word) => { const test = line + word + ' '; if (g.measureText(test).width > maxW && line) { g.fillText(line, x, yy); line = word + ' '; yy += lh; } else line = test; }); g.fillText(line, x, yy); return yy + lh; };
    g.fillStyle = '#FBFCF8'; g.fillRect(0, 0, 1080, 1620);
    T('Jony me Alimento', 60, 90, 34, 600, '#54665A');
    T('Ficha de nutrición', 60, 155, 56, 800, '#14291E');
    const wl = dailyWeights(), lw = wl[wl.length - 1], wr = wl.length > 1 ? weeklyRate(wl) : null;
    T('Objetivo: ' + settings.kcal + ' kcal / día · ' + settings.prot + ' g de proteína mínima' + (settings.kcalRest ? ' (' + settings.kcalRest + ' kcal en descanso)' : ''), 60, 205, 26, 500, '#54665A');
    T((lw ? 'Peso actual: ' + fmtKg(lw.w) + ' kg (' + fmtDate(lw.d) + ')' : 'Sin peso registrado') + (wr !== null ? ' · Tendencia: ' + (wr >= 0 ? '+' : '') + fmtKg(wr) + ' kg/semana' : ''), 60, 238, 26, 500, '#54665A');
    let y = 300;
    DAYS.forEach((D, i) => {
      g.fillStyle = i % 2 ? '#F1F4EC' : '#FBFCF8'; g.fillRect(50, y - 26, 980, 66);
      T(D.short + (settings.gym[i] ? ' 🏋️' : ''), 66, y + 8, 24, 700, '#14291E');
      T(DISHES[plan[i][1]].emoji + ' ' + DISHES[plan[i][1]].name + '  ·  ' + DISHES[plan[i][3]].emoji + ' ' + DISHES[plan[i][3]].name, 190, y + 8, 22, 500, '#14291E');
      T(dayKcal(i) + ' kcal', 950, y + 8, 22, 700, '#54665A', 'right');
      y += 66;
    });
    y += 30; T('Comodines favoritos', 60, y, 30, 800, '#14291E'); y += 14;
    const fav = Object.keys(likes).filter((k) => likes[k] === 1 && DISHES[k]).slice(0, 6).map((k) => DISHES[k].name);
    y = wrap(fav.length ? fav.join(' · ') : 'Ninguno marcado todavía.', 60, y + 34, 24, 500, 960, 34, '#54665A');
    y += 24; T('Notas', 60, y, 30, 800, '#14291E');
    y = wrap('Entrena los días marcados con 🏋️. ' + (settings.avoid.length ? 'No come: ' + AVOID.filter((a) => settings.avoid.indexOf(a[0]) >= 0).map((a) => a[1].toLowerCase()).join(', ') + '.' : '') + '', 60, y + 34, 24, 500, 960, 34, '#54665A');
    T('Generado el ' + fmtDate(isoDate(new Date())), 60, 1560, 20, 500, '#9BB0A1');
    let url; try { url = cv.toDataURL('image/png'); } catch (e) { toast('No se pudo crear la imagen.'); return; }
    openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('coach') + '</span><div><small>Informe para el entrenador</small><h2 id="r-title">Listo</h2></div></div>' +
      '<img class="photo-full" src="' + url + '" alt="Informe para el entrenador"><p class="field-note">Mantén pulsada la imagen para guardarla o compartirla por WhatsApp.</p>', btn);
  }
  $('#trainer-btn').addEventListener('click', (e) => openTrainer(e.currentTarget));


  /* ================= Dictado por voz ================= */
  const SR = Native.on ? null : window.SpeechRecognition || window.webkitSpeechRecognition;
  let recog = null, recActive = false;
  if (SR) {
    $('#chef-mic').hidden = false;
    $('#chef-mic').addEventListener('click', () => {
      if (recActive) { if (recog) recog.stop(); return; }
      try {
        recog = new SR(); recog.lang = 'es-ES'; recog.interimResults = true; recog.continuous = false;
        let base = $('#chef-input').value ? $('#chef-input').value + ' ' : '';
        recog.onstart = () => { recActive = true; $('#chef-mic').classList.add('rec'); $('#chef-mic').setAttribute('aria-pressed', 'true'); };
        recog.onresult = (ev) => { let t = ''; for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript; $('#chef-input').value = base + t; };
        recog.onerror = () => toast('No he podido escucharte. Prueba a escribirlo.');
        recog.onend = () => { recActive = false; $('#chef-mic').classList.remove('rec'); $('#chef-mic').setAttribute('aria-pressed', 'false'); };
        recog.start();
      } catch (e) { toast('El dictado por voz no está disponible aquí.'); }
    });
  }


  /* ================= Ticket por foto (chef) ================= */
  function openTicketPhoto() { $('#ticket-photo').click(); }
  $('#ticket-photo-btn').addEventListener('click', openTicketPhoto);
  $('#ticket-photo').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!sampleFn) { toast('El chef IA no está disponible en esta vista.'); return; }
    toast('Leyendo el ticket…');
    shrinkImage(f, async (img) => {
      if (!img) { toast('No pude leer la foto del ticket.'); return; }
      const prompt = 'TAREA: en la foto hay un ticket de compra de supermercado. Léelo y devuelve SOLO un JSON con esta forma: {"items":[{"desc":"texto de la línea tal cual, sin el precio","unit":1.05}]}. "unit" es el precio unitario de 1 unidad o paquete (si el ticket da precio total y cantidad, divide). Ignora líneas que no sean productos (total, cambio, IVA, cabecera). Si no distingues bien una línea, no la incluyas.';
      try {
        const data = await sampleFn.json(prompt, { images: img, cache: false, modelTier: 'default' });
        const items = Array.isArray(data && data.items) ? data.items : [];
        const found = {};
        items.forEach((it) => {
          const desc = String((it && it.desc) || ''), unit = Number(it && it.unit);
          if (!desc || !(unit > 0 && unit < 200)) return;
          for (let i = 0; i < TK.length; i++) if (TK[i][1].test(desc)) { if (!found[TK[i][0]]) found[TK[i][0]] = { unit: Math.round(unit * 100) / 100, desc: desc.trim() }; break; }
        });
        openTicket();
        const ids = Object.keys(found);
        if (!ids.length) { $('#tk-out').innerHTML = '<p class="intro">No he reconocido productos de tu lista en la foto. Prueba con otra foto más nítida, o pega el texto a mano.</p>'; return; }
        $('#tk-out').innerHTML = '<h3>He encontrado ' + ids.length + '</h3><p class="field-note">Desmarca los que no coincidan.</p>' +
          ids.map((id) => '<label class="tk-row"><input type="checkbox" data-tk="' + id + '" checked><span>' + esc(found[id].desc) + '<br><small style="color:var(--muted)">' + esc(PRICE[id] ? PRICE[id].u : id) + '</small></span><b>' + eur(found[id].unit) + '</b></label>').join('') +
          '<div class="tools"><button class="tool primary" id="tk-apply">Aplicar precios</button></div>';
        $('#tk-out').dataset.found = JSON.stringify(found);
      } catch (err) {
        toast(CHEF_ERR[(err && err.code) || 'upstream_error'] || CHEF_ERR.upstream_error);
      }
    }, 1000);
  });
  function refreshTicketPhotoBtn() { const b = $('#ticket-photo-btn'); if (b) b.hidden = !sampleFn; }


  /* ================= Modo "hoy no cocino" ================= */
  function noCookMode() {
    const i = todayIdx, pending = [1, 3].filter((s) => !doneSet.has(i + '-' + s));
    if (!pending.length) { toast('Ya tienes hecha la comida y la cena de hoy.'); return; }
    const used = new Set(); plan.forEach((r) => r.forEach((id) => used.add(id)));
    const all = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => !m.left && m.cat === 'main' && likes[m.id] !== -1 && cabe(m) && (parseInt(m.time, 10) || 99) <= 15);
    let html = '<div class="chef"><span class="big" aria-hidden="true">' + icon('bolt') + '</span><div><small>Hoy no cocino</small><h2 id="r-title">Lo más rápido</h2></div></div><p class="intro">Platos de 15 minutos o menos para hoy.</p>';
    pending.forEach((s) => {
      const list = all.filter((m) => m.id !== plan[i][s]).sort((a, b) => (parseInt(a.time, 10) || 99) - (parseInt(b.time, 10) || 99)).slice(0, 5);
      html += '<h3>' + SLOT_NAME[s].charAt(0).toUpperCase() + SLOT_NAME[s].slice(1) + '</h3>' +
        list.map((m) => '<button class="opt" data-nc="' + i + ',' + s + ',' + m.id + '">' + artTile(m, 'sm') + '<span><b>' + esc(m.name) + '</b><small>' + m.time + '</small></span><span class="k">' + kcOf(m) + ' kcal</span></button>').join('');
    });
    openSheet(html, null);
  }
  $('#sheet-body').addEventListener('click', (e) => { const nc = e.target.closest('[data-nc]'); if (nc) { const q = nc.dataset.nc.split(','); applySwap(+q[0], +q[1], q[2]); } });


  /* ================= Añadir y quitar productos de la compra ================= */
  function openAddProduct(btn) {
    const picked = {};
    const body = '<div class="chef"><span class="big" aria-hidden="true">' + icon('plus') + '</span><div><small>Compra</small><h2 id="r-title">Añadir producto</h2></div></div>' +
      '<p class="intro">Elige de la lista o escribe lo que te falte. Puedes añadir varios a la vez.</p>' +
      '<div class="w-form"><label class="wide">Producto<input id="ap-name" type="text" placeholder="Ej. kétchup" autocomplete="off"></label>' +
      '<label>Precio aprox. (€, opcional)<input id="ap-price" type="text" inputmode="decimal" placeholder="0,00"></label>' +
      '<button class="tool primary" id="ap-go" style="align-self:end">Añadir</button></div>' +
      EXTRA_CATALOG.map((sec) => '<div class="cat-sec"><h3>' + sec.g + '</h3><div class="cat-pick">' + sec.items.map((it) => {
        const k = shopKeyCatalog(it[0]), on = extras_shop.some((x) => x.k === k);
        return '<button type="button" class="catpick" data-cat-k="' + k + '" data-cat-n="' + esc(it[0]) + '" data-cat-p="' + it[1] + '" aria-pressed="' + on + '"><span class="cb"></span><span>' + esc(it[0]) + '</span></button>';
      }).join('') + '</div></div>').join('');
    openSheet(body, btn);
  }
  function addShopItem(name, price) {
    const n = String(name).trim().slice(0, 60); if (!n) return false;
    const k = shopKeyCatalog(n) + '-' + Math.random().toString(36).slice(2, 6);
    extras_shop.push({ k: k, n: n, p: Math.max(0, Math.round((parseFloat(String(price || '0').replace(',', '.')) || 0) * 100) / 100) });
    saveShopExtra(); return true;
  }
  $('#addprod-btn').addEventListener('click', (e) => openAddProduct(e.currentTarget));
  $('#sheet-body').addEventListener('click', (e) => {
    const cp = e.target.closest('.catpick');
    if (cp) {
      const k = cp.dataset.catK, exists = extras_shop.findIndex((x) => x.k === k);
      if (exists >= 0) extras_shop.splice(exists, 1); else extras_shop.push({ k: k, n: cp.dataset.catN, p: +cp.dataset.catP });
      cp.setAttribute('aria-pressed', exists < 0); saveShopExtra(); renderList();
      return;
    }
  });
  function onAddProductGo() {
    if (addShopItem($('#ap-name').value, $('#ap-price').value)) { renderList(); closeSheet(); toast('Añadido a la lista: ' + $('#ap-name').value.trim()); }
    else toast('Escribe un nombre para el producto.');
  }
  function delShopItem(k) { extras_shop = extras_shop.filter((x) => x.k !== k); saveShopExtra(); renderList(); }
  function hideBaseItem(id) { hiddenBase[id] = true; saveHiddenBase(); renderList(); toast('Quitado de la lista. Puedes recuperarlo en Ajustes.'); }

  /* ================= Pestañas ================= */
  const TABS = ['menu', 'compra', 'chef', 'comodin', 'peso'];
  function measure() { document.documentElement.style.setProperty('--bar-h', $('#bar').offsetHeight + 'px'); }
  function setTab(name, keepScroll) {
    document.body.dataset.tab = name; paintAmbient();
    document.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === name ? 'true' : 'false'));
    TABS.forEach((n) => { $('#view-' + n).hidden = n !== name; });
    $('#bar').hidden = name !== 'menu' && name !== 'compra';
    $('#days').hidden = name !== 'menu';
    $('#buy-bar').hidden = name !== 'compra';
    if (name === 'peso') renderWeight();
    if (name === 'chef') renderChef();
    measure();
    if (!keepScroll) window.scrollTo(0, 0);
    store.set('compra-tab', name); moveNav(); replay($('#view-' + name), 'enter');
    if (name === 'menu') replay($('#menu'), 'anim');
  }
  document.querySelector('.tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.tab'); if (b) setTab(b.dataset.tab);
  });
  window.addEventListener('resize', () => { measure(); moveNav(); });

  function refreshAll() { renderMenu(); renderMate(); renderComodin(); renderList(); refreshGear(); renderStreak(); }

  if (needB) { plan = generatePlan(plan); savePlan(); needB = false; }
  refreshAll();
  renderWeight();
  bootDone = true;
  updateSaveStatus();
  initExtra();
  photosInit = initPhotos();
  initSync().then(maybeOnb);
  initChef();
  (function () {
    const today0 = isoDate(new Date());
    const soon = Object.keys(expiry).filter((k) => pantry[k] > 0 && dayNum(expiry[k]) - dayNum(today0) <= 2 && dayNum(expiry[k]) - dayNum(today0) >= -1);
    if (soon.length && store.get('exp-shown') !== today0) {
      store.set('exp-shown', today0);
      setTimeout(() => toast('Caduca pronto en tu despensa: ' + soon.map((k) => PNAMES[k] || k).join(', ') + '.'), 1200);
    }
  })();
  maybeProposeAdjust();
  if (weekRolled) setTimeout(() => toast('Empieza una semana nueva: las comidas hechas se reinician. La anterior está en Peso > Semanas anteriores.'), 900);
  try { if (todayIdx === 6 && new Date().getHours() >= 18 && store.get('sum-shown') !== weekStart()) { store.set('sum-shown', weekStart()); setTimeout(() => openWeekly(null), 700); } } catch (e) {}
  const savedTab = store.get('compra-tab') === 'chef' && !window.claude ? 'menu' : store.get('compra-tab');
  if (!window.claude) { document.querySelector('[data-tab="chef"]').hidden = true; document.body.classList.add('noia'); }
  setTab(TABS.indexOf(savedTab) >= 0 ? savedTab : 'menu', true);
