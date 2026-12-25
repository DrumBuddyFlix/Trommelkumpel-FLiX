"""Die Katze im Hauptraum: eingerollt schlafend und mit Gelenken zum Laufen, dazu Futternapf. python katze.py probe|backen
Schaut nach -y, Pfoten bei z=0, Masse in Metern."""
from punkte import *
MODUS = sys.argv[1] if len(sys.argv) > 1 else 'probe'; neu()
def fell():
    """getigert: quer zum Ruecken gestreift"""
    def f():
        k = N('haut_fell'); o = k.attr('loc').outputs['Vector']; w = k.n('TexWave'); k.l(o, w.inputs['Vector']); w.bands_direction = 'Y'; w.inputs['Scale'].default_value = 4.6; w.inputs['Distortion'].default_value = 1.6; w.inputs['Detail Scale'].default_value = 1.2
        return k.fertig(k.mix(k.ramp(w.outputs[1], [(.62, 0.), (.80, .85)]), '#f0913a', '#c05a1c'), .85, f0=(.02,)*3)
    return frei('haut_fell', f)
FELL = fell(); GLATT = art('haut', '#f0913a', '#ec8a34'); CREME = art('haut', '#fbeeda', '#f6e6cf'); INNEN = art('haut', '#f2a58e', '#ee9d86'); STRICH = lack('#4a2410', .7); AUGE = lack('#2a1710', .95); GLANZ = gluehen('#ffffff', 1); ROT = art('stoff', '#cf2f2a', '#c62925'); WEISS = art('stoff', '#fbf7ef', '#f4eee2')
def fleck(teil, c, r, normale, m, heb=.0):
    """flach gedrueckte Kugel auf einer Flaeche"""
    q = Vector(normale).to_track_quat('Z', 'Y'); return kugel(1, m, Vector(c)+Vector(normale).normalized()*heb, r, 2, q.to_euler(), teil=teil, **K)
def koerper():
    def form_(g): kugel(1, FELL, (0, .02, .155), (.076, .150, .078), 4, **g); kugel(1, FELL, (0, -.085, .165), (.070, .070, .076), 4, **g); kugel(1, FELL, (0, .105, .155), (.080, .078, .080), 4, **g); kugel(1, FELL, (0, -.13, .215), (.050, .050, .050), 3, **g)
    knete(form_, FELL, 'rumpf', .010, 4, None, 2400); fleck('rumpf', (0, -.145, .165), (.040, .046, .020), (0, -1, .1), CREME)
def kopf(teil, M, wach):
    """M = wo der Kopf sitzt; Mitte des Schaedels im Ursprung"""
    alt = set(teile.get(('f', teil), []))
    def form_(g):
        kugel(1, FELL, (0, 0, 0), (.098, .082, .084), 4, **g); [kugel(1, FELL, (q*.046, -.036, -.028), (.050, .046, .040), 3, **g) for q in (-1, 1)]
        for q in (-1, 1): dreh([(.040, 0), (.026, .036), (.008, .064), (0, .068)], FELL, (q*.058, .008, .052), (.10, q*.42, 0), seg=20, **g)
    knete(form_, FELL, teil, .0072, 3, None, 2400)
    for q in (-1, 1):
        kugel(1, INNEN, (q*.066, -.012, .078), (.017, .006, .026), 2, (.18, q*.42, 0), teil=teil, **K); kugel(1, CREME, (q*.021, -.080, -.030), (.026, .018, .020), 2, teil=teil, **K)
        for i in range(3): schlauch([(q*.036, -.090, -.026-.007*i), (q*.080, -.092, -.018-.012*i), (q*.118, -.078, -.010-.020*i)], .0012, CREME, 5, teil=teil, **K)
        schlauch([(q*.001, -.0985, -.034), (q*.010, -.0985, -.043), (q*.021, -.096, -.040)], .0024, STRICH, 6, teil=teil, **K)
    kugel(1, INNEN, (0, -.097, -.018), (.0095, .007, .0065), 2, teil=teil, **K); [o.data.transform(M) for o in teile[('f', teil)] if o not in alt]
    def male(ziel, tu): vor = set(teile.get(('f', ziel), [])); tu(); [o.data.transform(M) for o in teile[('f', ziel)] if o not in vor]
    def offen():
        for q in (-1, 1): n = Vector((q*.36, -1, .12)); p = Vector((q*.041, -.0745, .012)); fleck('auge', p, (.0165, .0205, .006), n, AUGE); fleck('auge', p+Vector((-.004, -.0050, .007)), (.0050, .0058, .0034), n, GLANZ)
    def zu(ziel): [schlauch([(q*.041-.016, -.0800+.004*(q < 0)-.002, .011), (q*.041, -.0820, .004), (q*.041+.016, -.0800+.004*(q > 0)-.002, .011)], .0026, STRICH, 6, teil=ziel, **K) for q in (-1, 1)]
    if wach: male('auge', offen); male('augezu', lambda: zu('augezu'))
    else: male(teil, lambda: zu(teil))
def muetze(teil, M):
    """Nikolausmuetze, nur im Dezember zu sehen"""
    g = dict(teil=teil, weit=M @ Matrix.Translation((0, .006, .066)) @ Matrix.Rotation(-.12, 4, 'X'), **K); schlauch([(0, 0, 0), (0, .006, .035), (.012, .016, .066), (.040, .026, .074), (.064, .030, .052)], .03, ROT, 18, radien=[.052, .040, .027, .016, .008], **g)
    schlauch([(.052*math.cos(a), .046*math.sin(a), .004) for a in [i*PI/12 for i in range(24)]], .013, WEISS, 10, True, 2, **g); kugel(.015, WEISS, (.068, .031, .042), sub=3, **g)
