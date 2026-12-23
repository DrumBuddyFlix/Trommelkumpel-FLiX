"""Trommelraum: dunkler Studioraum mit Buehnenlicht, Schaumstoff, Verstaerker, FLiX World Tour"""
from moebel import *
MODUS = sys.argv[1] if len(sys.argv) > 1 else 'probe'
neu(); X, V_, H_, H = 2.9, -3.8, 3.2, 3.0
wandm = putz('#4b4266', .35); boden = holz('#5b4a45', '#2f2624', .26, .35, .8, .05); nuss = holz('#8a5a38', '#47291a', .45, .25); fuge = lack('#100c10', .95, .01)
schaum = frei('schaum', lambda: (lambda k: k.fertig(k.mix(k.ramp(k.noise(k.loc(), 220, 2, .8), [(.35, .5), (.6, 0.)]), '#33414a', '#1a2126'), 1, k.noise(k.loc(), 260, 2), .5, .004, (.01,)*3))(N('schaum')))
flaeche(2*X, H_-V_, fuge, (0, (H_+V_)/2, -.012), gr='boden')
for i in range(29):
    y = V_-R.random()*1.4; x = -X+.1+i*.2
    while y < H_:
        L = 1.5+R.random()*1.5; a, b = max(y, V_), min(y+L, H_); b-a > .06 and ohne_unten(kiste(b-a-.005, .194, .03, boden, (x, (a+b)/2, -.015+R.uniform(-.001, .001)), (0, 0, PI/2), b=.004, gr='boden')); y += L
for w_, p, r in ((H_-V_, (-X, (H_+V_)/2, H/2), PI/2), (H_-V_, (X, (H_+V_)/2, H/2), -PI/2), (2*X, (0, V_, H/2), PI), (2*X, (0, H_, H/2), 0)): flaeche(w_, H, wandm, p, (PI/2, 0, r), gr='wand'); M = Matrix.Translation((p[0], p[1], 0)) @ Matrix.Rotation(r, 4, 'Z'); kiste(w_, .03, .14, nuss, (0, -.015, .07), b=.008, gr='wand', weit=M)
flaeche(2*X, H_-V_, putz('#3a3444', .4), (0, (H_+V_)/2, H), (PI, 0, 0), gr='wand')
def schaumfeld(x, z, n, m, y=H_, rot=0, s=.31):
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')
    for i in range(n):
        for j in range(m):
            bm = bmesh.new(); k = 4
            for a in range(k):
                q0 = -s/2+s*a/k; q1 = q0+s/k; qm = (q0+q1)/2; L = s/2; o = (lambda u, v, d: (u, -d, v)) if (i+j) % 2 else (lambda u, v, d: (v, -d, u))
                v = [bm.verts.new(o(*c)) for c in ((q0, -L, .02), (qm, -L, .075), (q1, -L, .02), (q0, L, .02), (qm, L, .075), (q1, L, .02), (q0, -L, 0), (q1, -L, 0), (q0, L, 0), (q1, L, 0))]
                for f in ((0, 1, 4, 3), (1, 2, 5, 4), (6, 7, 2, 1, 0), (3, 4, 5, 9, 8)): bm.faces.new([v[c] for c in f])
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.normal_update()
            for f in bm.faces:
                if f.normal.y > 0: f.normal_flip()
            setze(bm, schaum, ((i-(n-1)/2)*(s+.01), 0, (j-(m-1)/2)*(s+.01)), glatt=False, gr='moeb', weit=M)
