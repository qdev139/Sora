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

  /* ---------- buffer demo ---------- */
  (function () {
    var cv = $('game'), g = cv.getContext('2d'), W = 960, H = 360, GROUND = 290, S = 40, PX = 200;
    var SPEED = 380, GRAV = 2800, JUMP = 940, WINDOW = 0.22;
    var bufBox = $('buf'), ghostBox = $('ghost');
    var st, running = false, visible = true, last = 0, best = 0, nBuf = 0, nLost = 0, flash = [];
    function reset() {
      st = { y: GROUND - S, vy: 0, ground: true, rot: 0, x: 0, spikes: [], next: 700, held: false, dead: 0, score: 0, trail: [] };
      spawnTo(W * 2);
    }
    function spawnTo(limit) {
      while (st.next < st.x + limit) {
        var pattern = Math.random();
        st.spikes.push({ x: st.next });
        if (pattern < .45) { st.spikes.push({ x: st.next + 268 + Math.random() * 18 }); st.next += 268; }   // landing then jump again right away
        else if (pattern < .6) st.spikes.push({ x: st.next + S });
        st.next += 420 + Math.random() * 260;
      }
    }
    function landTime() { // seconds until the cube is back on the ground
      if (st.ground) return 0;
      var y0 = st.y, v = st.vy, a = GRAV / 2, b = v, cc = y0 - (GROUND - S);
      return (-b + Math.sqrt(b * b - 4 * a * cc)) / (2 * a);
    }
    function jump() { st.vy = -JUMP; st.ground = false; }
    function press() {
      if (!running) { running = true; if (st.dead) reset(); return; }
      if (st.dead) return;
      if (st.ground) { jump(); return; }
      if (bufBox.checked && landTime() <= WINDOW) { st.held = true; return; }
      nLost++; $('cLost').textContent = nLost; pop('LOST', '#ff6b8a');
    }
    function pop(text, color) { flash.push({ text: text, color: color, t: 0, x: PX + S / 2, y: st.y - 16 }); }
    function hit(sp) { var sx = sp.x - st.x; return PX + S - 8 > sx + 10 && PX + 8 < sx + S - 10 && st.y + S > GROUND - S + 14; }
    function update(dt) {
      if (!running || st.dead) { if (st.dead) { st.dead += dt; if (st.dead > 1.1) { reset(); } } return; }
      st.x += SPEED * dt;
      if (!st.ground) {
        st.vy += GRAV * dt; st.y += st.vy * dt; st.rot += dt * 7;
        if (st.y >= GROUND - S) {
          st.y = GROUND - S; st.vy = 0; st.ground = true; st.rot = Math.round(st.rot / (Math.PI / 2)) * (Math.PI / 2);
          if (st.held) { st.held = false; jump(); nBuf++; $('cBuf').textContent = nBuf; pop('BUFFERED', '#3dff9a'); }
        }
      }
      st.trail.push({ x: st.x + PX + S / 2, y: st.y + S / 2 }); if (st.trail.length > 50) st.trail.shift();
      for (var i = 0; i < st.spikes.length; i++) {
        var sp = st.spikes[i];
        if (!sp.passed && sp.x - st.x + S < PX) { sp.passed = true; st.score++; if (st.score > best) { best = st.score; $('cBest').textContent = best; } }
        if (hit(sp)) { st.dead = 0.001; st.held = false; pop('✕', '#ff3b5c'); return; }
      }
      st.spikes = st.spikes.filter(function (s) { return s.x - st.x > -100; });
      spawnTo(W * 2);
      flash.forEach(function (f) { f.t += dt; f.x -= SPEED * dt * 0; f.y -= 40 * dt; });
      flash = flash.filter(function (f) { return f.t < .9; });
    }
    function drawSpike(x) {
      var gr = g.createLinearGradient(0, GROUND - S, 0, GROUND); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#1a1a40');
      g.fillStyle = gr; g.strokeStyle = '#fff'; g.lineWidth = 3; g.shadowColor = '#fff'; g.shadowBlur = 10;
      g.beginPath(); g.moveTo(x, GROUND); g.lineTo(x + S / 2, GROUND - S); g.lineTo(x + S, GROUND); g.closePath(); g.fill(); g.stroke(); g.shadowBlur = 0;
    }
    function ghostPath() { // from the current state, the jump you would take now (or the rest of this one)
      var y = st.y, vy = st.ground ? -JUMP : st.vy, x = PX, pts = [], dt = 1 / 120, crash = null;
      if (st.ground && !st.held) {
        // ground run: where staying down hits a spike
        for (var i = 0; i < st.spikes.length; i++) { var sx = st.spikes[i].x - st.x; if (sx > PX) { crash = sx + 6; break; } }
      }
      for (var k = 0; k < 140; k++) {
        vy += GRAV * dt; y += vy * dt; x += SPEED * dt;
        if (y >= GROUND - S) { y = GROUND - S; pts.push([x + S / 2, y + S / 2]); break; }
        pts.push([x + S / 2, y + S / 2]);
      }
      return { pts: pts, crash: crash };
    }
    function draw() {
      var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2c2df0'); bg.addColorStop(1, '#2223c4');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(0,0,40,.18)';
      for (var i = -1; i < 6; i++) { var bx = i * 220 - (st.x * .3) % 220; g.fillRect(bx + 20, 20, 180, 120); g.fillRect(bx + 120, 160, 180, 100); }
      g.fillStyle = '#0d14b8'; g.fillRect(0, GROUND, W, H - GROUND);
      g.fillStyle = 'rgba(0,0,0,.25)'; for (i = -1; i < 7; i++) g.fillRect(i * 200 - st.x % 200, GROUND + 18, 6, H);
      g.fillStyle = '#fff'; g.fillRect(0, GROUND - 1, W, 2);
      st.spikes.forEach(function (sp) { var x = sp.x - st.x; if (x > -S && x < W) drawSpike(x); });
      // trail
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 6; g.beginPath();
      st.trail.forEach(function (p, i) { var x = p.x - st.x; if (i) g.lineTo(x, p.y); else g.moveTo(x, p.y); }); g.stroke();
      // ghost
      if (ghostBox.checked && !st.dead) {
        var gp = ghostPath();
        g.save(); g.lineWidth = 6; g.strokeStyle = '#3dff9a'; g.shadowColor = '#3dff9a'; g.shadowBlur = 8; g.setLineDash([4, 3]);
        g.beginPath(); g.moveTo(PX + S / 2, st.y + S / 2); gp.pts.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.stroke(); g.restore();
        if (gp.crash !== null && gp.crash < W) {
          g.save(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4; g.setLineDash([2, 3]);
          g.beginPath(); g.moveTo(PX + S, GROUND - S / 2); g.lineTo(gp.crash, GROUND - S / 2); g.stroke(); g.setLineDash([]);
          g.strokeStyle = '#ff3b5c'; g.lineWidth = 6; var cx = gp.crash, cy = GROUND - S / 2;
          g.beginPath(); g.moveTo(cx - 12, cy - 12); g.lineTo(cx + 12, cy + 12); g.moveTo(cx + 12, cy - 12); g.lineTo(cx - 12, cy + 12); g.stroke(); g.restore();
        }
      }
      // cube
      if (!st.dead || Math.floor(st.dead * 10) % 2) {
        g.save(); g.translate(PX + S / 2, st.y + S / 2); g.rotate(st.rot);
        g.fillStyle = '#000'; g.fillRect(-S / 2 - 2, -S / 2 - 2, S + 4, S + 4);
        g.fillStyle = '#fff'; g.fillRect(-S / 2 + 1, -S / 2 + 1, S - 2, S - 2);
        g.fillStyle = '#000'; g.fillRect(-11, -11, 22, 22); g.fillStyle = '#2c2df0'; g.fillRect(-8, -8, 16, 16);
        g.fillStyle = '#ffb7dd'; g.fillRect(-4, -4, 8, 8); g.restore();
      }
      if (st.held) { g.strokeStyle = '#3dff9a'; g.lineWidth = 3; g.beginPath(); g.arc(PX + S / 2, st.y + S / 2, S * .9, 0, 6.28); g.stroke(); }
      flash.forEach(function (f) {
        g.globalAlpha = 1 - f.t / .9; g.fillStyle = f.color; g.font = '22px Bungee, sans-serif'; g.textAlign = 'center';
        g.fillText(f.text, f.x, f.y); g.globalAlpha = 1;
      });
      g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '20px Bungee, sans-serif'; g.fillText(String(st.score), 20, 36);
      if (!running) {
        g.fillStyle = 'rgba(10,4,20,.55)'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '30px Bungee, sans-serif'; g.fillText('CLICK TO PLAY', W / 2, H / 2);
        g.font = '700 16px Nunito, sans-serif'; g.fillStyle = '#ffc4e6'; g.fillText('click early in the air, Sora lands it for you', W / 2, H / 2 + 30);
      }
    }
    function loop(t) {
      var dt = Math.min(.033, (t - last) / 1000 || 0); last = t;
      if (visible) { update(dt); draw(); }
      requestAnimationFrame(loop);
    }
    reset(); draw();
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); press(); });
    document.addEventListener('keydown', function (e) {
      if ((e.code === 'Space' || e.code === 'ArrowUp') && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)) {
        var rc = cv.getBoundingClientRect(); if (rc.bottom < 0 || rc.top > innerHeight) return;
        e.preventDefault(); if (!e.repeat) press();
      }
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (!visible) running = false; }).observe(cv);
    requestAnimationFrame(loop);
  })();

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
    if (!base) { off(); document.querySelectorAll('.tab').forEach(function (b) { b.disabled = true; }); return; }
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
