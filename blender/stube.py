"""Pad-Stube: gruene Tapete, Holzvertaefelung, Abendsonne. Tuer (Rueckweg) bei y=-3.4, Fenster hinten"""
from moebel import *
MODUS = sys.argv[1] if len(sys.argv) > 1 else 'probe'
neu(); X, V_, H_, H = 2.7, -3.6, 3.2, 2.85
diele = holz('#a5774f', '#5c3e27', .28, .5, .8, .05); eiche = holz('#a87a4c', '#6a4526', .42, .2); fuge = lack('#1a0f08', .95, .01); weissh = holz('#eee3cd', '#d3c2a2', .5, .1)
def tapete():
    k = N('tapete'); v = k.loc((1, 1, 1)); a = k.noise(v, 2.2, 5); x = k.n('TexVoronoi', feature='F1'); s = k.n('SeparateXYZ'); g = k.n('NewGeometry'); k.l(g.outputs['Position'], s.inputs[0])
    u = k.math('ADD', s.outputs[0], s.outputs[1]); p = .26                                  # Blattmuster im Versatz
    zz = k.math('DIVIDE', s.outputs[2], p); re = k.math('FLOOR', zz); uu = k.math('ADD', k.math('DIVIDE', u, p), k.math('MULTIPLY', k.math('FLOORED_MODULO', re, 2), .5)); fx = k.math('SUBTRACT', k.math('FRACT', uu), .5); fz = k.math('SUBTRACT', k.math('FRACT', zz), .5)
    ax = k.math('ABSOLUTE', fx); d = k.math('ADD', k.math('POWER', k.math('DIVIDE', k.math('ABSOLUTE', k.math('SUBTRACT', ax, .10)), .085), 2), k.math('POWER', k.math('DIVIDE', k.math('SUBTRACT', fz, k.math('MULTIPLY', ax, .9)), .15), 2)); st = k.math('ADD', k.math('MULTIPLY', ax, 40), k.math('MULTIPLY', k.math('ABSOLUTE', fz), 1.6))
    m = k.math('MINIMUM', d, st); f = k.ramp(m, [(.75, 1.), (.95, 0.)])
    c = k.mix(k.ramp(a, [(.3, .0), (.7, .35)]), '#a9c6ae', '#93b39a'); c = k.mix(k.math('MULTIPLY', f, .8), c, '#dbe6cc'); return k.fertig(c, .85, k.math('ADD', k.noise(v, 130, 3), f), .2, .003, (.02,)*3)