schaumfeld(-1.95, 1.62, 4, 5); schaumfeld(1.95, 1.62, 4, 5); schaumfeld(X, 1.7, 4, 3, -1.1, -PI/2) if False else None
for q, r in ((-1, PI/2), (1, -PI/2)): M = None; schaumfeld(q*X, 1.62, 5, 4, .3 if q < 0 else -1.9, r)
# FLiX World Tour
g = dict(gr='moeb'); kiste(1.52, .06, 1.24, nuss, (0, H_-.03, 1.72), b=.015, **g); kiste(1.4, .03, 1.12, lack('#1c8378', .5), (0, H_-.055, 1.72), b=.004, **g); logo(.44, gluehen('#fff0cf', 2.6), (-.08, H_-.078, 1.86), tief=.012, gr='moeb'); text('WORLD TOUR', .15, lack('#f3c04a', .5), (0, H_-.075, 1.36), font=FETT, tief=.008, **g)
lampe('AREA', (0, H_-.3, 2.5), '#ffe6c0', 9, .8, (0, H_, 1.6))
schild_ = lack('#c01818', .3); kiste(.36, .06, .15, schild_, (0, H_-.05, 2.56), b=.02, **g); text('● REC'.replace('● ', ''), .10, gluehen('#ffe2dc', 5), (.03, H_-.082, 2.56), font=FETT, **g); kugel(.018, gluehen('#ff4030', 8), (-.12, H_-.085, 2.56), sub=2, **g)
# Holz-Diffusor links hinten, Plakate rechts
for i in range(18): kiste(1.5, .05+.13*R.random(), .062, nuss, (-X+.03, 1.62+i*.066, 1.62), (PI/2, PI/2, 0) if False else (0, PI/2, 0), b=.006, **g) if False else kiste(.05+.13*R.random(), .062, 1.5, holz('#a5714a', '#5f3a22', .5, .5), (-X+.08, 1.75+i*.068, 1.62), b=.006, **g)
for y, c, t in ((.35, '#d9a21f', 'GROOVE'), (1.15, '#c93a8a', 'ROCK')): kiste(.68, .03, .95, SCHWARZ(), (X-.02, y, 1.65), (0, 0, PI/2), b=.008, **g); schildchen(t, X-.04, y, 1.65, .62, .88, lack(c, .55), lack('#1c1420', .6), -PI/2, tief=.02, s=.19); rohr(.15, .006, lack('#1c1420', .6), (X-.052, y, 1.46), (0, PI/2, 0), **g); rohr(.05, .008, lack('#f0dfb8', .6), (X-.054, y, 1.46), (0, PI/2, 0), **g)
# Verstaerker
ax, ay = 2.25, 2.35; W = Matrix.Translation((ax, ay, 0)) @ Matrix.Rotation(-.55, 4, 'Z'); ga = dict(gr='moeb', weit=W); tolex = leder('#19181b', '#262429'); gril = stoff('#3b352c', '#2a2620', web=330)
kiste(.86, .44, .95, tolex, (0, 0, .50), b=.03, seg=3, **ga); kiste(.76, .03, .84, gril, (0, -.215, .50), b=.008, **ga); [dreh([(.0, .0), (.06, .0), (.07, -.02), (.155, .012), (.165, .012)], lack('#121214', .7), (px_, -.232, pz), (PI/2, 0, 0), seg=32, **ga) for px_ in (-.18, .18) for pz in (.31, .69)] if False else None
kiste(.82, .36, .30, tolex, (0, .02, 1.14), b=.03, seg=3, **ga); kiste(.74, .02, .18, MESSING(), (0, -.165, 1.13), b=.004, **ga); [rohr(.018, .025, SCHWARZ(), (-.29+i*.095, -.185, 1.13), (PI/2, 0, 0), seg=14, **ga) for i in range(6)]; kugel(.013, gluehen('#ff3a20', 9), (.31, -.18, 1.13), sub=2, **ga); [kugel(.03, CHROM(), (q*.40, p*.19-.0, z), sub=1, **ga) for q in (-1, 1) for p in (-1, 1) for z in (.05, .95)]
schlauch([(-.12, .02, 1.29), (-.10, .02, 1.33), (.10, .02, 1.33), (.12, .02, 1.29)], .012, tolex, 8, **ga)
# Gitarre an der Wand
def gitarre(x, y, z, rot, c, sc=1):
    M = Matrix.LocRotScale(Vector((x, y, z)), Euler((PI/2, 0, rot)), Vector((sc,)*3)); g = dict(gr='moeb', weit=M); P = [(0, -.24), (.13, -.23), (.20, -.13), (.17, -.02), (.135, .06), (.15, .13), (.20, .21), (.155, .235), (.10, .17), (.045, .15), (-.045, .15), (-.09, .20), (-.15, .26), (-.195, .22), (-.15, .12), (-.135, .05), (-.17, -.03), (-.20, -.13), (-.13, -.23)]
    Q = []
    for i in range(len(P)):
        a, b_, c_, d = [Vector((*P[(i+j) % len(P)], 0)) for j in (-1, 0, 1, 2)]
        for t in (0, .33, .66): Q.append((.5*((2*b_)+(c_-a)*t+(2*a-5*b_+4*c_-d)*t*t+(3*b_-a-3*c_+d)*t**3))[:2])
    form(Q, .045, lack(c, .12, .06, .2), b=.012, **g); kiste(.055, .74, .025, holz('#c79a62', '#8a6236', .35), (0, .42, .05), b=.006, **g); kiste(.05, .60, .008, holz('#4a2a18', '#24130a', .4), (0, .44, .066), b=.002, **g); [kiste(.05, .003, .003, CHROM(), (0, .20+.5*(1-.94**i)/.6, .071), b=0, **g) for i in range(14)]
    form([(-.03, .77), (.03, .77), (.055, .93), (.02, .97), (-.05, .95)], .022, lack(c, .12, .06, .2), (0, 0, .035), b=.004, **g); [kiste(.09, .028, .02, SCHWARZ(), (0, q, .05), b=.006, **g) for q in (-.02, .07)]; kiste(.10, .03, .02, CHROM(), (0, -.10, .052), b=.004, **g); [stab((-.02+i*.008, -.10, .066), (-.02+i*.008, .78, .074), .0011, CHROM(), 4, **g) for i in range(6)]; [kugel(.013, CHROM(), (.11, -.10-q*.05, .05), sub=1, **g) for q in range(2)]
