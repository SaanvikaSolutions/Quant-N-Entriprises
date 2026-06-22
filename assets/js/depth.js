/* ============================================================
   QUAD N ENTERPRISES — depth interactions
   3D pointer-tilt on cards + scroll parallax on hero shapes.
   Defensive: only acts on elements that exist on the page,
   and disables itself for touch / reduced-motion users.
   ============================================================ */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  /* ---- 3D pointer tilt ---- */
  if (!reduce && !coarse) {
    var TILT = '.wcard,.csvc-card,.tcard,.apart-item,.scard,.pcard,.icard,.fcard,.vm-card,.ccard,.gal-grid > *';
    var MAX = 7; // degrees

    document.querySelectorAll(TILT).forEach(function (card) {
      var raf = null;

      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;   // 0..1
        var py = (e.clientY - r.top) / r.height;   // 0..1
        var ry = (px - 0.5) * (MAX * 2);           // rotateY
        var rx = (0.5 - py) * (MAX * 2);           // rotateX
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          card.classList.add('tilting');
          card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
          card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
          card.style.setProperty('--lift', '-14px');
        });
      });

      card.addEventListener('pointerleave', function () {
        if (raf) cancelAnimationFrame(raf);
        card.classList.remove('tilting');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--lift', '0px');
      });
    });
  }

  /* ---- Scroll progress bar ---- */
  var bar = document.createElement('div');
  bar.id = 'scrollbar';
  document.body.appendChild(bar);

  /* ---- Back-to-top button ---- */
  var top = document.createElement('button');
  top.id = 'toTop';
  top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  top.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
  document.body.appendChild(top);

  function onScrollUI() {
    var h = document.documentElement;
    var max = (h.scrollHeight - h.clientHeight) || 1;
    var pct = Math.min(100, (h.scrollTop || window.pageYOffset) / max * 100);
    bar.style.width = pct + '%';
    if ((h.scrollTop || window.pageYOffset) > 500) top.classList.add('show');
    else top.classList.remove('show');
  }
  window.addEventListener('scroll', onScrollUI, { passive: true });
  onScrollUI();

  /* ---- Animated count-up for stat numbers ---- */
  var STATS = document.querySelectorAll('.hs-num, .apart-stat-num, .gs-num, [data-count]');
  if (STATS.length) {
    var countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        countObs.unobserve(en.target);
        animateCount(en.target);
      });
    }, { threshold: 0.4 });
    STATS.forEach(function (el) { countObs.observe(el); });
  }

  function animateCount(el) {
    var raw = el.textContent.trim();
    if (raw.indexOf('/') > -1) return;             // e.g. "24/7" — leave as-is
    var m = raw.match(/^([^\d]*)([\d.,]+)(.*)$/); // prefix, number, suffix
    if (!m) return;
    var prefix = m[1], suffix = m[3];
    var hasDecimal = m[2].indexOf('.') > -1;
    var target = parseFloat(m[2].replace(/,/g, ''));
    if (isNaN(target)) return;
    if (reduce) { return; } // keep final value, no animation
    var dur = 1400, start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);          // easeOutCubic
      var val = target * eased;
      var out = hasDecimal ? val.toFixed(1)
                           : Math.round(val).toLocaleString('en-US');
      el.textContent = prefix + out + suffix;
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = prefix + (hasDecimal ? target.toFixed(1) : target.toLocaleString('en-US')) + suffix;
    }
    el.textContent = prefix + (hasDecimal ? '0.0' : '0') + suffix;
    requestAnimationFrame(frame);
  }

  /* ---- Scroll parallax on hero decorative shapes ---- */
  if (!reduce) {
    var shapes = [];
    var s1 = document.querySelector('.h-shape1');
    var s2 = document.querySelector('.h-shape2');
    var wrap = document.querySelector('.logo-wrap');
    if (s1) shapes.push({ el: s1, k: 0.25 });
    if (s2) shapes.push({ el: s2, k: -0.18 });
    if (wrap) shapes.push({ el: wrap, k: 0.08 });

    if (shapes.length) {
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          var y = window.pageYOffset || 0;
          shapes.forEach(function (s) {
            s.el.style.transform = 'translate3d(0,' + (y * s.k).toFixed(1) + 'px,0)';
          });
          ticking = false;
        });
      }, { passive: true });
    }
  }
})();
