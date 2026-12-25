"""Blick in das andere Stockwerk: Was man durch Kellertreppe, Dachluke und Bodenluke vom Nachbarraum sieht.
Nur der sichtbare Ausschnitt, mit eigenem Licht. Alles in der Gruppe 'blick' (eigenes Lichtbild)"""
from raum import *
B = dict(gr='blick')
# Hoelzer der Blockhuette, auch fuer diele.py
BOHLE = lambda: holz('#cda679', '#80603f', .62, .26)
BALKEN = lambda: holz('#9a7450', '#4c3420', .65, .3)
DIELE = lambda: holz('#a87f59', '#5f432c', .30, .5, .8, .05)
DACHBRETT = lambda: holz('#c7a079', '#7f5f40', .7, .3)
STUFEN = 14

def decke_mit_loch(x0, x1, y0, y1, z, loch, m, gr='wand'):
    """waagerechte Flaeche nach unten, mit rundem Loch loch = (x, y, Radius)"""
    lx, ly, r = loch; bm = bmesh.new(); n = 64; innen, aussen = [], []
    ecken = [math.atan2(y-ly, x-lx) for x in (x0, x1) for y in (y0, y1)]
    for a in sorted([i*2*PI/n-PI for i in range(n)]+ecken):
        c, s = math.cos(a), math.sin(a); weit = min([((x1 if c > 0 else x0)-lx)/c if abs(c) > 1e-6 else 1e9, ((y1 if s > 0 else y0)-ly)/s if abs(s) > 1e-6 else 1e9])
        innen.append(bm.verts.new((lx+r*c, ly+r*s, z))); aussen.append(bm.verts.new((lx+weit*c, ly+weit*s, z)))
    for i in range(len(innen)): j = (i+1) % len(innen); bm.faces.new((innen[j], aussen[j], aussen[i], innen[i]))
    return setze(bm, m, gr=gr)

def kasten(x0, x1, y0, y1, z0, z1, m):
    """vier Waende, von innen zu sehen"""
    P = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    for a, e in zip(P, P[1:]+P[:1]): wandstueck(a, e, z0, z1, m, 'blick')

def wendeltreppe(x, y, unten, oben, einstieg, gr, r=.66):
    """Stufen um die Stange von unten nach oben; einstieg = Winkel der obersten Stufe"""
    eiche = holz('#b9834e', '#6e4526', .5); auf = 2*PI*1.05/STUFEN; hoch = (oben-unten)/STUFEN; P = []
    for i in range(STUFEN):
        a = einstieg-(STUFEN-1-i)*auf; z = unten+(i+1)*hoch-.04; w = platz(x, y, z, a, gr)
        form([(.05, -.05), (r, -.17), (r, .17), (.05, .05)], .04, eiche, b=.004, **w); stab((r-.02, 0, .03), (r-.02, 0, .85), .008, GUSS(), 8, **w)
        P.append((x+(r-.02)*math.cos(a), y+(r-.02)*math.sin(a), z+.86))
    schlauch(P, .016, GUSS(), 10, gr=gr)

def keller_von_oben(x, y, r, einstieg):
    """unter der Oeffnung im Hauptraum: Schacht, Wendeltreppe, Proberaum mit Teppich, Verstaerker und Snare"""
    tief, dick, w = -2.9, -.26, 2.1
    dreh([(r, dick), (r, -.02)], holz('#7a4d2a', '#3b2110', .7), (x, y, 0), seg=64, **B); teile[('blick', 'fest')][-1].data.flip_normals()
    decke_mit_loch(x-w, x+w, y-w, y+w, dick, (x, y, r), putz('#7d746a', .4), 'blick'); flaeche(2*w, 2*w, putz('#7d7268', .35), (x, y, tief), **B)
    ziegelwand((x+w, y+w), (x-w, y+w), tief, dick, 'blick'); ziegelwand((x-w, y+w), (x-w, y-w), tief, dick, 'blick'); wandstueck((x-w, y-w), (x+w, y-w), tief, dick, putz('#8f857a', .7), 'blick'); wandstueck((x+w, y-w), (x+w, y+w), tief, dick, putz('#8f857a', .7), 'blick')
    wendeltreppe(x, y, tief, -.02, einstieg, 'blick', r-.12); rohr(.42, .06, stoff('#b32622'), (x, y, tief+.03), seg=40, **B)
    dreh([(0, .02), (.9, .02), (.93, .014), (.934, 0)], teppich_mat([(0, '#1f8073'), (.62, '#f0dcb4'), (.70, '#c9462a'), (.86, '#e0a13c'), (.94, '#7a2a18')], .93, 'kellerblick'), (x-.65, y+.95, tief), seg=64, fix=True, **B); umdrehen('blick')
    trommel((x-.75, y+1.05, tief+.56), .18, .15, (.12, 0, .3), 'blick', 8); rohr(.012, .48, STAHL(), (x-.75, y+1.05, tief+.25), seg=10, **B)
    v = platz(x-1.55, y+1.35, tief, .85, 'blick'); kiste(.72, .36, .62, SCHWARZ(), (0, 0, .33), b=.02, **v); kiste(.64, .02, .42, stoff('#6b5a48', web=120), (0, -.185, .27), b=.004, **v); kiste(.64, .02, .08, metall('#d8a23a', .3), (0, -.185, .56), b=.004, **v); [rohr(.014, .02, lack('#f3ead8', .4), (-.24+i*.08, -.205, .56), (PI/2, 0, 0), seg=12, **v) for i in range(7)]
    kugel(.022, gluehen('#ff4a2a', 8), (.29, -.205, .56), sub=2, **v)
    lampe('POINT', (x-.2, y+1.1, dick-.35), '#ffcf98', 150, .08); lampe('POINT', (x-1.2, y-.6, -1.5), '#ffb066', 70, .1)