gitarre(-1.02, H_-.10, 1.35, 0, '#b81f1a', 1.0); gitarre(1.02, H_-.10, 1.35, 0, '#1f6f8a', 1.0)
# Kabelrollen, Koffer, Plattenkiste, Sofa
for i in range(4): dreh([(.15+.012*math.cos(a), .012+i*.02+.012*math.sin(a)) for a in [j*PI/3 for j in range(7)]], SCHWARZ(), (1.35, 2.75, 0), seg=32, gr='moeb')
kiste(1.0, .55, .5, lack('#24232a', .5), (-2.3, 2.75, .25), (0, 0, .0), b=.02, **g); [kiste(1.02, .57, .025, CHROM(), (-2.3, 2.75, z), b=.008, **g) for z in (.03, .33, .48)]; text('FLiX', .16, lack('#e8dcc4', .6), (-2.3, 2.47, .19), font=FETT, **g); trommel((-2.35, 2.75, .62), .17, .22, (0, 0, .3), 'moeb', 8, lack('#1f6f64', .2)); trommel((-2.33, 2.76, .83), .15, .17, (0, 0, .1), 'moeb', 8, lack('#b3201c', .2))
sm = leder('#6a2f1c', '#8a4526'); W = Matrix.Translation((-2.35, -1.75, 0)) @ Matrix.Rotation(PI/2, 4, 'Z'); gs = dict(gr='moeb', weit=W); kissen(1.85, .82, .24, sm, (0, 0, .22), prall=.1, **gs); [kissen(.78, .64, .18, sm, (q*.4, -.06, .40), prall=.45, **gs) for q in (-1, 1)]; [kissen(.80, .22, .5, sm, (q*.4, .30, .62), (-.16, 0, 0), prall=.35, **gs) for q in (-1, 1)]; [kissen(.18, .80, .36, sm, (q*.88, 0, .36), prall=.25, **gs) for q in (-1, 1)]; kissen(.4, .38, .15, stoff('#1f8a7a', '#19685d'), (-.5, .1, .58), (1.2, 0, .3), prall=.8, **gs); kissen(.4, .38, .15, stoff('#d9a441', '#c98f2c'), (.55, .1, .58), (1.2, 0, -.2), prall=.8, **gs)
teppich(.10, .62, 1.5, [(0, '#1f8073'), (.74, '#f0dcb4'), (.765, '#196a60'), (.88, '#f0dcb4'), (.905, '#0f4f48')], 'petrol')
notenbild(f'{OUT}/noten2.png', 'Groove'); schlagzeug(.20, .70, PI, matt=True); notenstaender(1.55, .10, 1.05, -.40, f'{OUT}/noten2.png')
tuer(0, V_, PI, 1.1, 2.1, lack('#1f6a4c', .38), rund=True, rahmen=nuss); schildchen('TROMMELRAUM', 0, V_+.13, 2.42, 1.15, .2, nuss, gluehen('#ffd596', 2), PI, s=.55)
# Traverse mit Scheinwerfern
for z in (2.78, 2.62): stab((-2.6, .9, z), (2.6, .9, z), .022, STAHL(), 12, **g)
for i in range(20): stab((-2.6+i*.26, .9, 2.62 if i % 2 else 2.78), (-2.34+i*.26, .9, 2.78 if i % 2 else 2.62), .010, STAHL(), 6, **g)
SP = [((-1.9, .9, 2.45), (-1.3, 2.2, .3), '#ff9a4a', 210), ((-.65, .9, 2.45), (-.45, 2.1, .3), '#ffe2b8', 170), ((.65, .9, 2.45), (.65, 2.1, .3), '#ffd9a8', 170), ((1.9, .9, 2.45), (1.5, 2.2, .3), '#57d8c8', 230)]
STR = []
for p, z, c, W_ in SP:
    d = (Vector(z)-Vector(p)).normalized(); q = d.to_track_quat('Z', 'Y').to_euler(); rohr(.085, .24, SCHWARZ(), Vector(p), q, r2=.105, **g); rohr(.088, .012, gluehen(c, 7), Vector(p)+d*.122, q, **g); stab((p[0], p[1], 2.62), Vector(p)-d*.02, .012, SCHWARZ(), 8, **g); lampe('SPOT', Vector(p)+d*.16, c, W_, .06, z, spot_size=.62, spot_blend=.6); STR.append([p[0], p[2], -p[1], z[0], z[2], -z[1], *[round(v, 3) for v in rgb(c)[:3]]])
