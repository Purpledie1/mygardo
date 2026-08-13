/* My Gardo — поведение страницы. Без библиотек.
   Всё, что двигается, отключается при prefers-reduced-motion. */
(function () {
  'use strict';

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── появление блоков при прокрутке ───────────────────────────── */
  var rise = document.querySelectorAll('[data-rise]');
  if (calm || !('IntersectionObserver' in window)) {
    rise.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    rise.forEach(function (el) { io.observe(el); });
  }

  /* ── шапка сжимается после первого экрана ─────────────────────── */
  var head = document.getElementById('head');
  var onScroll = function () {
    head.classList.toggle('is-tight', window.scrollY > 80);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── мобильное меню ───────────────────────────────────────────── */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' && nav.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  /* ── слайдер первого экрана ───────────────────────────────────── */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var dotsBox = document.getElementById('dots');
  var cur = 0, timer = null;

  slides.forEach(function (_, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', 'Слайд ' + (i + 1));
    if (i === 0) b.classList.add('is-on');
    b.addEventListener('click', function () { show(i); restart(); });
    dotsBox.appendChild(b);
  });
  var dots = Array.prototype.slice.call(dotsBox.children);

  function show(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.classList.toggle('is-on', n === cur); });
    dots.forEach(function (d, n) {
      d.classList.toggle('is-on', n === cur);
      d.setAttribute('aria-selected', n === cur ? 'true' : 'false');
    });
  }
  function restart() {
    if (calm) return;
    clearInterval(timer);
    timer = setInterval(function () { show(cur + 1); }, 6200);
  }
  restart();

  /* ── карусель отзывов ─────────────────────────────────────────── */
  var track = document.getElementById('revTrack');
  var revs = track ? track.children.length : 0;
  var at = 0;

  function goTo(i) {
    at = (i + revs) % revs;
    track.style.transform = 'translateX(' + (-at * 100) + '%)';
  }
  if (track) {
    document.getElementById('revPrev').addEventListener('click', function () { goTo(at - 1); });
    document.getElementById('revNext').addEventListener('click', function () { goTo(at + 1); });

    // свайп на телефоне
    var x0 = null;
    track.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) goTo(at + (dx < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });
  }

  /* ── вкладки прайса ───────────────────────────────────────────── */
  var tabs = document.querySelectorAll('.price__tab');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        t.classList.remove('is-on');
        t.setAttribute('aria-selected', 'false');
      });
      document.querySelectorAll('.price__list').forEach(function (l) {
        l.classList.remove('is-on');
      });
      tab.classList.add('is-on');
      tab.setAttribute('aria-selected', 'true');
      var pane = document.getElementById(tab.dataset.pane);
      if (pane) pane.classList.add('is-on');
    });
  });

  /* ── счётчики в первом экране ─────────────────────────────────── */
  var nums = document.querySelectorAll('.num');
  function runCount(el) {
    var to = parseFloat(el.dataset.count);
    var dec = parseInt(el.dataset.decimals || '0', 10);
    if (calm) { el.textContent = to.toFixed(dec); return; }
    var t0 = performance.now(), dur = 1400;
    (function step(now) {
      var p = Math.min((now - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCount(e.target); io2.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io2.observe(n); });
  }

  /* ── лёгкий параллакс на снимке интерьера ─────────────────────── */
  var par = document.querySelector('[data-parallax]');
  if (par && !calm) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var r = par.getBoundingClientRect();
        var seen = 1 - (r.top + r.height) / (window.innerHeight + r.height);
        par.style.transform = 'translate3d(0,' + (seen * 34 - 17).toFixed(1) + 'px,0) scale(1.08)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ── бегущая строка: дублируем, чтобы шла без стыка ───────────── */
  var mq = document.getElementById('marquee');
  if (mq) mq.innerHTML += mq.innerHTML;
})();
