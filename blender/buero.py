"""Buero unterm Dach: Schreibtisch mit Computer vor der Giebelscheibe, Fernsehecke links, Platten rechts, beide schraeg
zum Eingang gedreht; rechts neben der Scheibe steht die kleine Tuer zum Maschinenraum einen Spalt offen"""
from durchblick import *
neu(); X, V_, H_, KN, FI = 4.0, -5.4, 3.4, 1.05, 4.2; SPARREN = (-4.28, -3.0, -1.72, -.44, .84, 2.12)
brett = lack('#f1ebdf', .6, .035, .22); balken = holz('#8a5a34', '#47290f', .6, .3); eiche = holz('#d3a26a', '#9a6a3a', .45, .3); nuss = holz('#7c4c2c', '#3c2215', .45); schwarz = lack('#23272d', .4); g = dict(gr='wand')
LUKE = (1.75, 2.73, -3.90, -2.92); dielen(-X, X, V_, H_, holz('#cf9f68', '#94683c', .34, .3, .8, .05), loch=LUKE); l = math.hypot(X, FI-KN); w_ = math.atan2(FI-KN, X); dach = lambda x: KN+(FI-KN)*(1-abs(x)/X)
# ---- Kniestock, Schraegen aus Brettern, Sparren
for a, e in (((-X, H_), (-X, V_)), ((X, V_), (X, H_))): wandstueck(a, e, 0, KN, putz('#efe6d6', .35)); m = (Vector(a)+Vector(e))/2; q = -1 if a[0] < 0 else 1; kiste(H_-V_, .03, .13, balken, (q*(X-.012), 0, .065), (0, 0, PI/2), b=.006, **g); kiste(H_-V_, .10, .07, balken, (q*(X-.04), 0, KN+.01), (0, 0, PI/2), b=.01, **g)
for q in (-1, 1):
    M = Matrix.Translation((q*X/2, 0, (KN+FI)/2+.02)) @ Matrix.Rotation(q*w_, 4, 'Y')
    for i in range(20): kiste(l/20-.005, H_-V_, .03, brett, (-l/2+l*(i+.5)/20, 0, 0), b=.004, seg=1, weit=M, **g)
    for y in SPARREN: kiste(l, .11, .16, balken, (0, y, -.10), b=.014, weit=M, **g)
