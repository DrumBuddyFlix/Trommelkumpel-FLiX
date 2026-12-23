"""Drei Vorschlaege fuer Flix in 3D: runde Plueschform, aber glatt wie eine Sammelfigur. python flix3.py A|B|C probe|backen|bild
A = rund wie im Film, B = die 2D-Zeichnung als Figur, C = etwas gestreckter mit modellierten Straehnen"""
import sys, os
V3, MODUS3 = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'probe'); sys.argv = ['figuren.py', 'flix', 'probe' if MODUS3 != 'backen' else 'backen']
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'figuren.py')).read(); exec(src[:src.index('# =============================================================== Flix')].replace("bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > -L*.20 or v.co.z > .30], context='VERTS')", '[bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=c_, plane_no=n_, clear_outer=True) for c_, n_ in (((0, -L*.20, 0), (0, 1, 0)), ((0, 0, .30), (0, 0, 1)))]'))
import numpy as np
P_ = {'A': dict(KR=(1.0, .94, .96), kopf=1.0, bein=0., breit=1., nase=(.150, .135, .125), nz=-.185, auge=(.215, .240), ax=.360, az=.045, lid=.80, iris=.82, brau=.0, haut='#f8b28a', haar='#7d4728', bart='#7d4728', tuerk='#14a3b8', kordel='#f07c1c', hand='#fbf4ea', haarA=.050, haarN=22, bartA=.030, bartN=26, bartD=.135, mund=(.265, .185), dutt=.37),
      'B': dict(KR=(1.0, .92, 1.0), kopf=1.0, bein=.10, breit=.94, nase=(.165, .13, .135), nz=-.20, auge=(.195, .215), ax=.350, az=.02, lid=.92, iris=.61, brau=.02, haut='#f3ae88', haar='#8a4f30', bart='#8a4f30', tuerk='#2aa392', kordel='#fbf8f2', hand='#f3ae88', haarA=.028, haarN=16, bartA=.0, bartN=20, bartD=.105, mund=(.255, .160), dutt=.34),
      'C': dict(KR=(.95, .90, .99), kopf=.86, bein=.34, breit=.90, nase=(.175, .165, .140), nz=-.19, auge=(.190, .225), ax=.340, az=.055, lid=.66, iris=.78, brau=-.02, haut='#efab80', haar='#6f3e22', bart='#7a4526', tuerk='#1597ad', kordel='#f07c1c', hand='#efab80', haarA=.075, haarN=30, bartA=.055, bartN=34, bartD=.15, mund=(.275, .175), dutt=.35)}[V3]; Q = type('Q', (), P_)
def gl(name, col, rough=.55, ton=.0):
    """glatte, leicht satinierte Oberflaeche ohne Gewebe"""
    def f():
        k = N(name); a = k.noise(k.loc(), 2.2, 2); return k.fertig(k.mix(k.ramp(a, [(.3, .10), (.7, 0.)]), col, k.mix(1, col, '#d8b8a8', 'MULTIPLY')), rough, f0=(.035,)*3, **{'Subsurface Weight': .0})
    return frei((name, col, rough), f)
HAUT = gl('haut', Q.haut, .52); OHR = gl('haut', '#df8f66', .55); HAAR = gl('haar', Q.haar, .50); BART = gl('haar', Q.bart, .52); BRAUE = gl('haar', '#4d2812' if V3 != 'B' else '#5e3119', .6); TUERK = gl('glatt', Q.tuerk, .62); TUERKD = gl('glatt', '#0e7486' if V3 != 'B' else '#1f9283', .62)
ORANGE = gl('glatt', '#f07c1c' if V3 != 'B' else '#ff8a3d', .55); KORD = gl('glatt', Q.kordel, .55); GRAU = gl('glatt', '#38343d', .7); WEISS = gl('glatt', '#fbf6ee', .45); HAND = gl('haut' if V3 != 'A' else 'glatt', Q.hand, .52); DUNKEL = lack('#2a130c', .5); MUND = lack('#64161a', .6); ZUNGE = gl('glatt', '#e8655c', .4); ZAHN = lack('#fffaf0', .25, .045, .02); AUGW = lack('#fffdf9', .18, .045, .0)
# ---------------- Kneten: Koerper verschmelzen, glaetten, Relief eindruecken
sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1)); BL = Q.bein
# ---------------- Kopf
C = Vector((0, 0, 2.70)); KR = Vector(Q.KR); HZ0 = 1.80
def fulle(d): return 1+sum(.035*math.exp(-((d-Vector((s*.60, -.72, -.25))).length/.34)**2) for s in (-1, 1))-.018*math.exp(-((d.z-.12)/.16)**2)*wk(-.2, -.9, d.y)
def ob(d, r=1): d = Vector(d).normalized(); return C+Vector((d.x*KR.x, d.y*KR.y, d.z*KR.z))*r*fulle(d)
def gf(x, z, h=0): y = -math.sqrt(max(.02, 1-x*x-z*z)); d = Vector((x, y, z)).normalized(); return ob(d)+d*h
def ball(r, seg, g):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg*2//3, radius=1)
    for v in bm.verts: d = v.co.normalized(); v.co = ob(d, r(d))
    bm.normal_update(); return setze(bm, HAUT, **g)
