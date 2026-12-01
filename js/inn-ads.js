/*! InstantNode ads - Adsterra Native + Banner.
 * Loaded ONLY by inn-consent.js, after the visitor opted into "Advertising".
 * Marketing pages: one banner mid-page + one native block above the footer, for
 * logged-out visitors only (Adsterra's script runs in our origin and could use a
 * session). The panel's free Minecraft area calls innAds.fill(el, kind) itself.
 * A unit left null is simply not placed: no consent or no code = no empty box. */
(function () {
  'use strict';
  if (window.innAds) return;

  // Adsterra Publisher dashboard > instantnode.eu > Get code.
  // Units: website 6244961, Native 32603544, Banner 320x50 32603545, Banner 728x90 32603546.
  var UNITS = {
    banner728: { key: "6313550ceff2386c6476ebe8ca8342d1", src: "https://bauval.org/22/6313550ceff2386c6476ebe8ca8342d1" },
    banner320: { key: "3dfda1129da7455ab87f550c19ae1c67", src: "https://bauval.org/22/3dfda1129da7455ab87f550c19ae1c67" },
    native: { id: "container-3242c6a1f95bd506dc12e2c1280d7eb7", src: "https://bauval.org/21/3242c6a1f95bd506dc12e2c1280d7eb7" }
  };

  // ponytail: OFF until Adsterra blocks dating/casino/scareware for us (2026-12-01 test showed all three;
  // the self-serve dashboard only has an "Adult ads" switch). true = no unit is ever placed.
  var OFF = true;

  // Never on legal texts, contact/cancellation/abuse, error pages, the panel or login.
  var NO_ADS = /^\/(de|terms|privacy|imprint|withdrawal|payment|partner-terms|standards|sources|dpa|fair-use|abuse|cancel-contract|contact|unsubscribed|offline|404|free|dashboard|admin|auth|login|legal)(\.html)?(\/|$)/;

  function lang() {
    var l = '';
    try { l = JSON.parse(localStorage.getItem('inn_ui_prefs') || '{}').locale || ''; } catch (e) {}
    return (l || document.documentElement.lang || 'en').slice(0, 2);
  }
  var LABEL = { de: 'Anzeige', fr: 'Publicité', es: 'Publicidad' }[lang()] || 'Advertisement';

  function css() {
    if (document.getElementById('inn-ad-css')) return;
    var st = document.createElement('style'); st.id = 'inn-ad-css';
    st.textContent = '.inn-ad{display:block;margin:28px auto;text-align:center;max-width:100%;overflow:hidden}' +
      '.inn-ad__l{display:block;font-size:11px;line-height:1;letter-spacing:.04em;color:#8f8e89;margin:0 0 6px}' +
      '.inn-ad__b{display:flex;justify-content:center;min-height:50px}';
    document.head.appendChild(st);
  }

  function script(box, src, attrs) {
    var s = document.createElement('script');
    s.src = src;
    for (var k in attrs) s.setAttribute(k, attrs[k]);
    box.appendChild(s);
  }

  // Fills `el` with label + unit. Returns false (and leaves el empty) when the unit has no code.
  function fill(el, kind) {
    var u;
    if (kind === 'banner') u = (el.offsetWidth || window.innerWidth) >= 760 && UNITS.banner728 || UNITS.banner320;
    else u = UNITS.native;
    if (OFF || !u || el.childElementCount) return false;
    css();
    el.classList.add('inn-ad');
    el.setAttribute('aria-label', LABEL);
    el.innerHTML = '<span class="inn-ad__l">' + LABEL + '</span><div class="inn-ad__b"></div>';
    var box = el.lastChild;
    if (kind === 'banner') {
      // ponytail: Adsterra's banner reads the global atOptions, so only one banner per page
      var w = u === UNITS.banner728 ? 728 : 320, h = u === UNITS.banner728 ? 90 : 50;
      window.atOptions = { key: u.key, format: 'iframe', height: h, width: w, params: {} };
      script(box, u.src, {});
    } else {
      var c = document.createElement('div'); c.id = u.id; box.appendChild(c);
      script(box, u.src, { async: 'async', 'data-cfasync': 'false' });
    }
    return true;
  }

  function slot(kind, parent, before) {
    var el = document.createElement('aside');
    parent.insertBefore(el, before);
    if (!fill(el, kind)) parent.removeChild(el);
  }

  function page() {
    var main = document.querySelector('main');
    var foot = main && main.querySelector('footer');
    if (!foot) return;
    var secs = [].filter.call(main.children, function (n) {
      return n.tagName === 'SECTION' && !/\b(hero|prose-hero|cta-final)\b/.test(n.className);
    });
    var h2 = main.querySelectorAll('.prose > h2');
    if (secs.length >= 2) { var m = secs[Math.ceil(secs.length / 2) - 1]; slot('banner', m.parentNode, m.nextSibling); }
    else if (h2.length >= 3) { var h = h2[Math.floor(h2.length / 2)]; slot('banner', h.parentNode, h); }
    slot('native', foot.parentNode, foot);
  }

  window.innAds = { fill: fill };
  try { document.dispatchEvent(new CustomEvent('inn:ads')); } catch (e) {}

  if (NO_ADS.test(location.pathname)) return;
  // Logged in (200) = no ads. Error or no answer = no ads either.
  fetch('/api/v1/profile/me', { credentials: 'same-origin' }).then(function (r) {
    if (r.status !== 401 && r.status !== 403) return;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', page); else page();
  }, function () {});
})();
