"""Vor dem Haus, goldene Stunde. Haustuer bei (0, 0), Besucher kommt von -y"""
from moebel import *
MODUS = sys.argv[1] if len(sys.argv) > 1 else 'probe'
neu(); BASIS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SONNE = Vector((-.62, -.66, .42)).normalized()
gruen = [lack(c, .62, .035, .45) for c in ('#2a6a5a', '#235b4e', '#33766a', '#1f5146')]; rahmen = lack('#23655a', .4); eiche = holz('#8a5c38', '#4a2c17', .6); weiss = lack('#f2ede2', .4); putzm = putz('#e9dcc0', .6)
def ziegel_f():
    k = N('ziegel'); a = k.noise(k.loc(), 14, 5, .7); r = k.attr('rnd').outputs['Fac']; c = k.ramp(r, [(0., '#74402f'), (.3, '#8f4e38'), (.6, '#a05d44'), (.85, '#7f4331'), (1., '#b57e5e')]); c = k.mix(k.ramp(a, [(.35, .5), (.6, 0.)]), c, k.mix(1, c, '#7a6257', 'MULTIPLY')); return k.fertig(c, .85, k.noise(k.loc(), 60, 5, .7), .6, .008, (.025,)*3)
ZIEGEL = frei('ziegel', ziegel_f); MOERTEL = putz('#b7a690', .8)
def wiese_f():
    k = N('wiese'); p = k.n('NewGeometry').outputs['Position']; a = k.noise(p, .5, 4); b = k.noise(p, 30, 5, .75); c = k.ramp(a, [(.3, '#4a6b22'), (.5, '#5f8230'), (.7, '#7c9a3c')]); c = k.mix(k.ramp(b, [(.35, .75), (.6, 0.)]), c, '#2f4716'); return k.fertig(c, 1, b, .8, .05, (.0,)*3)
WIESE = frei('wiese', wiese_f)
wk = lambda a, b, x: (lambda t: t*t*(3-2*t))(min(1, max(0, (x-a)/(b-a))))
def weg_x(y): return .85*math.sin((y+1.0)*.42)*wk(-1.2, -5, y)*(1)+0
wk = lambda a, b, x: (lambda t: t*t*(3-2*t))(min(1, max(0, (x-a)/(b-a))))
def gel(x, y): return .10*noise.noise(Vector((x*.22, y*.22, 0)))*wk(.9, 3, abs(x-weg_x(y)))*wk(-.5, -2.5, y if y < 0 else -9)+.55*wk(6.5, 16, abs(x))*wk(.2, 1.2, abs(x)/6)
flaeche(34, 30, WIESE, (0, -4, 0), nx=68, ny=60, hoehe=lambda x, y: gel(x, y-4), gr='boden'); boden_o = teile[('boden', 'fest')][-1]
# Weg aus Natursteinplatten in Kies
bm = bmesh.new(); V2 = []
for i in range(61): y = -.25-15.5*i/60; b = .85+.05*math.sin(i*.9); V2.append([bm.verts.new((weg_x(y)+q*b, y, .012+(-.03 if abs(q) == 1 else .012))) for q in (-1, -.8, 0, .8, 1)])
for i in range(60): [bm.faces.new((V2[i][j], V2[i+1][j], V2[i+1][j+1], V2[i][j+1])) for j in range(4)]
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); kies = frei('kies', lambda: (lambda k: k.fertig(k.mix(k.ramp(k.noise(k.loc(), 70, 4, .8), [(.35, .7), (.62, 0.)]), '#d8c39c', '#8b7350'), .95, k.noise(k.loc(), 70, 4, .8), .9, .02, (.02,)*3))(N('kies'))); o = setze(bm, kies, gr='weg'); sum(p.normal.z for p in o.data.polygons) < 0 and o.data.flip_normals()
stein = frei('stein', lambda: (lambda k: k.fertig(k.var(k.mix(k.ramp(k.noise(k.loc(), 5, 6, .7), [(.35, .55), (.65, 0.)]), '#d9c3a0', '#a58a68'), .3, .01), .72, k.noise(k.loc(), 16, 6, .7), .55, .02, (.035,)*3))(N('stein')))
y = -.55; reihe = 0
while y > -15.2:
    h = R.uniform(.34, .5); n = 3 if reihe % 2 else 4; ws = [R.uniform(.8, 1.25) for _ in range(n)]; s = sum(ws); x = -.78
    for w in ws:
        b = 1.56*w/s; m = 11; pts = []
        for i in range(m): a = i*2*PI/m+.2; r = 1/max(abs(math.cos(a))**3+abs(math.sin(a))**3, .3)**(1/3); pts.append((r*math.cos(a)*(b/2-.022)*R.uniform(.92, 1.02), r*math.sin(a)*(h/2-.022)*R.uniform(.9, 1.02)))
        ohne_unten(form(pts, .045, stein, (weg_x(y-h/2)+x+b/2, y-h/2, .0+R.uniform(0, .008)), (R.uniform(-.012, .012), R.uniform(-.012, .012), 0), b=.014, gr='weg')); x += b
    y -= h; reihe += 1
# ---- Mauerwerk: jeder Ziegel einzeln
def mauer(x0, x1, z0, z1, y_, loecher, spitz=None):
    flaeche(x1-x0, z1-z0, MOERTEL, ((x0+x1)/2, y_+.014, (z0+z1)/2), (PI/2, 0, 0), gr='haus') if not loecher else None
    for (a, b, c, d) in teilen(x0, x1, z0, z1, loecher): flaeche(b-a, d-c, MOERTEL, ((a+b)/2, y_+.014, (c+d)/2), (PI/2, 0, 0), gr='haus')
    z = z0; r = 0; bh, bb = .078, .245
    while z < z1-.03:
        x = x0-(bb/2 if r % 2 else 0)
        while x < x1:
            a, b = max(x, x0), min(x+bb, x1); st = [(a, b)]
            for l0, l1, m0, m1 in loecher:
                if m0-.02 < z+bh/2 < m1+.02: st = [t for s0, s1 in st for t in ((s0, min(s1, l0)), (max(s0, l1), s1)) if t[1]-t[0] > .03]
            for a, b in st:
                if b-a > .03:
                    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(b-a-.011, .04, bh-.011), verts=bm.verts); bmesh.ops.bevel(bm, geom=[e for e in bm.edges if all(v.co.y < 0 for v in e.verts)], offset=.004, segments=1, affect='EDGES'); bm.normal_update(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.y > .5], context='FACES'); setze(bm, ZIEGEL, ((a+b)/2, y_+R.uniform(-.004, .003), z+bh/2), gr='haus')
            x += bb
        z += bh; r += 1
