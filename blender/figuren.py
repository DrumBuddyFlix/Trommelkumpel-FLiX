"""Flix und Wirbel: Vorlage Plueschfoto, aber gestreckter und mit klarer Kontur. python plueschies.py flix|wirbel probe|backen. Schauen nach -y, Fuesse bei z=0, 1 Einheit = Flix' Kopfradius."""
from moebel import *
WER, MODUS = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'probe')
neu(); Rr = random.Random(7); K = dict(gr='f')
DR = 9.0; wk = lambda a, b, x: (lambda t: t*t*(3-2*t))(min(1, max(0, (x-a)/(b-a)))); lerp = lambda a, b, t: a+(b-a)*t
def art(name, col, col2, rough=.95):
    def f():
        k = N(name); a = k.noise(k.loc(), 5, 3); return k.fertig(k.var(k.mix(k.ramp(a, [(.3, 0.), (.7, 1.)]), col, col2), .06, .004), rough, f0=(.02,)*3)
    return frei((name, col), f)
HAUT = art('haut', '#efb688', '#ebae7e'); OHR = art('haut', '#e9a578', '#e49c6e'); WOLLE = art('haar', '#8a4f2c', '#7c4526'); WOLLT = art('haar', '#6d3b20', '#653619'); BART = art('haar', '#955530', '#874a29')
TUERK = art('stoff', '#1fa9b8', '#179dac'); TUERKD = art('stoff', '#178f9d', '#138593'); ORANGE = art('stoff', '#f2862c', '#ea7a20'); GRAU = art('stoff', '#474349', '#3e3a40'); WEISS = art('stoff', '#f8f1e6', '#f1e8da')
FILZ = art('stoff', '#ee7a2c', '#e87020'); BRAUE = art('stoff', '#5a2f18', '#502813'); BRAUN = art('stoff', '#5e3520', '#532d1a'); KESSEL = lack('#f5c266', .42, .045, .04); CREME = lack('#fbe8c4', .62, .04, .05)
DUNKEL = lack('#3a1c12', .7); MUND = lack('#5c1512', .8); ZUNGE = art('stoff', '#ea6a5e', '#e46055'); AUGW = lack('#fffdf8', .30); SCHW = lack('#120c0c', .22); GLANZ = gluehen('#ffffff', 1); SILBER = lack('#c3c7cd', .30, .35, .05); STICK = holz('#e6bd84', '#c99a5e', .35, .1)
def wangen(orte, r):
    def f():
        k = N('haut'); a = k.attr('loc').outputs['Vector']; c = '#efb688'
        for o in orte:
            x = k.n('VectorMath'); x.operation = 'DISTANCE'; k.l(a, x.inputs[0]); x.inputs[1].default_value = o; c = k.mix(k.ramp(k.math('DIVIDE', x.outputs['Value'], r*2), [(.26, 1.0), (.62, 0.)]), c, '#e5622a')
        return k.fertig(c, .8, f0=(.03,)*3)
    return frei(('wangen', r), f)
