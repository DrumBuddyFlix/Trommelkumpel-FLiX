/**
 * vocalbooth.js – gelber Schreibblock auf dem Stehpult in der Gesangskabine (Vorgabe 08.12.2026): Songtext schreiben;
 * er bleibt gespeichert und steht auch neben dem Mikro. Pop-up-Standard: Hintergrund verschwommen, Flix dabei, Tipp in den Rand = zu.
 */
const TEXT_KEY = 'drumbuddy-songtext';
const CSS = `
.vb-pop { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 16px;
  background: rgba(20,26,34,.4); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); animation: vbFade .2s ease-out; }
@keyframes vbFade { from { opacity: 0; } }
.vb-scene { position: relative; display: flex; align-items: flex-end; gap: 8px; animation: vbIn .3s cubic-bezier(.2,.9,.3,1.25); }
@keyframes vbIn { from { transform: scale(.5) translateY(30px); opacity: 0; } }
.vb-flix { width: clamp(90px, 20vw, 160px); margin-bottom: -6px; pointer-events: none; filter: drop-shadow(0 6px 6px rgba(0,0,0,.3)); }
.vb-block { position: relative; width: min(80vw, 520px); padding: 34px 22px 18px 52px; border-radius: 4px; background:
  repeating-linear-gradient(#fff3a8 0 33px, #74c0fc 33px 34px), #fff3a8; box-shadow: 0 24px 34px -12px rgba(0,0,0,.6); transform: rotate(-1deg); }
.vb-block::before { content: ''; position: absolute; left: 40px; top: 0; bottom: 0; width: 2px; background: #ff8787; }
.vb-block::after { content: ''; position: absolute; left: 0; right: 0; top: -10px; height: 22px; background: repeating-linear-gradient(90deg, transparent 0 14px, #868e96 14px 20px); border-radius: 6px; }
.vb-block textarea { width: 100%; min-height: 340px; border: 0; outline: none; resize: vertical; background: transparent; color: #1c2340;
  font: 400 1.45rem/34px "Gochi Hand", var(--font, system-ui); padding: 0; }
.vb-block textarea::placeholder { color: #a08a3a; }
.vb-row { display: flex; gap: 10px; justify-content: flex-end; margin-top: 8px; }
.vb-row button { min-height: 48px; padding: 0 18px; border: 0; border-radius: 12px; font: 800 1.05rem var(--font, system-ui); cursor: pointer; }
.vb-ok { background: #2bb3a3; color: #fff; box-shadow: 0 4px 0 #1b7f73; }
.vb-new { background: #fff; color: #495057; box-shadow: 0 4px 0 #adb5bd; }
@media (max-width: 560px) { .vb-flix { display: none; } }
`;
let styled = false;

function popup(inner) {
  if (!styled) { const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); styled = true; }
  const ov = document.createElement('div');
  ov.className = 'vb-pop';
  ov.innerHTML = `<div class="vb-scene"><img class="vb-flix" src="assets/flix/winken-frei.svg" alt="">${inner}</div>`;
  document.body.append(ov);
  const close = () => { if (!ov.isConnected) return; ov.remove(); };
  ov.addEventListener('click', (e) => { if (e.target === ov || e.target.classList.contains('vb-scene')) close(); });
  document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
  return { ov, close };
}

/** Schreibblock: Songtext schreiben, wird sofort gemerkt */
export function openTextblock() {
  let t = '';
  try { t = localStorage.getItem(TEXT_KEY) || ''; } catch (e) { /* */ }
  const p = popup(`<div class="vb-block" role="dialog" aria-label="Schreibblock für deinen Songtext">
    <textarea aria-label="Songtext" placeholder="Schreib hier deinen Text … er steht dann auch neben dem Mikro."></textarea>
    <div class="vb-row"><button class="vb-new">🗑 Neues Blatt</button><button class="vb-ok">Fertig</button></div></div>`);
  const ta = p.ov.querySelector('textarea');
  ta.value = t;
  const keep = () => { try { localStorage.setItem(TEXT_KEY, ta.value); } catch (e) { /* */ } };
  ta.addEventListener('input', keep);
  p.ov.querySelector('.vb-ok').addEventListener('click', p.close);
  p.ov.querySelector('.vb-new').addEventListener('click', () => {
    if (ta.value && p.ov.querySelector('.vb-new').dataset.sure !== '1') { p.ov.querySelector('.vb-new').dataset.sure = '1'; p.ov.querySelector('.vb-new').textContent = 'Wirklich? Nochmal tippen'; return; }
    ta.value = ''; keep(); p.ov.querySelector('.vb-new').textContent = '🗑 Neues Blatt'; delete p.ov.querySelector('.vb-new').dataset.sure; ta.focus();
  });
  setTimeout(() => ta.focus({ preventScroll: true }), 60);
}
