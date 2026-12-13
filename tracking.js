/*!
 * Debarasari Mures - bannerul de cookie-uri + masurarea conversiilor Google Ads
 * Cont Google Ads 444-099-6693 | Google tag AW-18631252842
 *
 * - Google tag se incarca DOAR dupa ce vizitatorul apasa "Accept".
 * - Fara acord (sau cu "Refuz") nu se incarca niciun script Google si nu se seteaza cookie-uri.
 * - Conversii: click pe telefon, click pe WhatsApp, trimitere formular.
 */
(function () {
  'use strict';

  var AW = 'AW-18631252842';
  var SEND_TO = {
    tel:  AW + '/mgvbCKny4MsdEOq2ibRF', // Click telefon
    form: AW + '/-IICCKzy4MsdEOq2ibRF', // Formular trimis
    wa:   AW + '/vIudCK_y4MsdEOq2ibRF'  // Click WhatsApp
  };
  var KEY = 'dm_cookie_consent';
  var DAYS = 180;

  /* ---------- Consent Mode v2: totul refuzat implicit ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  /* ---------- Stocarea alegerii ---------- */
  function readChoice() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || (o.v !== 'granted' && o.v !== 'denied')) return null;
      if (o.exp && Date.now() > o.exp) { localStorage.removeItem(KEY); return null; }
      return o.v;
    } catch (e) { return null; }
  }
  function saveChoice(v) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: v, exp: Date.now() + DAYS * 864e5 }));
    } catch (e) { /* mod privat / storage blocat: alegerea ramane doar pe sesiune */ }
  }

  /* ---------- Incarcarea Google tag (doar cu acord) ---------- */
  var tagLoaded = false;
  var granted = false;

  function loadTag() {
    if (tagLoaded) return;
    tagLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + AW;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', AW);
  }

  function grant() {
    granted = true;
    gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted'
    });
    loadTag();
  }

  function deny() {
    granted = false;
    if (tagLoaded) {
      gtag('consent', 'update', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied'
      });
    }
    // sterge cookie-urile Google Ads setate anterior pe acest domeniu
    var host = location.hostname;
    var parts = host.split('.');
    var domains = ['', host, '.' + host];
    if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].replace(/^\s+/, '');
      if (/^(_gcl_|_gac_|_ga|IDE$|test_cookie$)/.test(name)) {
        domains.forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' +
            (d ? '; domain=' + d : '');
        });
      }
    });
  }

  /* ---------- Conversii ---------- */
  function fire(kind) {
    if (!granted || !SEND_TO[kind]) return;
    gtag('event', 'conversion', { send_to: SEND_TO[kind], transport_type: 'beacon' });
  }

  var WA_RE = /^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i;

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^tel:/i.test(href)) fire('tel');
    else if (WA_RE.test(href)) fire('wa');
  }, true);

  // Formularul deschide WhatsApp cu mesajul completat: se numara ca "Formular trimis".
  // (window.open nu trece prin evenimentul de click pe link, deci nu se numara dublu.)
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f && f.matches && f.matches('form.contact-form')) fire('form');
  }, true);

  /* ---------- Bannerul ---------- */
  var CSS = [
    '#dm-cc{position:fixed;left:12px;right:12px;bottom:12px;z-index:100000;max-width:640px;margin:0 auto;',
    'background:#0A2D3C;color:#EAF0F2;border:1px solid rgba(255,255,255,.16);border-radius:16px;padding:18px 18px 16px;',
    'max-height:80vh;overflow:auto;box-shadow:0 14px 44px rgba(0,0,0,.45);',
    'font:400 14px/1.5 "Barlow",system-ui,-apple-system,"Segoe UI",sans-serif}',
    '#dm-cc[hidden]{display:none}',
    '#dm-cc h2{margin:0 0 8px;font:700 24px/1.05 "Barlow Condensed","Barlow",sans-serif;color:#fff}',
    '#dm-cc p{margin:0 0 14px;color:#C5D2D7;font-size:14px}',
    '#dm-cc details{margin:-6px 0 14px;border:0}',
    '#dm-cc details:last-child{border:0}',
    '#dm-cc summary{display:inline-block;padding:4px 0;cursor:pointer;color:#fff;font:600 14px/1.4 "Barlow",system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px}',
    '#dm-cc summary::after{content:none!important}',
    '#dm-cc details p{margin:8px 0 0;padding:0;max-width:none}',
    '#dm-cc .dm-row{display:flex;gap:10px;flex-wrap:wrap}',
    '#dm-cc button{flex:1 1 140px;cursor:pointer;border-radius:12px;padding:12px 16px;min-height:48px;',
    'font:600 16px "Barlow",system-ui,sans-serif;border:2px solid #fff}',
    '#dm-cc .dm-yes{background:#fff;color:#0A2D3C}',
    '#dm-cc .dm-no{background:transparent;color:#fff}',
    '#dm-cc button:focus-visible{outline:3px solid #E8590C;outline-offset:2px}',
    '@media(min-width:900px){#dm-cc{left:auto;right:20px;bottom:20px;margin:0;max-width:460px}}',
    'footer a{color:inherit;text-decoration:underline}'
  ].join('');

  var box;
  function buildBanner() {
    if (box) return box;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    box = document.createElement('div');
    box.id = 'dm-cc';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');
    box.setAttribute('aria-label', 'Setări cookie-uri');
    box.hidden = true;
    box.innerHTML =
      '<h2>Cookie-uri și măsurarea reclamelor</h2>' +
      '<p>Folosim cookie-uri Google Ads doar cu acordul dumneavoastră, ca să aflăm câte persoane ne sună sau ne scriu după o reclamă. ' +
      'Fără acord, site-ul funcționează la fel.</p>' +
      '<details><summary>Detalii</summary><p>Cookie-urile aparțin Google Ireland Ltd. Ele rețin identificatorul reclamei și informația că ați apăsat pe telefon, ' +
      'WhatsApp sau pe formular, timp de până la 90 de zile. Fără acord nu se încarcă niciun script Google și nu se setează niciun cookie de acest fel. ' +
      'Formularul nu trimite datele către site: doar deschide WhatsApp cu mesajul completat, pe care îl trimiteți dumneavoastră. ' +
      'Alegerea se poate schimba oricând din „Setări cookie-uri”, din josul paginii. Contact: Debarasări Mureș, +40 752 688 057.</p></details>' +
      '<div class="dm-row">' +
      '<button type="button" class="dm-yes" data-v="granted">Accept</button>' +
      '<button type="button" class="dm-no" data-v="denied">Refuz</button>' +
      '</div>';
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-v]') : null;
      if (!b) return;
      var v = b.getAttribute('data-v');
      saveChoice(v);
      if (v === 'granted') grant(); else deny();
      box.hidden = true;
    });
    document.body.appendChild(box);
    return box;
  }

  // apelabil din footer: <a href="#" onclick="CCOpen();return false">Setări cookie-uri</a>
  window.CCOpen = function () {
    buildBanner().hidden = false;
    var first = box.querySelector('button');
    if (first) first.focus();
  };

  function init() {
    var c = readChoice();
    if (c === 'granted') grant();
    else if (c === 'denied') deny();
    else buildBanner().hidden = false;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
