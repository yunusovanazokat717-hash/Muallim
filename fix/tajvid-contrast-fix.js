/*
 * Tajvid oynasi: dark rejimda xira/ko'rinmay qolgan yozuvlarni tuzatish.
 * Klass nomini bilish shart emas: "Tajvid tekshiruvi" sarlavhasi bor oynani
 * o'zi topadi va ichidagi matnlarni oq fonda aniq ko'rinadigan qiladi.
 * Ulash: </body> dan oldin  <script src="/fix/tajvid-contrast-fix.js"></script>
 */
(function () {
  var css = [
    '[data-tajvid-fix]{color-scheme:light;color:#1f2a24!important;',
    '--text:#1f2a24;--ink:#1f2a24;--fg:#1f2a24;--muted:#4b5563;--text-muted:#4b5563}',
    '[data-tajvid-fix] *{opacity:1!important;filter:none!important}',
    '[data-tajvid-fix] h1,[data-tajvid-fix] h2,[data-tajvid-fix] h3{color:#14532d!important}',
    '[data-tajvid-fix] [data-fix-text]{color:#1f2a24!important;-webkit-text-fill-color:#1f2a24!important}',
    '[data-tajvid-fix] [data-fix-muted]{color:#3f4a44!important;-webkit-text-fill-color:#3f4a44!important}'
  ].join('');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function lum(rgb) {
    var m = rgb.match(/[\d.]+/g); if (!m) return 0;
    var a = m.slice(0, 3).map(function (v) {
      v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function bgOf(el) {
    while (el && el.nodeType === 1) {
      var c = getComputedStyle(el).backgroundColor;
      var m = c.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0.5)) return c;
      el = el.parentElement;
    }
    return 'rgb(255,255,255)';
  }
  function findSheet() {
    var all = document.querySelectorAll('h1,h2,h3,h4,div,span,p');
    for (var i = 0; i < all.length; i++) {
      var t = all[i];
      if (t.children.length === 0 && /Tajvid tekshiruvi/.test(t.textContent)) {
        var el = t;
        // eng yaqin katta konteynerni (oynani) topamiz
        while (el.parentElement && el.parentElement !== document.body &&
               el.getBoundingClientRect().height < window.innerHeight * 0.4) el = el.parentElement;
        return el;
      }
    }
    return null;
  }
  function fix() {
    var sheet = findSheet(); if (!sheet) return;
    sheet.setAttribute('data-tajvid-fix', '');
    var nodes = sheet.querySelectorAll('*');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!n.textContent.trim()) continue;
      var bgL = lum(bgOf(n)), fgL = lum(getComputedStyle(n).color);
      var ratio = (Math.max(bgL, fgL) + 0.05) / (Math.min(bgL, fgL) + 0.05);
      if (bgL > 0.5 && ratio < 4.5) {
        n.setAttribute(n.tagName === 'P' || n.tagName === 'SMALL' ? 'data-fix-muted' : 'data-fix-text', '');
      }
    }
  }
  new MutationObserver(function () { clearTimeout(fix._t); fix._t = setTimeout(fix, 60); })
    .observe(document.documentElement, { childList: true, subtree: true });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fix) : fix();
})();
