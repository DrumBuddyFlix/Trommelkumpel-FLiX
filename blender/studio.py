"""Producer-Studio: Holzraum mit grossem Mischpult, Bandmaschine, Racks, Kabelwand und begehbarer Gesangskabine hinter der Scheibe.
Besucher kommt von -y; Rueckwand des Regieraums y=H_, dahinter die Kabine"""
from moebel import *
MODUS = sys.argv[1] if len(sys.argv) > 1 else 'probe'
neu(); X, V_, H_, H = 3.0, -5.8, 2.5, 2.85; KX0, KX1, KY0, KY1, KH = -1.55, 2.3, H_+.16, 4.95, 2.45
brett = holz('#b98352', '#7c5030', .55, .30); boden = holz('#a4744c', '#5a3b24', .28, .4, .8, .05); nuss = holz('#8a5a38', '#47291a', .42, .25); hell = holz('#d9aa72', '#a87844', .5, .3); balken = holz('#7f5534', '#40261a', .65, .25); fuge = lack('#150d08', .95, .01)
ALU = lambda c: lack(c, .30, .11, .03)        # hell gebuerstet; echtes Metall wuerde hier nur das dunkle Holz spiegeln
g = dict(gr='moeb'); L_, R_, V0, H0 = PI/2, -PI/2, PI, 0
FEN, TUE = (-1.3, .6, 1.02, 1.98), (1.15, 1.95, 0, 2.05)
# ---------------- Boden, Waende, Decke
def dielen(x0, x1, y0, y1):
    n = round((x1-x0)/.19); w = (x1-x0)/n
    for i in range(n):
        y = y0-R.random()*1.4
        while y < y1:
            L = 1.4+R.random()*1.5; a, b = max(y, y0), min(y+L, y1); b-a > .06 and ohne_unten(kiste(b-a-.005, w-.006, .03, boden, (x0+w*(i+.5), (a+b)/2, -.015+R.uniform(-.001, .001)), (0, 0, PI/2), b=.004, gr='boden')); y += L
flaeche(2*X, KY1-V_, fuge, (0, (KY1+V_)/2, -.012), gr='boden'); dielen(-X, X, V_, KY1)
def wand(p, q, hoehe, loecher=(), m=brett, w=.20):
    """senkrechte Bretter; innen ist links der Laufrichtung"""
    p, q = Vector((*p, 0)), Vector((*q, 0)); L = (q-p).length; e = (q-p)/L; rot = math.atan2(e.y, e.x); n = round(L/w); w = L/n; nn = Vector((-e.y, e.x, 0))
    kanten = sorted({0, L, *[k for l in loecher for k in l[:2]]}); st = []
    for a, b in zip(kanten, kanten[1:]):
        k = max(1, round((b-a)/w)); st += [(a+(b-a)*i/k, a+(b-a)*(i+1)/k) for i in range(k)]
    for a, b in st:
        zz = [(0, hoehe)]
        for l0, l1, z0, z1 in loecher:
            if a >= l0-.001 and b <= l1+.001: zz = [t for t in ((0, z0), (z1, hoehe)) if t[1]-t[0] > .03]
        for z0, z1 in zz: o = kiste(z1-z0, b-a-.004, .03, m, p+e*(a+b)/2+Vector((0, 0, (z0+z1)/2))-nn*.015, (0, -PI/2, 0) if False else (PI/2, -PI/2, rot), b=.006, seg=1, gr='wand')