def teilen(x0, x1, z0, z1, L):
    zs = sorted({z0, z1, *[z for l in L for z in l[2:]]}); out = []
    for c, d in zip(zs, zs[1:]):
        xs = [x0]; [xs.extend((l[0], l[1])) for l in sorted(L) if l[2] < (c+d)/2 < l[3]]; xs.append(x1); out += [(a, b, c, d) for a, b in zip(xs[::2], xs[1::2]) if b > a]
    return out
def schindeln(o, u, v, breite, laenge, farben=gruen, w=.21, reihe=.17, gr='dach', grenze=None):
    """o = Mitte der Traufe, u = quer, v = dachaufwaerts; grenze(t) = (links, rechts) bei Hoehe t"""
    o, u, v = Vector(o), Vector(u).normalized(), Vector(v).normalized(); n = u.cross(v); M0 = Matrix((u, v, n)).transposed().to_4x4(); k = int(laenge/reihe)+1
    ecken = [(*(lambda g: (g[0], t))(grenze(t) if grenze else (-breite/2, breite/2)), ) for t in (0, laenge)]; bm = bmesh.new(); g0, g1 = (grenze(0), grenze(laenge*.999)) if grenze else ((-breite/2, breite/2),)*2; bm.faces.new([bm.verts.new(q) for q in ((g0[0], 0, 0), (g0[1], 0, 0), (g1[1]+.001, laenge, 0), (g1[0]-.001, laenge, 0))]); setze(bm, gruen[3], gr=gr, weit=Matrix.Translation(o-n*.0) @ M0)
    for i in range(k):
        t = i*reihe; a, b = grenze(min(t+reihe*.5, laenge)) if grenze else (-breite/2, breite/2); m = max(1, round((b-a)/w)); q = (b-a)/m
        for j in range(m):
            x = a+q*(j+.5)+(q*.0); h = reihe*1.5; h = min(h, laenge-t+.05); r = q/2-.004; pts = [(-r, h), (-r, r*.72)]+[(r*math.cos(c_), r*.72-r*.72*math.sin(c_)) for c_ in [PI-PI*e/6 for e in range(1, 6)]]+[(r, r*.72), (r, h)]
            bm = bmesh.new(); f = bm.faces.new([bm.verts.new((*p, 0)) for p in pts]); e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, .016), verts=[z for z in e['geom'] if isinstance(z, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -.5 or f.normal.y > .8], context='FACES')
            W = Matrix.Translation(o) @ M0 @ Matrix.Translation((x+(.0 if i % 2 else 0), t-.02, .012)) @ Matrix.Rotation(-.105+R.uniform(-.012, .012), 4, 'X') @ Matrix.Translation((0, 0, .02)); setze(bm, R.choice(farben), (0, 0, 0), (0, 0, R.uniform(-.015, .015)), gr=gr, glatt=False, weit=W)
def fensterli(x, y, z, b, h, rot=0, gr='haus', kasten=True, tief=.10):   # tief = wie weit die Scheibe hinter der Wandflaeche liegt
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'); g = dict(gr=gr, weit=M); kiste(b, .02, h, INNEN, (0, tief, 0), b=0, **g)
    for q in (-1, 1): kiste(h+.16, .16, .09, rahmen, (q*(b/2+.03), -.005, 0), (0, PI/2, 0), b=.012, **g); kiste(h+.02, .05, .05, rahmen, (q*(b/2-.02), tief-.05, 0), (0, PI/2, 0), b=.008, **g)
    kiste(b+.24, .18, .11, rahmen, (0, -.015, h/2+.05), b=.015, **g); kiste(b+.28, .26, .07, rahmen, (0, -.05, -h/2-.04), b=.012, **g); kiste(h, .04, .035, rahmen, (0, tief-.05, 0), (0, PI/2, 0), b=.006, **g); [kiste(b, .04, .03, rahmen, (0, tief-.05, z_*h), b=.006, **g) for z_ in (.12,)]
    flaeche(b, h, GLAS(), (0, tief-.025, 0), (PI/2, 0, 0), gr=gr, teil='glas', weit=M)
    if kasten: BLUMEN.append((M @ Vector((0, -.22, -h/2+.02)), b)); kiste(b+.16, .22, .19, holz('#a8703f', '#6a3f1e', .6), (0, -.21, -h/2-.10), b=.015, **g)
