"""Flix als lebendige Plueschfigur (Kurzfilm). python film.py bild T [T ...] | film A B. Eigene Verformung je Bild, Schlingenflor als echte Fasern."""
import sys, os
ARG = sys.argv[1:]; sys.argv = ['figuren.py', 'flix', 'nichts']
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'figuren.py')).read(); exec(src[:src.index('# =============================================================== Flix')].replace('(.80+.24*abs', '(.64+.44*abs').replace("bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > -L*.20 or v.co.z > .30], context='VERTS')", '[bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=c_, plane_no=n_, clear_outer=True) for c_, n_ in (((0, -L*.20, 0), (0, 1, 0)), ((0, 0, .30), (0, 0, 1)))]'))
import numpy as np
BR, HO, SPP = int(os.environ.get('BR', 720)), int(os.environ.get('HO', 1280)), int(os.environ.get('SPP', 40)); FPS = 24; DAUER = 9.0
DR = 5.0; HAARE = float(os.environ.get('FLOR', 1))
def pl(name, col, col2, tief=.55):          # Grundstoff unter dem Flor
    def f():
        k = N(name); a = k.noise(k.loc(), 5, 3); v = k.n('TexVoronoi'); k.l(k.loc(), v.inputs['Vector']); v.inputs['Scale'].default_value = 34
        return k.fertig(k.mix(k.ramp(a, [(.3, 0.), (.7, 1.)]), col, col2), .95, v.outputs[0], tief, .02, (.02,)*3, **{'Sheen Weight': .3, 'Sheen Roughness': .5})
    m = frei(('pl', name, col), f); m['flor'] = name; m['farbe'] = col; m['farbe2'] = col2; return m
HAUT = pl('haut', '#fccba6', '#f8c39c'); WOLLE = pl('haar', '#7c482a', '#6b3b20'); WOLLT = pl('haar', '#6b3c22', '#5e341d'); BART = pl('haar', '#855030', '#734326'); TUERK = pl('stoff', '#12a0b8', '#0e93aa'); TUERKD = pl('naht', '#0a6f80', '#0a6877')
ORANGE = pl('stoff', '#ea7414', '#df690c'); GRAU = pl('stoff', '#35313a', '#2d2a32'); WEISS = pl('weiss', '#fbf6ee', '#f3ece1'); FILZ = pl('stick', '#e56a17', '#da5f10'); BRAUE = pl('stick', '#4a2410', '#3f1d0c')
def garn(col, r=.55):                       # gestickt: feine parallele Faeden
    def f():
        k = N('garn'); w = k.n('TexWave'); k.l(k.loc(), w.inputs['Vector']); w.inputs['Scale'].default_value = 26; w.inputs['Distortion'].default_value = .6; return k.fertig(k.mix(k.ramp(w.outputs[0], [(.0, .22), (.6, 0.)]), col, k.mix(1, col, '#777777', 'MULTIPLY')), r, w.outputs[0], .35, .008, (.04,)*3)
    return frei(('garn', col), f)
DUNKEL = garn('#2a130c'); AUGW = garn('#fbf7ef', .45); SCHW = garn('#0b0708', .4); MUND = garn('#5a0f10'); ZUNGE = pl('stick', '#dd5650', '#d44c47'); GLANZ = garn('#ffffff', .4); _l = lack; lack = lambda c, r=.5, *a: garn(c, .42) if c in ('#0b3f9c', '#1667cf') else _l(c, r, *a)
C = Vector((0, 0, 2.70)); KR = Vector((1.0, .93, .98))
def ob(d, r=1): d = Vector(d).normalized(); return C+Vector((d.x*KR.x, d.y*KR.y, d.z*KR.z))*r*(1+sum(.05*math.exp(-((d-Vector((s*.55, -.76, -.30))).length/.30)**2) for s in (-1, 1)))
def gf(x, z, h=0): y = -math.sqrt(max(.02, 1-x*x-z*z)); d = Vector((x, y, z)).normalized(); return ob(d)+d*h
def huelle(m, maske=None, dick=.05, seg=(96, 64)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg[0], v_segments=seg[1], radius=1)
    for v in bm.verts: d = v.co.normalized(); v.co = ob(d, 1 if maske is None else .95+(dick+.05)*wk(-.05, .08, maske(d)))
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if (maske or (lambda d: .1-min(max(haarm(d), bartm(d)), .2)))((f.calc_center_median()-C).normalized()) < (-.16 if maske else 0)], context='FACES')
    bm.normal_update(); return setze(bm, m, teil='kopf', **K)