# runder Gesichtsausschnitt: oben Haaransatz, unten Bartkante, beides eine weiche Form
gx, go, gu = {'A': (.79, .60, .52), 'B': (.80, .55, .50), 'C': (.75, .62, .50)}[V3]
oval = lambda d: ((abs(d.x)/gx)**2.5+(abs(d.z-.06)/(go if d.z > .06 else gu))**2.5)**.4*.55-.55
haarm = lambda d: lerp(min(oval(d)+(.03*math.cos(d.x*7) if V3 == 'B' else 0), d.z+.13), d.z+(.66 if V3 != 'B' else 1.3), wk(.20, -.14, -d.y))
mx, mz = Q.mund; MZ = -.565
mundm = lambda d: (math.sqrt((d.x/(mx+.015))**2+((d.z-MZ)/(mz+.02))**2)-1)*.22 if d.y < 0 else 9
bartm = lambda d: min(oval(d) if d.y < 0 else 9, .07-d.z-wk(.1, -.35, -d.y)*(.7 if V3 != 'B' else 1.5), mundm(d))
def schaedel(g):
    ball(lambda d: 1, 96, g); a, b, c = Q.nase; n = gf(0, Q.nz, .055); kugel(1, HAUT, n, (a, b, c), 4, **g); V3 != 'B' and kugel(1, HAUT, gf(0, Q.nz+.15, -.02), (.062, .07, .15), 3, **g)
    if V3 != 'B': [kugel(1, HAUT, gf(s*a*.80, Q.nz-.022, .018), (.066, .07, .060), 3, **g) for s in (-1, 1)]
    for s in (-1, 1): kugel(1, HAUT, C+Vector((s*(KR.x+.07), -.12, -.06)), (.125, .175, .235), 4, (0, s*.10, s*-.38), **g)
knete(schaedel, HAUT, 'kopf', .024, 7, None, 9000)
for s in (-1, 1): polster((.05, .095, .135), OHR, C+Vector((s*(KR.x+.115), -.235, -.06)), 'kopf', (0, s*.10, s*-.38), 3)
B = Vector((-.20, .16, 1)).normalized() if V3 != 'B' else Vector((0, .14, 1)).normalized(); e1 = B.cross(Vector((0, 1, 0))).normalized(); e2 = B.cross(e1); aB, a1, a2 = map(np.array, (B, e1, e2)); cC, kR = np.array(C), np.array(KR)
vec = lambda f, q: np.array([f(Vector(x)) for x in q.tolist()])
def wellen(co):                              # breite Straehnen vom Haaransatz zum Dutt
    q = (co-cC)/kR; q /= np.linalg.norm(q, axis=1, keepdims=True); w = np.arccos(np.clip(q @ aB, -1, 1)); a = np.arctan2(q @ a2, q @ a1)+.55*w*(1 if V3 != 'B' else .0); a = a+.05*np.sin(a*5+1)+.03*np.sin(a*11); r = np.abs(np.cos(a*Q.haarN/2)); return Q.haarA*(r**.65-.75)*sm(.20, .50, w)*(1-.45*sm(1.1, 1.8, w)*(V3 == 'A'))*(.18+.82*sm(.0, .30, vec(haarm, q)))
