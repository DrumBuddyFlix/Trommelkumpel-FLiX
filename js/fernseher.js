/**
 * fernseher.js – der Fernseher in der Lounge-Ecke auf dem Dachboden (Vorgabe 03./04.12.2026).
 *
 * Pop-up nach dem Hausstandard (verschwommen, Flix dabei, Tipp in den Rand = zu). Moderner Flachbildschirm:
 * erst der Startbildschirm „FLiX TV“, auf der Fernbedienung leuchtet MENÜ → Kacheln: 100 Start → 200 Bands →
 * 201 … eine Seite je Band (Seitennummern wie früher im Videotext).
 *
 * Videos, in dieser Reihenfolge:
 *   1. video: eigene MP4 in videos/ (720p, siehe Übergabe) – läuft überall.
 *   2. youtube: Link oder ID eines YouTube-Videos. Auf eigenem Hosting (z. B. GitHub Pages) läuft es direkt im Fernseher
 *      (eingebetteter Player). In der claude.ai-Seite sind fremde Player gesperrt – dort gibt es stattdessen einen Link,
 *      der YouTube außerhalb öffnet. So ist alles vorbereitet und klappt nach dem Umzug von selbst.
 */
import { clickSfx } from './sound.js';

/** Bands im Videotext. video: eigene MP4-Datei, youtube: Link nach draußen (beides optional) */
const BANDS = [
  { page: 201, name: 'DIZZY BEE', color: '#ffd43b', video: null, youtube: null },
  { page: 202, name: 'JAKE AND THE CONVOLUTION', color: '#74c0fc', video: null, youtube: null },
  { page: 203, name: 'KEKSE UND KAKAO', color: '#ff8787', video: null, youtube: null },
  { page: 204, name: 'HOTSPOT', color: '#69db7c', video: null, youtube: null },
];

/** Fremde Player gehen nur außerhalb von claude.ai (dort sperrt die Seite iframes anderer Seiten) */
const CAN_EMBED = (() => {
  try { return window.top === window && !/(^|\.)(claude\.ai|claude\.site|claudeusercontent\.com|anthropic\.com)$/.test(location.hostname); }
  catch (e) { return false; }                                  // eingebettet (claude.ai-Rahmen): kein fremder Player
})();
/** YouTube-ID aus Link oder ID */
function ytId(v) {
  const m = String(v || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || String(v || '').match(/^([\w-]{11})$/);
  return m ? m[1] : null;
}
const ytLink = (v) => (ytId(v) ? `https://www.youtube.com/watch?v=${ytId(v)}` : v);

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let el = null, mode = 'static';

function build() {
  el = document.createElement('div');
  el.id = 'tvOverlay';
  el.className = 'overlay time-overlay ttt-overlay tv-overlay';
  el.hidden = true;
  el.innerHTML = `
  <div class="ttt-scene tv-scene" role="dialog" aria-modal="true" aria-label="Fernseher in der Lounge">
    <button class="hud-btn time-close ttt-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ttt-bubble tail-down" aria-live="polite"></p>
    <div class="tv-stage">
      <img class="buddy tv-buddy" data-fixed src="assets/flix/umschauen.svg" alt="Flix">
      <div class="tv-set">
        <div class="tv-case">
          <div class="tv-tube">
            <div class="tv-home" aria-hidden="true"><b>FLiX<span>TV</span></b><small>Drück MENÜ auf der Fernbedienung</small></div>
            <div class="tv-text" hidden></div>
            <video class="tv-video" playsinline controls hidden></video>
            <div class="tv-glass" aria-hidden="true"></div>
          </div>
          <i class="tv-led" aria-hidden="true"></i>
        </div>
        <div class="tv-feet" aria-hidden="true"><i></i><i></i></div>
      </div>
      <div class="tv-panel tv-remote">
        <button class="tv-knob tv-power" aria-label="Fernseher an oder aus">⏻</button>
        <button class="tv-vt" aria-label="Menü">MENÜ</button>
      </div>
    </div>
  </div>`;
  document.body.append(el);
  el.querySelector('.ttt-close').addEventListener('click', close);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.matches('.tv-scene, .tv-stage')) close(); });
  el.querySelector('.tv-power').addEventListener('click', () => { clickSfx(); (mode === 'off' ? setMode('static') : setMode('off')); });
  el.querySelector('.tv-vt').addEventListener('click', () => { if (mode !== 'off') { clickSfx(); page(100); } });
  el.querySelector('.tv-text').addEventListener('click', (e) => {
    const a = e.target.closest('[data-page]');
    if (a) { clickSfx(); page(+a.dataset.page); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el && !el.hidden) close(); });
}

