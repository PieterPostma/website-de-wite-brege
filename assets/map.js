/* De Wite Brêge – geanimeerde plattegrond (gedeeld door alle versies).
   Gebruik: <div data-wb-map></div> + map.css. Kleuren via CSS-variabelen (--m-*).
   Opzet volgt het satellietbeeld: een weg tussen twee bomenrijen (zuidwest–noordoost),
   een zijweg met daarlangs de vaart (noordwest–zuidoost) die achter de stal langs loopt.
   Er staan bewust geen straatnamen of herkenningspunten op. */
(function () {
  var ZONES = [
    { n: 1, t: 'Stallen', s: 'Volledig gerenoveerd', d: 'Volledig gerenoveerd en nieuw, met zicht op het land en de weidegang. Er zijn nog enkele plekken beschikbaar.' },
    { n: 2, t: 'Rijbak', s: 'Buitenbak van 20 × 40 meter', d: 'Een buitenbak van 20 bij 40 meter, direct naast de weidegang.' },
    { n: 3, t: 'Weidegang', s: 'Omheind grasland', d: 'Omheinde weidegang direct naast het erf.' },
    { n: 4, t: 'Kantine', s: 'Even opwarmen', d: 'Met koffiezetapparaat, waterkoker, toilet en kachel. Voor een bakje koffie na het mesten.' }
  ];

  /* raster: u loopt langs de weg (naar het noordoosten), v langs de vaart (naar het zuidoosten).
     Oorsprong = kruising van de twee wegen. */
  var M = [0.971, -0.706, 0.695, 0.978, 1130, 420];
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
      (w >= h ? '<line class="wb-ridge" x1="' + (cu - w / 2 + 4) + '" y1="' + cv + '" x2="' + (cu + w / 2 - 4) + '" y2="' + cv + '"/>'
             : '<line class="wb-ridge" x1="' + cu + '" y1="' + (cv - h / 2 + 4) + '" x2="' + cu + '" y2="' + (cv + h / 2 - 4) + '"/>') + '</g>';
  }

  function marker(n, u, v) {
    var p = P(u, v);
    return '<g class="wb-mk" data-zone="' + n + '" transform="translate(' + p[0].toFixed(0) + ' ' + p[1].toFixed(0) + ')"><g class="wb-pop" style="--i:' + (16 + n * 3) + '">' +
      '<circle class="wb-pulse" r="26"/><circle class="wb-dot" r="24"/><text class="wb-num" y="9" text-anchor="middle">' + n + '</text></g></g>';
  }

  /* Inrichting: punten overgenomen van het satellietbeeld (beeldpixels x,y), omgezet naar het raster. */
  var J = [1150, 530], EU = [0.739, -0.675], EV = [0.675, 0.739];
  function I(x, y) { var dx = x - J[0], dy = y - J[1]; return [Math.round(EU[0] * dx + EU[1] * dy + 20), Math.round(EV[0] * dx + EV[1] * dy)]; }
  function pts(a) { return a.map(function (p) { return (p.length === 3 ? [p[1], p[2]] : I(p[0], p[1])).join(','); }).join(' '); }  /* ['m',u,v] = al rastercoördinaat */
  function line(a) { return 'M' + a.map(function (p) { return I(p[0], p[1]).join(','); }).join(' L'); }
  function bldI(x, y, w, h, cls) { var c = I(x, y); return bld(c[0], c[1], w, h, cls); }
  function zone(n, cls, poly, pat) {
    var q = pts(poly);
    return '<g class="wb-zone" data-zone="' + n + '"><polygon class="wb-zshape ' + cls + '" points="' + q + '"/>' +
      '<polygon class="wb-over" fill="url(#' + pat + ')" points="' + q + '"/>' +
      '<path class="wb-fence wb-draw" pathLength="1" d="M' + q.replace(/ /g, ' L') + ' Z"/></g>';
  }

  var WEIDE = [[270, 690], [448, 572], [520, 652], [545, 660], [620, 632], [685, 562], [730, 610], ['m', -370, -193], ['m', -534, -193], ['m', -534, -111], [668, 828], [472, 952], [380, 812]];
  var BAK = [[640, 690], [722, 640], [790, 655], [795, 718], [690, 808], [668, 828], [610, 780], [598, 740]];
  var RB = '-534,-193 -370,-193 -370,-111 -534,-111';   /* 164 × 82 = 2 : 1 */
  var PADDOCK = [[450, 572], [545, 488], [665, 515], [690, 560], [620, 630], [545, 660], [520, 652]];
  var ERF = [[715, 545], [770, 480], [700, 410], [735, 392], [800, 430], [880, 400], [930, 430], [985, 560], [1000, 600], [945, 625], [800, 618], [740, 582]];
  var T0 = I(0, 400), T1 = I(535, 1040);            /* zandpad aan de zuidwestkant van de weide */
  var D0 = I(472, 955), D1 = I(800, 728);           /* sloot langs de weide en de rijbak */
  function vEdge(u) { return D0[1] + (u - D0[0]) * (D1[1] - D0[1]) / (D1[0] - D0[0]); }
  function belt() {                                  /* bomenstrook tussen weide en weg */
    var out = '', k = 500;
    for (var u = T0[0] + 30; u <= -200; u += 26) for (var v = vEdge(u) + 16; v <= -52; v += 24) {
      k++; out += tree(u + (rnd(k) - .5) * 10, v + (rnd(k + 3) - .5) * 10, 11 + rnd(k + 9) * 6, k);
    }
    return out;
  }
  function treesAt(a, seed) { return a.map(function (p, i) { var c = I(p[0], p[1]); return tree(c[0], c[1], 13 + rnd(seed + i) * 6, seed + i); }).join(''); }
  function horse(cls, rx, ry, dur, a) {
    return '<g><ellipse class="wb-horse' + cls + '" rx="' + rx + '" ry="' + ry + '"/><animateMotion dur="' + dur + 's" repeatCount="indefinite" rotate="auto" path="' + line(a) + ' Z"/></g>';
  }
  var nearCross = function (u) { return u > VAART - 40 && u < 30; };
  var TU = Math.round((T0[0] + T1[0]) / 2);

  var svg =
    '<svg class="wb-svg" viewBox="0 0 1200 960" role="img" aria-label="Plattegrond van Pensionstalling De Wite Brêge: het erf met boerderij, stal en kantine, de rijbak tegen de bomenrij langs de weg, de weidegang en de vaart achter de stal">' +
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
    rect(TU + 14, -1100, VAART - 22, -560, 'wb-fld b', 0) +
    rect(TU + 14, -1100, VAART - 22, -560, 'wb-over', null, 'fill="url(#wbRows)" ') +
    rect(-1500, -1100, TU - 30, -42, 'wb-fld a', 1) +
    rect(TU + 14, -560, VAART - 22, -42, 'wb-fld c', 2) +
    rect(28, -1100, 900, -42, 'wb-fld e', 3) +
    rect(-1500, 42, VAART - 22, 1000, 'wb-fld d', 4) +
    rect(-1500, 42, VAART - 22, 1000, 'wb-over', null, 'fill="url(#wbRows)" ') +
    rect(VAART + 22, 42, 900, 1000, 'wb-fld a', 5) +
    rect(VAART + 22, 42, 900, 1000, 'wb-over', null, 'fill="url(#wbStripe)" ') +
    /* erf */
    '<polygon class="wb-yard wb-fld" style="--i:5" points="' + pts(ERF) + '"/>' +
    '</g>' +
    /* sloten, zandpad en de vaart achter de stal */
    '<path class="wb-water thin wb-draw" pathLength="1" d="' + line([[100, 458], [380, 370], [700, 300]]) + '"/>' +
    '<path class="wb-water thin wb-draw" pathLength="1" d="M' + (T0[0] - 24) + ',' + T0[1] + ' L' + (T1[0] - 24) + ',' + (T1[1] - 4) + '"/>' +
    '<path class="wb-water thin wb-draw" pathLength="1" d="' + line([[472, 955], [668, 830], [800, 728]]) + '"/>' +
    '<path class="wb-path wb-draw" pathLength="1" d="M' + T0.join(',') + ' L' + T1.join(',') + '"/>' +
    '<path class="wb-water wb-draw" pathLength="1" d="M' + VAART + ',-1100 V1000"/>' +
    '<text class="wb-label w" transform="translate(' + (VAART - 16) + ' -620) rotate(90)" text-anchor="middle">vaart</text>' +
    /* wegen: eerst een donkere rand, dan het wegdek */
    '<path class="wb-road-edge" d="M-1500,0 H900 M0,-1100 V0"/>' +
    '<path class="wb-road wb-draw" pathLength="1" d="M-1500,0 H900"/>' +
    '<path class="wb-road wb-draw" pathLength="1" d="M0,-1100 V0"/>' +
    /* oprit en pad langs de stal */
    '<path class="wb-path wb-draw" pathLength="1" d="' + line([[985, 600], [1010, 640]]) + ' L' + I(1010, 640)[0] + ',-10 M' + I(770, 480).join(',') + ' L' + I(655, 395).join(',') + '"/>' +
    /* paddock naast de weide (alleen omheining) */
    '<path class="wb-fence wb-draw" pathLength="1" d="' + line(PADDOCK) + ' Z"/>' +
    /* zones */
    zone(3, 'z3', WEIDE, 'wbStripe') +
    /* rijbak: rechthoek van 40 × 20 m, precies in het blok tussen weide, erf en bomenstrook */
    '<g class="wb-zone" data-zone="2"><polygon class="wb-zshape z2" points="' + RB + '"/>' +
    '<polygon class="wb-over" fill="url(#wbDots)" points="' + RB + '"/>' +
    '<path class="wb-fence wb-draw" pathLength="1" d="M' + RB.replace(/ /g, ' L') + ' Z"/></g>' +
    /* gebouwen: boerderij (eigenaren), stal, kantine, schuurtjes */
    bldI(898, 515, 65, 130, 'wb-house') +
    bldI(955, 592, 40, 38, 'wb-house') +
    bldI(940, 440, 22, 22, 'wb-roof2') + bldI(950, 492, 22, 30, 'wb-roof2') +
    bldI(670, 442, 26, 44, 'wb-roof2') +
    '<g class="wb-zone" data-zone="1">' + bldI(832, 378, 50, 76, 'wb-zshape z1') + '</g>' +
    '<g class="wb-zone" data-zone="4">' + bldI(833, 520, 38, 38, 'wb-zshape z4') + '</g>' +
    /* bomen: twee rijen langs de weg, een brede strook langs de weide, langs de zijweg en de vaart, een bosje */
    '<g class="wb-trees">' +
    rowU(-36, -200, 900, 3, nearCross) + rowU(-36, -1500, TU - 20, 30) + rowU(36, -1500, 900, 60, nearCross) +
    belt() +
    rowV(32, -1100, -44, 120) + rowV(-28, -1100, -44, 160) + rowV(VAART - 30, -1100, -400, 200) +
    rowV(VAART + 28, 50, 1000, 240) + rowV(VAART - 30, 50, 1000, 280) +
    wood(60, 260, -900, -330, 320) +
    treesAt([[790, 690], [815, 610], [760, 610], [880, 640], [915, 660], [1030, 600], [700, 560], [660, 520]], 420) + '</g>' +
    /* paarden in de wei */
    '<g class="wb-horses">' +
    horse('', 9, 5, 46, [[380, 720], [470, 650], [560, 700], [600, 800], [520, 880], [430, 840]]) +
    horse(' h2', 8, 4.5, 58, [[450, 800], [520, 740], [620, 790], [560, 860], [470, 880]]) +
    '</g>' +
    '</g>' +
    /* markers */
    (function () {
      function mk(n, x, y) { var c = I(x, y); return marker(n, c[0], c[1]); }
      return mk(3, 470, 790) + marker(2, -452, -152) + mk(1, 832, 378) + mk(4, 833, 520);
    })() +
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