knete(lambda g: ball(lambda d: .90+(.10+.095)*wk(-.05, .10, haarm(d)), 144, g), HAAR, 'haar', .022, 4, wellen, 13000 if V3 != 'C' else 17000)
dz = C+Vector((B.x*KR.x, B.y*KR.y, B.z*KR.z))*(1.07+Q.dutt*.80); Bn = (B+Vector((-.16 if V3 != 'B' else 0, .04, 0))).normalized(); q0 = Bn.to_track_quat('Z', 'Y'); M0 = np.array(q0.to_matrix())
def schnecke(co): q = (co-np.array(dz)) @ M0; a = np.arctan2(q[:, 1], q[:, 0]); z = q[:, 2]/Q.dutt; f = np.arccos(np.clip(z/1.05, -1, 1)); r = np.abs(np.cos((a+f*(5.2 if V3 != 'B' else 2.6))*.5*(2 if V3 == 'C' else 1.0))); return (.075 if V3 != 'B' else .035)*(r**.6-.75)*sm(1.02, .7, z)
knete(lambda g: kugel(1, HAAR, dz, (Q.dutt*1.04, Q.dutt, Q.dutt*.94), 5, q0.to_euler(), **g), HAAR, 'haar', .018, 2, schnecke, 4000)
rb = Q.dutt*.86; schlauch([C+Vector((B.x*KR.x, B.y*KR.y, B.z*KR.z))*1.085+q0 @ Vector((rb*math.cos(a), rb*math.sin(a), 0)) for a in [i*2*PI/24 for i in range(24)]], .066, ORANGE, 14, True, 2, teil='haar', **K)
# ---------------- Bart: eine Form samt Schnurrbart
def bartform(g):
    def r(d): u = wk(-.05, .085, bartm(d)); return .90+(.10+Q.bartD*(1-.45*wk(.55, .95, abs(d.x)))*(1+.55*wk(-.55, -.95, d.z)*wk(.4, -.4, d.y)))*u
    ball(r, 168, g)
    if V3 == 'B': [schlauch([gf(s*.00, -.312, .075), gf(s*.12, -.308, .105), gf(s*.25, -.338, .105), gf(s*.37, -.405, .080), gf(s*.45, -.475, .045)], .08, BART, 16, radien=[.058, .078, .076, .058, .032], **g) for s in (-1, 1)]
    else: [schlauch([gf(s*.00, -.325, .085), gf(s*.12, -.325, .115), gf(s*.25, -.365, .115), gf(s*.37, -.445, .085), gf(s*.44, -.52, .05)], .08, BART, 16, radien=[.070, .092, .088, .068, .040], **g) for s in (-1, 1)]
def kamm(co):                                # weiche Riefen, vom Mund nach aussen gekaemmt
    q = (co-cC)/kR; q /= np.linalg.norm(q, axis=1, keepdims=True); a = np.arctan2(q[:, 2]+.38, q[:, 0]); a = a+.10*np.sin(q[:, 2]*9+q[:, 0]*3)+.03*np.sin(a*9); r = np.abs(np.cos(a*Q.bartN/2)); weg = np.hypot(q[:, 0], (q[:, 2]+.42)*1.15); return Q.bartA*(r**.7-.7)*sm(.30, .62, weg)*(.10+.90*sm(.02, .22, vec(bartm, q)))*(1-.55*sm(.6, .95, np.abs(q[:, 0])))
