/** main.js – Ablauf: Garten → Haus → Pad-Stube / Trommelraum, Umschauen, Antippen, Pop-ups */
import './master.js';                                                    // Gesamtlautstärke wie in der App, muss zuerst kommen
import { THREE, klein, zeit, blick, ladeOrt, ferne, schein, staub, feuer, strahl, gras, figurSchatten } from './welt.js';
import { baueFlix, baueWirbel } from './flix.js';
import { flixFlach, wirbelFlach } from './flach.js';
import { baueSpiegel } from './spiegel.js';
import { baueTor, TOR } from './tor.js';
import { frei, weg, linie, ausblick, baueMarken, baueTipp } from './gehen.js';
import { ladeStimmen, wecke, sprich, still, lautstaerke, trommel } from './klang.js';
import { oeffneUebungen, oeffneModul, oeffneMetronom, oeffneKleines, schliesse, popOffen } from './popup.js';

const $ = (id) => document.getElementById(id), v3 = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const klemm = THREE.MathUtils.clamp, misch = THREE.MathUtils.lerp, sanft = (t) => t * t * (3 - 2 * t);
const wegX = (y) => .85 * Math.sin((y + 1) * .42) * sanft(klemm((-1.2 - y) / 3.8, 0, 1));
const renderer = new THREE.WebGLRenderer({ canvas: $('bild'), antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = false;
const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(60, 1, .06, 420);

/* ---------- Orte: Standpunkt, Flix, was man antippen kann (m = Mitte, h = halbe Größe, tuer = leuchtet am Rand) ---------- */
const ORTE = {
  aussen: { hell: 1.0, licht: [[-.62, .42, .66], [1.55, 1.18, .78]], umf: .72, dinge: { haus: { m: [0, 1.25, .1], h: [.72, 1.25, .5], tuer: 1 } } },
  diele: { hell: 1.12, steh: [0, 1.5, 4.72], grund: [0, 1.02, 0], hinten: -.5, weit: 1, flix: [-.36, 0, 1.55], licht: [[-.5, .75, .75], [1.05, .82, .56]], umf: 1.5, dinge: {
    pad: { m: [-1.85, .95, 2.15], h: [.95, .98, .82], blick: [-.75, 1.4, 3.5], ziel: [-1.95, .95, 2.1], geh: 'stube' }, set: { m: [1.5, .6, 2.2], h: [1.05, .85, 1.0], blick: [.8, 1.4, 3.9], ziel: [1.5, .62, 2.1], geh: 'trommel' },
    metronom: { m: [2.55, .85, -5.55], h: [.45, .95, .42], blick: [1.75, 1.35, -3.5], ziel: [2.5, .85, -5.5] }, katze: { m: [.95, .32, -4.35], h: [.36, .38, .34], blick: [.8, 1.05, -3.1], ziel: [.95, .4, -4.35], satz: 'Psst, sie schläft.' },
    ofen: { m: [-2.35, .75, -5.6], h: [.52, .65, .5], blick: [-1.3, 1.1, -3.9], ziel: [-2.3, .75, -5.6], satz: 'Schön warm hier! Der Ofen bollert.' }, rudi: { m: [-3.0, 1.62, -.85], h: [.42, .85, .72], blick: [-1.3, 1.6, -.7], ziel: [-3, 1.65, -.85], satz: 'Das ist Rudi. Der hört gern zu.' },
    noten: { m: [-3.3, 1.08, -4.2], h: [.3, 1.12, .62], tuer: 1, blick: [-1.5, 1.45, -3.6], ziel: [-3.3, 1.2, -4.2], satz: 'Die Notenwerkstatt kommt als Nächstes.' }, studio: { m: [3.3, 1.08, -4.5], h: [.3, 1.12, .58], tuer: 1, blick: [1.6, 1.45, -3.7], ziel: [3.3, 1.2, -4.5], geh: 'studio' },
    laden: { m: [1.05, 1.08, -6.4], h: [.58, 1.12, .3], tuer: 1, blick: [1.0, 1.45, -4.3], ziel: [1.05, 1.2, -6.4], satz: 'Der Plattenladen kommt als Nächstes.' }, keller: { m: [-1.75, .5, -2], h: [.8, .55, .8], blick: [-1.2, 1.75, -.5], ziel: [-1.75, 0, -2.1], satz: 'Unten ist der Proberaum. Der kommt noch.' } }, plaetze: [{ x: -1.05, z: 2.75, dreh: .9, ding: 'pad' }, { x: .55, z: 3.0, dreh: -.6, ding: 'set' }, { x: 2.6, z: -4.4, dreh: -1.57, ding: 'studio' }] },
  stube: { hell: 1.08, steh: [.08, 1.45, 2.75], grund: [.02, .92, -.4], hinten: 1.0, flix: [.66, 0, -.25], wirbel: [.60, 0, .04], licht: [[-.45, .7, .75], [.95, .74, .50]], umf: 2.0, dinge: {
    pad: { m: [-.35, .72, .3], h: [.42, .74, .42], ueb: 1 }, noten: { m: [-.30, 1.2, -.32], h: [.34, .32, .28], ueb: 1 }, metronom: { m: [2.34, 1.08, -.1], h: [.3, .30, .26] }, tafel: { m: [2.66, 1.72, -1.35], h: [.14, .66, .56], tuer: 1, blick: [1.0, 1.65, -1.2], ziel: [2.7, 1.7, -1.35], satz: 'Dein Rudiment der Woche: Paradiddle!' } }, plaetze: [{ x: -.35, z: 1.22, ding: 'spiel' }], spiel: { blick: [-.35, 1.42, 1.22], ziel: [-.35, .62, .1], satz: 'Tipp aufs Pad, dann geht’s los!' } },
  trommel: { hell: 1.7, dunkel: 1, steh: [.05, 1.58, 2.85], grund: [.10, .74, -.4], hinten: 1.7, flix: [-1.05, 0, .42], flixHoch: [-.40, 0, .55], wirbelHoch: [1.06, 0, .30], wirbel: [-.55, 0, -.10], licht: [[.1, .8, .6], [1.15, .88, .66]], umf: 1.6, dinge: { noten: { m: [1.55, 1.22, -.10], h: [.34, .34, .3], ueb: 1 } }, plaetze: [{ x: .20, z: .90, ding: 'spiel' }], spiel: { blick: [.20, 1.36, .52], ziel: [.20, .60, -.62], genau: 1, satz: 'Du sitzt am Schlagzeug. Hau rein!' } },
  studio: { hell: 1.12, steh: [.10, 1.5, 3.10], grund: [0, .84, -.6], hinten: 1.0, flix: [-.66, 0, .98], flixHoch: [-.36, 0, .92], sitz: { p: [.70, .47, .62], dreh: -.12 }, licht: [[-.3, .8, .65], [1.1, .85, .60]], umf: 1.7, dinge: {
    pult: { m: [-.38, .74, -.98], h: [1.34, .78, .70], ueb: 1 }, band: { m: [2.24, .85, -.26], h: [.62, .98, .60], modul: 'tonband' }, kabel: { m: [-2.85, 1.45, -.15], h: [.26, .52, .92], klein: 'kabel' },
    mikro: { m: [-.35, 1.32, -3.58], h: [.22, .36, .30], modul: 'vocalchain', griff: 1 }, block: { m: [.50, 1.08, -3.95], h: [.32, .20, .28], klein: 'block', griff: 1 }, metro: { m: [1.08, .97, -4.25], h: [.18, .22, .18], klein: 'metro', griff: 1 } },
    plaetze: [{ x: -.38, z: .10, ding: 'spiel' }, { x: 1.50, z: .42, dreh: -.86, ding: 'baender' }, { x: -2.1, z: -.05, dreh: 1.57, ding: 'wand' }, { x: -.38, z: -2.95, ding: 'gesang' }],
    spiel: { blick: [-.38, 1.42, .10], ziel: [-.38, .92, -1.1], satz: 'Tipp aufs Pult, dann geht’s los!' }, baender: { blick: [1.50, 1.35, .42], ziel: [2.2, 1.12, -.26], satz: 'Tipp auf die Bandmaschine.' }, wand: { blick: [-1.95, 1.45, -.10], ziel: [-3, 1.42, -.15], satz: 'Magst du ein Kabel wickeln?' }, gesang: { blick: [-.40, 1.45, -2.85], ziel: [-.15, 1.15, -4.2], satz: 'Hier wird gesungen. Tipp aufs Mikrofon!' } },
};

const TROMMELN = { kick: [.20, .30, -.80, .38], snare: [-.16, .57, -.37, .25], tom1: [.015, .74, -.72, .20], tom2: [.385, .74, -.72, .20], tom3: [.76, .42, -.34, .32], hat: [-.54, .85, -.53, .24], crash: [-.42, 1.18, -.96, .28], ride: [.94, 1.07, -.80, .32] };
const z = { ort: 'start', beschaeftigt: true, nah: null }; let welt, flix, wirbel, schatten, himmel, geladen = {}, extra = {};
let tor = null, fovJ = 0; const tipp = baueTipp(); let gier = 0, neigung = 0, gierZ = 0, neigungZ = 0, zoom = 1, zoomZ = 1; const stand = v3(0, 1.75, 13.2), grund = v3(0, 2.7, 0), auge = v3(0, 0, 0), sicht = v3(0, 0, 0), laeufe = new Set(), feuerObj = {}, schwung = {};

/* ---------- kleine Abläufe ---------- */
const lauf = (dauer, f, name) => new Promise((ok) => { const l = { t: 0, dauer, f, ok }; laeufe.add(l); if (name) z[name] = l; });
const warte = (s) => lauf(s, () => {});
const blende = async (zu, dunkel) => { if (zu) $('blende').classList.toggle('dunkel', !!dunkel); $('blende').classList.toggle('zu', zu); await warte(.45); };
let blaseBis = 0, amFlix = true;
function sage(text, sek = 4.5, vonFlix = true) { const b = $('blase'); b.textContent = text; b.hidden = false; amFlix = vonFlix; blaseBis = zeit.value + sek; bw = b.offsetWidth; bh = b.offsetHeight; }
let bw = 0, bh = 0; const hinweis = (t) => { $('hinweis').textContent = t ?? ''; $('hinweis').hidden = !t; };

async function hole(name, fertig) {
  if (geladen[name]) return geladen[name];
  const w = geladen[name] = await ladeOrt(name, renderer, fertig); w.U.hell.value = ORTE[name].hell; const k = w.kopf;
  if (k.birnen?.length) w.obj.add(schein(k.birnen, name === 'aussen' ? .8 : .42, undefined, name === 'aussen' ? .5 : .34)); if (k.glimm?.length) w.obj.add(schein(k.glimm, 1.5, [1, .66, .32], .22));
  if (name === 'aussen') { himmel ??= await ferne(w.U, renderer); w.obj.add(himmel); w.obj.add(gras(w, klein ? 5200 : 9500, wegX)); w.obj.add(staub([-4, .3, 2], [4, 3, 12], 70, [1, .9, .6])); const t = w.teil.haustuer, a = new THREE.Group(); a.position.set(-.56, 0, -.02); t.position.sub(a.position); a.add(t); w.obj.add(a); w.tuer = a; }
  if (name === 'diele') { w.obj.add(feuer(k.feuer), schein([k.feuer], 3.2, [1, .42, .12], .30), staub([-3, .3, 1], [2, 2.6, 5], 80)); feuerObj.f = w.obj.children.at(-3); }
  if (k.spiegel) { w.spiegel = baueSpiegel(k.spiegel); w.obj.add(w.spiegel.obj); const weg = w.weg; w.weg = () => { w.spiegel.weg(); weg(); }; }
  if (name === 'stube') w.obj.add(staub([-1.6, .3, -3], [1.8, 2.2, 1.5], 90, [1, .72, .4]));
  if (k.strahlen) { k.strahlen.forEach((s) => w.obj.add(strahl(s.slice(0, 3), s.slice(3, 6), s.slice(6)))); w.obj.add(staub([-1.8, .4, -1.2], [1.8, 2.5, 1.4], 80, [1, .9, .75])); }
  if (name === 'studio') w.obj.add(staub([-2.4, .4, -1.8], [2.4, 2.4, 2.6], 80, [1, .85, .65]));
  if (k.spulen) w.spulen = k.spulen.map(([x, y, q, ...n], i) => { const p = w.teil['spule' + (i + 1)], g = new THREE.Group(); g.position.set(x, y, q); p.position.sub(g.position); g.add(p); w.obj.add(g); return { g, n: v3(...n) }; });
  if (ORTE[name].plaetze) { w.marken = baueMarken(ORTE[name].plaetze); w.obj.add(w.marken); }
  if (k.pendel) { const p = w.teil.pendel, g = new THREE.Group(), [x, y, q, ...n] = k.pendel; g.position.set(x, y, q); p.position.sub(g.position); g.add(p); w.obj.add(g); w.pendel = { g, n: v3(...n) }; }
  for (const n of ['hat1', 'hat2', 'crash', 'ride']) if (w.teil[n]) w.teil[n].ruhe = w.teil[n].quaternion.clone();
  return w;
}
function betrete(name, nahtlos = false) {                                                        // nahtlos: Kamera und Figuren behalten ihren Platz (Schritt durch die Haustür)
  fovJ = 0; if (welt) szene.remove(welt.obj); for (const n in geladen) if (n !== name && n !== 'diele') { geladen[n].obj.remove(himmel); geladen[n].weg(); delete geladen[n]; }
  welt = geladen[name]; szene.add(welt.obj); const o = ORTE[name]; z.ort = name; document.body.dataset.ort = name; z.nah = null;
  Object.values(o.dinge).forEach((d, i) => { welt.U.gA.value[i].set(...d.m, 1); welt.U.gB.value[i].set(...d.h, d.tuer ?? 0); });
  beleuchte(); extra.licht = v3(...o.licht[0]).normalize(); extra.licht.y = Math.max(extra.licht.y, .5); extra.licht.normalize();
  if (nahtlos) return; const fp = flixPlatz(o); if (fp) { flix.obj.position.set(...fp); flix.obj.boden = fp[1]; stand.set(...o.steh); grund.set(...o.grund); flix.obj.rotation.y = Math.atan2(stand.x - flix.obj.position.x, stand.z - flix.obj.position.z) ; } wirbel.sofort();
  gier = gierZ = neigung = neigungZ = 0; zoom = zoomZ = 1; renderer.compile(szene, kamera);
}

const beleuchte = () => { const o = ORTE[z.ort]; for (const f of [flix, wirbel]) f.ort(welt, v3(...o.licht[0]), o.licht[1], o.umf); wirbel.neben = (kamera.aspect < .8 ? o.wirbelHoch : null) ?? o.wirbel ?? [.60, 0, .06]; wirbel.sitz = o.sitz ?? null; };
const flixPlatz = (o) => kamera.aspect < .8 && o.flixHoch || o.flix;

/* ---------- Figuren: Wirbel in 3D, Flix in 3D (Vorschlag B) oder als 2D-Zeichnung ---------- */
const ARTEN = [['3D', 'B', 0], ['2D', '', 0]], figurVorrat = {}; let art = 0;
const holeFigur = (wer, flach) => figurVorrat[wer + flach] ??= wer === 'flix' ? (flach ? baueFlix(flach) : flixFlach()) : (flach ? wirbelFlach() : baueWirbel());
async function andereFiguren() {
  if (z.beschaeftigt) return; z.beschaeftigt = true; $('figKnopf').disabled = true; const n = (art + 1) % ARTEN.length, [text, a, b] = ARTEN[n];
  try {
    const [f, w] = await Promise.all([holeFigur('flix', a), holeFigur('wirbel', b)]); f.obj.position.copy(flix.obj.position); f.obj.rotation.copy(flix.obj.rotation); f.obj.boden = flix.obj.boden; f.st.modus = flix.st.modus; szene.remove(flix.obj, wirbel.obj); flix = f; wirbel = w; wirbel.folge(flix); beleuchte(); wirbel.sofort(); szene.add(flix.obj, wirbel.obj); art = n; $('figKnopf').textContent = text;
    flix.st.modus = wirbel.st.modus = 'winkt'; setTimeout(() => { flix.st.modus = wirbel.st.modus = 'steht'; }, 2200);
  } catch (e) { fehler(e); } z.beschaeftigt = false; $('figKnopf').disabled = false;
}

/* ---------- Ablauf ---------- */
async function losGehts() {
  wecke(); $('start').classList.add('weg'); setTimeout(() => { $('start').hidden = true; }, 600); $('tempo').hidden = false; flix.st.modus = 'winkt';
  const a = stand.clone(), g = grund.clone(); hole('diele').catch(fehler);                                                  // Haus lädt, während Flix grüßt
  await lauf(2.0, (t) => { t = sanft(t); stand.lerpVectors(a, v3(wegX(-12.4) - .1, 1.5, 12.7), t); grund.lerpVectors(g, v3(.12, 1.75, 0), t); });
  const T = 'Hallo, schön, dass du da bist! Lass uns reingehen und eine Runde trommeln.'; sage(T, 7); await Promise.race([sprich('begruessung'), warte(7)]);
  flix.st.modus = 'steht'; if (!z.beschaeftigt) return; z.beschaeftigt = false; hinweis('Tipp auf das Haus');
}
async function gleichRein() {                                                                    // Abkürzung auf dem Startbild: ohne Garten in den Hauptraum
  wecke(); $('los').disabled = $('gleich').disabled = true; $('gleich').textContent = 'Einen Moment …'; try { await hole('diele'); } catch (e) { return fehler(e); } await blende(true); $('start').hidden = true; await imHauptraum();
}
async function imHauptraum() {
  betrete('diele'); flix.st.modus = 'winkt'; $('zurueck').hidden = $('figKnopf').hidden = $('tempo').hidden = false; const e = stand.clone(); await warte(.2); blende(false);
  await lauf(1.3, (t) => { stand.set(e.x, e.y, misch(e.z + .25, e.z, sanft(t))); }); willkommen();
}
function willkommen() {
  z.beschaeftigt = false; sage('Wo wollen wir heute üben? Am Übungspad oder am Schlagzeug?', 6); sprich('wohin').then(() => { if (z.ort === 'diele') flix.st.modus = 'steht'; });
  vorladen();
}
async function reingehen() {
  if (z.beschaeftigt) return; z.beschaeftigt = true; hinweis(); $('blase').hidden = true; still();
  const f = flix.obj, y0 = -f.position.z; flix.st.modus = 'geht'; const s0 = stand.clone(), g0 = grund.clone(), r0 = f.rotation.y;
  await lauf(4.6, (t) => { const y = misch(y0, -1.35, t), x = wegX(y); f.position.set(x, 0, -y); f.boden = y > -1.9 ? .13 : .03; const dx = wegX(y + .1) - x; f.rotation.y = misch(r0, PI + Math.atan2(dx, .1) * -1, sanft(Math.min(1, t * 5))); const k = sanft(Math.min(1, t * 1.6)); stand.lerpVectors(s0, v3(wegX(y - 2.6) * .8, 1.5, -y + 2.9), k); grund.lerpVectors(g0, v3(x * .4, 1.35, -y - 1.6), k); });
  flix.st.modus = 'steht'; let d; try { d = await hole('diele'); } catch (e) { return fehler(e); }
  tor = baueTor(d); welt.obj.add(tor.obj); welt.U.tor.value = 1; const s1 = stand.clone(), g1 = grund.clone(), x1 = f.position.x; lauf(1.2, (t) => { welt.tuer.rotation.y = sanft(t) * 1.75; }); await warte(.75); flix.st.modus = 'geht'; wirbel.neben = [.12, 0, -.66]; let innen = false;
  const hinein = lauf(2.5, (t) => { const q = f.position.z = misch(1.35, -1.55, t); f.position.x = misch(x1, 0, Math.min(1, t * 2.5)); f.rotation.y = PI; f.boden = klemm((1.0 - q) * .45, .03, .25); if (!innen && q < -.25) { innen = true; const o = ORTE.diele; for (const k of [flix, wirbel]) k.ort(d, v3(...o.licht[0]), o.licht[1], o.umf); } });
  await warte(.35); await Promise.all([hinein, lauf(2.7, (t) => { const k = misch(t * t, sanft(t), .45); stand.lerpVectors(s1, v3(0, 1.72, .05), k); grund.lerpVectors(g1, v3(0, 1.45, -3.6), sanft(Math.min(1, t * 1.3))); })]);
  // über die Schwelle: gleicher Blick, jetzt im echten Raum
  const V = v3(...TOR.versatz), tuer = welt.tuer; tor.weg(); tor = null; welt.U.tor.value = 0; tuer.rotation.y = 0; for (const p of [f.position, wirbel.obj.position, stand, grund]) p.add(V); betrete('diele', true); f.boden = 0; welt.teil.haustuer.visible = false;
  const o = ORTE.diele, fa = f.position.clone(), fz = v3(...flixPlatz(o)), sa = stand.clone(), ga = grund.clone(), wi = Math.atan2(fz.x - fa.x, fz.z - fa.z);
  await Promise.all([lauf(1.5, (t) => { f.position.lerpVectors(fa, fz, t); f.rotation.y += Math.atan2(Math.sin(wi - f.rotation.y), Math.cos(wi - f.rotation.y)) * .2; }).then(() => { flix.st.modus = 'winkt'; }), lauf(1.9, (t) => { t = sanft(t); stand.lerpVectors(sa, v3(...o.steh), t); grund.lerpVectors(ga, v3(...o.grund), t); })]);
  welt.teil.haustuer.visible = true; $('zurueck').hidden = $('figKnopf').hidden = $('tempo').hidden = false; willkommen();
}
/** Nachbarräume in Ruhe nacheinander in den Zwischenspeicher holen */
let vorrat = false; async function vorladen() { if (vorrat) return; vorrat = true; for (const n of ['trommel', 'stube', 'studio']) for (const d of [`${n}.bin`, `${n}_env.webp`, ...(n === 'studio' || n === 'trommel' ? ['boden', 'wand', 'moeb', 'inst'] : ['boden', 'wand', 'moeb']).map((k) => `${klein ? 'k_' : ''}${n}_${k}.webp`)]) await fetch(`welt/${d}`, { priority: 'low' }).then((r) => r.ok && r.arrayBuffer()).catch(() => {}); }
const EINGANG = { stube: ['pad', 'Tipp aufs Pad, dann geht’s los!', 'stimme/pad'], trommel: ['set', 'Hau auf die Trommeln! Übungen gibt’s am Notenständer.', 'stimme/set'], studio: ['studio', 'Willkommen im Studio! Tipp aufs Mischpult.', null] };
async function insZimmer(name) {
  if (z.beschaeftigt) return; z.beschaeftigt = true; $('blase').hidden = true; still(); const [ding, text, stimme] = EINGANG[name], d = ORTE.diele.dinge[ding], w = hole(name), dunkel = ORTE[name].dunkel;
  w.catch(() => {}); await laufe([d.blick[0], d.blick[2]], { y: d.blick[1], ziel: d.ziel, max: 3, jeSchritt: (t) => { if (t > .72) { $('blende').classList.toggle('dunkel', !!dunkel); $('blende').classList.add('zu'); } } }); await warte(.2);
  try { await w; } catch (e) { fehler(e); await zurueckInDiele(); return; }
  betrete(name); flix.st.modus = 'winkt'; $('leiste').hidden = false; const e = stand.clone(); await warte(.2); blende(false);
  await lauf(1.7, (t) => { stand.set(e.x, e.y, misch(e.z + .5, e.z, sanft(t))); }); z.beschaeftigt = false;
  sage(text, 6); (stimme ? sprich(stimme) : warte(2.4)).then(() => { flix.st.modus = 'steht'; });
}
async function zurueckInDiele() { z.beschaeftigt = true; still(); $('blase').hidden = true; $('leiste').hidden = true; await blende(true, ORTE[z.ort].dunkel); betrete('diele'); flix.st.modus = 'steht'; await warte(.1); blende(false); z.beschaeftigt = false; }
async function raus() { z.beschaeftigt = true; still(); $('blase').hidden = true; await blende(true); await hole('aussen'); betrete('aussen'); $('zurueck').hidden = true; vorDemHaus(); await warte(.1); blende(false); z.beschaeftigt = false; hinweis('Tipp auf das Haus'); }
function vorDemHaus() { welt.tuer.rotation.y = 0; const x = wegX(-9.5); flix.obj.position.set(x + (kamera.aspect < .6 ? -.24 : .12), 0, 9.5); flix.obj.boden = .03; stand.set(wegX(-12.4) - .1, 1.5, 12.7); grund.set(.12, 1.75, 0); flix.obj.rotation.y = Math.atan2(stand.x - x, 3.2) * .8; flix.st.modus = 'steht'; wirbel.sofort(); }
/* ---------- Laufen ---------- */
const wickel = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const sperren = () => [[flix, .62], [wirbel, .48]].filter(([f]) => !(f === wirbel && f.sitz)).map(([f, r]) => [f.obj.position.x, f.obj.position.z, r]).filter(([x, y, r]) => (x - auge.x) ** 2 + (y - auge.z) ** 2 > r * r);
/** Kamera hier und jetzt festhalten, damit sie von dieser Stelle weiterlaufen kann */
function loesen() { stand.copy(auge); grund.copy(sicht); gier = gierZ = neigung = neigungZ = 0; }
/** Um die Möbel herum zu einem Punkt gehen. ziel = wohin man am Ende schaut; ohne ziel bleibt der Blick in Laufrichtung */
async function laufe(nach, { y = 1.45, ziel = null, max = 4.6, genau = false, jeSchritt, name } = {}) {
  loesen(); const s = stand.clone(), b = grund.clone().sub(stand), P = weg(z.ort, [s.x, s.z], nach, sperren()) ?? [[s.x, s.z], nach]; if (genau) P.push(nach);
  const L = linie(P), dauer = klemm(L.laenge / 2.0 + .4, .75, max), n0 = Math.asin(klemm(b.y / Math.max(b.length(), .01), -1, 1)), dreht = L.laenge > .9; let g = Math.atan2(b.x, -b.z), letzte = zeit.value, h = 0;
  const alle = await lauf(dauer, (t) => {
    const e = misch(t, sanft(t), .75), [x, q] = L.bei(e), dt = zeit.value - letzte; letzte = zeit.value; h += dt; stand.set(x, misch(s.y, y, sanft(Math.min(1, t * 1.6))) + Math.sin(h * 11) * .009 * Math.sin(PI * t), q);
    if (dreht && t < .94) { const [vx, vq] = L.bei(Math.min(1, e + .9 / L.laenge)), dx = vx - x, dz = vq - q; if (dx * dx + dz * dz > .02) g += wickel(Math.atan2(dx, -dz) - g) * (1 - Math.exp(-dt * 4.2)); }
    let gg = g, nn = misch(n0, dreht ? -.16 : n0, sanft(t)), w = 3; if (ziel) { const dx = ziel[0] - x, dy = ziel[1] - stand.y, dz = ziel[2] - q, k = sanft(klemm((t - .35) / .6, 0, 1)), l = Math.hypot(dx, dy, dz); gg += wickel(Math.atan2(dx, -dz) - g) * k; nn = misch(nn, Math.asin(dy / l), k); w = misch(3, l, k); }
    grund.set(Math.sin(gg) * Math.cos(nn), Math.sin(nn), -Math.cos(gg) * Math.cos(nn)).multiplyScalar(w).add(stand); jeSchritt?.(t);
  }, name); return alle;
}
/** Zu einem festen Platz gehen und dort umschauen */
async function hin(d) { z.beschaeftigt = true; hinweis(); zoom = zoomZ = 1; z.nah = d; await laufe([d.blick[0], d.blick[2]], { y: d.blick[1], ziel: d.ziel, genau: d.genau }); z.beschaeftigt = false; if (d.satz) sage(d.satz, 4, false); }
/** Irgendwohin auf dem Boden */
async function geheZu(x, q, ziel) {
  if (!ziel) { const dx = x - auge.x, dz = q - auge.z, l = Math.hypot(dx, dz); if (l > .9) { const [vx, vz] = ausblick(z.ort, x, q, Math.atan2(dx, -dz)); ziel = [x + vx * 3, 1.0, q + vz * 3]; } }
  z.beschaeftigt = true; hinweis(); $('blase').hidden = true; z.nah = { frei: 1 }; if (await laufe([x, q], { ziel, name: 'gang' }) === 'ab') return; z.gang = null; z.beschaeftigt = false;
}
async function zurMitte() { z.beschaeftigt = true; $('blase').hidden = true; const o = ORTE[z.ort]; await laufe([o.steh[0], o.steh[2]], { y: o.steh[1], ziel: o.grund, max: 3 }); stand.set(...o.steh); grund.set(...o.grund); z.nah = null; z.beschaeftigt = false; }
/** Pfeiltasten und WASD: gehalten = laufen. Am Leuchtplatz öffnet die Eingabetaste */
const tasten = new Set(); let platz = null;
function tastenLauf(dt) {
  if (!tasten.size || z.beschaeftigt || popOffen() || !ORTE[z.ort]?.steh) return; const v = (tasten.has('v') ? 1 : 0) - (tasten.has('r') ? 1 : 0), d = (tasten.has('re') ? 1 : 0) - (tasten.has('li') ? 1 : 0); if (d) gierZ -= d * dt * 1.7; if (!v) return;
  if (!z.nah?.frei) { loesen(); z.nah = { frei: 1 }; $('blase').hidden = true; } const g = Math.atan2(sicht.x - auge.x, -(sicht.z - auge.z)), w = v * dt * 1.8, dx = Math.sin(g) * w, dz = -Math.cos(g) * w, S = sperren(), fest = !frei(z.ort, stand.x, stand.z), geht = (a, b) => fest || frei(z.ort, stand.x + a, stand.z + b, S);
  const [a, b] = geht(dx, dz) ? [dx, dz] : geht(dx, 0) ? [dx, 0] : geht(0, dz) ? [0, dz] : [0, 0]; stand.x += a; grund.x += a; stand.z += b; grund.z += b; const y = (1.45 - stand.y) * Math.min(1, dt * 3); stand.y += y; grund.y += y;
  const p = ORTE[z.ort].plaetze?.find((q) => Math.hypot(q.x - stand.x, q.z - stand.z) < .5) ?? null; if (p !== platz) { platz = p; hinweis(p ? 'Eingabetaste drücken' : ''); }
}
function zurueck() { if (z.beschaeftigt) return; if (z.nah) zurMitte(); else if (z.ort === 'diele') raus(); else zurueckInDiele(); }

/* ---------- Eingabe ---------- */
const strahlR = new THREE.Raycaster(), box = new THREE.Box3(), kugel = new THREE.Sphere(), pp = v3(0, 0, 0);
function schlag(id) { trommel(id); const w = zeit.value; if (id === 'hat') { schwung.hat1 = schwung.hat2 = w; } else schwung[id] = w; flix.st.nick = 1; wirbel.hops(); }
const winke = (f) => { f.st.modus = 'winkt'; f === flix ? flix.st.nick = 1 : wirbel.hops(); setTimeout(() => { if (f.st.modus === 'winkt') f.st.modus = 'steht'; }, 1800); };
const STATION = { stube: 'pad', trommel: 'set', studio: 'studio' };
/** Was passiert bei diesem Ding? */
function tu(id) {
  const o = ORTE[z.ort], d = o.dinge[id] ?? o[id]; if (d.geh) return insZimmer(d.geh); if (id === 'metronom') return oeffneMetronom(); if (d.ueb) return oeffneUebungen(STATION[z.ort]); if (d.modul) return oeffneModul(d.modul); if (d.klein) return oeffneKleines(d.klein);
  if (id === 'ofen') feuerObj.f.material.uniforms.mehr.value = 1; if (d !== z.nah) hin(d);
}
const inKasten = (p, d, m = .05) => Math.abs(p.x - d.m[0]) < d.h[0] + m && Math.abs(p.y - d.m[1]) < d.h[1] + m && Math.abs(p.z - d.m[2]) < d.h[2] + m;
function getippt(x, y) {
  if (popOffen()) return; strahlR.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, kamera); const R = strahlR.ray, o = ORTE[z.ort];
  if (z.gang) { laeufe.delete(z.gang); z.gang.ok('ab'); z.gang = null; z.beschaeftigt = false; }                               // unterwegs neu getippt: anderes Ziel
  if (z.ort === 'aussen') { if (!z.beschaeftigt && y < innerHeight * .72) reingehen(); return; } if (z.beschaeftigt || !o) return;
  const T = strahlR.intersectObjects([...new Set(Object.values(welt.teil))].filter((m) => m.name !== 'glas' && m.name !== 'aus'), false)[0], weite = T?.distance ?? 1e9, P = T?.point;
  for (const [f, h] of [[flix, 1.3], [wirbel, .95]]) { const q = f.obj.position; box.min.set(q.x - .27, q.y, q.z - .27); box.max.set(q.x + .27, q.y + h, q.z + .27); if (R.intersectBox(box, pp) && pp.distanceTo(R.origin) < weite) return winke(f); }
  if (!P) return; const boden = P.y < .11;
  if (z.ort === 'trommel' && !boden) { let n = 1.12, t; for (const id in TROMMELN) { const [a, b, c, r] = TROMMELN[id], k = Math.hypot(P.x - a, P.y - b, P.z - c) / r; if (k < n) { n = k; t = id; } } if (t) return schlag(t); }
  if (boden) { const p = o.plaetze?.find((q) => Math.hypot(q.x - P.x, q.z - P.z) < .40); if (p) return tu(p.ding); }
  const D = o.dinge; for (const k in D) if (!boden && inKasten(P, D[k])) return tu(k);
  for (const k in D) { const d = D[k]; if (!(d.griff || Math.max(...d.h) < .5)) continue; box.setFromCenterAndSize(pp.set(...d.m), v3(...d.h).multiplyScalar(2)); if (R.intersectBox(box, pp) && pp.distanceTo(R.origin) < weite) return tu(k); }   // Kleines trifft man auch knapp daneben
  if (boden) { tipp.bei(P.x, P.z); geheZu(P.x, P.z); } else if (P.y < 2.3) geheZu(P.x, P.z, [P.x, klemm(P.y, .4, 1.6), P.z]);
}
const finger = new Map(); let weit = 0, abst = 0; const bi = $('bild');
bi.addEventListener('pointerdown', (e) => { bi.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); if (finger.size === 1) weit = 0; else { weit = 99; const [a, b] = [...finger.values()]; abst = Math.hypot(a[0] - b[0], a[1] - b[1]) * zoomZ; } });
bi.addEventListener('pointermove', (e) => {
  if (flix) flix.st.blick.set(klemm(e.clientX / innerWidth * 2 - 1, -1, 1), klemm(.3 - e.clientY / innerHeight, -.6, .6)); const p = finger.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; weit += Math.abs(dx) + Math.abs(dy);
  if (finger.size === 2) { const [a, b] = [...finger.values()]; zoomZ = klemm(abst / Math.hypot(a[0] - b[0], a[1] - b[1]), .6, 1.12); return; } if (z.beschaeftigt || z.ort === 'start') return; const k = kamera.fov * PI / 180 / innerHeight * 1.5, g = z.ort === 'aussen' ? .5 : z.nah && !z.nah.frei && !z.nah.genau ? 1.1 : 99; gierZ = klemm(gierZ + dx * k, -g, g); neigungZ = klemm(neigungZ + dy * k, -.6, .55);
});
const auf = (e) => { if (!finger.delete(e.pointerId)) return; if (e.type === 'pointerup' && weit < 12) getippt(e.clientX, e.clientY); }; bi.addEventListener('pointerup', auf); bi.addEventListener('pointercancel', auf);
bi.addEventListener('wheel', (e) => { e.preventDefault(); zoomZ = klemm(zoomZ * (1 + e.deltaY * .0008), .6, 1.12); }, { passive: false });
$('zurueck').onclick = zurueck; $('uebKnopf').onclick = () => oeffneUebungen(STATION[z.ort]); $('metKnopf').onclick = () => oeffneMetronom(); $('los').onclick = losGehts; $('gleich').onclick = gleichRein; $('figKnopf').onclick = andereFiguren;
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!schliesse()) zurueck(); } if (popOffen() || e.metaKey || e.ctrlKey || e.altKey) return; const t = TASTE[e.code]; if (t) { tasten.add(t); e.preventDefault(); } if (e.key === 'Enter' && platz && !z.beschaeftigt && document.activeElement === document.body) { hinweis(); const p = platz; platz = null; tu(p.ding); } }, true);                                          // zuerst drankommen: sonst schließt Escape erst das Pop-up und verlässt dann noch den Raum
const TASTE = { ArrowUp: 'v', KeyW: 'v', ArrowDown: 'r', KeyS: 'r', ArrowLeft: 'li', KeyA: 'li', ArrowRight: 're', KeyD: 're' }; addEventListener('keyup', (e) => tasten.delete(TASTE[e.code])); addEventListener('blur', () => tasten.clear());

