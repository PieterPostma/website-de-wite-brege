/* Gedeelde logica voor alle versies van de site van De Wite Brêge. */

/* ── CONTACTGEGEVENS: vul hier in, dan verschijnen ze automatisch in alle versies ── */
var WB_CONTACT = {
  telefoon: '',   // bijv. '06 12 34 56 78'
  whatsapp: '',   // alleen cijfers met landcode, bijv. '31612345678'
  email: ''       // bijv. 'info@dewitebrege.nl'
};

(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  ready(function () {
    /* scroll-reveal: [data-rv] krijgt .in zodra het in beeld komt */
    var els = document.querySelectorAll('[data-rv]');
    if (reduce || !('IntersectionObserver' in window)) els.forEach(function (e) { e.classList.add('in'); });
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      els.forEach(function (e) { io.observe(e); });
    }

    /* optellers: <span data-count="280"> */
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var to = +el.getAttribute('data-count'), pad = el.getAttribute('data-pad') || 0;
      function set(v) { var s = String(Math.round(v)); while (s.length < pad) s = '0' + s; el.textContent = s; }
      if (reduce || !('IntersectionObserver' in window)) return set(to);
      set(0);
      new IntersectionObserver(function (es, ob) {
        if (!es[0].isIntersecting) return; ob.disconnect();
        var t0 = performance.now(), dur = 1400;
        (function tick(t) { var p = Math.min(1, (t - t0) / dur); set(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); })(t0);
        setTimeout(function () { set(to); }, dur + 150); /* altijd op de juiste waarde eindigen */
      }, { threshold: 0.6 }).observe(el);
    });

    /* contactgegevens invullen */
    var c = WB_CONTACT;
    document.querySelectorAll('[data-contact]').forEach(function (el) {
      var k = el.getAttribute('data-contact');
      if (k === 'telefoon' && c.telefoon) { el.textContent = c.telefoon; if (el.tagName === 'A') el.href = 'tel:' + c.telefoon.replace(/[^\d+]/g, ''); }
      else if (k === 'email' && c.email) { el.textContent = c.email; if (el.tagName === 'A') el.href = 'mailto:' + c.email; }
      else if (k === 'whatsapp' && c.whatsapp) { el.href = 'https://wa.me/' + c.whatsapp; el.removeAttribute('aria-disabled'); }
      else el.classList.add('is-leeg');
    });

    /* scrollvoortgang als CSS-variabele --scroll (0..1) */
    var raf = 0;
    function onScroll() {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var h = document.documentElement.scrollHeight - innerHeight;
        document.documentElement.style.setProperty('--scroll', h > 0 ? (scrollY / h).toFixed(4) : 0);
        document.documentElement.style.setProperty('--sy', scrollY + 'px');
      });
    }
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  });
})();