knete(bartform, BART, 'haar', .021, 4, kamm if Q.bartA else None, 12000 if V3 != 'C' else 16000)
# ---------------- Mund, Augen, Brauen
smile = lambda a: (math.cos(a), math.sin(a)*(1 if a > PI else (.42 if V3 != 'B' else .80))-.16*(1-math.cos(a)**2)*(a < PI)+.20*math.cos(a)**2)
scheibe(gf, 0, MZ+.02, mx+.05, mz+.07, .020, MUND, 'mund', 6, 48, smile)
zah = lambda a: (math.cos(a), (math.sin(a) if a > PI else math.sin(a)*.5)-.30*(1-math.cos(a)**2)*(a < PI)+.30*math.cos(a)**2)
(scheibe(gf, 0, MZ+mz*.62, mx*.80, mz*.30, .050, ZAHN, 'mund', 4, 40, zah) if V3 != 'B' else scheibe(gf, 0, MZ+mz*.78, mx*.92, mz*.52, .050, ZAHN, 'mund', 5, 44, zah)); scheibe(gf, 0, MZ-mz*.52, mx*.55, mz*.40, .052, ZUNGE, 'mund', 5, 30)
def auge3(s, x, z, rx, rz, nm):
    ei = lambda dx, dz: math.sqrt(max(0, 1-(dx/rx)**2-(dz/rz)**2)); g = lambda x_, z_, h: gf(x_, z_, h+.060*ei(x_-x, z_-z)); T = 'auge'+nm
    scheibe(g, x, z, rx, rz, .012, AUGW, 'gesicht', 8, 48); ix, iz = x-s*rx*.10, z-rz*.10; far = (('#0c3f8f', '#1f6fd0', '#58aaf2') if V3 != 'B' else ('#2f5d86', '#4f86b8', '#79acd6')); w = Q.iris
    for k_, h, c in ((1, .032, far[0]), (.86, .036, far[1])): scheibe(g, ix, iz, rx*w*k_, rx*w*k_*1.06, h, lack(c, .2, .045, .0), T, 6, 40)
    scheibe(g, ix, iz-rx*w*.42, rx*w*.52, rx*w*.30, .0395, lack(far[2], .2, .045, .0), T, 4, 28); scheibe(g, ix, iz, rx*w*.52, rx*w*.55, .044, SCHW, T, 5, 32); scheibe(g, ix-rx*.21, iz+rz*.25, rx*.20, rx*.20, .052, GLANZ, T, 3, 24); scheibe(g, ix+rx*.22, iz-rz*.22, rx*.09, rx*.09, .052, GLANZ, T, 2, 16)
    lf = lambda x_, z_, h: gf(x_, z_, h+.072*ei((x_-x)/1.10, (z_-z)/1.09)); scheibe(lf, x, z, rx*1.11, rz*1.10, .060, HAUT, 'lid'+nm, 7, 40); naht([lf(x+rx*1.04*math.cos(a), z+rz*1.0*math.sin(a), .070) for a in [PI+i*PI/14 for i in range(15)]], .013, DUNKEL, 'lid'+nm)
    # ruhendes Oberlid: nimmt dem Blick das Starre
    kante = lambda u: Q.lid*(1-u*u)**.5*1.0-.02+.16*u*u*(1 if u*s < 0 else .6); oben = lambda u: max(kante(u), 1.09*math.sqrt(max(0, 1-(u/1.02)**2))); n, m_ = 28, 8; bm = bmesh.new()
    V = [[bm.verts.new(gf(x+rx*1.07*u, z+rz*lerp(kante(u*.985), oben(u), j/m_), (.010+.030*(1-j/m_)**.5)+.074*ei(rx*.90*u, rz*.92*lerp(kante(u*.985), oben(u), j/m_)))) for j in range(m_+1)] for u in [-.985+1.97*i/n for i in range(n+1)]]
    [bm.faces.new((V[i][j], V[i+1][j], V[i+1][j+1], V[i][j+1])) for i in range(n) for j in range(m_)]; bm.normal_update(); setze(bm, HAUT, teil='gesicht', **K)
    schlauch([V_ for V_ in [gf(x+rx*1.07*u, z+rz*kante(u*.985), .046+.074*ei(rx*.90*u, rz*.92*kante(u*.985))) for u in [-1.0+2.0*i/n for i in range(n+1)]]], .02, DUNKEL, 10, radien=[.008+.017*math.sin(PI*(i/n if s < 0 else 1-i/n)**.85)**.7 for i in range(n+1)], teil='gesicht', **K)
    return gf(x, z+rz*1.10, .03)
A = {n: auge3(s, s*Q.ax, Q.az, *Q.auge, n) for n, s in (('L', 1), ('R', -1))}
for s, n in ((1, 'L'), (-1, 'R')): h = Q.az+Q.auge[1]+.105; schlauch([gf(s*(Q.ax-.15), h+.005+Q.brau, .015), gf(s*(Q.ax-.03), h+.038+Q.brau*.5, .028), gf(s*(Q.ax+.10), h+.012, .028), gf(s*(Q.ax+.22), h-.075, .015)], .045, BRAUE, 14, radien=[.036, .052, .046, .020], teil='braue'+n, **K)
# ---------------- Hoodie
PR = [(.84, .70), (.92, .745), (1.10, .735), (1.38, .665), (1.60, .56), (1.76, .40), (1.86, .20)]
def koerper(g):
    dreh([(0, .82)]+[(r*Q.breit, z) for z, r in PR]+[(0, 1.90)], TUERK, sc=(1, .80, 1), seg=72, winkel=180, **g)
    schlauch([(.41*math.cos(a), .04+.35*math.sin(a), 1.755+.07*math.sin(a)-.06*math.cos(a)**2) for a in [i*2*PI/20 for i in range(20)]], .135, TUERK, 18, True, **g)
