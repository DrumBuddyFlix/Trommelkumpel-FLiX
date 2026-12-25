/** katze.js – was die Katze im Hauptraum tut: Sie schläft auf ihrer Trommel. Antippen weckt sie, dann hat sie Hunger, streunt herum und legt sich wieder hin */
import { $, misch, sanft, wickel } from './hilfen.js';
import { baueKatzenkoerper } from './katzenkoerper.js';
import { miau, schnurre } from './katzenlaute.js';
import { ankunft, frei, linie, weg } from './gehen.js';
import { ORTE } from './orte.js';
import { auge } from './blickfeld.js';
import { hinweis } from './ablauf.js';
import { spiel } from './spiel.js';

const KISSEN = { x: -0.15, y: 0.42, z: -4.55, dreh: 0.45 }; // auf der Trommel aus blender/diele.py
const DAVOR = [0.35, -3.95]; // hier springt sie herunter und wieder hinauf
const REVIER = { x: [-2.6, 2.9], z: [-4.3, 3.2] };
const TEMPO = 0.62; // Meter je Sekunde
const RUNDEN = 6; // so oft streunt sie, bis sie wieder müde ist
const ZEIT_FUERS_FUTTER = 6; // Sekunden
const FRAGE = 'Wo soll das Futter hin? Tipp auf den Boden!';
const VOR_DEM_NAPF = 0.26;
const NEBEN_FLIX = [0.42, 0.12];

const zufall = ([a, b]) => misch(a, b, Math.random());
function freierFleck() {
  for (let versuch = 0; versuch < 40; versuch++) {
    const p = [zufall(REVIER.x), zufall(REVIER.z)];
    if (frei('diele', ...p)) return p;
  }
  return DAVOR;
}

class Katze {
  #koerper;
  #ort; // Lage im Raum
  /** Was sie gerade tut: tut = Name, haltung, dauer in Sekunden, jeSchritt(0…1), danach */
  #phase;
  #runden = 0;

