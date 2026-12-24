"""Baukasten: Formen + Materialien bauen, Licht mit Cycles einbacken, kompakt fuer das Web ausgeben.
Koordinaten wie in Blender (z oben); im Web wird daraus (x, z, -y)."""
import bpy, bmesh, math, random, os, sys, json, gzip, struct, time
import numpy as np
from mathutils import Vector, Matrix, Euler, noise
OUT = os.environ.get('OUT', '/tmp/out'); PI = math.pi
R = random.Random(7)
teile = {}      # (gruppe, teil) -> [objekte]
mats = {}
T0 = time.time()
def log(*a): print(f'[{time.time()-T0:6.1f}s]', *a, flush=True)

def neu(spp=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = False
    c.max_bounces = 6; c.diffuse_bounces = 4; c.glossy_bounces = 2; c.transmission_bounces = 4; c.transparent_max_bounces = 6
    c.sample_clamp_indirect = 2.5; c.sample_clamp_direct = 0; c.caustics_reflective = False; c.caustics_refractive = False; c.blur_glossy = 1
    s.world = bpy.data.worlds.new('w'); s.view_settings.view_transform = 'Standard'
    teile.clear(); mats.clear()

def rgb(h, a=1):
    h = h.lstrip('#'); f = lambda v: v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2], 16)/255) for i in (0, 2, 4)) + (a,)

# ---------- Materialien ----------
class N:
    """kleiner Helfer fuer Shader-Knoten"""
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear()
        s.out = s.n('OutputMaterial'); s.b = s.n('BsdfPrincipled'); s.l(s.b.outputs[0], s.out.inputs[0])
    def n(s, typ, **kw):
        x = s.t.nodes.new('ShaderNode'+typ)
        for k, v in kw.items(): setattr(x, k, v)
        return x
    def l(s, a, b): s.t.links.new(a, b)
    def attr(s, name): x = s.n('Attribute'); x.attribute_name = name; return x
    def loc(s, sc=(1, 1, 1)):
        x = s.n('VectorMath', operation='MULTIPLY'); s.l(s.attr('loc').outputs['Vector'], x.inputs[0]); x.inputs[1].default_value = sc; return x.outputs[0]
    def noise(s, vec, scale, detail=4, rough=.55, dist=0):
        x = s.n('TexNoise'); s.l(vec, x.inputs['Vector']); x.inputs['Scale'].default_value = scale; x.inputs['Detail'].default_value = detail
        x.inputs['Roughness'].default_value = rough; x.inputs['Distortion'].default_value = dist; return x.outputs[0]
    def ramp(s, fac, stops):
        x = s.n('ValToRGB'); s.l(fac, x.inputs[0]); e = x.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for q, (p, c) in zip(e, stops): q.position = p; q.color = rgb(c) if isinstance(c, str) else (c, c, c, 1)
        return x.outputs[0]
    def mix(s, fac, a, b, mode='MIX'):
        x = s.n('Mix', data_type='RGBA', blend_type=mode)
        for v, i in ((fac, x.inputs[0]), (a, x.inputs[6]), (b, x.inputs[7])):
            if hasattr(v, 'links'): s.l(v, i)
            else: i.default_value = rgb(v) if isinstance(v, str) else v
        return x.outputs[2]
    def math(s, op, a, b=0):
        x = s.n('Math', operation=op)
        for v, i in ((a, x.inputs[0]), (b, x.inputs[1])):
            if hasattr(v, 'links'): s.l(v, i)
            else: i.default_value = v
        return x.outputs[0]
    def var(s, col, hell=.35, ton=.02):
        """jedes Einzelteil ein wenig anders (Holzbohle, Ziegel ...)"""
        r = s.attr('rnd').outputs['Fac']; x = s.n('HueSaturation'); s.l(col, x.inputs['Color'])
        s.l(s.math('ADD', s.math('MULTIPLY', r, hell), 1-hell/2), x.inputs['Value'])
        s.l(s.math('ADD', s.math('MULTIPLY', s.math('FRACT', s.math('MULTIPLY', r, 7.3)), ton*2), .5-ton), x.inputs['Hue']); return x.outputs[0]
    def fertig(s, col, rough=.6, bump=None, staerke=.3, tiefe=.01, f0=(.04, .04, .04), metall=0, **kw):
        if hasattr(col, 'links'): s.l(col, s.b.inputs['Base Color'])
        else: s.b.inputs['Base Color'].default_value = rgb(col) if isinstance(col, str) else col
        s.b.inputs['Roughness'].default_value = rough; s.b.inputs['Metallic'].default_value = metall
        if bump is not None:
            x = s.n('Bump'); x.inputs['Strength'].default_value = staerke; x.inputs['Distance'].default_value = tiefe; s.l(bump, x.inputs['Height']); s.l(x.outputs[0], s.b.inputs['Normal'])
        for k, v in kw.items(): s.b.inputs[k].default_value = v
        s.m['f0'] = f0; s.m['r'] = rough; return s.m

