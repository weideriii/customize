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
  ['love', 'Love is', 'Розовый с сердечками.', '#ff5c9d'],
  ['neon', 'Неон', 'Тёмный со светящимися линиями.', '#a56bff'],
  ['gold', 'Золото', 'Чёрный с золотым узором.', '#ffc94a'],
  ['lava', 'Лава', 'Камень, а в трещинах огонь.', '#ff7a1a'],
  ['frost', 'Мороз', 'Синий лёд и снежинки.', '#59c2ff'],
  ['cosmos', 'Космос', 'Фиолетовый космос и планеты.', '#8a5cff'],
  ['sakura', 'Сакура', 'Светлый с цветами сакуры.', '#ffb7cf'],
  ['tiger', 'Тигр', 'Рыжий в чёрную полоску.', '#ff9b2f'],
  ['toxic', 'Токсик', 'Кислотная краска стекает по фиолетовому.', '#aaff2b'],
  ['dragon', 'Дракон', 'Зелёный дракон дышит огнём.', '#24d6a8']
];
const chips = $('#chips'), gunImg = $('#gunImg'), equip = $('#equip'), timer = $('#timer');
let current = 0, equipped = -1, auto = !calm, seen = false;
packs.forEach(([id, name, , color], i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = name; b.style.setProperty('--c', color);
  b.onclick = () => { auto = false; show(i); };
  chips.append(b);
  new Image().src = `gun-${id}.webp`;
});
function show(i) {
  current = i;
  const [id, name, text, color] = packs[i];
  gunImg.src = `gun-${id}.webp`;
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

// dino game
(() => {
  const cv = $('#dino'), g = cv.getContext('2d'), W = 720, H = 360, GROUND = 300;
  let y, vy, cacti, speed, score, best = 0, state = 'idle', visible = false, raf = 0, last = 0;
  try { best = +localStorage.getItem('dino') || 0; } catch {}
  function reset() { y = 0; vy = 0; cacti = [{ x: W + 80, h: 56 }]; speed = 360; score = 0; }
  function box(x, yy, w, h, r = 6) { g.beginPath(); g.roundRect(x, yy, w, h, r); g.fill(); }
  function draw() {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#2c2c2c'; g.beginPath(); g.moveTo(0, GROUND);
    for (let x = 0; x <= W; x += 20) g.lineTo(x, 225 + Math.sin(x / 85) * 30);
    g.lineTo(W, GROUND); g.fill();
    g.fillStyle = '#777'; g.fillRect(0, GROUND, W, 2);
    g.fillStyle = '#cfcfcf';
    cacti.forEach(c => { box(c.x, GROUND - c.h, 18, c.h, 9); box(c.x - 12, GROUND - c.h + 16, 16, 10); box(c.x + 14, GROUND - c.h + 26, 16, 10); });
    const b = GROUND - y, step = state === 'run' && y === 0 ? Math.floor(score) % 2 : 0;
    g.fillStyle = '#bdbdbd';
    box(70, b - 48, 40, 34, 14); box(90, b - 74, 36, 32, 12); box(52, b - 40, 30, 14, 7);
    box(76, b - 18, 11, step ? 12 : 18, 3); box(96, b - 18, 11, step ? 18 : 12, 3);
    g.fillStyle = '#000'; g.beginPath(); g.arc(112, b - 62, 4, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '700 22px "Golos Text",sans-serif'; g.textAlign = 'right';
    g.fillText(`Рекорд ${best}   ${Math.floor(score)}`, W - 20, 38);
    if (state !== 'run') {
      g.textAlign = 'center';
      g.fillText(state === 'over' ? 'Ещё раз? Клик или пробел' : 'Клик или пробел: прыжок', W / 2, 120);
    }
  }
  function tick(t) {
    const dt = Math.min(.033, (t - last) / 1000 || 0); last = t;
    vy -= 2100 * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = 0;
    speed += 9 * dt; score += 10 * dt;
    cacti.forEach(c => c.x -= speed * dt);
    if (cacti.at(-1).x < W - 270 - Math.random() * 260) cacti.push({ x: W + 20, h: 40 + Math.random() * 34 });
    if (cacti[0].x < -40) cacti.shift();
    if (cacti.some(c => c.x < 116 && c.x + 18 > 74 && y < c.h - 8)) {
      state = 'over'; best = Math.max(best, Math.floor(score));
      try { localStorage.setItem('dino', best); } catch {}
    }
    draw();
    if (state === 'run' && visible) raf = requestAnimationFrame(tick);
  }
  function go() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(tick); }
  function jump() {
    if (state !== 'run') { reset(); state = 'run'; vy = 700; go(); }
    else if (y === 0) vy = 700;
  }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.focus({ preventScroll: true }); jump(); });
  cv.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) jump(); } });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && state === 'run') go(); }).observe(cv);
  reset(); draw();
  document.fonts.ready.then(() => { if (state === 'idle') draw(); });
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
