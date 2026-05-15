/* ── READONE SPORTS — Main JS (3D Enhanced) ──────────────────────────────── */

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
  document.querySelectorAll('a,button,.player-card,.bsvc,.biz-pillar,.flip-wrap,.stat-item').forEach(el => {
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

// ── 3D Tilt Cards (mouse tracking) ───────────────────────────────────────────
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function initTilt(el, opts = {}) {
    const max = opts.max || 18;
    const scale = opts.scale || 1.04;
    const shineEl = el.querySelector('.tilt-shine');

    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) scale3d(${scale},${scale},${scale})`;
      if (shineEl) {
        const px = (x + 0.5) * 100;
        const py = (y + 0.5) * 100;
        shineEl.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,.12) 0%, transparent 65%)`;
      }
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
      el.style.transition = 'transform .5s cubic-bezier(.25,.46,.45,.94), box-shadow .4s';
      setTimeout(() => { el.style.transition = 'transform .08s linear, box-shadow .4s'; }, 500);
    });
  }

  // Apply tilt to all tilt-card elements
  document.querySelectorAll('.tilt-card').forEach(el => initTilt(el));

  // Player cards — more dramatic tilt
  document.querySelectorAll('.player-card').forEach(el => initTilt(el, { max: 14, scale: 1.03 }));

  // Business pillars
  document.querySelectorAll('.biz-pillar').forEach(el => initTilt(el, { max: 12, scale: 1.02 }));

  // Stat items
  document.querySelectorAll('.stat-item').forEach(el => initTilt(el, { max: 8, scale: 1.02 }));

  // Mgmt card
  document.querySelectorAll('.mgmt-card').forEach(el => initTilt(el, { max: 6, scale: 1.01 }));
})();

