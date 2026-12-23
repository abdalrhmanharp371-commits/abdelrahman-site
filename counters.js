/* عدّاد زيارات بسيط: أرقام بس، من غير كوكيز ومن غير أي بيانات شخصية.
   لو الخدمة واقعة، الصفحة مابتتأثرش — كله في الخلفية وبيتجاهل أي خطأ. */
(function () {
  'use strict';
  try {
    var p = window.location.pathname;
    if (/admin-/.test(p)) return;                       /* لوحة الإدارة مش بتتحسب */
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    var NS = 'abdelrahman-site-9f3k2';
    var API = 'https://abacus.jasoncameron.dev/hit/' + NS + '/';
    var page = document.body.getAttribute('data-count') || 'other';
    function hit(k) {
      try {
        fetch(API + k, { mode: 'cors', cache: 'no-store', keepalive: true, credentials: 'omit' })
          .catch(function () {});
      } catch (e) {}
    }
    /* بعد ما الصفحة تخلص تحميل، وبعد ثانية — عشان ماتزاحمش حاجة */
    function go() { setTimeout(function () { hit(page); hit('total'); }, 1200); }
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  } catch (e) {}
})();
