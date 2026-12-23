from lib import *
FETT = os.environ['FONT']
CHROM = lambda: metall('#d4d7dc', .16); MESSING = lambda: metall('#e0a94a', .2); GOLD = lambda: metall('#f0bf58', .24); STAHL = lambda: metall('#8b9099', .32); GUSS = lambda: lack('#26221f', .5, .05, .3); SCHWARZ = lambda: lack('#1b1b1e', .45)
GLUT = '#ffd596'
def glitzer(col='#e8581a'):
    """Schlagzeug-Folie mit Glitzer"""
    def f():
        k = N('glitzer'); x = k.n('TexVoronoi'); k.l(k.loc(), x.inputs['Vector']); x.inputs['Scale'].default_value = 330; s = k.n('SeparateColor'); k.l(x.outputs['Color'], s.inputs[0])
        c = k.mix(k.ramp(s.outputs[0], [(.55, 0.), (1., 1.)]), col, '#ffb066'); c = k.mix(k.ramp(s.outputs[1], [(.0, .75), (.5, 0.)]), c, k.mix(1, c, '#a03a10', 'MULTIPLY')); return k.fertig(c, .12, f0=(.07,)*3)
    return frei(('glitzer', col), f)
def fell(col='#f3ead8'):
    def f():
        k = N('fell'); a = k.noise(k.loc(), 14, 4); d = k.n('VectorMath', operation='LENGTH'); k.l(k.attr('loc').outputs['Vector'], d.inputs[0])
        c = k.mix(k.ramp(a, [(.4, 0.), (.75, .35)]), col, '#c9b99c'); c = k.mix(k.ramp(d.outputs[1], [(.0, .35), (.1, 0.)]), c, '#8d8071'); return k.fertig(c, .45, k.noise(k.loc(), 200, 2), .1, .002)
    return frei(('fell', col), f)
def teppich_mat(farben, r, key):
    """gewebter Rundteppich: farben = [(Radius 0..1, Farbe)]"""
    def f():
        k = N('teppich'); L = k.n('VectorMath', operation='LENGTH'); v = k.attr('loc').outputs['Vector']; k.l(v, L.inputs[0]); w = k.noise(v, 7, 2); d = k.math('ADD', L.outputs[1], k.math('MULTIPLY', k.math('SUBTRACT', w, .5), .02))
        x = k.n('ValToRGB'); x.color_ramp.interpolation = 'CONSTANT'; k.l(k.math('DIVIDE', d, r), x.inputs[0]); e = x.color_ramp.elements
        while len(e) < len(farben): e.new(.5)
        for q, (p, c) in zip(e, farben): q.position = p; q.color = rgb(c)
        fl = k.noise(v, 150, 3, .8); c = k.mix(k.ramp(fl, [(.35, .6), (.6, 0.)]), x.outputs[0], k.mix(1, x.outputs[0], '#5a4a44', 'MULTIPLY')); c = k.mix(k.ramp(k.noise(v, 4, 4), [(.4, .3), (.65, 0.)]), c, k.mix(1, c, '#a08c7c', 'MULTIPLY'))
        ring = k.math('SINE', k.math('MULTIPLY', d, 2*PI/.028)); h = k.math('ADD', k.math('MULTIPLY', ring, .5), fl); return k.fertig(c, 1, h, .9, .008, (.012,)*3, **{'Sheen Weight': .4})
    return frei(('teppich', key), f)
def teppich(x, y, r, farben, key, gr='boden', z=.02):
    prof = [(0, z)]+[(r*q, z) for q in (.25, .5, .75, .97)]+[(r, z*.7), (r+.004, 0)]
    dreh(prof[::-1] if False else prof, teppich_mat(farben, r, key), (x, y, 0), seg=72, gr=gr, fix=True)
    umdrehen(gr)
def umdrehen(gr, teil='fest'):
    """Normalen der zuletzt gebauten Form nach aussen (oben)"""
    me = teile[(gr, teil)][-1].data
    if sum(p.normal.z*p.area for p in me.polygons) < 0: me.flip_normals()
def ohne_unten(o, z=-.6):
    bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < z], context='FACES'); bm.to_mesh(o.data); bm.free(); return o
