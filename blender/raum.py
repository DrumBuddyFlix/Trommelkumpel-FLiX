"""Gemeinsames fuer die neueren Raeume: Aufstellen, Boden, Aussicht, Instrumente, Probebilder und Backen.
Besucher kommt von -y; L_, R_ und H0 drehen Dinge an die linke, rechte und hintere Wand"""
from pflanzen import *
from PIL import Image, ImageDraw, ImageFont
MODUS = sys.argv[1] if len(sys.argv) > 1 else 'probe'
L_, R_, V0, H0 = PI/2, -PI/2, PI, 0

def platz(x, y, z=0, rot=0, gr='moeb', kipp=(0, 0), sc=1):
    """Koordinaten eines Moebels: danach baut man es um (0, 0, 0) herum, vorn ist -y"""
    return dict(gr=gr, weit=Matrix.LocRotScale(Vector((x, y, z)), Euler((*kipp, rot)), Vector((sc,)*3)))
class versetzt:
    """with versetzt(von, nach, dreh): alles, was darin gebaut wird, rueckt von einem Platz zum anderen und dreht sich dabei um ihn"""
    def __init__(s, von, nach, dreh=0): s.M = Matrix.Translation((*nach, 0)) @ Matrix.Rotation(dreh, 4, 'Z') @ Matrix.Translation((-von[0], -von[1], 0))
    def __enter__(s): s.vorher = {k: len(v) for k, v in teile.items()}
    def __exit__(s, *fehler):
        for k, v in teile.items(): [o.data.transform(s.M) for o in v[s.vorher.get(k, 0):]]
def dielen(x0, x1, y0, y1, m, b=.19, loch=None):
    """loch = (x0, x1, y0, y1) bleibt offen"""
    n = round((x1-x0)/b); w = (x1-x0)/n; L = loch or (x0, x0, y0, y0); fuge = lack('#150d08', .95, .01)
    for a, e, c, d in ((x0, x1, y0, L[2]), (x0, x1, L[3], y1), (x0, L[0], L[2], L[3]), (L[1], x1, L[2], L[3])):
        if e-a > .001 and d-c > .001: flaeche(e-a, d-c, fuge, ((a+e)/2, (c+d)/2, -.012), gr='boden')
    for i in range(n):
        y = y0-R.random()*1.4
        while y < y1:
            l = 1.4+R.random()*1.5; a, e = max(y, y0), min(y+l, y1); y += l
            q = x0+w*(i+.5); frei_ = not loch or not L[0] < q < L[1] or e < L[2] or a > L[3]
            for a_, e_ in ((a, e),) if frei_ else ((a, min(e, L[2])), (max(a, L[3]), e)):
                if e_-a_ > .06: ohne_unten(kiste(e_-a_-.005, w-.006, .03, m, (q, (a_+e_)/2, -.015), (0, 0, PI/2), b=.004, gr='boden'))
def fliesen(x0, x1, y0, y1, m, fuge, b=.5):
    nx, ny = round((x1-x0)/b), round((y1-y0)/b); w, t = (x1-x0)/nx, (y1-y0)/ny; flaeche(x1-x0, y1-y0, fuge, ((x0+x1)/2, (y0+y1)/2, -.004), gr='boden')
    for i in range(nx):
        for j in range(ny): ohne_unten(kiste(w-.012, t-.012, .03, m, (x0+w*(i+.5), y0+t*(j+.5), -.015+R.uniform(-.001, .001)), b=.005, gr='boden'))
def wandstueck(a, e, z0, z1, m, gr='wand'):
    """glatte Wand von a nach e; innen ist links der Laufrichtung"""
    a, e = Vector((*a, 0)), Vector((*e, 0)); d = e-a; return flaeche(d.length, z1-z0, m, (a+e)/2+Vector((0, 0, (z0+z1)/2)), (PI/2, 0, math.atan2(d.y, d.x)+PI), gr=gr)