falten = lambda co: .020*np.sin(co[:, 2]*17+np.sin(co[:, 0]*3.1)*2.2+co[:, 1]*2)*sm(.9, 1.0, co[:, 2])*sm(1.45, 1.15, co[:, 2])*sm(.25, .6, np.abs(co[:, 0]))
knete(koerper, TUERK, 'rumpf', .034, 5, falten if V3 != 'B' else None, 5000)
# ---------------- Kapuze: offener Beutel, liegt auf dem Ruecken; Wulst laeuft vom Kragen ueber die Schultern nach hinten
KR_ = [(-.30, -.30, 1.73), (-.50, -.06, 1.76), (-.585, .24, 1.70), (-.50, .56, 1.585), (-.27, .765, 1.50), (0, .83, 1.47)]; KR_ = KR_+[(-x, y, z) for x, y, z in KR_[-2::-1]]
def kapuze(g):
    n, m_ = 40, 16; P = []                      # Beutel: vom Wulst nach unten zur Spitze
    for i in range(n+1):
        u = -1+2*i/n; a = u*PI*.5; r = [Vector((.565*math.sin(a), .22+.60*math.cos(a)**.8, 1.70-.23*math.cos(a)))]
        for j in range(1, m_+1): v = j/m_; r.append(Vector((.565*math.sin(a)*(1-.985*v**3.4)**.62, .22+(.60*math.cos(a)**.8)*(1-.30*v**2.4)+.115*math.sin(PI*v**.9)*math.cos(a), 1.70-.23*math.cos(a)-(.10+.36*math.cos(a)**.6)*v)))
        P.append(r)
    for i in range(2, n-1, 1):
        for j in range(0, m_, 2): kugel(.062, TUERK, P[i][j], 1, 2, **g)
    for i in range(3, n-2, 2): kugel(.075, TUERK, P[i][m_], 1, 2, **g)
    schlauch(KR_, .078, TUERK, 14, glatt=6, radien=[.075, .085, .085, .080, .080, .082, .080, .080, .085, .085, .075], **g)
naht_ = lambda co: -.026*np.exp(-(co[:, 0]/.016)**2)*sm(.45, .6, co[:, 1])*sm(1.44, 1.38, co[:, 2])+.010*np.sin(np.arctan2(co[:, 0], co[:, 2]-.75)*13+PI/2)*sm(1.40, 1.15, co[:, 2])*sm(.5, .65, co[:, 1])
if V3 == 'B':
    knete(kapuze, TUERK, 'rumpf', .024, 5, naht_, 5200)
    kugel(1, gl('glatt', '#166b60', .7), (0, .33, 1.47), (.49, .39, .085), 4, teil='rumpf', **K)            # Futter in der Oeffnung
    schlauch([(x*1.0, y+.0, z+.062) for x, y, z in KR_[1:-1]], .014, TUERKD, 8, glatt=6, teil='rumpf', **K)
    schlauch([(0, .22+.60*(1-.30*v**2.4)+.115*math.sin(PI*v**.9)+.052, 1.47-.46*v) for v in [.16+.76*i/9 for i in range(10)]], .013, TUERKD, 8, teil='rumpf', **K)      # Mittelnaht