def logo(h, m, pos, rot=(PI/2, 0, 0), tief=.006, **k):
    """FLiX, das i ist ein Schlaegel"""
    M = Matrix.LocRotScale(Vector(pos), Euler(rot), Vector((1, 1, 1))); g = dict(font=FETT, tief=tief, **k)
    text('FL', h*1.42, m, (-h*.62, 0, 0), (0, 0, 0), weit=M, **g); text('X', h*1.42, m, (h*1.02, 0, 0), (0, 0, 0), weit=M, **g)
    p = [(-.095, -.5), (.095, -.5), (.075, .16), (.05, .22)]+[(.115*math.cos(a)+0, .37+.14*math.sin(a)) for a in [(-.35+i*(PI+.7)/12)*1 for i in range(13)]]+[(-.05, .22), (-.075, .16)]
    form([(x*h, y*h) for x, y in p], tief*2, m, (h*.40, 0, -tief), b=0, weit=M, **k)

def dreibein(x, y, z, m, gr, w=.24, h=.3, r=.009, a0=0):
    rohr(.011, z-h*.3, m, (x, y, (z+h*.3)/2), gr=gr, seg=12); rohr(.02, .05, m, (x, y, h), gr=gr, seg=14)
    for i in range(3):
        a = a0+i*2*PI/3; e = (x+w*math.cos(a), y+w*math.sin(a)); stab((x, y, h), (*e, .02), r, m, 8, gr=gr); kugel(.016, SCHWARZ(), (*e, .016), sub=1, gr=gr); stab((x, y, h*.42), (x+w*.5*math.cos(a), y+w*.5*math.sin(a), h*.5+.01), r*.7, m, 6, gr=gr)
def trommel(pos, r, h, rot=(0, 0, 0), gr='inst', lugs=8, farbe=None, fellm=None, unten=True, **k):
    """Kessel mit Reifen, Boeckchen, Schrauben und Fell; Achse z"""
    M = Matrix.LocRotScale(Vector(pos), Euler(rot), Vector((1, 1, 1))); g = dict(gr=gr, weit=M, **k); c = CHROM()
    dreh([(r, -h/2), (r+.002, -h/2+.01), (r+.002, h/2-.01), (r, h/2)], farbe or glitzer(), seg=48, **g)
    dreh([(0, h/2+.004), (r*.5, h/2+.004), (r*.9, h/2+.003), (r+.004, h/2-.004)][::-1], fellm or fell(), seg=48, fix=True, **g)
    for z in ((h/2, -h/2) if unten else (h/2,)):
        dreh([(r+.004, z-.012), (r+.014, z-.012), (r+.015, z+.008), (r+.012, z+.014), (r+.004, z+.013), (r+.003, z+.004)], c, seg=48, **g)
    for i in range(lugs):
        a = (i+.5)*2*PI/lugs; x, y = (r+.012)*math.cos(a), (r+.012)*math.sin(a); kiste(.018, .022, min(.09, h*.4), c, (x, y, 0), (0, 0, a), b=.006, seg=2, **g); rohr(.0035, h, c, (x*1.012, y*1.012, 0), seg=6, **g)
def becken(pos, r, neig, gr, teil, dreh_=0, m=None):
    """Teilursprung = Halterung (Web schwingt es)"""
    M = Matrix.LocRotScale(Vector(pos), Euler((neig, 0, dreh_)), Vector((1, 1, 1)))
    p = [(.006, .028), (r*.12, .026), (r*.19, .012), (r*.24, .004), (r*.6, -.004), (r, -.016)]; dreh(p[::-1]+[(r*.24, .001), (.006, .02)][:0], GOLD(), seg=56, gr=gr, teil=teil, weit=M); me = teile[(gr, teil)][-1].data
    for a, b in ((-.0015, 1),): dreh([(q, z+a) for q, z in p], metall('#a87a30', .35), seg=40, gr=gr, teil=teil, weit=M)
    rohr(.016, .012, SCHWARZ(), (0, 0, .034), gr=gr, teil=teil, weit=M, seg=14); rohr(.012, .018, CHROM(), (0, 0, .048), gr=gr, teil=teil, weit=M, seg=6)
