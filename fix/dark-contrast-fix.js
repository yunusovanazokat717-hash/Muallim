/*
 * Dark rejimda oq/krem fon ustida ko'rinmay qolgan matnlarni tuzatish.
 * Klass nomlariga bog'lanmaydi: <html data-theme="dark"> bo'lganda fon och,
 * matn kontrasti 4.5 dan past elementlarga quyuq rang beradi.
 * Vaqtinchalik yechim: asosiy tuzatish manba koddagi ranglarda qilinishi kerak.
 * Ulash: </body> dan oldin <script src="/fix/dark-contrast-fix.js" defer></script>
 */
(function () {
  var ATTR = 'data-contrast-fix';
  var root = document.documentElement;
  var st = document.createElement('style');
  st.textContent = '[' + ATTR + ']{color:#1f2a24!important;-webkit-text-fill-color:#1f2a24!important}';
  document.head.appendChild(st);

  function parse(c) {
    var m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(/[\s,\/]+/).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function lum(c) {
    var v = [c.r, c.g, c.b].map(function (x) {
      x /= 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  // Eng yaqin shaffof bo'lmagan fon (gradient bo'lsa, birinchi rangi olinadi)
  function background(el) {
    for (; el; el = el.parentElement) {
      var s = getComputedStyle(el);
      var g = parse(s.backgroundImage);
      if (g && g.a > 0.5) return g;
      var c = parse(s.backgroundColor);
      if (c && c.a > 0.5) return c;
    }
    return null;
  }
  function hasText(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && n.nodeValue.trim()) return true;
    }
    return false;
  }
  function scan() {
    var marked = document.querySelectorAll('[' + ATTR + ']');
    for (var i = 0; i < marked.length; i++) marked[i].removeAttribute(ATTR);
    if (root.getAttribute('data-theme') !== 'dark') return;

    var all = document.body.getElementsByTagName('*');
    var bad = [];
    for (var j = 0; j < all.length; j++) {
      var el = all[j];
      if (!hasText(el)) continue;
      var bg = background(el), fg = parse(getComputedStyle(el).color);
      if (!bg || !fg) continue;
      var b = lum(bg), f = lum(fg);
      if (b > 0.5 && (Math.max(b, f) + 0.05) / (Math.min(b, f) + 0.05) < 4.5) bad.push(el);
    }
    for (var k = 0; k < bad.length; k++) bad[k].setAttribute(ATTR, '');
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; scan(); });
  }
  // ATTR filtrda yo'q, shuning uchun o'z o'zgarishlarimiz siklga tushirmaydi
  new MutationObserver(schedule).observe(root, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ['class', 'style', 'data-theme']
  });
  document.addEventListener('transitionend', schedule, true);
  schedule();
})();
