/* De Wite Brêge – geanimeerde plattegrond (gedeeld door alle versies).
   Gebruik: <div data-wb-map></div> + map.css. Kleuren via CSS-variabelen (--m-*). */
(function () {
  var ZONES = [
    { n: 1, t: 'Stallen', s: 'Gerenoveerde buitenstallen', d: 'Buitenboxen met waterpotje, voerbak en hooinet. Op dit moment zijn er nog 2 boxen vrij.' },
    { n: 2, t: 'Rijbak', s: 'Buitenbak op het erf', d: 'De buitenbak wordt nu opgeknapt, zodat er straks weer fijn in gereden kan worden.' },
    { n: 3, t: 'Weidegang', s: 'Omheind grasland', d: 'Van mei t/m september staan de paarden hier dag en nacht buiten, met ruwvoer erbij als dat nodig is.' },
    { n: 4, t: 'Kantine', s: 'Even opwarmen', d: 'Met koffiezetapparaat, waterkoker, toilet en kachel. Voor een bakje koffie na het mesten.' }
  ];

  function rnd(seed) { var x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); }

  function trees(pts, side, seed) {
    var out = '', k = seed;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
      var len = Math.sqrt(dx * dx + dy * dy), nx = -dy / len, ny = dx / len;
      for (var s = 0; s < len; s += 30) {
        k++;
        var off = side * (20 + rnd(k) * 12), r = 10 + rnd(k + 9) * 8;
        var x = a[0] + dx * s / len + nx * off, y = a[1] + dy * s / len + ny * off;
        out += '<g class="wb-pop" style="--i:' + (k % 14) + '"><circle class="wb-tree" cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + r.toFixed(0) + '"/>' +
          '<circle class="wb-tree2" cx="' + (x - r * .25).toFixed(0) + '" cy="' + (y - r * .25).toFixed(0) + '" r="' + (r * .55).toFixed(0) + '"/></g>';
      }
    }
    return out;
  }

  function bld(cx, cy, w, h, a, cls) {
    return '<g transform="rotate(' + a + ' ' + cx + ' ' + cy + ')"><g class="wb-pop" style="--i:6">' +
      '<rect class="wb-shadow" x="' + (cx - w / 2 + 5) + '" y="' + (cy - h / 2 + 6) + '" width="' + w + '" height="' + h + '" rx="3"/>' +
      '<rect class="' + cls + '" x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="3"/>' +
      '<line class="wb-ridge" x1="' + (cx - w / 2 + 4) + '" y1="' + cy + '" x2="' + (cx + w / 2 - 4) + '" y2="' + cy + '"/></g></g>';
  }

  function marker(n, x, y) {
    return '<g class="wb-mk" data-zone="' + n + '" transform="translate(' + x + ' ' + y + ')"><g class="wb-pop" style="--i:' + (16 + n * 3) + '">' +
      '<circle class="wb-pulse" r="26"/><circle class="wb-dot" r="24"/><text class="wb-num" y="9" text-anchor="middle">' + n + '</text></g></g>';
  }

  var leise = [[430, 1170], [545, 1035], [800, 808], [1010, 645], [1210, 492]];
  var stoarm = [[792, 118], [900, 262], [1000, 384], [1112, 486]];

  var svg =
    '<svg class="wb-svg" viewBox="0 0 1200 1160" role="img" aria-label="Plattegrond van Pensionstalling De Wite Brêge aan de Leise Leane 17 in Rijs">' +
    '<defs>' +
    '<pattern id="wbStripe" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line class="wb-stripe" x1="0" y1="0" x2="0" y2="14"/></pattern>' +
    '<pattern id="wbStripe2" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-50)"><line class="wb-stripe" x1="0" y1="0" x2="0" y2="18"/></pattern>' +
    '<pattern id="wbDots" width="12" height="12" patternUnits="userSpaceOnUse"><circle class="wb-grain" cx="3" cy="3" r="1.2"/></pattern>' +
    '<clipPath id="wbClip"><rect width="1200" height="1160" rx="28"/></clipPath>' +
    '</defs>' +
    '<g clip-path="url(#wbClip)">' +
    '<rect class="wb-land" width="1200" height="1160"/>' +
    /* akkers en weilanden rondom */
    '<g class="wb-fields">' +
    '<polygon class="wb-fld a" style="--i:0" points="0,0 150,0 400,340 0,255"/>' +
    '<polygon class="wb-fld b" style="--i:1" points="165,0 620,0 695,250 412,335"/>' +
    '<polygon class="wb-fld c" style="--i:2" points="0,270 398,356 650,392 540,490 450,570 270,690 0,405"/>' +
    '<polygon class="wb-fld d" style="--i:3" points="0,430 258,708 505,1030 500,1160 0,1160"/>' +
    '<polygon class="wb-fld b" style="--i:4" points="575,1160 1200,1160 1200,545 1028,672 822,840 612,1050"/>' +
    '<polygon class="wb-fld a" style="--i:5" points="975,150 1200,95 1200,440 1125,432 965,262"/>' +
    '<polygon class="wb-fld e" style="--i:3" points="458,575 545,497 650,442 700,558 532,652"/>' +
    '<polygon class="wb-over" points="165,0 620,0 695,250 412,335" fill="url(#wbStripe)"/>' +
    '<polygon class="wb-over" points="575,1160 1200,1160 1200,545 1028,672 822,840 612,1050" fill="url(#wbStripe2)"/>' +
    '<polygon class="wb-over" points="0,430 258,708 505,1030 500,1160 0,1160" fill="url(#wbStripe2)"/>' +
    '</g>' +
    /* water */
    '<path class="wb-water wb-draw" pathLength="1" d="M640,-10 L702,92 L772,196"/>' +
    '<path class="wb-water thin wb-draw" pathLength="1" d="M478,972 L640,862 L808,738"/>' +
    '<path class="wb-water thin wb-draw" pathLength="1" d="M398,356 L650,392"/>' +
    /* wegen en paden */
    '<path class="wb-path wb-draw" pathLength="1" d="M-10,392 L268,694 L520,1024 L470,1170"/>' +
    '<path class="wb-road wb-draw" pathLength="1" id="wbLeise" d="M430,1170 L545,1035 L800,808 L1010,645 L1210,492"/>' +
    '<path class="wb-road wb-draw" pathLength="1" id="wbStoarm" d="M792,118 L900,262 L1000,384 L1112,486 L1150,538"/>' +
    '<path class="wb-path wb-draw" pathLength="1" d="M1000,640 L905,585 L800,600 L745,520 L770,440 L840,420"/>' +
    /* erf */
    '<polygon class="wb-yard wb-fld" style="--i:5" points="705,335 880,330 985,560 905,640 800,650 728,560 752,470"/>' +
    /* zones */
    '<g class="wb-zone" data-zone="3"><polygon class="wb-zshape z3" points="270,690 450,572 532,655 700,560 736,632 604,742 672,832 472,952"/>' +
    '<polygon class="wb-over" points="270,690 450,572 532,655 700,560 736,632 604,742 672,832 472,952" fill="url(#wbStripe)"/>' +
    '<path class="wb-fence wb-draw" pathLength="1" d="M270,690 L450,572 L532,655 L700,560 L736,632 L604,742 L672,832 L472,952 Z"/></g>' +
    '<g class="wb-zone" data-zone="2"><polygon class="wb-zshape z2" points="628,738 738,652 796,706 684,794"/>' +
    '<polygon class="wb-over" points="628,738 738,652 796,706 684,794" fill="url(#wbDots)"/>' +
    '<path class="wb-fence wb-draw" pathLength="1" d="M628,738 L738,652 L796,706 L684,794 Z"/></g>' +
    /* gebouwen */
    bld(668, 442, 46, 22, 20, 'wb-roof2') +
    bld(902, 516, 112, 70, 38, 'wb-house') +
    bld(958, 468, 26, 34, 38, 'wb-roof2') +
    '<g class="wb-zone" data-zone="1">' + bld(836, 374, 78, 54, 38, 'wb-zshape z1') + '</g>' +
    '<g class="wb-zone" data-zone="4">' + bld(822, 548, 40, 30, 38, 'wb-zshape z4') + '</g>' +
    /* bomen */
    '<g class="wb-trees">' + trees(leise, -1, 3) + trees(leise.slice(1), 1, 40) + trees(stoarm, 1, 80) + trees(stoarm, -1, 120) +
    trees([[700, 300], [800, 290]], 1, 160) + trees([[760, 640], [860, 700]], 1, 170) + '</g>' +
    /* paarden in de wei */
    '<g class="wb-horses">' +
    '<g><ellipse class="wb-horse" rx="9" ry="5"/><animateMotion dur="46s" repeatCount="indefinite" rotate="auto" path="M380,720 C450,650 520,760 600,690 C640,700 560,820 500,860 C430,900 340,800 380,720 Z"/></g>' +
    '<g><ellipse class="wb-horse h2" rx="8" ry="4.5"/><animateMotion dur="58s" repeatCount="indefinite" rotate="auto" path="M520,800 C470,760 420,800 440,850 C470,900 560,860 590,800 C600,760 560,780 520,800 Z"/></g>' +
    '</g>' +
    /* straatnamen */
    '<text class="wb-label" dy="-16"><textPath href="#wbLeise" startOffset="44%">Leise Leane</textPath></text>' +
    '<text class="wb-label" dy="-16"><textPath href="#wbStoarm" startOffset="6%">Stoarmleane</textPath></text>' +
    '<text class="wb-label w" transform="translate(716,70) rotate(57)">Feart</text>' +
    /* markers */
    marker(3, 470, 770) + marker(2, 712, 722) + marker(1, 836, 374) + marker(4, 822, 548) +
    /* kompas */
    '<g transform="translate(96,1060)"><g class="wb-compass wb-pop" style="--i:20"><circle r="44"/><path d="M0,-32 L9,0 L0,32 L-9,0 Z"/><path class="n" d="M0,-32 L9,0 L-9,0 Z"/><text y="-50" text-anchor="middle">N</text></g></g>' +
    '</g></svg>';

  function build(host) {
    var legend = ZONES.map(function (z) {
      return '<li class="wb-li" data-zone="' + z.n + '" tabindex="0"><span class="wb-li-n">' + z.n + '</span>' +
        '<span class="wb-li-b"><strong>' + z.t + '</strong><em>' + z.s + '</em><span class="wb-li-d">' + z.d + '</span></span></li>';
    }).join('');
    host.innerHTML = '<div class="wbm"><div class="wbm-stage">' + svg + '</div><ol class="wbm-legend">' + legend + '</ol></div>';
    var root = host.firstChild, timer = null, idx = 0, touched = false;

    function hot(n) {
      root.querySelectorAll('.hot').forEach(function (e) { e.classList.remove('hot'); });
      if (n) {
        root.setAttribute('data-hot', n);
        root.querySelectorAll('[data-zone="' + n + '"]').forEach(function (e) { e.classList.add('hot'); });
      } else root.removeAttribute('data-hot');
    }
    function stop() { touched = true; if (timer) { clearInterval(timer); timer = null; } }
    function tour() {
      if (touched || timer) return;
      timer = setInterval(function () { idx = idx % 4 + 1; hot(idx); }, 2800);
    }
    root.querySelectorAll('[data-zone]').forEach(function (el) {
      var n = el.getAttribute('data-zone');
      el.addEventListener('mouseenter', function () { stop(); hot(n); });
      el.addEventListener('focus', function () { stop(); hot(n); });
      el.addEventListener('click', function () { stop(); hot(n); });
    });

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) { root.classList.add('is-live'); hot(1); return; }
    new IntersectionObserver(function (es, ob) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          root.classList.add('is-live'); ob.disconnect();
          setTimeout(function () { if (!touched) { idx = 1; hot(1); tour(); } }, 2600);
        }
      });
    }, { threshold: 0.3 }).observe(root);
  }

  function init() { document.querySelectorAll('[data-wb-map]').forEach(build); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
