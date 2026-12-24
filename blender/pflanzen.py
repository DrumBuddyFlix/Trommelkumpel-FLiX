"""Pflanzen aus einzelnen Blaettern; ihre Farbe wird je Punkt gebacken (backe_laub) statt als Bild"""
from moebel import *
gel = lambda x, y: 0   # Gelaendehoehe; ein Ort mit Huegeln setzt pflanzen.gel
def laubm(a, b, durch=.35):
    def f():
        k = N('laub'); r = k.attr('rnd').outputs['Fac']; k.fertig(k.mix(r, a, b), .5, f0=(.04,)*3); t = k.n('BsdfTranslucent'); k.l(k.mix(r, a, b), t.inputs[0]); m = k.n('MixShader'); m.inputs[0].default_value = durch; k.l(k.b.outputs[0], m.inputs[1]); k.l(t.outputs[0], m.inputs[2]); k.l(m.outputs[0], k.out.inputs[0]); return k.m
    return frei(('laub', a, b), f)
def wolke(liste, m, teil='fest', gr='laub'):
    """liste = [(Ort, Normale, Laenge, Breite, Zufall)] gefaltete Blaetter; m = Farbpaar wie G1"""
    co, fa, rn = [], [], []
    for p, n, l, b, r in liste:
        n = n.normalized(); s = n.cross(Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-1, 1)))); s = s.normalized() if s.length > .01 else Vector((1, 0, 0)); u = s.cross(n); i = len(co); co += [p, p+u*l*.45+s*b*.5+n*b*.22, p+u*l+n*(-l*.15), p+u*l*.45-s*b*.5+n*b*.22]; fa += [(i, i+1, i+2), (i, i+2, i+3)]; rn += [r]*4
    me = bpy.data.meshes.new('l'); me.from_pydata([tuple(c) for c in co], [], fa); me.update(); o = setze(me, laubm(*m), gr=gr, teil=teil); o.data.attributes['rnd'].data.foreach_set('value', np.array(rn, 'f')); return o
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
G1, G2, G3 = ('#3d6420', '#86a83c'), ('#2c5a2a', '#5f9440'), ('#1e4429', '#3f7040'); FA = [('#e4507a', '#f58ba8'), ('#f0a02c', '#ffcc5a'), ('#8a62c8', '#b493e4'), ('#f4efe2', '#ffffff'), ('#ea6a34', '#ff9a62')]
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
def blume(x, y, h, r, col):
    z = gel(x, y); k = R.uniform(-.06, .06); e = Vector((x+k, y-.03, z+h)); schlauch([(x, y, z-.02), (x+k*.3, y, z+h*.5), e], .008+.002*h, laubm(*G2), 5, gr='laub', glatt=3); bluete(e, (k*3, -.75, .75), r, col, R.choice((6, 7, 8))); wolke([(Vector((x, y, z+h*.25)), Vector((q, -.4, .9)), h*.4, h*.14, .6) for q in (-.7, .7)], G2)
def backe_laub(laub, name):
    s = bpy.context.scene; s.render.bake.target = 'IMAGE_TEXTURES'
    for o in laub: a = o.data.color_attributes.new('farbe', 'FLOAT_COLOR', 'CORNER'); o.data.color_attributes.active_color = a
    s.render.bake.target = 'VERTEX_COLORS'; b = s.render.bake; b.use_pass_glossy = False; b.use_pass_transmission = True; s.cycles.samples = max(4, 48//QT); auswahl(laub); bpy.ops.object.bake(type='COMBINED', use_clear=True); log('Laub gebacken')
    def vf(me, li, vi, F):
        n = len(me.loops); c = np.empty(n*4, 'f'); me.color_attributes['farbe'].data.foreach_get('color', c); c = np.clip(c.reshape(-1, 4), 0, REICH); w = np.zeros((len(me.vertices), 3)); z = np.zeros(len(me.vertices)); np.add.at(w, vi, c[:, :3]); np.add.at(z, vi, 1); c = (w/z[:, None])[vi]; C_ = np.empty((n, 4), 'u1'); C_[:, :3] = np.clip((c/REICH)**(1/2.6)*255, 0, 255); C_[:, 3] = F[li][:, 3]; return C_
    ausgabe({'laub': laub}, name, {}, vf); s.render.bake.target = 'IMAGE_TEXTURES'