# ---- Bausteine
def kordel(pts, r, m, dreh_=1, seg=10, schritt=.55, **k):
    """gedrehte dicke Wollstraehne; r = Zahl oder Funktion(t)"""
    P = [Vector(p) for p in pts]; n = len(P); f = r if callable(r) else (lambda t: r); L = sum((b-a).length for a, b in zip(P, P[1:])); rm = max(f(.5), f(.1)); N_ = max(4, int(L/(rm*schritt))); Q = []
    for i in range(N_+1):
        u = i/N_*(n-1); j = min(n-2, int(u)); t = u-j; a, b, c, d = P[max(0, j-1)], P[j], P[j+1], P[min(n-1, j+2)]; Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    bm = bmesh.new(); ringe = []; up = Vector((.1, .2, 1)); s_ = 0; ph = Rr.random()*6
    for i, p in enumerate(Q):
        t = (Q[min(N_, i+1)]-Q[max(0, i-1)]).normalized(); s = t.cross(up); s = s.normalized() if s.length > .05 else t.cross(Vector((1, 0, 0))).normalized(); u = s.cross(t); up = u
        if i: s_ += (p-Q[i-1]).length
        e = i/N_; rr = f(e)*min(1, .35+3.4*math.sqrt(max(0, min(e, 1-e)))); w = dreh_*s_/(rm*DR)*2*PI/3+ph
        ringe.append([bm.verts.new(p+(s*math.cos(q)+u*math.sin(q))*rr*(.80+.24*abs(math.cos(1.5*(q-w)))+.05*math.cos(5*(q-w)))) for q in [2*PI*j/seg for j in range(seg)]])
    for A, B in zip(ringe, ringe[1:]):
        for j in range(seg): bm.faces.new((A[j], A[(j+1) % seg], B[(j+1) % seg], B[j]))
    bm.faces.new(ringe[0][::-1]); bm.faces.new(ringe[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return setze(bm, m, **k)
def scheibe(f, cx, cz, rx, rz, heb, m, teil, ringe=5, seg=36, form_=None, W=None):
    """bestickter Fleck auf einer Flaeche f(x, z, heb); form_(winkel) -> (x, z) im Einheitskreis"""
    bm = bmesh.new(); q = form_ or (lambda a: (math.cos(a), math.sin(a))); mi = bm.verts.new(f(cx, cz, heb)); alt = None
    for i in range(1, ringe+1):
        k = i/ringe; h = heb*(1 if i < ringe else .4); r = [bm.verts.new(f(cx+q(2*PI*j/seg)[0]*rx*k, cz+q(2*PI*j/seg)[1]*rz*k, h)) for j in range(seg)]
        for j in range(seg): bm.faces.new((mi, r[j], r[(j+1) % seg]) if alt is None else (alt[j], r[j], r[(j+1) % seg], alt[(j+1) % seg]))
        alt = r
    bm.normal_update(); o = setze(bm, m, teil=teil, weit=W, **K)
    if o.data.polygons[0].normal.y > 0: o.data.flip_normals()
    return o
def naht(P, r, m, teil, zu=False): return schlauch(P, r, m, 6, zu, 3, teil=teil, **K)
def polster(sc, m, pos, teil, rot=(0, 0, 0), sub=4, **k): return kugel(1, m, pos, sc, sub, rot, teil=teil, **K, **k)
def auge(f, s, x, z, rx, rz, iris, teile_, pup=.62, W=.86):
    """aufgesticktes Auge: Rand, Weiss, Iris (beweglich), Glanz (beweglich), Lid"""
    ei = lambda dx, dz: math.sqrt(max(0, 1-(dx/rx)**2-(dz/rz)**2)); g = lambda x_, z_, h: f(x_, z_, h+.055*ei(x_-x, z_-z))
    scheibe(f, x, z+.012, rx*1.10, rz*1.085, .012, DUNKEL, teile_[0]); scheibe(g, x, z, rx, rz, .010, AUGW, teile_[0], 7, 40)
    ix, iz = x-s*rx*.16, z-rz*.06; T = teile_[1]
    scheibe(g, ix, iz, rx*.70, rz*.70, .020, lack(iris[0], .25), T, 5); scheibe(g, ix, iz, rx*.60, rz*.60, .024, lack(iris[1], .25), T, 5); scheibe(g, ix, iz, rx*.70*pup, rz*.70*pup, .029, SCHW, T, 4)
    scheibe(g, ix-rx*.22, iz+rz*.26, rx*.21, rz*.19, .034, GLANZ, T, 3, 20); scheibe(g, ix+rx*.24, iz-rz*.22, rx*.10, rz*.09, .034, GLANZ, T, 2, 14)
    o = scheibe(lambda x_, z_, h: f(x_, z_, h+.062*ei((x_-x)/1.07, (z_-z)/1.06)), x, z, rx*1.09, rz*1.07, .034, HAUT if WER == 'flix' else KESSEL, teile_[2], 6)
    naht([g(x+rx*1.05*math.cos(a), z+rz*1.02*math.sin(a), .05) for a in [PI+i*PI/12 for i in range(13)]], .015, DUNKEL, teile_[2]); return f(x, z+rz*1.07, .03)
def handschuh(W, teil, s, stock_=None, r=.155, g=None):
    g = {**(g or dict(teil=teil, **K)), 'weit': W}; h = Vector((0, 0, 0)); kugel(r, WEISS, h, (.95, .88, 1.0), 4, **g); dreh([(r*.62, r*.62), (r*.86, r*.66), (r*.92, r*.86), (r*.74, r*1.02)], WEISS, seg=28, **g)
    for q in range(4): x = (-.33+q*.22)*r*2.1; schlauch([(x, -r*.45, r*.25-.10*r*abs(q-1.5)), (x, -r*1.12, r*.10), (x, -r*1.18, -r*.42), (x*.95, -r*.70, -r*.72)], r*.31, WEISS, 12, radien=[r*.30, r*.33, r*.32, r*.26], **g)
    schlauch([(-s*r*.55, -r*.35, r*.35), (-s*r*1.02, -r*.80, r*.22), (-s*r*.72, -r*1.28, -r*.02)], r*.32, WEISS, 12, radien=[r*.30, r*.34, r*.28], **g)
    if stock_: a, b = Vector((-s*.34, -r*.62, r*.42)), Vector((s*.98, -r*1.55, -r*1.75)); stab(a, b, .052, STICK, 14, r2=.040, **g); kugel(.066, STICK, b, (1.25, 1, 1), 3, **g)
def schuh(x, teil, L=.78, sohle=WEISS, laschen=True):
    y = -.16; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=24, radius=1)
    def ziehe(bm, sx, sy, sz, z0):
        for v in bm.verts: c = v.co; v.co = Vector((c.x*sx*(1-.10*c.y), c.y*sy, (max(c.z, -.35) if c.z < 0 else c.z*(1-.30*wk(.1, -1, c.y)))*sz+z0))
    ziehe(bm, .25, L/2, .27, .17); setze(bm, TUERK, (x, y, 0), teil=teil, **K)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=20, radius=1); ziehe(bm, .262, L/2*1.03, .285, .165); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > -L*.20 or v.co.z > .30], context='VERTS'); bm.normal_update(); laschen and setze(bm, sohle, (x, y, 0), teil=teil, **K)
    schlauch([(x+.258*math.cos(a)*(1-.10*math.sin(a)), y+L/2*1.02*math.sin(a), .075) for a in [i*2*PI/28 for i in range(28)]], .072, sohle, 12, True, 2, teil=teil, **K)
    if laschen: [schlauch([(x-.15, y-.03-q*.095, .335-q*.018), (x, y-.05-q*.095, .405-q*.030), (x+.15, y-.03-q*.095, .335-q*.018)], .026, WEISS, 8, teil=teil, **K) for q in range(3)]
