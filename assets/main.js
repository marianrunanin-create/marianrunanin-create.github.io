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

  /* ---------- Publikácie: téma a vyhľadávanie ---------- */

  var pubs = document.querySelector('[data-pubs]');
  if (pubs) {
    var search = document.querySelector('[data-pub-search]');
    var active = 'all';

    // Vyhľadávanie ignoruje diakritiku a veľké písmená („sudov“ nájde „súdov“)
    var norm = function (s) { return s.toLowerCase().replace(/\u00a0/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };

    var apply = function () {
      var q = norm(search.value.trim());
      var shown = 0;
      Array.prototype.forEach.call(pubs.querySelectorAll('.year'), function (year) {
        var n = 0;
        Array.prototype.forEach.call(year.querySelectorAll('.pub'), function (pub) {
          var ok = (active === 'all' || pub.getAttribute('data-topic').split(' ').indexOf(active) !== -1) &&
                   (!q || norm(pub.textContent).indexOf(q) !== -1);
          pub.hidden = !ok;
          if (ok) n++;
        });
        year.hidden = n === 0;
        shown += n;
      });
      document.querySelector('[data-pub-count]').textContent = shown;
      document.querySelector('[data-pub-empty]').hidden = shown !== 0;
    };

    each('[data-filter]', function (b) {
      b.addEventListener('click', function () {
        active = b.getAttribute('data-filter');
        each('[data-filter]', function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply();
      });
    });
    search.addEventListener('input', apply);
    apply();
  }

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
