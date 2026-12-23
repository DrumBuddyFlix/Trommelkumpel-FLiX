"""Flix: Figur mit echten Haarstraehnen. Schaut nach -y, 1 Einheit = Kopfradius (Web skaliert). Farbe+Verschattung stecken in den Punkten."""
from moebel import *
MODUS = sys.argv[1] if len(sys.argv) > 1 else 'probe'
neu(); KZ = 2.42; K = Vector((.965, .95, 1.10)); C = Vector((0, 0, KZ))
wk = lambda a, b, x: (lambda t: t*t*(3-2*t))(min(1, max(0, (x-a)/(b-a))))
def ob(d, r=1): d = Vector(d).normalized(); return C+Vector((d.x*K.x, d.y*K.y, d.z*K.z))*r*gesicht(d)
def gesicht(d):
    """Baeckchen, Augenmulden, schmaleres Kinn"""
    f = 1.; 
    for s in (-1, 1): f += .055*math.exp(-((d-Vector((s*.52, -.78, -.22))).length/.27)**2) - .05*math.exp(-((d-Vector((s*.36, -.90, .12))).length/.21)**2)
    return f+.02*math.exp(-((d-Vector((0, -.93, .42))).length/.4)**2)
# ---- Materialien
def haut():
    k = N('haut'); p = k.n('NewGeometry').outputs['Position']; c = k.mix(k.ramp(k.noise(k.loc(), 3, 4), [(.3, 0.), (.7, .4)]), '#f7c3a0', '#f2b18c')
    for s in (-1, 1):
        for q, r, col, st in ((ob((s*.56, -.76, -.20)), .34, '#f08a72', .75),):
            d = k.n('VectorMath', operation='DISTANCE'); k.l(p, d.inputs[0]); d.inputs[1].default_value = q; c = k.mix(k.ramp(k.math('DIVIDE', d.outputs[1], r), [(.0, st), (1., 0.)]), c, col)
    d = k.n('VectorMath', operation='DISTANCE'); k.l(p, d.inputs[0]); d.inputs[1].default_value = ob((0, -1, -.09), 1.12); c = k.mix(k.ramp(d.outputs[1], [(.05, .45), (.26, 0.)]), c, '#e88468'); return k.fertig(c, .46)
HAUT = frei('haut', haut)
def haar(key, a, b, c_):
    def f():
        k = N('haar'); r = k.attr('rnd').outputs['Fac']; t = k.attr('spitze').outputs['Fac']; c = k.mix(r, a, b); c = k.mix(k.ramp(t, [(0, .45), (.4, 0.)]), c, c_); return k.fertig(k.var(c, .07, .006), .42)
    return frei(('haar', key), f)
HAAR = haar('bart', '#94562f', '#a8683a', '#7c4524'); GRUND = lack('#875029', .8); KHAAR = haar('kopf', '#6b4327', '#805331', '#573520'); KGRUND = lack('#5f3b22', .8); BRAUE = haar('b', '#5a3820', '#6e4729', '#432815')
HOOD = stoff('#25a899', '#1d9486', web=60, falten=.4); BUND = stoff('#f5863a', '#e06f24', web=60); JEANS = stoff('#2b3140', '#222734', web=90); WEISS = lack('#f4f4f1', .4); SOHLE = lack('#dfe3e6', .5)
# ---- Straehnen
def straehnen(liste, m, teil, seiten=3):
    """liste = [(Punkte, Dicke, Zufall)] -> ein Mesh"""
    co, fa, rn, sp = [], [], [], []
    for P, dick, r in liste:
        n = len(P); b0 = len(co)
        for i, p in enumerate(P):
            t = (P[min(n-1, i+1)]-P[max(0, i-1)]).normalized(); a = (p-C); s = t.cross(a); s = s.normalized() if s.length > 1e-4 else Vector((1, 0, 0)); u = s.cross(t); w = dick*(1-(i/(n-1))**2.2*.92)*(.35+.65*math.sin(PI*min(.5, i/(n-1)*1.3)))
            if i == n-1: co.append(p); rn.append(r); sp.append(1); break
            for j in range(seiten): q = 2*PI*j/seiten+PI/2; co.append(p+s*math.cos(q)*w+u*math.sin(q)*w*.62); rn.append(r); sp.append(i/(n-1))
        for i in range(n-2):
            for j in range(seiten): A = b0+i*seiten; fa.append((A+j, A+(j+1) % seiten, A+seiten+(j+1) % seiten, A+seiten+j))
        A = b0+(n-2)*seiten; [fa.append((A+j, A+(j+1) % seiten, b0+(n-1)*seiten)) for j in range(seiten)]
    me = bpy.data.meshes.new('s'); me.from_pydata([tuple(c) for c in co], [], fa); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = setze(bm, m, gr='flix', teil=teil)
    o.data.attributes['rnd'].data.foreach_set('value', np.array(rn, 'f')); a = o.data.attributes.new('spitze', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.array(sp, 'f')); return o