dreh([(0, .74), (.68*Q.breit, .735), (.755*Q.breit, .76), (.785*Q.breit, .82), (.785*Q.breit, .90), (.75*Q.breit, .95), (.6, .96)], ORANGE, sc=(1, .80, 1), seg=80, winkel=180, teil='rumpf', **K)
ry = lambda x, z: -.80*math.sqrt(max(.01, (lerp(.752, .60, (z-.95)/.62)*Q.breit)**2-x*x)); ft = lambda x, z, h=0: Vector((x, ry(x, z)-h, z)); bt = lambda j: lerp(.42, .26, wk(.25, 1, j))*Q.breit
bm = bmesh.new(); nx, nz = 30, 16; V = [[bm.verts.new(ft(lerp(-1, 1, i/nx)*bt(j/nz), lerp(.99, 1.34, j/nz), -.015+.075*(1-(2*i/nx-1)**8)*(1-(2*j/nz-1)**8))) for i in range(nx+1)] for j in range(nz+1)]
[bm.faces.new((V[j][i], V[j][i+1], V[j+1][i+1], V[j+1][i])) for j in range(nz) for i in range(nx)]; setze(bm, TUERK, teil='rumpf', **K)
for s in (-1, 1): schlauch([ft(s*(bt(j/8)-.03), lerp(1.0, 1.33, j/8), .055) for j in range(9)], .012, TUERKD, 8, teil='rumpf', **K); schlauch([(s*.15, -.40, 1.71), (s*.185, -.525, 1.59), (s*.18, -.585*(.5+Q.breit/2), 1.46), (s*.185, -.61*(.5+Q.breit/2), 1.37)], .030, KORD, 10, teil='rumpf', **K); kugel(.056, KORD if V3 != 'B' else lack('#ffcf3d', .4), (s*.185, -.62*(.5+Q.breit/2), 1.33), (1, 1, 1.25), 3, teil='rumpf', **K)
schlauch([ft(lerp(-.23, .23, i/6)*Q.breit, 1.315, .058) for i in range(7)], .012, TUERKD, 8, teil='rumpf', **K)
# ---------------- Arme, Haende, Beine
SCH = {}
def hand(W, T, s, stock_):
    r = .175; g0 = dict(weit=W)
    def f(g):
        g = {**g, **g0}; kugel(r, HAND, (0, 0, 0), (.95, .84, 1.02), 4, **g)
        for q in range(4): x = (-.33+q*.22)*r*2.05; schlauch([(x, -r*.35, r*.30-.10*r*abs(q-1.5)), (x, -r*1.02, r*.14), (x, -r*1.10, -r*.42), (x*.95, -r*.62, -r*.74)], r*.31, HAND, 12, radien=[r*.28, r*.31, r*.30, r*.25], **g)
        schlauch([(-s*r*.50, -r*.30, r*.35), (-s*r*.98, -r*.75, r*.24), (-s*r*.72, -r*1.22, -r*.0)], r*.32, HAND, 12, radien=[r*.29, r*.33, r*.27], **g)
    knete(f, HAND, T, .020, 2, None, 2200)
    if stock_: a, b = Vector((-s*.34, -r*.62, r*.42)), Vector((s*.98, -r*1.55, -r*1.75)); stab(a, b, .048, STICK, 14, r2=.036, teil=T, weit=W, **K); kugel(.062, STICK, b, (1.25, 1, 1), 3, teil=T, weit=W, **K)
for s, nm in ((-1, 'R'), (1, 'L')):
    T = 'arm'+nm; S0 = Vector((s*.53*Q.breit, -.02, 1.57)); SCH[nm] = S0; W = Matrix.Translation(S0) @ Matrix.Rotation(s*-.40, 4, 'Y'); g = dict(teil=T, weit=W, **K); al = .06 if V3 == 'C' else 0
    dreh([(0, -.66-al), (.165, -.66-al), (.200, -.60-al), (.192, -.52-al), (.200, -.42), (.196, -.30), (.202, -.16), (.200, .0), (.13, .11), (0, .14)], TUERK, seg=36, winkel=180, **g); dreh([(0, -.735-al), (.13, -.74-al), (.180, -.73-al), (.206, -.69-al), (.206, -.62-al), (.18, -.585-al)], ORANGE, seg=36, winkel=180, **g); hand(W @ Matrix.Translation((0, -.01, -.85-al)), T, s, nm == 'R')
    T = 'bein'+nm; x = s*.36*Q.breit; AUS = Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(s*.26, 4, 'Z') @ Matrix.Translation((-x, 0, 0)); dreh([(0, .22), (.215, .22), (.240, .30), (.225, .40), (.235, .50+BL*.4), (.228, .62+BL*.6), (.255, .84+BL), (.26, .95+BL), (0, 1.02+BL)], GRAU, (x, 0, 0), seg=40, winkel=180, teil=T, **K)
    alt = set(teile[('f', T)]); schuh(x, T, .94); [o.data.transform(AUS @ Matrix.Translation((x, 0, 0)) @ Matrix.Diagonal((1.08, 1, 1.02, 1)) @ Matrix.Translation((-x, 0, 0))) for o in teile[('f', T)] if o not in alt]
