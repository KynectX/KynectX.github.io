(function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Arriving from another page with a link like /#book: jump straight to the
     section once the page has loaded, instead of a long smooth scroll that
     can stop partway down the page */
  if (location.hash.length > 1) {
    var hashTarget = document.getElementById(location.hash.slice(1));
    if (hashTarget) {
      window.addEventListener('load', function () {
        var root = document.documentElement;
        root.style.scrollBehavior = 'auto';
        hashTarget.scrollIntoView();
        root.style.scrollBehavior = '';
      });
    }
  }

  /* Mobile menu */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* Footer year */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Header background once the page scrolls */
  var header = document.querySelector('.site-header');
  function onScrollHeader() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* Count-up numbers */
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        co.unobserve(el);
        var end = parseInt(el.getAttribute('data-count'), 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var start = null;
        function step(ts) {
          if (!start) start = ts;
          var t = Math.min((ts - start) / 1400, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(end * eased) + suffix;
          if (t < 1) requestAnimationFrame(step);
        }
        el.textContent = '0' + suffix;
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* Timeline progress line and active steps */
  var timeline = document.getElementById('timeline');
  var tlItems = timeline ? timeline.querySelectorAll('.tl-item') : [];
  function onScrollTimeline() {
    if (!timeline) return;
    var rect = timeline.getBoundingClientRect();
    var mid = window.innerHeight * 0.55;
    var p = (mid - rect.top) / rect.height;
    p = Math.max(0, Math.min(1, p));
    timeline.style.setProperty('--progress', p.toFixed(3));
    tlItems.forEach(function (item) {
      var num = item.querySelector('.tl-num');
      var r = num.getBoundingClientRect();
      item.classList.toggle('active', r.top + r.height / 2 < mid);
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      onScrollHeader();
      onScrollTimeline();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener('resize', onScrollTimeline);
  onScrollHeader();
  onScrollTimeline();

  /* Partner value calculator */
  var calc = document.getElementById('calc');
  if (calc) {
    var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    var num = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
    var deal = document.getElementById('c-deal');
    var refs = document.getElementById('c-refs');
    var close = document.getElementById('c-close');
    var partners = document.getElementById('c-partners');
    var dotsBox = document.getElementById('r-dots');
    var maxPartners = parseInt(partners.max, 10);
    var dots = [];
    for (var i = 0; i < maxPartners; i++) {
      var d = document.createElement('i');
      dotsBox.appendChild(d);
      dots.push(d);
    }

    function setFill(input) {
      var min = parseFloat(input.min), max = parseFloat(input.max), val = parseFloat(input.value);
      input.style.setProperty('--fill', ((val - min) / (max - min) * 100) + '%');
    }
    function set(id, text) { document.getElementById(id).textContent = text; }

    function update() {
      var v = parseFloat(deal.value);
      var r = parseFloat(refs.value);
      var c = parseFloat(close.value) / 100;
      var p = parseFloat(partners.value);
      var yearlyRefs = r * p;
      var closed = yearlyRefs * c;
      var yearly = closed * v;

      set('o-deal', money.format(v));
      set('o-refs', r);
      set('o-close', Math.round(c * 100) + '%');
      set('o-partners', p);

      set('r-year', money.format(yearly));
      set('r-refs', num.format(yearlyRefs));
      set('r-deals', num.format(closed));
      set('r-month', money.format(yearly / 12));
      set('r-3y', money.format(yearly * 3));

      dots.forEach(function (dot, idx) { dot.classList.toggle('on', idx < p); });
      [deal, refs, close, partners].forEach(setFill);
    }

    [deal, refs, close, partners].forEach(function (input) {
      input.addEventListener('input', update);
    });
    update();
  }
})();