def ziegelwand(a, e, z0, z1, gr='wand', farben=('#8f4e38', '#a05d44', '#7f4331', '#b06b4e')):
    a, e = Vector((*a, 0)), Vector((*e, 0)); d = e-a; l = d.length; d /= l; nn = Vector((-d.y, d.x, 0)); rot = math.atan2(d.y, d.x); wandstueck(a[:2], e[:2], z0, z1, putz('#b9a288', .6), gr); bh, bb = .085, .26; z = z0; r = 0
    while z < z1-.03:
        x = -(bb/2 if r % 2 else 0); h = min(bh, z1-z)
        while x < l:
            s0, s1 = max(x, 0), min(x+bb, l); x += bb
            if s1-s0 > .04: kiste(s1-s0-.012, .05, h-.012, lack(R.choice(farben), .85, .03, .3), a+d*(s0+s1)/2+nn*.01+Vector((0, 0, z+h/2)), (0, 0, rot), b=.005, seg=1, gr=gr)
        z += bh; r += 1
def ferne(stufen, wald, staerke=1.2, r=17):
    """Himmelskugel mit Huegelkette, durch die Fenster zu sehen. stufen = Farbverlauf nach Hoehe 0..1"""
    def f():
        k = N('ferne'); v = k.n('VectorMath', operation='NORMALIZE'); k.l(k.n('NewGeometry').outputs['Position'], v.inputs[0]); p = v.outputs[0]; s = k.n('SeparateXYZ'); k.l(p, s.inputs[0]); h = s.outputs[2]
        c = k.ramp(h, stufen); wolke = k.n('VectorMath', operation='MULTIPLY'); k.l(p, wolke.inputs[0]); wolke.inputs[1].default_value = (2, 2, 9); c = k.mix(k.ramp(k.noise(wolke.outputs[0], 1.6, 5, .6), [(.52, 0.), (.75, .45)]), c, '#fff2e4')
        for (farbe, hoehe, zacken), frq in zip(wald, (2.2, 3.4, 5.5)): c = k.mix(k.ramp(k.math('ADD', k.math('SUBTRACT', h, hoehe), k.math('MULTIPLY', k.math('SUBTRACT', k.noise(p, frq, 6, .55), .5), -zacken)), [(0., 1.), (.006, 0.)]), c, farbe)
        m = k.fertig('#000000', 1, f0=(0,)*3); k.l(c, k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = staerke; m.cycles.emission_sampling = 'NONE'; return m
    o = kugel(r, frei('ferne', f), (0, 0, 0), sub=4, gr='himmel'); o.data.flip_normals(); o.visible_shadow = False; return o
def male(name, w, h, grund, tu):
    """Bild malen und als Oberflaeche zurueckgeben; tu bekommt den Stift und eine Schrift je Groesse"""
    f = f'{OUT}/{name}.png'; im = Image.new('RGB', (w, h), grund); tu(ImageDraw.Draw(im), lambda px: ImageFont.truetype(FETT, px)); im.save(f); return bild(f)
def tisch(w, t, h, platte, bein, g, dick=.045, r=.03):
    kiste(w, t, dick, platte, (0, 0, h-dick/2), b=.012, **g); [kiste(r*2, r*2, h-dick, bein, (q*(w/2-.07), p*(t/2-.07), (h-dick)/2), b=.008, **g) for q in (-1, 1) for p in (-1, 1)]; [kiste(w-.2, .025, .08, bein, (0, p*(t/2-.07), h-dick-.05), b=.006, **g) for p in (-1, 1)]
def hocker(g, m, h=.62, r=.17):
    rohr(r, .05, m, (0, 0, h), **g); [stab((r*.6*math.cos(a), r*.6*math.sin(a), h-.02), (r*1.15*math.cos(a), r*1.15*math.sin(a), 0), .016, m, 8, **g) for a in (.8, 2.37, 3.94, 5.5)]; schlauch([(r*.95*math.cos(a), r*.95*math.sin(a), h*.35) for a in [i*PI/8 for i in range(16)]], .008, m, 6, True, 1, **g)
def haengelampe(x, y, z, decke, farbe, W=30, gr='moeb'):
    stab((x, y, z), (x, y, decke), .005, SCHWARZ(), 6, gr=gr); dreh([(.03, .13), (.06, .11), (.19, 0), (.185, -.005)], farbe, (x, y, z), seg=32, gr=gr); kugel(.05, gluehen(GLUT, 9), (x, y, z+.02), sub=2, gr=gr); BIRNEN.append((x, y, z, GLUT)); lampe('POINT', (x, y, z-.07), '#ffd9a4', W, .06)
def topf(r, h, m, g, pos=(0, 0, 0)): dreh([(0, 0), (r*.9, 0), (r, h*.12), (r, h), (r*.92, h), (r*.9, h*.2), (0, h*.18)], m, pos, seg=28, **g)
def gitarre(g, farbe, art='akustik'):
    """steht auf dem Gurtpin, Saiten nach -y"""
    M = g['weit'] @ Matrix.Rotation(PI/2, 4, 'X'); q = dict(gr=g['gr'], weit=M); e = art != 'akustik'; dick, hals = (.045, .66) if e else (.10, .56)
    P = [((.19+(.0 if math.sin(a) < 0 else -.035)-.045*math.exp(-((math.sin(a)-.28)/.22)**2))*math.cos(a), .24+.235*math.sin(a)) for a in [i*2*PI/40 for i in range(40)]]
    form(P, dick, farbe, b=.012, **q); steg = holz('#4a2a18', '#24130a', .4); kiste(.052, hals, .022, steg, (0, .40+hals/2, dick+.004), b=.005, **q); oben = .40+hals
    form([(-.03, oben), (.03, oben), (.045, oben+.16), (-.045, oben+.16)], .018, farbe if e else steg, (0, 0, dick-.006), b=.004, **q); kiste(.12, .022, .014, steg, (0, .13, dick+.008), b=.004, **q)
    if e: form([(-.12, .10), (-.03, .06), (.05, .30), (-.06, .38)], .004, lack('#f4ecd8', .3), (0, 0, dick), b=0, **q); [kiste(.09, .026, .016, SCHWARZ(), (0, z, dick+.008), b=.004, **q) for z in (.21, .30)]; [rohr(.012, .014, CHROM(), (-.10, z, dick+.01), seg=12, **q) for z in (.08, .13)]
    else: rohr(.052, .003, lack('#1c0f08', .8), (0, .33, dick+.001), seg=32, **q)
    [stab((-.02+i*.008, .13, dick+.02), (-.02+i*.008, oben, dick+.019), .0011, CHROM(), 4, **q) for i in range(4 if art == 'bass' else 6)]; [kugel(.011, CHROM(), (s*.052, oben+.03+j*.045, dick+.004), sub=1, **q) for s in (-1, 1) for j in range(3)]

def fertig(name, karten, sichten, env, raum):
    """probe: Kontrollbilder aus sichten {Nr: (Standort, Ziel, Breite, Hoehe, Winkel)}; backen: alles fuers Web.
    karten = {Gruppe: (Bildpunkte, Strahlen)}; raum = (x0, y0, x1, y1, Hoehe)"""
    glas = teile.pop(('wand', 'glas'), [])
    for o in glas: o.visible_shadow = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False; o.hide_render = True
    if MODUS == 'probe':
        wahl = os.environ.get('SICHT', ''); [probe(f'{name}{n}', von, nach, w, h, 10, wi) for n, (von, nach, w, h, wi) in sichten.items() if not wahl or str(n) in wahl]; return
    G = fuege(); laub = G.pop('laub', None); extra = {}
    for o in G.get('himmel', []): o.visible_shadow = False   # geht beim Zusammenfuegen verloren, wenn noch anderes in der Gruppe liegt
    if glas: auswahl(glas); len(glas) > 1 and bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = 'wand.glas'; o.hide_render = True; extra = {'glas': [o]}
    log('Flaechen', {k: sum(len(o.data.polygons) for o in L) for k, L in G.items()}); panorama(name+'_env', env, 256, 64); [abwickeln(L) for L in G.values()]; x0, y0, x1, y1, h = raum
    ausgabe({**G, **extra}, name, {'birnen': [[round(a, 3), round(c, 3), round(-b, 3), *[round(v, 2) for v in rgb(f)[:3]]] for a, b, c, f in BIRNEN], 'raum': [x0, 0, -y1, x1, h, -y0], 'karten': list(G)})
    if laub: backe_laub(laub, f'{name}_laub')
    for g, L in G.items(): px, spp = karten[g]; speicher(entrausche(backe(L, f'{name}_{g}', px, spp, 5)), f'{name}_{g}')