for y in SPARREN: kiste(2*X*.30, .09, .15, balken, (0, y, dach(X*.30)-.02), b=.012, **g)
kiste(H_-V_, .14, .20, balken, (0, 0, FI-.10), (0, 0, PI/2), b=.015, **g)
# ---- Giebelscheibe mit schwarzen Sprossen
GB = 2.05; TUER = (2.44, 3.36, .97); rand = putz('#efe6d6', .35); ob = lambda x: dach(x)-.24
for q in (-1, 1): form([(q*X, 0), *([(TUER[1], 0), (TUER[1], TUER[2]), (TUER[0], TUER[2]), (TUER[0], 0)] if q > 0 else []), (q*GB, 0), (q*GB, ob(GB)), (0, ob(0)), (0, FI+.05), (q*X, KN)][::q], .04, rand, (0, H_+.04, 0), (PI/2, 0, 0), b=0, **g)
form([(-GB, .06), (GB, .06), (GB, ob(GB)), (0, ob(0)), (-GB, ob(GB))], .004, frei('glas', lambda: N('glas').fertig('#000000', .04, f0=(.06,)*3)), (0, H_+.02, 0), (PI/2, 0, 0), b=0, gr='wand', teil='glas')
for x in (-GB, -GB/3, GB/3, GB): kiste(ob(x)+.02, .09, .07, schwarz, (x, H_, ob(x)/2), (0, PI/2, 0), b=.008, **g)
for z in (.05, 1.02, 2.12): b = min(GB, X*(1-(z+.24-KN)/(FI-KN))) if z > KN else GB; kiste(2*b, .09, .06, schwarz, (0, H_, z), b=.008, **g)
for q in (-1, 1): p0, p1 = Vector((q*GB, H_, ob(GB))), Vector((0, H_, ob(0))); kiste((p1-p0).length, .09, .07, schwarz, (p0+p1)/2, (0, q*w_, 0), b=.008, **g)
form([(-X, 0), (X, 0), (X, KN), (0, FI), (-X, KN)], .02, rand, (0, V_-.02, 0), (PI/2, 0, PI), b=0, **g)
ferne([(0, '#ffe9c4'), (.12, '#cfe4f2'), (.4, '#86bde6'), (.8, '#4a8fd0')], [('#a9c48a', .06, .20), ('#7ba456', .02, .18), ('#4f7d38', -.03, .16)], 1.45)
# ---- Schreibtisch mit Computer
t = platz(0, 2.25); kiste(1.9, .82, .05, eiche, (0, 0, .755), b=.012, **t); [(kiste(.05, .70, .05, schwarz, (q*.82, 0, .70), b=.006, **t), [kiste(.05, .05, .70, schwarz, (q*.82, p*.32, .35), b=.006, **t) for p in (-1, 1)], kiste(.05, .70, .04, schwarz, (q*.82, 0, .02), b=.006, **t)) for q in (-1, 1)]
def schirm(d, f):
    for y in range(600): d.line((0, y, 1000, y), (255-int(y*.12), 150+int(y*.08), 70+int(y*.14)))
    for i, (n, c) in enumerate((('Ablage', '#fff3dd'), ('Drucken', '#d8f3ee'), ('Spiele', '#ffe08a'))): x = 90+i*290; d.rounded_rectangle((x, 170, x+240, 390), 34, c); d.text((x+120, 345), n, '#3a2c22', f(42), 'mm')
    d.polygon([(165, 215), (200, 215), (212, 232), (255, 232), (255, 305), (165, 305)], '#e8812f'); d.rectangle((455, 250, 545, 295), '#1b7f73'); d.rectangle((470, 212, 530, 250), '#ffffff'); d.rectangle((470, 280, 530, 312), '#ffffff'); d.rounded_rectangle((735, 230, 845, 300), 30, '#7a4fd0'); d.ellipse((805, 250, 825, 270), '#ffffff'); d.rectangle((752, 260, 782, 268), '#ffffff'); d.rectangle((763, 249, 771, 279), '#ffffff'); d.text((500, 90), 'FLiX-PC', '#ffffff', f(74), 'mm'); d.rectangle((0, 540, 1000, 600), '#3a2c22')
