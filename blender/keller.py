"""Proberaum im Keller: Hoerplatz links, Mischpult hinten, Werkbank rechts, Instrumente vorn, Wendeltreppe um die Rutschstange"""
from raum import *
neu(); X, V_, H_, H = 3.3, -3.3, 3.3, 2.62
beton = putz('#8f857a', .7); eiche = holz('#b9834e', '#6e4526', .5); nuss = holz('#7a4a2c', '#3c2215', .5); stahl = STAHL(); g = dict(gr='wand')
flaeche(2*X, H_-V_, putz('#6f655c', .35), (0, 0, 0), gr='boden'); flaeche(2*X, H_-V_, putz('#7d746a', .4), (0, 0, H), (PI, 0, 0), gr='wand')
for a, e in (((X, H_), (-X, H_)), ((-X, H_), (-X, V_)), ((X, V_), (X, H_)), ((-X, V_), (X, V_))): wandstueck(a, e, 0, H, beton)
for a, e, r in ((( -X, H_-.01), (X, H_-.01), 0), ((-X+.01, V_), (-X+.01, H_), L_), ((X-.01, V_), (X-.01, H_), R_)): m = (Vector(a)+Vector(e))/2; kiste((Vector(e)-Vector(a)).length, .03, .12, nuss, (*m, .06), (0, 0, r), b=.006, **g)
# ---- Eierkartons
karton = frei('karton', lambda: (lambda k: k.fertig(k.var(k.mix(k.ramp(k.noise(k.loc(), 90, 3, .8), [(.35, .4), (.65, 0.)]), '#b3a691', '#7d7263'), .16, .01), 1, k.noise(k.loc(), 150, 2), .4, .003, (.01,)*3))(N('karton')))
def eierkarton(x, y, z, rot, nx, nz, s=.36, frei_=lambda x, z: False):
    w = platz(x, y, z, rot, 'wand')
    for i in range(nx):
        for j in range(nz):
            px, pz = (i-(nx-1)/2)*(s+.012), (j+.5)*(s+.012)
            if frei_(px, pz+z): continue
            bm = bmesh.new(); n = 5; h = s/n; e = [bm.verts.new((q*s/2, -.012, p*s/2)) for q, p in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; bm.faces.new(e)
            for a in range(n):
                for b in range(n):
                    cx, cz = (a-(n-1)/2)*h, (b-(n-1)/2)*h; u, o = ([bm.verts.new((cx+r*math.cos(t), y_, cz+r*math.sin(t))) for t in [c*PI/3 for c in range(6)]] for r, y_ in ((h*.47, -.012), (h*.24, -.05))); bm.faces.new(o); [bm.faces.new((u[c], u[(c+1) % 6], o[(c+1) % 6], o[c])) for c in range(6)]
            setze(bm, karton, (px, 0, pz), (0, R.uniform(-.012, .012), 0), glatt=False, **w)
eierkarton(0, H_-.01, .95, 0, 17, 4, frei_=lambda x, z: -.95 < x < .30 and z > 1.1 or 1.05 < x < 2.05 and z > 1.1); eierkarton(-X+.01, .3, .95, L_, 14, 4); eierkarton(X-.01, -1.6, .95, R_, 8, 4)
# ---- Plakate
def kellerasseln(d, f):
    d.rectangle((40, 40, 560, 400), '#1d1b20'); d.text((300, 135), 'KELLER', '#ffd93b', f(120), 'mm'); d.text((300, 290), 'ASSELN', '#ff6257', f(120), 'mm'); d.text((300, 490), 'LIVE IM JUZ', '#1d1b20', f(74), 'mm'); d.text((300, 600), 'Sa 20 Uhr · Eintritt frei', '#1d1b20', f(42), 'mm')
    for i in range(5): x = 110+i*95; d.ellipse((x-34, 690, x+34, 742), '#1d1b20'); [d.line((x-26+j*13, 735, x-32+j*15, 762), '#1d1b20', 5) for j in range(5)]
def rocknacht(d, f):
    d.rectangle((30, 30, 570, 770), '#2b1a52'); d.text((300, 180), 'ROCK', '#ffd93b', f(150), 'mm'); d.text((300, 350), 'NACHT', '#62e6dc', f(130), 'mm'); d.polygon([(330, 440), (220, 590), (295, 590), (265, 700), (390, 545), (310, 545)], '#ff4fc3'); d.text((300, 735), '3 Bands · 1 Keller', '#ffffff', f(40), 'mm')
def plakat(name, tu, grund, x, z, b, kipp):
    w = platz(x, H_-.075, z, 0, 'wand'); kiste(b+.02, .012, b*4/3+.02, lack('#efe6d2', .9), (0, .012, 0), (0, kipp, 0), b=.002, **w); flaeche(b, b*4/3, male(name, 600, 800, grund, tu), (0, 0, 0), (PI/2, 0, 0), weit=w['weit'] @ Matrix.Rotation(kipp, 4, 'Y'), gr='wand'); [kiste(.16, .004, .05, lack('#e9dcb4', .6), (q*b*.42, -.006, b*.66), (0, q*.6, 0), b=0, **w) for q in (-1, 1)]
plakat('kellerasseln', kellerasseln, '#ffd93b', -.32, 1.68, .92, -.04); plakat('rocknacht', rocknacht, '#ff4fc3', 1.55, 1.72, .78, .03)
# ---- Rohre, Lueftung, Gluehbirne
def rohrlauf(P, r, m): schlauch(P, r, m, 14, glatt=3, **g); [rohr(r*1.28, .05, stahl, (Vector(a)+Vector(b))/2, (Vector(b)-Vector(a)).to_track_quat('Z', 'Y').to_euler(), seg=18, **g) for a, b in zip(P, P[1:])]
kupfer = metall('#c97b4a', .3); rohrlauf([(1.9, V_, 2.42), (1.9, -1, 2.42), (1.9, 1, 2.42), (1.9, H_, 2.42)], .085, lack('#8f9aa0', .4)); rohrlauf([(2.45, V_, 2.48), (2.45, 0, 2.48), (2.45, H_, 2.48)], .045, kupfer); rohrlauf([(-X, .2, 2.46), (-1, .2, 2.46), (1.6, .2, 2.46)], .035, kupfer)
stab((-.15, .75, 2.02), (-.15, .75, H), .006, SCHWARZ(), 6, **g); rohr(.028, .08, SCHWARZ(), (-.15, .75, 2.0), gr='wand', seg=14); kugel(.055, gluehen('#ffd9a0', 12), (-.15, .75, 1.92), (1, 1, 1.2), 2, gr='wand'); BIRNEN.append((-.15, .75, 1.92, GLUT)); lampe('POINT', (-.15, .75, 1.82), '#ffd09a', 90, .06)
# ---- Wendeltreppe um die Rutschstange
TX, TY = -1.95, 2.35; rohr(.03, H+.5, MESSING(), (TX, TY, (H+.5)/2), gr='moeb', seg=20); rohr(.42, .06, stoff('#b32622'), (TX, TY-.0, .04), gr='moeb', seg=40)
N_ = 13
for i in range(N_):
    a = -1.9+i*2*PI/N_*1.05; z = .20+i*(H-.2)/N_; w = platz(TX, TY, z, a); form([(.05, -.05), (.62, -.15), (.62, .15), (.05, .05)], .035, eiche, b=.004, **w); stab((.60, 0, .03), (.60, 0, .85), .008, GUSS(), 8, **w)
schlauch([(TX+.60*math.cos(a), TY+.60*math.sin(a), z) for a, z in [(-1.9+i*2*PI/N_*1.05, 1.05+i*(H-.2)/N_) for i in range(N_-1)]], .016, GUSS(), 10, gr='moeb')
rohr(.70, .02, lack('#120d0a', 1, .0), (TX, TY, H-.008), gr='wand', seg=48); dreh([(.68, 0), (.76, 0), (.76, -.05), (.68, -.05)], GUSS(), (TX, TY, H), seg=48, gr='wand'); lampe('SPOT', (TX, TY, H-.05), '#ffd9a4', 60, .1, (TX, TY, 0), spot_size=1.3, spot_blend=.7)
# ---- Hoerplatz: Tisch mit Bildschirm, Boxen und Tasten
t = platz(-X+.46, -.35, 0, L_); tisch(1.75, .72, .76, eiche, nuss, t)
def wellen(d, f):
    d.rectangle((0, 0, 900, 70), '#22344f'); [d.line([(x, 230+k*150+60*math.sin(x*.012*(k+1)+k)*math.sin(x*.0035)) for x in range(20, 880, 6)], c, 9) for k, c in enumerate(('#62e6dc', '#ffd166', '#ff7fc4'))]; d.text((40, 35), 'Lauscher auf!', '#e8f0ff', f(42), 'lm')
kiste(.74, .035, .46, SCHWARZ(), (0, .14, 1.14), (-.08, 0, 0), b=.012, **t); flaeche(.70, .42, frei('schirm', lambda: (lambda m: (m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].__setattr__('default_value', .9), m.node_tree.links.new(next(n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE').outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Emission Color']), m)[-1])(male('schirm', 900, 540, '#101a2c', wellen))), (0, .121, 1.14), (PI/2-.08, 0, 0), **t); rohr(.018, .2, SCHWARZ(), (0, .17, .86), **t); kiste(.26, .18, .015, SCHWARZ(), (0, .16, .768), b=.006, **t)
for q in (-1, 1): w = dict(gr='moeb', weit=t['weit'] @ Matrix.Translation((q*.66, .12, .76)) @ Matrix.Rotation(-q*.3, 4, 'Z')); kiste(.24, .24, .38, SCHWARZ(), (0, 0, .19), b=.012, **w); [(rohr(r, .012, lack('#3a3d44', .7), (0, -.122, z), (PI/2, 0, 0), seg=32, **w), rohr(r*.4, .02, CHROM(), (0, -.124, z), (PI/2, 0, 0), seg=20, **w)) for r, z in ((.085, .13), (.045, .29))]
w = dict(gr='moeb', weit=t['weit'] @ Matrix.Translation((-.02, -.18, .76))); kiste(.86, .22, .055, SCHWARZ(), (0, 0, .028), b=.010, **w)
for i in range(15): kiste(.050, .14, .018, lack('#f7f3ea', .25), (-.371+i*.053, -.03, .060), b=.004, **w); i % 7 in (0, 1, 3, 4, 5) and i < 14 and kiste(.028, .085, .022, SCHWARZ(), (-.3445+i*.053, 0, .074), b=.004, **w)
hocker(platz(-X+1.28, -.35), leder('#1d1b1d', '#2c2629'), .50, .18)
# ---- Mischpult hinten
p = platz(.55, H_-.62); tisch(1.95, .78, .70, eiche, nuss, p); M = p['weit'] @ Matrix.Translation((0, -.02, .76)) @ Matrix.Rotation(.16, 4, 'X'); q = dict(gr='moeb', weit=M); kiste(1.76, .64, .09, lack('#34383f', .35), (0, 0, .03), b=.012, **q); [kiste(.04, .70, .15, nuss, (s*.90, 0, .03), b=.012, **q) for s in (-1, 1)]
KN = ['#e8503a', '#f2c230', '#56b86a', '#3a8fd8', '#b478d8']
for i in range(12):
    x = -.78+i*.142; kiste(.004, .62, .002, lack('#7d838c', .5), (x+.071, 0, .076), b=0, **q); [(rohr(.021, .026, lack(KN[j], .35), (x, .25-j*.075, .088), seg=14, **q), kiste(.004, .018, .004, weiss := lack('#ffffff', .4), (x, .258-j*.075, .102), b=0, **q)) for j in range(5)]; kiste(.008, .20, .003, SCHWARZ(), (x, -.19, .077), b=0, **q); kiste(.034, .045, .02, lack('#e9e4d8', .3), (x, -.24+.13*((i*5) % 7)/7, .09), b=.004, **q); kugel(.007, gluehen('#7dff8a' if i % 4 else '#ff5a48', 3), (x+.035, -.08, .08), sub=1, **q)