def mat(key, fn):
    if key not in mats: mats[key] = fn()
    return mats[key]
def holz(hell='#c98d55', dunkel='#6e4220', rough=.55, var=.45, fein=1, f0=.04):
    """Maserung laeuft entlang der lokalen x-Achse"""
    def f():
        k = N('holz'); v = k.loc((.9*fein, 9*fein, 9*fein))
        a = k.noise(v, 1.6, 5, .6, 1.6); b = k.noise(k.loc((3, 90, 90)), 2.0, 3, .7); g = k.noise(k.loc((.6, 1.6, 1.6)), 1.3, 2)
        c = k.ramp(a, [(.28, dunkel), (.48, hell), (.62, hell), (.80, dunkel)])
        c = k.mix(k.ramp(b, [(.42, .0), (.62, .55)]), c, k.mix(1, c, '#8a6a50', 'MULTIPLY'))
        c = k.mix(k.ramp(g, [(.35, .45), (.65, 0.)]), c, k.mix(1, c, '#b08a6a', 'MULTIPLY'))
        h = k.math('ADD', k.math('MULTIPLY', a, .6), k.math('MULTIPLY', b, .5))
        return k.fertig(k.var(c, var, .015), rough, h, .5, .006, (f0,)*3)
    return mat(('holz', hell, dunkel, rough, var, fein, f0), f)
def lack(col, rough=.35, f0=.045, unruhe=.12):
    def f():
        k = N('lack'); a = k.noise(k.loc(), 6, 4); d = k.mix(k.ramp(a, [(.3, unruhe), (.7, 0.)]), col, '#20140c')
        return k.fertig(k.var(d, .06, .004), rough, k.noise(k.loc(), 60, 2), .08, .002, (f0,)*3)
    return mat(('lack', col, rough, f0, unruhe), f)
def stoff(col, col2=None, rough=.95, web=260, falten=.25):
    def f():
        k = N('stoff'); a = k.noise(k.loc(), 9, 4); w = k.noise(k.loc((1, 1, 1)), web, 2, .8)
        c = k.mix(k.ramp(a, [(.3, 0.), (.7, 1.)]), col, col2 or col); c = k.mix(k.ramp(w, [(.35, .45), (.6, 0.)]), c, k.mix(1, c, '#6a6a6a', 'MULTIPLY'))
        h = k.math('ADD', w, k.math('MULTIPLY', a, 6*falten))
        return k.fertig(k.var(c, .08, .004), rough, h, .55, .004, (.02,)*3, **{'Sheen Weight': .35, 'Sheen Roughness': .5})
    return mat(('stoff', col, col2, rough, web), f)
def leder(col, col2):
    def f():
        k = N('leder'); a = k.noise(k.loc(), 5, 5); x = k.n('TexVoronoi'); k.l(k.loc(), x.inputs['Vector']); x.inputs['Scale'].default_value = 170
        c = k.mix(k.ramp(a, [(.35, 0.), (.7, 1.)]), col, col2)
        return k.fertig(c, .42, k.math('ADD', x.outputs[0], k.math('MULTIPLY', a, 1.2)), .3, .003, (.045,)*3)
    return mat(('leder', col, col2), f)