BLUMEN = []; GLAS = lambda: frei('glas', lambda: N('glas').fertig('#000000', .04, f0=(.06,)*3))
def innen_f():
    k = N('innen'); p = k.n('NewGeometry').outputs['Position']; a = k.noise(p, 2.2, 2); c = k.ramp(a, [(.3, '#e8963a'), (.55, '#ffc873'), (.7, '#ffe6ae')]); k.fertig('#000000', 1, f0=(0,)*3); k.l(c, k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = 1.7; k.m.cycles.emission_sampling = 'NONE'; return k.m
INNEN = frei('innen', innen_f)
# ---- Haupthaus
W2, TR = 2.55, 4.75; L_ = [(-.62, .62, 0, 2.28), (-2.02, -1.12, .85, 2.15), (1.12, 2.02, .85, 2.15), (-2.02, -1.12, 3.0, 4.25), (1.12, 2.02, 3.0, 4.25)]
mauer(-W2, W2, .28, TR, 0, L_); kiste(2*W2+.12, .2, .30, stein, (-W2/2-.33+.0, .03, .14), b=.02, gr='haus') if False else None
for x0, x1 in ((-W2-.05, -.70), (.70, W2+.05)):
    x = x0
    while x < x1-.05: b = min(R.uniform(.32, .55), x1-x); kiste(b-.012, .2, .28, stein, (x+b/2, .0, .15), b=.018, gr='haus'); x += b
for q in (-1, 1):
    flaeche(5, TR, frei('zs', lambda: ziegelwand()), (q*W2, 2.5, TR/2), (PI/2, 0, q*PI/2), gr='haus') if False else flaeche(5, TR, lack('#93452c', .85), (q*W2, 2.5, TR/2), (PI/2, 0, q*PI/2), gr='haus')
    for i in range(30): kiste(.30 if i % 2 else .2, .06, .15, stein, (q*(W2-(.13 if i % 2 else .08)), -.012, .37+i*.156), b=.01, gr='haus') if .37+i*.156 < TR-.05 else None
for l in L_[1:]: fensterli((l[0]+l[1])/2, 0, (l[2]+l[3])/2, l[1]-l[0]-.1, l[3]-l[2]-.12, kasten=l[2] > 2)
# Dach: steile, geschwungene Front mit rundem Fenster
UB = .42; HO = 4.5; schr = 1.5; tl = math.hypot(HO, schr); rnd = (2.05, .40)
def front(t): h = (W2+UB)*(1-t/tl)**1.12; return (-h, h)
schindeln((0, -UB, TR-.08), (1, 0, 0), (0, schr, HO), 0, tl, grenze=front); vv = Vector((0, schr, HO)).normalized(); nn = Vector((1, 0, 0)).cross(vv)
for q in (-1, 1):
    P = [Vector((q*(front(t)[1]+.02), -UB, TR-.08))+vv*t+nn*.03 for t in [tl*i/10 for i in range(11)]]; schlauch(P, .06, lack('#175a4b', .45), 8, gr='dach')
    n_ = 26
    A_ = Vector((q*(W2+UB), -UB, TR-.08)); B_ = Vector((0, schr-UB, TR-.08+HO)); C_ = Vector((q*(W2+UB), 5, TR-.08)); D_ = Vector((0, 5, TR-.08+HO)); bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in ((A_, C_, D_, B_) if q > 0 else (B_, D_, C_, A_))]); setze(bm, gruen[1], gr='dach', glatt=False)
kiste(2*(W2+UB)-.05, .10, .16, rahmen, (0, -UB+.02, TR-.12), b=.02, gr='haus'); flaeche(2*(W2+UB), UB+.1, weiss, (0, -UB/2, TR-.05), (PI, 0, 0), gr='haus')
pr = Vector((0, -UB, TR-.08))+vv*rnd[0]+nn*.06; Mr = Matrix.Translation(pr) @ Matrix((Vector((1, 0, 0)), vv, nn)).transposed().to_4x4(); dreh([(.33, -.05), (.44, -.05), (.46, .06), (.40, .10), (.33, .06)], rahmen, seg=48, gr='haus', weit=Mr); rohr(.34, .02, INNEN, seg=40, pos=(0, 0, .0), gr='haus', weit=Mr); [kiste(.68, .035, .04, rahmen, (0, 0, .04), (0, 0, a), b=.006, gr='haus', weit=Mr) for a in (0, PI/2)]
kugel(.10, rahmen, (0, schr-UB, TR+HO), gr='haus', sub=2)
# Schornstein
mauer(1.15, 1.85, 6.6, 8.9, 1.5, []); kiste(.70, .6, 2.3, ZIEGEL, (1.5, 1.85, 7.75), gr='haus', b=.01); kiste(.86, .82, .14, stein, (1.5, 1.82, 8.95), gr='haus', b=.02); [rohr(.11, .3, lack('#a8502c', .7), (1.5+q*.18, 1.8, 9.15), gr='haus', seg=20) for q in (-1, 1)]
# Tuer mit Vordach
tuer(0, .02, 0, 1.12, 2.16, lack('#c9541a', .34), gr='haus', rund=True, rahmen=rahmen, teil='haustuer', aussicht=INNEN); kiste(1.7, .75, .16, stein, (0, -.42, .06), b=.03, gr='haus'); kiste(1.35, .42, .12, stein, (0, -.22, .20), b=.03, gr='haus')
flaeche(1.12, 2.2, INNEN, (0, .30, 1.15), (PI/2, 0, 0), gr='haus')
for q in (-1, 1):
    schindeln((q*.98 if False else q*.49, -.42, 2.46) if False else (q*1.0, -.38, 2.42), (0, -q, 0), (-q, 0, .62), .95, 1.17, gr='dach', w=.19, reihe=.15); stab((q*.80, -.02, 1.95), (q*.80, -.62, 2.46), .04, eiche, 8, gr='haus'); kiste(.09, .72, .09, eiche, (q*.80, -.36, 2.50), b=.012, gr='haus')