const $ = (s) => el.querySelector(s);
function say(t) { const b = $('.ttt-bubble'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }

function stopVideo() {
  const v = $('.tv-video'); v.pause(); v.removeAttribute('src'); v.load(); v.hidden = true;
  el.querySelector('.tv-yt')?.remove();
}

function setMode(m) {
  mode = m;
  el.dataset.mode = m;
  stopVideo();
  $('.tv-text').hidden = true;
  $('.tv-home').hidden = m !== 'static';
  if (m === 'static') say('Unser Fernseher! Siehst du den leuchtenden Knopf? Drück auf MENÜ!');
  if (m === 'off') say('Aus. Mit dem Einschaltknopf geht er wieder an.');
}

/* ---------- Videotext ---------- */
const head = (n, title, back) => `<div class="tv-head">${back ? `<button class="tv-backbtn" data-page="${back}" aria-label="Zurück">‹</button>` : '<i></i>'}<b>${esc(title)}</b><span>FLiX TV · ${n}</span></div>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page(n) {
  mode = 'text';
  el.dataset.mode = 'text';
  stopVideo();
  $('.tv-home').hidden = true;
  const t = $('.tv-text');
  t.hidden = false;
  if (n === 100) {
    t.innerHTML = `${head(100, 'Start')}<div class="tv-tiles">
      <button class="tv-tile big" data-page="200" style="--c:#e03131"><b>🎸 Bands</b><small>Videos unserer Bands</small></button></div>`;   // Drum-Clips, Lernvideos: kommen, wenn sie da sind (Vorgabe 10.12.2026)
    say('Tipp auf „Bands“!');
  } else if (n === 200) {
    t.innerHTML = `${head(200, 'Bands', 100)}<div class="tv-tiles four">
      ${BANDS.map((b) => `<button class="tv-tile" data-page="${b.page}" style="--c:${b.color}"><b>${esc(b.name)}</b><small>${b.video || b.youtube ? '▶ Video' : 'Video kommt bald'}</small></button>`).join('')}</div>`;
    say('Such dir eine Band aus!');
  } else {
    const b = BANDS.find((x) => x.page === n);
    if (!b) return page(200);
    if (b.video) {
      t.hidden = true;
      const v = $('.tv-video');
      v.src = b.video; v.hidden = false;
      v.play().catch(() => {});
      say(`${b.name} – Film ab!`);
      return;
    }
    if (b.youtube && CAN_EMBED && ytId(b.youtube)) {
      t.hidden = true;
      const f = document.createElement('iframe');
      f.className = 'tv-yt';
      f.src = `https://www.youtube-nocookie.com/embed/${ytId(b.youtube)}?autoplay=1&playsinline=1&rel=0`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.title = `${b.name} auf YouTube`;
      $('.tv-glass').before(f);
      say(`${b.name} – Film ab!`);
      return;
    }
    t.innerHTML = `${head(n, b.name, 200)}<div class="tv-band" style="--c:${b.color}"><span class="tv-poster">▶</span>
      <p>${b.youtube ? 'Das Video läuft hier, sobald die App auf eigener Seite liegt.' : 'Das Video kommt bald.'}</p>
      ${b.youtube ? `<a class="tv-yt-link" href="${esc(ytLink(b.youtube))}" target="_blank" rel="noopener">Auf YouTube ansehen ↗</a>` : ''}</div>`;
    say(`${b.name}: Das Video ist noch nicht eingelegt.`);
  }
}

export function openFernseher() {
  if (!el) build();
  el.hidden = false;
  el.classList.remove('closing');
  setMode('static');
  $('.tv-vt').focus();
}

function close() {
  if (!el || el.hidden) return;
  stopVideo();
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, calm() ? 0 : 300);
}