haarm = lambda d: d.z-lerp(.60-.03*math.cos(d.x*5)-wk(.64, .93, abs(d.x))*.74, -.70, wk(.22, -.10, -d.y))
mundm = lambda d: (math.sqrt((d.x/.33)**2+((d.z+.56)/.20)**2)-1)*.2 if d.y < 0 else 9
bartm = lambda d: min((-.46+wk(.66, .95, abs(d.x))*.46)-d.z-wk(.1, -.35, -d.y)*.6, mundm(d))
huelle(HAUT); huelle(WOLLT, haarm, .04); huelle(WOLLT, bartm, .05)
B = Vector((-.34, .12, 1)).normalized(); e1 = B.cross(Vector((0, 1, 0))).normalized(); e2 = B.cross(e1); nH = 31; dir_ = lambda w, a: B*math.cos(w)+(e1*math.cos(a)+e2*math.sin(a))*math.sin(w)
for i in range(nH):
    a = 2*PI*(i+.5)/nH; w = .25
    while w < 2.6 and haarm(dir_(w+.02, a)) > -.01: w += .02
    w1 = w; P = [ob(dir_(lerp(w1, .22, (j/7)**1.3), a+.62*j/7), 1.0+.035*wk(0, .2, j/7)+(.035+.03*(i % 2))*(1-.55*abs(math.sin(w1)*math.cos(a)))*math.sin(PI*min(1, j/7*1.15))) for j in range(8)]
    kordel(P, lambda t, w1=w1: lerp(.75, 1, wk(0, .25, t))*.128*max(.50, math.sin(min(PI/2+.25*(w1 > 1.6), lerp(w1, .22, t)))), WOLLE, 1, 14, .4, teil='kopf', **K)
dz = C+B*1.36; Bn = (B+Vector((-.28, .05, 0))).normalized(); q0 = Bn.to_track_quat('Z', 'Y'); kugel(.36, WOLLT, dz, 1, 3, teil='kopf', **K); P = []
for i in range(54): t = i/53; a = t*2*PI*3.1; h = lerp(-.26, .30, t); r = .34*math.sqrt(max(.05, 1-(h/.42)**2)); P.append(dz+q0 @ Vector((r*math.cos(a), r*math.sin(a), h)))
kordel(P, lambda t: lerp(.165, .135, t), WOLLE, 1, 14, .4, teil='kopf', **K); kordel([dz+q0 @ Vector(v) for v in ((-.10, .16, .36), (.02, .02, .43), (.14, -.10, .37), (.27, -.16, .20))], .12, WOLLE, 1, 14, .4, teil='kopf', **K)
schlauch([C+B*1.06+q0 @ Vector((.36*math.cos(a), .36*math.sin(a), 0)) for a in [i*2*PI/20 for i in range(20)]], .075, ORANGE, 14, True, 3, teil='kopf', **K)
nB = 640
for i in range(nB):
    z = 1-2*(i+.5)/nB; a = i*2.399963; r = math.sqrt(1-z*z); d = Vector((r*math.cos(a), r*math.sin(a), z)); b = bartm(d)
    if b < .012 or d.z < -.96: continue
    g = Vector((-d.x*.45, d.y*.25, -1)); g = (g-d*g.dot(d)).normalized(); l = .25+.08*Rr.random(); q = g.cross(d)*Rr.uniform(-.12, .12); lo = .05*wk(-.3, -.9, d.z)
    kordel([ob(d-g*.05, 1.02), ob(d+g*l*.35+q, 1.08+lo), ob(d+g*l*.75+q*.6, 1.075+lo), ob(d+g*l, 1.03+lo)], lambda t: .074, BART, 1 if i % 2 else -1, 8, .75, teil='kopf', **K)
for s in (-1, 1):
    kordel([gf(s*.01, -.320, .06), gf(s*.14, -.315, .10), gf(s*.30, -.36, .09), gf(s*.45, -.47, .05)], lambda t: lerp(.080, .060, t), BART, s, 10, teil='kopf', **K)
    polster((.14, .20, .24), HAUT, C+Vector((s*1.10, -.16, -.08)), 'kopf', (0, s*.10, s*-.40)); polster((.06, .11, .14), pl('haut', '#e8a277', '#e0986c'), C+Vector((s*1.16, -.275, -.08)), 'kopf', (0, s*.10, s*-.40), 3)
    scheibe(gf, s*.63, -.355, .145, .145, .028, FILZ, 'kopf'); naht([gf(s*.63+.140*math.cos(a), -.355+.140*math.sin(a), .022) for a in [i*2*PI/18 for i in range(18)]], .012, garn('#c9570c'), 'kopf', True)
    schlauch([gf(s*.23, .385, .03), gf(s*.35, .455, .035), gf(s*.49, .44, .035), gf(s*.61, .355, .025)], .04, BRAUE, 10, radien=[.040, .052, .044, .022], teil='braue', **K)
    auge(gf, s, s*.37, .045, .225, .245, ('#0b3f9c', '#1667cf'), ('kopf', 'auge', 'lid'+('L' if s > 0 else 'R')))