form([(-.92, 0), (.92, 0), (0, .60)], .05, eiche, (0, -.78, 2.47), (PI/2, 0, 0), b=.008, gr='haus'); logo(.17, lack('#fff0d2', .5), (0, -.838, 2.66), gr='haus', tief=.01)
def laterne(x, y, z): g = dict(gr='haus'); schlauch([(x, y+.02, z+.28), (x, y-.12, z+.34), (x, y-.18, z+.24)], .012, GUSS(), 8, **g); dreh([(.10, .20), (.03, .27), (0, .29)], GUSS(), (x, y-.18, z), seg=6, **g); [stab((x+.075*math.cos(a), y-.18+.075*math.sin(a), z), (x+.085*math.cos(a), y-.18+.085*math.sin(a), z+.2), .007, GUSS(), 6, **g) for a in [i*PI/3 for i in range(6)]]; rohr(.08, .02, GUSS(), (x, y-.18, z), seg=6, **g); kugel(.045, gluehen('#ffd596', 10), (x, y-.18, z+.10), sub=2, **g); lampe('POINT', (x, y-.34, z+.1), '#ffbe70', 14, .06); BIRNEN.append((x, y-.18, z+.1, GLUT))
laterne(-.92, -.02, 1.70); laterne(.92, -.02, 1.70)
# ---- Turm links
tx, ty, tr = -3.15, .25, .88; th = 5.0; rohr(tr, th, putzm, (tx, ty, th/2), seg=64, gr='haus'); [rohr(tr+.05, .13, stein, (tx, ty, z), seg=64, gr='haus') for z in (.12, 2.55, th-.05)]
for i in range(15):                              # Kegeldach
    t = i/15; r0 = (tr+.32)*(1-t)**1.05+.02; m = max(5, round(2*PI*r0/.2)); z0 = th+3.0*t; r1 = (tr+.32)*(1-(i+1.5)/15)**1.05+.02 if i < 13 else .02
    for j in range(m):
        a = (j+(i % 2)*.5)*2*PI/m
        if math.sin(a) > .55: continue
        w = 2*r0*math.tan(PI/m)-.008; h = 3.0/15*1.55; bm = bmesh.new(); r_ = w/2; pts = [(-r_*.85, h), (-r_, r_*.6), (-r_*.6, r_*.12), (0, 0), (r_*.6, r_*.12), (r_, r_*.6), (r_*.85, h)]; f = bm.faces.new([bm.verts.new((*p, 0)) for p in pts]); e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, .016), verts=[z for z in e['geom'] if isinstance(z, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        ne = math.atan2(r0-r1, h/1.03); setze(bm, R.choice(gruen), (tx+r0*math.cos(a), ty+r0*math.sin(a), z0), (PI/2-ne+.06, 0, a+PI/2), gr='dach', glatt=False)
rohr(tr+.30, .05, weiss, (tx, ty, th-.02), seg=48, gr='haus'); dreh([(tr+.26, 0), (.05, 2.9)], gruen[3], (tx, ty, th+.02), seg=40, gr='dach')
for z in (1.55, 3.75): fensterli(tx, ty-tr-.01, z, .46, .95, gr='haus', kasten=False, tief=-.01)  # runder Turm: Scheibe vor den Putz
stab((tx, ty, th+2.9), (tx, ty, th+3.75), .018, GUSS(), 8, gr='haus'); stab((tx-.36, ty, th+3.38), (tx+.36, ty, th+3.38), .013, GUSS(), 8, gr='haus'); [kugel(.075, GOLD(), (tx+q, ty, th+3.52), (1.3, .5, .9), 2, (0, -.4, 0), gr='haus') for q in (-.13, .13)]; [kiste(.018, .018, .34, GOLD(), (tx+q+.075, ty, th+3.70), b=.003, gr='haus') for q in (-.13, .13)]; kiste(.29, .02, .06, GOLD(), (tx+.075, ty, th+3.86), (0, -.12, 0), b=.004, gr='haus')
# ---- Anbau links: Fachwerk mit Schild
ax0, ax1, ah = -6.6, -3.75, 2.5; flaeche(ax1-ax0, ah, putzm, ((ax0+ax1)/2, .3, ah/2), (PI/2, 0, 0), gr='haus'); g = dict(gr='haus'); form([(ax0, ah), (ax1, ah), ((ax0+ax1)/2, ah+1.7)], .02, putzm, (0, .32, 0), (PI/2, 0, 0), b=0, **g)
for x in (ax0+.07, (ax0+ax1)/2, ax1-.07): kiste(ah, .1, .15, eiche, (x, .26, ah/2), (0, PI/2, 0), b=.015, **g)
for z in (.1, ah-.06): kiste(ax1-ax0, .1, .16, eiche, ((ax0+ax1)/2, .25, z), b=.015, **g)
for a, b in (((ax0+.1, .2), ((ax0+ax1)/2-.1, 1.1)), ((ax1-.1, .2), ((ax0+ax1)/2+.1, 1.1))): p, q = Vector((a[0], .27, a[1])), Vector((b[0], .27, b[1])); kiste((q-p).length, .08, .12, eiche, (p+q)/2, (0, -math.atan2(q.z-p.z, q.x-p.x), 0), b=.01, **g)
mx = (ax0+ax1)/2; dl = math.hypot(1.70, 2.1); 
for q in (-1, 1): schindeln((mx+q*1.72, .55, ah-.30), (0, -q, 0), (-q, 0, 1.24), 1.1, math.hypot(1.72, 2.13), w=.2, reihe=.17); p0, p1 = Vector((mx+q*1.72, -.04, ah-.34)), Vector((mx, -.04, ah+1.78)); kiste((p1-p0).length, .06, .17, rahmen, (p0+p1)/2, (0, q*math.atan2(2.12, 1.72), 0), b=.012, **g)
Mf = Matrix.Translation((mx, .28, ah+.62)) @ Matrix.Rotation(PI/2, 4, 'X'); dreh([(.27, -.02), (.35, -.02), (.36, .05), (.30, .07), (.27, .04)], eiche, seg=40, weit=Mf, **g); rohr(.28, .02, INNEN, seg=32, weit=Mf, **g); [kiste(.55, .03, .035, eiche, (0, 0, .03), (0, 0, a), b=.005, weit=Mf, **g) for a in (0, PI/2)]
# Schild "Trommelkumpel FLiX", darunter klein Drumlab
sx, sz = mx, 1.92; kiste(1.75, .07, .86, lack('#e2651f', .4, .045, .2), (sx, .12, sz), b=.05, seg=3, **g); kiste(1.86, .05, .97, lack('#a8410f', .5), (sx, .15, sz), b=.06, seg=3, **g); text('TROMMELKUMPEL', .165, lack('#fff3dc', .5), (sx, .08, sz+.27), font=FETT, tief=.012, **g); logo(.40, lack('#fff3dc', .5), (sx-.09, .08, sz-.10), tief=.014, **g)
from PIL import Image
im = Image.open(f'{BASIS}/assets/drumlab-frei.png').convert('RGBA'); bg = Image.new('RGBA', (im.width+80, im.height+80), '#fbf6ea'); bg.paste(im, (40, 40), im); bg.convert('RGB').save(f'{OUT}/drumlab.png'); dv = bg.height/bg.width
Md = Matrix.Translation((sx+.62, .07, sz-.62)) @ Matrix.Rotation(.05, 4, 'Y'); kiste(.66, .03, .66*dv+.04, lack('#fbf6ea', .5), (0, .018, 0), b=.01, weit=Md, **g); flaeche(.62, .62*dv, bild(f'{OUT}/drumlab.png'), (0, -.0005, 0), (PI/2, 0, 0), weit=Md, **g); [stab((sx+.62+q*.25, .07, sz-.40), (sx+.62+q*.25, .07, sz-.50), .006, GUSS(), 6, **g) for q in (-1, 1)]
# ---- Wintergarten rechts
gx0, gx1, gt = 2.65, 5.7, 2.3; mauer(gx0, gx1, .0, .62, -.35, []); kiste(gx1-gx0+.1, .2, .07, stein, ((gx0+gx1)/2, -.30, .65), b=.015, **g); ho = lambda x: 3.35-(x-gx0)/(gx1-gx0)*.95
for i in range(5): x = gx0+.04+(gx1-gx0-.08)*i/4; kiste(ho(x)-.65, .07, .07, weiss, (x, -.32, (ho(x)+.65)/2), (0, PI/2, 0), b=.01, **g); stab((x, -.32, ho(x)), (x, 2.0, ho(x)+.9), .035, weiss, 6, **g)
stab((gx0, -.32, ho(gx0)), (gx1, -.32, ho(gx1)), .045, weiss, 8, **g); kiste(gx1-gx0, .05, .045, weiss, ((gx0+gx1)/2, -.32, 1.62), b=.008, **g); bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in ((gx0, -.32, .68), (gx1, -.32, .68), (gx1, -.32, ho(gx1)), (gx0, -.32, ho(gx0)))]); setze(bm, GLAS(), gr='haus', teil='glas')
kiste(gx1-gx0, .04, 3.2, putz('#e7c98f', .3), ((gx0+gx1)/2, 1.9, 1.6), b=0, **g); kiste(gx1-gx0, 2.2, .04, holz('#b07a4a', '#6e4526'), ((gx0+gx1)/2, .8, .5), b=0, **g); [lampe('POINT', (x, .7, 2.35), '#ffcf8a', 60, .07) for x in (3.4, 4.8)]; [kugel(.06, gluehen(GLUT, 9), (x, .5, 2.3), sub=2, **g) or stab((x, .5, 2.35), (x, .5, 3.4), .005, GUSS(), 5, **g) or BIRNEN.append((x, .5, 2.3, GLUT)) for x in (3.4, 4.8)]
kiste(.7, .03, .9, lack('#fbf5e6', .7), (4.1, .9, 1.55), (-.18, 0, 0), b=.004, **g); [stab((4.1+q*.3, .85, .5), (4.1+q*.12, .98, 2.2), .02, eiche, 6, **g) for q in (-1, 1)]; blattpflanze(5.2, .6, 1.5, 14, gr='haus', l=.45, seed=4); blattpflanze(3.1, .7, 1.3, 14, gr='haus', l=.42, seed=6)
# ---- Studio-Huette ganz rechts
hx, hy = 8.6, 1.4; W = Matrix.Translation((hx, hy, .35)) @ Matrix.Rotation(-.32, 4, 'Z'); gh = dict(gr='haus', weit=W)
for i in range(16): x = -1.6+.2*(i+.5); h = 2.0+(1.6-abs(x))*.62; kiste(h, .04, .19, holz('#8a5a34', '#4c2d17', .7), (x, 0, h/2-.2), (0, PI/2, 0), b=.008, **gh)
al = {k: len(v) for k, v in teile.items()}
for q in (-1, 1): schindeln((q*1.85, .7, 1.72), (0, -q, 0), (-q, 0, .62), 1.9, 2.2, farben=[lack('#5b6b3a', .7), lack('#4f5e33', .7), lack('#66753f', .7)], reihe=.18)
for k_, v in teile.items(): [o.data.transform(W) for o in v[al.get(k_, 0):]]
tuer(0, -.05, 0, .9, 1.85, lack('#2f7a4c', .4), gr='haus', rahmen=eiche); teile[('haus', 'fest')][-1:]; 
for k_, v in teile.items(): [o.data.transform(W) for o in v[al.get(k_, 0):]] if k_ == ('haus', 'fest') else None
schildchen('STUDIO', 0, -.12, 2.25, .85, .24, lack('#2a123a', .3), gluehen('#ff7ac4', 5), 0, s=.6, gr='haus'); teile[('haus', 'fest')][-1].data.transform(W); teile[('haus', 'fest')][-2].data.transform(W)
al = {k: len(v) for k, v in teile.items()}; lichterkette((-1.85, -.38, 1.75), (0, -.38, 2.95), 7, .06, gr='haus'); lichterkette((0, -.38, 2.95), (1.85, -.38, 1.75), 7, .06, gr='haus'); [o.data.transform(W) for o in teile[('haus', 'fest')][al[('haus', 'fest')]:]]
for i in range(-14, 0): p = W @ Vector(BIRNEN[i][:3]); BIRNEN[i] = (*p, GLUT)
# ---- Pflanzen (Farbe je Punkt)
def laubm(a, b, durch=.35):
    def f():
        k = N('laub'); r = k.attr('rnd').outputs['Fac']; k.fertig(k.mix(r, a, b), .5, f0=(.04,)*3); t = k.n('BsdfTranslucent'); k.l(k.mix(r, a, b), t.inputs[0]); m = k.n('MixShader'); m.inputs[0].default_value = durch; k.l(k.b.outputs[0], m.inputs[1]); k.l(t.outputs[0], m.inputs[2]); k.l(m.outputs[0], k.out.inputs[0]); return k.m
    return frei(('laub', a, b), f)