# Kneten: mehrere Koerper zu EINER weichen Form verschmelzen, keine Ritzen, keine schwarzen Punkte beim Backen
import numpy as np
def knete(teile_, m, teil, vox=.03, glatt=6, relief=None, dreiecke=9000):
    """teile_ = Funktion, die mit gr='tmp' baut. Alles wird zu EINER weichen Form."""
    teile_(dict(gr='tmp', teil='x')); L = teile.pop(('tmp', 'x')); bm = bmesh.new()
    for o in L: bm.from_mesh(o.data); bpy.data.objects.remove(o)
    me = bpy.data.meshes.new('k'); bm.to_mesh(me); bm.free(); me.materials.clear(); o = bpy.data.objects.new('k', me); bpy.context.scene.collection.objects.link(o)
    def durch():
        dg = bpy.context.evaluated_depsgraph_get(); n = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = n
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; r.adaptivity = 0
    if glatt: s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = glatt
    durch(); me = o.data; n = len(me.vertices)
    if relief:
        co = np.empty(n*3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); no = np.empty(n*3, 'f'); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3); me.vertices.foreach_set('co', (co+no*relief(co)[:, None]).astype('f').ravel()); me.update()
        s = o.modifiers.new('s', 'SMOOTH'); s.factor = .4; s.iterations = 1
    me.calc_loop_triangles(); t = len(me.loop_triangles); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, dreiecke/t); durch(); me = o.data; bm = bmesh.new(); bm.from_mesh(me); 
    for l_ in list(bm.loops.layers.uv): bm.loops.layers.uv.remove(l_)
    bpy.data.objects.remove(o); return setze(bm, m, teil=teil, **K)
