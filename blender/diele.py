"""Hauptraum: Blockhuette, warm beleuchtet. Tuer bei y=-5.2, Rueckwand y=7.0. Hinten liegt das Buero als Kammer unterm Dach"""
from durchblick import *
neu(); X, V_, H_, TR, FI = 3.9, -5.2, 7.0, 2.75, 4.82   # halbe Breite, vorn, hinten, Traufe, First
KY, KZ = 4.5, 2.92                                      # Vorderwand der Buerokammer und ihre Unterseite
TREPPE = (-1.9, 2.95, .68); EINSTIEG = -.75             # Oeffnung zum Keller: Mitte und Radius; Winkel der obersten Stufe
LUKE = (2.70, 3.60, 4.95, 5.95)                         # Oeffnung zum Buero
HOF, STUDIO, NOTEN = .75, 2.55, .75                     # Mitte der Tueren
RUDI = 4.4                                              # links hinter der Treppe
bohle = BOHLE(); balken = BALKEN(); diele = DIELE(); fuge = lack('#1a0f08', .95, .01)
def aussicht():
    k = N('aussicht'); g = k.n('NewGeometry'); s = k.n('SeparateXYZ'); k.l(g.outputs['Position'], s.inputs[0]); n = k.noise(g.outputs['Position'], 2.2, 3); z = k.math('ADD', s.outputs[2], k.math('MULTIPLY', k.math('SUBTRACT', n, .5), .8))
    c = k.ramp(k.math('DIVIDE', z, 2.6), [(.28, '#7d9a3a'), (.44, '#a9b04a'), (.56, '#f3c069'), (.72, '#ffe2a6'), (.95, '#d5e6ea')]); k.fertig('#000000', 1, f0=(.0,)*3); k.l(c, k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = 1.7; k.m.cycles.emission_sampling = 'NONE'; return k.m
AUS = frei('aussicht', aussicht)
# ---- Boden aus einzelnen Dielen
o = decke_mit_loch(-X, X, V_, H_, -.012, TREPPE, fuge, 'boden'); o.data.flip_normals()
def brett_ausser_loch(x, a, b):
    """Diele von a nach b; wo die Kellertreppe hinuntergeht, bleibt frei"""
    halb = math.sqrt(max(0, TREPPE[2]**2-(x-TREPPE[0])**2)); unten, oben = TREPPE[1]-halb, TREPPE[1]+halb
    for p, q in ((a, b),) if not halb or b < unten or a > oben else ((a, min(b, unten)), (max(a, oben), b)):
        if q-p > .05: ohne_unten(kiste(q-p-.005, .194, .03, diele, (x, (p+q)/2, -.015+R.uniform(-.0012, .0012)), (0, 0, PI/2), b=.004, gr='boden'))
for i in range(round(2*X/.2)):
    y = V_+R.random()*1.4-1.4; x = -X+.1+i*.2
    while y < H_: l = 1.6+R.random()*1.8; brett_ausser_loch(x, max(y, V_), min(y+l, H_)); y += l
# ---- Blockwaende: halbe Staemme mit Aussparungen
def stamm(p, q, r, gr='wand'):
    """halber Stamm von p nach q, gewoelbte Seite nach innen (links der Laufrichtung)"""
    p, q = Vector(p), Vector(q); L = (q-p).length; n = max(1, int(L/.45)); bm = bmesh.new(); s = R.random()*99; V = []
    for i in range(n+1):
        rr = r*(1+.05*noise.noise(Vector((s+i*.4, 0, 0)))); d = .012*noise.noise(Vector((s, i*.5, 3))); V.append([bm.verts.new((i*L/n, math.cos(a)*rr*.62+d, math.sin(a)*rr)) for a in [(-PI/2)*1.05+j*PI*1.05/8 for j in range(9)]])
    for i in range(n):
        for j in range(8): bm.faces.new((V[i][j], V[i+1][j], V[i+1][j+1], V[i][j+1]))
    f = bm.faces.new([v for v in V[0]]); g = bm.faces.new([v for v in V[-1]][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    kante(setze(bm, bohle, p, (0, 0, math.atan2(q.y-p.y, q.x-p.x)), gr=gr), 50)
def wand(p, q, hoehe, loecher, giebel=None):
    """loecher = [(von, bis, z0, z1)] entlang der Wand"""
    p, q = Vector((*p, 0)), Vector((*q, 0)); L = (q-p).length; e = (q-p)/L; r = .13; z = r
    while z-r < hoehe:
        a, b = 0., L
        if giebel and z > TR: h = min(L/2, (FI-z)/(FI-TR)*L/2+.22); a, b = L/2-h, L/2+h
        st = [(a, b)]
        for l0, l1, z0, z1 in loecher:
            if z0-.02 < z < z1+.02: st = [t for s0, s1 in st for t in ((s0, min(s1, l0)), (max(s0, l1), s1)) if t[1]-t[0] > .03]
        for s0, s1 in st: stamm(p+e*s0+Vector((0, 0, z)), p+e*s1+Vector((0, 0, z)), r+.004)
        z += 2*r
    n = Vector((-e.y, e.x, 0)); M = p+(q-p)/2-n*.02
    flaeche(L, hoehe, fuge, M+Vector((0, 0, hoehe/2)), (PI/2, 0, math.atan2(e.y, e.x)), gr='wand') if not loecher and not giebel else None
wl = H_-V_
# links (Laufrichtung so, dass innen links liegt): von hinten nach vorn
F1 = (1.5, 2.5, .95, 2.15)     # Fenster vorn, gemessen von der Tuer aus
wand((-X, H_), (-X, V_), TR, [(H_-NOTEN-.55, H_-NOTEN+.55, 0, 2.18), (H_+2.5, H_+3.6, .95, 2.15)])
wand((X, V_), (X, H_), TR, [(STUDIO-.5-V_, STUDIO+.5-V_, 0, 2.18), (-3.0-V_, -1.9-V_, .95, 2.15), (.1-V_, 1.0-V_, .95, 2.15)])
wand((X, H_), (-X, H_), KZ, [(X-HOF-.5, X-HOF+.5, 0, 2.16)])
wand((-X, V_), (X, V_), FI, [(X-.62, X+.62, 0, 2.3), (.7, 1.6, 1.0, 2.1), (2*X-1.6, 2*X-.7, 1.0, 2.1)], True)
def fenster(x, y, rot, b, z0, z1):
    M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); g = dict(gr='wand', weit=M); h = z1-z0; m = holz('#e8d3b0', '#c5a578', .5, .15); zm = (z0+z1)/2
    flaeche(b+.5, h+.5, AUS, (0, .16, zm), (PI/2, 0, 0), nx=2, ny=2, **g)
    for q in (-1, 1): kiste(h+.12, .16, .09, m, (q*(b/2+.02), .01, zm), (0, PI/2, 0), **g)
    kiste(b+.2, .17, .09, m, (0, .01, z1+.03), **g); kiste(b+.28, .26, .05, m, (0, -.05, z0-.03), **g); kiste(h, .035, .035, m, (0, .05, zm), (0, PI/2, 0), **g); kiste(b, .035, .035, m, (0, .05, zm), **g)
    st = stoff('#c8512a', '#b04020', web=160)      # Vorhaenge
    for q in (-1, 1):
        bm = bmesh.new(); nx, ny = 22, 10; w = b*.30; V = [[bm.verts.new((q*(b/2+.10-w*i/nx*(1-.42*math.sin(PI*min(1, (1-j/ny)*1.5))*.9)), -.10-.028*math.sin(i*1.9+j*.12), z0-.10+(h+.24)*j/ny)) for i in range(nx+1)] for j in range(ny+1)]
        for j in range(ny):
            for i in range(nx): bm.faces.new((V[j][i], V[j][i+1], V[j+1][i+1], V[j+1][i]))
        setze(bm, st, **g); bm2 = teile[('wand', 'fest')][-1].data; q > 0 and bm2.flip_normals()
    p = M @ Vector((-b/2-.2, -.10, z1+.15)); q = M @ Vector((b/2+.2, -.10, z1+.15)); stab(p, q, .013, MESSING(), gr='wand'); kugel(.028, MESSING(), p, gr='wand', sub=2); kugel(.028, MESSING(), q, gr='wand', sub=2)
fenster(-X-.03, -3.05, L_, 1.1, .95, 2.15); fenster(X+.03, -2.45, R_, 1.1, .95, 2.15); fenster(X+.03, .55, R_, .9, .95, 2.15)
fenster(-2.15, V_-.03, V0, .9, 1.0, 2.1); fenster(2.15, V_-.03, V0, .9, 1.0, 2.1)
tuer(-X, NOTEN, L_, 1.0, 2.1, lack('#efe3cb', .4), glas=True); flaeche(1.2, 2.2, AUS, (-X-.14, NOTEN, 1.1), (PI/2, 0, L_), nx=2, ny=3, gr='wand')
tuer(X, STUDIO, R_, .92, 2.1, lack('#1f6a4c', .38), rund=True, knauf=-1); tuer(HOF, H_, H0, .92, 2.08, lack('#2c7a3e', .38), rund=True)
kiste(1.4, .03, 2.5, fuge, (HOF, H_+.09, 1.1), gr='wand'); kiste(.03, 1.4, 2.5, fuge, (X+.09, STUDIO, 1.1), gr='wand')      # sonst scheint es hell unter den Tueren durch
tuer(0, V_, V0, 1.16, 2.2, lack('#c74d14', .32), rund=True, rahmen=lack('#1c6b5c', .4), teil='haustuer', aussicht=AUS)
# ---- Dach: Bretter, Sparren, Zangen
tief = KY+.10-V_; br = DACHBRETT(); dl = math.hypot(X+.2, (FI-TR)*(X+.2)/X); w = math.atan2(FI-TR, X)
for s in (-1, 1):
    n = 24
    for i in range(n):
        t = (i+.5)/n; bx = s*(X+.2)*(1-t); bz = FI-(FI-TR)/X*abs(bx)+.02; ohne = kiste(tief, dl/n+.004, .03, br, (0, 0, 0), b=0, gr='decke')
        me = ohne.data; me.transform(Matrix.Translation((bx, (KY+.10+V_)/2, bz)) @ Matrix.Rotation(s*w, 4, 'Y') @ Matrix.Rotation(PI/2, 4, 'Z')); bm = bmesh.new(); bm.from_mesh(me); bm.normal_update(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z > -.3], context='FACES'); bm.to_mesh(me); bm.free()
kiste(tief, .16, .22, balken, (0, (KY+.10+V_)/2, FI-.10), (0, 0, PI/2), b=.02, gr='decke')
BY = [-3.9, -1.9, .1, 2.1]
for y in BY:
    for s in (-1, 1): kiste(dl-.1, .13, .16, balken, (s*(X+.1)/2, y, (FI+TR)/2-.09), (0, s*w, 0), b=.018, gr='decke')
    kiste(2*X, .16, .2, balken, (0, y, TR+.06), b=.025, gr='decke'); kiste(FI-TR-.2, .12, .12, balken, (0, y, (FI+TR)/2), (0, PI/2, 0), b=.015, gr='decke')
    for s in (-1, 1): stab((s*.75, y, TR+.12), (s*.06, y, TR+.85), .045, balken, 8, gr='decke')
# ---- Buerokammer: Decke ueber dem hinteren Teil, Vorderwand mit Fenster, dahinter die Stube
def feld(x0, x1, y0, y1, m, d, gr):
    """Bretter laengs von x0 nach x1 unter der Kammer"""
    n = round((y1-y0)/.2); [kiste(x1-x0, (y1-y0)/n-.004, d, m, ((x0+x1)/2, y0+(y1-y0)*(i+.5)/n, KZ+d/2), b=.003, seg=1, gr=gr) for i in range(n)]
for p in ((-X, LUKE[0], KY, H_), (LUKE[1], X, KY, H_), (LUKE[0], LUKE[1], KY, LUKE[2]), (LUKE[0], LUKE[1], LUKE[3], H_)): feld(*p, br, .03, 'decke'); flaeche(p[1]-p[0], p[3]-p[2], fuge, ((p[0]+p[1])/2, (p[2]+p[3])/2, KZ+.035), (PI, 0, 0), gr='decke')
for q in (-1, 1): kiste(H_-KY, .22, .26, balken, (q*(X-.02), (H_+KY)/2, KZ-.09), (0, 0, PI/2), b=.02, gr='decke')
for y in (KY+.02, H_-.30): kiste(2*X, .18, .22, balken, (0, y, KZ-.10), b=.025, gr='decke')
FB, FU, FO = 1.7, KZ+.30, KZ+1.12                       # Fenster der Kammer: Breite, unten, oben
tafel = holz('#b98a5c', '#6e4a2c', .6, .3); nb = round(2*X/.17)
for i in range(nb):
    x = -X+(i+.5)*2*X/nb; dach = FI-(FI-TR)*abs(x)/X+.10
    for z0, z1 in ((KZ, FU), (FO, dach)) if abs(x) < FB/2 else ((KZ, dach),):
        if z1-z0 > .03: kiste(2*X/nb-.006, .05, z1-z0, tafel, (x, KY+.05, (z0+z1)/2), b=.006, seg=1, gr='decke')
gruen = lack('#1f8a7a', .4); [kiste(FO-FU+.10, .09, .07, gruen, (q*FB/2, KY+.01, (FU+FO)/2), (0, PI/2, 0), gr='decke') for q in (-1, 1)]; [kiste(FB+.14, .10, .07, gruen, (0, KY+.005, z), gr='decke') for z in (FU, FO)]; [kiste(FO-FU, .04, .035, gruen, (q*FB/6, KY+.02, (FU+FO)/2), (0, PI/2, 0), gr='decke') for q in (-1, 1)]
schildchen('BÜRO', 0, KY-.02, KZ+.15, .74, .20, lack('#e8a33a', .4), lack('#4a2410', .6), 0, s=.62, gr='decke')
buero_von_unten(-1.25, X-.06, KY+.10, H_-.05, KZ+.08, LUKE)
for x, y in ((-X+.08, H_-.08), (X-.08, H_-.08), (-X+.08, V_+.08), (X-.08, V_+.08)): rohr(.15, TR+.2, bohle, (x, y, TR/2), gr='wand', seg=20)
# ---- Uebungsplatz (Pad vor Spiegel) links, Schlagzeug rechts; beide so weit hinten und innen, dass man sie vom Eingang aus auch auf einem hochkant gehaltenen Handy sieht
SN, ST = Vector((1, 0, 0)), Vector((0, 1, 0)); PADv = Vector((-1.65, -1.05, 0)); SP = PADv-SN*1.50-ST*.25; HOC = PADv+SN*.62; STA = PADv+ST*.60; PAD, SET = (PADv.x, PADv.y), (1.5, -.9); SB, SH, SZ = .92, 1.72, 1.02
# ---- Teppiche, weit auseinander
teppich(*PAD, .92, [(0, '#d9683a'), (.80, '#f2d9b0'), (.84, '#c4512a'), (.93, '#f2d9b0'), (.96, '#a83f1f')], 'koralle')
teppich(*SET, 1.16, [(0, '#1f8073'), (.72, '#f0dcb4'), (.75, '#196a60'), (.88, '#f0dcb4'), (.91, '#12574f')], 'petrol')
teppich(.35, 2.35, 1.25, [(0, '#e0a13c'), (.14, '#1f8a7a'), (.30, '#ead2a0'), (.40, '#c9462a'), (.58, '#e0a13c'), (.68, '#ead2a0'), (.76, '#1f8a7a'), (.90, '#a8341f')], 'bunt')
teppich(-2.25, 5.45, .95, [(0, '#8a3a2a'), (.6, '#d9b888'), (.66, '#6f2c22'), (.9, '#d9b888'), (.94, '#5a231c')], 'ofen')
# ---- Instrumente
notenbild(f'{OUT}/noten.png'); notenbild(f'{OUT}/noten2.png', 'Groove')
uebungspad(*PAD, .72, dreh_=PI/2); notenstaender(STA.x, STA.y, 1.02, .15, f'{OUT}/noten.png'); schlagzeug(*SET, -.38)
dreibein(HOC.x, HOC.y, .44, STAHL(), 'inst', .24, a0=.5); kissen(.36, .36, .09, leder('#7e3517', '#a5502a'), (HOC.x, HOC.y, .49), prall=.35, gr='inst', sub=3)
def spiegel():
    """Standspiegel im Holzrahmen; die Glasflaeche zeichnet das Web (js/spiegel.js)"""
    M = Matrix.Translation(SP) @ Matrix.Rotation(math.atan2(SN.y, SN.x)+PI/2, 4, 'Z'); g = dict(gr='moeb', weit=M); m = holz('#a5683a', '#53301a', .42); o = lack('#1f8a7a', .4)
    kiste(SB+.06, .02, SH+.06, lack('#1a1512', .9, .01), (0, .022, SZ), **g)
    for q in (-1, 1): kiste(SH+.20, .055, .10, m, (q*(SB/2+.045), 0, SZ), (0, PI/2, 0), b=.014, **g); kiste(.10, .50, .07, m, (q*(SB/2+.045), .02, .035), b=.016, **g); kiste(SH+.02, .012, .018, MESSING(), (q*(SB/2+.004), -.028, SZ), (0, PI/2, 0), b=.003, **g); stab((q*(SB/2+.045), .24, .06), (q*(SB/2+.045), .03, .72), .018, m, 8, **g)
    kiste(SB+.24, .06, .12, m, (0, 0, SZ+SH/2+.05), b=.018, **g); kiste(SB+.19, .055, .10, m, (0, 0, SZ-SH/2-.045), b=.014, **g)
    for q in (-1, 1): kiste(SB, .012, .018, MESSING(), (0, -.028, SZ+q*(SH/2+.004)), b=.003, **g)
spiegel()
pm = metronom(2.05, 6.35, 1.5, -.12)
# ---- Wendeltreppe in den Keller, in der Mitte die Rutschstange
kx, ky, kr = TREPPE; dreh([(kr, -.02), (kr, .035), (kr+.02, .05), (kr+.10, .05), (kr+.12, .035), (kr+.12, 0)], holz('#8f5a30', '#4b2a14', .45), (kx, ky, 0), seg=72, gr='moeb'); umdrehen('moeb')
rohr(.028, FI-.3+2.9, metall('#e0a94a', .14), (kx, ky, (FI-.3-2.9)/2), gr='moeb', seg=20); gelaender(kx, ky, kr+.06, .04, EINSTIEG, 'moeb'); keller_von_oben(kx, ky, kr, EINSTIEG)
sx, sy = kx+(kr+.14)*math.cos(EINSTIEG-.72), ky+(kr+.14)*math.sin(EINSTIEG-.72); rohr(.015, .75, CHROM(), (sx, sy, .375), gr='moeb', seg=12); rohr(.11, .02, GUSS(), (sx, sy, .01), gr='moeb'); schildchen('KELLER', sx, sy-.02, .82, .46, .21, lack('#d99a1f', .4), lack('#2b1a0c', .6), .12, unter='Proberaum')
# ---- Ofenecke
ox, oy = -2.95, 6.2; W = Matrix.Translation((ox, oy, 0)) @ Matrix.Rotation(.62, 4, 'Z'); g = dict(gr='moeb', weit=W); gu = GUSS()
kiste(1.35, 1.2, .05, lack('#5d5450', .8, .03, .6), (0, .05, .025), b=.015, **g)
for p in ((-1, -1), (1, -1), (1, 1), (-1, 1)): rohr(.035, .16, gu, (p[0]*.28, p[1]*.2, .12), r2=.05, **g)
kiste(.76, .58, .07, gu, (0, 0, .23), b=.02, **g); kiste(.80, .62, .06, gu, (0, 0, 1.08), b=.02, **g); kiste(.66, .02, .78, gu, (0, .24, .66), **g)
for q in (-1, 1): kiste(.03, .5, .78, gu, (q*.32, 0, .66), **g)
for a in ((-.27, .10, .72), (.27, .10, .72)): kiste(a[1], .03, a[2], gu, (a[0], -.245, .66), **g)
kiste(.5, .03, .14, gu, (0, -.245, .33), **g); kiste(.5, .03, .12, gu, (0, -.245, .97), **g); kiste(.62, .48, .02, lack('#3a1c0e', 1, .01), (0, 0, .32), **g)
for q, r_, a in ((-.10, .05, .25), (.09, .055, -.3), (0, .045, .1)): rohr(r_, .42, holz('#5b341a', '#1e0f07', .9), (q, .02, .38 if q else .47), (PI/2-.0, 0, a+PI/2), seg=14, **g)
for i in range(14): kugel(.03, gluehen('#ff5a14', 5), (R.uniform(-.2, .2), R.uniform(-.16, .1), .34), sub=1, **g)
kugel(.022, MESSING(), (.24, -.28, .66), **g); rohr(.085, 1.85, gu, (0, .08, 2.0), seg=24, **g); [rohr(.095, .05, gu, (0, .08, z), seg=24, **g) for z in (1.14, 1.9)]; rohr(.16, .03, gu, (0, .08, KZ-.02), seg=32, **g)
FEUER = W @ Vector((0, -.05, .36)); lampe('POINT', W @ Vector((0, -.12, .62)), '#ff8a3a', 34, .12); lampe('POINT', W @ Vector((0, -.62, .55)), '#ff8a3a', 22, .15)
def korb(x, y, r, h):
    m = holz('#c79150', '#8a5a28', .8, .4)
    for i in range(9): dreh([(r*(.8+.022*i)+.014*math.cos(a), i*h/9+.02+.02*math.sin(a)) for a in [j*PI/4 for j in range(9)]], m, (x, y, 0), seg=28, gr='moeb')
    for i in range(6): a = i*1.05; stab((x+.08*math.cos(a), y+.08*math.sin(a), .06), (x+.17*math.cos(a), y+.17*math.sin(a), h+.2+.05*(i % 3)), .048, holz('#7b5331', '#3c2413', .9, .4), 10, gr='moeb')
    schlauch([(x-r, y, h-.02), (x-r*.8, y, h+.26), (x, y, h+.38), (x+r*.8, y, h+.26), (x+r, y, h-.02)], .016, m, 8, gr='moeb')
korb(-1.95, 6.45, .24, .32)
sessel(-1.25, 5.35, -.75, leder('#7e3517', '#a5502a'), kissen_=stoff('#d9a441', '#c98f2c'), sc=1.0)
rohr(.24, .03, holz('#8f5a30', '#4b2a14', .4), (-1.40, 6.40, .5), gr='moeb', seg=32); [stab((-1.40, 6.40, .48), (-1.40+.18*math.cos(a), 6.40+.18*math.sin(a), 0), .015, holz('#6a4022', '#3a2110', .5), 8, gr='moeb') for a in (0, 2.1, 4.2)]
dreh([(0, 0), (.034, 0), (.038, .085), (.034, .085), (.03, .01), (0, .01)][:4], lack('#2a8f84', .2), (-1.43, 6.35, .516), seg=24, gr='moeb')
# Trommel, auf der die Katze schlaeft (die Katze selbst: katze.py), Pflanzen
trommel((-.15, 4.55, .19), .29, .34, (0, 0, 0), 'moeb', 8, lack('#a33a18', .25)); kissen(.50, .46, .07, stoff('#1f8a7a', '#176b5f'), (-.15, 4.55, .385), prall=.2, gr='moeb')
blattpflanze(3.42, 6.5, 1.2, 16, seed=3); blattpflanze(-3.4, -4.6, 1.0, 14, l=.36, seed=5); blattpflanze(3.45, -4.55, 1.25, 16, seed=8)
# Regal mit Trophaeen und "Home Sweet Groove"
kiste(1.3, .24, .045, holz('#8f5a30', '#4b2a14', .45), (-1.05, H_-.24, 1.72), gr='moeb'); [kiste(.04, .2, .16, holz('#8f5a30', '#4b2a14', .45), (q, H_-.2, 1.62), gr='moeb') for q in (-1.53, -.57)]
for q, s_ in ((-1.43, 1), (-1.05, 1.25), (-.68, .9)): dreh([(0, 0), (.05*s_, 0), (.05*s_, .03*s_), (.014*s_, .05*s_), (.012*s_, .11*s_), (.05*s_, .15*s_), (.066*s_, .24*s_), (.06*s_, .24*s_), (.044*s_, .155*s_), (0, .14*s_)], GOLD(), (q, H_-.24, 1.745), seg=28, gr='moeb')
schildchen('Home Sweet Groove', -1.05, H_-.13, 2.38, 1.25, .34, holz('#ead9b8', '#c8ae82', .7, .1), lack('#8f3516', .6), s=.36)
schildchen('NOTENWERKSTATT', -X+.13, NOTEN, 2.45, 1.05, .2, holz('#ead9b8', '#c8ae82', .7, .1), lack('#1c6b5c', .6), L_, s=.48); schildchen('PAUSENHOF', HOF, H_-.13, 2.42, 1.0, .2, lack('#23713a', .5), lack('#f3e6c8', .6), 0, s=.5)
schildchen('STUDIO', X-.13, STUDIO, 2.45, .8, .24, lack('#2a123a', .3), gluehen('#ff5fb8', 5), R_, s=.62); lampe('POINT', (X-.4, STUDIO, 2.35), '#ff5fb8', 5, .1)
# Garderobe
GY = 4.05
kiste(.9, .05, .12, holz('#8f5a30', '#4b2a14', .5), (X-.14, GY, 1.75), (0, 0, PI/2), gr='moeb'); [stab((X-.16, GY+q, 1.75), (X-.27, GY+q, 1.79), .012, MESSING(), 8, gr='moeb') for q in (-.32, 0, .32)]
for q, c, l in ((.32, '#1f8a7a', .85), (0, '#c9462a', .62)):
    bm = bmesh.new(); n = 26; V = [[bm.verts.new((-.21-.035*math.sin(i/n*PI*5+j*.2)-.02*math.sin(PI*i/n), (i/n-.5)*(.13+.16*(j/8)**.6), 1.80-l*j/8)) for i in range(n+1)] for j in range(9)]
    for j in range(8):
        for i in range(n): bm.faces.new((V[j][i], V[j+1][i], V[j+1][i+1], V[j][i+1]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.02); setze(bm, stoff(c, web=110), (X, GY+q, 0), gr='moeb')
schlauch([(X-.24, GY-.32-.10, 1.62), (X-.24, GY-.32-.11, 1.76), (X-.24, GY-.32, 1.84), (X-.24, GY-.32+.11, 1.76), (X-.24, GY-.32+.10, 1.62)], .014, SCHWARZ(), 8, gr='moeb'); [kissen(.09, .05, .12, leder('#1d1b1d', '#2c2629'), (X-.24, GY-.32+q*.10, 1.60), (0, 0, 0), gr='moeb', sub=2) for q in (-1, 1)]
# Rudi, der Elchkopf (aus Holz geschnitzt)
def rudi(x, y, z, rot):
    g = dict(gr='moeb', weit=Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')); f = holz('#8a5128', '#5a3016', .7, .1, 1); rohr(.24, .04, holz('#6a4022', '#3a2110', .5), (0, 0, 0), (PI/2, 0, 0), seg=40, **g)
    kugel(.16, f, (0, -.16, .02), (.8, 1.0, 1.05), 4, **g); kugel(.12, f, (0, -.33, -.06), (.85, 1.15, .85), 4, **g); kugel(.052, lack('#d0201a', .12, .06), (0, -.47, -.03), **g)
    for q in (-1, 1):
        kugel(.02, lack('#120c08', .08, .06), (q*.09, -.27, .09), **g); kugel(.06, f, (q*.17, -.10, .10), (1.3, .4, .7), 3, (0, q*-.5, 0), **g); a = holz('#d6b98c', '#a5855a', .6, .1)
        schlauch([(q*.07, -.12, .15), (q*.20, -.13, .27), (q*.34, -.15, .33), (q*.43, -.17, .50)], .02, a, 8, radien=[.024, .022, .018, .006], **g); [schlauch([p, (p[0]+q*.02, p[1]-.03, p[2]+.17)], .012, a, 6, radien=[.015, .004], **g) for p in ((q*.20, -.13, .27), (q*.31, -.145, .315))]
gR = dict(gr='moeb', weit=Matrix.Translation((-X+.12, RUDI, 1.56)) @ Matrix.Rotation(L_, 4, 'Z'))      # Tafel fuer Rudi
for i in range(6): kiste(.192, .035, 1.42, holz('#a9713f', '#6f4422', .8, .12), (-.49+i*.196, 0, 0), **gR)
for q in (-1, 1): kiste(.09, .06, 1.50, lack('#1f6b4a', .4), (q*.62, -.01, 0), **gR); kiste(1.33, .065, .09, lack('#1f6b4a', .4), (0, -.012, q*.74), **gR)
rudi(-X+.17, RUDI, 1.74, L_); schildchen('RUDI', -X+.17, RUDI, 1.10, .46, .17, lack('#e8a33a', .4), lack('#4a2410', .6), L_, tief=.02, s=.58)
# Bilder / Plakate
for x, y, rot, c, t in ((X-.13, -.75, R_, '#d99a1f', 'GROOVE'), (X-.13, -4.1, R_, '#1f8a7a', 'BEAT'), (-X+.13, -.62, L_, '#c9462a', 'ROCK')): schildchen(t, x, y, 1.65, .5, .68, lack(c, .55), lack('#fff0d2', .6), rot, tief=.02, s=.2)
# Leiter ins Buero, hinten rechts in der Ecke
lx = (LUKE[0]+LUKE[1])/2; leiter(Vector((lx, LUKE[2]-.42, 0)), Vector((lx, LUKE[2]+.22, KZ+.75)), balken, 'moeb', .50); schildchen('BÜRO', lx, LUKE[2]-.36, 1.02, .56, .20, lack('#e8a33a', .4), lack('#4a2410', .6), 0, s=.62)
# ---- Lichterketten und Lampen
lichterkette((-X+.1, -4.0, TR+.05), (X-.1, -1.8, TR+.05), 13, .35, lichter=4, W=3.4); lichterkette((X-.1, -4.0, TR+.05), (-X+.1, -1.8, TR+.05), 13, .35, lichter=4, W=3.4)
lichterkette((-X+.1, .1, TR+.05), (X-.1, 2.1, TR+.05), 13, .32, lichter=4, W=3.4); lichterkette((X-.1, .1, TR+.05), (-X+.1, 2.1, TR+.05), 13, .32, lichter=4, W=3.4)
lichterkette((-X+.1, KY+.45, KZ-.10), (LUKE[0]-.15, H_-.55, KZ-.10), 11, .16, lichter=3, W=5); lichterkette((-X+.1, H_-.55, KZ-.10), (LUKE[0]-.15, KY+.45, KZ-.10), 11, .16, lichter=3, W=5)
def wandlampe(x, y, rot):
    M = Matrix.Translation((x, y, 1.75)) @ Matrix.Rotation(rot, 4, 'Z'); g = dict(gr='moeb', weit=M); rohr(.05, .02, MESSING(), (0, 0, 0), (PI/2, 0, 0), **g); schlauch([(0, -.01, 0), (0, -.12, -.03), (0, -.15, .06)], .01, MESSING(), 8, **g)
    dreh([(.10, .05), (.055, .22)], gluehen('#ffcf8a', 2.0), (0, -.15, 0), seg=28, **g); p = M @ Vector((0, -.19, .14)); lampe('POINT', p+(M.to_3x3() @ Vector((0, -.12, 0))), '#ffc587', 10, .09); GLIMM.append(tuple(p))
GLIMM = []
for a in ((-X+.13, 2.3, L_), (X-.13, -3.6, R_), (X-.13, 1.55, R_), (-X+.13, -1.75, L_), (HOF-.78, H_-.13, 0), (HOF+.72, H_-.13, 0), (X-.13, 5.3, R_)): wandlampe(*a)
# Sonne von links vorn durch die Fenster, Himmel
lampe('SUN', (0, 0, 9), '#ffdcb0', 10, .012).rotation_euler = (Vector((.86, .40, -.40))).to_track_quat('-Z', 'Y').to_euler()
for x, y, r, b in ((-X-.13, -3.05, L_, 1.1), (X+.13, -2.45, R_, 1.1), (X+.13, .55, R_, .9), (-X-.13, NOTEN, L_, 1.0)):
    n = Vector((1 if r > 0 else -1, 0, 0)); lampe('AREA', Vector((x, y, 1.6))+n*.12, '#fff0dc', 34, b, Vector((x, y, 1.5))+n)
himmel('#ffeedd', .16)
for o in teile[('wand', 'fest')]:           # Aussicht laesst die Sonne durch
    if o.data.materials[0] == AUS: o.visible_shadow = False
AUSo = [o for o in teile[('wand', 'fest')] if o.data.materials[0] == AUS]
for o in AUSo: teile[('wand', 'fest')].remove(o); teile.setdefault(('wand', 'aus'), []).append(o)
if MODUS == 'probe':
    SICHT = {'1': ((0, -4.72, 1.5), (0, 0, 1.02), 960, 640, 80), '2': ((.2, 1.2, 1.55), (.6, 6.5, 1.1), 900, 620, 72), '3': ((-1.35, .1, 1.7), (-2.45, 1.5, -1.2), 640, 640, 66), '4': ((3.0, 4.15, 1.5), (3.15, 5.6, 3.4), 640, 640, 66), '5': ((-.5, 1.6, 1.5), (-3.6, 4.2, 1.1), 640, 640, 70), '6': ((0, -4.72, 1.5), (0, 0, 1.02), 390, 664, 82)}
    for n in os.environ.get('SICHT', '1'): von, nach, b_, h_, wi = SICHT[n]; probe('d'+n, von, nach, b_, h_, 12, wi)
else:
    G = fuege()
    for g in G.values():
        for o in g:
            if o.name == 'wand.aus': o.visible_shadow = False
    log('Flaechen', {g: sum(len(o.data.polygons) for o in L) for g, L in G.items()})
    PX = {'boden': (2048, 40), 'wand': (4096, 28), 'decke': (2048, 20), 'moeb': (4096, 14), 'inst': (2048, 24), 'blick': (2048, 24)}
    panorama('diele_env', (0, .2, 1.5), 256, 96)
    for g, L in G.items(): abwickeln(L); log('abgewickelt', g)
    ausgabe(G, 'diele', {'birnen': [[round(a, 3), round(c, 3), round(-b, 3)] for a, b, c, f in BIRNEN], 'glimm': [[round(a, 3), round(c, 3), round(-b, 3)] for a, b, c in GLIMM], 'feuer': [FEUER.x, FEUER.z, -FEUER.y], 'pendel': [pm[0].x, pm[0].z, -pm[0].y, pm[1].x, pm[1].z, -pm[1].y], 'raum': [-X, 0, -H_, X, FI-.4, -V_], 'karten': list(G), 'spiegel': [SP.x+SN.x*.012, SZ, -(SP.y+SN.y*.012), SN.x, 0, -SN.y, SB, SH]})
    for g, L in G.items(): px, spp = PX[g]; os.path.exists(f'{OUT}/diele_{g}.npz') or speicher(entrausche(backe(L, 'diele_'+g, px, spp, 5)), 'diele_'+g)
