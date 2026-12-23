"""Kleine 3D-Bilder fuer die Holztafeln: ein Gegenstand je Uebung, alle zusammen in einem Bild.  Aufruf: OUT=... python zeichen.py [spp]  → zeichen.webp (4 x 3 Felder)"""
from moebel import *
from PIL import Image
neu(); SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 40; PX = 240
OR, TK, LI, GE, RO, WS, DK = [lack(c, .28, .05, .06) for c in ('#f0712a', '#22a797', '#8a5fd0', '#f6bd35', '#d8362c', '#f7eeda', '#2d2a33')]; HZ = holz('#d9a466', '#a56f3a', .45, .25); NU = holz('#8f5c35', '#53301b', .45, .25); SI = metall('#d3d6da', .22); GO = MESSING()
G = lambda i: dict(gr='z', weit=Matrix.Translation((i*6, 0, 0)))
def stoeckel(a, b, r, **k):
    a, b = Vector(a), Vector(b); d = b-a; stab(a, a+d*.86, r, HZ, 14, **k); stab(a+d*.86, a+d*.95, r, HZ, 14, r2=r*.5, **k); kugel(r*1.25, WS, a+d*.97, **k)
def pad(q): rohr(.52, .16, OR, (0, 0, -.18), seg=56, f=.03, **q); rohr(.45, .05, lack('#3a3d45', .8), (0, 0, -.08), seg=56, f=.02, **q); [schlauch([(r*math.cos(a), r*math.sin(a), -.052) for a in [j*2*PI/40 for j in range(40)]], .009, lack('#6c7079', .7), 6, True, 1, **q) for r in (.18, .32)]
def sticking(q): pad(q); stoeckel((-.56, -.30, .62), (.26, .02, -.02), .044, **q); stoeckel((.62, -.18, .60), (-.20, .10, -.02), .044, **q)
def wanderakzent(q):
    kiste(1.24, .40, .10, NU, (0, 0, -.38), b=.03, **q)
    for i in range(4): g = i == 2; x = -.45+i*.30; rohr(.115 if not g else .14, .20 if not g else .46, OR if g else TK, (x, 0, -.23 if not g else -.10), seg=36, f=.02, **q); rohr(.10 if not g else .125, .02, WS, (x, 0, -.12 if not g else .14), seg=36, f=.008, **q)
    form([(-.17, .15), (.17, .01), (.17, -.03), (-.17, -.17), (-.17, -.08), (.03, -.01), (-.17, .06)], .08, RO, (.15, .04, .42), (PI/2, 0, 0), b=.015, **q)
def groovecube(q):
    F = [OR, TK, GE, LI, RO, WS]; q = {**q, 'weit': q['weit'] @ Euler((0, 0, .7)).to_matrix().to_4x4()}; kugel(.42, DK, (0, 0, 0), **q); kiste(.80, .80, .80, DK, (0, 0, 0), b=.06, **q); rr = random.Random(3)
    for ax in range(3):
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                p = [0, 0, 0]; p[ax] = .405*(-1 if ax == 1 else 1 if ax == 2 else -1); p[(ax+1) % 3] = a*.262; p[(ax+2) % 3] = b*.262; d = [.235]*3; d[ax] = .04; kiste(*d, rr.choice(F), p, b=.018, seg=3, **q)
def rhythmuspyramide(q):
    for z, n, c in ((.33, 1, RO), (.02, 2, GE), (-.29, 4, TK)):
        w = [.42, .82, 1.22][int((.34-z)/.30)]/n
        for i in range(n): kiste(w-.025, .40, .285, c, ((i-(n-1)/2)*w, 0, z), b=.045, seg=4, **q)
def schlaeger(q, x=0, z=0, r=1):
    q = {**q, 'weit': q['weit'] @ Matrix.Translation((x, 0, z)) @ Matrix.Rotation(-.55, 4, 'Y') @ Matrix.Rotation(PI/2, 4, 'X')}; rohr(.36, .05, NU, (0, .12, 0), seg=56, f=.015, **q); rohr(.355, .03, RO, (0, .12, .035), seg=56, f=.012, **q); kiste(.15, .40, .075, HZ, (0, -.40, .01), b=.03, seg=4, **q); kiste(.30, .06, .085, HZ, (0, -.21, .012), b=.02, **q)