def buero_von_unten(x0, x1, y0, y1, boden, luke):
    """Stube ueber der Decke; luke = (x0, x1, y0, y1). Man sieht hinein durch die Luke und das Fenster zum Hauptraum"""
    weiss = putz('#f1ebdf', .25); brett = lack('#f1ebdf', .6, .035, .22); balken = holz('#8a5a34', '#47290f', .6, .3); mx = (x0+x1)/2; first = boden+2.15; trauf = boden+1.05
    wandstueck((x1, y1), (x0, y1), boden, first+.1, weiss, 'blick'); wandstueck((x0, y1), (x0, y0), boden, first, weiss, 'blick'); wandstueck((x1, y0), (x1, y1), boden, first, weiss, 'blick')
    l = math.hypot(x1-mx, first-trauf); w = math.atan2(first-trauf, x1-mx)
    for q in (-1, 1):
        M = Matrix.Translation((mx+q*(x1-mx)/2, (y0+y1)/2, (first+trauf)/2)) @ Matrix.Rotation(q*w, 4, 'Y'); [kiste(l/12-.005, y1-y0, .03, brett, (-l/2+l*(i+.5)/12, 0, 0), b=.004, seg=1, weit=M, **B) for i in range(12)]; [kiste(l, .11, .14, balken, (0, p*(y1-y0)*.30, -.09), b=.012, weit=M, **B) for p in (-1, 1)]
    kiste(y1-y0, .14, .18, balken, (mx, (y0+y1)/2, first-.10), (0, 0, PI/2), b=.015, **B)
    a0, a1, b0, b1 = luke; m = holz('#d3a26a', '#9a6a3a', .45, .3)
    for x, y, l_, r_ in (((a0+a1)/2, b0, a1-a0-.14, 0), ((a0+a1)/2, b1, a1-a0-.14, 0), (a0, (b0+b1)/2, b1-b0, PI/2), (a1, (b0+b1)/2, b1-b0, PI/2)): kiste(l_+.08, .06, .30, balken, (x, y, boden-.10), (0, 0, r_), b=.008, **B)
    for p0, p1, q0, q1 in ((x0, a0, y0, y1), (a1, x1, y0, y1), (a0, a1, y0, b0), (a0, a1, b1, y1)): flaeche(p1-p0, q1-q0, m, ((p0+p1)/2, (q0+q1)/2, boden), **B)
    r = platz((a0+a1)/2-.25, y1-.17, boden, 0, 'blick'); kiste(1.5, .30, .04, brett, (0, 0, .95), b=.006, **r); PF = ['#d8302a', '#e8812f', '#f2c230', '#2f9a48', '#1b7f73', '#2a6fc8', '#7a4fd0', '#f3ead8']; [kiste(.03, .28, .31, lack(PF[i % 8], .5), (-.68+i*.052, 0, 1.13), b=.002, seg=1, **r) for i in range(27)]
    schirm = lack('#e8581a', .35); haengelampe((a0+a1)/2-.55, (b0+b1)/2+.35, boden+1.35, first-.2, schirm, 34, 'blick'); haengelampe(x0+1.05, (y0+y1)/2, boden+1.0, first-.35, schirm, 34, 'blick')