/* ---------- Bild ---------- */
let dichte = 1, dMax = 1;
function groesse() { dMax = Math.min(devicePixelRatio || 1, klein ? 2.25 : 2); dichte = Math.min(dichte || dMax, dMax); renderer.setPixelRatio(dichte); renderer.setSize(innerWidth, innerHeight, false); renderer.getDrawingBufferSize(blick.value); kamera.aspect = innerWidth / innerHeight; alt = true; }
let alt = true, passe = false; dichte = 0; dichte = Math.min(devicePixelRatio || 1, klein ? 2.25 : 2); addEventListener('resize', () => { passe = alt = true; }); groesse();
const PF = v3(0, 0, 0), dreh = new THREE.Quaternion(), achse = v3(1, 0, 0); let vor = 0, bilder = 0, seit = 0, langsam = 0, flott = 0, nr = 0;
function stell(dt = 0) {
  const o = ORTE[z.ort], hoch = kamera.aspect < .8, soll = o?.weit && (!z.nah || z.nah.frei) ? klemm(Math.atan(Math.tan(43.5 * PI / 180) / kamera.aspect) * 360 / PI, 54, 80) : z.ort === 'aussen' || z.ort === 'start' ? (hoch ? 58 : 50) : hoch ? (kamera.aspect < .6 ? 74 : 64) : 56; fovJ = fovJ && dt ? misch(fovJ, soll, 1 - Math.exp(-dt * 3.5)) : soll; kamera.fov = fovJ * zoom; auge.copy(stand);
  sicht.copy(grund).sub(stand); const l = Math.max(sicht.length(), .5); let g = Math.atan2(sicht.x, -sicht.z) - gier, n = Math.asin(klemm(sicht.y / l, -1, 1)) + neigung;
  if (o?.steh && !z.nah) auge.z = misch(stand.z, o.hinten, (1 - Math.cos(gier)) / 2); sicht.set(Math.sin(g) * Math.cos(n), Math.sin(n), -Math.cos(g) * Math.cos(n)).multiplyScalar(l).add(auge); kamera.position.copy(auge); kamera.lookAt(sicht); kamera.updateProjectionMatrix();
}
function schritt(dt) {
  zeit.value += dt; const t = zeit.value; for (const l of [...laeufe]) { l.t += dt; const k = Math.min(1, l.t / l.dauer); l.f(k); if (k === 1) { laeufe.delete(l); l.ok(); } }
  const k = 1 - Math.exp(-dt * 10); gier = misch(gier, gierZ, k); neigung = misch(neigung, neigungZ, k); zoom = misch(zoom, zoomZ, k); tastenLauf(dt); stell(dt); tipp.weiter(dt); welt.marken?.zeige(auge); if (welt.marken) welt.marken.visible = !z.beschaeftigt;
  if (ORTE[z.ort]?.steh && flix.st.modus !== 'geht') { const r = flix.obj.rotation; r.y += wickel(Math.atan2(auge.x - flix.obj.position.x, auge.z - flix.obj.position.z) - r.y) * (1 - Math.exp(-dt * 2.6)); }
  flix.st.laut = lautstaerke(); flix.bewege(dt); wirbel.bewege(dt); for (const f of [flix, wirbel]) f.zeige?.(kamera.position, dt); welt.U.puls.value = z.beschaeftigt ? 0 : .10 + .42 * (.5 - .5 * Math.cos(t * PI * 2 / 4.2));
  if (welt.pendel) { const s = Math.sin(t * PI) * .34; welt.pendel.g.quaternion.setFromAxisAngle(welt.pendel.n, s); }
  if (welt.spulen) for (const s of welt.spulen) s.g.quaternion.setFromAxisAngle(s.n, -t * .55);
  for (const n in schwung) { const m = welt.teil[n], q = t - schwung[n]; if (!m?.ruhe) { delete schwung[n]; continue; } const a = Math.exp(-q * 2.2) * Math.sin(q * 15) * (n.startsWith('hat') ? .05 : .22); m.quaternion.copy(dreh.setFromAxisAngle(achse, a)).multiply(m.ruhe); if (q > 3) delete schwung[n]; }
  if (feuerObj.f) { const u = feuerObj.f.material.uniforms.mehr; u.value = Math.max(0, u.value - dt * .2); }
  const b = $('blase'); if (!b.hidden) { if (t > blaseBis) b.hidden = true; else { let x = innerWidth / 2, y = 150, da = false; if (amFlix) { flix.kopf.getWorldPosition(PF); PF.y += .72; PF.project(kamera); da = PF.z < 1 && Math.abs(PF.x) < .95 && Math.abs(PF.y) < 1.1; if (da) { x = (PF.x + 1) / 2 * innerWidth; y = (1 - PF.y) / 2 * innerHeight; } } const l = klemm(x - bw / 2, 16, innerWidth - bw - 16), o = Math.max(80, y - bh - 8); b.style.transform = `translate(${l}px,${o}px)`; b.style.setProperty('--zipfel', klemm(x - l, 30, bw - 30) + 'px'); b.classList.toggle('ohne', !da); } }
}
const florAn = (an) => flix.flor?.forEach((m) => { m.visible = an; });                              // Haarflor kostet nur aus der Naehe etwas
const fuerAuge = (p, dt = 0) => { florAn(flix.obj.position.distanceTo(p) < 4.2); const w = wirbel.obj.position.distanceToSquared(p) < flix.obj.position.distanceToSquared(p) ? 1 : 0; flix.reihe?.(1 - w); wirbel.reihe?.(w); for (const f of [flix, wirbel]) f.zeige?.(p, dt); };
function zeichne() {
  florAn(false); if (nr++ % 2 === 0) schatten.zeichne(renderer, extra.licht, z.ort === 'aussen' || z.ort === 'start' ? .62 : .42); renderer.setClearColor(0x2a1a10, 1); tor?.zeichne(renderer, kamera); welt.spiegel?.zeichne(renderer, szene, kamera, fuerAuge); fuerAuge(kamera.position, 1e-6); renderer.clear(); renderer.render(szene, kamera); }