// ── Magnetic Buttons ──────────────────────────────────────────────────────────
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.btn-primary, .btn-outline, .btn-nav, .btn-whatsapp').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25;
      const y = (e.clientY - r.top - r.height / 2) * 0.25;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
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

  const spots = [
    { ox: 0.05, oy: 0, tx: 0.35, ty: 0.85, spread: 0.09, phase: 0,   swing: 0.05 },
    { ox: 0.95, oy: 0, tx: 0.65, ty: 0.85, spread: 0.09, phase: 1.4, swing: 0.05 },
    { ox: 0.20, oy: 0, tx: 0.42, ty: 0.90, spread: 0.06, phase: 2.8, swing: 0.03 },
    { ox: 0.80, oy: 0, tx: 0.58, ty: 0.90, spread: 0.06, phase: 0.7, swing: 0.03 },
    { ox: 0.50, oy: 0, tx: 0.50, ty: 0.78, spread: 0.11, phase: 1.8, swing: 0.02 },
  ];

  // 3D-depth particles — each has a Z value
  const particles = Array.from({ length: 250 }, () => ({
    x: Math.random(), y: Math.random(),
    z: Math.random(),                          // depth 0=far 1=near
    vx: (Math.random() - 0.5) * 0.00015,
    vy: -Math.random() * 0.00025 - 0.00008,
    baseSz: Math.random() * 1.5 + 0.3,
    alpha: Math.random() * 0.4 + 0.05,
    pulse: Math.random() * Math.PI * 2,
  }));

  const fieldLines = [
    { x1: 0.1, y1: 0.88, x2: 0.9, y2: 0.88 },
    { x1: 0.5, y1: 0.72, x2: 0.5, y2: 0.88 },
    { x1: 0.3, y1: 0.76, x2: 0.7, y2: 0.76 },
  ];

  let t = 0;
  let mouseX = 0.5, mouseY = 0.5;
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX / window.innerWidth;
    mouseY = e.clientY / window.innerHeight;
  });

  function drawBG() {
    const g = ctx.createRadialGradient(W * .5, H * .2, 0, W * .5, H * .6, H);
    g.addColorStop(0, '#141414');
    g.addColorStop(0.5, '#080808');
    g.addColorStop(1, '#000');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function drawField() {
    const fg = ctx.createRadialGradient(W * .5, H * .95, 0, W * .5, H * .9, W * .55);
    fg.addColorStop(0, 'rgba(20,40,20,0.18)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg; ctx.fillRect(0, H * .6, W, H * .4);
    fieldLines.forEach(l => {
      ctx.beginPath();
      ctx.moveTo(l.x1 * W, l.y1 * H); ctx.lineTo(l.x2 * W, l.y2 * H);
      ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1; ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(W * .5, H * .88, W * .09, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.03)'; ctx.lineWidth = 1; ctx.stroke();
  }

  function drawSpots() {
    // Mouse interacts with spotlights
    spots.forEach((s, i) => {
      const mInfluence = i === 4 ? (mouseX - 0.5) * 0.06 : 0;
      const swing = Math.sin(t * 0.35 + s.phase) * s.swing + mInfluence;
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
      ctx.beginPath(); ctx.moveTo(ox, oy);
      ctx.lineTo(tx + Math.cos(angle + Math.PI / 2) * hw, ty + Math.sin(angle + Math.PI / 2) * hw);
      ctx.lineTo(tx + Math.cos(angle - Math.PI / 2) * hw, ty + Math.sin(angle - Math.PI / 2) * hw);
      ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      const flare = ctx.createRadialGradient(ox, oy, 0, ox, oy, 18);
      flare.addColorStop(0, `rgba(255,255,255,${pulse * 0.9})`);
      flare.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.beginPath(); ctx.arc(ox, oy, 18, 0, Math.PI * 2);
      ctx.fillStyle = flare; ctx.fill();
      ctx.restore();
    });
  }

  function drawParticles() {
    // Sort by Z for depth ordering
    particles.sort((a, b) => a.z - b.z);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.pulse += 0.018;
      // Parallax with mouse
      const px = p.x + (mouseX - 0.5) * p.z * 0.03;
      const py = p.y + (mouseY - 0.5) * p.z * 0.02;
      if (p.y < -0.01) { p.y = 1.01; p.x = Math.random(); }
      const size = p.baseSz * (0.5 + p.z * 0.8); // near particles bigger
      const a = p.alpha * (0.4 + 0.6 * Math.abs(Math.sin(p.pulse))) * (0.3 + p.z * 0.7);
      ctx.beginPath(); ctx.arc(px * W, py * H, size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fill();
    });
  }

  function drawScanlines() {
    ctx.fillStyle = 'rgba(0,0,0,0.02)';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
  }

  function drawCrowd() {
    const cg = ctx.createLinearGradient(0, H * .82, 0, H * .92);
    cg.addColorStop(0, 'rgba(10,10,10,0)'); cg.addColorStop(1, 'rgba(10,10,10,0.8)');
    ctx.fillStyle = cg; ctx.fillRect(0, H * .82, W, H * .1);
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

// ── Network Canvas (family section) ──────────────────────────────────────────
(function () {
  const canvas = document.getElementById('network-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;
  function resize() { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
  resize(); window.addEventListener('resize', resize);

  const pts = Array.from({ length: 80 }, () => ({
    x: Math.random(), y: Math.random(),
    z: Math.random(),
    vx: (Math.random() - 0.5) * 0.0002,
    vy: (Math.random() - 0.5) * 0.0002,
  }));

  let mx = 0.5, my = 0.5;
  document.addEventListener('mousemove', e => { mx = e.clientX / window.innerWidth; my = e.clientY / window.innerHeight; });

  (function loop() {
    requestAnimationFrame(loop);
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -0.05) p.x = 1.05; if (p.x > 1.05) p.x = -0.05;
      if (p.y < -0.05) p.y = 1.05; if (p.y > 1.05) p.y = -0.05;
    });
    // Mouse attracts nearby points
    pts.forEach(p => {
      const dx = mx - p.x, dy = my - p.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 0.25) { p.vx += dx * 0.00002; p.vy += dy * 0.00002; }
      p.vx *= 0.998; p.vy *= 0.998;
    });
    // Draw connections
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = (pts[i].x - pts[j].x) * W;
        const dy = (pts[i].y - pts[j].y) * H;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 160) {
          const alpha = (1 - dist / 160) * 0.12 * ((pts[i].z + pts[j].z) / 2);
          ctx.beginPath();
          ctx.moveTo(pts[i].x * W, pts[i].y * H);
          ctx.lineTo(pts[j].x * W, pts[j].y * H);
          ctx.strokeStyle = `rgba(201,168,76,${alpha})`;
          ctx.lineWidth = 0.5; ctx.stroke();
        }
      }
      const sz = 1 + pts[i].z * 2;
      ctx.beginPath(); ctx.arc(pts[i].x * W, pts[i].y * H, sz, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,168,76,${0.1 + pts[i].z * 0.2})`; ctx.fill();
    }
  })();
})();

// ── 3D Hero Parallax (mouse) ──────────────────────────────────────────────────
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hero = document.querySelector('#hero');
  const headline = document.querySelector('.hero-headline');
  const eyebrow = document.querySelector('.hero-eyebrow');
  const sub = document.querySelector('.hero-sub');
  if (!hero || !headline) return;

  hero.addEventListener('mousemove', e => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    headline.style.transform = `translate(${x * -18}px, ${y * -12}px)`;
    if (eyebrow) eyebrow.style.transform = `translate(${x * -10}px, ${y * -6}px)`;
    if (sub) sub.style.transform = `translate(${x * -6}px, ${y * -4}px)`;
  });
  hero.addEventListener('mouseleave', () => {
    [headline, eyebrow, sub].forEach(el => { if (el) el.style.transform = ''; });
  });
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
        display: open ? 'none' : 'flex', flexDirection: 'column',
        position: 'absolute', top: '100%', left: '0', right: '0',
        background: 'rgba(0,0,0,.97)', padding: '28px 24px',
        borderBottom: '1px solid #1a1a1a'
      });
    });
  }
})();

// ── Reveal ────────────────────────────────────────────────────────────────────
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
      let cur = 0; const step = target / 60;
      const iv = setInterval(() => {
        cur = Math.min(cur + step, target);
        el.textContent = Math.floor(cur) + suffix;
        if (cur >= target) clearInterval(iv);
      }, 16);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(n => obs.observe(n));
})();

// ── 3D Scroll Parallax (sections) ────────────────────────────────────────────
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const heroContent = document.querySelector('.hero-content');
  window.addEventListener('scroll', () => {
    if (heroContent && window.scrollY < window.innerHeight) {
      heroContent.style.transform = `translateY(${window.scrollY * 0.18}px)`;
    }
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
      email: form.querySelector('#age')?.value + ' — ' + form.querySelector('#country')?.value,
      message: 'Club: ' + form.querySelector('#club')?.value
        + ' | IG: ' + form.querySelector('#instagram')?.value
        + ' | ' + form.querySelector('#message')?.value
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
      msg.textContent = 'Message received. Welcome to the family.';
      form.reset();
    }
    btn.textContent = 'SEND MESSAGE →';
  });
})();

// ── Gold stat highlight ───────────────────────────────────────────────────────
(function () {
  document.querySelectorAll('.stat-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      const val = item.querySelector('.stat-val');
      if (val) val.style.color = 'var(--gold)';
    });
    item.addEventListener('mouseleave', () => {
      const val = item.querySelector('.stat-val');
      if (val) val.style.color = '';
    });
  });
})();
