/* Osobný web – správanie stránky (bez externých knižníc) */
(function () {
  var root = document.documentElement;

  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  /* ---------- Jazyk (SK / EN) ---------- */

  function setLang(lang, save) {
    root.setAttribute('data-lang', lang);
    root.lang = lang;
    document.title = root.getAttribute('data-title-' + lang) || document.title;
    each('[data-set-lang]', function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === lang));
    });
    each('[data-label-' + lang + ']', function (el) {
      el.setAttribute('aria-label', el.getAttribute('data-label-' + lang));
    });
    if (save) {
      try { localStorage.setItem('lang', lang); } catch (e) { /* súkromné okno */ }
    }
  }

  // Stránka pozná len jazyky, pre ktoré má tlačidlo (podpor.html má aj uk a rue)
  var start = root.getAttribute('data-lang');
  setLang(document.querySelector('[data-set-lang="' + start + '"]') ? start : 'sk', false);
  each('[data-set-lang]', function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set-lang'), true); });
  });

  /* ---------- Rok a dátum poslednej úpravy v pätičke ---------- */

  each('[data-year]', function (el) { el.textContent = new Date().getFullYear(); });

  var modified = new Date(document.lastModified);
  if (!isNaN(modified)) {
    each('[data-modified]', function (el) {
      el.querySelector('time').textContent = modified.getDate() + '. ' + (modified.getMonth() + 1) + '. ' + modified.getFullYear();
      el.hidden = false;
    });
  }

  /* ---------- Oznamy s dátumom platnosti (data-expires="RRRR-MM-DD") ---------- */

  var now = new Date();
  var today = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  each('[data-expires]', function (el) {
    if (today > el.getAttribute('data-expires')) el.hidden = true;
  });

  /* ---------- Kopírovanie citácie ---------- */

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  each('[data-copy-cite]', function (b) {
    var original = b.innerHTML;
    b.addEventListener('click', function () {
      copy(b.closest('.pub').getAttribute('data-cite')).then(function () {
        b.innerHTML = '<span lang="sk">skopírované</span><span lang="en">copied</span>';
        setTimeout(function () { b.innerHTML = original; }, 1800);
      });
    });
  });
})();
