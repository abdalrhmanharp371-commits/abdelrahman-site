/* عبدالرحمن أمين — site behaviour. No dependencies, no network calls. */
(function () {
  'use strict';
  var CFG = window.SITE_CONFIG || {};
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || doc).querySelectorAll(s)); };

  /* ---------- toast ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) { toastEl = doc.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); doc.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* ---------- header: scrolled state + reading progress ---------- */
  var header = $('.site-header'), bar = $('.progress i');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    if (bar) {
      var h = doc.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + '%';
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  var menuBtn = $('.menu-btn'), nav = doc.getElementById('nav');
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('open');
    doc.body.classList.remove('nav-open');
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      var l = menuBtn.querySelector('.label');
      if (l) l.textContent = 'القائمة';
    }
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      doc.body.classList.toggle('nav-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var l = menuBtn.querySelector('.label');
      if (l) l.textContent = open ? 'اقفل' : 'القائمة';
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- reveal on scroll ---------- */
  var items = $$('[data-reveal]');
  if ('IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    items.forEach(function (el, i) {
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', Math.min(i, 5) * 60 + 'ms');
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- thumbnails: hide broken ones ---------- */
  $$('.player img, .ep-thumb img').forEach(function (img) {
    img.addEventListener('error', function () {
      var box = img.closest('.player, .ep-thumb');
      if (box) box.classList.add('noimg');
      img.remove();
    }, { once: true });
  });

  /* ---------- click-to-play YouTube facade ---------- */
  function playFacade(el) {
    var id = el.getAttribute('data-yt');
    if (!id) return;
    var title = el.getAttribute('data-title') || 'حلقة';
    var frame = doc.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
    frame.title = title;
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    el.classList.add('is-playing');
    el.appendChild(frame);
  }
  doc.addEventListener('click', function (e) {
    var p = e.target.closest('.player[data-yt]');
    if (p && !p.classList.contains('is-playing')) { e.preventDefault(); playFacade(p); }
  });

  /* ---------- contact config: single source of truth ---------- */
  var tgUser = String(CFG.telegram || '').replace(/^@/, '').trim();
  var waNumber = String(CFG.whatsapp || '').replace(/[^0-9]/g, '');
  function tgLink() {
    return 'https://t.me/' + encodeURIComponent(tgUser);
  }
  function waLink(text) {
    return 'https://wa.me/' + waNumber + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  if (tgUser || waNumber) {
    $$('[data-wa]').forEach(function (a) {
      var pre = a.getAttribute('data-wa-text') || '';
      a.setAttribute('href', tgUser ? tgLink() : waLink(pre));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
      a.classList.remove('is-hidden');
    });
  }
  var email = (CFG.email || '').trim();
  var hasEmail = /.+@.+\..+/.test(email);
  if (hasEmail) {
    $$('[data-email]').forEach(function (a) {
      a.setAttribute('href', 'mailto:' + email);
      a.classList.remove('is-hidden');
    });
    $$('[data-email-text]').forEach(function (el) { el.textContent = email; });
  }

  /* ---------- share buttons ---------- */
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-share]');
    if (!btn) return;
    var kind = btn.getAttribute('data-share');
    var url = btn.getAttribute('data-url') || window.location.href;
    var title = btn.getAttribute('data-title') || doc.title;
    if (kind === 'whatsapp') {
      window.open('https://wa.me/?text=' + encodeURIComponent(title + '\n' + url), '_blank', 'noopener');
    } else if (kind === 'telegram') {
      window.open('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(title), '_blank', 'noopener');
    } else if (kind === 'x') {
      window.open('https://twitter.com/intent/tweet?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(title), '_blank', 'noopener');
    } else if (kind === 'native' && navigator.share) {
      navigator.share({ title: title, url: url }).catch(function () {});
    } else {
      copy(url);
    }
  });
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('اتنسخ اللينك'); }, function () { toast('مش قادر أنسخ، انسخه من العنوان'); });
    } else {
      var t = doc.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      doc.body.appendChild(t); t.select();
      try { doc.execCommand('copy'); toast('اتنسخ اللينك'); } catch (err) { toast('مش قادر أنسخ، انسخه من العنوان'); }
      doc.body.removeChild(t);
    }
  }

  /* ---------- stories: search + date filter ---------- */
  var list = doc.getElementById('epList');
  if (list) {
    var cards = $$('.ep-card', list);
    var search = doc.getElementById('epSearch');
    var chips = $$('.chip[data-date]');
    var countEl = doc.getElementById('epCount');
    var emptyEl = doc.getElementById('epEmpty');
    var activeDate = 'all';

    function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
    function norm(s) {
      return (s || '')
        .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
        .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
        .replace(/\s+/g, ' ').trim().toLowerCase();
    }
    function apply() {
      var q = norm(search ? search.value : '');
      var shown = 0;
      cards.forEach(function (c) {
        var okDate = activeDate === 'all' || c.getAttribute('data-date') === activeDate;
        var okText = !q || norm(c.getAttribute('data-title')).indexOf(q) > -1;
        var vis = okDate && okText;
        c.classList.toggle('is-hidden', !vis);
        if (vis) shown++;
      });
      if (countEl) countEl.textContent = arNum(shown);
      if (emptyEl) emptyEl.classList.toggle('show', shown === 0);
    }
    if (search) {
      var t = null;
      search.addEventListener('input', function () { clearTimeout(t); t = setTimeout(apply, 90); });
      var form = search.closest('form');
      if (form) form.addEventListener('submit', function (e) { e.preventDefault(); apply(); });
    }
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        activeDate = c.getAttribute('data-date');
        chips.forEach(function (o) { o.setAttribute('aria-pressed', o === c ? 'true' : 'false'); });
        apply();
      });
    });
    apply();
  }

  /* ---------- contact form: mailto, or WhatsApp when no email yet ---------- */
  var form2 = doc.getElementById('contactForm');
  if (form2) {
    form2.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form2.querySelector('[name="name"]') || {}).value || '';
      var msg = (form2.querySelector('[name="message"]') || {}).value || '';
      var status = doc.getElementById('formStatus');
      var body = 'السلام عليكم،\n\n' + msg.trim() + '\n\n— ' + (name.trim() || 'زائر من الموقع');
      if (hasEmail) {
        var subject = 'رسالة من موقع ' + (CFG.owner || '');
        window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        if (status) status.textContent = 'فتحنا برنامج الإيميل عندك، ابعته من هناك.';
      } else if (tgUser) {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(body); }
        window.open(tgLink(), '_blank', 'noopener');
        if (status) status.textContent = 'نسخنا رسالتك وفتحنا تليجرام — الصقها في المحادثة وابعتها.';
      } else if (waNumber) {
        window.open(waLink(body), '_blank', 'noopener');
        if (status) status.textContent = 'فتحنا واتساب برسالتك جاهزة، دوس إرسال.';
      } else {
        if (status) status.textContent = 'الإرسال مش متفعّل لسه.';
      }
    });
  }

  /* ---------- random episode ---------- */
  var rnd = doc.getElementById('randomEp');
  if (rnd) {
    rnd.addEventListener('click', function () {
      var go = function (files) {
        var list = (files || []).filter(function (e) { return e && e.f && e.f !== window.location.pathname.split('/').pop(); });
        if (!list.length) { window.location.href = 'stories.html'; return; }
        window.location.href = list[Math.floor(Math.random() * list.length)].f;
      };
      fetch('episodes.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(go).catch(function () { window.location.href = 'stories.html'; });
    });
  }

  /* ---------- offline shell ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      }, 1800);
    });
  }
})();
