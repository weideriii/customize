// Кнопки сами берут .exe из самого нового релиза. Если GitHub API не ответил,
// остаётся ссылка из HTML на страницу релиза, где файл можно скачать вручную.
const REPO = 'weideriii/customize';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

fetch(`https://api.github.com/repos/${REPO}/releases/latest`)
  .then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(rel => {
    const exe = rel.assets.find(a => a.name.toLowerCase().endsWith('.exe'));
    if (!exe) return;
    $$('.js-download').forEach(a => a.href = exe.browser_download_url);
    const version = rel.tag_name.replace(/^v\.?/i, '');
    $$('.js-note').forEach(n => n.textContent = `Версия ${version} для Windows, ${Math.round(exe.size / 1048576)} МБ`);
  })
  .catch(() => {});

// Love is: галерея и покупка
(() => {
  const img = $('#loveImg'), thumbs = $$('#loveThumbs button'), stub = $('#payStub');
  let n = 0;
  function show(i) {
    n = (i + thumbs.length) % thumbs.length;
    img.src = thumbs[n].firstElementChild.getAttribute('src');
    img.alt = thumbs[n].getAttribute('aria-label');
    $('#loveCount').textContent = `${n + 1} / ${thumbs.length}`;
    thumbs.forEach((t, k) => { t.classList.toggle('on', k === n); t.toggleAttribute('aria-current', k === n); });
    const strip = $('#loveThumbs'), t = thumbs[n];
    strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.clientWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  }
  thumbs.forEach((t, k) => t.onclick = () => show(k));
  $('#lovePrev').onclick = () => show(n - 1);
  $('#loveNext').onclick = () => show(n + 1);
  let x = null;
  img.addEventListener('pointerdown', e => x = e.clientX);
  img.addEventListener('pointerup', e => { if (x !== null && Math.abs(e.clientX - x) > 40) show(n + (e.clientX < x ? 1 : -1)); x = null; });
  img.draggable = false;
  $('#buy').onclick = () => stub.showModal();
})();

// reveal
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
$$('.reveal').forEach(el => io.observe(el));

// scroll: tilt of the launcher shot, parallax of the art
const shot = $('#shot'), art = $('#art');
function onScroll() {
  if (calm) return;
  const vh = innerHeight;
  const p = Math.min(1, Math.max(0, scrollY / (vh * .6)));
  shot.style.setProperty('--tilt', (18 * (1 - p)).toFixed(2) + 'deg');
  const r = art.parentElement.getBoundingClientRect();
  if (r.top < vh && r.bottom > 0) {
    const k = (vh - r.top) / (vh + r.height);
    art.style.setProperty('--y', (-k * r.height * .16).toFixed(1) + 'px');
  }
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// gun packs
const packs = [
  ['lava', 'Лава', 'Камень, а в трещинах огонь.', '#ff7a1a'],
  ['dragon', 'Дракон', 'Зелёный дракон дышит огнём.', '#24d6a8'],
  ['cosmos', 'Космос', 'Фиолетовый космос и планеты.', '#8a5cff'],
  ['toxic', 'Токсик', 'Кислотная краска стекает по фиолетовому.', '#aaff2b'],
  ['tiger', 'Тигр', 'Рыжий в чёрную полоску.', '#ff9b2f'],
  ['love', 'Love is', 'Розовый с сердечками.', '#ff5c9d'],
  ['neon', 'Неон', 'Тёмный со светящимися линиями.', '#a56bff'],
  ['gold', 'Золото', 'Чёрный с золотым узором.', '#ffc94a'],
  ['frost', 'Мороз', 'Синий лёд и снежинки.', '#59c2ff'],
  ['sakura', 'Сакура', 'Светлый с цветами сакуры.', '#ffb7cf']
];
const chips = $('#chips'), gunImg = $('#gunImg'), equip = $('#equip'), timer = $('#timer');
let current = 0, equipped = -1, auto = !calm, seen = false;
packs.forEach(([id, name, , color], i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = name; b.style.setProperty('--c', color);
  b.onclick = () => { auto = false; show(i); };
  chips.append(b);
  new Image().src = `gun-${id}.webp?v=7`;
});
function show(i) {
  current = i;
  const [id, name, text, color] = packs[i];
  gunImg.src = `gun-${id}.webp?v=7`;
  gunImg.alt = `Ган-пак «${name}»`;
  $('#gunName').textContent = `Ган-пак «${name}»`;
  $('#gunText').textContent = text;
  $('.showcase').style.setProperty('--glow', color);
  [...chips.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  paintEquip();
  gunImg.classList.remove('swap'); timer.classList.remove('run');
  void gunImg.offsetWidth;
  gunImg.classList.add('swap');
  if (auto && seen) timer.classList.add('run');
}
function paintEquip() {
  const on = equipped === current;
  equip.textContent = on ? '✓ Стоит' : 'Поставить';
  equip.classList.toggle('on', on);
}
equip.onclick = () => { auto = false; timer.classList.remove('run'); equipped = equipped === current ? -1 : current; paintEquip(); };
timer.addEventListener('animationend', () => show((current + 1) % packs.length));
show(0);
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { seen = true; show(current); o.disconnect(); } }, { threshold: .4 }).observe($('#gun'));

