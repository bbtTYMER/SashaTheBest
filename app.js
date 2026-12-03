const ARTIST = '!TYMerr';
const T = [
  {t:'Last Summer', f:'audio/last-summer.mp3', id:'summer', c:['#ff8a3d','#7b2cff']},
  {t:'Заново завоевать', f:'audio/zanovo.mp3', id:'zanovo', c:['#18c6c0','#2b5bff']},
  {t:'Queen', f:'audio/queen.mp3', id:'queen', c:['#ff4d8d','#ffb13d']}
];
const $ = i => document.getElementById(i), a = $('a'), ly = $('ly');
const S = (p, x = '') => `<svg viewBox="0 0 24 24" ${x}>${p}</svg>`;
const I = {
  play: S('<path d="M8 5v14l11-7z"/>'),
  pause: S('<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>'),
  prev: S('<path d="M6 6h2v12H6zM9.5 12 18 18V6z"/>'),
  next: S('<path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/>'),
  sh: S('<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'),
  rp: S('<path d="M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3"/>'),
  vol: S('<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/>'),
  mute: S('<path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>')
};
let cur = 0, lines = [], act = -2, shuffle = false, rep = 0, hold = 0, ht;
const fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
const parse = s => s.trim().split('\n').map(l => {
  const m = l.match(/^\[(\d+):(\d+\.?\d*)\]\s*(.*)$/);
  return m && {t: +m[1] * 60 + +m[2], x: m[3]};
}).filter(Boolean);
const fill = (el, v) => el.style.setProperty('--p', v + '%');

// иконки
$('pv').innerHTML = I.prev; $('nx').innerHTML = I.next; $('pl').innerHTML = I.play;
$('sh').innerHTML = I.sh; $('rp').innerHTML = I.rp; $('mu').innerHTML = I.vol;

// список треков
T.forEach((k, i) => {
  const d = document.createElement('div');
  d.className = 't'; d.tabIndex = 0;
  d.innerHTML = `<i style="background:linear-gradient(135deg,${k.c[0]},${k.c[1]})"></i><b>${k.t}</b><span class="eq"><s></s><s></s><s></s></span>`;
  d.onclick = () => load(i, true);
  d.onkeydown = e => { if (e.key === 'Enter') load(i, true); };
  $('tracks').append(d);
});

function load(i, play) {
  cur = i; const k = T[i], r = document.documentElement.style;
  a.src = k.f;
  $('tt').textContent = k.t; $('ta').textContent = ARTIST; $('cl').textContent = k.t[0];
  r.setProperty('--c1', k.c[0]); r.setProperty('--c2', k.c[1]);
  document.title = k.t + ' — ' + ARTIST;
  lines = parse(LYRICS[k.id]); act = -2;
  ly.innerHTML = '';
  lines.forEach(l => {
    const d = document.createElement('div');
    d.className = 'l'; d.textContent = l.x;
    d.onclick = () => { a.currentTime = l.t; a.play(); };
    ly.append(d);
  });
  ly.scrollTop = 0;
  document.querySelectorAll('.t').forEach((e, j) => e.classList.toggle('on', j === i));
  $('seek').value = 0; fill($('seek'), 0); $('cur').textContent = '0:00'; $('dur').textContent = '0:00';
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({title: k.t, artist: ARTIST});
  if (play) a.play();
}

function tick() {
  const t = a.currentTime, d = a.duration;
  // прогресс
  if (isFinite(d)) { $('seek').value = t / d * 1000; fill($('seek'), t / d * 100); $('dur').textContent = fmt(d); }
  $('cur').textContent = fmt(t);
  // синхронизация текста
  let n = -1;
  for (let i = 0; i < lines.length; i++) { if (lines[i].t <= t + .15) n = i; else break; }
  if (n !== act) {
    act = n;
    [...ly.children].forEach((e, i) => {
      e.classList.toggle('a', i === n);
      e.style.setProperty('--b', Math.min(Math.abs(i - n) * .7, 4) + 'px');
    });
    const el = ly.children[n];
    if (el && !hold) ly.scrollTo({top: el.offsetTop - ly.clientHeight * .32 + el.offsetHeight / 2, behavior: 'smooth'});
  }
  if (!a.paused) requestAnimationFrame(tick);
}

function next() {
  let n = (cur + 1) % T.length;
  if (shuffle) do { n = Math.floor(Math.random() * T.length); } while (n === cur && T.length > 1);
  load(n, true);
}
function prev() {
  if (a.currentTime > 3) a.currentTime = 0;
  else load((cur - 1 + T.length) % T.length, true);
}

a.addEventListener('play', () => { $('pl').innerHTML = I.pause; document.body.classList.add('playing'); requestAnimationFrame(tick); });
a.addEventListener('pause', () => { $('pl').innerHTML = I.play; document.body.classList.remove('playing'); });
['timeupdate', 'seeked', 'loadedmetadata'].forEach(e => a.addEventListener(e, () => { if (a.paused) tick(); }));
a.addEventListener('ended', () => {
  if (rep === 2) { a.currentTime = 0; a.play(); }
  else if (rep === 1 || shuffle || cur < T.length - 1) next();
  else { load(0, false); }
});

$('pl').onclick = () => a.paused ? a.play() : a.pause();
$('nx').onclick = next; $('pv').onclick = prev;
$('sh').onclick = e => { shuffle = !shuffle; e.currentTarget.classList.toggle('on', shuffle); };
$('rp').onclick = e => { rep = (rep + 1) % 3; const b = e.currentTarget; b.classList.toggle('on', rep > 0); b.dataset.m = rep === 2 ? '1' : ''; };
$('seek').oninput = e => { if (isFinite(a.duration)) { a.currentTime = e.target.value / 1000 * a.duration; fill(e.target, e.target.value / 10); } };
$('vol').oninput = e => { a.volume = e.target.value / 100; a.muted = false; fill(e.target, e.target.value); $('mu').innerHTML = a.volume ? I.vol : I.mute; };
$('mu').onclick = () => { a.muted = !a.muted; $('mu').innerHTML = a.muted ? I.mute : I.vol; };
a.volume = .8; fill($('vol'), 80);

// ручная прокрутка текста — на 2.5 с отключает автоскролл
['wheel', 'touchmove'].forEach(e => ly.addEventListener(e, () => { hold = 1; clearTimeout(ht); ht = setTimeout(() => hold = 0, 2500); }, {passive: true}));

// клавиатура
document.addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); $('pl').click(); }
  else if (e.code === 'ArrowRight') a.currentTime = Math.min(a.duration || 0, a.currentTime + 5);
  else if (e.code === 'ArrowLeft') a.currentTime = Math.max(0, a.currentTime - 5);
});

// управление с экрана блокировки / наушников
if ('mediaSession' in navigator) {
  const m = navigator.mediaSession;
  m.setActionHandler('play', () => a.play()); m.setActionHandler('pause', () => a.pause());
  m.setActionHandler('previoustrack', prev); m.setActionHandler('nexttrack', next);
}

load(0, false);