  constructor(koerper) {
    this.#koerper = koerper;
    this.#ort = koerper.katze;
    this.obj = koerper.obj;
    this.kasten = koerper.kasten;
    this.schlafe();
  }
  weiter(dt) {
    const p = this.#phase;
    p.t += dt;
    const k = Math.min(1, p.t / p.dauer);
    p.jeSchritt?.(k);
    if (k === 1) p.danach();
    const { tut, haltung } = this.#phase;
    this.#koerper.weiter(dt, {
      haltung,
      laeuft: tut === 'laeuft',
      schlaeft: tut === 'schlaeft',
      verliebt: tut === 'schmust',
    });
  }
  weg() {
    this.#koerper.weg();
  }
  get tut() {
    return this.#phase.tut;
  }
  get hungrig() {
    return this.tut === 'fragt';
  }

  /** Sofort wieder auf ihr Kissen, auch wenn man den Raum verlässt */
  schlafe() {
    this.#ort.position.set(KISSEN.x, KISSEN.y, KISSEN.z);
    this.#ort.rotation.y = KISSEN.dreh;
    this.#koerper.napf.visible = false;
    this.#beginne('schlaeft', {});
    this.weiter(0); // durch die Haustür sieht man sie schon vor dem Reingehen
  }
  /** Angetippt */
  wecke() {
    const { tut } = this.#phase;
    if (['springt', 'streckt', 'fragt'].includes(tut)) return;
    this.#runden = 0;
    this.#koerper.napf.visible = false;
    if (tut !== 'schlaeft') return this.#frage();
    miau(true);
    this.#beginne('streckt', {
      haltung: 'streckt',
      dauer: 1.7,
      danach: () => this.#springe(DAVOR, 0, () => this.#frage()),
    });
  }
  /** Der Napf kommt nach x, z oder auf den nächsten freien Fleck */
  fuettere(...wunsch) {
    hinweis();
    const [x, z] = ankunft('diele', wunsch);
    const { napf, futter } = this.#koerper;
    napf.position.set(x, 0, z);
    napf.scale.setScalar(1);
    napf.visible = futter.visible = true;
    const dx = this.#ort.position.x - x;
    const dz = this.#ort.position.z - z;
    const k = VOR_DEM_NAPF / Math.max(Math.hypot(dx, dz), 0.01);
    this.#laufe([x + dx * k, z + dz * k], () => this.#friss(x, z));
  }

  #beginne(tut, { haltung = 'steht', dauer = Infinity, jeSchritt, danach }) {
    this.#phase = { t: 0, tut, haltung, dauer, jeSchritt, danach };
  }
  #dreheZu(x, z, k) {
    const soll = Math.atan2(x - this.#ort.position.x, z - this.#ort.position.z);
    this.#ort.rotation.y += wickel(soll - this.#ort.rotation.y) * k;
  }
  /** Im Bogen zwischen Trommel und Boden */
  #springe([x, z], hoehe, danach) {
    const von = this.#ort.position.clone();
    const jeSchritt = (k) => {
      const bogen = Math.sin(Math.PI * k) * 0.16;
      this.#ort.position.set(misch(von.x, x, k), misch(von.y, hoehe, k) + bogen, misch(von.z, z, k));
      this.#dreheZu(x, z, 0.4);
    };
    this.#beginne('springt', { dauer: 0.55, jeSchritt, danach });
  }
  #laufe(nach, danach) {
    const { position } = this.#ort;
    const flix = spiel.flix.obj.position;
    const start = [position.x, position.z];
    const strecke = linie(weg('diele', start, nach, [[flix.x, flix.z, 0.3]]) ?? [start, nach]);
    const jeSchritt = (k) => {
      const [x, z] = strecke.bei(k);
      if (Math.hypot(x - position.x, z - position.z) > 0.0005) this.#dreheZu(x, z, 0.2);
      position.set(x, 0, z);
    };
    this.#beginne('laeuft', { dauer: Math.max(0.2, strecke.laenge / TEMPO), jeSchritt, danach });
  }
  #frage() {
    miau();
    hinweis(FRAGE);
    this.#beginne('fragt', {
      haltung: 'sitzt',
      dauer: ZEIT_FUERS_FUTTER,
      jeSchritt: () => this.#dreheZu(auge.x, auge.z, 0.08),
      danach: () => {
        if ($('hinweis').textContent === FRAGE) hinweis();
        this.#streune();
      },
    });
  }
  #friss(x, z) {
    this.#beginne('frisst', {
      haltung: 'frisst',
      dauer: 3.4,
      jeSchritt: () => this.#dreheZu(x, z, 0.2),
      danach: () => this.#istSatt(),
    });
  }
  /** Schnurrt, der leere Napf verschwindet */
  #istSatt() {
    const { napf, futter } = this.#koerper;
    futter.visible = false;
    schnurre(2.2);
    this.#beginne('sitzt', {
      haltung: 'sitzt',
      dauer: 2.2,
      jeSchritt: (k) => napf.scale.setScalar(1 - sanft(Math.max(0, k * 4 - 3))),
      danach: () => {
        napf.visible = false;
        this.#streune();
      },
    });
  }
  #streune() {
    if (++this.#runden > RUNDEN) {
      return this.#laufe(DAVOR, () => this.#springe([KISSEN.x, KISSEN.z], KISSEN.y, () => this.schlafe()));
    }
    if (Math.random() < 0.35) return this.#schmuse();
    const legtSichHin = Math.random() < 0.4;
    this.#laufe(freierFleck(), () => {
      if (legtSichHin) schnurre(2.6);
      this.#beginne('ruht', {
        haltung: legtSichHin ? 'liegt' : 'sitzt',
        dauer: zufall(legtSichHin ? [5, 9] : [2.5, 5]),
        danach: () => this.#streune(),
      });
    });
  }
  /** Zu Flix gehen und sich freuen */
  #schmuse() {
    const { x, z } = spiel.flix.obj.position;
    this.#laufe([x + NEBEN_FLIX[0], z + NEBEN_FLIX[1]], () => {
      spiel.flix.st.nick = 1;
      schnurre(3);
      this.#beginne('schmust', { haltung: 'sitzt', dauer: 3.4, danach: () => this.#streune() });
    });
  }
}
export const baueKatze = async (welt) => new Katze(await baueKatzenkoerper(welt, ORTE.diele));