def wolke(liste, m, teil='fest', gr='laub'):
    """liste = [(Ort, Normale, Laenge, Breite, Zufall)] gefaltete Blaetter, 4 Dreiecke"""
    co, fa, rn = [], [], []
    for p, n, l, b, r in liste:
        n = n.normalized(); s = n.cross(Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-1, 1)))); s = s.normalized() if s.length > .01 else Vector((1, 0, 0)); u = s.cross(n); i = len(co); co += [p, p+u*l*.45+s*b*.5+n*b*.22, p+u*l+n*(-l*.15), p+u*l*.45-s*b*.5+n*b*.22]; fa += [(i, i+1, i+2), (i, i+2, i+3)]; rn += [r]*4
    me = bpy.data.meshes.new('l'); me.from_pydata([tuple(c) for c in co], [], fa); me.update(); o = setze(me, m, gr=gr, teil=teil); o.data.attributes['rnd'].data.foreach_set('value', np.array(rn, 'f')); return o
def zufall(): 
    while True:
        v = Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-1, 1)))
        if .05 < v.length < 1: return v.normalized()
def busch(x, y, r, n, m, z=None, sc=(1, 1, .8), blatt=.11, bl=None):
    c = Vector((x, y, (gel(x, y) if z is None else z)+r*.45)); kugel(r*.80, lack('#223a14', 1, .01), c, sc, 3, gr='laub'); L = []
    for i in range(n): d = zufall(); d.z = abs(d.z)*1.0-.25; d.normalize(); q = r*(.80+.25*R.random()+.10*noise.noise(d*2.5+c)); L.append((c+Vector((d.x*sc[0], d.y*sc[1], d.z*sc[2]))*q, d+zufall()*.55, blatt*R.uniform(.7, 1.3), blatt*.55, min(1, max(0, .5+.4*d.z+R.uniform(-.3, .3)))))
    wolke(L, m)
    if bl:
        for i in range(n//26): d = zufall(); d.z = abs(d.z); d.y = -abs(d.y); d.normalize(); bluete(c+Vector((d.x*sc[0], d.y*sc[1], d.z*sc[2]))*r*1.04, d, r*.10, bl, 6)
def bluete(p, n, r, col, k=7, mitte='#f3b32c'):
    q = Vector(n).to_track_quat('Z', 'Y').to_matrix().to_4x4(); M = Matrix.Translation(p) @ q; bm = bmesh.new()
    for i in range(k):
        a = i*2*PI/k+.2; ca, sa = math.cos(a), math.sin(a); b = r*1.9*math.sin(PI/k); P = [(.12*r, 0, 0), (.62*r, b*.55, .16*r), (r*.98, b*.28, .10*r), (r*1.04, 0, .06*r), (r*.98, -b*.28, .10*r), (.62*r, -b*.55, .16*r)]; bm.faces.new([bm.verts.new((x_*ca-y_*sa, x_*sa+y_*ca, z_)) for x_, y_, z_ in P])
    setze(bm, laubm(col[0], col[1], .4), gr='laub', weit=M); kugel(r*.26, lack(mitte, .8, .02), (0, 0, .06*r), (1, 1, .6), 1, gr='laub', weit=M)
G1, G2, G3 = laubm('#3d6420', '#86a83c'), laubm('#2c5a2a', '#5f9440'), laubm('#1e4429', '#3f7040'); FA = [('#e4507a', '#f58ba8'), ('#f0a02c', '#ffcc5a'), ('#8a62c8', '#b493e4'), ('#f4efe2', '#ffffff'), ('#ea6a34', '#ff9a62')]
def baum(x, y, h, r, n, m, aepfel=0):
    z = gel(x, y); st = holz('#6d4a30', '#35200f', .9); schlauch([(x, y, z-.1), (x+.08, y, z+h*.3), (x-.03, y, z+h*.6), (x, y, z+h*.85)], .1, st, 12, radien=[.24, .17, .12, .05], gr='laub'); KL = [(Vector((x, y, z+h)), r)]+[(Vector((x+math.cos(a)*r*.75, y+math.sin(a)*r*.6, z+h-.25*r+R.uniform(-.3, .3)*r)), r*.68) for a in [i*2*PI/6 for i in range(6)]]
    for c, q in KL: schlauch([(x, y, z+h*.45), Vector((x, y, z+h*.6)).lerp(c, .6), c], .03, st, 6, gr='laub'); kugel(q*.70, lack('#1f3512', 1, .01), c, (1, 1, .85), 2, gr='laub')
    L = []
    for i in range(n): c, q = R.choice(KL); d = zufall(); w = q*(.72+.38*R.random()); L.append((c+Vector((d.x, d.y, d.z*.85))*w, d+zufall()*.6, .17*R.uniform(.7, 1.3), .10, min(1, max(0, .45+.45*d.z+R.uniform(-.25, .25)))))
    wolke(L, m); [kugel(.075, lack('#c42a1c', .3), c_+Vector((d_.x, d_.y, d_.z*.8))*q_*1.05, sub=2, gr='laub') for c_, q_, d_ in [(*R.choice(KL), (lambda v: Vector((v.x, -abs(v.y), v.z)))(zufall())) for _ in range(aepfel)]]
def tanne(x, y, h):
    z = gel(x, y); schlauch([(x, y, z-.1), (x, y, z+h)], .1, holz('#5a3f2a', '#2c1a0e', .9), 8, radien=[.14, .02], gr='laub'); L = []; n = 13
    for i in range(n):
        t = i/n; r = h*.27*(1-t)**.9+.08; zz = z+h*(.10+.88*t); dreh([(r*.72, -.16*h/6), (.03, .22*h/6+.1)], lack('#16301d', 1, .01), (x, y, zz), seg=10, gr='laub'); m = int(22+90*(1-t)*h/6)
        for j in range(m): a = R.random()*2*PI; q = r*math.sqrt(R.uniform(.25, 1.1)); L.append((Vector((x+q*math.cos(a), y+q*math.sin(a), zz+.10-q*.45)), Vector((math.cos(a)*.6, math.sin(a)*.6, 1))+zufall()*.35, .26*R.uniform(.7, 1.2), .09, min(1, max(0, .25+.5*q/r+R.uniform(-.25, .25)))))
    wolke(L, G3)
[tanne(*a) for a in ((-8.3, .8, 6.2), (-10.0, 2.2, 7.4), (-11.4, -.6, 5.6), (11.6, 3.2, 7.0))]; baum(7.2, -1.6, 3.3, 1.25, 5200, G1, 16); baum(-9.2, -5.0, 3.0, 1.1, 3600, G2)
for a in ((-2.0, -.55, .42, 700, G2), (2.05, -.75, .40, 700, G1), (-4.2, -.45, .5, 800, G1), (-6.3, -.7, .62, 1000, G2, None, (1.2, 1, .8), .12, ('#e4507a', '#f7a0b8')), (3.4, -.95, .42, 700, G2, None, (1.3, .9, .8), .10, ('#8a62c8', '#b493e4')), (5.0, -1.0, .52, 800, G1), (-5.2, -4.4, .75, 1300, G2, None, (1.3, 1, .85), .12, ('#e4507a', '#f7a0b8')), (5.6, -5.2, .7, 1200, G2, None, (1.2, 1, .85), .12, ('#f4efe2', '#ffffff'))): busch(*a)
def blume(x, y, h, r, col):
    z = gel(x, y); k = R.uniform(-.06, .06); e = Vector((x+k, y-.03, z+h)); schlauch([(x, y, z-.02), (x+k*.3, y, z+h*.5), e], .008+.002*h, G2, 5, gr='laub', glatt=3); bluete(e, (k*3, -.75, .75), r, col, R.choice((6, 7, 8))); wolke([(Vector((x, y, z+h*.25)), Vector((q, -.4, .9)), h*.4, h*.14, .6) for q in (-.7, .7)], G2)
for i in range(120):
    y = -R.uniform(1.0, 12.2); s = R.choice((-1, 1)); x = weg_x(y)+s*(1.05+abs(R.gauss(0, .55))+.1); blume(x, y, R.uniform(.22, .48), R.uniform(.055, .095), R.choice(FA))
for i in range(36): x = R.uniform(-6.6, 6.2); blume(x, -R.uniform(.7, 1.15), R.uniform(.3, .55), R.uniform(.06, .09), R.choice(FA)) if abs(x) > 1.2 else None
for p, b in BLUMEN:
    wolke([(p+Vector((R.uniform(-b/2, b/2), R.uniform(-.06, .04), R.uniform(-.02, .10))), zufall()+Vector((0, -.3, .5)), .11, .06, R.random()) for i in range(130)], G2); [bluete(p+Vector((-b/2+b*(i+.5)/7, -.05+R.uniform(-.03, .03), .12+R.uniform(-.02, .05))), (R.uniform(-.3, .3), -.8, .6), .062, FA[(i*2+int(p.x > 0)) % 5], 6) for i in range(7)]
L = []                                            # Efeu am Turm und Haus
for i in range(2600): a = -PI/2+R.gauss(-.5, .5); z = abs(R.gauss(0, 1.6)); r = tr+.03+.05*R.random(); L.append((Vector((tx+r*math.cos(a), ty+r*math.sin(a), z)), Vector((math.cos(a), math.sin(a), .3))+zufall()*.4, .10*R.uniform(.7, 1.3), .08, R.random())) if noise.noise(Vector((a*2, z*1.2, 3))) > -.12 else None
def vor_turmfenster(p, rand=.12):                 # Fenster samt Rahmen freihalten
    return p.y < ty and abs(p.x-tx) < .46/2+.11+rand and any(abs(p.z-z) < .95/2+.11+rand for z in (1.55, 3.75))
wolke([blatt for blatt in L if not vor_turmfenster(blatt[0])], G2)
# ---- Licht und Himmel
lampe('SUN', (0, 0, 9), '#ffd2a0', 5.8, .02).rotation_euler = (-SONNE).to_track_quat('-Z', 'Y').to_euler()
def himmelswelt():
    w = bpy.context.scene.world; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); K_ = N.__new__(N); K_.t = t; o = K_.n('OutputWorld'); b = K_.n('Background'); K_.l(b.outputs[0], o.inputs[0]); d = K_.n('TexCoord').outputs['Generated']; s = K_.n('SeparateXYZ'); K_.l(d, s.inputs[0]); z = s.outputs[2]
    c = K_.ramp(K_.math('MAXIMUM', z, 0), [(0., '#ffd9a0'), (.05, '#ffd2a0'), (.16, '#e3cfc4'), (.34, '#9cc0da'), (.62, '#5f97cc'), (1., '#3f78b6')])
    v = K_.n('VectorMath', operation='DOT_PRODUCT'); K_.l(d, v.inputs[0]); v.inputs[1].default_value = SONNE; c = K_.mix(K_.ramp(v.outputs[1], [(.55, 0.), (1., .75)]), c, (2.2, 1.45, .8, 1))
    h = K_.math('ADD', K_.math('MAXIMUM', z, 0), .16); p = K_.n('CombineXYZ'); K_.l(K_.math('DIVIDE', s.outputs[0], h), p.inputs[0]); K_.l(K_.math('DIVIDE', s.outputs[1], h), p.inputs[1]); q = p.outputs[0]
    n1 = K_.noise(q, 1.15, 9, .56, .25); m = K_.n('VectorMath', operation='ADD'); K_.l(q, m.inputs[0]); m.inputs[1].default_value = tuple(SONNE*.16); n2 = K_.noise(m.outputs[0], 1.15, 9, .56, .25); dichte = K_.ramp(n1, [(.50, 0.), (.60, .75), (.72, 1.)]); hell = K_.ramp(K_.math('ADD', K_.math('SUBTRACT', n1, n2), .5), [(.42, 0.), (.60, 1.)])
    wc = K_.mix(hell, (.62, .55, .62, 1), (1.75, 1.45, 1.15, 1)); c = K_.mix(K_.math('MULTIPLY', dichte, K_.ramp(z, [(.02, 0.), (.12, 1.)])), c, wc); K_.l(c, b.inputs[0]); b.inputs[1].default_value = 1.0
