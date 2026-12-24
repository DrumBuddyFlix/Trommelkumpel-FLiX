/**
 * computer.js – der Computer auf dem Schreibtisch im Dachboden-Büro (Vorgabe 04.12.2026).
 *
 * Pop-up nach dem Hausstandard (verschwommen, Flix dabei, Tipp in den Rand = zu): ein großer Bildschirm mit
 * „FlixOS“-Schreibtisch. Drei Symbole:
 *   Ablage  – Ordner Noten / Audio / Video (js/ablage.js). Noten: Taktstücke aus den Übungen („💾 Noten sichern“),
 *             🗑 zweimal tippen = wegwerfen, „📝 Blatt gestalten“ → Schreibtisch mit dem Blatt der Stunde (js/notenblatt.js).
 *             Audio: Datei antippen → Pop-up: ▶ anhören, wie oft hintereinander (×1–8), 📸 Ab ins Büro („Audio holen“ → MP3).
 *             Video: vorbereitet, noch leer.
 *   Pong    – Schläger links mit dem Finger ziehen, Flix spielt rechts. Bis 5.
 *   Snake   – wischen oder Pfeiltasten; Äpfel = Achtelnoten 🎵.
 */
import { clickSfx } from './sound.js';
import { ablageList, ablageRemove, audioBuffer, repeatBuffer, toWav } from './ablage.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let el = null, app = null, stopApp = null, ac = null, clockTimer = 0;
const $ = (s) => el.querySelector(s);

function say(t) { const b = $('.ttt-bubble'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }

/** kurzer Piep für die Spiele (eigener Kontext, zählt nicht als Übezeit) */
function blip(freq, dur = 0.06, type = 'square', vol = 0.06) {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.uiSounds = true; }
    if (ac.state !== 'running') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* ohne Ton */ }
}

const ICONS = {
  ablage: '<svg viewBox="0 0 64 52" aria-hidden="true"><path d="M2,8 q0,-6 6,-6 h16 l6,6 h26 q6,0 6,6 v32 q0,6 -6,6 h-48 q-6,0 -6,-6 Z" fill="#ffc94d"/><path d="M2,18 h60 v28 q0,6 -6,6 h-48 q-6,0 -6,-6 Z" fill="#ffd970"/><rect x="12" y="10" width="26" height="12" rx="2" fill="#fff" transform="rotate(-6 25 16)"/></svg>',
  pong: '<svg viewBox="0 0 64 52" aria-hidden="true"><rect width="64" height="52" rx="8" fill="#1d1f25"/><path d="M32,6 v40" stroke="#495057" stroke-width="2" stroke-dasharray="4 4"/><rect x="8" y="14" width="5" height="18" rx="2" fill="#7ff5ea"/><rect x="51" y="22" width="5" height="18" rx="2" fill="#ff8fa3"/><circle cx="38" cy="20" r="4" fill="#fff"/></svg>',
  snake: '<svg viewBox="0 0 64 52" aria-hidden="true"><rect width="64" height="52" rx="8" fill="#2b8a3e"/><path d="M10,40 H30 V24 H46 V14" fill="none" stroke="#b2f2bb" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="46" cy="14" r="5" fill="#d3f9d8"/><text x="54" y="44" font-size="14" text-anchor="middle">🎵</text></svg>',
};

