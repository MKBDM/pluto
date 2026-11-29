(function () {
  var root = document.querySelector('.root');
  if (!root) return;

  /* Тема: тёмная / светлая, запоминается в браузере */
  function applyTheme(t) { root.className = 'root ' + (t === 'light' ? 'lt' : 'dk'); }
  try { var saved = localStorage.getItem('pluto-theme'); if (saved === 'light' || saved === 'dark') applyTheme(saved); } catch (e) {}
  var tbtn = document.querySelector('[data-theme-toggle]');
  if (tbtn) tbtn.addEventListener('click', function () {
    var next = root.classList.contains('lt') ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('pluto-theme', next); } catch (e) {}
  });
  window.addEventListener('storage', function (e) {
    if (e.key === 'pluto-theme' && (e.newValue === 'light' || e.newValue === 'dark')) applyTheme(e.newValue);
  });

  /* Шапка: выпадающий список языков закрывается по клику вне списка и по Esc */
  var lsd = document.querySelector('.lsd');
  if (lsd) {
    document.addEventListener('click', function (e) { if (lsd.open && !lsd.contains(e.target)) lsd.removeAttribute('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lsd.open) { lsd.removeAttribute('open'); var sm = lsd.querySelector('summary'); if (sm) sm.focus(); } });
  }

  /* Страница «Исследования»: вопросы и ответы */
  var qbtns = document.querySelectorAll('[data-q]');
  if (qbtns.length) {
    var qt = document.querySelector('[data-q-title]');
    var qx = document.querySelector('[data-q-text]');
    qbtns.forEach(function (b) {
      b.addEventListener('click', function () {
        qbtns.forEach(function (o) { o.classList.remove('active'); o.setAttribute('aria-selected', 'false'); });
        b.classList.add('active'); b.setAttribute('aria-selected', 'true');
        if (qt) qt.textContent = b.getAttribute('data-title');
        var a = document.querySelector('[data-a="' + b.getAttribute('data-q') + '"]');
        if (qx && a) qx.textContent = a.textContent;
      });
    });
  }

  /* Страница «Кейсы»: фильтр */
  var chips = document.querySelectorAll('[data-filter]');
  if (chips.length) {
    var groups = document.querySelectorAll('.cgrp');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-filter');
        chips.forEach(function (o) { var on = o === c; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        groups.forEach(function (g) { g.hidden = !(f === 'all' || g.getAttribute('data-f') === f); });
      });
    });
  }

  /* Главная: счётчики в блоке «Цифры» */
  setTimeout(function () {
    var els = document.querySelectorAll('[data-n]');
    if (!els.length || !('IntersectionObserver' in window)) return;
    var reduce = false; /* счётчики и строка работают и при «Уменьшить движение» на телефоне */
    function run(el) {
      var n = parseFloat(el.getAttribute('data-n')), suf = el.getAttribute('data-s') || '';
      if (reduce || isNaN(n)) { el.textContent = n + suf; return; }
      var t0 = performance.now(), D = 1600;
      function tick(t) {
        var p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(n * e) + suf;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    els.forEach(function (el) { el.textContent = '0' + (el.getAttribute('data-s') || ''); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { run(x.target); io.unobserve(x.target); } });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () { els.forEach(function (el) { if (el.textContent.trim().charAt(0) === '0') run(el); }); }, 7000);
  }, 150);

  /* Главная: услуги — раскрытие по касанию (надёжно на телефоне) */
  var panels = document.querySelectorAll('.acc .pn');
  panels.forEach(function (lab) {
    lab.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a.more')) return;
      var id = lab.getAttribute('for'), inp = id && document.getElementById(id);
      if (!inp) return;
      e.preventDefault();
      inp.checked = true;
      if (window.matchMedia && window.matchMedia('(max-width:980px)').matches) {
        setTimeout(function () { try { lab.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (x) {} }, 60);
      }
    });
  });

  /* Бегущая строка: если CSS-анимация не идёт, двигаем её скриптом */
  var tr = document.querySelector('.tk .tr');
  if (tr) setTimeout(function () {
    var m1 = getComputedStyle(tr).transform;
    setTimeout(function () {
      if (getComputedStyle(tr).transform !== m1) return;
      tr.style.animation = 'none';
      var half = tr.scrollWidth / 2, x = 0, last = performance.now();
      (function step(t) { x = (x + (t - last) * half / 60000) % half; last = t; tr.style.transform = 'translateX(' + (-x) + 'px)'; requestAnimationFrame(step); })(last);
    }, 500);
  }, 1500);
})();