def putz(col, stark=.5):
    def f():
        k = N('putz'); a = k.noise(k.loc(), 3, 6, .65); b = k.noise(k.loc(), 45, 4)
        c = k.mix(k.ramp(a, [(.35, .28), (.7, 0.)]), col, k.mix(1, col, '#b59a80', 'MULTIPLY'))
        return k.fertig(c, .9, k.math('ADD', b, a), stark, .012, (.02,)*3)
    return mat(('putz', col, stark), f)
def metall(col='#c9ccd2', rough=.18, f0=None):
    c = rgb(f0 or col)[:3]
    return mat(('metall', col, rough), lambda: N('metall').fertig(col, rough, f0=c, metall=1))
def gluehen(col, staerke=1):
    def f():
        k = N('glut'); m = k.fertig('#000000', 1, f0=(0, 0, 0)); k.b.inputs['Emission Color'].default_value = rgb(col); k.b.inputs['Emission Strength'].default_value = staerke; m.cycles.emission_sampling = 'NONE'; return m
    return mat(('glut', col, staerke), f)
def frei(key, fn): return mat(('frei', key), fn)
def bild(pfad, rough=.7):
    def f():
        k = N('bild'); x = k.n('TexImage'); x.image = bpy.data.images.load(pfad); u = k.n('UVMap'); u.uv_map = 'bild'; k.l(u.outputs[0], x.inputs[0]); return k.fertig(x.outputs[0], rough)
    return mat(('bild', pfad), f)

# ---------- Formen ----------
def setze(me, m, pos=(0, 0, 0), rot=(0, 0, 0), gr='a', teil='fest', sc=1, glatt=True, fix=False, weit=None):
    """Mesh in die Szene; lok = eigene Texturkoordinaten, weit = Matrix davor"""
    if isinstance(me, bmesh.types.BMesh):
        b = me; me = bpy.data.meshes.new('m'); b.to_mesh(me); b.free()
    n = len(me.vertices); co = np.empty(n*3, 'f'); me.vertices.foreach_get('co', co)
    r = R.random(); a = me.attributes.new('loc', 'FLOAT_VECTOR', 'POINT'); l = co.reshape(-1, 3) + (0 if fix else np.array([r*37, r*91 % 13, r*53 % 17], 'f')); a.data.foreach_set('vector', l.ravel())
    a = me.attributes.new('rnd', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.full(n, r, 'f'))
    me.materials.clear(); me.materials.append(m)
    sc = (sc,)*3 if not hasattr(sc, '__len__') else sc
    M = Matrix.LocRotScale(Vector(pos), Euler(rot), Vector(sc)); M = weit @ M if weit else M
    me.transform(M)
    if M.determinant() < 0: me.flip_normals()
    me.polygons.foreach_set('use_smooth', [glatt]*len(me.polygons))
    if not me.uv_layers.get('bild'): me.uv_layers.new(name='bild')
    o = bpy.data.objects.new(teil, me); bpy.context.scene.collection.objects.link(o)
    o['gr'] = gr; teile.setdefault((gr, teil), []).append(o); return o
def kante(o, grad=40):
    o.data.set_sharp_from_angle(angle=math.radians(grad)); return o
def kiste(x, y, z, m, pos, rot=(0, 0, 0), b=.01, seg=2, **k):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(x, y, z), verts=bm.verts)
    b = min(b, x*.45, y*.45, z*.45)
    if b > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
    return kante(setze(bm, m, pos, rot, **k), 35)