for s in (-1, 1): schlauch([gf(s*.37+.243*math.cos(a), .045+.262*math.sin(a), .045) for a in [PI*(.02+.96*i/14) for i in range(15)]], .02, garn('#1c0c08'), 8, radien=[.008+.016*math.sin(PI*i/14)**.6 for i in range(15)], teil='kopf', **K)
polster((.135, .125, .11), pl('haut', '#f0ae84', '#e9a57a'), gf(0, -.18, .07), 'kopf')
for x in (-.17, -.06, .055, .165): kordel([ob((x*.9, -.60, -.74), 1.06), ob((x, -.45, -.86), 1.115), ob((x*1.1, -.22, -.95), 1.10), ob((x*1.1, 0, -.99), 1.04)], lambda t: .085, BART, 1, 10, teil='kopf', **K)
smile = lambda a: (math.cos(a), math.sin(a)*(1 if a > PI else .34)-.10*(1-math.cos(a)**2)*(a < PI)+.18*math.cos(a)**2)
scheibe(gf, 0, -.475, .30, .262, .040, DUNKEL, 'kopf', 6, 40, smile); scheibe(gf, 0, -.483, .273, .234, .046, MUND, 'kopf', 6, 40, smile); scheibe(gf, 0, -.615, .15, .082, .060, ZUNGE, 'kopf', 5, 28)
# Hoodie, Hose, Schuhe
dreh([(0, .84), (.72, .84), (.775, .92), (.755, 1.10), (.68, 1.38), (.56, 1.62), (.36, 1.80), (0, 1.84)], TUERK, sc=(1, .80, 1), seg=96, winkel=180, teil='rumpf', **K)
dreh([(0, .74), (.70, .735), (.775, .76), (.795, .82), (.795, .91), (.76, .955)], ORANGE, sc=(1, .80, 1), seg=96, winkel=180, teil='rumpf', **K)
schlauch([(.43*math.cos(a), .03+.36*math.sin(a), 1.74+.05*math.sin(a)-.05*math.cos(a)**2) for a in [i*2*PI/16 for i in range(16)]], .145, TUERK, 18, True, teil='rumpf', **K); polster((.48, .22, .32), TUERK, (0, .46, 1.56), 'rumpf', (.30, 0, 0))
ry = lambda x, z: -.80*math.sqrt(max(.01, (lerp(.775, .60, (z-.95)/.62))**2-x*x)); ft = lambda x, z, h=0: Vector((x, ry(x, z)-h, z)); bt = lambda j: lerp(.44, .27, wk(.25, 1, j))
bm = bmesh.new(); nx, nz = 30, 16; V = [[bm.verts.new(ft(lerp(-1, 1, i/nx)*bt(j/nz), lerp(1.0, 1.34, j/nz), -.01+.085*(1-(2*i/nx-1)**8)*(1-(2*j/nz-1)**8))) for i in range(nx+1)] for j in range(nz+1)]
[bm.faces.new((V[j][i], V[j][i+1], V[j+1][i+1], V[j+1][i])) for j in range(nz) for i in range(nx)]; setze(bm, TUERK, teil='rumpf', **K)
def stiche(P, m, r=.010, l=.045, teil='rumpf'):
    P = [Vector(p) for p in P]; rest = 0
    for a, b in zip(P, P[1:]):
        n = max(1, round((b-a).length/(l*1.7))); [schlauch([a.lerp(b, i/n), a.lerp(b, (i+.6)/n)], r, m, 6, teil=teil, **K) for i in range(n)]
