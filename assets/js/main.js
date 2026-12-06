(function () {
  'use strict';
  var calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var calm = calmQuery.matches;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- logo: back to the top ---------- */
  $('toTop').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });

  /* ---------- hero: edge fade grows as you scroll ---------- */
  var banner = $('banner'), hero = $('top'), ticking = false;
  function heroUpdate() {
    ticking = false;
    var t = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.6)));
    if (calm) t = t > 0.5 ? 1 : 0;
    banner.style.setProperty('--f', t.toFixed(3));
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(heroUpdate); } }, { passive: true });
  window.addEventListener('resize', heroUpdate);
  heroUpdate();

  /* ---------- reveal on scroll ---------- */
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---------- glass: light follows the pointer ---------- */
  document.addEventListener('pointermove', function (e) {
    var g = e.target.closest && e.target.closest('.glass');
    if (!g) return;
    var r = g.getBoundingClientRect();
    g.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    g.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- click sparks ---------- */
  if (!calm) document.addEventListener('pointerdown', function (e) {
    for (var i = 0; i < 8; i++) {
      var s = document.createElement('span'); s.className = 'spark';
      s.style.left = e.clientX - 3 + 'px'; s.style.top = e.clientY - 3 + 'px';
      document.body.appendChild(s);
      var a = Math.random() * Math.PI * 2, d = 24 + Math.random() * 30;
      s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) scale(0)', opacity: 0 }],
        { duration: 500 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = (function (n) { return function () { n.remove(); }; })(s);
    }
  });

  /* ---------- space: stars + falling sakura petals ---------- */
  (function () {
    var cv = $('petals'), cx = cv.getContext('2d'), W, H, dpr, stars = [], petals = [];
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
      stars = []; var n = Math.round(innerWidth * innerHeight / 5000);
      for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.3 + .3) * dpr, p: Math.random() * 6.28, s: .5 + Math.random() * 2, c: Math.random() < .25 ? '255,150,220' : '255,255,255' });
    }
    function petal(top) { return { x: Math.random() * W, y: top ? -20 * dpr : Math.random() * H, r: (5 + Math.random() * 6) * dpr, vx: (.2 + Math.random() * .5) * dpr, vy: (.4 + Math.random() * .6) * dpr, a: Math.random() * 6.28, va: (Math.random() - .5) * .04, w: Math.random() * 6.28 }; }
    size(); window.addEventListener('resize', size);
    var count = innerWidth < 600 ? 14 : 26;
    for (var i = 0; i < count; i++) petals.push(petal(false));
    function drawPetal(p) {
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.scale(1, .6 + .4 * Math.sin(p.w));
      var g = cx.createLinearGradient(-p.r, 0, p.r, 0); g.addColorStop(0, 'rgba(255,190,225,.85)'); g.addColorStop(1, 'rgba(255,110,190,.55)');
      cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, -p.r);
      cx.bezierCurveTo(p.r, -p.r, p.r, p.r * .6, 0, p.r); cx.bezierCurveTo(-p.r, p.r * .6, -p.r, -p.r, 0, -p.r); cx.fill(); cx.restore();
    }
    function frame(t) {
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i], o = calm ? .7 : .35 + .65 * Math.abs(Math.sin(s.p + t / 1000 * s.s));
        cx.fillStyle = 'rgba(' + s.c + ',' + o.toFixed(2) + ')'; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.28); cx.fill();
      }
      for (i = 0; i < petals.length; i++) {
        var p = petals[i];
        if (!calm) { p.x += p.vx + Math.sin(t / 900 + p.w) * .3 * dpr; p.y += p.vy; p.a += p.va; p.w += .03; }
        if (p.y > H + 20 * dpr || p.x > W + 20 * dpr) petals[i] = petal(true);
        drawPetal(p);
      }
      if (!calm) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* ---------- release data ---------- */
  var r = window.SYNCA_RELEASE || {};
  function mb(b) { return (b / 1048576).toFixed(1) + ' MB'; }
  if (r.download) { $('dl').href = r.download.url; $('dl').textContent = '⬇ Download Sora ' + r.version; }
  if (r.source) $('src').href = r.source.url;
  if (r.version) $('meta').textContent = r.version + ' · GD ' + r.gd + ' · Geode ' + r.geode + (r.download ? ' · ' + mb(r.download.bytes) : '') + ' · updated ' + r.date;
  document.querySelectorAll('.gdv').forEach(function (e) { if (r.gd) e.textContent = r.gd; });
  var c = r.counts || {};
  var stats = [['settings', 'settings'], ['gamemodes', 'gamemodes'], ['tabs', 'menu tabs'], ['codeLines', 'lines of code']].filter(function (x) { return c[x[0]]; });
  $('stats').innerHTML = stats.map(function (x) { return '<div class="glass stat rv in"><b data-n="' + c[x[0]] + '">0</b><span>' + x[1] + '</span></div>'; }).join('');
  var counted = false;
  function countUp() {
    if (counted) return; counted = true;
    document.querySelectorAll('.stat b').forEach(function (b) {
      var n = +b.dataset.n, t0 = performance.now();
      (function step(t) { var k = calm ? 1 : Math.min(1, (t - t0) / 1400); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString('en'); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { countUp(); o.disconnect(); } }).observe($('stats'));
  else countUp();
  $('log').innerHTML = (r.changelog || []).slice(0, 4).map(function (v) {
    return '<h3>' + esc(v.version) + '</h3><ul>' + v.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
  }).join('') || '<p class="sub">No changes listed.</p>';

  /* ---------- settings showcase ---------- */
  document.querySelectorAll('.set-row input[type=range]').forEach(function (s) {
    function paint() { s.style.setProperty('--v', (s.value - s.min) / (s.max - s.min) * 100 + '%'); $(s.dataset.out).textContent = s.value + s.dataset.unit; }
    s.addEventListener('input', paint); paint();
  });
  $('modes').addEventListener('click', function (e) {
    var b = e.target.closest('.tab'); if (!b) return;
    this.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('on', x === b); });
  });
  /* ---------- video: hide the box if the file is not there ---------- */
  document.querySelectorAll('.video video').forEach(function (v) {
    var box = v.closest('.video');
    fetch(v.getAttribute('src'), { method: 'HEAD' }).then(function (res) { if (!res.ok) box.remove(); }).catch(function () { box.remove(); });
  });

  /* ---------- Sora Online ---------- */
  (function () {
    var base = String(window.SORA_ONLINE_URL || '').replace(/\/+$/, '');
    var kind = 'cfg', page = 0, timer = 0;
    var list = $('list'), pager = $('pager');
    function api(path, opt) {
      return fetch(base + path, opt).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (j) { if (!res.ok) throw new Error(j.error || ('server error ' + res.status)); return j; });
      });
    }
    function off() {
      list.innerHTML = '<div class="empty">Sora Online is not switched on for this site yet.<br>Meanwhile, browse and share configs in the mod: CONFIGS, then EXPLORE.</div>';
      pager.innerHTML = '';
      $('pSend').disabled = true;
    }
    if (!base) { off(); document.querySelectorAll('#kinds .tab').forEach(function (b) { b.disabled = true; }); return; }
    function load() {
      list.innerHTML = '<div class="empty">Loading…</div>';
      var qs = '?kind=' + kind + '&sort=' + $('sort').value + '&page=' + page + '&q=' + encodeURIComponent($('q').value.trim()) + '&author=' + encodeURIComponent($('who').value.trim());
      api('/items' + qs).then(function (j) {
        var items = j.items || [];
        if (!items.length) { list.innerHTML = '<div class="empty">Nothing here yet. Be the first to share one.</div>'; pager.innerHTML = ''; return; }
        list.innerHTML = items.map(function (it) {
          var sub = [it.author ? 'by ' + it.author : '', it.level ? it.level : '', it.desc || ''].filter(Boolean).join(' · ');
          return '<div class="item"><div class="t"><b>' + esc(it.name) + '</b><span>' + esc(sub) + '</span></div>' +
            '<span class="n">⬇ ' + (it.downloads || 0) + (it.mod ? ' · ' + esc(it.mod) : '') + '</span>' +
            '<button class="btn small" data-id="' + esc(it.id) + '" data-name="' + esc(it.name) + '">' + (kind === 'cfg' ? 'Copy code' : 'Download') + '</button></div>';
        }).join('');
        pager.innerHTML = j.pages > 1 ? '<button class="tab" data-p="-1"' + (page ? '' : ' disabled') + '>‹</button><span>' + (page + 1) + ' / ' + j.pages + '</span><button class="tab" data-p="1"' + (page + 1 < j.pages ? '' : ' disabled') + '>›</button>' : '';
      }).catch(function (e) { list.innerHTML = '<div class="empty">Could not reach Sora Online (' + esc(e.message) + ').</div>'; pager.innerHTML = ''; });
    }
    list.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-id]'); if (!b) return;
      var label = b.textContent; b.textContent = '…';
      api('/items/' + encodeURIComponent(b.dataset.id) + '?dl=1').then(function (j) {
        if (kind === 'cfg') {
          return navigator.clipboard.writeText(j.content).then(function () { b.textContent = 'Copied ✓'; });
        }
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([j.content], { type: 'application/octet-stream' }));
        a.download = (b.dataset.name || 'sora').replace(/[^\w\- ]+/g, '_') + (kind === 'macro' ? '.synca2' : '.txt');
        a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
        b.textContent = 'Saved ✓';
      }).catch(function (err) { b.textContent = 'Failed'; b.title = err.message; })
        .then(function () { setTimeout(function () { b.textContent = label; }, 1800); });
    });
    pager.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b && !b.disabled) { page += +b.dataset.p; load(); } });
    $('kinds').addEventListener('click', function (e) {
      var b = e.target.closest('.tab'); if (!b) return;
      document.querySelectorAll('#kinds .tab').forEach(function (x) { x.classList.toggle('on', x === b); });
      kind = b.dataset.kind; page = 0; load();
    });
    ['q', 'who'].forEach(function (id) { $(id).addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { page = 0; load(); }, 350); }); });
    $('sort').addEventListener('change', function () { page = 0; load(); });
    $('pSend').addEventListener('click', function () {
      var msg = $('pMsg'), body = { kind: 'cfg', name: $('pName').value.trim(), author: $('pAuthor').value.trim(), desc: $('pDesc').value.trim(), content: $('pCode').value.trim(), mod: r.version || '' };
      if (body.name.length < 2) { msg.className = 'msg err'; msg.textContent = 'Give it a name (2 letters or more).'; return; }
      if (body.content.indexOf('synca1;') !== 0) { msg.className = 'msg err'; msg.textContent = 'That is not a Sora config code. In the mod: CONFIGS, then COPY CODE.'; return; }
      msg.className = 'msg'; msg.textContent = 'Publishing…';
      api('/items', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(function (j) {
        msg.className = 'msg ok'; msg.textContent = 'Published! Keep this key if you want to remove it later: ' + j.token;
        $('pCode').value = ''; kind = 'cfg'; page = 0; $('sort').value = 'new'; load();
      }).catch(function (e) { msg.className = 'msg err'; msg.textContent = e.message; });
    });
    load();
  })();
})();