// equalizers
$$('.eq').forEach(eq => {
  const n = +eq.dataset.bars;
  for (let i = 0; i < n; i++) {
    const bar = document.createElement('i');
    const bell = Math.sin(Math.PI * (i + .5) / n);
    bar.style.setProperty('--h', (.2 + bell * (.35 + Math.random() * .45)).toFixed(2));
    bar.style.setProperty('--t', (.35 + Math.random() * .6).toFixed(2) + 's');
    eq.append(bar);
  }
});

// sounds (synthesised, only on click)
let ac;
function tone(build) {
  ac ||= new (window.AudioContext || window.webkitAudioContext)();
  ac.resume(); build(ac, ac.currentTime);
}
const restart = el => { el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); };
$('#hit').onclick = e => {
  restart(e.currentTarget);
  tone((c, t) => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1500, t + .09);
    g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.001, t + .16);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + .17);
  });
};
// выстрел дигла из сборки: файл качаем заранее, играем только по нажатию
const loadDeagle = () => fetch('deagle.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status));
let deagleFile = loadDeagle(), deagle;
deagleFile.catch(() => {});
$('#shoot').onclick = e => {
  restart(e.currentTarget);
  tone(async c => {
    try {
      deagle ||= deagleFile.then(b => c.decodeAudioData(b));
      const s = c.createBufferSource(), g = c.createGain();
      s.buffer = await deagle; g.gain.value = .6;
      s.connect(g).connect(c.destination); s.start();
    } catch { deagle = null; deagleFile = loadDeagle(); deagleFile.catch(() => {}); }
  });
};

// strobes
$$('#strobeBtns button').forEach((b, i, all) => b.onclick = () => {
  all.forEach(x => x.classList.toggle('on', x === b));
  $('#strobe').dataset.mode = i + 1;
});

// dino game: рисунок и правила те же, что у «Динозаврика» в телефоне сборки
(() => {
  const cv = $('#dino'), g = cv.getContext('2d'), P = d => new Path2D(d);
  const LOOP = 400, HOME = 30, G = 1900, JUMP = 590, SLOW = 210, FAST = 400;
  const PINK = '#ff8ab0', DARK = '#ba5f7e', LIGHT = '#ffd3e1', INK = '#2a1020', GREEN = '#5fcf9b', DEEP = '#3f9f78', SUN = '#ffd36b';
  const fill = (d, c) => ({ p: P(d), c }), line = (d, c, w) => ({ p: P(d), c, w });
  const paint = list => list.forEach(s => {
    if (!s.w) { g.fillStyle = s.c; g.fill(s.p); return; }
    g.strokeStyle = s.c; g.lineWidth = s.w; g.lineCap = g.lineJoin = 'round'; g.stroke(s.p);
  });
  const dot = (x, y, r, c) => fill(`M${x} ${y}a${r} ${r} 0 1 0 .01 0Z`, c);
  // позы: 0 стоит, 1 и 2 шаги, 3 прыжок, 4 врезался
  const poses = [0, 1, 2, 3, 3].map((n, i) => {
    const a = [40, 36, 41, 38][n], b = [40, 41, 36, 36][n], dead = i === 4;
    return [
      fill('M17 38C8 39 2 34 1 26C5 31 10 31 14 28Z', PINK), fill('M20 12L14 10L17 17ZM17 19L10 18L14 25Z', DARK),
      fill(`M13 ${a}h7v4a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2Z`, DARK), fill(`M23 ${b}h7v4a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2Z`, PINK),
      fill('M18 14C18 7 23 4 30 4H36C42 4 46 8 46 13C46 19 42 22 36 22H33C34 25 34 28 34 31C34 38 30 42 23 42C15 42 11 37 12 30C13 24 18 21 18 14Z', PINK),
      fill('M27 25C31 26 32 29 32 32C32 37 29 40 25 40C23 36 23 29 27 25Z', LIGHT), line('M31 28l4 2', DARK, 2.4),
      ...(dead ? [line('M32 9.5l4 4M36 9.5l-4 4', INK, 1.7)] : [dot(34, 9, 2.6, INK), dot(34.9, 9.8, .9, '#fff')]),
      dot(39.5, 14.3, 1.7, LIGHT), line(dead ? 'M37 19h4' : 'M36 18.4c1.5 1.2 3.5 1.2 5 0', DARK, 1.3)
    ];
  });
  const cactus = (x, h, big) => {
    const t = 46 - h, w = big ? 8 : 6, c = x + 8;
    return [line(`M${c} ${t + w / 2}V46`, GREEN, w), line(`M${c} ${t + h * .62}h-5.5v${-h * .24}`, GREEN, 4),
      line(`M${c} ${t + h * .72}h5.5v${-h * .28}`, DEEP, 4), dot(c, t - 1.5, 2.5, SUN)];
  };
  const bird = up => [fill('M8 13C10 8 17 7 22 9L31 7L26 13C24 18 13 19 8 13Z', '#b9a2ff'), fill('M8 13L0 14.5L9 10Z', SUN),
    fill(up ? 'M15 11L18 0L24 10Z' : 'M15 12L19 23L24 12Z', '#8f78e0'), dot(11.5, 10.6, 1.1, INK)];
  const wings = [bird(true), bird(false)];
  const kinds = [
    { w: 17, h: 32, from: 0, pic: cactus(0, 32) },
    { w: 32, h: 32, from: 0, pic: [...cactus(0, 32), ...cactus(16, 27)] },
    { w: 17, h: 42, from: 0, pic: cactus(0, 42, true) },
    { w: 48, h: 33, from: 265, pic: [...cactus(0, 28), ...cactus(16, 33), ...cactus(31, 26)] },
    { w: 33, h: 42, from: 285, pic: [...cactus(0, 42, true), ...cactus(17, 34)] },
    { w: 34, h: 20, y: 6, from: 250 }, { w: 34, h: 20, y: 62, from: 250 }
  ];
  const hills = P('M0 60V38C22 38 34 14 58 14C84 14 92 40 116 40C136 40 146 26 166 26C190 26 200 48 226 48C252 48 262 8 292 8C324 8 332 38 356 38C376 38 384 38 400 38H401V60Z');
  const dots = P('M12 9h16M52 15h6M88 8h9M131 13h22M178 8h5M214 16h12M262 9h26M308 15h6M337 8h10M372 14h15');
  let k = 2, W = 480, H = 240, land = 187;                    // размеры в единицах игры
  let state = 'ready', best = 0, visible = false, raf = 0, last = 0, over = 0, record = false, down = false;
  let y, v, speed, run, next, list, time, day;
  try { best = Math.floor(+localStorage.getItem('dino2')) || 0; } catch {}
  const score = () => Math.floor(run / 23), digits = n => String(n).padStart(5, '0');
  function reset() { y = v = run = time = day = 0; speed = SLOW; next = 340; list = []; }
  function size() {
    const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    cv.width = Math.round(w * r); cv.height = Math.round(h * r);
    W = w < 480 ? 340 : 480; k = cv.width / W; H = cv.height / k; land = H * .78; draw();
  }
  const at = (x, yy, f) => { g.save(); g.translate(x, yy); f(); g.restore(); };
  function text(t, x, yy, px, c, align = 'left', weight = 700) { g.font = `${weight} ${px}px "Golos Text",sans-serif`; g.textAlign = align; g.fillStyle = c; g.fillText(t, x, yy); }
  function draw() {
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = '#1f1929'; g.fillRect(0, 0, W, H);
    if (day > 0) { const s = g.createLinearGradient(0, 0, 0, land); s.addColorStop(0, '#5b4a86'); s.addColorStop(1, '#e59ab4'); g.globalAlpha = day; g.fillStyle = s; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    paint([dot(W - 46, 34, 13, '#ffe9c9')]);
    g.globalAlpha = .6; [[.18, .17], [.42, .09], [.61, .24], [.3, .33], [.86, .4], [.74, .12], [.07, .3]].forEach(([a, b]) => paint([dot(W * a, H * b, .9, '#fff')])); g.globalAlpha = 1;
    for (let x = -(run * .18 % LOOP); x < W; x += LOOP) at(x, land - 60, () => { g.fillStyle = '#4a3a58'; g.fill(hills); });
    g.fillStyle = '#2c2338'; g.fillRect(0, land, W, H - land); g.fillStyle = '#7a6688'; g.fillRect(0, land, W, 1.5);
    for (let x = -(run % LOOP); x < W; x += LOOP) at(x, land + 6, () => { g.strokeStyle = '#7a6688'; g.lineWidth = 2.2; g.lineCap = 'round'; g.stroke(dots); });
    list.forEach(o => at(o.x, land - (o.pic ? 46 : 24 + o.y), () => paint(o.pic || wings[Math.floor(time * 6) % 2])));
    at(HOME, land - 46 - y, () => paint(poses[state === 'over' ? 4 : state === 'ready' ? 0 : y ? 3 : 1 + Math.floor(time * 9) % 2]));
    if (best) text('Рекорд ' + digits(best), 14, 22, 10, 'rgba(255,255,255,.65)', 'left', 500);
    text(digits(score()), W - 14, 23, 14, '#fff', 'right');
    if (state !== 'run') {
      const c = W / 2, t = Math.max(38, land / 2 - 40), dead = state === 'over';
      text(dead ? (record ? 'Новый рекорд!' : 'Врезались') : 'Динозаврик', c, t, 18, '#fff', 'center');
      text(dead ? 'Очки: ' + score() : 'Клик или пробел: прыжок', c, t + 17, 10.5, 'rgba(255,255,255,.8)', 'center', 500);
      g.fillStyle = PINK; g.beginPath(); g.roundRect(c - 42, t + 28, 84, 27, 8); g.fill();
      text(dead ? 'Ещё раз' : 'Играть', c, t + 45.5, 12, '#1b1c2b', 'center');
    }
  }
  function add() {
    const fit = kinds.filter(o => speed >= o.from), o = fit[Math.floor(Math.random() * fit.length)];
    list.push({ x: W + 10, w: o.w, h: o.h, y: o.y || 0, pic: o.pic }); next = speed * (.95 + Math.random() * .9) + o.w;
  }
  function step(dt) {
    const d = speed * dt; time += dt; run += d; speed = Math.min(FAST, SLOW + run / 100);
    day = Math.min(1, Math.max(0, day + (Math.floor(score() / 300) % 2 ? dt : -dt) / 1.2));
    if (y > 0) { v -= G * (down ? 2.4 : 1) * dt; y += v * dt; if (y <= 0) y = v = 0; }
    next -= d; if (next <= 0) add();
    list.forEach(o => o.x -= d * (o.pic ? 1 : 1.08)); list = list.filter(o => o.x > -60);
    return list.some(o => o.x + 3 < HOME + 36 && o.x + o.w - 3 > HOME + 12 && y < o.y + o.h - 3 && y + 42 > o.y + 2);
  }
  function tick(t) {
    let dt = (t - last) / 1000; last = t;
    if (!(dt > 0 && dt < .25)) dt = 0;                        // вкладку прятали: игра ждала
    for (; dt > 0 && state === 'run'; dt -= 1 / 60) if (step(Math.min(dt, 1 / 60))) {
      state = 'over'; over = performance.now(); record = score() > best;
      if (record) { best = score(); try { localStorage.setItem('dino2', best); } catch {} }
    }
    draw();
    if (state === 'run' && visible) raf = requestAnimationFrame(tick);
  }
  function go() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(tick); }
  function jump() {
    if (state === 'run') { if (!y) { v = JUMP; y = .01; } return; }
    if (state === 'over' && performance.now() - over < 450) return;   // лишнее нажатие не запускает игру сразу
    reset(); state = 'run'; go();
  }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.focus({ preventScroll: true }); jump(); });
  cv.addEventListener('keydown', e => {
    if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) jump(); }
    else if (e.code === 'ArrowDown' && state === 'run') { e.preventDefault(); down = true; }
  });
  cv.addEventListener('keyup', e => { if (e.code === 'ArrowDown') down = false; });
  cv.addEventListener('blur', () => down = false);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && state === 'run') go(); }).observe(cv);
  reset(); size(); new ResizeObserver(size).observe(cv);
  document.fonts.load('700 18px "Golos Text"', 'Динозаврик').then(draw, () => {});
})();

// snow
(() => {
  if (calm) return;
  const cv = $('#snow'), g = cv.getContext('2d');
  let w, h, flakes;
  function size() {
    w = cv.width = innerWidth; h = cv.height = innerHeight;
    flakes = Array.from({ length: Math.min(110, w / 12) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: .6 + Math.random() * 2, v: 14 + Math.random() * 34, p: Math.random() * 7
    }));
  }
  addEventListener('resize', size); size();
  let last = 0;
  requestAnimationFrame(function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.55)';
    for (const f of flakes) {
      f.y += f.v * dt; f.x += Math.sin(t / 1400 + f.p) * 12 * dt;
      if (f.y > h) { f.y = -4; f.x = Math.random() * w; }
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill();
    }
    requestAnimationFrame(frame);
  });
})();