FADEN = garn('#7fdbe6')
for s in (-1, 1): schlauch([ft(s*(bt(j/8)+.004), lerp(1.0, 1.34, j/8), .012) for j in range(9)], .017, garn('#075a68'), 8, teil='rumpf', **K)
schlauch([ft(lerp(-.27, .27, i/6), 1.345, .012) for i in range(7)], .017, garn('#075a68'), 8, teil='rumpf', **K)
for s in (-1, 1): stiche([ft(s*(bt(j/8)-.045), lerp(1.0, 1.34, j/8), .10) for j in range(9)], FADEN)
stiche([ft(lerp(-.23, .23, i/6), 1.30, .10) for i in range(7)], FADEN)
for s in (-1, 1): schlauch([(s*.16, -.40, 1.70), (s*.20, -.535, 1.58), (s*.195, -.60, 1.44), (s*.20, -.625, 1.33)], .034, ORANGE, 10, teil='rumpf', **K); kugel(.068, ORANGE, (s*.20, -.635, 1.29), 1, 3, teil='rumpf', **K)
SCH = {}; AW = {}; FI = {}; HZ = -.83
for s, nm in ((-1, 'R'), (1, 'L')):
    T = 'arm'+nm; S0 = Vector((s*.55, -.02, 1.57)); W = Matrix.Translation(S0) @ Matrix.Rotation(s*-.42, 4, 'Y'); SCH[nm] = S0; AW[nm] = W; g = dict(teil=T, weit=W, **K)
    dreh([(0, -.64), (.18, -.64), (.212, -.58)]+[(.212, -.50), (.216, -.42), (.216, -.34), (.215, -.26), (.215, -.18), (.21, -.10)]+[(.20, .0), (.13, .11), (0, .14)], TUERK, seg=36, winkel=180, **g); dreh([(0, -.715), (.13, -.72), (.185, -.71), (.215, -.67), (.215, -.60), (.19, -.565)], ORANGE, seg=36, winkel=180, **g)
    kugel(.200, WEISS, (0, 0, HZ), (1.0, .72, 1.02), 4, **g); dreh([(.10, -.66), (.15, -.69), (.16, -.76), (.12, -.80)], WEISS, seg=28, **g)
    for q in range(5):                       # 0-3 Zeige- bis Kleinfinger, 4 Daumen; Daumen zeigt zum Koerper (im Gruss Handflaeche nach vorn)
        n = f'fing{nm}{q}'
        if q < 4: b = Vector((s*(.150-.100*q), 0, HZ-.10)); L = [.33, .36, .33, .27][q]; r = .054; ri = 0
        else: b = Vector((s*.12, -.02, HZ+.03)); L = .27; r = .062; ri = s*.85
        FI[n] = (np.array(b), L, ri, s); F = Matrix.Translation(b)   # im Finger-Raum gerade nach unten gebaut
        schlauch([(0, 0, .08), (0, 0, -L*.25), (0, 0, -L*.55), (0, 0, -L*.82), (0, 0, -L*1.0)], r, WEISS, 14, glatt=5, radien=[r*.9, r, r*1.04, r*.98, r*.55], teil=n, weit=W @ F, **K); kugel(r*.80, WEISS, (0, 0, -L*.94), 1, 3, teil=n, weit=W @ F, **K)
    T = 'bein'+nm; x = s*.40; AUS = Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(s*.36, 4, 'Z') @ Matrix.Translation((-x, 0, 0)); dreh([(0, .24), (.235, .24), (.255, .40), (.262, .62), (.28, .84), (0, .92)], GRAU, (x, 0, 0), seg=40, winkel=180, teil=T, **K); schlauch([(x+.235*math.cos(a), .235*math.sin(a), .36) for a in [i*2*PI/14 for i in range(14)]], .072, GRAU, 14, True, 2, teil=T, **K)
    alt = set(teile[('f', T)]); TU = TUERK; TUERK = pl('schuh', '#12a0b8', '#0e93aa'); schuh(x, T, .98); TUERK = TU; [o.data.transform(AUS @ Matrix.Translation((x, 0, 0)) @ Matrix.Diagonal((1.12, 1, 1.06, 1)) @ Matrix.Translation((-x, 0, 0))) for o in teile[('f', T)] if o not in alt]
G = fuege()['f']; log('gebaut', sum(len(o.data.polygons) for o in G))
# ------------------------------------------------ Flor: Schlingen auf jeder Stoffflaeche
FL = {'haut': (9500, .014, .0052), 'haar': (6200, .017, .0050), 'stoff': (7600, .018, .0054), 'weiss': (8600, .013, .0052), 'stick': (8000, .010, .0042), 'schuh': (9000, .010, .0044)}   # je Einheit², Schlingenhoehe, Garnstaerke
def fasermat(m):
    def f():
        k = N('faser'); h = k.n('ShaderNodeHairInfo') if False else k.t.nodes.new('ShaderNodeHairInfo'); c = k.mix(h.outputs['Random'], m['farbe'], m['farbe2']); c = k.mix(k.ramp(h.outputs['Random'], [(.0, .06 if m['flor'] == 'haut' else .30), (.5, 0.)]), c, k.mix(1, c, '#8f8f8f', 'MULTIPLY')); return k.fertig(c, .9, f0=(.02,)*3, **{'Sheen Weight': .25, 'Sheen Roughness': .4})
    return frei(('faser', m.name, m['farbe']), f)