def richtung(i, n):
    z = 1-2*(i+.5)/n; a = i*2.399963; r = math.sqrt(1-z*z); return Vector((r*math.cos(a), r*math.sin(a), z))
def lerp(a, b, t): return a+(b-a)*t
haarm = lambda d: d.z-lerp(.70+.075*math.exp(-((abs(d.x)-.40)/.17)**2)-wk(.46, .93, abs(d.x))*.70, -.72, wk(.30, -.12, -d.y))
bartm = lambda d: (-.43+wk(.60, .97, abs(d.x))*.42)-d.z-wk(.1, -.35, -d.y)*.5
mund = Vector((0, -1, -.44)).normalized()
def mundfrei(d): return ((d.x)/.275)**2+((d.z+.43)/.135)**2 > 1 or d.y > 0
# Schaedel und Unterhaar
def huelle(m, teil, maske=None, r0=1, rx=0, seg=(72, 48)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg[0], v_segments=seg[1], radius=1)
    for v in bm.verts: d = v.co.normalized(); v.co = ob(d, (.955+(r0+rx-.955)*wk(-.05, .07, maske(d))) if maske else 1)
    if maske: bmesh.ops.delete(bm, geom=[f for f in bm.faces if maske(f.calc_center_median().normalized()-C*0 if False else ((f.calc_center_median()-C).normalized())) < -.16], context='FACES')
    bm.normal_update(); return setze(bm, m, gr='flix', teil=teil, fix=True)
huelle(HAUT, 'kopf'); huelle(KGRUND, 'kopf', haarm, .985, .062, (128, 84)); huelle(GRUND, 'kopf', lambda d: min(bartm(d), 9 if d.y > 0 else (math.sqrt((d.x/.275)**2+((d.z+.43)/.135)**2)-1)*.2), .985, .062, (128, 84))
Rr = random.Random(5); rv = lambda s: Vector((Rr.uniform(-s, s), Rr.uniform(-s, s), Rr.uniform(-s, s))); DUTT = Vector((0, .27, 1.02)); L = []
n = 6600
for i in range(n):                       # Kopfhaar: nach oben zum Dutt gekaemmt
    d = (richtung(i, n)+rv(.03)).normalized()
    if haarm(d) < .0 or d.z > .93: continue
    if Rr.random() > (.50 if haarm(d) > .12 else 1): continue
    z = DUTT.normalized(); w = d.angle(z); P = []; lift = .045+Rr.random()*.018; ziel = min(1, (.55+Rr.random()*.25)/max(w, .3)) if w > .9 else 1; q = Rr.uniform(-.018, .018)
    for j in range(5): t = j/4; e = d.slerp(z, t*ziel) if w > .02 else d; e = (e+Vector((q*math.sin(PI*t), 0, 0))).normalized(); P.append(ob(e, 1.02+lift*math.sin(PI*(.06+.80*t))))
    L.append((P, .020+Rr.random()*.012, Rr.random()))
for s_ in (-1, 1):                      # lose Straehnen an Schlaefe und Nacken
    for q in range(7):
        a = Vector((s_*(.90+.02*q), -.30+.17*q, .34-.05*q)).normalized(); k = .16+.12*Rr.random(); L.append(([ob(a, 1.03), ob((a+Vector((s_*.05, .02, -k*.5))).normalized(), 1.10), ob((a+Vector((s_*.03, .05, -k))).normalized(), 1.09+.03*Rr.random()), ob((a+Vector((s_*.06, .10, -k*1.4))).normalized(), 1.12+.05*Rr.random())], .012, Rr.random()))
