/** hilfen.js – kleine Rechenhelfer, die mehrere Dateien brauchen */
import { THREE } from './welt.js';

export const $ = (id) => document.getElementById(id);
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const klemm = THREE.MathUtils.clamp;
export const misch = THREE.MathUtils.lerp;
/** Weicher Anlauf und Auslauf, 0–1 */
export const sanft = (t) => t * t * (3 - 2 * t);
/** Winkel auf −π … π bringen, damit immer der kürzere Weg gedreht wird */
export const wickel = (a) => Math.atan2(Math.sin(a), Math.cos(a));