rg = np.random.default_rng(5); OBJ = []
for o in G:
    me = o.data; n = len(me.vertices); co = np.empty(n*3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); OBJ.append((o, None, co, o.name.split('.')[1]))
    me.calc_loop_triangles(); T_ = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', T_); T_ = T_.reshape(-1, 3); mi = np.empty(len(T_), 'i4'); me.loop_triangles.foreach_get('material_index', mi); no = np.empty(n*3, 'f'); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3)
    for i, m in enumerate(me.materials):
        a = m.get('flor')
        if a not in FL: continue
        d, h, r = FL[a]; t = T_[mi == i]; A = co[t]; fl = np.linalg.norm(np.cross(A[:, 1]-A[:, 0], A[:, 2]-A[:, 0]), axis=1)/2; z = int(fl.sum()*d*HAARE); w = rg.choice(len(t), z, p=fl/fl.sum()); u, v = rg.random((2, z)); f_ = u+v > 1; u[f_], v[f_] = 1-u[f_], 1-v[f_]; b = np.stack([1-u-v, u, v], 1)[..., None]
        p = (co[t[w]]*b).sum(1)
        if a == 'schuh': s_ = 1 if o.name[-1] == 'L' else -1; c_, i_ = math.cos(-s_*.36), math.sin(-s_*.36); yl = (p[:, 0]-s_*.40)*i_+p[:, 1]*c_; g_ = ~((yl < -.33) & (p[:, 2] < .34)); w, b, p = w[g_], b[g_], p[g_]; z = len(p)
        q = (no[t[w]]*b).sum(1); q /= np.linalg.norm(q, axis=1, keepdims=True)+1e-6; s = rg.normal(size=(z, 3)); s -= q*(s*q).sum(1, keepdims=True); s /= np.linalg.norm(s, axis=1, keepdims=True)+1e-6; s2 = np.cross(q, s); hh = h*rg.uniform(.65, 1.25, (z, 1)); lang = rg.random((z, 1)) < .05
        X = np.stack([p-q*.004, p+q*hh*.95+s*hh*.15, p+q*hh*1.05+s*hh*.95+s2*hh*.3, p+q*hh*.45+s*hh*1.45+s2*hh*.5, p-q*.004+s*hh*1.2+s2*hh*.7], 1)
        X = np.where(lang[..., None], np.stack([p, p+q*hh*.8, p+q*hh*1.5+s*hh*.4, p+q*hh*2.0+s*hh*1.0, p+q*hh*2.3+s*hh*1.7], 1), X).astype('f')
        cu = bpy.data.hair_curves.new('flor'); cu.add_curves([5]*z); R_ = np.where(lang, r*.30, r*rg.uniform(.75, 1.15, (z, 1))).repeat(5, 1).astype('f'); ra = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', R_.ravel()); cu.materials.append(fasermat(m)); c = bpy.data.objects.new('flor', cu); bpy.context.scene.collection.objects.link(c); OBJ.append((c, cu, X.reshape(-1, 3), o.name.split('.')[1]))