[schlauch([(.55-.7+i*.27, H_-.32, .72), (.55-.7+i*.27, H_-.14, .5), (.55-.68+i*.28, H_-.12, .2), (.55-.6+i*.3, H_-.3, .02)], .009, lack(c, .5), 7, gr='moeb') for i, c in enumerate(('#1c1c20', '#c22f3a', '#1c1c20', '#2a6fc8', '#1c1c20'))]
# ---- Elektro-Werkbank rechts
b = platz(X-.44, 1.25, 0, R_); tisch(2.0, .74, .86, eiche, lack('#4c5a66', .5), b, .06, .035); kiste(1.8, .6, .03, eiche, (0, 0, .30), b=.006, **b); kiste(1.9, .03, .95, lack('#c79a63', .8), (0, .40, 1.52), b=.006, **b); [rohr(.006, .004, SCHWARZ(), (-.88+i*.088, .383, 1.12+j*.088), (PI/2, 0, 0), seg=6, **b) for i in range(21) for j in range(10)]
for x, c in ((-.78, '#c22f3a'), (-.66, '#f2c230'), (-.54, '#2a6fc8'), (-.42, '#c22f3a')): stab((x, .37, 1.70), (x, .37, 1.84), .017, lack(c, .35), 10, **b); stab((x, .37, 1.50), (x, .37, 1.70), .006, CHROM(), 8, **b)
for q_ in (-1, 1): schlauch([(-.12+q_*.05, .365, 1.45), (-.12+q_*.055, .365, 1.62), (-.12+q_*.01, .365, 1.70), (-.12-q_*.02, .365, 1.80)], .013, lack('#c22f3a', .4) if q_ else 0, 8, **b)
rohr(.11, .05, lack('#e8812f', .4), (.22, .34, 1.70), (PI/2, 0, 0), **b); [schlauch([(.22+r*math.cos(a), .31, 1.70+r*math.sin(a)) for a in [i*PI/10 for i in range(20)]], .008, SCHWARZ(), 6, True, 1, **b) for r in (.10, .118, .136)]
for i, (c, n) in enumerate((('#e8812f', 'FUZZ'), ('#2f9a48', 'ECHO'), ('#2a6fc8', 'CHOR'))): w = dict(gr='moeb', weit=b['weit'] @ Matrix.Translation((-.02+i*.17, -.14, .86))); kiste(.125, .20, .055, lack(c, .3), (0, 0, .028), b=.012, **w); [rohr(.014, .02, SCHWARZ(), (s*.035, .06, .064), seg=12, **w) for s in (-1, 1)]; rohr(.017, .02, CHROM(), (0, -.055, .064), seg=14, **w); text(n, .032, lack('#fff6e6', .4), (0, .005, .057), (0, 0, 0), .001, FETT, **w)
w = dict(gr='moeb', weit=b['weit'] @ Matrix.Translation((-.58, .02, .86))); kiste(.42, .24, .20, lack('#2f7a5c', .4), (0, 0, .10), b=.014, **w); kiste(.18, .01, .12, gluehen('#5cf0a0', .9), (-.09, -.122, .11), b=0, **w); [rohr(.016, .02, SCHWARZ(), (.08+j*.05, -.125, z), (PI/2, 0, 0), seg=12, **w) for j in range(2) for z in (.07, .14)]
w = dict(gr='moeb', weit=b['weit'] @ Matrix.Translation((.66, .02, .86))); kiste(.52, .28, .42, lack('#2a2420', .6), (0, 0, .21), b=.02, **w); kiste(.46, .01, .28, stoff('#b98a4c', '#8f6532', web=60), (0, -.142, .165), b=.004, **w); kiste(.46, .01, .06, lack('#e5c06a', .35), (0, -.142, .355), b=.003, **w); [rohr(.012, .02, SCHWARZ(), (-.17+j*.068, -.15, .355), (PI/2, 0, 0), seg=12, **w) for j in range(6)]
gitarre(platz(X-.98, .08, .02, R_+.25, kipp=(-.20, 0)), lack('#c81f24', .16, .05, .2), 'elektro'); lampe('SPOT', (1.3, .6, H-.15), '#ffe0b4', 110, .12, (X-.4, 1.25, .9), spot_size=1.15, spot_blend=.8)
# ---- Instrumente vorn links
teppich(-1.75, -2.15, .98, [(0, '#8c2430'), (.78, '#e0b45c'), (.81, '#8c2430'), (.92, '#6d1a26')], 'rot'); teppich(.45, .55, 1.15, [(0, '#7d2230'), (.80, '#e0b45c'), (.825, '#7d2230'), (.94, '#5f1824')], 'mitte')
gitarre(platz(-2.35, -2.55, .02, L_-.35, kipp=(-.16, 0)), lack('#c8641f', .18, .05, .3)); gitarre(platz(-2.45, -1.75, .02, L_+.15, kipp=(-.16, 0), sc=1.15), lack('#2a6fc8', .16, .05, .2), 'bass'); trommel((-1.75, -2.75, .20), .20, .36, (0, 0, .3), 'moeb', 8); stock((-1.92, -2.70, .395), (-1.55, -2.72, .41), 'moeb'); stock((-1.9, -2.84, .395), (-1.56, -2.62, .425), 'moeb')
w = platz(-1.45, -1.72, .02, .5); kiste(.40, .30, .07, holz('#c98d55', '#7e4e28'), (0, 0, .035), b=.01, **w); [kiste(.30-.018*i, .034, .012, lack(c, .25), (0, -.11+i*.036, .078), b=.004, **w) for i, c in enumerate(('#d8302a', '#e8812f', '#f2c230', '#2f9a48', '#3a8fd8', '#2a4fb8', '#8a4fc0'))]
dreh([(.13, 0), (.135, .0), (.135, .05), (.13, .05)], holz('#d9a05c', '#8c5a2c'), (-1.12, -2.35, .025), seg=36, gr='moeb'); dreh([(.128, .045), (0, .045)], fell(), (-1.12, -2.35, .025), seg=36, gr='moeb'); [rohr(.022, .006, MESSING(), (-1.12+.137*math.cos(a), -2.35+.137*math.sin(a), .05), (0, PI/2, a), seg=12, gr='moeb') for a in [i*PI/4 for i in range(8)]]
# Gitarrenverstaerker, Sessel, Ausgang
w = platz(2.72, -1.35, 0, R_); kiste(.78, .36, .72, lack('#241f1d', .65), (0, 0, .40), b=.025, **w); kiste(.70, .012, .50, stoff('#a87c42', '#7d5a2c', web=60), (0, -.182, .34), b=.004, **w); kiste(.70, .012, .09, lack('#d8b45e', .35), (0, -.182, .67), b=.003, **w); [rohr(.013, .02, SCHWARZ(), (-.27+j*.09, -.19, .67), (PI/2, 0, 0), seg=12, **w) for j in range(7)]; text('LAUT!', .09, lack('#fff0d0', .5), (0, -.19, .15), font=FETT, **w)
sessel(2.35, -2.55, R_-.6, leder('#7a3f22', '#5a2b16'), kissen_=stoff('#c9a24a')); tuer(0, V_+.03, PI, 1.0, 2.05, lack('#3b5a78', .45), rahmen=nuss); schildchen('PROBERAUM', 0, V_+.14, 2.32, 1.1, .2, nuss, gluehen('#ffb45a', 2.2), PI, s=.55)
BU = ['#ffd596', '#ff8a5c', '#7fe6dc', '#ff8fd0']; lichterkette((-X+.05, H_-.12, 2.46), (X-.05, H_-.12, 2.46), 19, .05, lichter=5, W=2.2, farben=BU); lichterkette((-X+.06, V_, 2.40), (-X+.06, 1.6, 2.46), 13, .07, lichter=4, W=2.2, farben=BU); lichterkette((X-.1, V_, 2.30), (X-.1, .1, 2.36), 9, .07, lichter=4, W=2.2, farben=BU)
lampe('AREA', (0, -1.7, H-.1), '#ffd6a4', 85, 2.2, (0, -.6, 0)); lampe('AREA', (.55, H_-1.1, H-.2), '#ffd9a4', 32, .9, (.55, H_-.5, .7)); lampe('SPOT', (-1.0, -.6, H-.15), '#ffe0b4', 70, .12, (-X+.4, -.35, .9), spot_size=1.1, spot_blend=.8); lampe('SPOT', (-1.2, -1.5, H-.12), '#ffe0b4', 85, .12, (-1.95, -2.35, .3), spot_size=1.3, spot_blend=.8); himmel('#ffdcb8', .18)
fertig('keller', {'boden': (2048, 24), 'wand': (4096, 14), 'moeb': (4096, 16)}, {1: ((0, -3.0, 1.5), (0, 1, .95), 860, 600, 58), 2: ((-1.2, -.5, 1.45), (-3.0, -.3, .95), 500, 500, 62), 3: ((.5, .9, 1.5), (.55, 2.8, .9), 500, 500, 60), 4: ((1.0, .9, 1.45), (2.9, 1.1, 1.05), 500, 500, 66), 5: ((-.6, -1.2, 1.5), (-2.0, -2.3, .4), 500, 500, 64)}, (0, -.2, 1.4), (-X, V_, X, H_, H))
