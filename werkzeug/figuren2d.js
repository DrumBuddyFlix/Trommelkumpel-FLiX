/** Zerlegt die alten 2D-Zeichnungen (assets/drum-buddy.svg, flix/ruecken.svg, wirbel.svg) 1:1 in bewegliche Ebenen und packt sie in ein Bild je Figur.
 *  Aufruf: node werkzeug/figuren2d.js   → welt/flix2d.webp + .json, welt/wirbel2d.webp + .json. Neue Zeichnung = nur neu aufrufen. */
const { chromium } = require('playwright'), fs = require('fs'), W = __dirname + '/../';
const lies = (f) => fs.readFileSync(W + 'assets/' + f, 'utf8');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const [name, S, ansichten] of [['flix2d', 2.7, { v: lies('drum-buddy.svg'), r: lies('flix/ruecken.svg') }], ['wirbel2d', 2.5, { v: lies('wirbel.svg'), r: lies('wirbel.svg') }]]) {
    const erg = await p.evaluate(async ({ name, S, ansichten }) => {
      const flix = name === 'flix2d', stuecke = [];
      for (const an in ansichten) {
        document.body.innerHTML = ansichten[an]; const svg = document.querySelector('svg'); svg.querySelector('style')?.remove(); svg.setAttribute('width', 1000); svg.removeAttribute('height');
        const blatt = [...svg.querySelectorAll('path,rect,ellipse,circle,line')].filter((e) => !e.closest('defs')), in_ = (e, k) => e.closest('.' + k); let nachRumpf = false, gesicht = false, kopfSeit = false;
        const ebene = (e) => {
          if (flix) {
            if (e === blatt[0] || in_(e, 'swish') || in_(e, 'armNose')) return null; if (in_(e, 'legL')) return 'beinL'; if (in_(e, 'legR')) return 'beinR'; if (in_(e, 'armPeace')) return an === 'v' ? 'peace' : null; if (in_(e, 'armR')) return 'armR';
            if (in_(e, 'armL')) return nachRumpf ? 'handL' : 'armL'; if (in_(e, 'eyes')) return an === 'v' ? 'augen' : null; const g = e.closest('g[transform^="translate(340,196)"]');
            if (g) return an === 'v' && ['#7a2e22', '#ffffff', '#e0675a'].includes(e.getAttribute('fill')) ? 'mund' : 'kopf'; const vor = blatt.slice(0, blatt.indexOf(e)).some((q) => in_(q, 'armL')); if (vor) nachRumpf = true; return vor ? 'rumpf' : 'hals';
          }
          if (in_(e, 'shadow')) return null; for (const k of ['wing-l', 'wing-r', 'curl', 'arm-wave', 'lids']) if (in_(e, k)) return k === 'lids' && an === 'r' ? null : { 'wing-l': 'fluegelL', 'wing-r': 'fluegelR', curl: 'locke', 'arm-wave': 'armR', lids: 'lider' }[k];
          if (/^M104,168/.test(e.getAttribute('d') ?? '')) gesicht = true; return gesicht && an === 'r' ? null : 'rumpf';
        };
        const zu = blatt.map(ebene), folge = [...new Set(zu.filter(Boolean))], [vx, vy, vw, vh] = svg.getAttribute('viewBox').split(/[ ,]+/).map(Number);
        if (!flix && an === 'r') { folge.splice(folge.indexOf('fluegelL'), 1); folge.splice(folge.indexOf('fluegelR'), 1); folge.splice(1, 0, 'fluegelL', 'fluegelR'); }
        for (const n of folge) {
          blatt.forEach((e, i) => { e.style.display = zu[i] === n ? '' : 'none'; }); svg.setAttribute('width', vw * S); svg.setAttribute('height', vh * S);
          const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)); await i.decode();
          const c = new OffscreenCanvas(Math.ceil(vw * S), Math.ceil(vh * S)), x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let a = 1e9, o = 1e9, r = 0, u = 0;
          for (let y = 0; y < c.height; y++) for (let q = 0; q < c.width; q++) if (d[(y * c.width + q) * 4 + 3] > 2) { a = Math.min(a, q); r = Math.max(r, q); o = Math.min(o, y); u = Math.max(u, y); }
          a = Math.max(0, a - 3); o = Math.max(0, o - 3); r = Math.min(c.width - 1, r + 3); u = Math.min(c.height - 1, u + 3); stuecke.push({ an, n, c, a, o, w: r - a + 1, h: u - o + 1, x0: vx + a / S, y0: vy + o / S });
        }
      }
      const B = 2048; let X = 0, Y = 0, H = 0; for (const s of [...stuecke].sort((p, q) => q.h - p.h)) { if (X + s.w + 8 > B) { X = 0; Y += H + 8; H = 0; } s.X = X; s.Y = Y; X += s.w + 8; H = Math.max(H, s.h); } const hoch = Math.ceil((Y + H) / 4) * 4;
      const z = document.createElement('canvas'); z.width = B; z.height = hoch; const x = z.getContext('2d'); for (const s of stuecke) x.drawImage(s.c, s.a, s.o, s.w, s.h, s.X, s.Y, s.w, s.h);
      return { bild: z.toDataURL('image/webp', .93), daten: { b: B, h: hoch, teile: stuecke.map((s) => ({ an: s.an, n: s.n, x: +s.x0.toFixed(2), y: +s.y0.toFixed(2), w: +(s.w / S).toFixed(2), h: +(s.h / S).toFixed(2), t: [s.X, s.Y, s.w, s.h] })) } };
    }, { name, S, ansichten });
    fs.writeFileSync(`${W}welt/${name}.webp`, Buffer.from(erg.bild.split(',')[1], 'base64')); fs.writeFileSync(`${W}welt/${name}.json`, JSON.stringify(erg.daten));
    console.log(name, erg.daten.h, fs.statSync(`${W}welt/${name}.webp`).size >> 10, 'KB', erg.daten.teile.map((t) => t.an + '.' + t.n).join(' '));
  }
  await b.close();
})();
