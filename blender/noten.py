"""Notenwerkstatt im Wintergarten: Schreibtisch, Notenkueche, Lego-Ecke und Staffelei unter Glas, draussen Abendrot"""
from raum import *
neu(); X, V_, H_, BR, TR, FI = 3.4, -5.5, 3.3, .72, 2.45, 3.75; YM = (V_+H_)/2
weiss = lack('#f3eee2', .4); eiche = holz('#c78f56', '#7c4e26', .45); dunkel = holz('#8a5a38', '#47291a', .45); g = dict(gr='wand')
fliesen(-X, X, V_, H_, lack('#b9734f', .55, .04, .35), lack('#8a6a50', .95, .01), .48)
# ---- Bruestung, Glas und Sprossen
for a, e in (((X, H_), (-X, H_)), ((-X, H_), (-X, V_)), ((X, V_), (X, H_))): ziegelwand(a, e, 0, BR); wandstueck(a, e, BR, TR, frei('glas', lambda: N('glas').fertig('#000000', .04, f0=(.06,)*3))); teile.setdefault(('wand', 'glas'), []).append(teile[('wand', 'fest')].pop())
for q in (-1, 1): kiste(H_-V_, .20, .05, weiss, (q*(X-.02), YM, BR+.02), (0, 0, PI/2), b=.012, **g); kiste(H_-V_, .12, .12, weiss, (q*X, YM, TR), (0, 0, PI/2), b=.015, **g); kiste(H_-V_, .05, .04, weiss, (q*X, YM, 1.75), (0, 0, PI/2), b=.006, **g)
kiste(2*X, .20, .05, weiss, (0, H_-.02, BR+.02), b=.012, **g); kiste(2*X, .10, .10, weiss, (0, H_, TR), b=.015, **g); kiste(2*X, .05, .04, weiss, (0, H_, 1.75), b=.006, **g)
dach = lambda x: TR+(FI-TR)*(1-abs(x)/X)
for i in range(13):
    y = V_+(H_-V_)*i/12; [kiste(TR-BR, .06, .07 if i % 12 else .13, weiss, (q*X, y, (TR+BR)/2), (0, PI/2, 0), b=.008, **g) for q in (-1, 1)]; l = math.hypot(X, FI-TR)
    for q in (-1, 1): kiste(l, .05 if i % 3 else .08, .07 if i % 3 else .11, weiss, (q*X/2, y, (TR+FI)/2), (0, q*math.atan2(FI-TR, X), 0), b=.008, **g)
