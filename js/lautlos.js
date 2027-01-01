/**
 * lautlos.js – iPhone und iPad: Ton auch dann, wenn das Gerät auf lautlos steht.
 * Dort wären Trommeln, Klicks und Flix’ Stimme sonst stumm. Eine stille Aufnahme in Dauerschleife meldet die Seite
 * als „Wiedergabe“ an. Muss aus einem Tipp heraus aufgerufen werden; mehrmals schadet nicht.
 */
const IST_IOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STILLE =
  'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
let schleife = null;

export function klingtTrotzLautlos() {
  const sitzung = navigator.audioSession; // neuere Geräte; eine laufende Sprachaufnahme behält ihre Einstellung
  if (sitzung?.type === 'auto') sitzung.type = 'playback';
  if (!IST_IOS) return;
  if (!schleife) {
    schleife = new Audio(STILLE);
    schleife.loop = true;
    schleife.setAttribute('playsinline', '');
    schleife.setAttribute('x-webkit-airplay', 'deny');
  }
  if (schleife.paused) schleife.play().catch(() => {}); // klappt sonst beim nächsten Tipp
}