KOPF = Matrix.Translation((0, -.175, .285)); koerper(); kopf('kopf', KOPF, True); muetze('muetze', KOPF)
GEL = {'rumpf': (0, .10, .15), 'kopf': (0, -.125, .225), 'auge': (0, -.175, .297), 'augezu': (0, -.175, .297), 'muetze': (0, -.175, .345), 'schwanz1': (0, .165, .185), 'schwanz2': (0, .262, .235), 'schlaf': (0, 0, 0), 'muetzeSchlaf': (0, 0, 0), 'napf': (0, 0, 0), 'futter': (0, 0, .030)}
schlauch([(0, .150, .175), (0, .205, .190), (0, .245, .220), (0, .266, .240)], .02, FELL, 14, radien=[.024, .023, .022, .021], teil='schwanz1', **K)
schlauch([(0, .258, .232), (0, .282, .272), (0, .286, .322), (0, .268, .362)], .02, FELL, 14, radien=[.021, .021, .020, .013], teil='schwanz2', **K); kugel(1, CREME, (0, .264, .367), (.0165, .0165, .024), 2, (.45, 0, 0), teil='schwanz2', **K)
for n, x, y in (('VL', .043, -.095), ('VR', -.043, -.095), ('HL', .049, .110), ('HR', -.049, .110)):
    GEL['bein'+n] = (x, y, .14); schlauch([(x, y, .150), (x, y, .09), (x, y-.004, .030)], .024, GLATT, 16, radien=[.030, .026, .023], teil='bein'+n, **K); kugel(1, CREME, (x, y-.012, .020), (.028, .036, .021), 2, teil='bein'+n, **K)
# ---- eingerollt: Kopf auf den Pfoten, Schwanz drumherum
def rund(g): kugel(1, FELL, (.03, .045, .078), (.158, .118, .080), 4, **g); kugel(1, FELL, (.125, .0, .070), (.078, .088, .068), 4, **g); kugel(1, FELL, (-.075, .02, .075), (.085, .095, .070), 4, **g)
knete(rund, FELL, 'schlaf', .012, 5, None, 2400); SK = Matrix.Translation((-.105, -.085, .092)) @ Matrix.Rotation(-.35, 4, 'Z') @ Matrix.Rotation(.16, 4, 'Y'); kopf('schlaf', SK, False); muetze('muetzeSchlaf', SK)
schlauch([(.19, .03, .05), (.205, -.06, .040), (.14, -.145, .034), (.04, -.172, .032), (-.045, -.165, .030)], .026, FELL, 14, radien=[.026, .027, .026, .024, .018], teil='schlaf', **K); kugel(1, CREME, (-.052, -.164, .030), (.026, .019, .018), 2, teil='schlaf', **K); [kugel(1, CREME, (-.025+q*.05, -.105, .022), (.030, .038, .020), 2, teil='schlaf', **K) for q in (0, 1)]
# ---- Napf und Futter
blau = lack('#2f8fd0', .35); dreh([(0, 0), (.066, 0), (.082, .040), (.078, .046), (.070, .042), (.060, .016), (0, .016)], blau, seg=40, teil='napf', **K)
dreh([(.068, .030), (.045, .040), (0, .045)], lack('#8a4a26', .8), seg=28, teil='futter', **K); [kugel(.010, lack(c, .8), (.045*math.cos(a)*r, .045*math.sin(a)*r, .044), (1.2, 1, .7), 2, teil='futter', **K) for a, r, c in ((.3, 1, '#a5602f'), (1.6, .9, '#6f3818'), (2.9, 1, '#a5602f'), (4.1, .8, '#6f3818'), (5.2, 1, '#a5602f'), (0, 0, '#6f3818'))]
EIGEN = {'schlaf': 'schlaf', 'muetzeSchlaf': 'schlaf', 'napf': 'napf', 'futter': 'napf'}          # was zusammengehoert; alles andere ist die wache Katze
if MODUS == 'probe':
    for (g, t), L in teile.items():
        for o in L:
            if t == 'augezu': o.hide_render = True
            if t in ('schlaf', 'muetzeSchlaf'): o.data.transform(Matrix.Translation((-.55, 0, 0)))
            if t in ('napf', 'futter'): o.data.transform(Matrix.Translation((.32, -.12, 0)))
    himmel('#ffe9cf', .8); lampe('AREA', (-1, -1.6, 1.8), '#ffe3c0', 36, 1, (0, 0, .1)); flaeche(6, 6, putz('#a9845f', .1), (0, 0, 0), gr='x'); probe('katze', (-.35, -1.5, .62), (-.14, 0, .14), 900, 520, 14, 46); probe('katze2', (1.2, -.75, .5), (0, 0, .18), 560, 520, 14, 34)
else:
    def verdeckt(o, q): a, b = teil_von(o), teil_von(q); return EIGEN.get(a) != EIGEN.get(b) or b == 'augezu' or b[:6] == 'muetze' or a[:4] == 'auge' or a[:6] == 'muetze' or b[:4] in ('bein', 'schw')
    backe_punkte('katze', GEL, verdeckt)