function build() {
  el = document.createElement('div');
  el.id = 'pcOverlay';
  el.className = 'overlay time-overlay ttt-overlay pc-overlay';
  el.hidden = true;
  el.innerHTML = `
  <div class="ttt-scene pc-scene" role="dialog" aria-modal="true" aria-label="Computer im Dachboden-Büro">
    <button class="hud-btn time-close ttt-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ttt-bubble tail-down" aria-live="polite"></p>
    <div class="pc-stage">
      <img class="buddy pc-buddy" data-fixed src="assets/flix/winken.svg" alt="Flix">
      <div class="pc-monitor">
        <div class="pc-screen">
          <div class="pc-bar"><b>♪ FlixOS</b><span class="pc-clock"></span></div>
          <div class="pc-desk">
            <button class="pc-icon" data-app="ablage">${ICONS.ablage}<span>Ablage</span></button>
            <button class="pc-icon" data-app="pong">${ICONS.pong}<span>Pong</span></button>
            <button class="pc-icon" data-app="snake">${ICONS.snake}<span>Snake</span></button>
          </div>
          <section class="pc-win" hidden>
            <header><button class="pc-back" hidden aria-label="Zurück zur Ablage">‹</button><b class="pc-title"></b><button class="pc-x" aria-label="Fenster schließen">✕</button></header>
            <div class="pc-body"></div>
          </section>
          <div class="pc-boot" aria-hidden="true"><b>♪ FlixOS</b><i></i></div>
        </div>
        <div class="pc-chin" aria-hidden="true"><i></i></div>
      </div>
      <div class="pc-stand" aria-hidden="true"></div>
    </div>
  </div>
`;
  document.body.append(el);
  el.querySelector('.ttt-close').addEventListener('click', close);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.matches('.pc-scene, .pc-stage')) close(); });
  el.querySelector('.pc-desk').addEventListener('click', (e) => { const b = e.target.closest('[data-app]'); if (b) { clickSfx(); openApp(b.dataset.app); } });
  el.querySelector('.pc-x').addEventListener('click', () => { clickSfx(); closeApp(); });
  el.querySelector('.pc-back').addEventListener('click', () => { clickSfx(); openApp('ablage'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el && !el.hidden) close(); });
}

function tick() { const d = new Date(); $('.pc-clock').textContent = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); }

function win(title, html, back = false) {
  stopApp?.(); stopApp = null;
  const w = $('.pc-win');
  w.hidden = false;
  w.classList.remove('full');
  $('.pc-title').textContent = title;
  $('.pc-back').hidden = !back;
  $('.pc-body').innerHTML = html;
  return $('.pc-body');
}

function closeApp() {
  stopApp?.(); stopApp = null;
  app = null;
  $('.pc-win').hidden = true;
  say('Was machen wir? Ablage, Pong oder Snake?');
}

function openApp(name) {
  app = name;
  if (name === 'ablage') ablage();
  else if (name === 'pong') pong();
  else if (name === 'snake') snake();
  else if (name.startsWith('ablage:')) folder(name.slice(7));
}

/* ---------- Ablage ---------- */
const FOLDERS = [
  ['noten', 'Noten', '🎼', 'Blatt der Stunde gestalten'],
  ['audio', 'Audio', '🎧', 'anhören, wiederholen, ab ins Büro'],
  // ['video', 'Video', '🎬'] – kommt dazu, wenn es Videos gibt (Vorgabe 10.12.2026: keine Platzhalter zeigen)
];

async function ablage() {
  const body = win('Ablage', '<div class="pc-folders"></div>');
  const counts = await Promise.all(FOLDERS.map(([t]) => ablageList(t).then((l) => l.length)));
  if (app !== 'ablage') return;
  body.querySelector('.pc-folders').innerHTML = FOLDERS.map(([t, name, ico, sub], i) =>
    `<button class="pc-folder" data-folder="${t}"><span class="pc-fico">${ICONS.ablage}<em>${ico}</em></span><b>${name}</b><small>${counts[i]} ${counts[i] === 1 ? 'Eintrag' : 'Einträge'} · ${sub}</small></button>`).join('');
  body.querySelector('.pc-folders').addEventListener('click', (e) => { const b = e.target.closest('[data-folder]'); if (b) { clickSfx(); openApp(`ablage:${b.dataset.folder}`); } });
  say('Die Ablage: Hier landet alles, was du in der App sicherst. Such dir einen Ordner aus!');
}

async function folder(type) {
  const [, name] = FOLDERS.find(([t]) => t === type);
  const body = win(`Ablage › ${name}`, '<p class="pc-wait">Moment …</p>', true);
  const items = await ablageList(type);
  if (app !== `ablage:${type}`) return;
  if (type === 'noten') return noten(body, items);
  if (type === 'audio') return audio(body, items);
  body.innerHTML = '<div class="pc-empty"><span>🎬</span><p>Noch leer.<br>Bald kannst du hier Videos sichern – z.&nbsp;B. dich beim Üben.</p></div>';
  say('Videos kommen bald hier rein.');
}