def pingpong(q): schlaeger(q, -.12, .02); kugel(.13, WS, (.42, -.12, .30), sub=5, **q)
def pingpongrudiments(q): schlaeger(q, -.14, .06); kugel(.12, GE, (.42, -.12, .36), sub=5, **q); stoeckel((-.55, -.22, -.42), (.52, -.24, -.08), .040, **q)
def koordination(q):
    kiste(.98, .52, .86, TK, (-.05, 0, -.02), b=.09, seg=4, **q); kiste(.80, .04, .36, DK, (-.05, -.255, .06), b=.03, **q); [(kiste(.215, .05, .30, WS, (-.05+(i-1)*.25, -.27, .06), b=.03, **q), kugel(.075, c, (-.05+(i-1)*.25, -.30, .06), **q)) for i, c in enumerate((OR, GE, RO))]
    kiste(.56, .16, .07, GE, (-.05, -.28, -.30), b=.025, **q); stab((.46, 0, -.05), (.60, -.02, .30), .032, SI, 14, **q); kugel(.095, RO, (.61, -.02, .37), **q); [kugel(.05, GE, (-.05+(i-1)*.28, -.10, .44), **q) for i in range(3)]
def wackelbruecke(q):
    q = {**q, 'weit': q['weit'] @ Matrix.Scale(.74, 4)}
    f = lambda t: -.10+.42*(t*t)-.22
    for y in (-.24, .24): schlauch([(t*.68, y, f(t)+.34) for t in [i/8-1 for i in range(17)]], .024, lack('#caa06a', .8), 8, **q)
    for i in range(9): t = (i-4)/4.3; kiste(.125, .56, .055, HZ if i % 2 else NU, (t*.66, 0, f(t)), (0, -math.atan(.84*t/.68)*.9, 0), b=.015, **q); [stab((t*.66, y, f(t)), (t*.66, y, f(t)+.34), .012, lack('#caa06a', .8), 6, **q) for y in (-.24, .24)]
    [(rohr(.055, .84, NU, (s*.70, y, .02), seg=18, **q), kugel(.075, OR, (s*.70, y, .46), **q)) for s in (-1, 1) for y in (-.24, .24)]
def groovehaus(q):
    kiste(.80, .62, .62, WS, (0, 0, -.18), b=.03, **q); form([(-.41, 0), (.41, 0), (0, .40)], .60, WS, (0, .30, .12), (PI/2, 0, 0), b=.01, **q); [kiste(.66, .78, .07, RO, (s*.25, 0, .33), (0, s*.77, 0), b=.02, **q) for s in (-1, 1)]; kiste(.14, .14, .30, OR, (.27, .10, .46), b=.02, **q)
    kiste(.22, .03, .38, TK, (0, -.315, -.29), b=.012, **q); kugel(.022, GO, (.07, -.34, -.29), **q); [kiste(.17, .03, .19, gluehen('#ffd873', 1.3), (s*.27, -.312, -.12), b=.012, **q) for s in (-1, 1)]; rohr(.085, .03, gluehen('#ffd873', 1.3), (0, -.315, .17), (PI/2, 0, 0), seg=28, **q)
def beatlabor(q):
    gl = frei('kolben', lambda: (lambda k: (k.b.inputs['Alpha'].__setattr__('default_value', .26), k.fertig('#e6fbff', .05))[1])(N('kolben'))); P = [(.0, -.48), (.40, -.48), (.46, -.42), (.44, -.34), (.13, .18), (.13, .44), (.17, .46), (.17, .50), (.10, .50), (.10, .16), (.405, -.36), (.41, -.43), (0, -.45)]; dreh(P, gl, seg=56, **q)
    dreh([(0, -.445), (.40, -.43), (.40, -.36), (.275, -.12), (0, -.12)], frei('saft', lambda: N('saft').fertig('#5ee06a', .2)), seg=56, **q); [kugel(r, frei('saft', None), (x, y, z), **q) for r, x, y, z in ((.05, .03, -.02, .0), (.035, -.05, -.04, .13), (.06, .06, -.05, .60), (.04, -.09, 0, .70))]; [kugel(r, WS, (x, -.27+z*.0, z), sub=2, **q) for r, x, z in ((.028, -.08, -.22), (.02, .06, -.28))]
