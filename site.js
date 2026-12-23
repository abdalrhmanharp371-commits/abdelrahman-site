/* عبدالرحمن أمين — site behaviour (progressive, no dependencies) */
(function () {
  'use strict';

  var doc = document;
  var header = doc.querySelector('.site-header');
  var menuBtn = doc.querySelector('.menu-btn');
  var nav = doc.getElementById('nav');

  /* header state on scroll */
  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile menu */
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('open');
    doc.body.classList.remove('nav-open');
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      var label = menuBtn.querySelector('.label');
      if (label) label.textContent = 'القائمة';
    }
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      doc.body.classList.toggle('nav-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var label = menuBtn.querySelector('.label');
      if (label) label.textContent = open ? 'اقفل' : 'القائمة';
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* reveal on scroll */
  var items = [].slice.call(doc.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el, i) {
      if (!el.style.getPropertyValue('--d')) {
        el.style.setProperty('--d', Math.min(i, 4) * 70 + 'ms');
      }
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }
})();