for i in range(1, 10): x = -X+2*X*i/10; kiste(dach(x)-BR, .06, .06, weiss, (x, H_, (dach(x)+BR)/2), (0, PI/2, 0), b=.008, **g)
kiste(H_-V_, .12, .14, weiss, (0, YM, FI), (0, 0, PI/2), b=.015, **g)
for q in (-1, 1): [kiste(H_-V_, .04, .04, weiss, (q*X*t, YM, dach(X*t)), (0, 0, PI/2), b=.006, **g) for t in (.33, .67)]
# ---- Hauswand mit Tuer hinter dem Besucher
form([(-X, 0), (X, 0), (X, TR), (0, FI), (-X, TR)], .02, putz('#ecd5ad', .5), (0, V_-.02, 0), (PI/2, 0, PI), b=0, **g)
tuer(0, V_+.03, PI, 1.0, 2.05, lack('#1f6b5a', .38), rund=True, rahmen=dunkel); kiste(2*X, .03, .14, dunkel, (0, V_+.02, .07), b=.006, **g)
schildchen('NOTENWERKSTATT', 0, V_+.14, 2.36, 1.5, .2, dunkel, gluehen('#ffd9a0', 1.6), PI, s=.5)
ferne([(0, '#ffc27a'), (.10, '#ff9c6b'), (.28, '#e0789a'), (.5, '#8c66b4'), (.8, '#4a4f9c')], [('#5b7a4e', .12, .22), ('#3f6636', .07, .20), ('#2b4a26', .03, .16)], 1.15)
# ---- Schreibtisch
t = platz(-1.45, H_-.52); tisch(1.5, .72, .78, eiche, dunkel, t); blatt = f'{OUT}/blatt.png'; notenbild(blatt, 'Mein Groove')
for x, y, a in ((-.05, -.05, .08), (-.42, .06, -.16)): flaeche(.30, .41, bild(blatt), (x, y, .785+(.002 if a > 0 else 0)), (0, 0, a), **t)
topf(.045, .12, lack('#1f8a7c', .3), t, (.52, .16, .78)); [stab((.52+.02*math.cos(i), .16+.02*math.sin(i), .80), (.52+.05*math.cos(i), .16+.05*math.sin(i), .99), .006, lack(c, .5), 6, **t) for i, c in enumerate(('#e8581a', '#f2c53d', '#2f7fd0', '#c22f3a', '#3f9b4a'))]
kiste(.34, .035, .006, lack('#f2c53d', .4), (.30, -.18, .784), (0, 0, .3), b=.002, **t); stab((.14, -.24, .79), (.26, -.10, .79), .006, lack('#c22f3a', .4), 8, **t)
rohr(.08, .02, SCHWARZ(), (-.62, .22, .79), **t); schlauch([(-.62, .22, .80), (-.66, .24, 1.02), (-.50, .18, 1.20), (-.36, .10, 1.17)], .009, SCHWARZ(), 8, **t); dreh([(.02, .06), (.05, .05), (.09, -.03)], lack('#e8581a', .35), (-.34, .08, 1.14), (.2, -.35, 0), seg=28, **t); p = t['weit'] @ Vector((-.32, .07, 1.09)); kugel(.03, gluehen(GLUT, 9), p, sub=2, gr='moeb'); lampe('POINT', p-Vector((0, 0, .05)), '#ffd9a4', 9, .04); BIRNEN.append((*p, GLUT))
hocker(platz(-1.35, H_-1.28), lack('#e8812f', .4), .50)
# ---- Notenkueche: Kuchen, Pizza, Steinofen
k = platz(1.15, H_-.50); kiste(2.0, .66, .84, lack('#f6f1e6', .4), (0, 0, .44), b=.012, **k); kiste(2.08, .74, .05, eiche, (0, 0, .885), b=.012, **k); kiste(2.0, .60, .08, dunkel, (0, .02, .04), b=.004, **k)
for i in range(4): x = -.75+i*.5; kiste(.46, .02, .66, lack('#fffaf0', .35), (x, -.335, .47), b=.012, **k); kiste(.14, .018, .018, MESSING(), (x, -.36, .74), b=.005, **k)
def scheiben(n, r, h, m, pos, luecke=.02, fehlt=()):
    """rund und in n gleiche Stuecke geschnitten"""
    for i in range(n):
        a0, w = i*2*PI/n, 2*PI/n; z = Vector((math.cos(a0+w/2), math.sin(a0+w/2), 0))*luecke*(9 if i in fehlt else 1); form([(0, 0)]+[(r*math.cos(a0+w*j/8), r*math.sin(a0+w*j/8)) for j in range(9)], h, m, Vector(pos)+z, b=.004, **k)
