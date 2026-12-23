/** welt.js – was alle Zeichendateien gemeinsam brauchen: three.js, die Uhr und die Bildgröße */
import * as THREE from 'three';

export { THREE };
export const klein = Math.min(innerWidth, innerHeight) < 600; // Telefon: halb so große Bilder
export const zeit = { value: 0 };
export const blick = { value: new THREE.Vector2(1, 1) }; // Zeichenfläche in Bildpunkten
/** Einstellungen für leuchtende, durchsichtige Oberflächen */
export const zusatz = (o) => ({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  ...o,
});
