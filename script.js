(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Theme
  const tb = $('.theme');
  const label = () => tb.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'light' ? 'dark' : 'light'} theme`);
  label();
  tb.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    label();
  });

  // Nav spotlight
  const pill = $('.pill'), beam = $('.beam'), links = $$('.pill a');
  const aim = a => { beam.style.setProperty('--bw', a ? a.offsetWidth + 'px' : 0); if (a) beam.style.setProperty('--bx', a.offsetLeft + 'px'); };
  const rest = () => aim($('.pill a.on'));
  links.forEach(a => { a.addEventListener('pointerenter', () => aim(a)); a.addEventListener('focus', () => aim(a)); });
  pill.addEventListener('pointerleave', rest); pill.addEventListener('focusout', rest);
  const secs = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const spy = () => {
    if (!secs.length) return;
    const y = innerHeight * .4; let cur = null, top = -1e9;
    secs.forEach(s => { const t = s.getBoundingClientRect().top; if (t < y && t > top) { top = t; cur = s.id; } });
    let changed = false;
    links.forEach(a => { const on = a.hash === '#' + cur; if (on !== a.classList.contains('on')) { a.classList.toggle('on', on); changed = true; } });
    if (changed) rest();
  };

  // Glass: sheen, tilt, run border only when visible
  if (fine) $$('.glass').forEach(g => {
    const tilt = g.classList.contains('tilt') && !calm;
    g.addEventListener('pointermove', e => {
      const b = g.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      g.style.setProperty('--mx', x * 100 + '%'); g.style.setProperty('--my', y * 100 + '%');
      if (tilt) { const m = Math.min(6, 2400 / b.width); g.style.setProperty('--ry', (x - .5) * m + 'deg'); g.style.setProperty('--rx', (.5 - y) * m + 'deg'); }
    });
    g.addEventListener('pointerleave', () => { g.style.setProperty('--rx', '0deg'); g.style.setProperty('--ry', '0deg'); });
  });
  const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)));
  $$('.glass').forEach(g => live.observe(g));
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(e => seen.observe(e));

  // Ticker
  const track = $('.track');
  if (track && !calm) { const c = track.firstElementChild.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.append(c); }

  // Hero light and dust
  const hero = $('.hero');
  if (hero) {
    const light = $('.light'); let tx = .64, ty = .42, x = tx, y = ty, run = false;
    if (fine && !calm) hero.addEventListener('pointermove', e => { const b = hero.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = (e.clientY - b.top) / b.height; });
    const cv = $('.dust'), cx = cv.getContext('2d'); let ps = [], w, h;
    const size = () => { const k = Math.min(devicePixelRatio || 1, 1.5); w = cv.width = hero.clientWidth * k; h = cv.height = hero.clientHeight * k; ps = Array.from({ length: Math.min(70, w / 24) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (.5 + Math.random() * 1.6) * k, s: (.08 + Math.random() * .25) * k, p: Math.random() * 7 })); };
    const draw = t => {
      if (!run) return;
      x += (tx - x) * .06; y += (ty - y) * .06;
      light.style.setProperty('--cx', x * 100 + '%'); light.style.setProperty('--cy', y * 100 + '%');
      cx.clearRect(0, 0, w, h); cx.fillStyle = root.dataset.theme === 'light' ? '#0891b2' : '#a5f0fb';
      const R = Math.min(w, h) * .62;
      for (const p of ps) { p.y -= p.s; p.x += Math.sin(t / 4000 + p.p) * .15; if (p.y < 0) p.y = h; const d = Math.hypot(p.x - x * w, p.y - y * h); cx.globalAlpha = .08 + Math.max(0, 1 - d / R) * .7; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); }
      requestAnimationFrame(draw);
    };
    if (!calm) { size(); addEventListener('resize', size); new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) requestAnimationFrame(draw); }).observe(hero); }
  }

  // Terminal demo: real output from the forecasting project
  const term = $('#term');
  if (term) {
    const out = [
      '$ python -m pytest -q tests\n4 passed\n\n# shapes, no data leakage,\n# repeatable results',
      '$ python train.py\nTarget mode: level\n  level     3.177\n  residual  3.352\nTest MAE=9.395\n\n# five seeds, averaged',
      '$ python demo_show.py\nAverage error (MAE): 9.40 developers\n\n# 35 training rows were not enough.\n# A simple baseline scored 3.94,\n# so I reported that instead.'];
    const tabs = $$('[role=tab]', term), pre = $('pre', term), panel = $('#tp'); let timer, auto, i = 0, touched = false;
    const show = (n, focus) => {
      i = n; clearInterval(timer); clearTimeout(auto);
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === n); t.tabIndex = k === n ? 0 : -1; });
      panel.setAttribute('aria-labelledby', tabs[n].id); if (focus) tabs[n].focus();
      const s = out[n]; if (calm) { pre.textContent = s; return; }
      const start = s.indexOf('\n'); let c = 0;
      timer = setInterval(() => { c += c < start ? 1 : 3; pre.textContent = s.slice(0, c); if (c >= s.length) { clearInterval(timer); if (!touched && n < 2) auto = setTimeout(() => show(n + 1), 2600); } }, 28);
    };
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => { touched = true; show(k); });
      t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); touched = true; show((k + d + 3) % 3, true); } });
    });
    if (!calm) show(0);
  }

  // Project filters
  const fs = $$('.filters button'), grid = $('.grid');
  fs.forEach(b => b.addEventListener('click', () => {
    fs.forEach(o => o.setAttribute('aria-pressed', o === b));
    $$('.card').forEach(c => { c.hidden = b.dataset.f !== 'all' && !c.dataset.cat.split(' ').includes(b.dataset.f); });
    grid.classList.toggle('few', b.dataset.f !== 'all');
  }));

  // Skills hub
  const hub = $('.hub');
  if (hub) {
    const svg = $('.beams'), tiles = $$('.tile'), det = $('.detail'), core = $('.core'); let sel = tiles[0];
    const NS = 'http://www.w3.org/2000/svg';
    const wire = () => {
      const o = hub.getBoundingClientRect(), c = core.getBoundingClientRect(); svg.replaceChildren();
      $$('.cluster', hub).forEach(k => {
        const b = k.getBoundingClientRect(), left = b.left < c.left;
        const x1 = (left ? b.right : b.left) - o.left, y1 = b.top + b.height / 2 - o.top, x2 = (left ? c.left : c.right) - o.left, y2 = c.top + c.height / 2 - o.top, m = (x1 + x2) / 2;
        const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`); if (k.contains(sel)) p.classList.add('hot'); svg.append(p);
      });
    };
    const pick = t => {
      sel = t; tiles.forEach(o => o.setAttribute('aria-pressed', o === t));
      $('h3', det).textContent = t.dataset.n; $('.st', det).textContent = t.dataset.s; $('.tx', det).textContent = t.dataset.t;
      const a = $('a', det); a.hidden = !t.dataset.l; if (t.dataset.l) a.href = t.dataset.l;
      a.textContent = /linux-h|siem|web-app/.test(t.dataset.l) ? 'See the lab plan' : 'See the project';
      det.classList.remove('in'); void det.offsetWidth; det.classList.add('in'); wire();
    };
    tiles.forEach((t, k) => {
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); tiles[(k + d + tiles.length) % tiles.length].focus(); } });
    });
    sel.setAttribute('aria-pressed', 'true'); new ResizeObserver(wire).observe(hub);
  }

  // Scroll-linked lines and story scenes
  const steps = $('.steps'), line = $('.line'), scenes = $$('.scene'), pics = $$('.sc');
  const prog = (el, a, b) => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (innerHeight * a - r.top) / (r.height + innerHeight * b))); };
  let q = false;
  const onScroll = () => {
    q = false; spy();
    if (steps) { const p = calm ? 1 : prog(steps, .85, .18); steps.style.setProperty('--p', p); [...steps.children].forEach((s, i) => s.classList.toggle('lit', p > i / 3 + .05)); }
    if (line) line.style.setProperty('--p', calm ? 1 : prog(line, .7, 0));
    if (scenes.length) { let n = 0; scenes.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .55) n = i; }); pics.forEach((p, i) => p.classList.toggle('on', i === n)); }
  };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', () => { onScroll(); rest(); }); onScroll();
  document.fonts?.ready.then(rest);

  // Contact form: the button sidesteps the mouse until the form is valid. Keyboard and touch are unaffected.
  const form = $('#form');
  if (form) {
    const btn = $('.btn', form), dock = $('.dock', form), note = $('.note', form), fields = $$('input,textarea', form); let side = false;
    btn.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || calm || form.checkValidity()) return;
      side = !side; btn.style.setProperty('--dx', side ? dock.clientWidth - btn.offsetWidth + 'px' : '0px'); note.textContent = 'Fill in every field and I will stay still.';
    });
    form.addEventListener('input', e => { if (e.target.checkValidity()) e.target.removeAttribute('aria-invalid'); if (form.checkValidity()) { side = false; btn.style.setProperty('--dx', '0px'); note.textContent = 'Ready. This opens the message in your email app.'; } });
    form.addEventListener('submit', e => {
      e.preventDefault(); const bad = fields.filter(f => !f.checkValidity()); fields.forEach(f => f.toggleAttribute('aria-invalid', false)); bad.forEach(f => f.setAttribute('aria-invalid', 'true'));
      if (bad.length) { note.textContent = bad[0].type === 'email' && bad[0].value ? 'Enter a full email address, such as name@example.com.' : `Add your ${bad[0].name} to continue.`; bad[0].focus(); return; }
      const d = new FormData(form);
      location.href = `mailto:dareimmanuel58@gmail.com?subject=${encodeURIComponent('Portfolio enquiry from ' + d.get('name'))}&body=${encodeURIComponent(d.get('message') + '\n\n' + d.get('name') + '\n' + d.get('email'))}`;
      note.textContent = 'Your email app should now be open. If not, write to dareimmanuel58@gmail.com.';
    });
  }
})();