rohr(.21, .02, weiss, (-.55, -.05, .92), seg=40, **k); rohr(.06, .10, weiss, (-.55, -.05, .97), r2=.04, **k); rohr(.22, .015, weiss, (-.55, -.05, 1.02), seg=40, **k); scheiben(4, .17, .09, lack('#7a4322', .7), (-.55, -.05, 1.03)); scheiben(4, .172, .03, lack('#f7d5dc', .35), (-.55, -.05, 1.12)); [kugel(.016, lack('#c4202c', .2), (-.55+.11*math.cos(a), -.05+.11*math.sin(a), 1.16), sub=2, **k) for a in [i*PI/4+.39 for i in range(8)]]
rohr(.24, .02, dunkel, (.02, -.08, .92), seg=40, **k); scheiben(8, .19, .016, lack('#d99a4a', .7), (.02, -.08, .932), .006, (6,)); scheiben(8, .165, .006, lack('#d8432a', .5), (.02, -.08, .948), .010, (6,)); [rohr(.024, .006, lack('#f8e3a0' if i % 2 else '#a82a1e', .5), (.02+r*math.cos(a), -.08+r*math.sin(a), .957), seg=14, **k) for i, (r, a) in enumerate([(.11, j*PI/4+.39) for j in range(8)])]
dreh([(.36, 0), (.35, .12), (.29, .26), (.17, .36), (0, .40)], lack('#b5583a', .85, .03, .4), (.66, .06, .91), seg=36, **k); form([(-.13, 0), (.13, 0), (.13, .10), (.09, .17), (0, .20), (-.09, .17), (-.13, .10)], .02, gluehen('#ff8a32', 2.6), (.66, -.285, .93), (PI/2, 0, 0), b=0, **k); [kiste(.075, .05, .05, lack('#8f4e38', .85), (.66+.165*math.cos(a), -.27, .95+.215*math.sin(a)), (0, PI/2-a, 0), b=.008, **k) for a in [i*PI/8 for i in range(9)]]; rohr(.05, .28, lack('#b5583a', .85), (.66, .08, 1.42), **k); lampe('POINT', k['weit'] @ Vector((.66, -.40, 1.03)), '#ff9040', 5, .06)
[kiste(.05, .05, .74, dunkel, (x, .30, 1.27), b=.006, **k) for x in (-.96, .26)]; kiste(1.34, .22, .03, eiche, (-.35, .27, 1.62), b=.006, **k)
for i, c in enumerate(('#f2c53d', '#e8581a', '#4aa85a', '#3a8fd0', '#b478d8')): rohr(.075, .17, lack(c, .25), (-.88+i*.265, .27, 1.72), **k); rohr(.08, .03, eiche, (-.88+i*.265, .27, 1.82), **k)
# ---- Lego-Ecke
with versetzt((-2.15, -.35), (-1.95, .20)):
    teppich(-2.15, -.35, 1.0, [(0, '#2f74c4'), (.80, '#f3efe4'), (.83, '#2f74c4'), (.93, '#2560a6')], 'blau'); BUNT = ['#d8302a', '#f2c230', '#2f9a48', '#2a6fc8', '#e8812f']
    def stein(x, y, n, m, farbe, z=.02, rot=0, s=.085):
        w = platz(x, y, z, rot); f = lack(farbe, .22, .05, .05); kiste(n*s-.003, m*s-.003, s*.9, f, (0, 0, s*.45), b=.005, **w); [rohr(s*.30, s*.2, f, ((i-(n-1)/2)*s, (j-(m-1)/2)*s, s*.98), seg=14, **w) for i in range(n) for j in range(m)]
    for i, n in enumerate((4, 2, 2, 4, 4)): stein(-2.62+sum((4, 2, 2, 4, 4)[:i])*.088+n*.044, -.42, n, 2, BUNT[i])
    for i in range(4): stein(-1.55, -.02, 4-i % 2, 2, BUNT[i], .02+i*.0765, .1*i)
    for x, y, c, a in ((-2.7, -.05, 0, .5), (-2.3, .22, 2, 1.1), (-1.72, -.75, 3, -.4), (-2.45, -.85, 1, .2), (-2.0, -.95, 4, 2.0), (-1.95, .10, 1, .8)): stein(x, y, 4 if c % 2 else 2, 2, BUNT[c], rot=a)
    e = platz(-2.72, .42); topf(.21, .34, lack('#f2c230', .3), e); schlauch([(.21*math.cos(a), -.10*abs(math.sin(a)), .34+.17*math.sin(a)) for a in [i*PI/8 for i in range(9)]], .009, weiss, 6, **e); [stein(-2.72+.09*math.cos(i*1.3), .42+.09*math.sin(i*1.3), 2, 2, BUNT[i % 5], .22+.03*(i % 3), i) for i in range(6)]
# ---- Staffelei
def farben(d, schrift):
    for x, y, r, c in ((210, 250, 120, '#bcdcf4'), (520, 210, 105, '#f6c3d6'), (400, 470, 135, '#c6e8c0'), (190, 660, 115, '#dccbf2'), (560, 700, 120, '#fbd6b0'), (610, 440, 70, '#fdf0a8')):
        for i in range(60): a, q = i*2.4, r*.55*math.sqrt(i/60); s = r*.55; d.ellipse((x+q*math.cos(a)-s, y+q*math.sin(a)-s, x+q*math.cos(a)+s, y+q*math.sin(a)+s), c)