def dreh(profil, m, pos=(0, 0, 0), rot=(0, 0, 0), seg=32, winkel=40, **k):
    """Drehkoerper aus [(r, z), ...]"""
    bm = bmesh.new(); ringe = []
    for r, z in profil:
        ringe.append([bm.verts.new((0, 0, z))] if r < 1e-5 else [bm.verts.new((r*math.cos(2*PI*i/seg), r*math.sin(2*PI*i/seg), z)) for i in range(seg)])
    for A, B in zip(ringe, ringe[1:]):
        for i in range(seg):
            j = (i+1) % seg; q = [A[i % len(A)], A[j % len(A)], B[j % len(B)], B[i % len(B)]]; q = list(dict.fromkeys(q))
            if len(q) > 2: bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces) if profil[0][0] < 1e-5 and profil[-1][0] < 1e-5 else None
    return kante(setze(bm, m, pos, rot, **k), winkel)
def rohr(r, h, m, pos=(0, 0, 0), rot=(0, 0, 0), r2=None, seg=24, f=.006, **k):
    """stehender Zylinder, pos = Mitte"""
    r2 = r if r2 is None else r2; f = min(f, h*.4, r*.6, r2*.6)
    return dreh([(0, -h/2), (r-f, -h/2), (r, -h/2+f), (r2, h/2-f), (r2-f, h/2), (0, h/2)], m, pos, rot, seg, **k)
def stab(a, b, r, m, seg=10, r2=None, **k):
    a, b = Vector(a), Vector(b); d = b-a; q = d.to_track_quat('Z', 'Y').to_euler()
    return rohr(r, d.length, m, (a+b)/2, q, r2, seg, r*.3, **k)