log('Haar', len(L)); straehnen(L, KHAAR, 'kopf'); L = []
n = 11000
for i in range(n):                       # Bart
    d = (richtung(i, n)+rv(.03)).normalized(); b = bartm(d)
    if b < 0 or not mundfrei(d) or d.z < -.97: continue
    unten = wk(-.2, -.85, d.z); voll = wk(-.02, .16, b); l = (.15+.05*Rr.random())*(.55+.45*voll); g = Vector((-d.x*.35, d.y*.2, -1)); g = (g-d*g.dot(d)*.92).normalized(); g = (g+rv(.045)).normalized(); P = []
    for j in range(4): t = j/3; e = (d+g*l*t).normalized(); P.append(ob(e, 1.010+(.070+.035*unten)*voll*math.sin(PI*.5*min(1, .55+t*.6))+.012*math.sin(PI*t)-.022*max(0, t-.66)/.34))
    L.append((P, .014+Rr.random()*.009, Rr.random()))
log('Bart', len(L)); straehnen(L, HAAR, 'kopf'); L = []
for s in (-1, 1):                        # Schnurrbart
    for i in range(170):
        u = Rr.random(); v = Rr.uniform(-1, 1); a = ob((s*(.02+.17*u), -1, -.235+.035*v-.05*u), 1.055+.02*(1-v*v)); e = ob((s*(.36+.12*Rr.random()), -.93, -.37-.05*u+.03*v), 1.05); m_ = a.lerp(e, .5)+Vector((0, -.045, .028)); L.append(([a, a.lerp(m_, .55)+Vector((0, -.018, .012)), m_, m_.lerp(e, .6)+Vector((0, -.005, .006)), e+Vector((s*.02, 0, .03*Rr.random()))], .018, Rr.random()))
straehnen(L, HAAR, 'kopf')
# Dutt
dz = C+Vector((0, .36, 1.30)); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=.285); setze(bm, KGRUND, dz, gr='flix', teil='kopf'); L = []
for i in range(420):
    a = richtung(i, 420); ach = (Vector((.25*math.sin(i*1.3), .3*math.cos(i*.7), 1))+a*.12).normalized(); r = .280+.045*Rr.random()**2; P = [dz+Matrix.Rotation(t*(1.3+.5*(i % 3)/2)-.6, 3, ach) @ a*(r+.018*math.sin(PI*t)) for t in (0, .25, .5, .75, 1)]; L.append((P, .023, Rr.random()))
for i in range(26): a = richtung(i*9+4, 420); L.append(([dz+a*.26, dz+a*.33+rv(.02), dz+a*.38+Vector((0, 0, .03))+rv(.04), dz+a*.40+Vector((0, 0, .05))+rv(.06)], .009, Rr.random()))
straehnen(L, KHAAR, 'kopf'); dreh([(.15+.05*math.cos(a), .055*math.sin(a)) for a in [j*PI/6 for j in range(13)]], BUND, C+Vector((0, .285, 1.06)), (-.27, 0, 0), seg=40, gr='flix', teil='kopf')
# Ohren, Nase
for s in (-1, 1):
    kugel(.20, HAUT, C+Vector((s*.985, .04, .0)), (.48, .78, 1.1), 4, (0, s*.18, s*-.35), gr='flix', teil='kopf', fix=True); kugel(.115, lack('#dd8f70', .5), C+Vector((s*1.05, -.035, .01)), (.4, .65, 1.05), 3, (0, s*.18, s*-.35), gr='flix', teil='kopf')