function noten(body, items) {
  if (!items.length) {
    body.innerHTML = `<div class="pc-empty"><span>🎼</span><p>Noch leer.<br>In den Übungen gibt es den Knopf „💾 Noten sichern“ –<br>alles, was du dort sicherst, landet hier.</p></div>`;
    say('Noch keine Noten in der Ablage.');
    return;
  }
  const day = (d) => new Date(d).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
  body.innerHTML = `<div class="pc-cards">${items.map((it) => `<div class="pc-card nb-card" data-id="${esc(it.id)}">
      <span class="pc-thumb${it.paper ? ' paper' : ''}"><img src="${esc(it.dataUrl || '')}" alt=""></span><b>${esc(it.title)}</b><small>${esc(day(it.date))}</small>
      <button class="pc-del" aria-label="${esc(it.title)} wegwerfen">🗑</button></div>`).join('')}</div>
    <footer class="pc-foot"><span class="pc-sel">${items.length} Taktstück${items.length === 1 ? '' : 'e'} in der Ablage.</span>
    <button class="btn pc-blatt">📝 Blatt gestalten</button></footer>`;
  body.querySelector('.pc-cards').addEventListener('click', async (e) => {
    const del = e.target.closest('.pc-del'); if (!del) return;
    clickSfx();
    if (!del.classList.contains('sure')) {             // zweimal tippen = wegwerfen
      del.classList.add('sure'); del.textContent = 'Sicher?';
      setTimeout(() => { if (del.isConnected) { del.classList.remove('sure'); del.textContent = '🗑'; } }, 2600);
      return;
    }
    await ablageRemove(del.closest('.pc-card').dataset.id);
    folder('noten');
  });
  body.querySelector('.pc-blatt').addEventListener('click', () => { clickSfx(); import('./notenblatt.js').then((m) => m.openNotenblatt()); });
  say('Deine Taktstücke! Tipp auf „Blatt gestalten“ – dann geht’s an den Schreibtisch.');
}

/* Audio (Vorgabe 15.12.2026): Datei antippen → Pop-up mit ▶ Play, „wie oft hintereinander“ und 📸 Ab ins Büro.
   Ab ins Büro = wie beim Notenblatt: die Aufnahme geht über assets + db (`audio/<id>`) in den Büro-Chat; dort sagt man
   „Audio holen“ und Claude legt sie als MP3 zum Herunterladen bereit. Ohne claude.ai wird direkt eine WAV heruntergeladen. */
