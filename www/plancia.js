/* Plancia — © 2026 Massimiliano Previtali. Tutti i diritti riservati.
   Pulsante piccolo + foglio «Le mie app»: collegamenti alle altre app (APK installato, altrimenti versione web).
   Stesso file in TurnUp, Menù Mensa, MedTranslator e OAcucina: cambia solo SELF e POS (primi due righe).
   Per cambiare un nome pacchetto, il link dell'APK o l'indirizzo web: solo l'elenco APPS qui sotto, in tutte e quattro le app.
   Tasto «App»: apre l'app se è installata, altrimenti scarica l'APK (apk). Tasto «Web»: apre la pagina web (web). */
(function () {
  'use strict';
  var VISIBILE = false;                                    // pulsante nascosto (idea tenuta per dopo): metti true per riaccenderlo
  var SELF = 'medtranslator';                                   // turnup | mensa | medtranslator | cucina
  var POS = { right: '10px', top: 'calc(10px + env(safe-area-inset-top, 0px))' };                                       // posizione del pulsante (px dal bordo)
  var APPS = [   // l'ordine qui è l'ordine nel foglio: TurnUp per prima (principale)
    { id: 'turnup',        nome: 'TurnUp',        sub: 'Turni di lavoro',              pkg: 'it.turnup.app',               apk: 'https://github.com/Massimiliano1965/TurnUp/releases/latest',    web: 'https://turnup.trovareparti.workers.dev/' },
    { id: 'cucina',        nome: 'OAcucina',      sub: 'Segnalazioni cucina e vassoi', pkg: '',                            apk: '', web: 'https://massimiliano1965.github.io/OAcucina/' },
    { id: 'mensa',         nome: 'Menù Mensa',    sub: 'Menu del pranzo',              pkg: 'it.menumensa.app',            apk: 'https://github.com/Massimiliano1965/menu-mensa/releases/latest', web: '' },
    { id: 'medtranslator', nome: 'MedTranslator', sub: 'Frasi per i pazienti',         pkg: 'it.previtali.medtranslator',  apk: 'https://github.com/Massimiliano1965/MedTranslator/releases/download/apk-di-prova/MedTranslator.apk', web: 'https://massimiliano1965.github.io/MedTranslator/' }
  ];

  var html = document.documentElement;
  if (window.__planciaOk) return; window.__planciaOk = true;
  // TurnUp «Mini» (link dei turni mandato a un'altra persona): niente collegamenti
  function nascosta() { return !!(window.TURNUP_MINI || html.classList.contains('mini')); }

  var isApp = !!window.cordova;
  var isAndroid = /Android/i.test(navigator.userAgent || '');
  var aperta = false, toastTimer = null;

  var IC_GRIGLIA = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/></svg>';
  var IC_APP = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.5h3"/></svg>';
  var IC_WEB = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3Z"/></svg>';

  var css =
    '#plancia-btn{position:fixed;z-index:2147483000;width:36px;height:36px;border-radius:50%;padding:0;margin:0;' +
      'display:flex;align-items:center;justify-content:center;background:#6b5ecd;color:#fff;' +
      'border:2px solid #fff;box-shadow:0 1px 8px rgba(0,0,0,.45);-webkit-tap-highlight-color:transparent;transition:none;cursor:pointer;opacity:1}' +
    '#plancia-btn:active{background:#8f83ff}' +
    '#plancia-vela{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.6);display:none}' +
    '#plancia-foglio{position:fixed;left:0;right:0;bottom:0;z-index:2147483002;display:none;background:#15131f;color:#fff;' +
      'border-radius:24px 24px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));border-top:3px solid #6b5ecd;' +
      'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-height:88vh;overflow-y:auto;-webkit-user-select:none;user-select:none}' +
    '#plancia-foglio .pl-testa{display:flex;align-items:center;justify-content:space-between;height:48px;margin-bottom:6px}' +
    '#plancia-foglio .pl-tit{font-size:22px;font-weight:800;line-height:1}' +
    '#plancia-foglio .pl-x{width:48px;height:48px;border-radius:14px;border:2px solid #3a3656;background:#1f1d2e;color:#fff;font-size:26px;line-height:1;display:flex;align-items:center;justify-content:center;padding:0;transition:none}' +
    '#plancia-foglio .pl-x:active{background:#6b5ecd}' +
    '#plancia-foglio .pl-riga{border:2px solid #3a3656;border-radius:18px;background:#1b1929;padding:12px;margin-top:10px}' +
    '#plancia-foglio .pl-prima{border-color:#8f83ff;background:#211d3d}' +
    '#plancia-foglio .pl-nome{font-size:20px;font-weight:800;line-height:24px;height:24px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#plancia-foglio .pl-sub{font-size:15px;color:#b9b6cc;line-height:20px;height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:10px}' +
    '#plancia-foglio .pl-bt{display:flex;gap:10px}' +
    '#plancia-foglio .pl-b{flex:1 1 0;min-width:0;height:56px;border-radius:14px;border:2px solid #6b5ecd;background:#6b5ecd;color:#fff;' +
      'font:inherit;font-size:18px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 6px;transition:none;-webkit-tap-highlight-color:transparent}' +
    '#plancia-foglio .pl-b.web{background:transparent;color:#fff;border-color:#8f83ff}' +
    '#plancia-foglio .pl-b:active{background:#8f83ff;border-color:#8f83ff;color:#0b0b10}' +
    '#plancia-foglio .pl-b.spento{opacity:.38}' +
    '#plancia-toast{position:fixed;left:16px;right:16px;bottom:calc(24px + env(safe-area-inset-bottom,0px));z-index:2147483003;display:none;' +
      'min-height:56px;align-items:center;justify-content:center;text-align:center;padding:12px 16px;border-radius:16px;background:#2a0f14;border:3px solid #ff4d5e;' +
      'color:#fff;font:700 18px system-ui,sans-serif}';

  var els = {};
  function el(tag, id, cls) { var e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; return e; }

  function avviso(msg) {
    els.toast.textContent = msg; els.toast.style.display = 'flex';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { els.toast.style.display = 'none'; }, 3200);
  }
  function vibra() { try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) {} }

  /* ---------- aprire il web ---------- */
  function apriWeb(url) {
    if (!url) return avviso('Versione web non disponibile');
    try {
      if (isApp && window.open) { window.open(url, '_system'); return; }
    } catch (e) {}
    try { window.open(url, '_blank', 'noopener'); } catch (e) { location.href = url; }
  }

  /* ---------- aprire l'app installata ---------- */
  function intentUrl(a) {
    // Solo da browser Android (OAcucina e web di TurnUp): apre l'app se c'è, altrimenti il web
    return 'intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=' + a.pkg +
      ';' + ((a.apk || a.web) ? 'S.browser_fallback_url=' + encodeURIComponent(a.apk || a.web) + ';' : '') + 'end';
  }
  function apriApp(a) {
    if (!a.pkg) return avviso('Questa app non ha l’APK');
    var L = window.plugins && window.plugins.launcher;
    if (isApp && L) {
      L.canLaunch({ packageName: a.pkg },
        function () { L.launch({ packageName: a.pkg }, function () {}, function () {}); },   // il plugin dà «errore» anche al rientro: si ignora
        function () {                                                                      // non installata → scarica l'APK (altrimenti web)
          if (a.apk) { avviso('Scarico ' + a.nome); apriWeb(a.apk); }
          else if (a.web) apriWeb(a.web);
          else avviso(a.nome + ' non è installata');
        });
      return;
    }
    if (!isApp && isAndroid) { location.href = intentUrl(a); return; }   // da browser Android: apre l'app o, se manca, scarica l'APK
    avviso('L\u2019app si apre solo su Android');
  }

  /* ---------- foglio ---------- */
  function costruisci() {
    // Shadow DOM: gli stili dell'app (skin, temi, regole globali) non toccano la plancia
    var host = el('div', 'plancia-host'); host.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000';
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var st = el('style'); st.textContent = css; root.appendChild(st);

    var b = el('button', 'plancia-btn'); b.type = 'button'; b.setAttribute('aria-label', 'Le mie app'); b.title = 'Le mie app';
    b.innerHTML = IC_GRIGLIA;
    for (var k in POS) b.style[k] = POS[k];
    b.addEventListener('click', function (e) { e.stopPropagation(); apri(); });

    var v = el('div', 'plancia-vela'); v.addEventListener('click', chiudi);
    var f = el('div', 'plancia-foglio'); f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Le mie app');
    var testa = el('div', null, 'pl-testa');
    var t = el('div', null, 'pl-tit'); t.textContent = 'Le mie app';
    var x = el('button', null, 'pl-x'); x.type = 'button'; x.setAttribute('aria-label', 'Chiudi'); x.textContent = '×'; x.addEventListener('click', chiudi);
    testa.appendChild(t); testa.appendChild(x); f.appendChild(testa);

    APPS.forEach(function (a) {
      if (a.id === SELF) return;
      var r = el('div', null, 'pl-riga' + (a.id === 'turnup' ? ' pl-prima' : ''));
      var n = el('div', null, 'pl-nome'); n.textContent = a.nome;
      var s = el('div', null, 'pl-sub'); s.textContent = a.sub;
      var bt = el('div', null, 'pl-bt');
      var ba = el('button', null, 'pl-b' + (a.pkg ? '' : ' spento')); ba.type = 'button'; ba.innerHTML = IC_APP + '<span>App</span>';
      ba.addEventListener('click', function () { vibra(); if (!a.pkg) return avviso(a.nome + ' non ha l’APK'); chiudi(); apriApp(a); });
      var bw = el('button', null, 'pl-b web' + (a.web ? '' : ' spento')); bw.type = 'button'; bw.innerHTML = IC_WEB + '<span>Web</span>';
      bw.addEventListener('click', function () { vibra(); if (!a.web) return avviso(a.nome + ' non ha la versione web'); chiudi(); apriWeb(a.web); });
      bt.appendChild(ba); bt.appendChild(bw);
      r.appendChild(n); r.appendChild(s); r.appendChild(bt); f.appendChild(r);
    });

    var to = el('div', 'plancia-toast'); to.setAttribute('role', 'alert');
    root.appendChild(b); root.appendChild(v); root.appendChild(f); root.appendChild(to); document.body.appendChild(host);
    els = { btn: b, vela: v, foglio: f, toast: to };
  }

  // tasto indietro Android: chiude il foglio (prima di ogni altro gestore dell'app)
  function indietro(e) { if (!aperta) return; e.stopImmediatePropagation(); e.preventDefault(); chiudi(); }

  function apri() {
    if (aperta) return; vibra(); aperta = true;
    els.vela.style.display = 'block'; els.foglio.style.display = 'block'; els.foglio.scrollTop = 0;
    document.addEventListener('backbutton', indietro, true);
  }
  function chiudi() {
    if (!aperta) return; aperta = false;
    els.vela.style.display = 'none'; els.foglio.style.display = 'none';
    document.removeEventListener('backbutton', indietro, true);
  }

  function mostraONo() { if (els.btn) els.btn.style.display = (!VISIBILE || nascosta()) ? 'none' : 'flex'; }

  function parti() {
    if (!document.body) return setTimeout(parti, 50);
    costruisci(); mostraONo();
    // la modalità Mini si decide a volte dopo: si ricontrolla
    setTimeout(mostraONo, 1500); setTimeout(mostraONo, 4000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', parti); else parti();
})();
