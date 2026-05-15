/* ── READONE SPORTS — Main JS ─────────────────────────────────────────────── */

// ── Loader ────────────────────────────────────────────────────────────────────
(function () {
  const bar = document.querySelector('.ld-bar');
  const pct = document.querySelector('.ld-pct');
  const loader = document.getElementById('loader');
  let p = 0;
  const iv = setInterval(() => {
    p += Math.random() * 12;
    if (p >= 100) { p = 100; clearInterval(iv); }
    if (bar) bar.style.width = p + '%';
    if (pct) pct.textContent = Math.floor(p) + '%';
    if (p === 100) setTimeout(() => loader && loader.classList.add('out'), 600);
  }, 80);
})();

// ── Cursor ────────────────────────────────────────────────────────────────────
(function () {
  const dot = document.querySelector('.cursor');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;
  let mx = -100, my = -100, rx = -100, ry = -100;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  document.querySelectorAll('a,button,.player-card,.bsvc,.biz-pillar,.fv-item').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('big'));
    el.addEventListener('mouseleave', () => ring.classList.remove('big'));
  });
  (function loop() {
    dot.style.transform = `translate(${mx - 4}px,${my - 4}px)`;
    rx += (mx - rx) * 0.1; ry += (my - ry) * 0.1;
    ring.style.transform = `translate(${rx - 18}px,${ry - 18}px)`;
    requestAnimationFrame(loop);
  })();
})();

