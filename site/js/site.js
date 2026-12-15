// Site behaviour: mobile menu, Wix-style mobile zoom, videos of the visible layout, slider galleries, lightboxes.
(function () {
  var doc = document, root = doc.documentElement;

  // ---- mobile menu ----
  var burger = doc.querySelector('.burger'), close = doc.querySelector('.nav-close');
  if (burger && close) {
    var setMenu = function (open) {
      doc.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      (open ? close : burger).focus();
    };
    burger.addEventListener('click', function () { setMenu(true); });
    close.addEventListener('click', function () { setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && doc.body.classList.contains('menu-open')) setMenu(false); });
  }
  // phone menu: the arrow next to Games shows the game pages (open from the start on a game page)
  doc.querySelectorAll('.sub-toggle').forEach(function (t) {
    var li = t.parentNode;
    function setSub(open) { li.classList.toggle('open', open); t.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    t.addEventListener('click', function () { setSub(!li.classList.contains('open')); });
    if (li.querySelector('.sub a[aria-current="page"]')) setSub(true);
  });

  // ---- generated pages: the 320 px mobile canvas is zoomed to the screen width (as Wix does);
  //      only videos of the visible layout get their source, so hidden ones never download ----
  var mq = window.matchMedia('(max-width: 999px)');
  // phone: a video loads and plays only while it is (nearly) on screen, and pauses when it leaves (saves data and battery);
  // iOS plays a video inline without a tap only when it is muted and playsinline. If autoplay is refused anyway (Low Power
  // Mode, data saver), a play button appears over the video.
  var vio = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (e.isIntersecting) playVideo(v); else if (v.getAttribute('src') && !v.paused) v.pause(); });
  }, { rootMargin: '200px 0px' }) : null;
  function playVideo(v) {
    if (!v.getAttribute('src')) v.src = v.getAttribute('data-src');
    if (!v.autoplay) return;
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    var p = v.play(); if (p && p.then) p.then(function () { if (v._pb) { v._pb.remove(); v._pb = null; } }, function () { if (mq.matches) playButton(v); });
  }
  function playButton(v) {
    if (v._pb) return;
    var b = doc.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Play video');
    if (v.classList.contains('n')) { b.className = 'n vplay'; b.setAttribute('style', v.getAttribute('style')); v.parentNode.insertBefore(b, v.nextSibling); }
    else { b.className = 'vplay'; v.parentNode.appendChild(b); }
    b.addEventListener('click', function () { var p = v.play(); if (p && p.then) p.then(function () { b.remove(); v._pb = null; }, function () {}); else { b.remove(); v._pb = null; } });
    v._pb = b;
  }
  function layout() {
    root.style.setProperty('--z', Math.min(window.innerWidth, 999) / 320);
    var vis = mq.matches ? '.lay-m' : '.lay-d';
    // hand-built pages (POLDERS): the video, one element for both layouts, loads like the others: on a phone only near the screen
    doc.querySelectorAll('main:not(.gen) video[data-src]').forEach(function (v) {
      if (mq.matches && vio) { if (!v._io) { v._io = true; vio.observe(v); } return; }
      if (!v.getAttribute('src')) { v.src = v.getAttribute('data-src'); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
    doc.querySelectorAll(vis + ' video[data-src]').forEach(function (v) {
      if (mq.matches && vio) { if (!v._io) { v._io = true; vio.observe(v); } return; }
      if (!v.getAttribute('src')) { v.src = v.getAttribute('data-src'); if (v.autoplay) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
    });
    doc.querySelectorAll('.lb-box').forEach(function (b) {
      var w = parseFloat(b.style.width) || 1, h = parseFloat(b.style.height) || 1;
      // phone: a wide desktop lightbox becomes a column (css .lb-stack) instead of being shrunk to unreadable size
      var stack = mq.matches && w > 700;
      b.classList.toggle('lb-stack', stack);
      b.style.setProperty('--lbz', stack ? 1 : Math.min(1, (window.innerWidth - 16) / w, (window.innerHeight - 70) / h));
    });
  }
  layout();
  window.addEventListener('resize', layout);

  // ---- videos whose sound matters (Audio Design): they start muted (browsers only autoplay muted video); a button turns the
  //      sound on and off. Turning it on is a tap/click, which every browser (iOS included) accepts for playing with sound. ----
  doc.querySelectorAll('video[data-sound]').forEach(function (v) {
    var w = doc.createElement('div'), b = doc.createElement('button');
    w.className = 'n vsnd';
    ['--x', '--y', '--w', '--h'].forEach(function (k) { w.style.setProperty(k, v.style.getPropertyValue(k)); });
    b.type = 'button'; b.className = 'vsnd-b'; b.setAttribute('aria-pressed', 'false'); b.textContent = 'Sound on';
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!v.getAttribute('src') && v.getAttribute('data-src')) v.src = v.getAttribute('data-src');
      var on = v.muted;
      v.muted = !on; v.defaultMuted = !on;
      if (on) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      b.textContent = on ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    w.appendChild(b); v.parentNode.insertBefore(w, v.nextSibling);
  });
  // ---- Before/After pictures on phones (.ba, built by the generator): a tap switches the picture, the caption follows ----
  doc.querySelectorAll('.ba').forEach(function (b) {
    function flip() { var on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    b.addEventListener('click', flip);
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  });
  // ---- slider galleries ----
  doc.querySelectorAll('.gal.slider').forEach(function (g) {
    var inner = g.querySelector('.gal-in');
    // an arrow brings the next picture that is not yet completely in view to the left edge (Next), or the picture before the
    // first complete one (Previous): every picture can be seen whole, whatever its width
    function step(dir) {
      var ir = inner.getBoundingClientRect(), f = inner.clientWidth / (ir.width || 1), sl = inner.scrollLeft, target = null;
      var items = [].slice.call(g.querySelectorAll('.gi')).map(function (e) { var r = e.getBoundingClientRect(); return { l: sl + (r.left - ir.left) * f, r: sl + (r.right - ir.left) * f }; });
      // mosaics are not in left-to-right order: take the nearest picture by position
      if (dir > 0) { for (var i = 0; i < items.length; i++) if (items[i].l > sl + 1 && items[i].r > sl + inner.clientWidth + 1 && (target === null || items[i].l < target)) target = items[i].l; }
      else { for (var k = 0; k < items.length; k++) if (items[k].l < sl - 1 && (target === null || items[k].l > target)) target = items[k].l; }
      if (target === null) target = dir > 0 ? inner.scrollWidth : 0;
      inner.scrollTo({ left: target, behavior: 'smooth' });
    }
    g.querySelector('.gal-prev').addEventListener('click', function () { step(-1); });
    g.querySelector('.gal-next').addEventListener('click', function () { step(1); });
  });

  // ---- lightboxes (Wix popups) ----
  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-popup]');
    if (!t) return;
    var d = doc.getElementById('lb-' + t.getAttribute('data-popup'));
    if (!d || !d.showModal) return;
    e.preventDefault();
    layout();
    d.showModal();
  });
  doc.querySelectorAll('dialog.lb').forEach(function (d) {
    d.querySelector('.lb-x').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });   // click on the backdrop
  });
  doc.querySelectorAll('.lbs').forEach(function (s) {
    var imgs = s.querySelectorAll('img'), i = 0, count = s.querySelector('.lbs-count');
    function show(n) {
      imgs[i].hidden = true; i = (n + imgs.length) % imgs.length; imgs[i].hidden = false;
      if (count) count.textContent = (i + 1) + '/' + imgs.length;
    }
    if (imgs.length < 2) { s.querySelectorAll('button').forEach(function (b) { b.hidden = true; }); return; }
    s.querySelector('.lbs-prev').addEventListener('click', function () { show(i - 1); });
    s.querySelector('.lbs-next').addEventListener('click', function () { show(i + 1); });
  });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---- Wix page anchors (games/#environmentart …): both layers carry a marker; the page scrolls vertically to the one in the
  //      visible layer, just below the sticky header (as Wix does). Only the window scrolls: no horizontal movement. ----
  function findAnchor(name) {
    var lay = doc.querySelector(matchMedia('(max-width: 999px)').matches ? '.lay-m' : '.lay-d');
    return lay && lay.querySelector('[data-anchor="' + name.replace(/"/g, '') + '"]');
  }
  function goAnchor(smooth) {
    var h = decodeURIComponent(location.hash.slice(1)), a = h && findAnchor(h); if (!a) return;
    var hd = doc.querySelector('.site-header'), off = hd && getComputedStyle(hd).position === 'sticky' ? hd.offsetHeight : 0;
    var y = Math.max(0, Math.round(a.getBoundingClientRect().top + window.scrollY - off));
    window.scrollTo({ top: y, left: window.scrollX, behavior: smooth === true && !reduceMotion.matches ? 'smooth' : 'auto' });
  }
  // a link to an anchor on this page: scroll there smoothly (also when the same link is clicked twice)
  doc.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('a[href*="#"]');
    if (!l || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || l.target === '_blank' || l.hasAttribute('data-popup')) return;
    var u = new URL(l.href, location.href), path = function (p) { return p.replace(/index\.html$/, '').replace(/\/?$/, '/'); };
    if (u.origin !== location.origin || path(u.pathname) !== path(location.pathname) || u.hash.length < 2 || !findAnchor(decodeURIComponent(u.hash.slice(1)))) return;
    e.preventDefault();
    if (location.hash !== u.hash) history.pushState(null, '', u.hash);
    goAnchor(true);
  });
  window.addEventListener('hashchange', function () { goAnchor(true); });
  if (location.hash) window.addEventListener('load', function () { setTimeout(goAnchor, 50); });
  function num(el, v) { return parseFloat(el.style.getPropertyValue(v)) || 0; }
  function deg(el) { return parseFloat(el.style.rotate) || 0; }
  // zoom factor of a layer (the mobile canvas is CSS-zoomed): screen px per layer px
  function zoomOf(el) {
    var lay = el.closest('.lay'); if (!lay || !lay.offsetWidth) return 1;
    return lay.getBoundingClientRect().width / lay.offsetWidth || parseFloat(getComputedStyle(lay).zoom) || 1;
  }

  // ---- Sketchbook collages (Wix Freestyle gallery): every picture can be dragged within its own collage and stays where it is
  //      dropped; the grabbed picture comes to the front. A click (or tap) without dragging opens the picture large.
  //      A drag starts once the pointer or finger moves 5 px; a click or tap without moving opens the picture. ----
  var fsTop = 100, viewer = null, viewerFrom = null;
  // shared large view (Sketchbook pictures, Photography photos): whole picture, original aspect ratio, as large as the screen allows
  function openViewer(img, src) {
    if (!viewer) {
      viewer = doc.createElement('dialog'); viewer.className = 'fsv'; viewer.setAttribute('aria-label', 'Picture');
      viewer.innerHTML = '<button class="fsv-x" type="button" aria-label="Close">&times;</button><img alt="">';
      doc.body.appendChild(viewer);
      viewer.querySelector('.fsv-x').addEventListener('click', function () { viewer.close(); });
      // a click anywhere but on the picture (the dark backdrop) closes it; Escape closes it natively
      viewer.addEventListener('click', function (e) { if (e.target !== viewer.querySelector('img')) viewer.close(); });
      viewer.addEventListener('close', function () { if (viewerFrom) viewerFrom.focus({ preventScroll: true }); });
    }
    viewerFrom = img;
    var big = viewer.querySelector('img');
    big.src = img.currentSrc || img.src;   // shown at once; a sharper copy replaces it when it has loaded
    if (src) { var hi = new Image(); hi.onload = function () { if (viewerFrom === img && viewer.open) big.src = src; }; hi.src = src; }
    viewer.showModal();
  }
  // ---- Photography: photos grow slightly on hover (CSS) and open large on a click or tap. A photo on an outer edge of the grid
  //      grows inwards, so nothing is cut off. ----
  doc.querySelectorAll('.gal.zoom').forEach(function (g) {
    var imgs = g.querySelectorAll('img.gi'), tw = 0, th = 0;
    function box(i) { var s = i.style, l = parseFloat(s.left) || 0, t = parseFloat(s.top) || 0; return [l, t, l + (parseFloat(s.width) || 0), t + (parseFloat(s.height) || 0)]; }
    imgs.forEach(function (i) { var b = box(i); tw = Math.max(tw, b[2]); th = Math.max(th, b[3]); });
    imgs.forEach(function (img) {
      var bx = box(img), l = bx[0], t = bx[1], r = bx[2], b = bx[3];
      img.style.transformOrigin = (l < 1 ? '0%' : r > tw - 1 ? '100%' : '50%') + ' ' + (t < 1 ? '0%' : b > th - 1 ? '100%' : '50%');
      img.tabIndex = 0; img.setAttribute('role', 'button'); img.setAttribute('aria-label', 'Open photo');
      img.addEventListener('click', function () { openViewer(img, img.getAttribute('data-full')); });
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(img, img.getAttribute('data-full')); } });
    });
  });
  // a picture that is picked up goes on top of the others; the stacking numbers are renumbered from 11 in the same order, so
  // they stay below the sticky header and its phone menu (z-index 50) however often pictures are moved (owner, 14 Dec 2026:
  // the count started at 100 and pictures ended up over the menu)
  function restack(img) {
    var lay = img.closest('.lay') || doc;
    [].slice.call(lay.querySelectorAll('.fs img')).filter(function (i) { return i.style.zIndex; })
      .sort(function (a, b) { return a.style.zIndex - b.style.zIndex; })
      .forEach(function (i, k) { i.style.zIndex = 11 + k; });
  }
  doc.querySelectorAll('.fs img').forEach(function (img) {
    img.draggable = false;
    img.tabIndex = 0; img.setAttribute('role', 'button'); img.setAttribute('aria-label', 'Sketch: open large');
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(img); } });
    img.addEventListener('contextmenu', function (e) { if (img.classList.contains('dragging') || timer) e.preventDefault(); });
    var start = null, timer = null, moved = false, home = null;
    // limits: the picture's (rotated) outline stays inside its own collage; a picture Wix placed partly outside may go back
    // to where it started but no further
    function limits() {
      var fs = img.parentNode, W = num(fs, '--w') || fs.offsetWidth, H = num(fs, '--h') || fs.offsetHeight;
      var w = parseFloat(img.style.width) || img.offsetWidth, h = parseFloat(img.style.height) || img.offsetHeight, a = deg(img) * Math.PI / 180;
      var hw = (Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))) / 2, hh = (Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a))) / 2;
      if (!home) home = { x: (parseFloat(img.style.left) || 0) + w / 2, y: (parseFloat(img.style.top) || 0) + h / 2 };
      return { x0: Math.min(hw, home.x), x1: Math.max(W - hw, home.x), y0: Math.min(hh, home.y), y1: Math.max(H - hh, home.y), w: w, h: h };
    }
    function begin(x, y) {
      start = { x: x, y: y, l: parseFloat(img.style.left) || 0, t: parseFloat(img.style.top) || 0, z: zoomOf(img), lim: limits() };
      moved = false; img.style.zIndex = ++fsTop; restack(img);
    }
    function move(x, y) {
      if (!start) return;
      var dx = (x - start.x) / start.z, dy = (y - start.y) / start.z;
      if (!moved) { if (Math.abs(dx) + Math.abs(dy) < 5 / start.z) return; moved = true; img.classList.add('dragging'); }
      var L = start.lim, cx = Math.min(L.x1, Math.max(L.x0, start.l + dx + L.w / 2)), cy = Math.min(L.y1, Math.max(L.y0, start.t + dy + L.h / 2));
      img.style.left = (cx - L.w / 2) + 'px'; img.style.top = (cy - L.h / 2) + 'px';
    }
    function end(open) {
      clearTimeout(timer); timer = null;
      var wasDrag = moved; start = null; moved = false; img.classList.remove('dragging');
      if (open && !wasDrag) openViewer(img);
    }
    // mouse / pen
    img.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      e.preventDefault(); img.setPointerCapture(e.pointerId); begin(e.clientX, e.clientY);
    });
    img.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') move(e.clientX, e.clientY); });
    img.addEventListener('pointerup', function (e) { if (e.pointerType !== 'touch' && start) end(true); });
    img.addEventListener('lostpointercapture', function (e) { if (e.pointerType !== 'touch' && start) end(false); });
    // touch (owner, 8 Dec 2026: no more long press): a finger on a picture drags it as soon as it moves (css touch-action:none
    // on the pictures, so the page does not scroll); a tap without moving opens the picture. A swipe that starts beside the
    // pictures scrolls the page as usual.
    img._touch = {
      start: function (t) { begin(t.clientX, t.clientY); },
      move: function (e, p) { if (start) { if (e.cancelable) e.preventDefault(); move(p.clientX, p.clientY); } },
      end: function (e) {
        if (!start) return;
        var tap = !moved; end(false);
        if (tap) { if (e.cancelable) e.preventDefault(); openViewer(img); }   // preventDefault: no emulated mouse click afterwards
      },
      cancel: function () { end(false); }
    };
  });
  // touch is handled per collage: the picture under the finger is the one drawn on top at that point (the browser's own touch
  // target can be a neighbouring rotated picture whose box overlaps the point)
  doc.querySelectorAll('.fs').forEach(function (fs) {
    var cur = null;
    fs.addEventListener('touchstart', function (e) {
      if (cur) { cur.cancel(); cur = null; }
      if (e.touches.length !== 1) return;
      var t = e.touches[0], hit = doc.elementFromPoint(t.clientX, t.clientY);
      if (!hit || hit.parentNode !== fs || !hit._touch) return;
      cur = hit._touch; cur.start(t);
    }, { passive: true });
    fs.addEventListener('touchmove', function (e) { if (cur) cur.move(e, e.touches[0]); }, { passive: false });
    fs.addEventListener('touchend', function (e) { if (cur) { var c = cur; cur = null; c.end(e); } });
    fs.addEventListener('touchcancel', function () { if (cur) { cur.cancel(); cur = null; } });
  });

  // ---- texts: substitute fonts can be wider than Wix's. One-line texts (.t1) and words wider than their box are shrunk
  //      (via --k) to the original box width ----
  function fitLines() {
    doc.documentElement.classList.add('fitting');   // icons after a text (.ig-l) do not count
    doc.querySelectorAll('.lay .t, .lb .t').forEach(function (el) {
      el.style.removeProperty('--k');
      var w = el.clientWidth, cw = el.scrollWidth;
      if (!w || cw <= w + 1) return;
      var k = parseFloat(getComputedStyle(el).getPropertyValue('--k')) || 1;
      el.style.setProperty('--k', (k * w / cw).toFixed(4));
    });
    doc.documentElement.classList.remove('fitting');
  }
  // buttons (labels in a substitute font): shrink font size and letter spacing until the label fits the button
  function fitButtons() {
    doc.querySelectorAll('.lay .btn').forEach(function (el) {
      if (!el.dataset.fs) { var cs = getComputedStyle(el); el.dataset.fs = parseFloat(cs.fontSize); el.dataset.ls = parseFloat(cs.letterSpacing) || 0; }
      el.style.fontSize = el.dataset.fs + 'px'; el.style.letterSpacing = el.dataset.ls + 'px';
      var inner = el.clientWidth - 8; if (inner <= 0) return;
      var range = doc.createRange(); range.selectNodeContents(el);
      var w = range.getBoundingClientRect().width / ((el.getBoundingClientRect().width / el.offsetWidth) || 1);
      if (w <= inner) return;
      var f = inner / w;
      el.style.fontSize = (el.dataset.fs * f).toFixed(2) + 'px'; el.style.letterSpacing = (el.dataset.ls * f).toFixed(2) + 'px';
    });
  }
  function fitAll() { fitLines(); fitButtons(); }
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fitAll); else fitAll();
  var fitT; window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(fitAll, 150); });

  // ---- Wix hover boxes: a transparent zone (.hgz) over each box swaps the whole group to its hover state:
  //      .hov parts appear, .hov-out parts (the regular state) disappear. Touch: tap shows it (and hides the others). ----
  // A transform G around point p (layer px) applied to element el as its CSS 'transform', on top of the element's own
  // translate/rotate/scale (hover values when it moves on hover) and its base transform (mirroring): X = P^-1 * G' * P
  function aroundPoint(el, px, py, g, hover) {
    var w = num(el, '--w') || el.offsetWidth, h = num(el, '--h') || el.offsetHeight;
    var cx = num(el, '--x') + w / 2, cy = num(el, '--y') + h / 2;
    var hv = hover && el.classList.contains('hvt');
    var P = new DOMMatrix().translate(hv ? num(el, '--hx') : 0, hv ? num(el, '--hy') : 0).rotate(hv ? num(el, '--hr') : deg(el)).scale(hv ? (num(el, '--hs') || 1) : 1);
    var dx = px - cx, dy = py - cy;
    var G = new DOMMatrix().translate(dx + (g.x || 0), dy + (g.y || 0)).rotate(g.r || 0).scale(g.s || 1).translate(-dx, -dy);
    return P.inverse().multiply(G).multiply(P).toString();
  }
  doc.querySelectorAll('.hgz').forEach(function (el) {
    var layer = el.closest('.lay') || doc, g = el.getAttribute('data-hg');
    var bt = el.dataset.bt && el.dataset.bt.split(',').map(Number), bp = el.dataset.bp && el.dataset.bp.split(',').map(Number);
    function set(on) {
      layer.querySelectorAll('[data-hg="' + g + '"]').forEach(function (h) {
        h.classList.toggle('on', on);
        // the whole box moves (Illustration: tilts and grows a little), around the box's centre
        if (bt && h !== el) {
          if (h.dataset.t0 === undefined) h.dataset.t0 = h.style.transform || '';
          h.style.transform = on ? aroundPoint(h, num(el, '--x') + bp[0], num(el, '--y') + bp[1], { x: bt[0], y: bt[1], s: bt[2], r: bt[3] }, true) + ' ' + h.dataset.t0 : h.dataset.t0;
        }
      });
    }
    el.addEventListener('mouseenter', function () { set(true); });
    el.addEventListener('mouseleave', function () { set(false); });
    el.addEventListener('touchstart', function () {
      layer.querySelectorAll('.on[data-hg]').forEach(function (h) { if (h.getAttribute('data-hg') !== g) h.classList.remove('on'); });
      set(true);
    }, { passive: true });
  });

  // ---- Games title (Wix "SkewMouse", inverted, 80 px): the title moves away from the mouse and leans with it. The pointer
  //      position is measured from the title's centre and normalised to the distance to the window edge; the numbers were
  //      measured on the live Wix page (3 Dec 2026). Touch: a tap on the title gives the same nudge, which then settles. ----
  var skewGroups = {};
  doc.querySelectorAll('[data-mouse="skew"]').forEach(function (el) {
    var key = (el.closest('.lay') ? el.closest('.lay').className : '') + '|' + el.dataset.mg;
    (skewGroups[key] = skewGroups[key] || []).push(el);
  });
  function skewCentre(els) {   // viewport centre of the untransformed group
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    els.forEach(function (e) { var t = e.style.transform; e.style.transform = 'none'; var r = e.getBoundingClientRect(); e.style.transform = t;
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, ok: x1 > x0 };
  }
  function skewTo(els, mx, my) {
    var c = skewCentre(els); if (!c.ok) return;
    var vw = window.innerWidth, vh = window.innerHeight, d = +els[0].dataset.md || 80, inv = +els[0].dataset.mi || 1;
    var px = Math.max(-1, Math.min(1, (mx - c.x) / Math.max(c.x, vw - c.x, 1))), py = Math.max(-1, Math.min(1, (my - c.y) / Math.max(c.y, vh - c.y, 1)));
    var sx = -inv * px * (6.2 - 24.9 * py - 2.4 * py * py), sy = inv * 23 * px * py, z = zoomOf(els[0]);
    els.forEach(function (e) {
      var r = e.getBoundingClientRect(), t = e.style.transform;   // transform-origin: the group centre, in the element's own px
      e.style.transform = 'none'; r = e.getBoundingClientRect(); e.style.transform = t;
      e.style.transformOrigin = ((c.x - r.left) / z) + 'px ' + ((c.y - r.top) / z) + 'px';
      e.style.transform = 'translate(' + (inv * d * px / z) + 'px,' + (inv * d * py / z) + 'px) skew(' + sx + 'deg,' + sy + 'deg)';
    });
  }
  function visibleGroups(map) { var vis = mq.matches ? 'lay-m' : 'lay-d'; return Object.keys(map).filter(function (k) { return k.indexOf(vis) >= 0; }).map(function (k) { return map[k]; }); }
  if (Object.keys(skewGroups).length && !reduceMotion.matches) {
    var skewQ = null;
    doc.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var x = e.clientX, y = e.clientY;
      if (!skewQ) requestAnimationFrame(function () { skewQ = null; visibleGroups(skewGroups).forEach(function (g) { skewTo(g, x, y); }); });
      skewQ = true;
    });
    Object.keys(skewGroups).forEach(function (k) {
      var els = skewGroups[k], back = null;
      els.forEach(function (e) {
        e.addEventListener('pointerdown', function (ev) {
          if (ev.pointerType !== 'touch') return;
          skewTo(els, ev.clientX, ev.clientY); clearTimeout(back);
          back = setTimeout(function () { els.forEach(function (x) { x.style.transform = ''; }); }, 450);
        });
      });
    });
  }

  // ---- Photography filmstrips (Wix "ParallaxScroll", range continuous): a strip moves by speed x half the window height
  //      while it crosses the window, the way Wix computes it (measured on the live page). They stay under later sections. ----
  var pxGroups = {};
  doc.querySelectorAll('[data-px]').forEach(function (el) {
    var key = (el.closest('.lay') ? el.closest('.lay').className : '') + '|' + el.dataset.pxg;
    (pxGroups[key] = pxGroups[key] || []).push(el);
  });
  var pxMeta = null;
  function pxMeasure() {
    pxMeta = visibleGroups(pxGroups).map(function (els) {
      var y0 = 1e9, y1 = -1e9;
      els.forEach(function (e) { e.style.translate = ''; var r = e.getBoundingClientRect(); y0 = Math.min(y0, r.top + window.scrollY); y1 = Math.max(y1, r.bottom + window.scrollY); });
      return { els: els, top: y0, h: y1 - y0, speed: +els[0].dataset.px, z: zoomOf(els[0]) };
    });
  }
  function pxAt(g, s, vh) {
    var D = g.h + vh + g.speed * vh, s0 = g.top - vh - g.speed * vh / 2;
    var p = Math.max(0, Math.min(1, (s - s0) / D)); return g.speed * vh * (p - 0.5);
  }
  function pxUpdate() {
    if (!pxMeta) pxMeasure();
    var vh = window.innerHeight, s = window.scrollY;
    pxMeta.forEach(function (g) { var ty = pxAt(g, s, vh) - pxAt(g, 0, vh);   // the layout already shows the strips as at the top of the page
      g.els.forEach(function (e) { e.style.translate = '0 ' + (ty / g.z).toFixed(2) + 'px'; }); });
  }
  if (Object.keys(pxGroups).length && !reduceMotion.matches) {
    var pxQ = false;
    window.addEventListener('scroll', function () { if (!pxQ) { pxQ = true; requestAnimationFrame(function () { pxQ = false; pxUpdate(); }); } }, { passive: true });
    window.addEventListener('resize', function () { pxMeta = null; pxUpdate(); });
    window.addEventListener('load', function () { pxMeta = null; pxUpdate(); });
    pxUpdate();
  }

  // ---- Gallery: a framed artwork rocks gently when the pointer reaches it (or on a tap), like a picture nudged on its nail.
  //      The frame (.frm) and the pictures inside it are moved into one container (.frm-g) and only that container turns,
  //      around a point just above the frame, so frame and artwork always move as one object (desktop and phone) ----
  if (!reduceMotion.matches) doc.querySelectorAll('.frm').forEach(function (frm) {
    var box = frm.parentNode; if (!frm.closest('.lay')) return;
    var fw = num(frm, '--w'), fh = num(frm, '--h'), fx = num(frm, '--x'), fy = num(frm, '--y'), a = deg(frm) * Math.PI / 180;
    var W = Math.abs(fw * Math.cos(a)) + Math.abs(fh * Math.sin(a)), H = Math.abs(fw * Math.sin(a)) + Math.abs(fh * Math.cos(a));
    var cx = fx + fw / 2, cy = fy + fh / 2, nail = { x: cx, y: cy - H / 2 - 8 };
    // the artwork and its backing: elements beside the frame (same parent) whose centre lies inside the frame's outline
    var parts = [frm];
    box.querySelectorAll(':scope > .n:not(.f):not(.frm)').forEach(function (e) {
      var ex = num(e, '--x') + num(e, '--w') / 2, ey = num(e, '--y') + num(e, '--h') / 2;
      if (Math.abs(ex - cx) < W / 2 && Math.abs(ey - cy) < H / 2) parts.push(e);
    });
    parts.sort(function (p, q) { return p.compareDocumentPosition(q) & 4 ? -1 : 1; });   // document order keeps the stacking
    var g = doc.createElement('div'); g.className = 'frm-g';
    box.insertBefore(g, parts[0]); parts.forEach(function (e) { g.appendChild(e); });
    // same box as the parent, so the parts keep their places; the turning point in the parent's coordinates
    g.style.transformOrigin = (box.classList.contains('lay-d') ? 'calc(50% + ' + nail.x + 'px)' : nail.x + 'px') + ' ' + nail.y + 'px';
    var busy = false, steps = [[0, 0], [0.16, 2.2], [0.36, -1.6], [0.55, 1], [0.72, -0.5], [0.87, 0.2], [1, 0]];
    function wobble() {
      if (busy) return; busy = true;
      var an = g.animate(steps.map(function (s) { return { offset: s[0], easing: 'ease-in-out', transform: 'rotate(' + s[1] + 'deg)' }; }), { duration: 1300 });
      an.onfinish = an.oncancel = function () { busy = false; };
    }
    parts.forEach(function (e) {
      e.addEventListener('pointerenter', function (ev) { if (ev.pointerType !== 'touch') wobble(); });
      e.addEventListener('pointerdown', function (ev) { if (ev.pointerType === 'touch') wobble(); });
    });
  });

  // ---- footer: "Copy e-mail address" (for visitors without an e-mail app; E-MAIL ME is a plain label) ----
  doc.querySelectorAll('.ft-copy').forEach(function (b) {
    var label = b.textContent, t;
    function done(ok) {
      b.textContent = ok ? 'Copied!' : 'Select the address above to copy it';
      clearTimeout(t); t = setTimeout(function () { b.textContent = label; }, 2500);
    }
    function fallback(text) {   // older browsers / no clipboard permission: copy via a selected text field
      var f = doc.createElement('textarea'); f.value = text; f.setAttribute('readonly', ''); f.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      doc.body.appendChild(f); f.select(); var ok = false; try { ok = doc.execCommand('copy'); } catch (x) { } doc.body.removeChild(f); return ok;
    }
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallback(text)); });
      else done(fallback(text));
    });
  });
})();