kugel(.135, HAUT, ob((0, -1, -.09), 1.06), (.98, 1.12, 1.14), 4, gr='flix', teil='kopf', fix=True)
# Augen: Ringe statt Bildern, damit sie aus der Naehe scharf bleiben
A = {}; ar = .250
for s, nm in ((-1, 'R'), (1, 'L')):
    p = C+Vector((s*.345, -.735, .125)); A[nm] = p; rot = (PI/2+.0, 0, s*.10); T = 'auge'+nm; kap = lambda w0, w1, m, k=1, n_=5: dreh([(ar*k*math.sin(w0+(w1-w0)*j/n_), ar*k*math.cos(w0+(w1-w0)*j/n_)) for j in range(n_+1)][::-1], m, p, rot, seg=48, gr='flix', teil=T, winkel=180)
    au = lambda h: lack(h, .06, .05, 0); kap(0, .285, au('#0b0a0c'), 1.02, 4)
    for q, (w0, w1, h) in enumerate(((.285, .345, '#2f6187'), (.345, .41, '#437ea6'), (.41, .485, '#78adc8'), (.485, .55, '#4a82a3'), (.55, .605, '#1b3849'))): kap(w0, w1, au(h), 1.012, 2)
    kap(.60, 1.75, au('#fbf8f4'), 1.0, 8)
    for x_, z_, r_ in ((-.078, .085, .050), (.070, -.072, .022)): kugel(r_, gluehen('#ffffff', 1), p+Vector((x_, -ar*.955, z_)), (1, .35, 1), 2, gr='flix', teil='glanz')
    # Lid (dreht sich um die Augenmitte) mit Wimpernkante
    bm = bmesh.new(); nx, ny = 28, 9; V2 = [[bm.verts.new(Vector((math.cos(a:=PI*i/nx)*math.cos(e:=(j/ny)*1.35), -math.sin(a)*math.cos(e), math.sin(e)))*ar*1.075) for i in range(nx+1)] for j in range(ny+1)]
    [bm.faces.new((V2[j][i], V2[j+1][i], V2[j+1][i+1], V2[j][i+1])) for j in range(ny) for i in range(nx)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); M_ = Matrix.Translation(p) @ Matrix.Rotation(-1.06, 4, 'X'); setze(bm, HAUT, (0, 0, 0), gr='flix', teil='lid'+nm, fix=True, weit=M_)
    if teile[('flix', 'lid'+nm)][-1].data.polygons[40].normal.dot(teile[('flix', 'lid'+nm)][-1].data.polygons[40].center-p) < 0: teile[('flix', 'lid'+nm)][-1].data.flip_normals()
    schlauch([Vector((math.cos(a), -math.sin(a), -.015))*ar*1.085 for a in [PI*(.06+.88*i/12) for i in range(13)]], .011, lack('#3a1a0c', .7), 6, gr='flix', teil='lid'+nm, weit=M_)
    L = []                               # eine kraeftige Braue je Auge
    for i in range(130): u = Rr.random(); v = Rr.uniform(-1, 1); x_ = s*(.15+.40*u); zz = .420+.050*math.sin(PI*(.18+.72*u))+v*.034*(1-.35*u); a = ob((x_, -.93, zz), 1.035+.012*(1-v*v)); b = ob((x_+s*.12, -.93+.04*u, zz+.012-.03*u), 1.05); L.append(([a, a.lerp(b, .4)+Vector((0, -.018, .006)), a.lerp(b, .75)+Vector((0, -.012, .004)), b], .019, Rr.random()))
    straehnen(L, BRAUE, 'braue'+nm)
# Mund: lachend, oben Zaehne, unten Zunge
def mundflaeche(m, form_, k, teil='mund'):
    bm = bmesh.new(); mi = bm.verts.new(ob((0, -1, form_(0, 0)[1]), k)); ring = [bm.verts.new(ob((form_(math.cos(t), math.sin(t))[0], -1, form_(math.cos(t), math.sin(t))[1]), k)) for t in [i*2*PI/40 for i in range(40)]]; [bm.faces.new((mi, ring[i], ring[(i+1) % 40])) for i in range(40)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); setze(bm, m, gr='flix', teil=teil)
    if teile[('flix', teil)][-1].data.polygons[0].normal.y > 0: teile[('flix', teil)][-1].data.flip_normals()
mundflaeche(lack('#4a1414', .5), lambda x, y: (x*.27, -.425+y*.15*(1 if y < 0 else .42)-.0*x+.035*x*x), 1.022); mundflaeche(lack('#fffaf2', .15), lambda x, y: (x*.225, -.402+y*.034+.034*x*x), 1.032); mundflaeche(lack('#e2685c', .3), lambda x, y: (x*.14, -.5255+y*.034), 1.030)
# ---- Koerper
def falten(prof, m, teil, pos=(0, 0, 0), rot=(0, 0, 0), sc=1, amp=.02, fr=5, seg=56, ny=40, **k):
    """weicher Drehkoerper mit Stofffalten"""
    z0, z1 = prof[0][1], prof[-1][1]; o = dreh(prof, m, seg=seg, gr='flix', teil=teil, winkel=180); bm = bmesh.new(); bm.from_mesh(o.data); teile[('flix', teil)].remove(o); bpy.data.objects.remove(o); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z) > .06], cuts=1); bm.normal_update(); s = Rr.random()*40
    for v in bm.verts: c = v.co; t = (c.z-z0)/(z1-z0); h = noise.noise(Vector((c.x*2.2+s, c.y*2.2, c.z*fr))); v.co += v.normal*(h*amp*math.sin(PI*min(1, max(0, t)))**.5)
    bm.normal_update(); [bm.loops.layers.float_vector.remove(l) for l in []]; 
    for l in list(bm.verts.layers.float_vector): bm.verts.layers.float_vector.remove(l)
    for l in list(bm.verts.layers.float): bm.verts.layers.float.remove(l)
    r = setze(bm, m, pos, rot, sc=sc, gr='flix', teil=teil, **k); return r