lampe('SPOT', (0, 2.9, 2.8), '#8a5cff', 260, .1, (0, .4, .4), spot_size=1.3, spot_blend=.8); lampe('AREA', (-.3, -1.5, 2.9), '#ffdcb8', 120, 2.2, (0, .4, .3)); lampe('AREA', (-2.4, 2.9, 2.7), '#ff5fb8', 26, .5, (-2.2, 3.2, 0)); lampe('AREA', (2.4, 2.9, 2.7), '#3fd0c0', 26, .5, (2.2, 3.2, 0))
BU = ['#ffd596', '#ff8fd0', '#7fe6dc']; lichterkette((-X+.05, H_-.1, 2.78), (X-.05, H_-.1, 2.78), 19, .10, lichter=4, W=1.6, farben=BU); lichterkette((-X+.06, H_-.2, 2.78), (-X+.06, V_+.2, 2.78), 19, .16, lichter=4, W=1.6, farben=BU); lichterkette((X-.06, H_-.2, 2.78), (X-.06, V_+.2, 2.78), 19, .16, lichter=4, W=1.6, farben=BU)
himmel('#c9b8e8', .2)
if MODUS == 'probe': probe('r1', (0, -3.2, 1.62), (.05, 1.2, .72), 820, 560, 14, 50); probe('r2', (.20, -.95, 1.32), (.20, .9, .62), 620, 560, 12, 74)
else:
    G = fuege(); panorama('trommel_env', (0, -.5, 1.3), 256, 96); [abwickeln(L) for L in G.values()]
    ausgabe(G, 'trommel', {'birnen': [[round(a, 3), round(c, 3), round(-b, 3), *[round(v, 2) for v in rgb(f)[:3]]] for a, b, c, f in BIRNEN], 'strahlen': STR, 'raum': [-X, 0, -H_, X, H, -V_], 'karten': list(G)})
    for g, L in G.items(): px, spp = {'boden': (2048, 20), 'wand': (2048, 20), 'moeb': (4096, 14), 'inst': (2048, 20)}[g]; os.path.exists(f'{OUT}/trommel_{g}.npz') or speicher(entrausche(backe(L, 'trommel_'+g, px, spp, 5)), 'trommel_'+g)