def fell_matt():
    """Fell ohne jeden Glanz: spiegelt nichts und wird im Scheinwerfer nicht weiss"""
    def f():
        k = N('fellmatt'); a = k.noise(k.loc(), 14, 4); d = k.n('VectorMath', operation='LENGTH'); k.l(k.attr('loc').outputs['Vector'], d.inputs[0])
        c = k.mix(k.ramp(a, [(.4, 0.), (.75, .35)]), '#cfc3ab', '#a99b82'); c = k.mix(k.ramp(d.outputs[1], [(.0, .35), (.1, 0.)]), c, '#7d7162'); return k.fertig(c, 1, f0=(.0,)*3)
    return frei('fellmatt', f)
# Aufbau fuer Rechtshaender; lokal sitzt man bei +y und schaut nach -y, links ist dann +x
SETZ = dict(snare=(.36, .33, .575), hat=(.74, .17, .86), tom1=(.185, -.02, .755), tom2=(-.185, -.02, .755), tom3=(-.56, .36, .37), crash=(.62, -.26, 1.20), ride=(-.74, -.10, 1.08), hocker=(0, .92))
def schlagzeug(x, y, rot, gr='inst', logo_=True, mikros=False, matt=False):
    """Bassdrum zeigt lokal nach -y (Publikum), gespielt wird von +y"""
    W = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); alt = {k: len(v) for k, v in teile.items()}
    c = CHROM(); s = STAHL(); B = .28; fm = fell_matt() if matt else None
    trommel((0, -.08, B+.02), B, .40, (PI/2, 0, 0), gr, 10, fellm=fm or fell('#f6efe0'))
    for y_ in (-.283, .123): dreh([(B-.012, -.02), (B+.022, -.02), (B+.024, .02), (B-.008, .022)], lack('#d8450f', .2), (0, y_, B+.02), (PI/2, 0, 0), seg=48, gr=gr)
    dreh([(0, 0), (B*.5, 0), (B*.9, .001), (B+.004, .008)], fm or fell('#e9dfcb'), (0, .1235, B+.02), (-PI/2, 0, 0), seg=48, gr=gr, fix=True)      # Schlagfell
    if logo_: logo(.115, lack('#e4500f', .4), (0, -.2875, B+.03), gr=gr, tief=.002)
    for q in (-1, 1): stab((q*.2, -.2, .16), (q*.34, -.34, .015), .009, c, gr=gr)
    # Toms: beide Felle zur Spielerin geneigt und leicht zueinander
    for n, r, h in (('tom1', .135, .19), ('tom2', .15, .21)):
        p = SETZ[n]; q = 1 if p[0] > 0 else -1; trommel(p, r, h, (-.42, -q*.16, 0), gr, 6, fellm=fm); stab((q*.03, -.09, .66), (p[0]-q*r*.55, p[1]-.05, p[2]-.03), .012, c, gr=gr)
    rohr(.018, .16, c, (0, -.09, .64), gr=gr); kugel(.026, c, (0, -.09, .70), gr=gr, sub=2)
    fx, fy, fz = SETZ['tom3']; trommel((fx, fy, fz), .2, .38, (-.07, .05, .2), gr, 8, fellm=fm)
    for i in range(3): a = i*2*PI/3+.5; stab((fx+.22*math.cos(a), fy+.22*math.sin(a), .45), (fx+.24*math.cos(a), fy+.24*math.sin(a), .01), .007, c, gr=gr); kugel(.014, SCHWARZ(), (fx+.24*math.cos(a), fy+.24*math.sin(a), .014), sub=1, gr=gr)
    sx, sy, sz = SETZ['snare']; trommel((sx, sy, sz), .175, .14, (-.09, -.04, 0), gr, 10, metall('#b9bcc4', .3), fellm=fm); dreibein(sx, sy, .48, c, gr, .22)
    [stab((sx, sy, .46), (sx+.15*math.cos(a), sy+.15*math.sin(a), .505), .007, c, 6, gr=gr) for a in (.3, 2.4, 4.5)]
    hx, hy, hz = SETZ['hat']; dreibein(hx, hy, hz+.03, c, gr, .2, a0=.4); becken((hx, hy, hz-.02), .175, -.03, gr, 'hat1'); becken((hx, hy, hz), .175, -.03, gr, 'hat2')
    kiste(.09, .25, .012, s, (hx-.02, hy+.16, .06), (.24, 0, .1), gr=gr)
    for n, r in (('crash', .21), ('ride', .25)):
        p = SETZ[n]; q = 1 if p[0] > 0 else -1; dreibein(p[0], p[1], p[2]-.01, c, gr, .28, a0=1 if q < 0 else 0); becken(p, r, -.26, gr, n, -q*.45)
    # Hocker, Pedal, Stoecke
    ox, oy = SETZ['hocker']; dreibein(ox, oy, .44, s, gr, .24, a0=.5); kissen(.36, .36, .09, leder('#1d1b1d', '#2c2629'), (ox, oy, .49), prall=.35, gr=gr, sub=3)
    kiste(.08, .24, .012, s, (0, .36, .06), (.24, 0, 0), gr=gr); kiste(.1, .28, .01, SCHWARZ(), (0, .36, .012), gr=gr); stab((-.05, .25, .02), (-.05, .25, .2), .006, c, gr=gr); stab((.05, .25, .02), (.05, .25, .2), .006, c, gr=gr); stab((0, .25, .18), (0, .15, .3), .005, c, gr=gr); kugel(.026, stoff('#efe6d6'), (0, .15, .3), gr=gr, sub=2)
    stock((sx+.10, sy+.16, sz+.080), (sx-.12, sy-.19, sz+.108), gr); stock((sx-.10, sy+.18, sz+.080), (sx+.10, sy-.17, sz+.125), gr)
    if mikros:
        stab((-.98, -.45, 0), (-.98, -.45, 1.5), .009, SCHWARZ(), gr=gr); stab((-.98, -.45, 1.45), (-.15, -.25, 1.72), .007, SCHWARZ(), gr=gr); rohr(.02, .1, STAHL(), (-.12, -.24, 1.68), (-.4, .2, 0), r2=.026, gr=gr); rohr(.16, .02, GUSS(), (-.98, -.45, .01), gr=gr)
    for k_, v in teile.items():
        for o in v[alt.get(k_, 0):]: o.data.transform(W)
