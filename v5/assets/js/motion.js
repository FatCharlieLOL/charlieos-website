/* ============================================================
   SMT v5 · motion.js
   The only five motion patterns on the site. Change values here,
   every page inherits. No other animation code should exist.
   ============================================================ */
(function () {
  'use strict';

  var MOTION = {
    speed: 1,            // 0.7 / 1 / 1.3 — the only "feel" knob
    revealThreshold: 0.18,
    countDuration: 900,  // M3
    countEase: 'outCubic',
    zoomMinWidth: 1024,  // M2 desktop only
    dragEnabled: true,   // M4
    stickyProgress: true // M5
  };

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var observed = [];

  /* ---------- helpers ---------- */
  function setSpeed(v) {
    MOTION.speed = v;
    document.documentElement.style.setProperty('--m-speed', String(v));
  }

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count') || '0');
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var prefix = el.getAttribute('data-prefix') || '';
    var start = null;
    var dur = MOTION.countDuration * MOTION.speed;

    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var v = target * easeOutCubic(p);
      el.textContent = prefix + v.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- M1 / M2 ---------- */
  function initObservers() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.m-reveal,.m-zoom').forEach(function (el) { el.classList.add('in'); });
      document.querySelectorAll('[data-count]').forEach(function (el) {
        el.textContent = (el.getAttribute('data-prefix') || '') +
          Number(el.getAttribute('data-count')).toLocaleString() +
          (el.getAttribute('data-suffix') || '');
      });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('in');
        var counts = el.hasAttribute('data-count')
          ? [el]
          : Array.prototype.slice.call(el.querySelectorAll('[data-count]'));
        counts.forEach(function (c) {
          if (!c.__counted) { c.__counted = true; animateCount(c); }
        });
        io.unobserve(el);
      });
    }, { threshold: MOTION.revealThreshold, rootMargin: '0px 0px -6% 0px' });

    document.querySelectorAll('.m-reveal,.m-zoom,[data-count]').forEach(function (el) {
      observed.push(el);
      io.observe(el);
    });
    MOTION._io = io;
  }

  /* ---------- M4 drag-to-scroll ---------- */
  function initDrag() {
    if (!MOTION.dragEnabled) return;
    document.querySelectorAll('.hscroll').forEach(function (el) {
      var down = false, startX = 0, startLeft = 0;
      el.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        down = true; startX = e.clientX; startLeft = el.scrollLeft;
        el.classList.add('dragging');
      });
      el.addEventListener('pointermove', function (e) {
        if (!down) return;
        el.scrollLeft = startLeft - (e.clientX - startX);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
        el.addEventListener(ev, function () { down = false; el.classList.remove('dragging'); });
      });
    });
  }

  /* ---------- M5 sticky progress ---------- */
  function initSticky() {
    if (!MOTION.stickyProgress) return;
    var blocks = Array.prototype.slice.call(document.querySelectorAll('[data-sticky]'));
    if (!blocks.length) return;

    function update() {
      var vh = window.innerHeight;
      blocks.forEach(function (block) {
        var r = block.getBoundingClientRect();
        var total = r.height - vh;
        var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
        var bar = block.querySelector('.sticky-progress i');
        if (bar) bar.style.setProperty('--p', p.toFixed(3));
      });
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- boot ---------- */
  function boot() {
    if (reduce) {
      document.documentElement.classList.add('no-motion');
      document.querySelectorAll('.m-reveal,.m-zoom').forEach(function (el) { el.classList.add('in'); });
      return;
    }
    if (window.innerWidth < MOTION.zoomMinWidth) {
      document.querySelectorAll('.m-zoom').forEach(function (el) { el.classList.add('in'); });
    }
    initObservers();
    initDrag();
    initSticky();
  }

  /* ---------- replay (motion sample page) ---------- */
  function replay() {
    document.querySelectorAll('.m-reveal,.m-zoom').forEach(function (el) {
      el.classList.remove('in');
      el.__counted = false;
      var c = el.querySelector('[data-count]');
      if (c) c.__counted = false;
    });
    document.querySelectorAll('[data-count]').forEach(function (el) { el.__counted = false; });
    setTimeout(function () {
      document.querySelectorAll('.m-reveal,.m-zoom,[data-count]').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          el.classList.add('in');
          var counts = el.hasAttribute('data-count')
            ? [el]
            : Array.prototype.slice.call(el.querySelectorAll('[data-count]'));
          counts.forEach(function (c) {
            if (!c.__counted) { c.__counted = true; animateCount(c); }
          });
        }
      });
    }, 60);
  }

  window.SMTMotion = { config: MOTION, setSpeed: setSpeed, replay: replay };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
