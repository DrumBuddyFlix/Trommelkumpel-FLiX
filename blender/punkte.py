"""Figuren, deren Farbe in den Eckpunkten steckt: weiche Formen kneten, Licht in die Punkte backen, fuers Web ausgeben"""
from moebel import *
import numpy as np
K = dict(gr='f')
def art(name, col, col2, rough=.95):
    def f():
        k = N(name); a = k.noise(k.loc(), 5, 3); return k.fertig(k.var(k.mix(k.ramp(a, [(.3, 0.), (.7, 1.)]), col, col2), .06, .004), rough, f0=(.02,)*3)
    return frei((name, col), f)
# Kneten: mehrere Koerper zu EINER weichen Form verschmelzen, keine Ritzen, keine schwarzen Punkte beim Backen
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
teil_von = lambda o: o.name.split('.')[1]
mimik = lambda o: teil_von(o)[:4] in ('gesi', 'auge', 'mund', 'zung', 'brau')     # liegt das Gesicht beim Backen auf dem Kopf, bleiben rundherum dunkle Flecken
ART = {'haut': (1, 0), 'stoff': (0, 1), 'haar': (1, 1)}                           # Kennung je Material: x = Haut, y = Stoff, x+y = Wolle, sonst glatt
def backe_punkte(name, gelenke, verdeckt):
    """verdeckt(o, q): Teil q ist unsichtbar, waehrend o gebacken wird, sonst wandern gebackene Schatten mit"""
    himmel('#ffffff', 1.0); G = fuege(); s = bpy.context.scene
    for o in G['f']: o.data.color_attributes.active_color = o.data.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT')
    s.render.bake.target = 'VERTEX_COLORS'; b = s.render.bake; b.use_pass_direct = b.use_pass_indirect = b.use_pass_diffuse = b.use_pass_emit = True; b.use_pass_glossy = b.use_pass_transmission = False; s.cycles.samples = max(8, 96//QT)
    for o in G['f']:
        for q in G['f']: q.hide_render = q is not o and verdeckt(o, q)
        auswahl([o]); bpy.ops.object.bake(type='COMBINED', use_clear=True)
    log('Punkte gebacken')
    def farben(me, li, vi, F):
        n = len(me.vertices); c = np.empty(n*4, 'f'); me.color_attributes['farbe'].data.foreach_get('color', c); c = c.reshape(-1, 4)[vi]
        ha = np.array([m.name.startswith('haar') for m in me.materials])[li]            # Wollfurchen aufhellen, sonst wirkt das Haar wurmig
        if ha.any(): c[ha, :3] = c[ha, :3]*.58+np.array(rgb('#8c5231')[:3], 'f')*.36
        C_ = np.empty((len(vi), 4), 'u1'); C_[:, :3] = np.clip(np.sqrt(np.clip(c[:, :3], 0, 1))*255, 0, 255); C_[:, 3] = F[li][:, 3]; return C_
    for o in G['f']:
        me = o.data; u = me.uv_layers.new(name='lm'); mi = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('material_index', mi); lt = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('loop_total', lt)
        w = np.repeat(np.array([ART.get(m.name.split('.')[0], (0, 0)) for m in me.materials], 'f')[mi], lt, 0); w[:, 1] = 1-w[:, 1]; u.data.foreach_set('uv', w.ravel())
    ausgabe(G, name, {'gelenke': {k: z3(v) for k, v in gelenke.items()}}, farben)