def stock(a, b, gr, teil='fest'):
    a, b = Vector(a), Vector(b); L = (b-a).length; q = (b-a).to_track_quat('X', 'Z').to_euler(); bm = bmesh.new()
    p = [(0, 0), (.006, .002), (.0075, .02), (.0075, L*.72), (.0045, L*.93), (.0035, L*.955), (.006, L*.975), (.0055, L*.99), (0, L)]; seg = 10; ri = [[bm.verts.new((z, 0, 0))] if r == 0 else [bm.verts.new((z, r*math.cos(2*PI*i/seg), r*math.sin(2*PI*i/seg))) for i in range(seg)] for r, z in p]
    for A, B in zip(ri, ri[1:]):
        for i in range(seg): f = list(dict.fromkeys([A[i % len(A)], A[(i+1) % len(A)], B[(i+1) % len(B)], B[i % len(B)]])); bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); setze(bm, holz('#e9c48c', '#c89a5e', .4, .15), a, q, gr=gr, teil=teil)
def uebungspad(x, y, h=.72, gr='inst', dreh_=.2):
    dreibein(x, y, h, CHROM(), gr, .27, .34, a0=.5)
    M = Matrix.Translation((x, y, h)) @ Euler((.06, 0, dreh_)).to_matrix().to_4x4(); g = dict(gr=gr, weit=M)
    rohr(.17, .035, holz('#a86c3a', '#5f3719', .4), (0, 0, .01), seg=48, **g); rohr(.166, .014, lack('#34363b', .85, .03), (0, 0, .034), seg=48, **g); dreh([(.12, .0415), (.122, .0425), (.125, .0415)], lack('#e85d1c', .6), seg=48, **g)
    p = M @ Vector((0, 0, .05)); stock(p+Vector((-.19, -.06, 0)), p+Vector((.19, .05, .004)), gr); stock(p+Vector((-.16, .09, 0)), p+Vector((.2, -.07, .012)), gr)