falten([(.0, .60), (.50, .60), (.60, .66), (.63, .80), (.60, 1.05), (.54, 1.28), (.42, 1.46), (.25, 1.56), (0, 1.58)], HOOD, 'rumpf', sc=(1, .84, 1), amp=.045)
dreh([(.48, .53), (.575, .53), (.60, .56), (.60, .64), (.565, .67)], BUND, sc=(1, .84, 1), seg=72, gr='flix', teil='rumpf')
for i in range(48): a = i*2*PI/48; stab((.603*math.cos(a), .506*math.sin(a), .545), (.603*math.cos(a), .506*math.sin(a), .655), .008, BUND, 4, gr='flix', teil='rumpf')
schlauch([(.40*math.cos(a), .02+.34*math.sin(a), 1.50+.06*math.sin(a)) for a in [i*2*PI/14 for i in range(14)]], .13, HOOD, 14, True, gr='flix', teil='rumpf'); kissen(.86, .34, .52, HOOD, (0, .44, 1.36), (.35, 0, 0), prall=.6, amp=.03, gr='flix', teil='rumpf')
kissen(.62, .13, .36, stoff('#219a8c', '#1a8779', web=60), (0, -.485, .87), (-.06, 0, 0), prall=.35, amp=.012, gr='flix', teil='rumpf', sub=3)
for s in (-1, 1): schlauch([(s*.13, -.37, 1.44), (s*.15, -.475, 1.34), (s*.14, -.515, 1.20), (s*.15, -.52, 1.10)], .016, stoff('#f8f2e6'), 8, gr='flix', teil='rumpf'); rohr(.021, .07, metall('#e8b84a', .3), (s*.15, -.522, 1.07), gr='flix', teil='rumpf', seg=10)
SCH = {}
for s, nm in ((-1, 'R'), (1, 'L')):
    T = 'arm'+nm; S0 = Vector((s*.47, .0, 1.36)); SCH[nm] = S0; W = Matrix.Translation(S0) @ Matrix.Rotation(s*-.42, 4, 'Y'); g = dict(gr='flix', teil=T, weit=W)
    P = [(.0, .11), (.13, .09), (.185, -.02), (.18, -.25), (.17, -.48), (.165, -.60), (.13, -.64), (0, -.64)][::-1]; falten(P, HOOD, T, amp=.035, fr=9, seg=32, weit=W)
    dreh([(.12, -.715), (.142, -.71), (.150, -.68), (.148, -.63), (.13, -.61)], BUND, seg=36, **g)
    h = (0, -.01, -.83); kugel(.135, HAUT, h, (.88, .78, 1.0), 4, fix=True, **g)
    for q in range(4): schlauch([(-.075+q*.05, -.05, -.88), (-.08+q*.053, -.085, -.945), (-.075+q*.05, -.055, -1.0+(.012 if q in (0, 3) else 0)), (-.07+q*.047, .0, -.985)], .036, HAUT, 10, radien=[.036, .037, .034, .026], fix=True, **g)
    schlauch([(-s*.08, -.03, -.80), (-s*.135, -.075, -.86), (-s*.13, -.095, -.93)], .038, HAUT, 10, radien=[.042, .04, .028], fix=True, **g)
    if nm == 'R': a, b = W @ Vector((.03, .22, -.93)), W @ Vector((-.05, -.85, -.90)); L_ = b-a; g2 = holz('#ecca95', '#cda068', .35, .1); stab(a, a+L_*.80, .026, g2, 12, r2=.024, gr='flix', teil=T); stab(a+L_*.80, a+L_*.95, .024, g2, 12, r2=.013, gr='flix', teil=T); kugel(.034, g2, b, (1, 1.35, 1), 3, gr='flix', teil=T)
