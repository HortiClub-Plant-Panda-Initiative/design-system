/* Batch 2 decision demos. Plain JS, no libraries. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* menus: [data-menu] */
  $$('[data-menu]').forEach(function (w) {
    var btn = $('[data-menu-btn]', w), label = $('[data-menu-label]', w);
    btn.addEventListener('click', function (e) { e.stopPropagation(); var o = w.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
    $$('.mi[role=menuitemradio]', w).forEach(function (it) {
      it.addEventListener('click', function () {
        $$('.mi[role=menuitemradio]', w).forEach(function (x) { x.setAttribute('aria-checked', x === it); });
        if (label) label.textContent = it.getAttribute('data-v');
        w.classList.remove('open'); btn.setAttribute('aria-expanded', false);
      });
    });
  });
  document.addEventListener('click', function () { $$('[data-menu].open').forEach(function (w) { w.classList.remove('open'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { $$('[data-menu].open').forEach(function (w) { w.classList.remove('open'); }); $$('.frame.open').forEach(function (f) { f.classList.remove('open'); }); } });

  /* frames: open and close dialogs and sheets */
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { b.closest('.frame').classList.add('open'); }); });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { b.closest('.frame').classList.remove('open'); }); });
  $$('.frame > .scrim').forEach(function (s) { s.addEventListener('click', function () { s.closest('.frame').classList.remove('open'); }); });

  /* toasts */
  $$('[data-toast]').forEach(function (b) {
    var f = b.closest('.frame'), t = $('.toast', f), bn = $('.bnr', f);
    b.addEventListener('click', function () {
      var el = t || bn; if (!el) return;
      el.classList.add('on'); clearTimeout(el._t);
      if (t) el._t = setTimeout(function () { el.classList.remove('on'); }, 3600);
    });
    $$('[data-toast-close]', f).forEach(function (c) { c.addEventListener('click', function () { (t || bn).classList.remove('on'); }); });
  });

  /* add to cart: data-cart="inplace|fly|stepper" */
  $$('[data-cart]').forEach(function (f) {
    var mode = f.getAttribute('data-cart'), badge = $('.badge', f), cart = $('.cartbtn', f), n = 0, btn = $('.addbtn', f), box = $('[data-prod]', f);
    function show() { badge.textContent = n; badge.style.display = n ? 'grid' : 'none'; badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
    badge.style.display = 'none';
    var cnt = $('.stepper span', f);
    btn.addEventListener('click', function () {
      if (mode === 'inplace') {
        n++; show(); btn.classList.add('added'); clearTimeout(btn._t); btn._t = setTimeout(function () { btn.classList.remove('added'); }, 1800);
      } else if (mode === 'fly') {
        var fr = f.getBoundingClientRect(), b = btn.getBoundingClientRect(), c = cart.getBoundingClientRect();
        var d = document.createElement('div'); d.className = 'fly';
        d.style.left = (b.left - fr.left + b.width / 2 - 9) + 'px'; d.style.top = (b.top - fr.top + b.height / 2 - 9) + 'px';
        f.appendChild(d); void d.offsetWidth;
        d.style.transform = 'translate(' + (c.left - b.left - b.width / 2 + c.width / 2) + 'px,' + (c.top - b.top - b.height / 2 + c.height / 2) + 'px) scale(.5)';
        d.style.opacity = '.4';
        setTimeout(function () { d.remove(); n++; show(); }, 640);
      } else {
        n = 1; box.classList.add('has-step'); cnt.textContent = 1; show();
      }
    });
    if (mode === 'stepper') {
      $$('.stepper button', f).forEach(function (s, i) {
        s.addEventListener('click', function () {
          n += i === 0 ? -1 : 1; if (n <= 0) { n = 0; box.classList.remove('has-step'); badge.style.display = 'none'; return; }
          cnt.textContent = n; show();
        });
      });
    }
    var rs = $('[data-reset]', f);
    if (rs) rs.addEventListener('click', function () { n = 0; badge.style.display = 'none'; if (box) box.classList.remove('has-step'); btn.classList.remove('added'); });
  });

  /* quick add on plant card */
  $$('[data-qa]').forEach(function (q) {
    var n = 0, cnt = $('.stepper span', q), add = $('.addq', q);
    add.addEventListener('click', function () { n = 1; cnt.textContent = n; q.classList.add('has-step'); });
    $$('.stepper button', q).forEach(function (s, i) {
      s.addEventListener('click', function () { n += i === 0 ? -1 : 1; if (n <= 0) { q.classList.remove('has-step'); return; } cnt.textContent = n; });
    });
  });
  $$('[data-size]').forEach(function (c) {
    $('.choose', c).addEventListener('click', function () { c.classList.toggle('open-sz'); });
    $$('.opts-size .chip', c).forEach(function (ch) { ch.addEventListener('click', function () { $$('.opts-size .chip', c).forEach(function (x) { x.classList.remove('on'); }); ch.classList.add('on'); }); });
  });

  /* route transitions */
  $$('[data-rt]').forEach(function (f) {
    var pb = $('.pb', f);
    function go(v) {
      $$('[data-scr]', f).forEach(function (s) { s.classList.toggle('off', s.getAttribute('data-scr') !== v); });
      if (pb) { pb.classList.remove('go'); void pb.offsetWidth; pb.classList.add('go'); }
    }
    $$('[data-go]', f).forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-go')); }); });
  });

  /* scroll reveal */
  $$('[data-reveal]').forEach(function (box) {
    var mode = box.getAttribute('data-reveal'), items = $$('.rv', box);
    if (mode === 'none') return;
    var seen = 0;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !e.target.classList.contains('in')) {
          var d = mode === 'stagger' ? (seen++ % 4) * 90 : 0;
          setTimeout(function () { e.target.classList.add('in'); }, d);
        }
      });
    }, { root: box, threshold: .2 });
    items.forEach(function (i) { io.observe(i); });
    var rp = $('[data-replay]', box.parentNode);
    if (rp) rp.addEventListener('click', function () { items.forEach(function (i) { i.classList.remove('in'); }); seen = 0; box.scrollTop = 0; });
  });

  /* sticky header */
  $$('[data-hd]').forEach(function (box) {
    var mode = box.getAttribute('data-hd'), hd = $('.hd', box), last = 0;
    box.addEventListener('scroll', function () {
      var y = box.scrollTop;
      if (mode === 'hide') { if (y > last && y > 70) hd.classList.add('hide'); else if (y < last) hd.classList.remove('hide'); }
      if (mode === 'shrink') hd.classList.toggle('small', y > 40);
      last = y;
    }, { passive: true });
  });

  /* bottom nav */
  $$('[data-tabs]').forEach(function (bar) {
    $$('button', bar).forEach(function (b) {
      b.addEventListener('click', function () { $$('button', bar).forEach(function (x) { x.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'true'); });
    });
  });

  /* theme segment demo */
  $$('[data-seg]').forEach(function (s) {
    $$('button', s).forEach(function (b) { b.addEventListener('click', function () { $$('button', s).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }); });
  });

  /* rider: swipe to confirm */
  $$('[data-swipe]').forEach(function (el) {
    var th = $('.th', el), fill = $('.fill', el), txt = $('.txt', el), drag = false, x0 = 0, max = 0, label = txt.textContent;
    function pos(x) { th.style.transform = 'translateX(' + x + 'px)'; fill.style.width = (x + 28) + 'px'; }
    th.addEventListener('pointerdown', function (e) { if (el.classList.contains('done')) return; drag = true; el.classList.remove('snap'); x0 = e.clientX; max = el.clientWidth - th.offsetWidth - 8; th.setPointerCapture(e.pointerId); });
    th.addEventListener('pointermove', function (e) { if (!drag) return; var x = Math.max(0, Math.min(max, e.clientX - x0)); pos(x); });
    function end(e) {
      if (!drag) return; drag = false;
      var x = parseFloat((th.style.transform.match(/-?[\d.]+/) || [0])[0]);
      if (x > max * .85) { pos(max); el.classList.add('done'); txt.textContent = 'Delivered'; th.style.display = 'none'; fill.style.display = 'none'; setTimeout(reset, 2200); }
      else { el.classList.add('snap'); pos(0); }
    }
    th.addEventListener('pointerup', end); th.addEventListener('pointercancel', end);
    function reset() { el.classList.remove('done'); txt.textContent = label; th.style.display = ''; fill.style.display = ''; el.classList.add('snap'); pos(0); }
  });

  /* rider: press and hold */
  $$('[data-hold]').forEach(function (b) {
    var t, ht = $('.ht', b), label = ht.textContent;
    function start(e) { if (b.classList.contains('ok')) return; e.preventDefault(); b.classList.add('run'); ht.textContent = 'Keep holding'; t = setTimeout(function () { b.classList.remove('run'); b.classList.add('ok'); ht.textContent = 'Delivered'; setTimeout(function () { b.classList.remove('ok'); ht.textContent = label; }, 2200); }, 1200); }
    function stop() { if (b.classList.contains('ok')) return; clearTimeout(t); b.classList.remove('run'); ht.textContent = label; }
    b.addEventListener('pointerdown', start); b.addEventListener('pointerup', stop); b.addEventListener('pointerleave', stop); b.addEventListener('pointercancel', stop);
  });
  $$('[data-tapdone]').forEach(function (b) {
    var l = b.textContent;
    b.addEventListener('click', function () { b.textContent = 'Delivered'; setTimeout(function () { b.textContent = l; }, 1800); });
  });

  /* floating labels */
  $$('.fc .kf input').forEach(function (i) {
    function u() { i.closest('.kf').classList.toggle('has', i.value.length > 0); }
    i.addEventListener('input', u); u();
  });
})();

/* Follow-ups: plant card size picker */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  $$('[data-vc]').forEach(function (c) {
    var ps = $('[data-ps]', c), ws = $('[data-ws]', c), os = $('[data-os]', c);
    function apply(el) {
      ps.textContent = el.getAttribute('data-p'); ws.textContent = el.getAttribute('data-w'); os.textContent = el.getAttribute('data-o');
      c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
    }
    $$('.vsz .chip', c).forEach(function (ch) {
      ch.addEventListener('click', function () {
        $$('.vsz .chip', c).forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); });
        ch.classList.add('on'); ch.setAttribute('aria-checked', 'true'); apply(ch);
      });
    });
    var sel = $('select', c);
    if (sel) sel.addEventListener('change', function () { apply(sel.options[sel.selectedIndex]); });
  });
})();
