/* Amogh Chemicals — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header state, progress bar, floating buttons */
  var header = $('#header'), progress = $('#progress'), wa = $('#whatsapp'), toTop = $('#toTop'), heroBg = $('#heroBg');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('is-scrolled', y > 10);
    if (progress) progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (wa) wa.classList.toggle('is-visible', y > 300);
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    if (heroBg && !reduce && y < window.innerHeight * 1.2) heroBg.style.transform = 'translate3d(0,' + (y * 0.2).toFixed(1) + 'px,0)';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* Active nav by page */
  var page = document.body.getAttribute('data-page');
  $$('[data-spy]').forEach(function (el) { el.classList.toggle('is-active', el.getAttribute('data-spy') === page); });
  var link = document.body.getAttribute('data-link') || page;
  $$('.dropdown a').forEach(function (a) { if (a.getAttribute('data-page') === link) a.classList.add('is-active'); });

  /* Mobile menu + dropdowns */
  var burger = $('#burger'), nav = $('#nav');
  function closeMenu() { if (!nav) return; nav.classList.remove('is-open'); burger.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('.nav a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1240) closeMenu(); });
  }
  $$('.has-dropdown').forEach(function (li) {
    var btn = $('.nav__toggle', li);
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !li.classList.contains('is-open');
      $$('.has-dropdown').forEach(function (o) { o.classList.remove('is-open'); $('.nav__toggle', o).setAttribute('aria-expanded', 'false'); });
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', function () { $$('.has-dropdown').forEach(function (o) { o.classList.remove('is-open'); $('.nav__toggle', o).setAttribute('aria-expanded', 'false'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); $$('.has-dropdown').forEach(function (o) { o.classList.remove('is-open'); }); } });

  /* Reveal on scroll */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('is-visible'); }); }

  /* Counters */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10), start = performance.now(), dur = 1600;
    (function step(now) {
      var p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { c.textContent = '0'; co.observe(c); });
  }

  /* Hero slider */
  var slides = $$('.hero__slide'), dotsWrap = $('#heroDots'), cards = $$('.hero__card'), cur = 0, timer;
  if (slides.length > 1 && dotsWrap) {
    var dots = slides.map(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'hero__dot'; b.setAttribute('aria-label', 'Show slide ' + (i + 1));
      b.addEventListener('click', function () { goTo(i); });
      dotsWrap.appendChild(b); return b;
    });
    var goTo = function (i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === cur); });
      dots.forEach(function (d, k) { d.classList.remove('is-active'); if (k === cur) { void d.offsetWidth; d.classList.add('is-active'); } });
      cards.forEach(function (c) { c.classList.toggle('is-active', parseInt(c.getAttribute('data-slide'), 10) === cur); });
      clearTimeout(timer);
      if (!reduce) timer = setTimeout(function () { goTo(cur + 1); }, 6000);
    };
    cards.forEach(function (c) { c.addEventListener('click', function () { goTo(parseInt(c.getAttribute('data-slide'), 10)); }); });
    goTo(0);
  }

  /* Brands marquee: duplicate the track for a seamless loop */
  $$('.marquee__track').forEach(function (t) {
    Array.prototype.slice.call(t.children).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k); });
  });

  /* Dialogs: video + lightbox */
  function openDlg(d) { if (d && typeof d.showModal === 'function') d.showModal(); }
  var vm = $('#videoModal'), lb = $('#lightbox'), lbImg = $('#lightboxImg');
  $$('[data-video-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = $('video', vm); if (v && !v.getAttribute('src')) v.setAttribute('src', v.getAttribute('data-src'));
      openDlg(vm); if (v) v.play().catch(function () {});
    });
  });
  $$('.modal').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('close', function () { var v = $('video', d); if (v) v.pause(); });
  });
  $$('img[data-zoom]').forEach(function (img) {
    img.addEventListener('click', function () { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; openDlg(lb); });
  });

  /* On-this-page spy */
  var tocLinks = $$('.side [data-toc]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { tocLinks.forEach(function (a) { a.classList.remove('is-active'); }); var a = map[e.target.id]; if (a) a.classList.add('is-active'); }
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    Object.keys(map).forEach(function (id) { var t = document.getElementById(id); if (t) so.observe(t); });
  }

  /* Contact form: validate, then open mail client */
  var form = $('#contactForm');
  if (form) {
    var status = $('#formStatus');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('.field', form).forEach(function (f) {
        var i = $('input,textarea', f), bad = i.hasAttribute('required') && !i.value.trim();
        if (!bad && i.type === 'email' && i.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) bad = true;
        if (!bad && i.type === 'tel' && !/^[0-9+\-\s()]{7,}$/.test(i.value.trim())) bad = true;
        f.classList.toggle('has-error', bad); if (bad) ok = false;
      });
      if (!ok) { status.textContent = ''; return; }
      var v = function (n) { return form.elements[n].value.trim(); };
      var body = 'Name: ' + v('name') + '\nContact Number: ' + v('phone') + '\nEmail: ' + v('email') + '\n\n' + v('comment');
      window.location.href = 'mailto:enquiry@amoghchemicals.in?subject=' + encodeURIComponent(v('subject')) + '&body=' + encodeURIComponent(body);
      status.textContent = 'Opening your email app…';
    });
  }
})();