himmelswelt()
if MODUS == 'probe': probe('a1', (weg_x(-13)*.5, -13.2, 1.75), (.2, 0, 3.1), 600, 800, 16, 50); probe('a2', (.3, -5.5, 1.5), (0, 0, 2.4), 480, 640, 12, 58)
elif MODUS == 'fern':
    # Ferne als Rundbild: Huegel und Waelder
    for k_, v in list(teile.items()): [bpy.data.objects.remove(o) for o in v]
    teile.clear(); fh = lambda x, y: (lambda r, a: .3+(3.5+3.0*noise.noise(Vector((math.cos(a)*2.1, math.sin(a)*2.1, 1)))+2.5*noise.noise(Vector((x*.03, y*.03, 0))))*wk(24, 70, r)+(10+7*noise.noise(Vector((math.cos(a)*3, math.sin(a)*3, 7))))*wk(85, 190, r))(math.hypot(x, y), math.atan2(y, x))
    feld = frei('feld', lambda: (lambda k, p: k.fertig(k.mix(k.ramp(k.noise(p, 6, 4), [(.35, .5), (.6, 0.)]), k.ramp(k.noise(p, .045, 3), [(.35, '#4d6d27'), (.48, '#7f9b3e'), (.56, '#b7a852'), (.66, '#5f8230')]), '#3a5520'), 1, f0=(0,)*3))((k := N('feld')), k.n('NewGeometry').outputs['Position'])); flaeche(520, 520, feld, (0, 0, 0), nx=200, ny=200, hoehe=fh, gr='f')
    bms = []
    for i, m in enumerate((G1, G2, G3)):
        L = []; r = 1
        for j in range(1500): d = zufall(); w = .72+.38*R.random()+.15*noise.noise(d*3); sc = (1, 1, 1.05) if i < 2 else (.55, .55, 1.9); L.append((Vector((d.x*sc[0], d.y*sc[1], d.z*sc[2]))*w+Vector((0, 0, 1.2)), d+zufall()*.5, .22, .15, min(1, max(0, .45+.45*d.z+R.uniform(-.2, .2)))))
        o = wolke(L, m, gr='q'); ko = kugel(.7, lack('#1f3512', 1, .01), (0, 0, 1.2), (1, 1, 1.05) if i < 2 else (.55, .55, 1.9), 2, gr='q'); auswahl([o, ko]); aktiv(o); bpy.ops.object.join(); o.location = (0, 0, -500); bms.append(o)
    z = 0
    while z < 5200:
        a = R.random()*2*PI; r = 26+190*R.random()**1.3; x, y = r*math.cos(a), r*math.sin(a)
        if noise.noise(Vector((x*.035, y*.035, 5)))+(.12 if r > 90 else -.02) < .10 and R.random() > .04: z += .05; continue
        o = bpy.data.objects.new('i', R.choice(bms if R.random() < .6 else bms[2:]).data); s = R.uniform(1.6, 3.0); o.location = (x, y, fh(x, y)-.3); o.scale = (s, s, s*R.uniform(.9, 1.3)); o.rotation_euler = (0, 0, R.random()*6); bpy.context.scene.collection.objects.link(o); z += 1
    s = bpy.context.scene; dunst = 1
    panorama('fern', (0, -8, 1.9), 2048, 28, 86)