def livemix(q):
    q = {**q, 'weit': q['weit'] @ Matrix.Rotation(.95, 4, 'X')}; kiste(1.16, .98, .16, NU, (0, 0, -.06), b=.05, **q); kiste(1.04, .87, .05, lack('#46566a', .4), (0, 0, .04), b=.02, **q)
    for i, (c, y) in enumerate(((OR, .10), (GE, -.18), (TK, .02), (RO, -.08))): x = (i-1.5)*.25; kiste(.035, .54, .01, DK, (x, -.10, .068), b=0, **q); kiste(.15, .12, .10, c, (x, y, .11), b=.03, seg=3, **q); kiste(.15, .012, .004, WS, (x, y, .161), b=0, **q); rohr(.062, .08, WS, (x, .32, .10), seg=24, **q); kiste(.014, .05, .004, DK, (x, .345, .142), b=0, **q)
def loopstation(q):
    q = {**q, 'weit': q['weit'] @ Matrix.Rotation(.85, 4, 'X')}; kiste(.92, 1.06, .20, RO, (0, 0, -.06), b=.07, seg=4, **q); rohr(.30, .05, SI, (0, -.18, .06), seg=48, **q); rohr(.22, .08, DK, (0, -.18, .09), seg=48, f=.02, **q); schlauch([(.27*math.cos(a), -.18+.27*math.sin(a), .095) for a in [i*PI/20 for i in range(34)]], .020, gluehen('#7dffb0', 2.2), 10, **q); [(rohr(.075, .09, WS, (s*.24, .34, .08), seg=24, **q), kiste(.016, .06, .005, DK, (s*.24, .37, .128), b=0, **q)) for s in (-1, 1)]; kugel(.036, gluehen('#ffb14a', 3), (0, .34, .05), **q)
LISTE = [sticking, wanderakzent, groovecube, rhythmuspyramide, pingpongrudiments, koordination, wackelbruecke, groovehaus, pingpong, beatlabor, livemix, loopstation]
for i, f in enumerate(LISTE): f(G(i))
bpy.context.scene.render.film_transparent = True; himmel('#ffeedd', .75)
for col, st, r in (('#fff0d8', 3.4, (.75, -.45, 0)), ('#a9dcff', .9, (.9, .9, 0))): l = bpy.data.lights.new('s', 'SUN'); l.energy = st; l.color = rgb(col)[:3]; l.angle = .5; o = bpy.data.objects.new('s', l); o.rotation_euler = r; bpy.context.scene.collection.objects.link(o)
s = bpy.context.scene; c = bpy.data.cameras.new('k'); c.angle = .42; o = bpy.data.objects.new('k', c); s.collection.objects.link(o); s.camera = o; atlas = Image.new('RGBA', (PX*4, PX*3))
s.render.resolution_x = s.render.resolution_y = PX; s.cycles.samples = SPP; s.cycles.use_denoising = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Standard'
nur = os.environ.get('NUR'); nur = [int(v) for v in nur.split(',')] if nur else range(len(LISTE))
for i in nur: p = Vector((i*6, 0, .02)); o.location = p+Vector((.55, -3.05, 1.35)); o.rotation_euler = (p-o.location).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f'{OUT}/z{i}.png'; bpy.ops.render.render(write_still=True)
if len(nur) == len(LISTE):
    for i in nur: atlas.paste(Image.open(f'{OUT}/z{i}.png').convert('RGBA'), (i % 4*PX, i//4*PX))
    atlas.save(f'{OUT}/zeichen.webp', quality=84, method=6); log('zeichen', os.path.getsize(f'{OUT}/zeichen.webp')//1024, 'KB')