with versetzt((2.35, -.25), (2.05, .35)):
    s = platz(2.35, -.25, 0, -.95, kipp=(-.13, 0)); [stab((q*.42, -.02, 0), (q*.08, .02, 1.95), .02, eiche, 8, **s) for q in (-1, 1)]; stab((0, .62, .10), (0, .04, 1.85), .02, eiche, 8, **s); kiste(1.0, .09, .035, eiche, (0, -.05, .72), b=.006, **s); kiste(.56, .03, .05, eiche, (0, 0, 1.30), b=.006, **s)
    kiste(.86, .03, 1.02, lack('#fbf8f0', .8), (0, -.045, 1.26), b=.006, **s); flaeche(.84, 1.0, male('leinwand', 800, 950, '#fbf8f0', farben), (0, -.062, 1.26), (PI/2, 0, 0), **s); kiste(.10, .05, .05, eiche, (0, -.04, 1.80), b=.008, **s)
    w = platz(1.72, -.98); hocker(w, dunkel, .48, .16); form([(.20*math.cos(a)*(1+.12*math.sin(2*a)), .145*math.sin(a)) for a in [i*PI/14 for i in range(28)]], .012, eiche, (0, 0, .51), b=.003, **w); [kugel(.028, lack(c, .3), (.13*math.cos(a), .085*math.sin(a), .525), (1, 1, .35), 2, **w) for c, a in (('#7fbde8', .3), ('#f090b0', 1.3), ('#80cc78', 2.3), ('#b090e0', 3.3), ('#f8b060', 4.3))]; stab((-.1, -.16, .53), (.14, .12, .55), .006, dunkel, 8, **w)
# ---- Pflanzen, Korbsessel, Lichterketten
blattpflanze(-2.85, 2.75, 1.75, 18, l=.55, topfr=.2, seed=3); blattpflanze(2.85, 2.60, 1.6, 18, l=.5, topfr=.2, seed=8); blattpflanze(-.28, 2.92, 1.25, 14, l=.40, topfr=.16, seed=5); blattpflanze(2.90, -2.3, 1.5, 16, l=.48, topfr=.19, seed=12); sessel(-2.6, -2.35, L_+.75, stoff('#d9a45e', '#b9834a', web=90), kissen_=stoff('#1f8a7c'), sc=.95); teppich(.25, .35, .95, [(0, '#efe0c2'), (.72, '#c94f2a'), (.76, '#efe0c2'), (.92, '#1f6b5a')], 'mitte')
for y in (-3.7, -1.6, .4, 2.3): lichterkette((-X+.05, y, TR+.02), (X-.05, y, TR+.02), 15, .06, lichter=5, W=1.6)
lampe('SUN', (-7, 9, 5.2), '#ffb476', 3.4, .02, (0, 0, .4)); lampe('AREA', (0, 0, FI+1.2), '#ffdcc4', 250, 5, (0, 0, 0)); himmel('#e6c4b0', .20); lampe('POINT', (0, -2.2, 2.2), '#ffd9a4', 22, .15); lampe('POINT', (0, -4.3, 2.2), '#ffd9a4', 18, .15)
fertig('noten', {'boden': (2048, 24), 'wand': (4096, 14), 'moeb': (4096, 16), 'himmel': (2048, 4)}, {1: ((0, -4.95, 1.5), (0, 1, .85), 860, 600, 56), 6: ((0, -4.95, 1.5), (0, 1, .85), 390, 664, 84), 2: ((-.6, .2, 1.45), (-1.4, 2.9, .85), 500, 500, 60), 3: ((1.1, .9, 1.45), (1.15, 2.8, .95), 500, 500, 60), 4: ((-.6, -1.6, 1.5), (-2.3, -.2, .2), 500, 500, 62), 5: ((.6, -.9, 1.45), (2.4, -.2, 1.0), 500, 500, 62)}, (0, -.2, 1.4), (-X, V_, X, H_, 3.3))