def notenbild(pfad, titel='Paradiddle', w=900, h=1240):
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new('RGB', (w, h), '#fbf5e6'); d = ImageDraw.Draw(im); f = ImageFont.truetype(FETT, 62); d.text((w/2, 90), titel, '#2d2622', f, anchor='mm')
    for z in range(5):
        y = 230+z*195
        for i in range(5): d.line((70, y+i*18, w-70, y+i*18), '#4a413a', 3)
        for q in (70, w//2, w-70): d.line((q, y, q, y+72), '#4a413a', 5)
        for t in range(2):
            for g_ in range(2):
                X = [110+t*(w//2-50)+g_*185+i*44 for i in range(4)]; d.rectangle((X[0]+9, y-48, X[-1]+13, y-36), '#1f1a17')
                for i, q in enumerate(X): d.ellipse((q-12, y+27, q+12, y+45), '#1f1a17'); d.line((q+11, y+34, q+11, y-46), '#1f1a17', 4)
    im.save(pfad)
def notenstaender(x, y, h, rot, pfad, gr='inst'):
    dreibein(x, y, h, SCHWARZ(), gr, .26, .3); M = Matrix.Translation((x, y, h+.17)) @ Euler((PI/2-.28, 0, rot)).to_matrix().to_4x4(); g = dict(gr=gr, weit=M)
    kiste(.5, .36, .012, SCHWARZ(), (0, 0, -.012), **g); kiste(.52, .03, .05, SCHWARZ(), (0, -.18, .012), **g); flaeche(.262, .36, bild(pfad), (-.1, .012, .002), (0, 0, .03), fix=True, **g); flaeche(.262, .36, bild(pfad), (.12, .015, .0035), (0, 0, -.04), fix=True, **g)
def metronom(x, y, s, rot, gr='inst', rot_='#b3201c'):
    """grosses Holzmetronom, Pendel extra"""
    M = Matrix.LocRotScale(Vector((x, y, 0)), Euler((0, 0, rot)), Vector((s, s, s))); g = dict(gr=gr, weit=M); m = lack(rot_, .22, .05, .25); b, t, h = .42, .34, 1.1
    def rahmen(w0, w1, d0, d1, z0, z1, mm, vorn=True):
        bm = bmesh.new(); v = [bm.verts.new((q*w/2, p*d/2, z)) for z, w, d in ((z0, w0, d0), (z1, w1, d1)) for q, p in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for f in ([(0, 1, 5, 4)] if vorn else [])+[(1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)]: bm.faces.new([v[i] for i in f])
        if vorn: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.012, segments=3, affect='EDGES')
        kante(setze(bm, mm, **g), 35)
    rahmen(b*1.22, b*1.22, t*1.25, t*1.25, 0, .07, m); rahmen(b*1.12, b*1.1, t*1.15, t*1.12, .07, .22, m); kiste(b*1.16, t*1.18, .018, MESSING(), (0, 0, .226), **g); rahmen(b, .2, t, .17, .235, h, m)
    n = Vector((0, -(h-.235), -(t-.17)/2)).normalized(); w = math.atan2((t-.17)/2, h-.235)
    P = Matrix.Translation((0, -t/2-.004, .235)) @ Euler((PI/2-w, 0, 0)).to_matrix().to_4x4(); g2 = dict(gr=gr, weit=M @ P)
    form([(-.155, .06), (.155, .06), (.085, .80), (-.085, .80)], .006, lack('#f0dfb8', .6), (0, 0, 0), **g2)
    for i in range(13): kiste(.07 if i % 3 else .11, .006, .002, lack('#8a1512', .6), (0, .14+i*.05, .0075), b=0, **g2)
    form([(-.17, .045), (.17, .045), (.165, .065), (-.165, .065)], .02, MESSING(), **g2); kugel(.02, MESSING(), (0, .09, .03), **g2)
    g3 = dict(gr=gr, teil='pendel', weit=M @ P); kiste(.009, .78, .005, STAHL(), (0, .47, .032), b=.001, **g3); form([(-.04, .60), (.04, .60), (.028, .68), (-.028, .68)], .022, MESSING(), (0, 0, .024), **g3)
    return M @ P @ Vector((0, .09, .03)), (M @ P).to_3x3() @ Vector((0, 0, 1))
def topf(x, y, r, h, gr, m=None): dreh([(r*.72, 0), (r*.95, h*.8), (r*1.08, h*.8), (r*1.1, h), (r*.98, h), (r*.93, h*.86), (0, h*.86)], m or lack('#c65a2e', .7, .035, .4), (x, y, 0), seg=32, gr=gr); rohr(r*.92, .01, lack('#3a2416', 1, .02), (x, y, h*.88), gr=gr)
def blattpflanze(x, y, h, n=16, gr='moeb', l=.42, topfr=.17, seed=1):
    rr = random.Random(seed); topf(x, y, topfr, .3, gr)
    def f():
        k = N('blatt'); a = k.noise(k.loc((1, 6, 1)), 5, 3); return k.fertig(k.var(k.ramp(a, [(.3, '#1d5a26'), (.7, '#4b9a3c')]), .5, .03), .4, a, .3, .004)
    m = frei('blatt', f)
    for i in range(n):
        a = i*2.4+rr.random()*.5; st = .25+.75*i/n; z0 = .28; L = l*(.75+.4*rr.random()); neig = .35+.75*(1-st); ze = h*st
        p1 = Vector((x+math.cos(a)*.05, y+math.sin(a)*.05, z0)); p2 = Vector((x+math.cos(a)*(.10+.16*(1-st)), y+math.sin(a)*(.10+.16*(1-st)), max(.4, ze))); schlauch([p1, (p1+p2)/2+Vector((0, 0, .06)), p2], .006, m, 5, gr=gr)
        bm = bmesh.new(); nx, ny = 8, 4; V = []
        for u in range(nx+1):
            t = u/nx; w = L*.24*math.sin(PI*t**.75)*(1-.15*t)+.002
            V.append([bm.verts.new((t*L, (j/ny*2-1)*w, abs(j/ny*2-1)*w*.35-t*t*L*.42)) for j in range(ny+1)])
        for u in range(nx):
            for j in range(ny): bm.faces.new((V[u][j], V[u+1][j], V[u+1][j+1], V[u][j+1]))
        setze(bm, m, p2, (0, -.9+neig*.9, a), gr=gr)
def sessel(x, y, rot, m, gr='moeb', kissen_=None, sc=1):
    M = Matrix.LocRotScale(Vector((x, y, 0)), Euler((0, 0, rot)), Vector((sc,)*3)); g = dict(gr=gr, weit=M)
    kissen(.86, .80, .22, m, (0, 0, .22), prall=.12, **g); kissen(.60, .66, .18, m, (0, -.06, .40), prall=.5, **g); kissen(.66, .22, .62, m, (0, .31, .66), (-.16, 0, 0), prall=.35, **g)
    for q in (-1, 1): kissen(.18, .76, .40, m, (q*.37, -.02, .37), prall=.25, **g); [rohr(.022, .12, holz('#6a4022', '#3a2110', .4), (q*.32, p*.3, .06), r2=.03, **g) for p in (-1, 1)]
    if kissen_: kissen(.36, .34, .16, kissen_, (.08, .1, .60), (1.2, .15, .2), prall=.8, **g)
def lichterkette(a, b, n, durch, gr='moeb', farben=(GLUT,), lichter=0, W=1.2, r=.028, W0=9):
    a, b = Vector(a), Vector(b); P = [a.lerp(b, i/(2*n))-Vector((0, 0, durch*4*(i/(2*n))*(1-i/(2*n)))) for i in range(2*n+1)]; schlauch(P[::2]+([] if P[-1] in P[::2] else [P[-1]]), .005, lack('#2a231c', .7), 6, gr=gr, glatt=3)
    for i in range(n):
        p = P[2*i+1]; f = farben[i % len(farben)]; rohr(.011, .03, SCHWARZ(), p-Vector((0, 0, .018)), gr=gr, seg=8); dreh([(0, -.075), (r*.6, -.068), (r, -.045), (r*.85, -.018), (r*.42, 0)], gluehen(f, W0), p-Vector((0, 0, .03)), seg=12, gr=gr)
        BIRNEN.append((p.x, p.y, p.z-.07, f))
        if lichter and i % lichter == lichter//2: lampe('POINT', p-Vector((0, 0, .14)), f, W*lichter, .05)
BIRNEN = []
def tuer(x, y, rot, b, h, m, gr='wand', glas=False, rund=False, rahmen=None, knauf=1, teil='fest', aussicht=None):
    """Tuer mit Rahmen, zeigt lokal nach -y"""
    M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); g = dict(gr=gr, weit=M); gt = dict(gr=gr, teil=teil, weit=M); ra = rahmen or holz('#8a552c', '#4a2912', .5)
    for q in (-1, 1): kiste(h+.1, .13, .12, ra, (q*(b/2+.055), -.03, h/2+.02), (0, PI/2, 0), **g)
    kiste(b+.34, .15, .14, ra, (0, -.035, h+.06), **g)
    if glas:
        for q in (-1, 1): kiste(h-.02, .045, .09, m, (q*(b/2-.045), 0, h/2), (0, PI/2, 0), **gt)
        for z, d in ((h-.05, .10), (.11, .2), (h*.4, .07), (h*.7, .035)): kiste(b-.17, .042, d, m, (0, 0, z), **gt)
        kiste(h-.2, .04, .035, m, (0, 0, h/2), (0, PI/2, 0), **gt)
    else:
        n = 5; w = b/n
        for i in range(n): kiste(h, .045, w-.004, m, (-b/2+w*(i+.5), 0, h/2), (0, PI/2, 0), b=.006, **gt)
        for z in (h*.2, h*.78): kiste(b-.05, .03, .12, m, (0, -.03, z), b=.008, **gt); kiste(b*.55, .012, .035, GUSS(), (-knauf*b*.2, -.05, z), **gt); [kugel(.009, GUSS(), (-knauf*b*.2+d, -.058, z), sub=1, **gt) for d in (-.15, 0, .15)]
        if rund: dreh([(.13, -.02), (.17, -.02), (.18, .01), (.13, .02)], ra, (0, -.03, h*.6), (PI/2, 0, 0), **gt); rohr(.135, .01, aussicht or gluehen('#ffd48a', 1.1), (0, -.028, h*.6), (PI/2, 0, 0), **gt)
    kugel(.032, MESSING(), (knauf*(b/2-.09), -.075, h*.46), **gt); rohr(.035, .01, MESSING(), (knauf*(b/2-.09), -.03, h*.46), (PI/2, 0, 0), **gt); rohr(.012, .05, MESSING(), (knauf*(b/2-.09), -.05, h*.46), (PI/2, 0, 0), **gt)
def schildchen(txt, x, y, z, w, h, grund, schrift, rot=0, gr='moeb', unter=None, kipp=0, tief=.03, s=.5):
    M = Matrix.Translation((x, y, z)) @ Euler((0, kipp, rot)).to_matrix().to_4x4(); g = dict(gr=gr, weit=M); kiste(w, tief, h, grund, (0, 0, 0), b=.008, **g); text(txt, h*s, schrift, (0, -tief/2-.001, .12*h if unter else 0), font=FETT, tief=.002, **g)
    if unter: text(unter, h*.24, schrift, (0, -tief/2-.001, -.28*h), font=FETT, tief=.002, **g)
def katze(x, y, z, rot, gr='moeb'):
    def f():
        k = N('katze'); w = k.n('TexWave'); k.l(k.loc(), w.inputs['Vector']); w.inputs['Scale'].default_value = 5.5; w.inputs['Distortion'].default_value = 2.5; fa = k.noise(k.loc((1, 1, 1)), 120, 3, .8)
        c = k.mix(k.ramp(w.outputs[1], [(.45, 0.), (.7, 1.)]), '#e8963e', '#b85d1b'); c = k.mix(k.ramp(fa, [(.35, .5), (.6, 0.)]), c, '#8d4413'); return k.fertig(c, .95, fa, .8, .008, (.015,)*3, **{'Sheen Weight': .5})
    m = frei('katze', f); weiss = stoff('#f5e6cf', web=120); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'); g = dict(gr=gr, weit=M, fix=True)
    def fellk(r, p, sc, mm=m, amp=.012, sub=4):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); bm.normal_update(); beule(bm, amp, 9, p[0]*9); setze(bm, mm, p, sc=sc, **g)
    fellk(.17, (0, .03, .10), (1.25, .95, .68)); fellk(.12, (.12, .0, .10), (1, 1, .8)); fellk(.088, (-.15, -.09, .085), (1.08, 1, .92)); fellk(.036, (-.18, -.16, .066), (1.3, .9, .8), weiss, .003, 3)
    for q in (-1, 1): dreh([(.034, 0), (.02, .03), (.003, .06)], m, (-.15+q*.05, -.075, .15), (.1, q*.3, 0), seg=10, **g); schlauch([(-.17+q*.04-.018, -.165+q*.0, .095), (-.17+q*.04, -.17, .089), (-.17+q*.04+.018, -.165, .095)], .003, lack('#4a2410', .6), 6, **g)
    kugel(.009, lack('#e2807c', .5), (-.18, -.193, .075), sub=2, **g); schlauch([(.22, .04, .08), (.24, -.10, .05), (.12, -.20, .04), (-.04, -.215, .04), (-.12, -.21, .035)], .03, m, 10, radien=[.034, .035, .034, .03, .018], **g)