def leuchtbild(m, staerke): b = m.node_tree.nodes['Principled BSDF']; m.node_tree.links.new(next(n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE').outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = staerke; return m
kiste(.98, .035, .60, lack('#f1f1ee', .3), (0, .16, 1.22), b=.012, **t); flaeche(.94, .56, leuchtbild(male('schirm', 1000, 600, '#ff9a4a', schirm), .8), (0, .141, 1.22), (PI/2, 0, 0), **t); kiste(.10, .03, .22, STAHL(), (0, .19, .87), b=.006, **t); kiste(.28, .20, .014, STAHL(), (0, .16, .787), b=.005, **t); kiste(.52, .16, .02, lack('#e9e8e3', .4), (-.02, -.18, .79), b=.006, **t); [kiste(.032, .030, .010, lack('#ffffff', .5), (-.245+i*.0375, -.235+j*.037, .803), b=.004, **t) for i in range(13) for j in range(4)]; kissen(.065, .11, .035, lack('#ffffff', .3), (.36, -.18, .795), prall=.6, **t)
kiste(.44, .34, .18, lack('#3a4048', .5), (.68, .16, .87), b=.02, **t); kiste(.30, .22, .008, lack('#fdfbf4', .8), (.68, .04, .965), (.35, 0, 0), b=.001, **t); kiste(.26, .01, .03, SCHWARZ(), (.68, -.012, .86), b=.002, **t); flaeche(.21, .29, (notenbild(f'{OUT}/blatt.png', 'Noten'), bild(f'{OUT}/blatt.png'))[1], (-.55, -.12, .783), (0, 0, .18), **t)
topf(.04, .10, lack('#e8581a', .3), t, (-.80, .02, .78)); rohr(.07, .018, schwarz, (-.70, .24, .79), **t); schlauch([(-.70, .24, .80), (-.78, .24, 1.05), (-.62, .18, 1.24), (-.50, .10, 1.20)], .009, schwarz, 8, **t); dreh([(.02, .06), (.05, .05), (.085, -.03)], schwarz, (-.48, .09, 1.17), (.2, -.35, 0), seg=28, **t)
s = platz(.05, 1.38, 0, PI+.35); rohr(.03, .34, CHROM(), (0, 0, .28), seg=14, **s); [(stab((0, 0, .12), (.27*math.cos(a), .27*math.sin(a), .06), .018, schwarz, 8, **s), kugel(.035, SCHWARZ(), (.27*math.cos(a), .27*math.sin(a), .035), sub=2, **s)) for a in [i*2*PI/5 for i in range(5)]]; kissen(.48, .46, .11, stoff('#e8641f'), (0, 0, .48), prall=.4, **s); kissen(.44, .10, .52, stoff('#2c333c'), (0, .24, .84), (-.12, 0, 0), prall=.35, **s); kiste(.05, .03, .3, schwarz, (0, .27, .60), (-.1, 0, 0), b=.008, **s)
teppich(0, 1.75, 1.05, [(0, '#3f6478'), (.86, '#e9dfc8'), (.89, '#3f6478')], 'tisch')
# ---- Fernsehecke
f = platz(-2.75, 1.30, 0, .95); kiste(1.95, .46, .40, nuss, (0, 0, .24), b=.014, **f); [(kiste(.60, .02, .30, holz('#8f5a36', '#4a2b18', .45), (-.63+i*.63, -.235, .24), b=.008, **f), kiste(.12, .02, .014, MESSING(), (-.63+i*.63, -.252, .34), b=.004, **f)) for i in range(3)]; kiste(1.85, .40, .06, schwarz, (0, 0, .03), b=.004, **f)
def fernsehbild(d, f):
    for y in range(560): d.line((0, y, 1000, y), (70+int(y*.22), 40+int(y*.05), 190-int(y*.06)))
    for x, h in enumerate((90, 160, 120, 210, 150, 240, 180, 110, 200, 140, 170, 100)): d.rectangle((60+x*76, 520-h, 110+x*76, 520), '#ff7fb8' if x % 2 else '#ffb84a')
    d.ellipse((385, 130, 615, 360), '#fff3dd'); d.polygon([(460, 180), (460, 310), (565, 245)], '#e8581a')
kiste(1.36, .05, .80, SCHWARZ(), (0, .05, .92), b=.012, **f); flaeche(1.30, .74, leuchtbild(male('tv', 1000, 560, '#4a2a9a', fernsehbild), .9), (0, .023, .92), (PI/2, 0, 0), **f); kiste(.5, .22, .015, SCHWARZ(), (0, .02, .45), b=.005, **f); kiste(.10, .04, .10, SCHWARZ(), (0, .05, .49), b=.005, **f)
teppich(-1.65, .55, .98, [(0, '#efe3c9'), (.80, '#e8a24a'), (.83, '#efe3c9')], 'tv'); sk = stoff('#ef6a1f', '#d9560f'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=.46)
for v in bm.verts: c = v.co.copy(); v.co.z = c.z*(.62 if c.z < 0 else .80)+max(0, c.x)*.38*(1 if c.z > -.1 else .3); v.co.x *= 1.02; v.co *= 1+.02*math.sin(5*math.atan2(c.y, c.x))
bm.normal_update(); beule(bm, .02, 4, 3); setze(bm, sk, (-1.47, .40, .29), (0, 0, -.47), gr='moeb')
# ---- Plattenregal, Plattenspieler, Kiste
r = platz(2.85, .90, 0, -.95); W, Z = 1.95, .84; kisteweiss = lack('#f4efe4', .45); PF = ['#d8302a', '#e8812f', '#f2c230', '#2f9a48', '#1b7f73', '#2a6fc8', '#7a4fd0', '#23272d', '#f3ead8', '#c2407a']
[kiste(W, .38, .035, kisteweiss, (0, 0, z), b=.006, **r) for z in (.03, .43, Z)]; [kiste(.035, .38, Z, kisteweiss, (x, 0, Z/2), b=.006, **r) for x in [-W/2+.018+i*(W-.036)/4 for i in range(5)]]; kiste(W, .015, Z, kisteweiss, (0, .185, Z/2), b=0, **r)
for i in range(4):
    for z0 in (.05, .45):
        x = -W/2+.05+i*(W-.036)/4
        while x < -W/2+(i+1)*(W-.036)/4-.03: d = R.uniform(.009, .02); kiste(d-.002, .32, R.uniform(.315, .335), lack(R.choice(PF), .5), (x, R.uniform(-.03, 0), z0+.165), (0, R.uniform(-.02, .05), 0), b=.001, seg=1, **r); x += d
p = dict(gr='moeb', weit=r['weit'] @ Matrix.Translation((0, 0, Z+.018))); kiste(.50, .36, .09, nuss, (0, 0, .055), b=.012, **p); kiste(.47, .33, .008, lack('#e9e2d2', .35), (0, 0, .103), b=.002, **p); rohr(.150, .018, STAHL(), (-.06, 0, .115), seg=48, **p); rohr(.145, .006, lack('#121214', .22), (-.06, 0, .127), seg=48, **p); [schlauch([(-.06+q*math.cos(a), q*math.sin(a), .1302) for a in [j*PI/20 for j in range(40)]], .0008, lack('#4a4a50', .3), 4, True, 1, **p) for q in (.07, .09, .11, .13)]; rohr(.048, .004, lack('#e8581a', .4), (-.06, 0, .131), seg=32, **p); rohr(.02, .05, CHROM(), (.18, .11, .13), seg=16, **p); schlauch([(.18, .11, .155), (.185, -.02, .158), (.13, -.09, .142), (.06, -.10, .134)], .005, CHROM(), 8, **p); rohr(.014, .02, CHROM(), (.19, -.12, .115), seg=14, **p)
for q in (-1, 1): w = dict(gr='moeb', weit=r['weit'] @ Matrix.Translation((q*.62, 0, Z+.018)) @ Matrix.Rotation(-q*.12, 4, 'Z')); kiste(.26, .26, .32, nuss, (0, 0, .16), b=.012, **w); kiste(.23, .01, .29, SCHWARZ(), (0, -.131, .16), b=.004, **w); [rohr(a, .014, lack(c, .6), (0, -.136, z), (PI/2, 0, 0), seg=32, **w) for a, z, c in ((.075, .115, '#e8a24a'), (.032, .245, '#c9ccd2'))]
k = platz(1.90, -.05, 0, -.6); [kiste(.52, .02, .075, eiche, (0, q*.19, .06+j*.09), b=.004, **k) for q in (-1, 1) for j in range(3)]; [kiste(.02, .36, .075, eiche, (q*.25, 0, .06+j*.09), b=.004, **k) for q in (-1, 1) for j in range(3)]; kiste(.50, .36, .015, eiche, (0, 0, .025), b=.002, **k)
for i in range(16): kiste(.32, .006, .32, lack(PF[(i*3) % 10], .45), (R.uniform(-.03, .03), -.15+i*.02, .21+R.uniform(0, .015)), (-.16, 0, 0), b=.001, seg=1, **k)
# ---- Maschinenraum hinter der kleinen Tuer: warm erleuchtete Kammer, Tuer steht offen
t0, t1, th = TUER; tm = (t0+t1)/2; tief = .8; kammer = lack('#8a5a3a', .7, .03, .2); w = dict(gr='wand')
kiste(t1-t0+.1, tief, .05, kammer, (tm, H_+tief/2, -.025), b=0, **w); kiste(t1-t0+.1, tief, .05, kammer, (tm, H_+tief/2, th+.03), b=0, **w); kiste(t1-t0+.1, .05, th+.1, kammer, (tm, H_+tief, th/2), b=0, **w); [kiste(.05, tief, th+.1, kammer, (x, H_+tief/2, th/2), b=0, **w) for x in (t0-.025, t1+.025)]
[schlauch([(x, H_+tief-.09, 0), (x, H_+tief-.09, th)], .035, metall('#c97b4a', .3), 12, **w) for x in (t0+.12, t0+.24)]; kugel(.045, gluehen(GLUT, 9), (t0+.36, H_+.36, th-.14), sub=2, **w); BIRNEN.append((t0+.36, H_+.36, th-.14, GLUT)); lampe('POINT', (t0+.36, H_+.30, th-.24), '#ffb45a', 34, .06)
[kiste(.03, .05, .34, STAHL(), (t0+.10+i*.11, H_+tief-.16, .42), b=.006, **w) for i in range(5)]; [kiste(.075, .05, .04, lack(c, .4), (t0+.10+i*.11, H_+tief-.20, .30+h), b=.008, **w) for i, (h, c) in enumerate(((.05, '#e8812f'), (.16, '#1b7f73'), (.09, '#f2c230'), (.21, '#d8302a'), (.12, '#2a6fc8')))]
[kiste(.07, .10, th+.05, balken, (x, H_-.03, th/2), b=.008, **w) for x in (t0-.03, t1+.03)]; kiste(t1-t0+.20, .11, .08, balken, (tm, H_-.03, th+.05), b=.008, **w)
m = platz(t1, H_-.05, 0, .70, 'wand'); [kiste(.172, .035, .92, holz('#a06a3c', '#5c3518', .55), (-.09-i*.178, 0, .49), b=.006, **m) for i in range(5)]; [kiste(.86, .02, .09, balken, (-.45, -.026, z), b=.006, **m) for z in (.20, .76)]; kugel(.028, MESSING(), (-.80, -.06, .50), **m)
schildchen('LAUTSTÄRKE', tm, H_-.075, 1.24, .66, .14, lack('#23272d', .4), gluehen('#ffc56a', 1.8), H0, s=.6, gr='wand')
# ---- Bodenluke mit Leiter
lx, ly = (LUKE[0]+LUKE[1])/2, (LUKE[2]+LUKE[3])/2; [kiste(.98, .08, .05, balken, (lx, ly+q*.53, .02), b=.008, gr='moeb') for q in (-1, 1)]; [kiste(1.14, .08, .05, balken, (lx+q*.53, ly, .02), (0, 0, PI/2), b=.008, gr='moeb') for q in (-1, 1)]; hauptraum_von_oben(*LUKE)
# ---- Pflanzen, Lampen, Licht
blattpflanze(3.45, -.55, 1.2, 14, l=.42, topfr=.18, seed=4); blattpflanze(-2.60, 2.85, 1.5, 16, l=.45, topfr=.18, seed=9); blattpflanze(-3.35, -1.95, 1.0, 14, l=.36, topfr=.16, seed=14); haengelampe(-1.05, 1.35, 2.0, dach(1.05), schwarz, 26); haengelampe(1.05, 1.35, 2.0, dach(1.05), schwarz, 26); haengelampe(-1.75, -2.4, 2.0, dach(1.75), schwarz, 26); haengelampe(1.75, -2.4, 2.0, dach(1.75), schwarz, 26); schildchen('BÜRO', 0, V_+.05, 2.2, .8, .22, nuss, gluehen('#ffd9a0', 1.6), PI, s=.6)
lichterkette((-1.9, -.44, dach(1.9)-.26), (1.9, -.44, dach(1.9)-.26), 13, .10, lichter=4, W=1.6)
lampe('SUN', (4.5, 9, 7), '#ffe2b4', 3.6, .02, (0, 0, .4)); lampe('AREA', (0, H_-.12, 1.7), '#dcebff', 95, 2.6, (0, 0, .9)); lampe('AREA', (0, -.9, 3.2), '#ffe2bc', 95, 2.0, (0, -.6, 0)); lampe('AREA', (0, -3.4, 3.2), '#ffe2bc', 95, 2.0, (0, -3.2, 0)); himmel('#e8e4dc', .22)
fertig('buero', {'boden': (2048, 24), 'wand': (4096, 14), 'moeb': (4096, 16), 'blick': (1024, 32), 'himmel': (2048, 4)}, {1: ((0, -5.0, 1.5), (0, .4, 1.0), 860, 600, 56), 7: ((0, -5.0, 1.5), (0, .4, 1.0), 390, 664, 84), 2: ((0, .3, 1.45), (0, 2.4, 1.0), 500, 500, 62), 3: ((-.6, -1.2, 1.4), (-3.0, .6, .8), 500, 500, 62), 4: ((1.2, -1.2, 1.45), (3.0, .1, .85), 500, 500, 64), 5: ((2.2, 1.7, 1.35), (2.9, 3.4, .55), 500, 500, 64), 6: ((1.4, -2.6, 1.5), (2.3, -3.5, -.9), 560, 560, 66)}, (0, -1.0, 1.4), (-X, V_, X, H_, FI))