wand((X, H_), (-X, H_), H, [(X-FEN[1], X-FEN[0], *FEN[2:]), (X-TUE[1], X-TUE[0], *TUE[2:])])
wand((-X, H_), (-X, V_), H, [(H_+1.35, H_+2.45, 1.0, 2.05)]); wand((X, V_), (X, H_), H); wand((-X, V_), (X, V_), H)
for a, b in (((X, H_), (TUE[1], H_)), ((TUE[0], H_), (-X, H_)), ((-X, H_), (-X, V_)), ((X, V_), (X, H_)), ((-X, V_), (X, V_))): a, b = Vector((*a, 0)), Vector((*b, 0)); d = b-a; nn = Vector((-d.y, d.x, 0)).normalized(); kiste(d.length, .03, .14, nuss, (a+b)/2+nn*.015+Vector((0, 0, .07)), (0, 0, math.atan2(d.y, d.x)), b=.008, gr='wand')
for i in range(30): kiste(H_-V_, 2*X/30-.004, .03, hell if False else brett, (-X+2*X/30*(i+.5), (H_+V_)/2, H+.015), (0, 0, PI/2), b=.005, seg=1, gr='wand')
for y in (-2.9, -1.5, -.1, 1.3): kiste(2*X, .17, .20, balken, (0, y, H-.09), b=.022, gr='wand')
kiste(H_-V_, .20, .15, balken, (0, (H_+V_)/2, H-.06), (0, 0, PI/2), b=.022, gr='wand')
# ---------------- Gesangskabine
blau = frei('schaum', lambda: (lambda k: k.fertig(k.mix(k.ramp(k.noise(k.loc(), 220, 2, .8), [(.35, .5), (.6, 0.)]), '#4a6e86', '#2c4456'), 1, k.noise(k.loc(), 260, 2), .5, .004, (.01,)*3))(N('schaum')))
def schaumfeld(x, z, n, m, y, rot=0, s=.31, frei_=None):
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')
    for i in range(n):
        for j in range(m):
            px, pz = (i-(n-1)/2)*(s+.01), (j-(m-1)/2)*(s+.01)
            if frei_ and frei_(px, pz+z): continue
            bm = bmesh.new(); h = s/2; ap = [(-h/2, h/2), (h/2, h/2), (-h/2, -h/2), (h/2, -h/2)]
            for cx, cz in ap:                   # vier Pyramiden je Platte
                v = [bm.verts.new((cx+a*h/2, -.012, cz+b*h/2)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; t = bm.verts.new((cx, -.075, cz)); [bm.faces.new((v[c], v[(c+1) % 4], t)) for c in range(4)]
            setze(bm, blau, (px, 0, pz), glatt=False, gr='wand', weit=M)
fuge2 = lack('#1f3140', .95, .01); km = (KX0+KX1)/2; kb, kt = KX1-KX0, KY1-KY0
for b_, p, r in ((kt, (KX0, (KY0+KY1)/2), L_), (kt, (KX1, (KY0+KY1)/2), R_), (kb, (km, KY1), H0)): flaeche(b_, KH, fuge2, (*p, KH/2), (PI/2, 0, r), gr='wand')
for a, b, z0, z1 in ((KX0, FEN[0], 0, KH), (FEN[0], FEN[1], 0, FEN[2]), (FEN[0], FEN[1], FEN[3], KH), (FEN[1], TUE[0], 0, KH), (TUE[0], TUE[1], TUE[3], KH), (TUE[1], KX1, 0, KH)): flaeche(b-a, z1-z0, fuge2, ((a+b)/2, KY0, (z0+z1)/2), (PI/2, 0, PI), gr='wand')
schaumfeld(km, 1.30, 12, 7, KY1); schaumfeld(KX0, 1.30, 7, 7, (KY0+KY1)/2, L_); schaumfeld(KX1, 1.30, 7, 7, (KY0+KY1)/2, R_)
schaumfeld(-1.43+.0, 1.30, 1, 7, KY0, PI, .23) if False else None; schaumfeld(.87, 1.30, 1, 7, KY0, PI)
flaeche(kb, kt, putz('#4d5b63', .3), (km, (KY0+KY1)/2, KH), (PI, 0, 0), gr='wand'); rohr(.20, .03, gluehen('#ffe0ae', 4), (-.1, 3.9, KH-.012), gr='wand', seg=32)
# Leibung, Scheibe, Tuer
def rahmen(x0, x1, z0, z1, m, unten=True, d=.24, br=.09):
    ym = H_+.08; zm, h, w = (z0+z1)/2, z1-z0, x1-x0
    for q, x in ((-1, x0), (1, x1)): kiste(h+(br if unten else 0)*2+(0 if unten else br), d, br, m, (x+q*br/2-q*.01, ym, zm+(0 if unten else br/2)), (0, PI/2, 0), b=.012, gr='wand')
    kiste(w, d, br, m, (x0/2+x1/2, ym, z1+br/2-.01), b=.012, gr='wand'); unten and kiste(w+.2, d+.08, br, m, (x0/2+x1/2, ym-.02, z0-br/2+.01), b=.012, gr='wand')
rahmen(*FEN, nuss); rahmen(*TUE, nuss, False)
GLAS = frei('glas', lambda: N('glas').fertig('#000000', .04, f0=(.06,)*3)); flaeche(FEN[1]-FEN[0], FEN[3]-FEN[2], GLAS, ((FEN[0]+FEN[1])/2, H_+.07, (FEN[2]+FEN[3])/2), (PI/2, 0, 0), gr='wand', teil='glas')
Mt = Matrix.Translation((TUE[1]-.02, KY0+.02, 0)) @ Matrix.Rotation(-1.72, 4, 'Z') @ Matrix.Translation((-.39, 0, 0)); gt = dict(gr='wand', weit=Mt)     # offene Tuer
kiste(2.02, .05, .76, nuss, (0, 0, 1.02), (0, PI/2, 0), b=.012, **gt); [kiste(.56, .012, .72, hell, (0, q*.028, z), b=.01, **gt) for q in (-1, 1) for z in (.55, 1.45)]; [kugel(.03, MESSING(), (-.31, q*.07, 1.0), **gt) for q in (-1, 1)]
kiste(.52, .06, .17, SCHWARZ(), (1.55, H_-.05, 2.30), b=.02, **g); kiste(.47, .02, .125, lack('#b41616', .3), (1.55, H_-.082, 2.30), b=.012, **g); text('ON AIR', .10, gluehen('#ffe2d6', 5), (1.55, H_-.096, 2.30), font=FETT, **g)
teppich(-.15, 3.85, .88, [(0, '#6d3358'), (.80, '#e9c05a'), (.825, '#6d3358'), (.93, '#8a4a72')], 'beere')
# Mikrofon mit Popschutz
MX, MY = -.35, 3.62
def mikro(x, y, h):
    s = STAHL(); d = SCHWARZ(); rohr(.15, .025, d, (x, y, .032), **g); rohr(.013, h-.25, s, (x, y, (h-.25)/2), **g, seg=14); stab((x, y, h-.28), (x, y+.02, h-.12), .011, s, **g)
    m = metall('#cfd2d6', .24); rohr(.034, .12, m, (x, y, h-.04), seg=32, **g); gi = frei('gitter', lambda: (lambda k: k.fertig(k.mix(k.ramp(k.math('SINE', k.math('MULTIPLY', k.n('SeparateXYZ').outputs[0], 1)), [(0, 0.), (1, 1.)]), '#b9bdc2', '#8a8e94'), .32, f0=(.6, .6, .6)))(N('gitter')))
    dreh([(.034, .02), (.040, .03), (.040, .10), (.034, .125), (.018, .138), (0, .141)], gi, (x, y, h), seg=32, **g); [schlauch([(x+.0405*math.cos(a), y+.0405*math.sin(a), h+z) for a in [i*2*PI/20 for i in range(20)]], .0022, m, 5, True, 1, **g) for z in (.03, .048, .066, .084, .102)]; rohr(.036, .008, GOLD(), (x, y, h+.022), seg=32, **g)
    for z in (-.09, .01): schlauch([(x+.075*math.cos(a), y+.075*math.sin(a), h+z) for a in [i*2*PI/24 for i in range(24)]], .005, d, 6, True, 1, **g)
    for i in range(6): a = i*PI/3; stab((x+.075*math.cos(a), y+.075*math.sin(a), h-.09), (x+.036*math.cos(a+.4), y+.036*math.sin(a+.4), h-.03), .002, d, 4, **g)
    M = Matrix.Translation((x, y-.17, h+.07)) @ Matrix.Rotation(PI/2, 4, 'X'); schlauch([(M @ Vector((.105*math.cos(a), .105*math.sin(a), 0))) for a in [i*2*PI/28 for i in range(28)]], .007, d, 8, True, 1, **g)
    schlauch([(x+.02, y+.0, h-.22), (x+.14, y-.05, h-.20), (x+.13, y-.15, h-.06), (x+.09, y-.17, h+.0)], .005, d, 6, **g)
    for i in range(13): v = -.09+i*.015; w = math.sqrt(max(0, .102**2-v*v)); kiste(2*w, .0012, .0012, STAHL(), (x, y-.17, h+.07+v), b=0, **g); kiste(.0012, .0012, 2*w, STAHL(), (x+v, y-.17, h+.07), b=0, **g)
    schlauch([(x, y+.03, h-.1), (x+.03, y+.10, h-.5), (x+.02, y+.05, .5), (x+.16, y+.18, .03), (x+.5, y+.5, .02), (x+.9, y+.55, .02), (x+1.4, y+.3, .02)], .007, d, 7, **g)
mikro(MX, MY, 1.38)
# Stehpult mit Schreibblock, Metronom, Kopfhoerer
PX, PY = .52, 3.95; dreibein(PX, PY, .98, SCHWARZ(), 'moeb', .26, .3); Mp = Matrix.Translation((PX, PY, 1.05)) @ Euler((.62, 0, -.42)).to_matrix().to_4x4(); gp = dict(gr='moeb', weit=Mp)
kiste(.52, .38, .02, nuss, (0, 0, 0), b=.008, **gp); kiste(.52, .03, .035, nuss, (0, -.18, .02), b=.006, **gp); kiste(.27, .30, .018, lack('#ffe37a', .8, .02, .02), (-.03, .01, .02), b=.003, **gp); kiste(.27, .035, .022, lack('#c03527', .5), (-.03, .15, .021), b=.004, **gp); [kiste(.235, .0016, .001, lack('#6a9cc8', .8), (-.03, .115-i*.024, .0296), b=0, **gp) for i in range(10)]; kiste(.0018, .26, .001, lack('#d8574a', .8), (-.12, 0, .0297), b=0, **gp); stab(Mp @ Vector((.03, -.02, .035)), Mp @ Vector((.15, .06, .035)), .005, lack('#f0a020', .4), 6, **g)
QX, QY = 1.08, 4.25; rohr(.17, .03, nuss, (QX, QY, .80), **g); rohr(.016, .78, SCHWARZ(), (QX, QY, .40), **g); rohr(.13, .02, SCHWARZ(), (QX, QY, .02), **g)
M_ = Matrix.Translation((QX, QY, .815)) @ Matrix.Rotation(-.35, 4, 'Z') @ Matrix.Scale(.26, 4); alt_ = {k: len(v) for k, v in teile.items()}; metronom(0, 0, 1, 0, 'moeb'); [o.data.transform(M_) for k_, v in teile.items() for o in v[alt_.get(k_, 0):]]; teile.setdefault(('moeb', 'fest'), []).extend(teile.pop(('moeb', 'pendel'), []))
def kopfhoerer(M, c):
    gk = dict(gr='moeb', weit=M); schlauch([(-.085, 0, -.10), (-.095, 0, .02), (0, 0, .10), (.095, 0, .02), (.085, 0, -.10)], .011, SCHWARZ(), 8, **gk); [(rohr(.045, .03, c, (q*.085, 0, -.11), (0, PI/2, 0), **gk), rohr(.04, .02, leder('#1d1b1d', '#2c2629'), (q*.065, 0, -.11), (0, PI/2, 0), **gk)) for q in (-1, 1)]
stab((KX0+.05, 3.75, 1.62), (KX0+.17, 3.75, 1.64), .009, MESSING(), **g); kopfhoerer(Matrix.Translation((KX0+.14, 3.75, 1.53)) @ Matrix.Rotation(PI/2, 4, 'Z'), lack('#d62f26', .3))
# ---------------- Mischpult
def vu(i, a):
    """Zeigerinstrument als Bild, a = Ausschlag 0..1"""
    from PIL import Image, ImageDraw, ImageFont
    f = f'{OUT}/vu{i}.png'; w, h = 480, 330; im = Image.new('RGB', (w, h), '#ffe9b4'); d = ImageDraw.Draw(im); cx, cy, r = w/2, h*1.02, h*.74; P = lambda t, q: (cx+q*math.cos(PI*(1-t)), cy-q*math.sin(PI*(1-t))); an = lambda v: .23+.54*v
    d.arc((cx-r, cy-r, cx+r, cy+r), 180+an(0)*180, 180+an(.72)*180, '#2a2018', 7); d.arc((cx-r, cy-r, cx+r, cy+r), 180+an(.72)*180, 180+an(1)*180, '#cf2a1a', 13)
    for v in range(11): d.line((*P(an(v/10), r), *P(an(v/10), r+(26 if v % 2 == 0 else 15))), '#cf2a1a' if v > 7 else '#2a2018', 5)
    d.text((cx, h*.66), 'VU', '#2a2018', ImageFont.truetype(FETT, 54), anchor='mm'); d.line((*P(an(a), 30), *P(an(a), r+12)), '#120c08', 7); d.rectangle((0, h-34, w, h), fill='#241c16'); im.save(f); return f
def leuchtbild(pfad, st=.32):
    def f():
        k = N('lb'); x = k.n('TexImage'); x.image = bpy.data.images.load(pfad); u = k.n('UVMap'); u.uv_map = 'bild'; k.l(u.outputs[0], x.inputs[0]); m = k.fertig(x.outputs[0], .5, f0=(.04,)*3); k.l(x.outputs[0], k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = st; m.cycles.emission_sampling = 'NONE'; return m
    return frei(('lb', pfad), f)
VU = [vu(i, a) for i, a in enumerate((.42, .58, .30, .66))]
def zeiger(w, h, p, i, rot=(PI/2, 0, 0), **k): flaeche(w, h, leuchtbild(VU[i % 4]), p, rot, fix=True, **k)
def knopf(p, r, c, **k): rohr(r, r*1.3, c, (p[0], p[1], p[2]+r*.65), r2=r*.86, seg=12, f=.0015, **k); kiste(r*.22, r*.95, .0016, lack('#fff6e4', .6), (p[0], p[1]+r*.35, p[2]+r*1.3+.0006), b=0, **k)
PUX, PUY, PUB = -.38, .98, 2.46; Wp = Matrix.Translation((PUX, PUY, 0)); gm = dict(gr='moeb', weit=Wp); neig = .20
stahlblau = lack('#4a5a6b', .42, .05, .2); dunkel = lack('#23262d', .5)
for q in (-1, 1): form([(-.62, 0), (.52, 0), (.52, 1.02), (.30, 1.02), (-.62, .80)], .07, nuss, (q*(PUB/2+.035)+.035, 0, 0), (PI/2, 0, PI/2), b=.012, **gm) if False else form([(-.62, 0), (.52, 0), (.52, 1.02), (.30, 1.02), (-.62, .80)], .07, nuss, (q*(PUB/2+.035)-.035, 0, 0), (PI/2, 0, PI/2), b=.012, **gm)
kiste(PUB, .04, .60, lack('#2b2f3a', .55), (0, -.40, .40), b=.01, **gm); kiste(PUB, .06, .05, nuss, (0, -.40, .10), b=.01, **gm); kiste(PUB, .5, .04, dunkel, (0, 0, .05), **gm)
schlauch([(-PUB/2, -.62, .79), (0, -.62, .79), (PUB/2, -.62, .79)], .052, leder('#3a1c12', '#5a2d1c'), 14, **gm); kiste(PUB, .10, .05, nuss, (0, -.58, .775), b=.012, **gm)
Mk = Wp @ Matrix.Translation((0, -.56, .80)) @ Matrix.Rotation(neig, 4, 'X'); gk = dict(gr='inst', weit=Mk); T_ = .92; kiste(PUB, T_, .04, stahlblau, (0, T_/2, -.02), b=.006, **gk)
FA = [lack(c, .35) for c in ('#d8473a', '#e9b93c', '#3f8fd0', '#e9e4da', '#4bb58a', '#e9e4da')]; weissk = lack('#f2ede2', .35); n = 24; w = PUB/n
for i in range(n):
    x = -PUB/2+w*(i+.5); mitte = 10 <= i < 14
    if mitte: continue
    kiste(.0025, T_-.03, .003, dunkel, (x+w/2, T_/2, .0012), b=0, **gk)
    for j in range(6): knopf((x, .40+j*.078, 0), .0145, FA[(j+(i//8)) % 6], **gk)
    [kiste(.017, .012, .008, gluehen(c, 3) if (i*7+j*3) % 5 < 2 else lack('#8e949c', .4), (x-.018+j*.036, .345, .004), b=.002, **gk) for j, c in enumerate(('#ffcf5a', '#7dff9a'))]
    kiste(.007, .25, .003, lack('#0c0c0e', .8), (x, .185, .001), b=0, **gk); y = .10+.16*(.5+.5*math.sin(i*1.3)*.8); kiste(.026, .046, .018, weissk if i % 5 else FA[0], (x, y, .010), b=.004, **gk); kiste(.026, .004, .002, dunkel, (x, y, .0195), b=0, **gk)
    [kiste(.012, .002, .001, weissk, (x-.022, .07+q*.0385, .001), b=0, **gk) for q in range(7)]
x0 = -PUB/2+w*12; kiste(w*4-.01, T_-.03, .006, dunkel, (x0, T_/2, .002), b=.002, **gk); knopf((x0, .62, .004), .055, ALU('#d6d9de'), **gk); [kiste(.034, .034, .012, gluehen(c, 3.2), (x0-.13+i*.052, .42, .010), b=.004, **gk) for i, c in enumerate(('#7dff9a', '#ffcf5a', '#ff4b34', '#7ad7ff', '#ffcf5a', '#ff8fd0'))]
for q in (-1, 1): kiste(.010, .27, .003, lack('#050506', .8), (x0+q*.05, .20, .006), b=0, **gk); kiste(.044, .062, .026, lack('#d8321f', .3), (x0+q*.05, .20+q*.03, .018), b=.006, **gk)
[knopf((x0+q*.13, .56+p*.09, .004), .018, FA[(p+q) % 6], **gk) for q in (-1, 1) for p in (0, 1, 2)]
Mb = Wp @ Matrix.Translation((0, .37, .985)) @ Matrix.Rotation(-.18, 4, 'X'); gb = dict(gr='inst', weit=Mb)          # Bruecke mit Zeigern
kiste(PUB+.02, .10, .215, dunkel, (0, .05, .11), b=.012, **gb); kiste(PUB+.06, .16, .03, nuss, (0, .06, .232), b=.008, **gb)
for i in range(10): x = (i-4.5)*.242; kiste(.206, .012, .150, SCHWARZ(), (x, -.004, .112), b=.004, **gb); zeiger(.190, .131, (x, -.0112, .112), i*3+i//4, **gb)
for q in (-1, 1): kiste(.0, .0, .0, dunkel, (0, 0, 0), b=0, **gb) if False else None
def box(x, y, z, b, t, h, rot, r1, r2, c='#1f1e22', **k):
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'); q = dict(gr='moeb', weit=M); kiste(b, t, h, holz('#3c2a20', '#1e130d', .4, .2) if b > .3 else lack(c, .4), (0, 0, h/2), b=.012, **q)
    for r, zz in ((r1, h*.36), (r2, h*.78)): dreh([(0, .010), (r*.32, .012), (r*.36, .0), (r*.80, .020), (r*.92, .026), (r*1.02, .012), (r*1.10, .012), (r*1.10, 0)][::-1], lack('#e6dfd0', .55) if b < .3 and r == r1 else lack('#2c2c30', .6), (0, -t/2, zz), (PI/2, 0, 0), seg=32, **q); schlauch([(r*1.06*math.cos(a), -t/2-.012, zz+r*1.06*math.sin(a)) for a in [i*2*PI/28 for i in range(28)]], .004, CHROM(), 6, True, 1, **q)
for q in (-1, 1): box(PUX+q*1.0, PUY+.44, 1.235, .21, .20, .32, -q*.28, .066, .034)
for x in (-1.92, 2.48): box(x, H_-.17, 1.42, .52, .32, .82, 0, .17, .075)
# ---------------- Produzentenstuhl (hier sitzt Wirbel)
SX, SY, SR, SZ = .72, -.42, -.12, .47
def stuhl(x, y, rot, z):
    q = dict(gr='inst', weit=Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z')); t = stoff('#1f8f80', '#176f63'); c = CHROM()
    for i in range(5): a = i*2*PI/5+.3; e = Vector((.25*math.cos(a), .25*math.sin(a), .075)); stab((0, 0, .10), e, .017, c, 10, r2=.012, **q); rohr(.026, .035, SCHWARZ(), (e.x, e.y, .028), (0, PI/2, a), seg=16, **q)
    rohr(.024, .24, SCHWARZ(), (0, 0, .20), **q); rohr(.014, .16, c, (0, 0, .36), **q); kiste(.24, .2, .025, SCHWARZ(), (0, 0, z-.105), **q)
    kissen(.50, .47, .11, t, (0, 0, z-.045), prall=.22, **q); kissen(.46, .11, .46, t, (0, .245, z+.36), (-.12, 0, 0), prall=.25, **q); schlauch([(0, .12, z-.10), (0, .30, z-.06), (0, .315, z+.2)], .018, c, 10, **q)
    for s in (-1, 1): schlauch([(s*.18, 0, z-.10), (s*.29, 0, z-.08), (s*.30, .02, z+.13)], .013, c, 8, **q); kissen(.07, .27, .045, leder('#1d1b1d', '#2c2629'), (s*.30, 0, z+.155), prall=.3, sub=2, **q)
stuhl(SX, SY, SR, SZ)
# ---------------- Racks
def rack(x, y, rot, hoch, folge):
    M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); q = dict(gr='moeb', weit=M); b, t = .60, .50
    for s in (-1, 1): kiste(hoch, t, .04, nuss, (s*(b/2+.02), 0, hoch/2+.03), (0, PI/2, 0), b=.01, **q)
    kiste(b+.10, t+.03, .045, nuss, (0, 0, hoch+.045), b=.012, **q); kiste(b, t, .04, nuss, (0, 0, .06), **q); kiste(b, .02, hoch, dunkel, (0, t/2-.02, hoch/2), **q); z = hoch
    for i, (art, col, h) in enumerate(folge):
        z -= h; c = lack(col, .38, .05, .1); F = dict(gr='moeb', weit=M @ Matrix.Translation((0, -t/2+.02, z+h/2+.02)) @ Matrix.Rotation(PI/2, 4, 'X')); kiste(b-.01, h-.008, .03, c, (0, 0, -.015), b=.004, **F); [kugel(.006, CHROM(), (s*.275, p*(h/2-.02), .002), sub=1, **F) for s in (-1, 1) for p in (-1, 1)]
        if art == 'vu': [knopf((s*.20, 0, 0), .026, SCHWARZ(), **F) for s in (-1, 1)]; kiste(.17, h*.74, .012, SCHWARZ(), (0, 0, .003), b=.003, **F); zeiger(.156, h*.64, (0, 0, .0095), i, (0, 0, 0), **F); [kugel(.007, gluehen('#ff5a3a', 7), (s*.115, h*.2, .004), sub=1, **F) for s in (1,)]
        elif art == 'regler': [knopf((-.225+j*.075, 0, 0), .023, FA[(i+j) % 5] if j % 2 else SCHWARZ(), **F) for j in range(7)]
        elif art == 'eq': [(kiste(.006, h*.62, .003, SCHWARZ(), (-.235+j*.0295, 0, .001), b=0, **F), kiste(.018, .012, .012, weissk, (-.235+j*.0295, h*.24*math.sin(j*.7+i), .006), b=.002, **F)) for j in range(17)]
        elif art == 'hall': kiste(.22, h*.5, .01, lack('#0d1a12', .3), (-.12, 0, .002), b=.002, **F); text('HALL 2.4s', .034, gluehen('#6dff8e', 4), (-.12, 0, .009), (0, 0, 0), font=FETT, tief=.001, **F); [kiste(.024, .018, .008, gluehen('#ffb84a', 3) if (j*3+k_) % 4 == 0 else lack('#7a7f88', .4), (.06+j*.036, -.018+k_*.036, .004), b=.002, **F) for j in range(6) for k_ in (0, 1)]
        elif art == 'steck':
            [rohr(.007, .004, MESSING(), (-.25+j*.0295, -.022+k_*.044, .001), seg=10, **F) for j in range(18) for k_ in (0, 1)]
            for j, (a, b_, cc) in enumerate(((1, 6, '#e03a2c'), (4, 10, '#f0bf3a'), (8, 15, '#2f86d0'), (12, 17, '#45b97c'))): xa, xb = -.25+a*.0295, -.25+b_*.0295; schlauch([(xa, .022, .005), (xa+.005, .015, .05), ((xa+xb)/2, -.06-.012*j, .075), (xb-.005, -.028, .05), (xb, -.022, .005)], .0045, lack(cc, .4), 6, **F)
    return M
FO = [('vu', '#c9ccd0', .13), ('vu', '#c9ccd0', .13), ('regler', '#24262b', .10), ('eq', '#2f3a48', .14), ('steck', '#1b1c20', .13), ('hall', '#24262b', .11), ('regler', '#7c93ab', .11), ('eq', '#1f2126', .14), ('vu', '#3d4450', .13)]
rack(-2.52, 1.62, .62, 1.20, FO); rack(2.62, 1.55, -1.10, 1.20, [FO[i] for i in (6, 3, 8, 4, 5, 0, 2, 7, 1)])
# Lampe auf dem rechten Rack, Pflanze auf dem linken
dreh([(0, 0), (.075, 0), (.07, .02), (.018, .035), (.014, .20), (0, .20)], MESSING(), (2.62, 1.55, 1.27), seg=28, **g); dreh([(.15, .16), (.085, .33)], gluehen('#ffb45c', 2.4), (2.62, 1.55, 1.27), seg=36, **g); lampe('POINT', (2.45, 1.40, 1.45), '#ffb870', 9, .1)
# ---------------- Bandmaschine
BX, BY, BR = 2.24, .26, -.86; Wb = Matrix.Translation((BX, BY, 0)) @ Matrix.Rotation(BR, 4, 'Z'); gw = dict(gr='inst', weit=Wb); grau = lack('#8f959d', .38, .06, .2); anth = lack('#34373e', .42)
kiste(.80, .56, .66, grau, (0, 0, .40), b=.02, **gw); kiste(.74, .02, .50, lack('#7a8089', .45), (0, -.285, .39), b=.006, **gw); [rohr(.03, .05, SCHWARZ(), (p*.34, s*.22, .035), (0, PI/2, 0), **gw) for p in (-1, 1) for s in (-1, 1)]
form([(-.30, .73), (.28, .73), (.28, .87), (.10, .87), (-.30, .78)], .80, anth, (-.40, 0, 0), (PI/2, 0, PI/2), b=.008, **gw)
Mc = Wb @ Matrix.Translation((0, -.10, .825)) @ Matrix.Rotation(.22, 4, 'X'); gc = dict(gr='inst', weit=Mc)
for i, c in enumerate(('#e9e4da', '#e9e4da', '#e9e4da', '#42c97a', '#e0382a', '#f0bf3a')): kiste(.078, .055, .022, lack(c, .35) if i not in (3, 4) else frei(('taste', c), lambda c=c: (lambda k: (k.b.inputs['Emission Color'].__setattr__('default_value', rgb(c)), k.b.inputs['Emission Strength'].__setattr__('default_value', .5), k.fertig(c, .35))[2])(N('taste'))), (-.27+i*.092, -.105, .012), b=.007, **gc)
[knopf((.32, -.10+q*.07, 0), .022, ALU('#d6d9de'), **gc) for q in (0, 1)]
Md = Wb @ Matrix.Translation((0, .10, .86)) @ Matrix.Rotation(-.10, 4, 'X'); gd = dict(gr='inst', weit=Md); kiste(.80, .16, .82, anth, (0, .09, .41), b=.016, **gd); kiste(.74, .012, .50, ALU('#a4a9b0'), (0, .006, .53), b=.005, **gd)
for q in (-1, 1): kiste(.27, .014, .19, SCHWARZ(), (q*.19, .006, .145), b=.005, **gd); zeiger(.248, .168, (q*.19, -.002, .145), q+2, **gd)
SPULEN = []
for i, q in enumerate((-1, 1)):
    p = Md @ Vector((q*.185, -.030, .59)); nn = (Md.to_3x3() @ Vector((0, -1, 0))).normalized(); T = 'spule1' if q < 0 else 'spule2'; gs = dict(gr='inst', teil=T, weit=Md @ Matrix.Translation((q*.185, -.012, .59)) @ Matrix.Rotation(PI/2, 4, 'X')); SPULEN.append([round(v, 4) for v in (p.x, p.z, -p.y, nn.x, nn.z, -nn.y)])
    rohr(.158, .004, ALU('#8d9299'), (0, 0, .002), seg=48, **gs); rohr(.118-i*.022, .018, lack('#4a2417', .35), (0, 0, .013), seg=48, **gs); al = ALU('#dfe2e6')
    dreh([(.128, .024), (.158, .024), (.159, .027), (.158, .030), (.128, .030), (.128, .024)], al, seg=48, **gs); dreh([(.0, .024), (.046, .024), (.047, .030), (.0, .030)], al, seg=36, **gs); rohr(.020, .016, SCHWARZ(), (0, 0, .034), seg=6, **gs)
    for k_ in range(3): a = k_*2*PI/3; kiste(.095, .030, .006, al, (.087*math.cos(a), .087*math.sin(a), .027), (0, 0, a), b=.002, **gs)
kiste(.20, .05, .085, ALU('#d0d4d9'), (0, -.02, .335), b=.012, **gd); [rohr(.014, .05, CHROM(), (q*.15, -.02, .36), (PI/2, 0, 0), **gd) for q in (-1, 1)]
for q in (-1, 1): stab(Md @ Vector((q*.29, -.024, .56)), Md @ Vector((q*.16, -.024, .36)), .0025, lack('#4a2417', .4), 5, gr='inst'); stab(Md @ Vector((q*.15, -.024, .347)), Md @ Vector((q*.09, -.042, .347)), .0025, lack('#4a2417', .4), 5, gr='inst')
# ---------------- Kabelwand links
KABEL = .40
def kabelrolle(y, z, c, r, n=6):
    x = -X+.10; q = dict(gr='inst'); st = lack(c, .42)
    stab((-X, y, z), (x+.10, y, z+.02), .010, MESSING(), **q); kugel(.016, MESSING(), (x+.10, y, z+.022), sub=2, **q)
    for i in range(n): d = .012*(i-n/2); schlauch([(x+.02+d+.010*math.sin(a*2+i), y+(r+.008*math.sin(i*2.1))*math.sin(a), z+.012-(r*1.5+.012*math.cos(i*1.7))*(1-math.cos(a))) for a in [j*2*PI/18 for j in range(18)]], .0085, st, 7, True, 2, **q)
    schlauch([(x+.045, y-.035, z-r*1.2), (x+.06, y+.0, z-r*1.25), (x+.045, y+.035, z-r*1.2)], .012, SCHWARZ(), 6, **q); e = (x+.03, y+r*.7, z-r*3.35); schlauch([(x+.02, y+r*.75, z-r*2.2), (x+.03, y+r*.85, z-r*2.8), e], .0085, st, 7, **q); rohr(.013, .06, CHROM(), (e[0], e[1], e[2]-.03), seg=12, **q)
kiste(1.55, .04, .14, nuss, (-X+.02, KABEL, 1.80), (0, 0, L_), b=.012, **g)
for i, (c, r) in enumerate((('#20222a', .115), ('#d8332a', .10), ('#2a78cf', .115), ('#f0bf3a', .10), ('#2f9e55', .11), ('#ee7f2c', .10))): kabelrolle(KABEL-.63+i*.255, 1.80, c, r)
schildchen('KABEL', -X+.03, KABEL, 2.02, .5, .15, lack('#ead9b8', .6), lack('#4a2410', .6), L_, tief=.02, s=.62)
schlauch([(-2.93, .55, .02), (-2.6, .35, .016), (-2.35, .62, .016), (-2.08, .32, .016), (-1.95, -.02, .016), (-2.25, -.22, .016), (-2.52, .02, .016), (-2.30, .28, .032), (-2.02, .12, .016), (-1.82, -.22, .016)], .011, lack('#e8468f', .4), 8, glatt=8, gr='boden'); rohr(.015, .07, CHROM(), (-1.80, -.255, .018), (PI/2, 0, .5), gr='boden')
# ---------------- Gemuetliches: Teppich, Sessel, Tischchen, Bilder, Gitarre, Pflanzen, Fenster
teppich(-.10, -.75, 1.62, [(0, '#1c5f78'), (.86, '#e3b84e'), (.885, '#1c5f78'), (.95, '#123f52')], 'studio')
sessel(-2.18, -1.25, .95, leder('#7c2a1e', '#a8402c'), kissen_=stoff('#d9a441', '#c98f2c')); rohr(.20, .03, nuss, (-1.52, -1.95, .50), **g); rohr(.022, .48, nuss, (-1.52, -1.95, .25), **g); rohr(.15, .025, nuss, (-1.52, -1.95, .015), **g)
dreh([(0, .0), (.036, 0), (.04, .09), (.035, .09), (.031, .072), (0, .072)], lack('#f4efe4', .25), (-1.55, -1.93, .516), seg=28, **g); schlauch([(-1.515, -1.93, .585), (-1.485, -1.93, .575), (-1.49, -1.93, .545), (-1.517, -1.93, .537)], .006, lack('#f4efe4', .25), 7, **g); kiste(.17, .12, .02, lack('#c9462a', .6), (-1.47, -2.03, .525), (0, 0, .4), b=.004, **g)
for y, c in ((-.95, '#f0bf58'), (-1.62, '#d9dce0'), (-2.29, '#f0bf58')):
    kiste(.56, .035, .68, SCHWARZ(), (X-.02, y, 1.68), (0, 0, R_), b=.01, **g); kiste(.49, .01, .61, lack('#f3ead6', .6), (X-.04, y, 1.68), (0, 0, R_), b=.002, **g); rohr(.17, .012, metall(c, .26), (X-.052, y, 1.75), (0, -PI/2, 0), seg=44, **g); [schlauch([(X-.060, y+r*math.cos(a), 1.75+r*math.sin(a)) for a in [i*2*PI/32 for i in range(32)]], .0014, metall('#a87a30' if c[1] == 'f' else '#8b9099', .4), 4, True, 1, **g) for r in (.09, .115, .14)]; rohr(.05, .014, lack('#c23a22', .5), (X-.054, y, 1.75), (0, -PI/2, 0), **g); kiste(.26, .008, .055, MESSING(), (X-.048, y, 1.45), (0, 0, R_), b=.002, **g)
def ampel(x, y, z, seed):
    rr = random.Random(seed); topf(x, y, .15, .17, 'moeb', lack('#c65a2e', .6)); T = teile[('moeb', 'fest')][-2:]; [o.data.transform(Matrix.Translation((0, 0, z))) for o in T]
    for i in range(3): a = i*2*PI/3+.4; stab((x+.15*math.cos(a), y+.15*math.sin(a), z+.15), (x, y, H-.02), .004, stoff('#efe3c8'), 5, **g)
    m = frei('ranke', lambda: (lambda k: k.fertig(k.var(k.ramp(k.noise(k.loc((1, 6, 1)), 5, 3), [(.3, '#2c6e33'), (.7, '#5fae48')]), .5, .03), .45, f0=(.04,)*3))(N('ranke')))
    for i in range(11):
        a = i*2.4; L = .28+.45*rr.random(); P = [Vector((x+math.cos(a)*r, y+math.sin(a)*r, z+zz)) for r, zz in ((.08, .17), (.17, .20), (.21, .06), (.20+.03*rr.random(), -L*.5), (.19+.05*rr.random(), -L))]; schlauch(P, .004, m, 5, glatt=3, **g)
        for j in range(9): t = j/8*3.99; k_ = int(t); p = P[k_].lerp(P[min(4, k_+1)], t-k_); b_ = rr.random()*6.3; bm = bmesh.new(); s = .032+.016*rr.random(); v = [bm.verts.new(c_) for c_ in ((0, 0, 0), (s*.7, s*.55, .006), (s*1.7, 0, -.012), (s*.7, -s*.55, .006))]; bm.faces.new(v); setze(bm, m, p, (rr.uniform(-.4, .4), rr.uniform(.1, .9), b_), **g)
ampel(-2.25, -.35+.9, 1.95, 2) if False else ampel(-1.95, 1.0, 2.05, 2); ampel(2.05, .95, 2.05, 5)
# Akustikgitarre rechts
def akustik(x, y, z, rot):
    M = Matrix.LocRotScale(Vector((x, y, z)), Euler((PI/2, 0, rot)), Vector((1, 1, 1))); q = dict(gr='moeb', weit=M); P = []
    for i in range(40): t = i/40*2*PI; v = -.20+.24*math.sin(t)*1.0; r = 1; P.append(((.175+.035*(-math.sin(t))-.045*math.exp(-((math.sin(t)-.25)/.28)**2))*math.cos(t)*1.0, .245*math.sin(t)))
    form(P, .09, lack('#c8641f', .18, .05, .3), b=.010, **q); rohr(.045, .004, lack('#1c0f08', .8), (0, .06, .0915), seg=32, **q); kiste(.05, .56, .02, holz('#4a2a18', '#24130a', .4), (0, .40, .094), b=.004, **q); form([(-.03, .66), (.03, .66), (.045, .83), (-.045, .83)], .018, nuss, (0, 0, .085), b=.004, **q); kiste(.13, .022, .014, nuss, (0, -.10, .097), b=.004, **q); [stab((-.02+i*.008, -.10, .106), (-.02+i*.008, .70, .108), .0009, CHROM(), 4, **q) for i in range(6)]; [kugel(.011, CHROM(), (s*.055, .69+j*.045, .094), sub=1, **q) for s in (-1, 1) for j in range(3)]
akustik(X-.03, -2.98, 1.50, R_)
def aussicht():
    k = N('aussicht'); q = k.n('NewGeometry'); s = k.n('SeparateXYZ'); k.l(q.outputs['Position'], s.inputs[0]); c = k.ramp(k.math('DIVIDE', k.math('ADD', s.outputs[2], k.math('MULTIPLY', k.noise(q.outputs['Position'], 2.2, 3), .5)), 2.8), [(.38, '#55702e'), (.52, '#b98a3c'), (.62, '#ffb668'), (.8, '#d9b7c8'), (.98, '#8fa7d6')]); m = k.fertig('#000000', 1, f0=(0,)*3); k.l(c, k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = 1.3; m.cycles.emission_sampling = 'NONE'; return m
fy = -1.9+2.5-2.5; fy = H_-1.90-.0; fy = .6-0-0; FY = (H_-(H_+1.35)+H_-(H_+2.45))/2; hw = holz('#efe0c4', '#cdb48c', .5, .12); fg = dict(gr='wand', weit=Matrix.Translation((-X, FY, 1.525)) @ Matrix.Rotation(L_, 4, 'Z')); flaeche(1.3, 1.25, frei('aussicht', aussicht), (0, .10, 0), (PI/2, 0, 0), nx=2, ny=2, **fg)
for q in (-1, 1): kiste(1.2, .12, .08, hw, (q*.56, .0, 0), (0, PI/2, 0), b=.01, **fg); kiste(1.24, .12, .08, hw, (0, 0, q*.53), b=.01, **fg)
kiste(1.08, .03, .035, hw, (0, .03, 0), (0, PI/2, 0), **fg); kiste(1.1, .03, .035, hw, (0, .03, .1), **fg); kiste(1.34, .22, .045, hw, (0, -.06, -.58), b=.01, **fg)
# Leuchtschrift, Diffusor
text('PRODUCER', .20, gluehen('#ff7fc8', 5), ((FEN[0]+FEN[1])/2, H_-.06, 2.23), font=FETT, tief=.012, **g); kiste(1.62, .02, .24, lack('#2a1630', .4), ((FEN[0]+FEN[1])/2, H_-.03, 2.23), b=.01, **g); lampe('POINT', (-.35, H_-.30, 2.25), '#ff7fc8', 7, .15)
for i in range(24): h_ = .10+.22*R.random(); kiste(.082, .05+.10*R.random(), h_, holz('#c79152', '#8a5a2c', .5, .5), (-1.35+i*.0866, H_-.06, 2.42+h_/2), b=.005, **g)
tuer(0, V_, PI, 1.0, 2.05, lack('#6a2f7c', .38), rund=True, rahmen=nuss); schildchen('STUDIO', 0, V_+.13, 2.38, .85, .2, nuss, gluehen('#ff9fd6', 2), PI, s=.6)
BU = ['#ffd596', '#ff8fd0', '#7fe6dc']; lichterkette((-X+.06, .55, H-.16), (X-.06, .55, H-.16), 17, .09, lichter=4, W=2.0, farben=BU); lichterkette((-X+.06, -2.2, H-.16), (X-.06, -2.2, H-.16), 17, .09, lichter=4, W=2.0, farben=BU); lichterkette((-X+.06, -4.4, H-.16), (X-.06, -4.4, H-.16), 17, .09, lichter=4, W=2.0, farben=BU); lichterkette((-X+.08, H_-.1, H-.14), (X-.08, H_-.1, H-.14), 17, .06, lichter=4, W=1.6, farben=BU)
# ---------------- Licht
lampe('AREA', (-.1, -1.6, H-.25), '#ffdcb4', 78, 2.0, (0, -.6, 0)); lampe('AREA', (0, -4.2, H-.25), '#ffdcb4', 50, 1.8, (0, -3.8, 0)); lampe('AREA', (PUX, .55, H-.22), '#ffd9a6', 46, 1.4, (PUX, 1.0, .8)); lampe('AREA', (-.1, 3.8, KH-.06), '#ffe0b4', 44, .8, (-.1, 3.8, 0)); lampe('POINT', (1.55, H_-.35, 2.25), '#ff4a34', 3, .1)
lampe('AREA', (-X+.12, FY, 1.55), '#ffd0a0', 22, 1.0, (0, FY, 1.0)); lampe('SPOT', (1.6, -1.4, H-.25), '#ffe2ba', 60, .12, (BX, BY, 1.1), spot_size=.9, spot_blend=.8); lampe('SPOT', (-1.7, -1.4, H-.25), '#ffe2ba', 40, .12, (-X, KABEL, 1.5), spot_size=1.0, spot_blend=.8)
himmel('#ffe6cc', .16)
# Achtung: 'moeb' wird bei jedem Lauf minimal anders abgewickelt. studio.bin und studio_moeb muessen aus demselben Lauf sein (studio_moeb.npz vorher loeschen)
KARTEN = {'boden': (2048, 20), 'wand': (4096, 14), 'moeb': (4096, 14), 'inst': (4096, 14)}
for o in teile[('wand', 'glas')]: o.visible_shadow = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
if MODUS == 'probe':
    for o in teile[('wand', 'glas')]: o.hide_render = True
    W_ = os.environ.get('SICHT', '123')
    if '1' in W_: probe('s1', (0, -5.3, 1.5), (0, .6, .84), 860, 600, 12, 56)
    if '6' in W_: probe('s6', (0, -5.3, 1.5), (0, .6, .84), 390, 664, 12, 84)
    if '2' in W_: probe('s2', (.1, -.55, 1.45), (-.4, 2.4, .95), 700, 600, 10, 70)
    if '3' in W_: probe('s3', (.9, -.75, 1.4), (2.5, .3, .95), 560, 600, 10, 60)
    if '4' in W_: probe('s4', (-1.1, -.6, 1.45), (-2.9, .6, 1.2), 560, 600, 10, 66)
    if '5' in W_: probe('s5', (.35, 2.85, 1.5), (-.1, 4.2, 1.1), 700, 600, 10, 78)
else:
    gl_ = teile.pop(('wand', 'glas')); G = fuege(); auswahl(gl_); bpy.ops.object.join(); gl_ = bpy.context.view_layer.objects.active; gl_.name = 'wand.glas'; gl_.hide_render = True
    log('Flaechen', {k: sum(len(o.data.polygons) for o in L) for k, L in G.items()}); os.path.exists(f'{OUT}/studio_env.npz') or panorama('studio_env', (0, -.6, 1.35), 256, 96); [abwickeln(L) for L in G.values()]
    ausgabe({**G, 'glas': [gl_]}, 'studio', {'birnen': [[round(a, 3), round(c, 3), round(-b, 3), *[round(v, 2) for v in rgb(f)[:3]]] for a, b, c, f in BIRNEN], 'spulen': SPULEN, 'raum': [-X, 0, -KY1, X, H, -V_], 'karten': list(G)})
    for g_, L in G.items(): px, spp = KARTEN[g_]; os.path.exists(f'{OUT}/studio_{g_}.npz') or speicher(entrausche(backe(L, 'studio_'+g_, px, spp, 5)), 'studio_'+g_)
