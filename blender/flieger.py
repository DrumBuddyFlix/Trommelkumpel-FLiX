"""Was im Garten herumfliegt: Trommel, Becken, Note und Kuhglocke mit Fluegeln. python flieger.py probe|backen
Schaut nach -y, Mitte im Ursprung, Masse in Metern."""
from punkte import *
MODUS = sys.argv[1] if len(sys.argv) > 1 else 'probe'; neu()
ROT, CREME = lack('#d8352b', .35), lack('#fbf1de', .6); GOLD = lack('#f2b53a', .25); BLAU = lack('#2f8fd0', .35); SILBER = lack('#d6d9de', .25); FEDER = art('haut', '#fffaf0', '#f3e9d8')
# ---- Trommel: Kessel, Spannreifen, Felle, Schrauben
g = dict(teil='trommel', **K); dreh([(.130, -.075), (.134, 0), (.130, .075)], ROT, seg=40, **g); [dreh([(.124, q*.074), (.142, q*.074), (.142, q*.094), (.126, q*.094)], GOLD, seg=40, **g) for q in (-1, 1)]; [dreh([(0, q*.086), (.126, q*.086)], CREME, seg=40, **g) for q in (-1, 1)]
[stab((.143*math.cos(a), .143*math.sin(a), -.062), (.143*math.cos(a), .143*math.sin(a), .062), .007, SILBER, 8, **g) for a in [i*PI/3 for i in range(6)]]
# ---- Becken
g = dict(teil='becken', **K); dreh([(0, .034), (.020, .032), (.036, .014), (.090, .004), (.172, -.012), (.172, -.018), (.090, -.003), (.034, .006), (0, .024)], GOLD, seg=56, winkel=60, **g); kugel(.013, SILBER, (0, 0, .042), (1, 1, .8), 2, **g)
# ---- zwei Achtel mit Balken
g = dict(teil='note', **K); [(kugel(1, BLAU, (x-.028, 0, -.085+h), (.048, .034, .036), 3, (0, -.35, 0), **g), stab((x+.010, 0, -.080+h), (x+.010, 0, .105+h), .011, BLAU, 12, **g)) for x, h in ((-.065, 0), (.080, .022))]; schlauch([(-.056, 0, .100), (.091, 0, .122)], .022, BLAU, 12, glatt=1, **g)
# ---- Kuhglocke
g = dict(teil='glocke', **K); dreh([(0, .088), (.050, .088), (.062, .076), (.098, -.082), (.090, -.082), (.054, .066), (0, .072)], GOLD, sc=(1, .66, 1), seg=36, winkel=60, **g); schlauch([(-.030, 0, .084), (-.026, 0, .118), (.026, 0, .118), (.030, 0, .084)], .009, SILBER, 10, **g); kugel(.024, ROT, (0, 0, -.084), sub=3, **g)
# ---- ein Fluegelpaar fuer alle: drei runde Federn, angewachsen bei x=0
for s, T in ((1, 'fluegelL'), (-1, 'fluegelR')):
    def federn(q): [kugel(1, FEDER, (s*x, .012, z), (a, .017, b), 3, (0, -s*w, 0), **q) for x, z, a, b, w in ((.082, .052, .092, .036, .62), (.090, .010, .082, .032, .22), (.076, -.026, .066, .027, -.16))]
    knete(federn, FEDER, T, .006, 3, None, 700)
GEL = {'trommel': (0, 0, 0), 'becken': (0, 0, 0), 'note': (0, 0, 0), 'glocke': (0, 0, 0), 'fluegelL': (0, 0, 0), 'fluegelR': (0, 0, 0)}
if MODUS == 'probe':
    PLATZ = {'trommel': (-.66, .13), 'becken': (-.22, .16), 'note': (.22, .07), 'glocke': (.62, .07)}
    for (_, t), L in list(teile.items()):
        for o in list(L):
            if t in PLATZ: o.data.transform(Matrix.Translation((PLATZ[t][0], 0, 0)))
            else: s = 1 if t[-1] == 'L' else -1; me = o.data; [setze(me.copy(), FEDER, (x+s*b, .02, .03), gr='x') for x, b in PLATZ.values()]; o.hide_render = True
    himmel('#ffe9cf', .8); lampe('AREA', (-1, -1.6, 1.8), '#ffe3c0', 36, 1, (0, 0, .1)); flaeche(6, 6, putz('#7fa85a', .1), (0, 0, -.35), gr='x'); probe('flieger', (0, -2.6, .7), (0, 0, 0), 1100, 420, 14, 38)
else: backe_punkte('flieger', GEL, lambda o, q: teil_von(o) != teil_von(q))
