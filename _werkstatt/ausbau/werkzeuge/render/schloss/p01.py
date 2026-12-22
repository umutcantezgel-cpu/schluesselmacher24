"""P01: Panik-Einsteckschloss, liegt auf der Seite, 4:3. Schlosskoordinaten: x Tiefe ab Stulp, z Höhe, y Dicke."""
from studio import *
br = argument(1, 640); pr = argument(2, 32)
s = neu()
st = metall('stulp', (.64, .625, .60), .26, .10, 'z', .006, .3, 1.0, .12, farbstreu=.08, laenge=.02)
bl = metall('blech', (.63, .65, .67), .33, .06, 'n', .004, 0, .35, .14, farbstreu=.08, flecken=.05)
dk = metall('innenblech', (.22, .22, .225), .45, .05, 'n', .002, 0, 1, 0)
gu = metall('guss', (.60, .595, .585), .26, .07, 'n', .003, 0, .9, .25)
mz = m_zink('n')
DM, NU, PZ = 60, 36, -36          # Dornmaß, Nuss, Zylinder (Entfernung 72)
U, O, T = -88, 74, 7.5
teile = []


def quer(o):  # Drehteil/Prisma entlang y ist bereits richtig
    return o


# Kasten: Rahmen und Deckel mit kleiner Stufe, zwei Ecken schräg
um = runden([(1.5, U), (76, U), (88, U+12), (88, O-12), (76, O), (1.5, O)], [1, 3, 3, 3, 3, 1], 6)
ka = prisma('kasten', um, -T+.9, T, 'y', .5, .8, 4, bl)
um2 = runden([(2.2, U+1.0), (75.6, U+1.0), (87.0, U+12.4), (87.0, O-12.4), (75.6, O-1.0), (2.2, O-1.0)], [1, 2.6, 2.6, 2.6, 2.6, 1], 6)
de = prisma('deckel', um2, -T-.35, -T+1.2, 'y', .3, .1, 3, bl)


def loch(x, z, r, r2=None, tief=30):
    return walze('l', r, -tief, tief, 'y', (x, 0, z), n=64, mats=dk)


def lang(x0, x1, z, b, tief=2.2):
    h = b/2
    return prisma('ll', bogen(x1-h, z, h, -90, 90, 16)+bogen(x0+h, z, h, 90, 270, 16), -20, -T+tief, 'y', mats=dk)


pz = [(DM+y, z+PZ) for (y, z) in euro_umriss(-.3)]
def werk():
    w = [prisma('pz', pz, -20, 20, 'y', mats=dk), loch(DM, NU, 11.2)]
    w += [loch(DM+dx, NU+dz, 3.6) for dx, dz in ((0, 19), (0, -19), (-19, 0), (19, 0))]
    return w
stl = walze('stl', 2.75, -5, DM, 'x', (0, 0, PZ+SCHRAUBE_Z), n=48, mats=dk)
bool_(ka, werk()+[stl]); bool_(de, werk())
# Sichtfenster im Deckel wie bei Schlössern üblich: Langlöcher über Falle und Riegel
bool_(de, [lang(14, 34, 44, 5, 3), lang(16, 40, -8, 5, 3), lang(24, 44, 8, 4, 3)])
glatt(ka, 28); glatt(de, 28); teile += [ka, de]
# geprägter Rand um den Zylinderausschnitt
kr = prisma('kragen', [(DM+y, z+PZ) for (y, z) in euro_umriss(-1.9)], -T-.9, -T, 'y', .4, .05, 3, bl)
bool_(kr, prisma('pz', pz, -20, 20, 'y', mats=dk)); glatt(kr, 28); teile.append(kr)
# Geteilte Nuss: zwei Hälften hintereinander, in der Mitte ein Spalt, Vierkant 9 mm
for y0, y1 in ((-T-1.3, -.35), (.35, T+1.3)):
    a = y0 < 0
    p = [(y0, 0), (y0, 8.4), (y0+.3, 8.8), (y0+1.5, 8.8), (y0+1.7, 10.9), (y1, 10.9), (y1, 0)] if a else [(y0, 0), (y0, 10.9), (y1-1.7, 10.9), (y1-1.5, 8.8), (y1-.3, 8.8), (y1, 8.4), (y1, 0)]
    n = drehteil('nuss', p, 'y', 128, gu, (DM, 0, NU))
    bool_(n, quader('vk', (DM-4.55, DM+4.55), (-30, 30), (NU-4.55, NU+4.55), gu)); glatt(n, 28); teile.append(n)