TAP = frei('tapete', tapete)
def abend():
    k = N('abend'); g = k.n('NewGeometry'); s = k.n('SeparateXYZ'); k.l(g.outputs['Position'], s.inputs[0]); hu = k.noise(g.outputs['Position'], .9, 3); z = k.math('ADD', s.outputs[2], k.math('MULTIPLY', k.math('SUBTRACT', hu, .5), .7))
    c = k.ramp(k.math('DIVIDE', z, 2.6), [(.38, '#2c3d2a'), (.475, '#4a5a34'), (.49, '#ffb45c'), (.60, '#ff9a62'), (.75, '#c77a8e'), (.95, '#7a6a9e')])
    d = k.n('VectorMath', operation='DISTANCE'); k.l(g.outputs['Position'], d.inputs[0]); d.inputs[1].default_value = (.62, H_+.35, 1.62); c = k.mix(k.ramp(d.outputs[1], [(.12, 1.), (.15, 0.)]), c, (4, 3.1, 1.5, 1)); c = k.mix(k.ramp(d.outputs[1], [(.13, .45), (.75, 0.)]), c, (1.6, 1.0, .45, 1))
    k.fertig('#000000', 1, f0=(0,)*3); k.l(c, k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = 1.7; k.m.cycles.emission_sampling = 'NONE'; return k.m
AUS = frei('abend', abend)
flaeche(2*X, H_-V_, fuge, (0, (H_+V_)/2, -.012), gr='boden')
for i in range(27):
    y = V_-R.random()*1.4; x = -X+.1+i*.2
    while y < H_:
        L = 1.5+R.random()*1.5; a, b = max(y, V_), min(y+L, H_); b-a > .06 and ohne_unten(kiste(b-a-.005, .194, .03, diele, (x, (a+b)/2, -.015+R.uniform(-.001, .001)), (0, 0, PI/2), b=.004, gr='boden')); y += L
# Waende: Tapete oben, Kassetten unten
fb, f0, f1 = 1.7, .95, 2.25
flaeche(H_-V_, H, TAP, (-X, (H_+V_)/2, H/2), (PI/2, 0, PI/2), gr='wand'); flaeche(H_-V_, H, TAP, (X, (H_+V_)/2, H/2), (PI/2, 0, -PI/2), gr='wand'); flaeche(2*X, H, TAP, (0, V_, H/2), (PI/2, 0, PI), gr='wand')
for x0, x1, z0, z1 in ((-X, -fb/2, 0, H), (fb/2, X, 0, H), (-fb/2, fb/2, 0, f0), (-fb/2, fb/2, f1, H)): flaeche(x1-x0, z1-z0, TAP, ((x0+x1)/2, H_, (z0+z1)/2), (PI/2, 0, 0), gr='wand')
flaeche(2*X, H_-V_, putz('#efe6d6', .3), (0, (H_+V_)/2, H), (PI, 0, 0), gr='wand')
for (px, py, rot, L, luecke) in ((-X, (H_+V_)/2, PI/2, H_-V_, None), (X, (H_+V_)/2, -PI/2, H_-V_, None), (0, H_, 0, 2*X, None), (0, V_, PI, 2*X, .62)):
    M = Matrix.Translation((px, py, 0)) @ Matrix.Rotation(rot, 4, 'Z'); g = dict(gr='wand', weit=M)
    for s0, s1 in ([(-L/2, L/2)] if not luecke else [(-L/2, -luecke), (luecke, L/2)]):
        l = s1-s0; m_ = (s0+s1)/2; kiste(l, .018, .86, eiche, (m_, -.009, .43), b=0, **g); kiste(l, .045, .16, eiche, (m_, -.022, .08), b=.01, **g); kiste(l, .06, .05, eiche, (m_, -.03, .90), b=.012, **g); n = max(1, round(l/.55))
        for i in range(n+1): kiste(.68, .03, .07, eiche, (s0+l*i/n, -.026, .52), (0, PI/2, 0), b=.008, **g)
        for i in range(n): kiste(l/n-.17, .02, .5, eiche, (s0+l*(i+.5)/n, -.02, .51), b=.016, **g)
    kiste(L, .05, .09, weissh, (0, -.025, H-.045), b=.015, **g)
# Fenster mit Vorhaengen
g = dict(gr='wand'); zm = (f0+f1)/2; flaeche(fb+2.6, 2.6, AUS, (0, H_+.35, zm), (PI/2, 0, 0), nx=2, ny=2, gr='wand', teil='aus')
for q in (-1, 1): kiste(f1-f0+.14, .2, .08, weissh, (q*(fb/2), H_+.02, zm), (0, PI/2, 0), **g)
for z, t in ((f1+.02, .2), (f0-.02, .2)): kiste(fb+.16, t, .08, weissh, (0, H_+.02, z), **g)
kiste(fb+.3, .3, .04, weissh, (0, H_-.12, f0-.05), **g); kiste(f1-f0, .04, .045, weissh, (0, H_+.05, zm), (0, PI/2, 0), **g); kiste(fb, .04, .035, weissh, (0, H_+.05, zm+.18), **g); [kiste(f1-f0, .035, .03, weissh, (q*fb/4, H_+.05, zm), (0, PI/2, 0), **g) for q in (-1, 1)]
stab((-fb/2-.45, H_-.13, f1+.16), (fb/2+.45, H_-.13, f1+.16), .016, MESSING(), **g); [kugel(.032, MESSING(), (q*(fb/2+.46), H_-.13, f1+.16), sub=2, **g) for q in (-1, 1)]
st = stoff('#e08a3c', '#c9702a', web=150)
for q in (-1, 1):
    bm = bmesh.new(); nx, ny = 40, 14; w = .62; Vv = []
    for j in range(ny+1):
        t = j/ny; e = 1-.52*math.exp(-((t-.42)/.17)**2); Vv.append([bm.verts.new((q*(fb/2+.42-w*e*i/nx), H_-.13-.035*math.sin(i*1.25+.4*math.sin(t*4))*(1-.3*(1-e)), .5+(f1-.36)*t)) for i in range(nx+1)])
    for j in range(ny):
        for i in range(nx): bm.faces.new((Vv[j][i], Vv[j][i+1], Vv[j+1][i+1], Vv[j+1][i]))
    setze(bm, st, **g); q > 0 and teile[('wand', 'fest')][-1].data.flip_normals(); schlauch([(q*(fb/2+.40), H_-.05, 1.22), (q*(fb/2+.28), H_-.21, 1.17), (q*(fb/2+.12), H_-.10, 1.21)], .012, MESSING(), 8, **g)
tuer(0, V_, PI, 1.1, 2.1, lack('#a34a1c', .35), rund=True, rahmen=eiche)
# Teppich, Pad, Notenstaender
teppich(-.35, -.25, 1.15, [(0, '#e07a3a'), (.70, '#f4e2bf'), (.73, '#d0632a'), (.87, '#f4e2bf'), (.90, '#b04a1e')], 'orange')
notenbild(f'{OUT}/noten.png'); uebungspad(-.35, -.35, .74); notenstaender(-.30, .32, 1.06, -.05, f'{OUT}/noten.png')
# Buecherregal
bx, by = -1.92, 2.98; g = dict(gr='moeb')
for q in (-1, 1): kiste(2.05, .34, .04, eiche, (bx+q*.48, by, 1.025), (0, PI/2, 0), **g)
kiste(1.0, .02, 2.0, eiche, (bx, by+.16, 1.02), b=0, **g); [kiste(.95, .32, .035, eiche, (bx, by, z), b=.006, **g) for z in (.10, .53, .96, 1.39, 1.82)]; kiste(1.08, .4, .05, eiche, (bx, by, 2.06), b=.015, **g)
FB = ['#1f8a7a', '#d0632a', '#7a5fa8', '#d9a441', '#b3352a', '#2f5f96', '#5e8c4a', '#ead9b8', '#6b3a2a']
for z in (.118, .548, .978, 1.408):
    x = bx-.44
    while x < bx+.40:
        if R.random() < .1: x += .10; continue
        b, h = R.uniform(.024, .055), R.uniform(.24, .36); k_ = R.uniform(-.02, .02) if R.random() > .15 else .14; kiste(b, .22+R.random()*.05, h, lack(R.choice(FB), .6, .035, .3), (x+b/2, by-.03, z+h/2), (0, k_, 0), b=.006, **g); R.random() > .4 and kiste(b*.7, .002, .03, MESSING(), (x+b/2, by-.172, z+h*.75), b=0, **g) if False else None; x += b+.003+(.045 if k_ == .14 else 0)
kugel(.10, lack('#2f6f9e', .3), (bx+.2, by, 2.24), **g); rohr(.06, .05, MESSING(), (bx+.2, by, 2.11), **g); dreh([(0, 0), (.07, 0), (.10, .12), (.05, .22), (.06, .25)], lack('#c9462a', .2), (bx-.25, by, 2.085), seg=28, **g)
# Leselampe, Sessel, Hocker, Kommode
lx, ly = .98, 2.62; rohr(.16, .03, GUSS(), (lx, ly, .015), **g); rohr(.013, 1.45, MESSING(), (lx, ly, .74), seg=14, **g); dreh([(.21, 1.40), (.12, 1.70)], gluehen('#ffc77c', 1.9), (lx, ly, 0), seg=36, **g); dreh([(.12, 1.70), (.21, 1.40)], stoff('#f2c27e'), (lx, ly, 0), seg=36, sc=1.004, **g) if False else None
lampe('POINT', (lx, ly, 1.33), '#ffc587', 26, .08); lampe('POINT', (lx, ly, 1.80), '#ffc587', 12, .08)
sessel(1.78, 2.25, -.72, stoff('#b5421f', '#96321a', web=200), kissen_=stoff('#e2b04a', '#cf9834'), sc=1.08)
cx, cy = 2.36, .35; W = Matrix.Translation((cx, cy, 0)) @ Matrix.Rotation(-PI/2, 4, 'Z'); gk = dict(gr='moeb', weit=W); kiste(1.15, .5, .72, eiche, (0, 0, .44), b=.015, **gk); kiste(1.24, .58, .045, eiche, (0, 0, .82), b=.015, **gk)
for q in (-1, 1): [rohr(.03, .1, eiche, (q*.5, p*.18, .05), r2=.04, **gk) for p in (-1, 1)]
for i in range(3): kiste(1.05, .03, .205, eiche, (0, -.255, .20+i*.232), b=.012, **gk); [rohr(.022, .03, MESSING(), (q*.28, -.285, .20+i*.232), (PI/2, 0, 0), **gk) for q in (-1, 1)]
p = W @ Vector((.22, -.02, 0)); pm = None
Mv = Matrix.Translation((cx, cy-.25, .842)) @ Matrix.Rotation(-PI/2-.1, 4, 'Z')
vor = {k: len(v) for k, v in teile.items()}; pm = metronom(0, 0, .40, 0, 'moeb', '#7a4220')
for k_, v in teile.items():
    for o in v[vor.get(k_, 0):]: o.data.transform(Mv)
pm = (Mv @ pm[0], Mv.to_3x3() @ pm[1])
for i, c in enumerate(('#1f8a7a', '#d0632a', '#ead9b8')): kiste(.24-.02*i, .18, .035, lack(c, .6, .035, .3), (cx-.02, cy+.32, .86+.036*i), (0, 0, .2+i*.25), b=.006, **g)
dreh([(0, 0), (.036, 0), (.04, .09), (.036, .09), (.03, .012)], lack('#efe2c8', .25), (cx-.05, cy+.05, .842), seg=28, **g); schlauch([(cx-.05, cy+.012, .915), (cx-.05, cy-.02, .905), (cx-.05, cy-.02, .87), (cx-.05, cy+.012, .862)], .006, lack('#efe2c8', .25), 8, **g)
# Tafel "Rudiment der Woche" an der rechten Wand
def tafel():
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new('RGB', (1000, 1240), '#f7efdd'); d = ImageDraw.Draw(im); d.rectangle((0, 0, 1000, 210), '#d9692e'); d.text((500, 105), 'Rudiment der Woche', '#fff6e4', ImageFont.truetype(FETT, 88), anchor='mm'); d.text((500, 330), 'Paradiddle', '#3a2a22', ImageFont.truetype(FETT, 110), anchor='mm')
    for i in range(5): d.line((90, 560+i*34, 910, 560+i*34), '#4a413a', 5)
    for t in range(2):
        X_ = [150+t*390+i*92 for i in range(4)]; d.rectangle((X_[0]+22, 455, X_[-1]+29, 480), '#1f1a17')
        for i, q in enumerate(X_): d.ellipse((q-27, 607, q+27, 649), '#1f1a17'); d.line((q+25, 625, q+25, 460), '#1f1a17', 7); s = ('RLRR', 'LRLL')[t][i]; d.text((q, 810), s, '#d9692e' if s == 'R' else '#1f8a7a', ImageFont.truetype(FETT, 92), anchor='mm')
    d.text((500, 1010), 'langsam · locker · laut & leise', '#6b5a4c', ImageFont.truetype(FETT, 54), anchor='mm'); im.save(f'{OUT}/tafel.png')
tafel(); flaeche(.92, 1.14, bild(f'{OUT}/tafel.png'), (X-.045, 1.35, 1.72), (PI/2, 0, -PI/2), gr='moeb'); [kiste(1.0, .05, .05, eiche, (X-.035, 1.35, 1.72+q*.585), (0, 0, PI/2), b=.01, **g) for q in (-1, 1)]; [kiste(1.22, .05, .05, eiche, (X-.035, 1.35+q*.475, 1.72), (0, PI/2, PI/2) if False else (PI/2, PI/2, 0), b=.01, **g) for q in (-1, 1)]
# Bild links, Pflanzen
kiste(.62, .04, .78, eiche, (-X+.03, .55, 1.72), (0, 0, PI/2), b=.012, **g); kiste(.52, .02, .68, lack('#1a5a54', .6), (-X+.052, .55, 1.72), (0, 0, PI/2), b=0, **g); stock((-X+.075, .33, 1.48), (-X+.075, .77, 1.96), 'moeb'); stock((-X+.08, .77, 1.48), (-X+.08, .33, 1.96), 'moeb')
blattpflanze(-2.15, 1.85, 1.55, 20, seed=2, l=.5, topfr=.2); blattpflanze(2.25, -1.15, .95, 14, l=.36, seed=9); blattpflanze(-2.25, -2.9, 1.2, 16, seed=12)
kiste(1.2, .42, .06, eiche, (-2.4, -1.2, .46), (0, 0, PI/2), b=.015, **g); [kiste(.06, .36, .43, eiche, (-2.4, -1.2+q*.5, .215), (0, 0, PI/2) if False else (0, 0, 0), b=.01, **g) for q in (-1, 1)]; kissen(1.05, .38, .1, stoff('#1f8073', '#19685d'), (-2.4, -1.2, .53), (0, 0, PI/2), prall=.3, gr='moeb')
schildchen('PAD-STUBE', 0, V_+.13, 2.42, .95, .2, holz('#ead9b8', '#c8ae82', .7, .1), lack('#a34a1c', .6), PI, s=.55)
# Haengelampe, Lichterkette
stab((0, .6, H), (0, .6, 2.42), .006, SCHWARZ(), 6, **g); dreh([(.03, 2.42), (.06, 2.40), (.20, 2.24), (.205, 2.22)], lack('#c9732a', .3), (0, .6, 0), seg=36, **g); dreh([(.203, 2.222), (.055, 2.395), (0, 2.40)], lack('#fff0d0', .6), (0, .6, 0), seg=36, **g); kugel(.05, gluehen('#ffe0ac', 9), (0, .6, 2.25), **g); lampe('POINT', (0, .6, 2.16), '#ffd6a0', 30, .07)
lichterkette((-X+.05, H_-.12, 2.62), (X-.05, H_-.12, 2.62), 17, .16, lichter=5, W=1.5); lichterkette((-X+.05, H_-.2, 2.6), (-X+.06, V_+.2, 2.6), 17, .18, lichter=5, W=1.5); lichterkette((X-.05, H_-.2, 2.6), (X-.06, V_+.2, 2.6), 17, .18, lichter=5, W=1.5)
lampe('SUN', (0, 0, 9), '#ffb070', 9, .015).rotation_euler = Vector((-.22, -.88, -.40)).to_track_quat('-Z', 'Y').to_euler()
lampe('AREA', (0, H_+.12, zm), '#ffd9b0', 60, 1.5, (0, 0, 1.3)); himmel('#ffeadb', .2)
if MODUS == 'probe': [setattr(o, 'visible_shadow', False) for o in teile[('wand', 'aus')]]; probe('s1', (.1, -3.1, 1.55), (0, 1.8, .95), 560, 750, 16, 62)
else:
    G = fuege(); [setattr(o, 'visible_shadow', False) for L in G.values() for o in L if o.name == 'wand.aus']
    panorama('stube_env', (0, -.3, 1.4), 256, 96); [abwickeln(L) for L in G.values()]
    ausgabe(G, 'stube', {'birnen': [[round(a, 3), round(c, 3), round(-b, 3)] for a, b, c, f in BIRNEN], 'glimm': [[lx, 1.5, -ly], [0, 2.2, -.6]], 'pendel': [pm[0].x, pm[0].z, -pm[0].y, pm[1].x, pm[1].z, -pm[1].y], 'raum': [-X, 0, -H_, X, H, -V_], 'karten': list(G)})
    for g, L in G.items(): px, spp = {'boden': (2048, 20), 'wand': (2048, 20), 'moeb': (4096, 14), 'inst': (1024, 64)}[g]; os.path.exists(f'{OUT}/stube_{g}.npz') or speicher(entrausche(backe(L, 'stube_'+g, px, spp, 5)), 'stube_'+g)