z3 = lambda v: [round(v[0], 4), round(v[2], 4), round(-v[1], 4)]
# =============================================================== Flix
if WER == 'flix':
    C = Vector((0, 0, 2.70)); KR = Vector((.90, .87, 1.05)); LANG = .42
    def ges(d): return 1-.03*wk(-.15, -.85, d.z)*wk(.05, .6, abs(d.x))+.0+sum(.05*math.exp(-((d-Vector((s*.55, -.76, -.30))).length/.30)**2) for s in (-1, 1))+.03*math.exp(-((d-Vector((0, -.75, -.65))).length/.35)**2)
    def ob(d, r=1): d = Vector(d).normalized(); return C+Vector((d.x*KR.x, d.y*KR.y, d.z*KR.z))*r*ges(d)
    def gf(x, z, h=0): y = -math.sqrt(max(.02, 1-x*x-z*z)); d = Vector((x, y, z)).normalized(); return ob(d)+d*h
    def huelle(m, maske=None, dick=.05, seg=(96, 64)):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg[0], v_segments=seg[1], radius=1)
        for v in bm.verts: d = v.co.normalized(); v.co = ob(d, 1 if maske is None else .95+(dick+.05)*wk(-.05, .08, maske(d)))
        if not maske: bmesh.ops.delete(bm, geom=[f for f in bm.faces if haarm((f.calc_center_median()-C).normalized()) > .12], context='FACES')
        if maske: bmesh.ops.delete(bm, geom=[f for f in bm.faces if maske((f.calc_center_median()-C).normalized()) < -.16], context='FACES')
        bm.normal_update(); return setze(bm, m, teil='kopf', fix=maske is None, **K)
    haarm = lambda d: d.z-lerp(.70-.05*wk(.18, 0, abs(d.x))+.02*wk(.2, .45, abs(d.x))-wk(.62, .90, abs(d.x))*.78, -.70, wk(.22, -.10, -d.y))
    mundm = lambda d: (math.sqrt((d.x/.30)**2+((d.z+.50)/.17)**2)-1)*.2 if d.y < 0 else 9
    bartm = lambda d: min((-.38+wk(.62, .95, abs(d.x))*.42)-d.z-wk(.1, -.35, -d.y)*.6, mundm(d))
    WG = [tuple(gf(s*.57, -.215)) for s in (-1, 1)]; huelle(wangen(WG, .17), seg=(120, 80)); huelle(WOLLT, haarm, .04); huelle(WOLLT, bartm, .05)
    # Haare: dicke Wollstraehnen vom Haaransatz zum Dutt
    B = Vector((-.14, .22, 1)).normalized(); e1 = B.cross(Vector((0, 1, 0))).normalized(); e2 = B.cross(e1); nH = 52; dir_ = lambda w, a: B*math.cos(w)+(e1*math.cos(a)+e2*math.sin(a))*math.sin(w)
    for i in range(nH):
        a = 2*PI*(i+.5)/nH; w = .25
        while w < 2.6 and haarm(dir_(w+.02, a)) > -.01: w += .02
        w1 = w; P = []; sw = .50
        for j in range(8): t = j/7; w = lerp(w1, .20, t**1.35); P.append(ob(dir_(w, a+sw*t), 1.0+.05*wk(0, .2, t)+(.05+.035*(i % 3 == 0))*math.sin(PI*min(1, t*1.15))))
        kordel(P, lambda t, w1=w1: lerp(.62, 1, wk(0, .3, t))*.092*max(.50, math.sin(min(PI/2+.25*(1 if w1 > 1.6 else 0), lerp(w1, .20, t)))), WOLLE, 1, teil='kopf', **K)
    # Dutt: gewickelte Kordeln, leicht schief
    dz = C+B*1.38+Vector((0, .02, 0)); q0 = B.to_track_quat('Z', 'Y')
    kugel(.27, WOLLT, dz, 1, 3, teil='kopf', **K); P = []
    for i in range(46): t = i/45; a = t*2*PI*3.15; h = lerp(-.24, .26, t); r = .245*math.sqrt(max(.03, 1-(h/.36)**2)); P.append(dz+q0 @ Vector((r*math.cos(a), r*math.sin(a), h)))
    kordel(P, lambda t: lerp(.135, .115, t), WOLLE, 1, 12, teil='kopf', **K); kordel([dz+q0 @ Vector(v) for v in ((-.05, .10, .30), (.03, 0, .36), (.12, -.08, .30), (.20, -.10, .18))], .10, WOLLE, 1, teil='kopf', **K)
    schlauch([C+B*1.10+q0 @ Vector((.285*math.cos(a), .285*math.sin(a), 0)) for a in [i*2*PI/20 for i in range(20)]], .062, ORANGE, 14, True, 3, teil='kopf', **K)
    # Bart: kurze dicke Locken nach unten gekaemmt
    nB = 900
    for i in range(nB):
        z = 1-2*(i+.5)/nB; a = i*2.399963; r = math.sqrt(1-z*z); d = Vector((r*math.cos(a), r*math.sin(a), z)); b = bartm(d)
        if b < .012 or d.z < -.96: continue
        g = Vector((-d.x*.45, d.y*.25, -1)); g = (g-d*g.dot(d)).normalized(); l = .30+.10*Rr.random(); q = g.cross(d)*Rr.uniform(-.10, .10); lo = .045*wk(-.3, -.9, d.z)*wk(.5, -.3, d.y)-.03*wk(.6, .9, abs(d.x))
        kordel([ob(d-g*.05, 1.02), ob(d+g*l*.35+q, 1.085+lo), ob(d+g*l*.75+q*.6, 1.08+lo), ob(d+g*l, 1.035+lo)], lambda t: .058, BART, 1 if i % 2 else -1, 8, 1.1, teil='kopf', **K)
    for s in (-1, 1):                    # Schnurrbart
        kordel([gf(s*.01, -.275, .075), gf(s*.13, -.285, .115), gf(s*.27, -.355, .10), gf(s*.38, -.46, .06)], lambda t: lerp(.088, .060, t), BART, s, 10, teil='kopf', **K); kordel([gf(s*.05, -.235, .055), gf(s*.17, -.265, .085), gf(s*.31, -.325, .07), gf(s*.44, -.40, .04)], .058, BART, s, 8, teil='kopf', **K)
        polster((.13, .20, .23), HAUT, C+Vector((s*1.03, -.10, -.02)), 'kopf', (0, s*.10, s*-.40)); polster((.07, .12, .15), OHR, C+Vector((s*1.09, -.205, -.02)), 'kopf', (0, s*.10, s*-.40), 3)
        nm = 'L' if s > 0 else 'R'; schlauch([gf(s*.19, .535, .02), gf(s*.33, .57, .03), gf(s*.48, .53, .03), gf(s*.61, .42, .02)], .04, BRAUE, 10, radien=[.042, .055, .046, .022], teil='braue'+nm, **K)
    A = {'L': auge(gf, 1, .345, .115, .195, .245, ('#0f4fae', '#2079dc'), ('kopf', 'augeL', 'lidL')), 'R': auge(gf, -1, -.345, .115, .195, .245, ('#0f4fae', '#2079dc'), ('kopf', 'augeR', 'lidR'))}
    polster((.10, .10, .085), HAUT, gf(0, -.105, .04), 'kopf'); polster((.052, .06, .15), HAUT, gf(0, .02, -.012), 'kopf', (.12, 0, 0), 3)
    smile = lambda a: (math.cos(a), math.sin(a)*(1 if a > PI else .34)-.10*(1-math.cos(a)**2)*(a < PI)+.18*math.cos(a)**2)
    scheibe(gf, 0, -.455, .245, .25, .040, DUNKEL, 'mund', 6, 40, smile); scheibe(gf, 0, -.462, .222, .222, .046, MUND, 'mund', 6, 40, smile); scheibe(gf, 0, -.585, .125, .075, .058, ZUNGE, 'mund', 5, 28)
    # Koerper
    PR = [(.80, .55), (.90, .60), (1.05, .575), (1.25, .54), (1.45, .55), (1.58, .54), (1.68, .47), (1.76, .34), (1.84, .12)]
    def rz(z): i = max(0, min(len(PR)-2, sum(q[0] <= z for q in PR)-1)); a, b = PR[i], PR[i+1]; return lerp(a[1], b[1], min(1, max(0, (z-a[0])/(b[0]-a[0]))))
    rzw = lambda z: (rz(z-.05)+rz(z)*2+rz(z+.05))/4
    bm = bmesh.new(); RR = []
    for j in range(41):
        z = lerp(.80, 1.84, j/40); R_ = []
        for i in range(72):
            a = 2*PI*i/72; f = noise.noise(Vector((math.cos(a)*1.6, math.sin(a)*1.6, z*7+math.cos(a)*2.2)))*.034*wk(1.62, 1.1, z)*(1-.7*wk(.3, .8, -math.sin(a))*wk(1.35, 1.2, z)); q = rzw(z)+f; R_.append(bm.verts.new((q*math.cos(a), q*.80*math.sin(a), z)))
        RR.append(R_)
    for A_, B_ in zip(RR, RR[1:]): [bm.faces.new((A_[i], A_[(i+1) % 72], B_[(i+1) % 72], B_[i])) for i in range(72)]
    bm.normal_update(); setze(bm, TUERK, teil='rumpf', **K)
    dreh([(.48, .74), (.585, .735), (.625, .77), (.63, .87), (.59, .91)], ORANGE, sc=(1, .80, 1), seg=64, winkel=180, teil='rumpf', **K)
    schlauch([(.36*math.cos(a), .03+.30*math.sin(a), 1.75+.05*math.sin(a)-.05*math.cos(a)**2) for a in [i*2*PI/16 for i in range(16)]], .115, TUERK, 16, True, teil='rumpf', **K); polster((.44, .20, .30), TUERK, (0, .44, 1.56), 'rumpf', (.30, 0, 0))
    schlauch([(.25*math.cos(a), -.03+.24*math.sin(a), 1.84-.07*math.sin(-a)) for a in [PI*1.0+i*PI/9 for i in range(10)]], .05, TUERKD, 10, teil='rumpf', **K)
    ry = lambda x, z: -.80*math.sqrt(max(.01, (rzw(z)+.012)**2-x*x))
    ft = lambda x, z, h=0: Vector((x, ry(x, z)-h, z)); tasche = [(-.23, 1.30), (.23, 1.30), (.36, 1.02), (.34, .95), (-.34, .95), (-.36, 1.02)]
    bm = bmesh.new(); nx, nz = 22, 12; V = [[bm.verts.new(ft(lerp(-1, 1, i/nx)*lerp(.33, .215, wk(.25, 1, j/nz)), lerp(.95, 1.30, j/nz), .004+.05*(1-(2*i/nx-1)**6)*(1-(2*j/nz-1)**6))) for i in range(nx+1)] for j in range(nz+1)]
    [bm.faces.new((V[j][i], V[j][i+1], V[j+1][i+1], V[j+1][i])) for j in range(nz) for i in range(nx)]; setze(bm, TUERK, teil='rumpf', **K)
    for s in (-1, 1): naht([ft(s*lerp(.33, .215, wk(.25, 1, j/8)), lerp(.95, 1.30, j/8), .030) for j in range(9)], .013, TUERKD, 'rumpf')
    naht([ft(lerp(-.215, .215, i/6), 1.30, .030) for i in range(7)], .013, TUERKD, 'rumpf')
    for s in (-1, 1): schlauch([(s*.13, -.34, 1.72), (s*.16, -.45, 1.60), (s*.155, -.475, 1.46), (s*.16, -.475, 1.36)], .030, ORANGE, 10, teil='rumpf', **K); kugel(.062, ORANGE, (s*.16, -.48, 1.32), 1, 3, teil='rumpf', **K)
    SCH = {}
    for s, nm in ((-1, 'R'), (1, 'L')):
        T = 'arm'+nm; S0 = Vector((s*.45, .0, 1.58)); SCH[nm] = S0; W = Matrix.Translation(S0) @ Matrix.Rotation(s*-.36, 4, 'Y'); g = dict(teil=T, weit=W, **K)
        dreh([(0, -.78), (.15, -.78), (.182, -.72), (.166, -.66), (.176, -.60), (.158, -.52), (.166, -.40), (.158, -.34), (.17, -.15), (.168, .0), (.11, .10), (0, .13)], TUERK, seg=32, winkel=180, **g); dreh([(.11, -.86), (.155, -.855), (.178, -.81), (.175, -.74), (.155, -.72)], ORANGE, seg=32, winkel=180, **g); handschuh(W @ Matrix.Translation((0, -.01, -.97)), T, s, nm == 'R', .155)
        T = 'bein'+nm; x = s*.27; dreh([(0, .26), (.175, .26), (.20, .36), (.178, .44), (.19, .52), (.175, .60), (.185, .78), (.19, .84), (.20, .95), (.235, 1.20), (.25, 1.32), (0, 1.40)], GRAU, (x, 0, 0), seg=32, winkel=180, teil=T, **K); schlauch([(x+.182*math.cos(a), .182*math.sin(a), .335) for a in [i*2*PI/14 for i in range(14)]], .052, GRAU, 12, True, 2, teil=T, **K); schuh(x, T)
    KOPF = C-Vector((0, 0, .85)); GEL = {'kopf': KOPF, 'augeL': C, 'augeR': C, 'lidL': A['L'], 'lidR': A['R'], 'mund': gf(0, -.42), 'braueL': gf(.4, .46), 'braueR': gf(-.4, .46), 'armL': SCH['L'], 'armR': SCH['R'], 'beinL': (.27, 0, .92), 'beinR': (-.27, 0, .92), 'rumpf': (0, 0, .85)}
    GEL = {k: Vector(v)+Vector((0, 0, LANG)) for k, v in GEL.items()}
    KS = Matrix.Translation((0, 0, 1.78)) @ Matrix.Scale(.93, 4) @ Matrix.Translation((0, 0, -1.78)); am = lambda n: n[:4] in ('kopf', 'auge', 'mund', 'brau') or n[:3] == 'lid'
    GEL = {k: Vector((0, 0, LANG))+(KS @ (v-Vector((0, 0, LANG))) if am(k) else v-Vector((0, 0, LANG))) for k, v in GEL.items()}
    for (g_, t_), L_ in teile.items():
        if am(t_): [o.data.transform(KS) for o in L_]
    for (g_, t_), L_ in teile.items():
        if not t_.startswith('bein'): [o.data.transform(Matrix.Translation((0, 0, LANG))) for o in L_]