def hauptraum_von_unten(x, y, r, z, einstieg):
    """ueber der Wendeltreppe im Keller: Dachstuhl der Blockhuette mit Lichterkette"""
    boden, w = z+.22, 1.9; bohle = BOHLE(); balken = BALKEN(); br = DACHBRETT()
    dreh([(r, z), (r, boden)], holz('#7a4d2a', '#3b2110', .7), (x, y, 0), seg=64, **B); teile[('blick', 'fest')][-1].data.flip_normals()
    dreh([(r, boden-.01), (r, boden+.035), (r+.10, boden+.035), (r+.12, boden)], holz('#8f5a30', '#4b2a14', .45), (x, y, 0), seg=64, **B)
    kasten(x-w, x+w, y-w, y+w, boden, boden+3.2, holz('#5a3c22', '#2f1c0e', .8))
    for i in range(12):
        h = boden+.13+i*.26
        for a, l_ in (((x-w, y, h), PI/2), ((x+w, y, h), PI/2), ((x, y+w, h), 0), ((x, y-w, h), 0)): rohr(.133, 2*w, bohle, a, (0, PI/2, l_), seg=16, **B)
    for q in (-1, 1): kiste(2.5, 2*w, .04, br, (x+q*1.0, y, boden+3.0), (0, q*.5, 0), b=0, **B); [kiste(2.5, .13, .16, balken, (x+q*1.0, y+p, boden+2.88), (0, q*.5, 0), b=.015, **B) for p in (-1.1, .7)]
    for p in (-1.1, .7): kiste(2*w, .16, .20, balken, (x, y+p, boden+2.3), b=.02, **B)
    for p in (-.75, .15): lichterkette((x-w+.1, y+p, boden+2.2), (x+w-.1, y-p, boden+2.2), 9, .28, gr='blick', lichter=3, W=5)
    gelaender(x, y, r+.08, boden+.02, einstieg, 'blick'); lampe('POINT', (x+.9, y-.8, boden+1.7), '#ffcf92', 55, .1)

def hauptraum_von_oben(x0, x1, y0, y1):
    """unter der Bodenluke im Buero: Leiter hinunter zu Dielen, buntem Teppich und Sessel"""
    x, y = (x0+x1)/2, (y0+y1)/2; tief, w = -2.95, 2.0; bohle = BOHLE(); balken = BALKEN(); diele = DIELE()
    for a, b, l_, r_ in ((x, y0, x1-x0-.10, 0), (x, y1, x1-x0-.10, 0), (x0, y, y1-y0, PI/2), (x1, y, y1-y0, PI/2)): kiste(l_+.05, .05, .24, balken, (a, b, -.12), (0, 0, r_), b=.006, **B)
    kasten(x-w, x+w, y-w, y+w, tief, -.2, holz('#5a3c22', '#2f1c0e', .8)); [rohr(.133, 2*w, bohle, a, (0, PI/2, l_), seg=16, **B) for i in range(11) for a, l_ in (((x-w, y, tief+.13+i*.26), PI/2), ((x+w, y, tief+.13+i*.26), PI/2), ((x, y+w, tief+.13+i*.26), 0), ((x, y-w, tief+.13+i*.26), 0))]
    for p0, p1, q0, q1 in ((x-w, x0, y-w, y+w), (x1, x+w, y-w, y+w), (x0, x1, y-w, y0), (x0, x1, y1, y+w)): flaeche(p1-p0, q1-q0, balken, ((p0+p1)/2, (q0+q1)/2, -.24), (PI, 0, 0), **B)
    for i in range(20): kiste(2*w, .194, .03, diele, (x-w+.1+i*.2, y, tief-.015), (0, 0, PI/2), b=.004, **B)
    dreh([(0, .02), (1.05, .02), (1.08, .014), (1.084, 0)], teppich_mat([(0, '#e0a13c'), (.14, '#1f8a7a'), (.30, '#ead2a0'), (.40, '#c9462a'), (.58, '#e0a13c'), (.68, '#ead2a0'), (.76, '#1f8a7a'), (.90, '#a8341f')], 1.08, 'bunt'), (x+.25, y-.30, tief), seg=72, fix=True, **B); umdrehen('blick')
    leiter(Vector((x, y1+.42, tief)), Vector((x, y1-.10, .95)), balken, 'blick'); lampe('POINT', (x-.9, y+.3, -.7), '#ffcf92', 110, .1); lampe('POINT', (x+1.2, y-1.0, -1.0), '#ffb066', 45, .1)

# ---- in beiden Stockwerken gleich
def leiter(fuss, kopf, m, gr, breit=.46):
    """zwei Holme und Sprossen quer zur Lehnrichtung"""
    d = kopf-fuss; quer = d.cross(Vector((0, 0, 1))).normalized()*breit/2; sprosse = holz('#c79a63', '#8a5a34', .5); n = round(d.length/.31)
    for q in (-1, 1): stab(fuss+quer*q, kopf+quer*q, .030, m, 10, gr=gr)
    for i in range(1, n): p = fuss+d*(i/n); stab(p-quer, p+quer, .018, sprosse, 10, gr=gr)
def gelaender(x, y, r, z, einstieg, gr, offen=.62):
    """Handlauf um die Treppenoeffnung, zum Einstieg hin offen"""
    W = [einstieg+offen+i*(2*PI-2*offen)/24 for i in range(25)]; [stab((x+r*math.cos(a), y+r*math.sin(a), z), (x+r*math.cos(a), y+r*math.sin(a), z+.88), .012, GUSS(), 8, gr=gr) for a in W[::3]]
    schlauch([(x+r*math.cos(a), y+r*math.sin(a), z+.89) for a in W], .022, lack('#b3201c', .25), 12, gr=gr)
