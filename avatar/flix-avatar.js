/** flix-avatar.js – Flix in ein three.js-Projekt holen. Braucht nur flix.glb daneben. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const UEBERGANG = 0.3; // Sekunden, in denen eine Bewegung in die nächste übergeht

/**
 * const flix = await ladeFlix();
 * szene.add(flix.objekt);
 * flix.spiele('winken');          // stehen, winken, gehen
 * flix.weiter(dt);                // in jedem Bild aufrufen, dt in Sekunden
 */
export async function ladeFlix(datei = new URL('./flix.glb', import.meta.url).href) {
  const { scene: objekt, animations } = await new GLTFLoader().loadAsync(datei);
  const mischer = new THREE.AnimationMixer(objekt);
  const bewegungen = Object.fromEntries(animations.map((a) => [a.name, mischer.clipAction(a)]));
  const zunge = objekt.getObjectByName('zunge');
  const kiefer = [];
  objekt.traverse((o) => {
    if (o.morphTargetInfluences) kiefer.push(o);
  });
  let laufend = null;

  /** Bewegung in Dauerschleife, weich aus der vorigen heraus */
  function spiele(name) {
    const neu = bewegungen[name];
    if (!neu) throw new Error(`Flix kennt „${name}“ nicht. Es gibt: ${Object.keys(bewegungen).join(', ')}`);
    if (neu === laufend) return;
    neu
      .reset()
      .fadeIn(laufend ? UEBERGANG : 0)
      .play();
    laufend?.fadeOut(UEBERGANG);
    laufend = neu;
  }
  /** Einmal nicken, zusätzlich zur laufenden Bewegung */
  function nicke() {
    bewegungen.nicken.reset().setLoop(THREE.LoopOnce).play();
  }
  /** Mund auf und zu, zusätzlich zur laufenden Bewegung */
  function rede(an = true) {
    if (an) bewegungen.reden.reset().play();
    else bewegungen.reden.stop();
  }
  /** Mund nach echter Lautstärke einer Aufnahme öffnen, 0 bis 1 (statt rede) */
  function mundAuf(laut) {
    for (const o of kiefer) o.morphTargetInfluences[0] = laut;
    zunge.scale.setScalar(Math.max(0.001, laut));
  }
  spiele('stehen');
  return { objekt, spiele, nicke, rede, mundAuf, bewegungen, weiter: (dt) => mischer.update(dt) };
}