def schlauch(pts, r, m, seg=8, zu=False, glatt=4, radien=None, **k):
    """runde Schnur entlang von Punkten (Catmull-Rom)"""
    P = [Vector(p) for p in pts]; n = len(P); Q = []; RR = []
    for i in range(n if zu else n-1):
        g = lambda j: P[j % n] if zu else P[max(0, min(n-1, j))]
        a, b, c, d = g(i-1), g(i), g(i+1), g(i+2)
        for s in range(glatt):
            t = s/glatt; Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
            if radien: RR.append(radien[i]*(1-t)+radien[(i+1) % n]*t)
    if not zu: Q.append(P[-1]); RR.append(radien[-1] if radien else r)
    bm = bmesh.new(); L = len(Q); up = Vector((0, 0, 1)); ringe = []
    for i, p in enumerate(Q):
        t = ((Q[(i+1) % L]-Q[i-1]) if zu else (Q[min(L-1, i+1)]-Q[max(0, i-1)])).normalized()
        s = t.cross(up); s = s if s.length > .05 else t.cross(Vector((1, 0, 0))); s.normalize(); u = s.cross(t); up = u
        rr = RR[i] if radien else r
        ringe.append([bm.verts.new(p+(s*math.cos(2*PI*j/seg)+u*math.sin(2*PI*j/seg))*rr) for j in range(seg)])
    for i in range(L if zu else L-1):
        A, B = ringe[i], ringe[(i+1) % L]
        for j in range(seg): bm.faces.new((A[j], A[(j+1) % seg], B[(j+1) % seg], B[j]))
    if not zu: bm.faces.new(ringe[0][::-1]); bm.faces.new(ringe[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return setze(bm, m, **k)
def kugel(r, m, pos, sc=1, sub=3, rot=(0, 0, 0), **k):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); return setze(bm, m, pos, rot, sc=sc, **k)
def beule(bm_or_me, amp, freq, seed=0):
    for v in bm_or_me.verts: v.co += v.normal*noise.noise(v.co*freq+Vector((seed, 0, 0)))*amp
def kissen(x, y, z, m, pos, rot=(0, 0, 0), prall=.5, amp=.006, sub=3, **k):
    """weiches Polster"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2**sub-1, use_grid_fill=True)
    for v in bm.verts:
        c = v.co*2; s = Vector(c).normalized()*1.0; e = max(abs(c.x), abs(c.y), abs(c.z))
        rund = Vector([math.copysign(abs(q)**1.0, q) for q in c]); p = (abs(c.x)**5+abs(c.y)**5+abs(c.z)**5)**(1/5)
        co = c/p; w = (1-c.x*c.x*.6)*(1-c.y*c.y*.6); v.co = Vector((co.x*x/2, co.y*y/2, co.z*z/2*(1-prall+prall*w)))
    bm.normal_update(); beule(bm, amp, 7, R.random()*50); return setze(bm, m, pos, rot, **k)
def flaeche(x, y, m, pos, rot=(0, 0, 0), nx=1, ny=1, hoehe=None, **k):
    bm = bmesh.new(); u = bm.loops.layers.uv.new('bild'); V = [[bm.verts.new((x*(i/nx-.5), y*(j/ny-.5), 0)) for i in range(nx+1)] for j in range(ny+1)]
    if hoehe:
        for r in V:
            for v in r: v.co.z = hoehe(v.co.x, v.co.y)
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((V[j][i], V[j][i+1], V[j+1][i+1], V[j+1][i]))
            for l, (a, b) in zip(f.loops, ((i, j), (i+1, j), (i+1, j+1), (i, j+1))): l[u].uv = (a/nx, b/ny)
    return setze(bm, m, pos, rot, **k)
def form(pts, tief, m, pos=(0, 0, 0), rot=(0, 0, 0), b=.004, **k):
    """Umriss (x, y) ausgeschnitten, Dicke in z"""
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts]); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, tief), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if b: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if e.calc_face_angle(0) > .9], offset=b, segments=2, affect='EDGES', clamp_overlap=True)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); return kante(setze(bm, m, pos, rot, **k), 35)
_font = {}
def text(s, gr_, m, pos, rot=(PI/2, 0, 0), tief=.004, font=None, **k):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = gr_; c.extrude = tief; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.resolution_u = 3
    if font:
        if font not in _font: _font[font] = bpy.data.fonts.load(font)
        c.font = _font[font]
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    return setze(me, m, pos, rot, glatt=False, **k)

# ---------- Licht ----------
def lampe(typ, pos, col, W, groesse=.1, ziel=None, **kw):
    d = bpy.data.lights.new('l', typ); d.color = rgb(col)[:3]; d.energy = W
    if typ in ('POINT', 'SPOT'): d.shadow_soft_size = groesse
    elif typ == 'AREA': d.size = groesse
    elif typ == 'SUN': d.angle = groesse
    for k, v in kw.items(): setattr(d, k, v)
    o = bpy.data.objects.new('l', d); o.location = pos; bpy.context.scene.collection.objects.link(o)
    if ziel is not None: o.rotation_euler = (Vector(ziel)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    return o
def himmel(col, staerke):
    w = bpy.context.scene.world; w.use_nodes = True; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = rgb(col); b.inputs[1].default_value = staerke
    if not b.outputs[0].links:
        o = w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(b.outputs[0], o.inputs[0])

# ---------- Backen ----------
def aktiv(o): bpy.context.view_layer.objects.active = o
def auswahl(os_):
    bpy.ops.object.select_all(action='DESELECT')
    for o in os_: o.select_set(True)
    aktiv(os_[0])
def fuege():
    """alle Einzelteile je (Gruppe, Teil) zu einem Mesh"""
    r = {}
    for (g, t), L in teile.items():
        auswahl(L)
        if len(L) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; o.name = f'{g}.{t}'; r.setdefault(g, []).append(o)
    return r
def abwickeln(L, rand=.0015, winkel=66):
    for o in L:
        u = o.data.uv_layers.new(name='lm'); o.data.uv_layers.active = u
    auswahl(L); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(winkel), island_margin=0, area_weight=0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=rand, rotate=True, shape_method='AABB' if sum(len(o.data.polygons) for o in L) > 60000 else 'CONVEX'); bpy.ops.object.mode_set(mode='OBJECT')
QT = int(os.environ.get('GROB', 1))
def backe(L, name, px, spp, rand=6, typ='COMBINED'):
    px //= QT; spp = max(4, spp//QT)
    im = bpy.data.images.new(name, px, px, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
    for o in L:
        for m in o.data.materials:
            t = m.node_tree; x = t.nodes.get('ziel') or t.nodes.new('ShaderNodeTexImage'); x.name = 'ziel'; x.image = im; t.nodes.active = x
            for q in t.nodes: q.select = q == x
    s = bpy.context.scene; s.cycles.samples = spp; b = s.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_glossy = False; b.use_pass_diffuse = True; b.use_pass_emit = True; b.use_pass_transmission = False; b.margin = rand
    auswahl(L); t = time.time(); bpy.ops.object.bake(type=typ, use_clear=True, margin=rand); log('gebacken', name, px, spp, f'{time.time()-t:.0f}s')
    a = np.empty(px*px*4, 'f'); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(px, px, 4)[::-1, :, :3].copy()
def entrausche(a):
    try:
        import oidn; d = oidn.NewDevice(); oidn.CommitDevice(d); f = oidn.NewFilter(d, 'RT'); a = np.ascontiguousarray(a, 'f'); r = np.zeros_like(a)
        oidn.SetSharedFilterImage(f, 'color', a, oidn.FORMAT_FLOAT3, a.shape[1], a.shape[0]); oidn.SetSharedFilterImage(f, 'output', r, oidn.FORMAT_FLOAT3, a.shape[1], a.shape[0]); oidn.SetFilter1b(f, 'hdr', True) if hasattr(oidn, 'SetFilter1b') else None
        oidn.CommitFilter(f); oidn.ExecuteFilter(f); oidn.ReleaseFilter(f); oidn.ReleaseDevice(d); return r   # ohne Freigabe laeuft der Speicher voll
    except Exception as e: log('kein Entrauschen:', e); return a
REICH = 6.0     # hellster speicherbarer Wert
def speicher(a, name, q=82, px=None):
    from PIL import Image
    np.savez_compressed(f'{OUT}/{name}.npz', a=a.astype('f2'))
    e = np.clip(np.clip(a, 0, REICH)/REICH, 0, 1)**(1/2.6); im = Image.fromarray((e*255+.5).astype('u1'))
    if px: im = im.resize((px, px), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=q, method=6); log(name, os.path.getsize(f'{OUT}/{name}.webp')//1024, 'KB')

# ---------- Ausgabe ----------
def ausgabe(gruppen, name, extra=None, vf=None):
    """Position int16, Normale int8, Lichtkarten-UV uint16, Spiegelfarbe+Rauheit uint8; gzip"""
    kopf = {'teile': [], **(extra or {})}; blob = b''
    def rein(a):
        nonlocal blob
        while len(blob) % 4: blob += b'\0'
        p = len(blob); blob += a.tobytes(); return [p, int(a.size)]
    for g, L in gruppen.items():
        for o in L:
            me = o.data; me.calc_loop_triangles(); nt = len(me.loop_triangles); nl = len(me.loops)
            if not nt: continue
            tri = np.empty(nt*3, 'i4'); me.loop_triangles.foreach_get('loops', tri); tm = np.empty(nt, 'i4'); me.loop_triangles.foreach_get('material_index', tm)
            vi = np.empty(nl, 'i4'); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)[vi]
            no = np.empty(nl*3, 'f'); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3)
            uv = np.zeros(nl*2, 'f'); l = me.uv_layers.get('lm'); l and l.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
            li = np.zeros(nl, 'i4'); li[tri] = np.repeat(tm, 3)
            F = np.array([[min(255, round(math.sqrt(c)*255)) for c in m.get('f0', (.04,)*3)]+[round(m.get('r', .6)*255)] for m in me.materials], 'u1')
            C = F[li] if vf is None else vf(me, li, vi, F)
            mi, ma = co.min(0), co.max(0); mitte = (mi+ma)/2; halb = float(max((ma-mi).max()/2, 1e-4))
            P = np.round((co-mitte)/halb*32767).astype('i2'); P = np.stack([P[:, 0], P[:, 2], -P[:, 1], P[:, 0]*0], 1)
            Q = np.round(np.stack([no[:, 0], no[:, 2], -no[:, 1], no[:, 0]*0], 1)*127).astype('i1'); U = np.round(np.clip(np.stack([uv[:, 0], 1-uv[:, 1]], 1), 0, 1)*65535).astype('u2')
            alle = np.concatenate([P.view('u1').reshape(nl, 8), Q.view('u1').reshape(nl, 4), U.view('u1').reshape(nl, 4), C], 1); d = np.unique(alle[tri].copy().view('V20').ravel(), return_index=True, return_inverse=True)
            # Reihenfolge des ersten Auftretens (packt besser, zeichnet schneller)
            _, ix, inv = d; inv = inv.ravel(); ordn = np.argsort(ix); rang = np.empty_like(ordn); rang[ordn] = np.arange(len(ordn)); sel = tri[ix[ordn]]; I = rang[inv]
            kopf['teile'].append({'g': g, 'n': o.name.split('.', 1)[1], 'm': [float(mitte[0]), float(mitte[2]), float(-mitte[1])], 's': halb, 'v': len(sel), 'p': rein(P[sel]), 'q': rein(Q[sel]), 'u': rein(U[sel]), 'c': rein(C[sel]), 'i': rein(I.astype('u2' if len(sel) < 65536 else 'u4')), 'k': 2 if len(sel) < 65536 else 4})
    j = json.dumps(kopf, separators=(',', ':')).encode(); j += b' '*(-len(j) % 4)
    d = gzip.compress(struct.pack('<I', len(j))+j+blob, 9, mtime=0); open(f'{OUT}/{name}.bin', 'wb').write(d)
    log(name, len(d)//1024, 'KB', 'Dreiecke', sum(t['i'][1] for t in kopf['teile'])//3, 'Teile', len(kopf['teile']))

def panorama(name, pos, px=512, spp=48, q=88, weg=()):
    spp = max(6, spp//int(os.environ.get('GROB', 1))); px = px//2 if spp < 7 and px > 1000 else px
    s = bpy.context.scene; c = bpy.data.cameras.new('p'); c.type = 'PANO'
    c.panorama_type = 'EQUIRECTANGULAR'
    o = bpy.data.objects.new('p', c); o.location = pos; o.rotation_euler = (PI/2, 0, 0); s.collection.objects.link(o); s.camera = o
    a = rendere(px*2, px, spp); speicher_pano(a, name, q); bpy.data.objects.remove(o)
def speicher_pano(a, name, q):
    from PIL import Image
    np.savez_compressed(f'{OUT}/{name}.npz', a=a.astype('f2')); e = np.clip(np.clip(a, 0, REICH)/REICH, 0, 1)**(1/2.6); Image.fromarray((e*255+.5).astype('u1')).save(f'{OUT}/{name}.webp', quality=q, method=6)
def rendere(w, h, spp):
    s = bpy.context.scene; r = s.render; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; s.cycles.samples = spp; s.cycles.use_denoising = True
    r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '16'; r.filepath = f'{OUT}/_r{os.getpid()}.exr'; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(r.filepath); a = np.empty(w*h*4, 'f'); im.pixels.foreach_get(a); bpy.data.images.remove(im); os.remove(r.filepath); return a.reshape(h, w, 4)[::-1, :, :3].copy()
def film(a, b=1.0):
    a = a*b; return np.clip((a*(2.51*a+.03))/(a*(2.43*a+.59)+.14), 0, 1)**(1/2.2)
def probe(name, pos, ziel, w=600, h=800, spp=24, winkel=60, b=1.0):
    """schnelles Kontrollbild"""
    from PIL import Image
    s = bpy.context.scene; c = bpy.data.cameras.new('k'); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(winkel); o = bpy.data.objects.new('k', c); o.location = pos; o.rotation_euler = (Vector(ziel)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); s.camera = o
    t = time.time(); a = rendere(w, h, spp); Image.fromarray((film(a, b)*255).astype('u1')).save(f'{OUT}/{name}.jpg', quality=88); log('Probe', name, f'{time.time()-t:.0f}s'); bpy.data.objects.remove(o)
