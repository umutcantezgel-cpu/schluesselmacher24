"""Vorhangschlösser: Körper steht auf z=0, Vorderseite −Y, Breite X."""
from studio import *


def buegel(b, r, hoehe_gerade, z_oben, tief, mat, name='buegel'):
    """Geschlossener Rundbügel, Schenkelabstand b (Mitte zu Mitte)."""
    p = [(-b/2, 0, z_oben-tief)]
    p += [(-b/2, 0, z_oben-tief+(tief+hoehe_gerade)*i/8) for i in range(1, 8)]
    p += [(b/2*cos(radians(w)), 0, z_oben+hoehe_gerade+b/2*sin(radians(w))) for w in np.linspace(180, 0, 49)]
    p += [(b/2, 0, z_oben-tief+(tief+hoehe_gerade)*i/8) for i in range(7, -1, -1)]
    return glatt(rohr(name, p, r, 64, mat), 60)


def loecher(koerper, b, r, z_oben, tief, mat):
    w = []
    for s in (-1, 1):
        w.append(drehteil('l', [(z_oben-tief, 0), (z_oben-tief, r+.35), (z_oben-.9, r+.35), (z_oben, r+1.2), (z_oben+1, r+2.2), (z_oben+1, 0)], 'z', 96, mat, (s*b/2, 0, 0)))
    bool_(koerper, w)


def messingschloss():
    m = metall('schloss_messing', (.87, .66, .32), .26, .10, 'z', .006, .3, 1.0, .10, farbstreu=.09, laenge=.02)
    B, H, T = 50, 41, 15.5
    # Grundriss: leicht gewölbte Breitseiten, runde Schmalseiten
    n = 24; bau = 1.1
    um = [(-B/2+B*i/n, -T/2-bau*(1-(2*i/n-1)**2)) for i in range(n+1)]+[(B/2-B*i/n, T/2+bau*(1-(2*i/n-1)**2)) for i in range(n+1)]
    rad = [0]*len(um)
    for i in (0, n, n+1, 2*n+1): rad[i] = 3.2
    # Ecken brauchen Platz: Nachbarpunkte an den Ecken entfernen
    um2, r2 = [], []
    for i, (p, q) in enumerate(zip(um, rad)):
        if i in (1, 2, n-1, n-2, n+2, n+3, 2*n, 2*n-1): continue
        um2.append(p); r2.append(q)
    k = prisma('koerper', runden(um2, r2, 10), 0, H, 'z', .9, .9, 5, m)
    loecher(k, 31, 3.9, H, 9, metall('innen', (.25, .19, .10), .4, .05, 'n', .002, 0, 1, 0)); glatt(k, 28)
    st = metall('buegelstahl', (.66, .665, .67), .13, .04, 'n', .0015, 0, .8, .05, farbstreu=.03)
    return [k, buegel(31, 3.9, 9, H, 8, st)]


def stahlschloss():
    """Schweres Schloss mit Aufnahme für einen Halbzylinder von unten; Stirnfläche des Zylinders bei z=0."""
    m = metall('schloss_stahl', (.60, .60, .595), .27, .11, 'x', .007, .3, 1.0, .12, farbstreu=.09, laenge=.02)
    B, H, T = 62, 64, 29
    um = runden([(-B/2, -T/2), (B/2, -T/2), (B/2, T/2), (-B/2, T/2)], 4.5, 12)
    k = prisma('koerper', um, 0, H, 'z', 1.4, 1.4, 6, m)
    dkl = metall('innen_stahl', (.16, .16, .16), .45, .05, 'n', .002, 0, 1, 0)
    loecher(k, 38, 5.5, H, 14, dkl)
    # Aufnahme: Europrofil quer zur Breite, Profil um 8 mm versetzt mittig
    pr = [(-z-8.0, y) for (y, z) in euro_umriss(-.2)]     # (y,z) -> (x,y): Steg nach +X
    w = prisma('fach', pr, -1, 44, 'z', mats=dkl)
    bool_(k, w); glatt(k, 28)
    st = metall('buegelstahl2', (.60, .61, .62), .15, .04, 'n', .0015, 0, .8, .05, farbstreu=.03)
    t = [k, buegel(38, 5.5, 11, H, 12, st)]
    return t


def halbzylinder_im_schloss():
    t = zylinder(30, 10, halb=True)
    M = Matrix.Translation((-8.0, 0, 30.25))@Matrix.Rotation(radians(-90), 4, 'Y')
    for o in t:
        o.data.transform(M@o.matrix_basis); o.matrix_basis = Matrix()
    return t