log('Fasern', sum(len(q[2]) for q in OBJ if q[1])//5)
# ------------------------------------------------ Bewegung: Zielkurven, dann federnd nachgezogen
KURVEN = {                                   # Zeit: Wert, weich verbunden
 'nick': [(0, .27), (.55, .27), (1.25, -.03), (2.0, .0), (4.9, .0), (5.3, .10), (5.7, -.02), (6.1, .08), (6.5, 0), (7.2, -.03), (9, -.02)], 'dreh': [(0, .05), (1.2, 0), (2.6, 0), (3.1, -.10), (4.5, -.08), (5.2, .12), (5.7, -.12), (6.3, 0), (9, 0)], 'kipp': [(0, 0), (1.3, 0), (2.6, 0), (3.1, .10), (4.4, .08), (5.2, -.09), (5.7, .09), (6.2, -.03), (7.1, -.13), (9, -.12)],
 'seit': [(0, 0), (2.5, 0), (3.1, -.05), (4.5, -.03), (4.85, 0), (5.2, .13), (5.65, -.13), (6.1, .08), (6.5, 0), (7.2, .05), (9, .045)], 'twist': [(0, 0), (4.7, 0), (5.2, .16), (5.65, -.16), (6.1, .10), (6.5, 0), (9, 0)], 'vor': [(0, .05), (.6, .05), (1.3, -.02), (9, -.02)], 'hoch': [(0, 0), (.5, -.01), (1.2, .015), (1.6, 0), (4.75, 0), (4.95, -.035), (5.2, .03), (5.42, -.03), (5.65, .03), (5.88, -.025), (6.1, .02), (6.4, 0), (6.75, -.025), (7.1, .02), (7.5, 0), (9, 0)],
 'heb': [(0, 0), (2.25, 0), (2.4, -.06), (3.0, 1.12), (4.4, 1.12), (4.95, .55), (6.1, .55), (6.5, .50), (7.05, 1.14), (9, 1.12)], 'ell': [(0, .10), (2.25, .10), (2.95, .95), (3.25, .50), (3.55, 1.05), (3.85, .50), (4.15, 1.05), (4.45, .8), (4.95, 1.0), (6.1, 1.0), (6.5, 1.1), (7.05, .78), (9, .80)], 'armvor': [(0, 0), (2.4, 0), (3.0, .30), (4.4, .30), (4.95, .30), (9, .34)],
 'heb2': [(0, 0), (4.8, 0), (5.2, .24), (5.65, .13), (6.1, .22), (6.6, .06), (7.1, .16), (9, .13)], 'ell2': [(0, .10), (4.8, .10), (5.2, .46), (6.1, .46), (6.7, .16), (9, .2)],
 'offen': [(0, .60), (2.2, .60), (2.8, .12), (4.4, .12), (4.9, .75), (6.2, .75), (6.6, .5), (9, .5)], 'peace': [(0, 0), (6.3, 0), (6.95, 1), (9, 1)], 'mund': [(0, -.62), (1.2, -.62), (1.75, -.30), (2.6, -.25), (3.0, 0), (4.4, -.15), (5.2, .05), (6.5, -.10), (7.2, .22), (9, .20)], 'smile': [(0, .6), (1.1, .6), (1.7, .75), (4.5, .75), (7.0, .8), (7.4, 1.35), (9, 1.3)], 'braue': [(0, .05), (1.1, .035), (1.6, .03), (2.7, .06), (4.5, .02), (7.2, .065), (9, .055)], 'blick': [(0, -.8), (.5, -.8), (1.0, 0), (9, 0)]}
def kurve(P, t):
    for (a, x), (b, y) in zip(P, P[1:]):
        if t <= b: return lerp(x, y, wk(a, b, t))
    return P[-1][1]
FED = {'nick': (2.3, .55), 'dreh': (2.3, .6), 'kipp': (1.9, .5), 'seit': (2.6, .6), 'twist': (2.6, .6), 'hoch': (4.2, .45), 'heb': (2.7, .62), 'ell': (3.2, .62), 'heb2': (2.4, .5), 'ell2': (2.6, .55)}; NB = int(DAUER*FPS); STAND = []
zu = {k: [P[0][1], 0.] for k, P in KURVEN.items()}; dutt = [0., 0., 0., 0.]; u_ = 20
for b in range(-24, NB):
    for q in range(u_):
        t = max(0, (b+q/u_)/FPS); h = 1/FPS/u_; v0 = (zu['dreh'][1]*.35+zu['kipp'][1]+zu['seit'][1], zu['nick'][1]+zu['hoch'][1]*2)
        for k, P in KURVEN.items():
            z = kurve(P, t)
            if k in FED: f, d = FED[k]; w = 2*PI*f; x, v = zu[k]; v += (w*w*(z-x)-2*d*w*v)*h; zu[k] = [x+v*h, v]
            else: zu[k][0] = z
        for i in (0, 1): w = 2*PI*3.0; a = w*w*(-v0[i]*.055-dutt[i])-2*.22*w*dutt[i+2]; dutt[i+2] += a*h; dutt[i] += dutt[i+2]*h
    if b >= 0: t = b/FPS; S_ = {k: v[0] for k, v in zu.items()}; S_['dutt'] = dutt[:2]; S_['atem'] = math.sin(t*2.1); S_['lid'] = max(math.sin(PI*min(1, max(0, (t-1.95)/.30))), math.sin(PI*min(1, max(0, (t-6.30)/.26)))*0,   .0*(1-wk(.45, 1.0, t))); STAND.append(S_)
sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1)); Cn = np.array(C); Kn = np.array(KR); HALS = np.array((0, .02, 1.86))
def drehe(P, a, achse, mitte):
    c, s = np.cos(a), np.sin(a); i, j = {'x': (1, 2), 'y': (2, 0), 'z': (0, 1)}[achse]; Q = P-mitte; R = Q.copy(); R[:, i] = Q[:, i]*c-Q[:, j]*s; R[:, j] = Q[:, i]*s+Q[:, j]*c; return R+mitte
def rumpf(P, S, w):                          # weiche Biegung ab Huefte; w = Anteil je Punkt
    H = np.array((0, 0, .90)); P = drehe(P, w*S['vor'], 'x', H); P = drehe(P, w*S['seit'], 'y', H); P = drehe(P, w*S['twist'], 'z', H*0); hub = S['hoch']+.004*S['atem']; g = sm(.25, 1.0, P[:, 2:3]); Q = P.copy(); Q[:, :2] *= 1-hub*.6*np.minimum(g, 1); Q[:, 2:] += hub*1.7*g; Q[:, 0:1] += -S['seit']*.28*g*(1-.3*np.asarray(w).reshape(-1, 1) if np.ndim(w) else .7); return Q
