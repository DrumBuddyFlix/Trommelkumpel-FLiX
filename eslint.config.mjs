/** Prüfregeln für den eigenen 3D-Code. Aufruf: eslint js werkzeug */
import { readdirSync } from 'node:fs';

/** Unverändert aus der bisherigen App übernommen; wird erst beim Umzug der jeweiligen Übung angefasst */
const AUS_DER_APP = [
  'ablage',
  'activity',
  'content',
  'costumes',
  'countdown',
  'einfrieren',
  'kabel',
  'kanaele',
  'master',
  'metronome-big',
  'notensichern',
  'rudiment-woche',
  'sound',
  'startknopf',
  'stopwatch',
  'stufe',
  'symbole',
  'tempo-pop',
  'vocalbooth',
  'voice-lines',
  'wirbel',
].map((n) => `js/${n}.js`);
const EIGENE = readdirSync('js')
  .map((n) => `js/${n}`)
  .filter((n) => !AUS_DER_APP.includes(n));

export default [
  { ignores: ['vendor/**', 'modules/**', 'js/wege.js', 'werkzeug/figuren2d.js', ...AUS_DER_APP] },
  {
    files: [...EIGENE, 'werkzeug/**/*.{mjs,cjs,js}'],
    linterOptions: { reportUnusedDisableDirectives: true },
    rules: {
      'no-unused-vars': 'error',
      'no-var': 'error',
      'prefer-const': ['error', { destructuring: 'all' }],
      eqeqeq: ['error', 'smart'],
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-shadow': 'warn',
      'max-lines': ['warn', { max: 350, skipComments: true, skipBlankLines: true }],
      'max-lines-per-function': ['warn', { max: 70, skipComments: true, skipBlankLines: true }],
      complexity: ['warn', 18],
      'max-depth': ['warn', 4],
    },
  },
];