const twoD = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${d.getFullYear()}-${twoD(d.getMonth() + 1)}-${twoD(d.getDate())} ${twoD(d.getHours())}-${twoD(d.getMinutes())}`;
async function cap(name) { try { return window.claude?.use ? await window.claude.use(name) : null; } catch (e) { return null; } }

/** Die Ablage im Artifact nimmt keine Audio-Dateien an (nur Bilder, Video, PDF …). Deshalb kommt die WAV als
 *  Anhang in ein kleines PDF (Umschlag, Vorgabe 22.12.2026). Claude holt sie beim „Audio holen“ wieder heraus. */
async function wavInPdf(wav, name) {
  const data = new Uint8Array(await wav.arrayBuffer());
  const enc = new TextEncoder(), chunks = [], offs = []; let len = 0;
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
  const fn = (name.normalize('NFKD').replace(/[^\x20-\x7e]/g, '').replace(/[()\\]/g, '').trim() || 'audio') + '.wav';
  const text = `BT /F1 16 Tf 60 780 Td (Trommelkumpel Flix - Audio fuer den Buero-Chat: ${fn}) Tj ET`;
  put('%PDF-1.7\n');
  obj(1, () => put(`<< /Type /Catalog /Pages 2 0 R /Names << /EmbeddedFiles << /Names [(${fn}) 6 0 R] >> >> >>`));
  obj(2, () => put('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3, () => put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>'));
  obj(4, () => put(`<< /Length ${text.length} >>\nstream\n${text}\nendstream`));
  obj(5, () => put('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'));
  obj(6, () => put(`<< /Type /Filespec /F (${fn}) /UF (${fn}) /EF << /F 7 0 R >> >>`));
  obj(7, () => { put(`<< /Type /EmbeddedFile /Subtype /audio#2Fwav /Length ${data.length} >>\nstream\n`); put(data); put('\nendstream'); });
  const xref = len;
  put(`xref\n0 8\n0000000000 65535 f \n${[1, 2, 3, 4, 5, 6, 7].map((n) => `${String(offs[n]).padStart(10, '0')} 00000 n \n`).join('')}`);
  put(`trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: 'application/pdf' });
}

function audio(body, items) {
  const day = (d) => (d ? new Date(d).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }) : '');
  body.innerHTML = `<ul class="pc-list">${items.map((it) => `<li><button class="pc-afile" data-id="${esc(it.id)}">
      <span class="pc-aico" aria-hidden="true">🎧</span><span class="pc-name"><b>${esc(it.title)}</b><small>${esc([it.from, day(it.date)].filter(Boolean).join(' · '))}</small></span><span class="pc-open" aria-hidden="true">›</span></button></li>`).join('')}</ul>
    <p class="pc-hint">Tipp eine Aufnahme an. Neue kommen aus dem Beat-Labor („🎧 Audio sichern“ in der Essenz).</p>
    <div class="pc-pop" hidden></div>`;
  const pop = body.querySelector('.pc-pop');
  let src = null, cur = null, reps = 1;
  const stop = () => {
    try { src?.stop(); } catch (e) { /* */ }
    src = null;
    const b = pop.querySelector('.pc-aplay'); if (b) b.textContent = '▶ Play';
  };
  const closePop = () => { stop(); pop.hidden = true; cur = null; };
  stopApp = closePop;
  const open = (it) => {
    cur = it; reps = 1;
    pop.innerHTML = `<div class="pc-pcard" role="dialog" aria-label="${esc(it.title)}">
      <span class="pc-abig" aria-hidden="true">🎧</span><b>${esc(it.title)}</b><small>${esc(it.from || '')}</small>
      <button class="btn go pc-aplay">▶ Play</button>
      <span class="pc-rep"><button data-d="-1" aria-label="Weniger oft">−</button><b>× 1</b><button data-d="1" aria-label="Öfter">+</button></span>
      <div class="pc-arow"><button class="btn pc-aexp">📸 Ab ins Büro</button>${it.fixed ? '' : '<button class="btn secondary pc-adel" aria-label="Wegwerfen">🗑</button>'}</div></div>`;
    pop.hidden = false;
    say('Mit ▶ hörst du rein. Plus und Minus: wie oft hintereinander. 📸 schickt sie ins Büro.');
  };
  body.querySelector('.pc-list').addEventListener('click', (e) => {
    const f = e.target.closest('.pc-afile'); if (!f) return;
    clickSfx(); open(items.find((x) => x.id === f.dataset.id));
  });
  pop.addEventListener('click', async (e) => {
    if (e.target === pop) { closePop(); return; }                         // Tipp in den Rand = zu
    const it = cur; if (!it) return;
    const d = e.target.closest('[data-d]');
    if (d) {
      clickSfx();
      reps = Math.max(1, Math.min(8, reps + +d.dataset.d));
      pop.querySelector('.pc-rep b').textContent = `× ${reps}`;
      return;
    }
    if (e.target.closest('.pc-aplay')) {
      if (src) { stop(); return; }
      try {
        if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.uiSounds = true; }
        if (ac.state !== 'running') await ac.resume();
        const buf = repeatBuffer(await audioBuffer(it), reps);
        src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.start();
        const me = src; src.onended = () => { if (src === me) stop(); };
        pop.querySelector('.pc-aplay').textContent = '■ Stop';
        say(`${it.title} läuft – ${reps}-mal hintereinander.`);
      } catch (err) { say('Hm, das lässt sich gerade nicht abspielen.'); }
      return;
    }
    const del = e.target.closest('.pc-adel');
    if (del) {
      clickSfx();
      if (!del.classList.contains('sure')) {                              // zweimal tippen = wegwerfen
        del.classList.add('sure'); del.textContent = 'Sicher?';
        setTimeout(() => { if (del.isConnected) { del.classList.remove('sure'); del.textContent = '🗑'; } }, 2600);
        return;
      }
      closePop(); await ablageRemove(it.id); folder('audio');
      return;
    }
    const exp = e.target.closest('.pc-aexp');
    if (exp && !exp.disabled) {
      clickSfx();
      exp.disabled = true; exp.textContent = 'Moment …';
      try {
        const now = new Date(), base = `${it.title.replace(/[^\wäöüÄÖÜß· -]+/g, '').trim() || 'Audio'} ${stamp(now)}`;
        const one = await audioBuffer(it);
        const [assets, db] = await Promise.all([cap('assets'), cap('db')]);
        if (assets && db) {
          // ein Durchgang als WAV im PDF-Umschlag; das Wiederholen und die MP3 macht Claude beim Abholen
          const up = await assets.upload(await wavInPdf(toWav(one), base), { type: 'application/pdf' });
          const id = `${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`;
          await db.collection('audio').doc(id).set({ datei: `${base} x${reps}.mp3`, titel: it.title, wiederholen: reps, asset: up.id, huelle: 'pdf', bytes: up.sizeBytes, erstellt: now.getTime(), abgeholt: false });
          exp.textContent = '✓ Im Büro';
          say('Klick! Die Aufnahme ist im Büro-Chat. Dort „Audio holen“ sagen – dann liegt die MP3 bereit.');
        } else {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(toWav(repeatBuffer(one, reps)));
          a.download = `${base} x${reps}.wav`;
          document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
          exp.textContent = '✓ Fertig';
          say('Hier gibt es keinen Büro-Chat – die Aufnahme wird direkt heruntergeladen (als WAV).');
        }
      } catch (err) {
        console.warn('Audio ins Büro', err);
        exp.textContent = '✗ Ging nicht';
        say('Hm, das hat gerade nicht geklappt.');
      }
      setTimeout(() => { if (exp.isConnected) { exp.disabled = false; exp.textContent = '📸 Ab ins Büro'; } }, 2600);
    }
  });
  say(items.length > 1 ? 'Deine Aufnahmen! Tipp eine an.' : 'Noch keine eigenen Aufnahmen – nur der Beispiel-Beat. Im Beat-Labor kannst du welche sichern.');
}

/* ---------- Spiele: gemeinsamer Rahmen ---------- */
function gameFrame(title, w, h, help) {
  setTimeout(() => $('.pc-win').classList.add('full'));             // Spiele bekommen den ganzen Bildschirm
  const body = win(title, `<div class="pc-game"><canvas width="${w * 2}" height="${h * 2}"></canvas>
    <div class="pc-gover"><p></p><button class="btn pc-start">▶ Play</button></div></div><p class="pc-hint">${help}</p>`);
  const cv = body.querySelector('canvas'), g = cv.getContext('2d');
  g.scale(2, 2);                                                      // doppelte Auflösung: scharf auf dem iPad
  return { body, cv, g, over: body.querySelector('.pc-gover') };
}

/* ---------- Pong ---------- */
function pong() {
  const W = 480, H = 300, PH = 60, PW = 8;
  const { cv, g, over } = gameFrame('Pong', W, H, 'Zieh deinen Schläger links mit dem Finger hoch und runter. Wer zuerst 5 hat, gewinnt!');
  let me = H / 2, cpu = H / 2, ball, sp = 0, hits = 0, raf = 0, score = [0, 0], running = false;
  const BASE = 4.2;                                   // Grundtempo; nach 2 Ballwechseln zieht es deutlich an (Vorgabe 04.12.2026)
  const serve = (dir) => { hits = 0; sp = 0; ball = { x: W / 2, y: H / 2, vx: BASE * dir, vy: (Math.random() * 2 - 1) * 2.4 }; };
  const draw = () => {
    g.fillStyle = '#14161b'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#343a40'; for (let y = 6; y < H; y += 18) g.fillRect(W / 2 - 1, y, 2, 10);
    g.font = '700 34px Courier New, monospace'; g.textAlign = 'center'; g.fillStyle = '#495057';
    g.fillText(score[0], W / 2 - 50, 44); g.fillText(score[1], W / 2 + 50, 44);
    g.fillStyle = '#7ff5ea'; g.fillRect(14, me - PH / 2, PW, PH);
    g.fillStyle = '#ff8fa3'; g.fillRect(W - 14 - PW, cpu - PH / 2, PW, PH);
    if (ball) { g.fillStyle = '#fff'; g.fillRect(ball.x - 5, ball.y - 5, 10, 10); }
  };
  const step = () => {
    const b = ball;
    b.x += b.vx; b.y += b.vy;
    if (b.y < 5 || b.y > H - 5) { b.vy *= -1; b.y = Math.max(5, Math.min(H - 5, b.y)); blip(300, 0.03); }
    const target = b.vx > 0 ? b.y : H / 2;
    const cs = 3.3 + sp * 0.55;
    cpu += Math.max(-cs, Math.min(cs, target - cpu));
    const hitPaddle = (px, py, dir) => {
      if ((dir < 0 ? b.x - 5 <= px + PW && b.x > px : b.x + 5 >= px && b.x < px + PW) && Math.abs(b.y - py) < PH / 2 + 5) {
        const off = (b.y - py) / (PH / 2);
        hits++;
        if (hits > 2) sp = Math.min(sp + 1.1, 7);         // 1, 2 hin und her gemütlich – dann richtig Gas
        b.vx = -dir * (BASE + sp); b.vy = off * (4 + sp * 0.4);
        blip(dir < 0 ? 660 : 520, 0.05);
      }
    };
    if (b.vx < 0) hitPaddle(14, me, -1); else hitPaddle(W - 14 - PW, cpu, 1);
    if (b.x < -10 || b.x > W + 10) {
      const meScored = b.x > W;
      score[meScored ? 0 : 1]++;
      blip(meScored ? 880 : 180, 0.25, 'triangle', 0.08);
      if (score[0] >= 5 || score[1] >= 5) return end();
      serve(meScored ? -1 : 1);
    }
  };
  const loop = () => { step(); draw(); if (running) raf = requestAnimationFrame(loop); };
  const end = () => {
    running = false; cancelAnimationFrame(raf); draw();
    const won = score[0] > score[1];
    over.hidden = false; over.querySelector('p').textContent = won ? `Gewonnen! ${score[0]} : ${score[1]}` : `Flix gewinnt ${score[1]} : ${score[0]} – Revanche?`;
    say(won ? 'Wow, du hast mich geschlagen!' : 'Hehe, Glück gehabt. Nochmal?');
  };
  const pos = (e) => { const r = cv.getBoundingClientRect(); me = Math.max(PH / 2, Math.min(H - PH / 2, (e.clientY - r.top) / r.height * H)); };
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pos(e); });
  cv.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') pos(e); });
  over.querySelector('.pc-start').addEventListener('click', () => {
    score = [0, 0]; sp = 0; serve(Math.random() < 0.5 ? -1 : 1); over.hidden = true; running = true; blip(520, 0.08);
    cancelAnimationFrame(raf); loop();
    say('Los! Du bist links, ich bin rechts.');
  });
  over.querySelector('p').textContent = 'Pong – du gegen Flix';
  stopApp = () => { running = false; cancelAnimationFrame(raf); };
  draw();
  say('Pong! Drück auf Play.');
}

/* ---------- Snake ---------- */
function snake() {
  const N = 18, S = 20;
  const { body, cv, g, over } = gameFrame('Snake', N * S, N * S, 'Wischen oder Pfeile antippen. Sammle die Noten – nicht in dich selbst oder an die Wand!');
  body.querySelector('.pc-game').insertAdjacentHTML('afterend', `<div class="pc-pad">
    <button data-dir="0,-1" aria-label="Hoch">▲</button><button data-dir="-1,0" aria-label="Links">◀</button><button data-dir="1,0" aria-label="Rechts">▶</button><button data-dir="0,1" aria-label="Runter">▼</button></div>`);
  let sn, dir, next, food, timer = 0, speed, score = 0, best = 0;
  try { best = +localStorage.getItem('drumbuddy-snake') || 0; } catch (e) { /* */ }
  /** Achtelnoten-Paar in Weiß mit Leuchten – gut sichtbar auf dem dunklen Grün */
  const note = (cx, cy) => {
    g.save(); g.translate(cx, cy); g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 8;
    g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 2.2;
    g.beginPath(); g.ellipse(-5, 6, 4.2, 3.2, -0.4, 0, Math.PI * 2); g.ellipse(6, 4, 4.2, 3.2, -0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-1.4, 5); g.lineTo(-1.4, -8); g.moveTo(9.6, 3); g.lineTo(9.6, -10); g.stroke();
    g.lineWidth = 3.6; g.beginPath(); g.moveTo(-1.4, -8); g.lineTo(9.6, -10); g.stroke();
    g.restore();
  };
  const place = () => { do { food = { x: Math.random() * N | 0, y: Math.random() * N | 0 }; } while (sn.some((p) => p.x === food.x && p.y === food.y)); };
  const draw = () => {
    g.fillStyle = '#1f3d2a'; g.fillRect(0, 0, N * S, N * S);
    g.fillStyle = '#244832'; for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if ((x + y) % 2) g.fillRect(x * S, y * S, S, S);
    if (food) note(food.x * S + S / 2, food.y * S + S / 2);
    (sn || []).forEach((p, i) => { g.fillStyle = i ? '#8ce99a' : '#d3f9d8'; g.fillRect(p.x * S + 1, p.y * S + 1, S - 2, S - 2); });
    g.fillStyle = '#fff'; g.font = '700 14px Arial'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(`🎵 ${score}   Rekord ${best}`, 6, 4);
  };
  const turn = (dx, dy) => { if (sn && (dx !== -dir.x || dy !== -dir.y) && (dx !== dir.x || dy !== dir.y)) next = { x: dx, y: dy }; };
  const step = () => {
    dir = next;
    const h = { x: sn[0].x + dir.x, y: sn[0].y + dir.y };
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || sn.some((p) => p.x === h.x && p.y === h.y)) return end();
    sn.unshift(h);
    if (h.x === food.x && h.y === food.y) { score++; blip(660 + score * 20, 0.06, 'triangle'); place(); speed = Math.max(80, speed - 5); clearInterval(timer); timer = setInterval(step, speed); }
    else sn.pop();
    draw();
  };
  const end = () => {
    clearInterval(timer); timer = 0;
    blip(160, 0.3, 'sawtooth', 0.05);
    if (score > best) { best = score; try { localStorage.setItem('drumbuddy-snake', best); } catch (e) { /* */ } }
    draw();
    over.hidden = false; over.querySelector('p').textContent = `${score} Noten gesammelt${score && score === best ? ' – neuer Rekord!' : ''}`;
    say(score >= 10 ? 'Wahnsinn, so eine lange Schlange!' : 'Autsch! Nochmal?');
  };
  body.querySelector('.pc-pad').addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-dir]'); if (b) { e.preventDefault(); const [x, y] = b.dataset.dir.split(',').map(Number); turn(x, y); } });
  let sx = 0, sy = 0;
  cv.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  cv.addEventListener('pointerup', (e) => {
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy));
  });
  const keys = (e) => { const k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (k && timer) { e.preventDefault(); turn(...k); } };
  document.addEventListener('keydown', keys);
  over.querySelector('.pc-start').addEventListener('click', () => {
    sn = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }]; dir = next = { x: 1, y: 0 }; score = 0; speed = 150;
    place(); over.hidden = true; draw(); blip(520, 0.08);
    clearInterval(timer); timer = setInterval(step, speed);
    say('Sammle die Noten ein!');
  });
  over.querySelector('p').textContent = 'Snake – sammle die Noten';
  stopApp = () => { clearInterval(timer); timer = 0; document.removeEventListener('keydown', keys); };
  draw();
  say('Snake! Drück auf Play.');
}

/* ---------- Auf / Zu ---------- */
export function openComputer() {
  if (!el) build();
  el.hidden = false;
  el.classList.remove('closing');
  $('.pc-win').hidden = true;
  app = null;
  const boot = $('.pc-boot');
  boot.hidden = false; boot.classList.remove('gone');
  setTimeout(() => boot.classList.add('gone'), calm() ? 0 : 700);
  setTimeout(() => { boot.hidden = true; }, calm() ? 0 : 1100);
  tick(); clearInterval(clockTimer); clockTimer = setInterval(tick, 15000);
  blip(392, 0.25, 'sine', 0.05); setTimeout(() => blip(523, 0.35, 'sine', 0.05), 160);
  say('Unser Büro! Hier liegt die Ablage – und ein paar Spiele für die Pause.');
}

function close() {
  if (!el || el.hidden) return;
  stopApp?.(); stopApp = null;
  clearInterval(clockTimer);
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, calm() ? 0 : 300);
}