for s, nm in ((-1, 'R'), (1, 'L')):
    T = 'bein'+nm; x = s*.23; falten([(0, .12), (.17, .12), (.185, .2), (.19, .4), (.21, .6), (0, .64)], JEANS, T, (x, 0, 0), amp=.03, fr=12, seg=28); dreh([(.17, .11), (.205, .115), (.212, .16), (.18, .175)], stoff('#39415a', web=90), (x, 0, 0), seg=32, gr='flix', teil=T)
    kissen(.34, .60, .30, WEISS, (x, -.11, .135), prall=.55, amp=.004, gr='flix', teil=T, sub=3); kissen(.37, .65, .10, SOHLE, (x, -.11, .05), prall=.1, amp=0, gr='flix', teil=T); kissen(.375, .3, .045, stoff('#25a899'), (x, -.05, .075), prall=.1, amp=0, gr='flix', teil=T, sub=2)
    kissen(.20, .10, .20, WEISS, (x, -.10, .25), (.7, 0, 0), prall=.5, gr='flix', teil=T, sub=2); [schlauch([(x-.09, -.20-q*.055, .262-q*.026), (x, -.215-q*.055, .285-q*.027), (x+.09, -.20-q*.055, .262-q*.026)], .013, stoff('#e6e8ea'), 6, gr='flix', teil=T) for q in range(3)]
himmel('#ffffff', 1.0)
if MODUS == 'probe':
    himmel('#dfeaff', .75); lampe('AREA', (-2.5, -4, 5), '#ffe3c0', 420, 2.5, (0, 0, 2)); lampe('AREA', (3, 2.5, 4), '#bfe0ff', 300, 2, (0, 0, 2)); flaeche(30, 30, putz('#cfc6b8', .1), (0, 0, 0), gr='x')
    probe('f1', (0, -8.2, 2.3), (0, 0, 1.95), 560, 700, 24, 32); probe('f2', (-3.4, -5.2, 2.7), (0, 0, 2.3), 560, 700, 24, 32)
else:
    G = fuege(); s = bpy.context.scene
    lidv = [o for o in G['flix'] if o.name.split('.')[1] in ('lidR', 'lidL', 'glanz')]
    for o in G['flix']:
        me = o.data; a = me.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a
    s.render.bake.target = 'VERTEX_COLORS'; b = s.render.bake; b.use_pass_direct = b.use_pass_indirect = b.use_pass_diffuse = b.use_pass_emit = True; b.use_pass_glossy = b.use_pass_transmission = False; s.cycles.samples = max(6, 128//QT); s.cycles.max_bounces = 3
    for o in G['flix']: auswahl([o]); bpy.ops.object.bake(type='COMBINED', use_clear=True)
    log('Punkte gebacken')
    def vf(me, li, vi, F):
        n = len(me.vertices); c = np.empty(n*4, 'f'); me.color_attributes['farbe'].data.foreach_get('color', c); c = c.reshape(-1, 4)[vi]; C_ = np.empty((len(vi), 4), 'u1'); C_[:, :3] = np.clip(np.sqrt(np.clip(c[:, :3], 0, 1))*255, 0, 255); C_[:, 3] = F[li][:, 3]; return C_
    # Kennung je Material in der UV: x = Haut, y = Stoff, x+y = Haar
    for o in G['flix']:
        me = o.data; u = me.uv_layers.new(name='lm'); art = [{'haut': (1, 0), 'stoff': (0, 1), 'haar': (1, 1)}.get(m.name.split('.')[0], (0, 0)) for m in me.materials]; mi = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('material_index', mi); lt = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('loop_total', lt); w = np.repeat(np.array(art, 'f')[mi], lt, 0); w[:, 1] = 1-w[:, 1]; u.data.foreach_set('uv', w.ravel())
    z = lambda v: [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]
    ausgabe(G, 'flix', {'gelenke': {'kopf': z(C-Vector((0, 0, .85))), 'augeL': z(A['L']), 'augeR': z(A['R']), 'lidL': z(A['L']), 'lidR': z(A['R']), 'brauer': 0, 'mund': z(ob((0, -1, -.40))), 'armL': z(SCH['L']), 'armR': z(SCH['R']), 'beinL': [.23, .62, 0], 'beinR': [-.23, .62, 0], 'rumpf': [0, .6, 0]}}, vf)