KOPF = C-Vector((0, 0, .85)); GEL = {'kopf': KOPF, 'haar': KOPF, 'gesicht': KOPF, 'augeL': C, 'augeR': C, 'lidL': A['L'], 'lidR': A['R'], 'mund': gf(0, MZ+.10), 'braueL': gf(.4, .4), 'braueR': gf(-.4, .4), 'armL': SCH['L'], 'armR': SCH['R'], 'beinL': (.36*Q.breit, 0, .88+BL), 'beinR': (-.36*Q.breit, 0, .88+BL), 'rumpf': (0, 0, .80)}
KS = Matrix.Translation((0, 0, HZ0)) @ Matrix.Scale(Q.kopf, 4) @ Matrix.Translation((0, 0, -HZ0)); am = lambda n: n[:4] in ('kopf', 'haar', 'gesi', 'auge', 'mund', 'brau') or n[:3] == 'lid'; HO = Matrix.Translation((0, 0, BL))
GEL = {k: (Vector(v) if k[:4] == 'bein' else HO @ (KS @ Vector(v) if am(k) else Vector(v))) for k, v in GEL.items()}
for (g_, t_), L_ in teile.items():
    if g_ == 'f' and t_[:4] != 'bein': [o.data.transform(HO @ KS if am(t_) else HO) for o in L_]
log(V3, 'gebaut', sum(len(o.data.polygons) for L in teile.values() for o in L))
if MODUS3 in ('probe', 'bild'):
    for n in 'LR':
        for o in teile[('f', 'lid'+n)]: o.hide_render = True
    # rechter Arm gruesst
    def dreh_(T, M):
        for o in teile[('f', T)]: o.data.transform(M)
    for T, w_ in (('armR', {'A': 1.45, 'B': 1.55, 'C': 1.75}[V3]), ('armL', -.05)): p = GEL[T]; dreh_(T, Matrix.Translation(p) @ Matrix.Rotation(w_, 4, 'Y') @ Matrix.Translation(-p))
    himmel('#fff1e0', .45); lampe('AREA', (-3.4, 5 if os.environ.get('HINTEN') else -5, 6.2), '#ffe6c8', 520, 2.6, (0, 0, 2.2)); lampe('AREA', (4.2, -3.2, 3.2), '#ffd9b8', 130, 3, (0, 0, 2)); lampe('AREA', (2.6, 4, 5), '#bfe4ff' if not os.environ.get('HINTEN') else '#ffe6c8', 420, 1.6, (0, 0, 2.6)); w = 40
    bm = bmesh.new(); pr = [(-14, 0), (4, 0)]+[(4+3*math.sin(a), 3-3*math.cos(a)) for a in [i*PI/2/10 for i in range(1, 11)]]+[(7, 16)]; R0 = [[bm.verts.new((x, y, z)) for y, z in pr] for x in (-w, w)]; [bm.faces.new((R0[0][i], R0[1][i], R0[1][i+1], R0[0][i+1])) for i in range(len(pr)-1)]; setze(bm, putz('#e9d2b4', .02), gr='x', rot=(0, 0, PI) if os.environ.get('HINTEN') else (0, 0, 0))
    zH = 2.30+BL*.55
    if MODUS3 == 'probe': MODUS3 == 'probe' and probe(V3+'1', (0, -13, 2.5), (0, 0, zH), 330, 450, 12, 21) if not os.environ.get('HINTEN') else [probe('h1', (0, 12, 5.2), (0, 0, 1.75), 560, 640, 14, 14), probe('h2', (7, 10, 4.0), (0, 0, 1.75), 560, 640, 14, 14), os._exit(0)]; probe(V3+'2', (0, -13, 2.9), (0, 0, C.z+BL-.02), 520, 520, 12, 10.5); probe(V3+'3', (-7.5, -10.4, 3.0), (0, 0, C.z+BL-.02), 440, 520, 10, 11)
    else: probe(V3+'_ganz', (-1.2, -13, 2.7), (0, 0, zH), 640, 860, 26, 21) if len(sys.argv) < 4 and os.environ.get('TEIL') == 'g' else probe(V3+'_kopf', (-1.6, -13, 3.0), (0, 0, C.z+BL-.02), 640, 640, 26, 11)
else: MODUS = 'backen'; WER = 'flix'+V3; exec(src[src.index("    himmel('#ffffff', 1.0); G = fuege()"):].replace('\n    ', '\n').replace("(WER == 'wirbel' and mimik(q) and not mimik(o))", "(mimik(q) and not mimik(o)) or ('.auge' in o.name and '.gesicht' in q.name) or (q is not o and '.haar' in q.name and ('.kopf' in o.name or mimik(o))) or ('.rumpf' in o.name and (mimik(q) or '.haar' in q.name or '.kopf' in q.name))").strip())