def verforme(P, teil, S):
    if teil in ('kopf', 'auge', 'braue') or teil[:3] == 'lid':
        if teil == 'auge': P = drehe(P, -S['blick']*.06, 'x', Cn)
        q = (P-Cn)/Kn; rho = np.linalg.norm(q, axis=1); x, y, z = q.T.copy(); vorn = sm(.25, -.35, y)
        if teil[:3] == 'lid': to = .045+.245*1.07; k = max(S['lid'], .02); z = to+(z-to)*k
        elif teil == 'braue': z = z+S['braue']*(2.1-2.6*np.abs(x))
        elif teil == 'kopf':
            zt = -.40; g = np.exp(-(x/.46)**2)*vorn; z = z-S['mund']*.17*np.clip((zt-z)/.24, 0, 1)*np.exp(-np.maximum(0, -.72-z)*1.6)*g
            gm = np.exp(-((z+.47)/.20)**2)*vorn*np.exp(-np.maximum(0, np.abs(x)-.32)**2/.02); x = x*(1+.13*S['smile']*gm); z = z+S['smile']*.045*gm*np.minimum(1, (np.abs(x)/.28)**2); gc = np.exp(-((np.abs(x)-.60)**2+(z+.34)**2)/.035)*vorn; z = z+S['smile']*.03*gc; rho = rho*(1+.022*S['smile']*gc)
        y = np.where(vorn > .02, -np.sqrt(np.maximum(1e-4, rho**2-x*x-z*z)), y) if teil != 'kopf' else np.where((y < -.15), -np.sqrt(np.maximum(1e-4, rho**2-x*x-z*z)), y); P = np.stack([x, y, z], 1)*Kn+Cn
        k = sm(1.0, 1.75, P[:, 2]-Cn[2]); P = P.copy(); P[:, 0] += S['dutt'][0]*k; P[:, 1] += S['dutt'][1]*k
        P = (P-HALS)*.90+HALS; P = drehe(P, S['nick'], 'x', HALS); P = drehe(P, S['kipp'], 'y', HALS); P = drehe(P, S['dreh'], 'z', HALS); return rumpf(P, S, 1.0)
    if teil == 'rumpf': P = P*np.array((1.09, 1.05, 1.)); return rumpf(P, S, sm(.85, 1.75, P[:, 2]))
    if teil[:4] == 'bein': return rumpf(P, S, 0.)
    nm = teil[3] if teil[:3] == 'arm' else teil[4]; s = 1 if nm == 'L' else -1; M = np.array(AW[nm]); re = nm == 'R'; P = (P-M[:3, 3]) @ M[:3, :3]
    if teil[:4] == 'fing':
        b, L, ri, _ = FI[teil]; q = int(teil[5]); p = P-b; pe = S['peace'] if re else 0; faust = [lerp(1, .0, pe), lerp(1, .0, pe), 1, 1, 1][q]
        A = (S['offen'] if re else .62)*[.8, .85, .95, 1.05, .6][q]; A = lerp(A, [.10, .10, 3.7, 3.7, 1.9][q], pe); u = -p[:, 2]/L; A = max(A, .02); uu = np.maximum(u, 0); hl = L*lerp(1, .80, min(1, A/3.7)); w = A*np.minimum(uu, 1.15)
        y = -(hl/A)*(1-np.cos(w))+p[:, 1]*np.cos(w); z = -(hl/A)*np.sin(w)+p[:, 1]*-np.sin(w)*-1*-1; z = np.where(u < 0, p[:, 2], z); P2 = np.stack([p[:, 0], y, z], 1)
        fae = [-.5, -.16, .16, .48][q]*lerp(.62 if re else .15, .0, pe)+pe*[-.30, .20, .06, .10][q] if q < 4 else 0; P2 = drehe(P2, s*fae if q < 4 else -ri*lerp(1, .55, pe), 'y', np.zeros(3))
        if q == 4: P2 = drehe(P2, pe*-.75, 'x', np.zeros(3)); P2 = P2+np.array((-s*.03, -.07, -.04))*pe
        P = P2+b
    P = P*1.08; tw = 1.15*(1-min(1, max(0, S['heb']/1.0))) if re else 1.0; P = drehe(P, -s*tw*sm(-.66, -.80, P[:, 2]), 'z', np.zeros(3))
    heb, ell = (S['heb'], S['ell']) if re else (S['heb2'], S['ell2']); E = np.array((0, 0, -.36)); w = sm(-.18, -.54, P[:, 2]); P = drehe(P, -s*ell*w, 'y', E); P = drehe(P, -(.12 if not re else S['armvor']*.6)*w, 'x', E)
    P = drehe(P, -s*heb, 'y', np.zeros(3)); P = drehe(P, -(S['armvor'] if re else .06), 'x', np.zeros(3)); return rumpf(P @ M[:3, :3].T+M[:3, 3], S, .93)