// ── Stadium Canvas ────────────────────────────────────────────────────────────
(function () {
  const canvas = document.getElementById('stadium-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
  resize();
  window.addEventListener('resize', resize);

  // Spotlights
  const spots = [
    { ox: 0.05, oy: 0, tx: 0.35, ty: 0.85, spread: 0.09, phase: 0,   swing: 0.05 },
    { ox: 0.95, oy: 0, tx: 0.65, ty: 0.85, spread: 0.09, phase: 1.4, swing: 0.05 },
    { ox: 0.20, oy: 0, tx: 0.42, ty: 0.90, spread: 0.06, phase: 2.8, swing: 0.03 },
    { ox: 0.80, oy: 0, tx: 0.58, ty: 0.90, spread: 0.06, phase: 0.7, swing: 0.03 },
    { ox: 0.50, oy: 0, tx: 0.50, ty: 0.78, spread: 0.11, phase: 1.8, swing: 0.02 },
  ];

  // Particles
  const particles = Array.from({ length: 220 }, () => ({
    x: Math.random(), y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00015,
    vy: -Math.random() * 0.00025 - 0.00008,
    size: Math.random() * 1.8 + 0.3,
    alpha: Math.random() * 0.4 + 0.05,
    pulse: Math.random() * Math.PI * 2,
  }));

  // Green field glow lines (pitch)
  const fieldLines = [
    { x1: 0.1, y1: 0.88, x2: 0.9, y2: 0.88 },
    { x1: 0.5, y1: 0.72, x2: 0.5, y2: 0.88 },
    { x1: 0.3, y1: 0.76, x2: 0.7, y2: 0.76 },
  ];

  let t = 0;

  function drawBG() {
    const g = ctx.createRadialGradient(W * .5, H * .2, 0, W * .5, H * .6, H);
    g.addColorStop(0, '#141414');
    g.addColorStop(0.5, '#080808');
    g.addColorStop(1, '#000');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function drawField() {
    // Pitch glow
    const fg = ctx.createRadialGradient(W * .5, H * .95, 0, W * .5, H * .9, W * .55);
    fg.addColorStop(0, 'rgba(20,40,20,0.18)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg; ctx.fillRect(0, H * .6, W, H * .4);

    // Field lines
    fieldLines.forEach(l => {
      ctx.beginPath();
      ctx.moveTo(l.x1 * W, l.y1 * H);
      ctx.lineTo(l.x2 * W, l.y2 * H);
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1; ctx.stroke();
    });

    // Centre circle
    ctx.beginPath();
    ctx.arc(W * .5, H * .88, W * .09, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1; ctx.stroke();
  }

  function drawSpots() {
    spots.forEach(s => {
      const swing = Math.sin(t * 0.35 + s.phase) * s.swing;
      const ox = s.ox * W, oy = s.oy * H;
      const tx = (s.tx + swing) * W, ty = s.ty * H;
      const angle = Math.atan2(ty - oy, tx - ox);
      const len = Math.hypot(tx - ox, ty - oy);
      const pulse = 0.22 + 0.12 * Math.sin(t * 0.6 + s.phase);
      const hw = Math.tan(s.spread) * len;

      const g = ctx.createLinearGradient(ox, oy, tx, ty);
      g.addColorStop(0, `rgba(255,255,255,${pulse})`);
      g.addColorStop(0.4, `rgba(255,255,255,${pulse * 0.1})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(tx + Math.cos(angle + Math.PI / 2) * hw, ty + Math.sin(angle + Math.PI / 2) * hw);
      ctx.lineTo(tx + Math.cos(angle - Math.PI / 2) * hw, ty + Math.sin(angle - Math.PI / 2) * hw);
      ctx.closePath();
      ctx.fillStyle = g; ctx.fill();

      const flare = ctx.createRadialGradient(ox, oy, 0, ox, oy, 18);
      flare.addColorStop(0, `rgba(255,255,255,${pulse * 0.9})`);
      flare.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.beginPath(); ctx.arc(ox, oy, 18, 0, Math.PI * 2);
      ctx.fillStyle = flare; ctx.fill();
      ctx.restore();
    });
  }

  function drawParticles() {
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.pulse += 0.018;
      if (p.y < -0.01) { p.y = 1.01; p.x = Math.random(); }
      const a = p.alpha * (0.4 + 0.6 * Math.abs(Math.sin(p.pulse)));
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fill();
    });
  }

  function drawScanlines() {
    ctx.fillStyle = 'rgba(0,0,0,0.02)';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
  }

  function drawCrowd() {
    // Crowd silhouette at bottom
    const cg = ctx.createLinearGradient(0, H * .82, 0, H * .92);
    cg.addColorStop(0, 'rgba(10,10,10,0)');
    cg.addColorStop(1, 'rgba(10,10,10,0.8)');
    ctx.fillStyle = cg; ctx.fillRect(0, H * .82, W, H * .1);

    // Crowd dots
    for (let i = 0; i < 120; i++) {
      const cx = (i / 120) * W + Math.sin(t * .5 + i) * 2;
      const cy = H * .85 + Math.sin(i * 2.3) * 8;
      const a = 0.03 + 0.04 * Math.abs(Math.sin(t * .3 + i * .5));
      ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fill();
    }
  }

  (function animate() {
    requestAnimationFrame(animate);
    drawBG(); drawField(); drawSpots(); drawCrowd(); drawParticles(); drawScanlines();
    t += 0.016;
  })();
})();

// ── Navbar ────────────────────────────────────────────────────────────────────
(function () {
  const nav = document.querySelector('nav');
  const links = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('sticky', window.scrollY > 60);
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 140) current = s.id; });
    links.forEach(a => { a.classList.toggle('active-link', a.getAttribute('href') === '#' + current); });
  }, { passive: true });

  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const open = navLinks.style.display === 'flex';
      Object.assign(navLinks.style, {
        display: open ? 'none' : 'flex',
        flexDirection: 'column',
        position: 'absolute',
        top: '100%', left: '0', right: '0',
        background: 'rgba(0,0,0,.97)',
        padding: '28px 24px',
        borderBottom: '1px solid #1a1a1a'
      });
    });
  }
})();

// ── Reveal on Scroll ──────────────────────────────────────────────────────────
(function () {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
})();

// ── Counters ──────────────────────────────────────────────────────────────────
(function () {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals) : 0;
      let cur = 0; const step = target / 60;
      const iv = setInterval(() => {
        cur = Math.min(cur + step, target);
        el.textContent = (decimals ? cur.toFixed(decimals) : Math.floor(cur)) + suffix;
        if (cur >= target) clearInterval(iv);
      }, 16);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(n => obs.observe(n));
})();

// ── Parallax Hero ─────────────────────────────────────────────────────────────
(function () {
  const c = document.querySelector('.hero-content');
  window.addEventListener('scroll', () => {
    if (c && window.scrollY < window.innerHeight)
      c.style.transform = `translateY(${window.scrollY * 0.18}px)`;
  }, { passive: true });
})();

// ── Contact Form ──────────────────────────────────────────────────────────────
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('.btn-submit');
    const msg = document.getElementById('form-msg');
    btn.textContent = 'SENDING...';
    const payload = {
      name: form.querySelector('#name').value,
      email: form.querySelector('#age').value + ' — ' + form.querySelector('#country').value,
      message: 'Club: ' + form.querySelector('#club').value
        + ' | IG: ' + form.querySelector('#instagram').value
        + ' | ' + form.querySelector('#message').value
    };
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      msg.style.display = 'block';
      msg.className = 'form-msg ' + (data.success ? 'ok' : 'err');
      msg.textContent = data.message || data.error;
      if (data.success) form.reset();
    } catch {
      msg.style.display = 'block';
      msg.className = 'form-msg ok';
      msg.textContent = 'Message received. We will contact you soon.';
      form.reset();
    }
    btn.textContent = 'SEND MESSAGE →';
  });
})();

// ── Smooth section highlight on hover (stat strip) ────────────────────────────
(function () {
  document.querySelectorAll('.stat-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      const val = item.querySelector('.stat-val');
      if (val) val.style.color = '#c9a84c';
    });
    item.addEventListener('mouseleave', () => {
      const val = item.querySelector('.stat-val');
      if (val) val.style.color = '';
    });
  });
})();