# =============================================================== Wirbel, die kleine Trommel
else:
    RK = .74; Z0, Z1 = .74, 2.02; rk = lambda z: RK+.012*math.sin(PI*min(1, max(0, (z-Z0)/(Z1-Z0)))); M_ = 1.36
    def gf(x, z, h=0): a = x/RK; r = rk(z+M_)+h; return Vector((r*math.sin(a), -r*math.cos(a), z+M_))
    dreh([(0, Z0)]+[(rk(lerp(Z0, Z1, i/14)), lerp(Z0, Z1, i/14)) for i in range(15)]+[(0, Z1)], KESSEL, seg=96, winkel=180, teil='rumpf', **K)
    dreh([(.80, 2.0), (.77, 2.10), (.74, 2.135), (.60, 2.15), (.30, 2.16), (0, 2.165)], CREME, seg=72, winkel=180, teil='rumpf', **K); dreh([(0, .62), (.55, .62), (.78, .68)], CREME, seg=48, winkel=180, teil='rumpf', **K)
    for z in (.68, 1.92):                # Spannreifen mit doppelter Wulst
        dreh([(.74, z), (.80, z-.005), (.845, z+.015), (.855, z+.04), (.835, z+.065), (.822, z+.09), (.822, z+.125), (.835, z+.15), (.855, z+.175), (.845, z+.20), (.80, z+.22), (.74, z+.215)], SILBER, seg=72, winkel=180, teil='rumpf', **K)
    for a in (-.02, PI+.02, .75, PI-.75, 1.35, PI-1.35):
        c, d = math.cos(a), math.sin(a); g = dict(teil='rumpf', **K); kiste(.10, .15, .40, SILBER, (.775*c, .775*d, 1.40), (0, 0, a), .035, 3, **g); stab((.845*c, .845*d, .80), (.845*c, .845*d, 2.0), .022, SILBER, 10, **g)
        for z in (.76, 2.0): kiste(.085, .13, .12, SILBER, (.86*c, .86*d, z), (0, 0, a), .025, 2, **g)
        for z in (.70, 2.09): stab((.87*c, .87*d, z-.04), (.87*c, .87*d, z+.05), .032, SILBER, 8, **g)
    def locke(x, y, z, R0, turns, r0, r1, spiegel=1, teil='locke'):
        # eine durchgehende Schnur: Schnecke, dann im Bogen hinunter ins Fell
        w = lambda t: -PI/2-(1-t)*turns*2*PI; R = lambda t: R0*(.13+.87*t); n = 40
        P = [Vector((x+spiegel*R(t)*math.cos(w(t)), y, z+R(t)*math.sin(w(t)))) for t in [i/n for i in range(n+1)]]; e = P[-1]; h = e.z-2.04
        P += [e+Vector((spiegel*r1*a, 0, -h*b)) for a, b in ((.55, .03), (1.05, .16), (1.38, .42), (1.48, .72), (1.50, 1.0))]; rr = [lerp(r0, r1, min(1, i/(n*.8))) for i in range(len(P))]
        def f(g): schlauch(P, .1, ORANGE, 18, False, 2, radien=rr, **g); kugel(r0, ORANGE, P[0], 1, 3, **g)
        knete(f, ORANGE, teil, r0*.24, 2, None, 5200 if R0 > .2 else 1800)
    locke(-.10, -.02, 2.645, .335, 1.72, .052, .112)
    for s in (-1, 1): locke(s*.58, -.05, 2.37, .125, 1.10, .040, .060, -s)
    A = {n: auge(gf, s, s*.335, .235, .175, .225, ('#2a130a', '#4a2413'), ('gesicht', 'auge'+n, 'lid'+n), .74) for n, s in (('L', 1), ('R', -1))}
    for s, n in ((1, 'L'), (-1, 'R')):
        schlauch([gf(s*.20, .515, .015), gf(s*.32, .55, .02), gf(s*.47, .485, .015)], .022, BRAUE, 8, radien=[.022, .030, .018], teil='braue'+n, **K)
        scheibe(gf, s*.60, -.09, .125, .125, .018, lack('#ee8a3e', .5), 'gesicht'); naht([gf(s*.60+.118*math.cos(a), -.09+.118*math.sin(a), .013) for a in [i*2*PI/18 for i in range(18)]], .008, lack('#e27a30', .5), 'gesicht', True)
    smile = lambda a: (math.cos(a), math.sin(a)*(1 if a > PI else .10)+.16*math.cos(a)**2)
    scheibe(gf, 0, -.02, .235, .285, .018, DUNKEL, 'mund', 6, 40, smile); scheibe(gf, 0, -.028, .212, .255, .024, MUND, 'mund', 6, 40, smile); scheibe(gf, 0, -.19, .125, .085, .036, ZUNGE, 'mund', 5, 28)
    SCH = {}; FL = {}
    for s, nm in ((-1, 'R'), (1, 'L')):
        T = 'arm'+nm; S0 = Vector((s*.78, -.12, 1.22)); SCH[nm] = S0; W = Matrix.Translation(S0) @ Matrix.Rotation(s*-.75, 4, 'Y'); g = dict(teil=T, weit=W, **K)
        schlauch([(-s*.20, .12, .10), (-s*.03, .02, .02), (0, .01, -.15), (0, -.01, -.36)], .085, BRAUN, 14, **g); H = W @ Matrix.Translation((0, -.02, -.50)); knete(lambda g: handschuh(H, 'x', s, None, .155, g), WEISS, T, .015, 3, None, 4200)
        if nm == 'L': r = .155; a, b = Vector((-s*.34, -r*.62, r*.42)), Vector((s*.98, -r*1.55, -r*1.75)); g2 = dict(teil=T, weit=H, **K); stab(a, b, .052, STICK, 14, r2=.040, **g2); kugel(.066, STICK, b, (1.25, 1, 1), 3, **g2)
        T = 'bein'+nm; x = s*.33; schlauch([(x, 0, .74), (x, 0, .50), (x, .01, .22)], .10, BRAUN, 16, teil=T, **K); schuh(x, T, .72, WEISS, False)
        T = 'fluegel'+nm; F0 = Vector((s*.72, .36, 1.50)); FL[nm] = F0
        for l, w, d in ((.80, 1.02, .155), (.84, .62, .165), (.72, .24, .155), (.54, -.12, .135)):
            m = F0+Vector((s*math.cos(w), .10, math.sin(w)))*l*.52; kugel(1, WEISS, m, (l*.58, .075, d), 3, (0, -s*w if s > 0 else -s*w, s*.10), teil=T, **K)
        polster((.20, .12, .26), WEISS, F0+Vector((s*.10, .02, .03)), T)
    GEL = {'rumpf': (0, 0, .70), 'gesicht': (0, 0, .70), 'locke': (0, 0, 2.20), 'augeL': (0, 0, 1.6), 'augeR': (0, 0, 1.6), 'lidL': A['L'], 'lidR': A['R'], 'mund': gf(0, 0), 'braueL': gf(.37, .5), 'braueR': gf(-.37, .5), 'armL': SCH['L'], 'armR': SCH['R'], 'beinL': (.33, 0, .72), 'beinR': (-.33, 0, .72), 'fluegelL': FL['L'], 'fluegelR': FL['R']}