def stelle(b):
    S = STAND[b]
    for o, cu, P, teil in OBJ:
        Q = verforme(P.astype('f8'), teil, S).astype('f').ravel()
        if cu: cu.attributes['position'].data.foreach_set('vector', Q); cu.update_tag()
        else: o.data.vertices.foreach_set('co', Q); o.data.update()
        if teil[:3] == 'lid': o.hide_render = S['lid'] < .05
# ------------------------------------------------ Studio
hz = holz('#7d5a42', '#3f2a1e', .42, .2); 
for i in range(26): kiste(9, .62, .1, hz, ((i % 3-1)*2.2, -7+i*.63, -.05), b=.012, gr='st')
wand = _l('#4a382e', .9); kiste(60, .2, 30, wand, (0, 17, 8), gr='st')
for i in range(13): x, z = -7.2+i*1.2, 7.5+.5*math.cos(i*1.9); kugel(.07, gluehen('#ffc27a', 22), (x, 10.5+i % 3, z), 1, 2, gr='st')
for x, y, r, h, c in ((-4.9, 11, 1.25, 1.7, '#6b2c1e'), (4.6, 12, 1.7, 2.2, '#6b2c1e'), (2.0, 13.0, 1.9, 1.6, '#1d1a1c'), (-2.2, 13, .95, 1.0, '#6b2c1e')):
    zz = {1.25: 1.6, 1.7: 1.5, 1.9: 2.1, .95: 4.0}[r]; rohr(r, h, _l(c, .75), (x, y, zz), (PI/2 if r == 1.9 else .25, 0, 0), seg=48, gr='st'); [dreh([(r*.96, -.06), (r*1.05, -.06), (r*1.05, .06), (r*.96, .06), (r*.96, -.06)], metall('#8f8a84', .5), Vector((x, y, zz))+(Euler((PI/2 if r == 1.9 else .25, 0, 0)).to_matrix() @ Vector((0, 0, e*h/2))), (PI/2 if r == 1.9 else .25, 0, 0), seg=48, gr='st') for e in (-1, 1)]
for x in (-3.3, 3.4): rohr(1.35, .03, metall('#c9983a', .25), (x, 11.5, 5.0), (.35, x*.05, 0), seg=48, gr='st'); stab((x, 11.6, 0), (x, 11.6, 5), .05, metall(), gr='st')
himmel('#fff0e2', .30); lampe('AREA', (-4.2, -6.0, 6.2), '#fff1e2', 640, 3.6, (0, 0, 2.1)); lampe('AREA', (4.8, -4.5, 3.4), '#ffeedd', 260, 3.4, (0, 0, 2)); lampe('AREA', (2.8, 4.8, 6.0), '#ffe0bc', 560, 1.8, (0, 0, 2.6)); lampe('AREA', (-3.6, 4.2, 4.6), '#ffe6c8', 330, 1.6, (0, 0, 2.6)); lampe('AREA', (0, 8.5, 8.8), '#ffb878', 420, 3.0, (0, 14, 2))
sc = bpy.context.scene; cam = bpy.data.cameras.new('k'); cam.lens = 70; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; cam.dof.use_dof = True; cam.dof.aperture_fstop = .19; ko = bpy.data.objects.new('k', cam); sc.collection.objects.link(ko); sc.camera = ko
def kamera(t): d = 13.5-.5*wk(0, 9, t); p = Vector((-.05, -d, 2.35)); z = Vector((-.05, 0, 2.27)); ko.location = p; ko.rotation_euler = (z-p).to_track_quat('-Z', 'Y').to_euler(); cam.dof.focus_distance = d-.7
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = int(os.environ.get('DB', 2)); sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; sc.render.use_persistent_data = True; sc.cycles_curves.shape = 'THICK'; sc.cycles_curves.subdivisions = 2; sc.view_settings.view_transform = 'Standard'
from PIL import Image
def bildnr(b, ziel):
    kamera(b/FPS)
    if os.environ.get('NAH'): x, z, f = map(float, os.environ['NAH'].split(',')); cam.lens = 70*f; cam.dof.use_dof = False; ko.rotation_euler = (Vector((x, 0, z))-ko.location).to_track_quat('-Z', 'Y').to_euler()
    stelle(b); t = time.time(); a = rendere(BR, HO, SPP); Image.fromarray((film(a, .95)*255+.5).astype('u1')).save(ziel); log(os.path.basename(ziel), f'{time.time()-t:.0f}s')
if ARG[0] == 'bild':
    for t in ARG[1:]: bildnr(min(NB-1, int(float(t)*FPS)), f'{OUT}/f_{t}.png')
else:
    for b in range(int(ARG[1]), min(NB, int(ARG[2])), int(ARG[3]) if len(ARG) > 3 else 1):
        if not os.path.exists(f'{OUT}/b{b:04d}.png'): bildnr(b, f'{OUT}/_t.png'); os.replace(f'{OUT}/_t.png', f'{OUT}/b{b:04d}.png')