# Schrauben und Niete auf dem Deckel
for x, z in ((9, U+8), (9, O-8), (74, U+10), (74, O-10), (80, -2)):
    sk = drehteil('schraube', [(-T-1.35, 0), (-T-1.35, 1.9), (-T-1.2, 2.5), (-T-.75, 3.0), (-T-.3, 3.1), (-T, 3.1), (-T, 0)], 'y', 64, mz, (x, 0, z))
    q = [quader('k', (x-.45, x+.45), (-20, -T-.55), (z-1.7, z+1.7), mz), quader('k', (x-1.7, x+1.7), (-20, -T-.55), (z-.45, z+.45), mz)]
    for i, w in enumerate(q):
        w.data.transform(Matrix.Translation((x, 0, z))@Matrix.Rotation(radians(x*7+z), 4, 'Y')@Matrix.Translation((-x, 0, -z)))
    bool_(sk, q); glatt(sk, 28); teile.append(sk)
for x, z in ((30, 60), (38, -70), (24, -28), (82, 20)):
    ni = drehteil('niet', [(-T-.9, 0), (-T-.9, 1.7), (-T-.75, 2.0), (-T, 2.1), (-T, 0)], 'y', 48, mz, (x, 0, z)); glatt(ni, 28); teile.append(ni)
# Schieber hinter den Langlöchern
for x0, x1, z in ((12, 26, 44), (14, 30, -8), (32, 48, 8)):
    q = quader('schieber', (x0, x1), (-T+.9, -T+2.6), (z-4, z+4), gu); teile.append(q)
# Stulp, abgerundete Enden, vier Senklöcher, Öffnungen für Falle und Riegel
S0, S1 = -122, 112
sp = prisma('stulp', runden([(-10, S0), (10, S0), (10, S1), (-10, S1)], 9.98, 24), -1.5, 1.5, 'x', .35, .1, 3, st)
fz, rz = (28, 60), (-30, 4)
w = [quader('of', (-9, 9), (-6.3, 6.3), (fz[0]-.35, fz[1]+.35), dk, .5), quader('or', (-9, 9), (-6.0, 6.0), (rz[0]-.35, rz[1]+.35), dk, .5)]
for z in (S0+9, S1-9):
    w.append(drehteil('sl', [(-2.5, 0), (-2.5, 5.6), (-1.5, 4.6), (.6, 2.6), (3, 2.6), (3, 0)], 'x', 64, st, (0, 0, z)))
# Loch für die Stulpschraube auf Höhe der Gewindebohrung im Zylinder
w.append(drehteil('st', [(-2.5, 0), (-2.5, 5.4), (-1.5, 4.5), (.4, 2.75), (3, 2.75), (3, 0)], 'x', 64, st, (0, 0, PZ+SCHRAUBE_Z)))
bool_(sp, w); glatt(sp, 28); teile.append(sp)
gr = quader('hinter', (1.2, 4), (-6.4, 6.4), (rz[0]-3, fz[1]+3), dk); teile.append(gr)
# Falle mit Schräge, Riegel mit gerundeten Kanten
fa = prisma('falle', runden([(2, -5.9), (-7.6, -5.9), (-12.8, 3.6), (-12.8, 5.9), (2, 5.9)], [0, 1.2, 1.2, .7, 0], 8), fz[0], fz[1], 'z', .5, .5, 4, gu); glatt(fa, 28); teile.append(fa)
ri = prisma('riegel', runden([(2, -5.6), (-20, -5.6), (-20, 5.6), (2, 5.6)], [0, .9, .9, 0], 6), rz[0], rz[1], 'z', .8, .8, 4, gu); glatt(ri, 28); teile.append(ri)
g = gruppe('schloss', teile)
# auf die Seite legen: Deckel (−y) nach oben; Stulp ist breiter als der Kasten, daher leicht gekippt
g.rotation_euler = (radians(-90), radians(0), 0)
gk = gruppe('kipp', [g]); gk.rotation_euler.y = radians(1.6)
gd = gruppe('dreh', [gk]); gd.rotation_euler.z = radians(40); bpy.context.view_layer.update(); aufsetzen(gd)
bpy.context.view_layer.update()
ziel = gd.matrix_world@Vector((34, 5, 5))
studio_weiss(ziel, 1.9)
kamera(tuple(Vector(ziel)+Vector((-120, -560, 500))), ziel, 98, blende=22)
if __name__ == '__main__':
    einpassen(4/3, .09)
    rendern('p01', br, round(br*3/4), pr, look=LOOK, belichtung=.6)