function tick(jetzt) {
  requestAnimationFrame(tick); const echt = (jetzt - vor) / 1000; vor = jetzt; if (!welt || document.hidden) return; const dt = Math.min(0.05, Math.max(0.001, echt));
  if (popOffen() && !alt) { seit = jetzt; bilder = 0; return; }                                                                // hinter Pop-ups steht das Bild still
  if (passe) { passe = false; groesse(); }                                                                                       // erst direkt vor dem Zeichnen, sonst blitzt das Bild
  schritt(dt); zeichne(); alt = false; bilder++;
  if (jetzt - seit > 1000) { const fps = bilder * 1000 / (jetzt - seit); $('tempo').textContent = `${Math.round(fps)} Bilder pro Sekunde`; bilder = 0; seit = jetzt; if (z.beschaeftigt) return; if (fps < 48) { flott = 0; if (++langsam > 1 && dichte > .8) { dichte = Math.max(.8, dichte * .84); langsam = 0; passe = true; } } else { langsam = 0; if (fps > 57 && ++flott > 12 && dichte < dMax) { flott = -30; dichte = Math.min(dMax, dichte * 1.1); passe = true; } } }
}
function fehler(e) { console.error(e); hinweis('Da hat etwas nicht geladen. Bitte die Seite neu laden.'); }

/* ---------- Start ---------- */
(async () => {
  let n = 0; const mehr = () => { $('balken').style.width = Math.min(100, ++n / 10 * 100) + '%'; };
  [flix, wirbel] = await Promise.all([holeFigur('flix', 'B').then((f) => { mehr(); return f; }), holeFigur('wirbel', 0).then((f) => { mehr(); return f; }), hole('aussen', mehr), ladeStimmen(['begruessung', 'wohin', 'stimme/pad', 'stimme/set']).then(mehr)]);
  wirbel.folge(flix); schatten = figurSchatten(() => [flix, wirbel]); szene.add(flix.obj, wirbel.obj, schatten.obj, tipp); betrete('aussen'); z.ort = 'aussen'; vorDemHaus(); stand.set(0, 1.75, 13.6); grund.set(.05, kamera.aspect < .6 ? .75 : 2.75, 0); stell(); requestAnimationFrame(tick);
  $('losText').textContent = 'Let’s go!'; $('los').disabled = $('gleich').disabled = false; $('balken').hidden = true;
})().catch((e) => { fehler(e); $('losText').textContent = 'Bitte neu laden'; });
