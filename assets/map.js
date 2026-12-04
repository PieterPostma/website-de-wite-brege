/* De Wite Brêge – geanimeerde plattegrond (gedeeld door alle versies).
   Gebruik: <div data-wb-map></div> + map.css. Kleuren via CSS-variabelen (--m-*).
   Opzet volgt het satellietbeeld: een weg tussen twee bomenrijen (zuidwest–noordoost),
   een zijweg met daarlangs de vaart (noordwest–zuidoost), de vaart loopt achter de stal
   langs en gaat onder de witte brug door. Er staan bewust geen straatnamen op. */
(function () {
  var ZONES = [
    { n: 1, t: 'Stallen', s: 'Volledig gerenoveerd', d: 'Volledig gerenoveerd en nieuw, met zicht op het land en de weidegang. Er zijn nog enkele plekken beschikbaar.' },
    { n: 2, t: 'Rijbak', s: 'Buitenbak van 20 × 40 meter', d: 'Een buitenbak van 20 bij 40 meter, direct naast de weidegang.' },
    { n: 3, t: 'Weidegang', s: 'Omheind grasland', d: 'Omheinde weidegang direct naast het erf.' },
    { n: 4, t: 'Kantine', s: 'Even opwarmen', d: 'Met koffiezetapparaat, waterkoker, toilet en kachel. Voor een bakje koffie na het mesten.' },
    { n: 5, t: 'De witte brug', s: 'Over de vaart', d: 'Het witte bruggetje over de vaart, vlak bij het erf. Achter de stal loopt de vaart verder.' }
  ];

  /* raster: u loopt langs de weg (naar het noordoosten), v langs de vaart (naar het zuidoosten).
     Oorsprong = kruising van de twee wegen. */
  var M = [0.809, -0.588, 0.579, 0.815, 918, 500];
  function P(u, v) { return [M[0] * u + M[2] * v + M[4], M[1] * u + M[3] * v + M[5]]; }
  var VAART = -55;

  function rnd(seed) { var x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); }

  function tree(u, v, r, i) {
    return '<g class="wb-pop" style="--i:' + (i % 14) + '"><circle class="wb-tree" cx="' + u.toFixed(0) + '" cy="' + v.toFixed(0) + '" r="' + r.toFixed(0) + '"/>' +
      '<circle class="wb-tree2" cx="' + (u - r * .25).toFixed(0) + '" cy="' + (v - r * .25).toFixed(0) + '" r="' + (r * .55).toFixed(0) + '"/></g>';
  }
  /* bomenrij langs u (vaste v) of langs v (vaste u) */
  function rowU(v, a, b, seed, skip) {
    var out = '', k = seed;
    for (var u = a; u <= b; u += 26) {
      k++; if (skip && skip(u)) continue;
      out += tree(u + (rnd(k) - .5) * 8, v + (rnd(k + 3) - .5) * 8, 11 + rnd(k + 9) * 6, k);
    }
    return out;
  }
  function rowV(u, a, b, seed) {
    var out = '', k = seed;
    for (var v = a; v <= b; v += 26) {
      k++;
      out += tree(u + (rnd(k) - .5) * 8, v + (rnd(k + 3) - .5) * 8, 11 + rnd(k + 9) * 6, k);
    }
    return out;
  }
  function wood(u0, u1, v0, v1, seed) {
    var out = '', k = seed;
    for (var u = u0; u <= u1; u += 30) for (var v = v0; v <= v1; v += 30) {
      k++;
      out += tree(u + (rnd(k) - .5) * 16, v + (rnd(k + 5) - .5) * 16, 13 + rnd(k + 9) * 7, k);
    }
    return out;
  }

  function rect(u0, v0, u1, v1, cls, i, extra) {
    return '<rect class="' + cls + '" ' + (i != null ? 'style="--i:' + i + '" ' : '') + (extra || '') +
      'x="' + u0 + '" y="' + v0 + '" width="' + (u1 - u0) + '" height="' + (v1 - v0) + '"/>';
  }
  function box(u0, v0, u1, v1) { return 'M' + u0 + ',' + v0 + ' H' + u1 + ' V' + v1 + ' H' + u0 + ' Z'; }

  function bld(cu, cv, w, h, cls) {
    return '<g class="wb-pop" style="--i:6">' +
      '<rect class="wb-shadow" x="' + (cu - w / 2 + 5) + '" y="' + (cv - h / 2 + 6) + '" width="' + w + '" height="' + h + '" rx="3"/>' +
      '<rect class="' + cls + '" x="' + (cu - w / 2) + '" y="' + (cv - h / 2) + '" width="' + w + '" height="' + h + '" rx="3"/>' +
      '<line class="wb-ridge" x1="' + (cu - w / 2 + 4) + '" y1="' + cv + '" x2="' + (cu + w / 2 - 4) + '" y2="' + cv + '"/></g>';
  }

  function marker(n, u, v) {
    var p = P(u, v);
    return '<g class="wb-mk" data-zone="' + n + '" transform="translate(' + p[0].toFixed(0) + ' ' + p[1].toFixed(0) + ')"><g class="wb-pop" style="--i:' + (16 + n * 3) + '">' +
      '<circle class="wb-pulse" r="26"/><circle class="wb-dot" r="24"/><text class="wb-num" y="9" text-anchor="middle">' + n + '</text></g></g>';
  }

  var WEIDE = [-640, -345, -240, -175], BAK = [-470, -150, -350, -88];
  var nearCross = function (u) { return u > VAART - 40 && u < 30; };

  var svg =
    '<svg class="wb-svg" viewBox="0 0 1200 960" role="img" aria-label="Plattegrond van Pensionstalling De Wite Brêge: het erf met stal, rijbak, weidegang en kantine, de vaart achter de stal en de witte brug">' +
    '<defs>' +
    '<pattern id="wbStripe" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="wb-stripe" x1="0" y1="0" x2="0" y2="14"/></pattern>' +
    '<pattern id="wbRows" width="16" height="16" patternUnits="userSpaceOnUse"><line class="wb-stripe" x1="0" y1="0" x2="0" y2="16"/></pattern>' +
    '<pattern id="wbDots" width="12" height="12" patternUnits="userSpaceOnUse"><circle class="wb-grain" cx="3" cy="3" r="1.2"/></pattern>' +
    '<clipPath id="wbClip"><rect width="1200" height="960" rx="28"/></clipPath>' +
    '</defs>' +
    '<g clip-path="url(#wbClip)">' +
    '<rect class="wb-land" width="1200" height="960"/>' +
    '<g transform="matrix(' + M.join(' ') + ')">' +
    /* akkers en weilanden */
    '<g class="wb-fields">' +
    rect(-760, -1100, -90, -372, 'wb-fld b', 0) +
    rect(-760, -1100, -90, -372, 'wb-over', null, 'fill="url(#wbRows)" ') +
    rect(-1500, -1100, -775, -30, 'wb-fld a', 1) +
    rect(-760, -358, -90, -30, 'wb-fld c', 2) +
    rect(28, -1100, 900, -42, 'wb-fld e', 3) +
    rect(-1500, 42, VAART - 22, 1000, 'wb-fld d', 4) +
    rect(-1500, 42, VAART - 22, 1000, 'wb-over', null, 'fill="url(#wbRows)" ') +
    rect(VAART + 22, 42, 900, 1000, 'wb-fld a', 5) +
    rect(VAART + 22, 42, 900, 1000, 'wb-over', null, 'fill="url(#wbStripe)" ') +
    /* erf */
    rect(-240, -350, -66, -40, 'wb-yard wb-fld', 5) +
    '</g>' +
    /* sloot langs de weide en de vaart achter de stal */
    '<path class="wb-water thin wb-draw" pathLength="1" d="M-1500,-358 H-90"/>' +
    '<path class="wb-water wb-draw" pathLength="1" d="M' + VAART + ',-1100 V1000"/>' +
    '<text class="wb-label w" transform="translate(' + (VAART - 16) + ' -560) rotate(90)" text-anchor="middle">vaart</text>' +
    /* wegen: eerst een donkere rand, dan het wegdek */
    '<path class="wb-road-edge" d="M-1500,0 H900 M0,-1100 V0"/>' +
    '<path class="wb-road wb-draw" pathLength="1" d="M-1500,0 H900"/>' +
    '<path class="wb-road wb-draw" pathLength="1" d="M0,-1100 V0"/>' +
    /* oprit en pad naar de weide */
    '<path class="wb-path wb-draw" pathLength="1" d="M-176,-10 V-110 M-176,-200 H-240 V-180"/>' +
    /* zones */
    '<g class="wb-zone" data-zone="3"><polygon class="wb-zshape z3" points="' + WEIDE[0] + ',' + WEIDE[1] + ' ' + WEIDE[2] + ',' + WEIDE[1] + ' ' + WEIDE[2] + ',' + WEIDE[3] + ' ' + WEIDE[0] + ',' + WEIDE[3] + '"/>' +
    rect(WEIDE[0], WEIDE[1], WEIDE[2], WEIDE[3], 'wb-over', null, 'fill="url(#wbStripe)" ') +
    '<path class="wb-fence wb-draw" pathLength="1" d="' + box(WEIDE[0], WEIDE[1], WEIDE[2], WEIDE[3]) + '"/></g>' +
    '<g class="wb-zone" data-zone="2"><polygon class="wb-zshape z2" points="' + BAK[0] + ',' + BAK[1] + ' ' + BAK[2] + ',' + BAK[1] + ' ' + BAK[2] + ',' + BAK[3] + ' ' + BAK[0] + ',' + BAK[3] + '"/>' +
    rect(BAK[0], BAK[1], BAK[2], BAK[3], 'wb-over', null, 'fill="url(#wbDots)" ') +
    '<path class="wb-fence wb-draw" pathLength="1" d="' + box(BAK[0], BAK[1], BAK[2], BAK[3]) + '"/></g>' +
    /* gebouwen */
    bld(-160, -130, 92, 62, 'wb-house') +
    '<g class="wb-zone" data-zone="1">' + bld(-108, -275, 80, 62, 'wb-zshape z1') + '</g>' +
    '<g class="wb-zone" data-zone="4">' + bld(-200, -212, 36, 28, 'wb-zshape z4') + '</g>' +
    /* de witte brug over de vaart */
    '<g class="wb-zone wb-bridge" data-zone="5"><g class="wb-pop" style="--i:12">' +
    '<rect class="wb-br-deck" x="' + (VAART - 30) + '" y="-18" width="60" height="36"/>' +
    '<path class="wb-br-rail" d="M' + (VAART - 40) + ',-30 L' + (VAART - 30) + ',-19 H' + (VAART + 30) + ' L' + (VAART + 40) + ',-30' +
    ' M' + (VAART - 40) + ',30 L' + (VAART - 30) + ',19 H' + (VAART + 30) + ' L' + (VAART + 40) + ',30"/>' +
    '</g></g>' +
    /* bomen: twee rijen langs de weg, langs de zijweg en de vaart, en een bosje */
    '<g class="wb-trees">' +
    rowU(-36, -1500, 900, 3, nearCross) + rowU(36, -1500, 900, 60, nearCross) +
    rowV(32, -1100, -44, 120) + rowV(-28, -1100, -44, 160) + rowV(VAART - 30, -1100, -380, 200) +
    rowV(VAART + 28, 50, 1000, 240) + rowV(VAART - 30, 50, 1000, 280) +
    wood(60, 260, -900, -330, 320) +
    rowU(-30, -240, -200, 400) + '</g>' +
    /* paarden in de wei */
    '<g class="wb-horses">' +
    '<g><ellipse class="wb-horse" rx="9" ry="5"/><animateMotion dur="46s" repeatCount="indefinite" rotate="auto" path="M-560,-300 C-480,-330 -400,-230 -330,-280 C-280,-310 -300,-200 -380,-210 C-470,-220 -620,-240 -560,-300 Z"/></g>' +
    '<g><ellipse class="wb-horse h2" rx="8" ry="4.5"/><animateMotion dur="58s" repeatCount="indefinite" rotate="auto" path="M-450,-250 C-500,-300 -580,-280 -560,-230 C-540,-195 -420,-200 -380,-240 C-360,-270 -410,-280 -450,-250 Z"/></g>' +
    '</g>' +
    '</g>' +
    /* markers */
    marker(3, -470, -262) + marker(2, -410, -119) + marker(1, -108, -275) + marker(4, -200, -212) + marker(5, VAART, 78) +
    /* kompas */
    '<g transform="translate(90,870)"><g class="wb-compass wb-pop" style="--i:20"><circle r="44"/><path d="M0,-32 L9,0 L0,32 L-9,0 Z"/><path class="n" d="M0,-32 L9,0 L-9,0 Z"/><text y="-50" text-anchor="middle">N</text></g></g>' +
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
      timer = setInterval(function () { idx = idx % ZONES.length + 1; hot(idx); }, 2800);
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