else:
    G = fuege(); panorama('aussen_env', (0, -6, 1.6), 256, 64)
    for o in list(G['haus']):
        if o.name.endswith('.glas'): o.hide_render = True
    glas = [o for o in G['haus'] if o.name.endswith('.glas')]; G['haus'] = [o for o in G['haus'] if o not in glas]; laub = G.pop('laub'); s = bpy.context.scene
    for L in G.values(): abwickeln(L, .0009)
    s.render.bake.target = 'IMAGE_TEXTURES'; K1 = {g: list(L) for g, L in G.items()}; K1['glas'] = glas; ausgabe(K1, 'aussen', {'birnen': [[round(a, 3), round(c, 3), round(-b, 3)] for a, b, c, f in BIRNEN], 'karten': list(G), 'weg': [[round(weg_x(-i*.5), 3), .03, i*.5] for i in range(30)]})
    for o in laub: a = o.data.color_attributes.new('farbe', 'FLOAT_COLOR', 'CORNER'); o.data.color_attributes.active_color = a
    s.render.bake.target = 'VERTEX_COLORS'; b = s.render.bake; b.use_pass_glossy = False; b.use_pass_transmission = True; s.cycles.samples = max(4, 48//QT); auswahl(laub); bpy.ops.object.bake(type='COMBINED', use_clear=True); log('Laub gebacken')
    def vf(me, li, vi, F):
        n = len(me.loops); c = np.empty(n*4, 'f'); me.color_attributes['farbe'].data.foreach_get('color', c); c = np.clip(c.reshape(-1, 4), 0, REICH); w = np.zeros((len(me.vertices), 3)); z = np.zeros(len(me.vertices)); np.add.at(w, vi, c[:, :3]); np.add.at(z, vi, 1); c = (w/z[:, None])[vi]; C_ = np.empty((n, 4), 'u1'); C_[:, :3] = np.clip((c/REICH)**(1/2.6)*255, 0, 255); C_[:, 3] = F[li][:, 3]; return C_
    ausgabe({'laub': laub}, 'laub', {}, vf); s.render.bake.target = 'IMAGE_TEXTURES'
    for g, L in G.items(): px, spp = {'boden': (1024, 64), 'weg': (2048, 20), 'haus': (4096, 14), 'dach': (2048, 36)}[g]; os.path.exists(f'{OUT}/aussen_{g}.npz') or speicher(entrausche(backe(L, 'aussen_'+g, px, spp, 4)), 'aussen_'+g)