log(WER, 'Flaechen', sum(len(o.data.polygons) for L in teile.values() for o in L))
HM = 2.45 if WER == 'flix' else 1.6
if MODUS == 'probe':
    for n in 'LR':
        for o in teile[('f', 'lid'+n)]: o.hide_render = True
    himmel('#dfeaff', .75); lampe('AREA', (-2.5, -4, 5), '#ffe3c0', 420, 2.5, (0, 0, 2)); lampe('AREA', (3, 2.5, 4), '#bfe0ff', 300, 2, (0, 0, 2)); flaeche(30, 30, putz('#cfc6b8', .1), (0, 0, 0), gr='x')
    probe(WER+'1', (0, -9.0, 2.4), (0, 0, HM), 460, 620, 16, 34); probe(WER+'2', (-4.2, -6.6, 3.0), (0, 0, HM), 460, 620, 16, 34)
else:
    himmel('#ffffff', 1.0); G = fuege(); s = bpy.context.scene
    for o in G['f']: a = o.data.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a; 
    for o in G['f']:
        if '.lid' in o.name: o.hide_render = True
    s.render.bake.target = 'VERTEX_COLORS'; b = s.render.bake; b.use_pass_direct = b.use_pass_indirect = b.use_pass_diffuse = b.use_pass_emit = True; b.use_pass_glossy = b.use_pass_transmission = False; s.cycles.samples = max(8, 96//QT)
    glied = lambda o: o.name.split('.')[1][:3] in ('arm', 'flu')
    mimik = lambda o: o.name.split('.')[1][:4] in ('gesi', 'auge', 'mund', 'zung', 'brau')     # liegt das Gesicht beim Backen auf dem Kessel, bleiben rundherum dunkle Flecken
    for o in G['f']:                     # Arme und Rumpf ohne einander, sonst wandern gebackene Schatten mit
        for q in G['f']: q.hide_render = '.lid' in q.name or (glied(q) != glied(o)) or (WER == 'wirbel' and mimik(q) and not mimik(o))
        o.hide_render = False; auswahl([o]); bpy.ops.object.bake(type='COMBINED', use_clear=True); o.hide_render = '.lid' in o.name
    log('Punkte gebacken')
    def vf(me, li, vi, F):
        n = len(me.vertices); c = np.empty(n*4, 'f'); me.color_attributes['farbe'].data.foreach_get('color', c); c = c.reshape(-1, 4)[vi]
        ha = np.array([m.name.startswith('haar') for m in me.materials])[li]            # Wollfurchen aufhellen, sonst wirkt das Haar wurmig
        if ha.any(): g = np.array([m.node_tree.nodes and rgb('#8c5231')[:3] for m in me.materials], 'f')[li]; c[ha, :3] = c[ha, :3]*.58+g[ha]*.36
        C_ = np.empty((len(vi), 4), 'u1'); C_[:, :3] = np.clip(np.sqrt(np.clip(c[:, :3], 0, 1))*255, 0, 255); C_[:, 3] = F[li][:, 3]; return C_
    for o in G['f']:                     # Kennung je Material: x = Haut, y = Stoff, x+y = Wolle, 0 = glatt
        me = o.data; me.uv_layers.new(name='lm'); u = me.uv_layers['lm']; k_ = [{'haut': (1, 0), 'stoff': (0, 1), 'haar': (1, 1)}.get(m.name.split('.')[0], (0, 0)) for m in me.materials]; mi = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('material_index', mi); lt = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('loop_total', lt); w = np.repeat(np.array(k_, 'f')[mi], lt, 0); w[:, 1] = 1-w[:, 1]; u.data.foreach_set('uv', w.ravel())
    ausgabe(G, WER, {'gelenke': {k: z3(v) for k, v in GEL.items()}}, vf)
