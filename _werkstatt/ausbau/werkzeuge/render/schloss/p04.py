"""P04: Profilzylinder zwischen den Schenkeln eines Messschiebers, von schräg oben, 1:1. Teilstriche ohne Ziffern."""
from studio import *
br = argument(1, 600); pr = argument(2, 32)
s = neu()
ms = metall('ms_stahl', (.64, .635, .62), .24, .09, 'x', .005, .3, 1.0, .12, farbstreu=.07, laenge=.02)
ml = metall('ms_leiste', (.70, .695, .68), .34, .06, 'x', .003, .2, 1.0, .10, farbstreu=.05, laenge=.02)
mj = metall('ms_schenkel', (.66, .655, .64), .20, .06, 'y', .003, .2, .9, .14, farbstreu=.05, laenge=.03)
strich = einfach('strich', (.03, .03, .035), .5)
L = 71.1
teile = []


def platte(name, um, z0, z1, m, f=.25):
    o = prisma(name, um, z0, z1, 'z', f, f, 3, m); return o


# Schiene mit Längsnut
sch = platte('schiene', [(-10, 0), (134, 0), (134, 15.5), (-10, 15.5)], 0, 3.8, ms, .3)
bool_(sch, quader('nut', (22, 140), (9.6, 13.2), (3.0, 9), ms)); glatt(sch, 28); teile.append(sch)
# fester Schenkel: Messfläche bei x=0, unten langer Schenkel, oben kurze Spitze für Innenmaße
fest = platte('fest', runden([(0, 1), (0, -41), (-2.6, -41), (-8, -24), (-13, -6), (-13, 17), (-10.5, 21), (-3.2, 33), (-1.2, 33), (-1.2, 15), (0, 13)], [0, .4, 1.2, 14, 10, 4, 8, .6, .3, 0, 0], 8), -.02, 4.4, mj, .35)
glatt(fest, 28); teile.append(fest)
# Schieber
sr = platte('schieber', runden([(L, 1), (L, -41), (L+2.6, -41), (L+9.5, -22), (L+15, -7.5), (L+44, -5.5), (L+44, 20), (L+15, 20), (L+6, 24), (L+1.2, 33), (L-.8, 33), (L-.8, 19), (L-2.2, 17), (L-2.2, 1)], [0, .4, 1.2, 14, 12, 3, 2.5, 6, 5, .3, .5, 1, 1, .5], 8), .4, 6.4, mj, .4)
# Fenster mit schräger Nonienleiste: Schiene bleibt sichtbar
fen = netz('fen', [(L+7, 1.2, 3.85), (L+40, 1.2, 3.85), (L+40, 13.0, 3.85), (L+7, 13.0, 3.85), (L+7, -2.6, 9), (L+40, -2.6, 9), (L+40, 13.4, 9), (L+7, 13.4, 9)],
           [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], ml)
bool_(sr, [fen, quader('kanal', (L-9, L+60), (-.05, 15.55), (-1, 3.85), mj)]); glatt(sr, 28); teile.append(sr)
# Feststellschraube oben, Daumenauflage unten
ks = drehteil('knopf', [(19.5, 0), (19.5, 2.0), (21.2, 2.0), (21.2, 3.4), (21.5, 3.7), (26.0, 3.7), (26.4, 3.3), (26.4, 0)], 'y', 96, mj, (L+31, 0, 3.7))
rr = [quader('r', (-.28, .28), (21.9, 25.6), (3.45, 9), mj) for _ in range(24)]
for i, q in enumerate(rr):
    q.data.transform(Matrix.Translation((L+31, 0, 3.7))@Matrix.Rotation(2*pi*i/24, 4, 'Y'))
bool_(ks, rr); glatt(ks, 28); teile.append(ks)
# Teilstriche: 1 mm auf der Schiene, Nonius auf der Schräge; bewusst ohne Ziffern
v, f = [], []


def tick(x, y0, y1, z0, z1, b=.085):
    k = len(v); v.extend([(x-b, y0, z0), (x+b, y0, z0), (x+b, y1, z1), (x-b, y1, z1)]); f.append((k, k+1, k+2, k+3))


for i in range(0, 126):
    if L-2.4 < i+2 and i+2 < L+7 or L+40 < i+2 < L+44.2: continue
    tick(i+2, .25 if i+2 < L else 1.25, 7.2 if i % 10 == 0 else 5.9 if i % 5 == 0 else 4.7, 3.815, 3.815)
for i in range(0, 21):
    y1 = 1.05; y0 = -.75 if i % 5 else -1.6
    zz = lambda y: 3.85+(1.2-y)/(1.2+2.6)*(9-3.85)+.02
    tick(L+9.5+i*1.45, y0, y1, zz(y0), zz(y1))
tk = netz('striche', v, f, strich); teile.append(tk)
z = zylinder()
gz = gruppe('z', z); gz.rotation_euler.x = radians(-90+10.3); aufsetzen(gz); gz.location.x = 35.55; gz.location.y = -13.0
gm = gruppe('ms', teile); bpy.context.view_layer.update()
gg = gruppe('dreh', [gm, gz]); gg.rotation_euler.z = radians(24); bpy.context.view_layer.update()
ziel = gg.matrix_world@Vector((59, -4, 4))
studio_weiss(ziel, 1.3, oben=1.5, links=3.4, rechts=1.2, hinten=2.0)
kamera(tuple(ziel+Vector((-40, -210, 470))), ziel, 116, blende=22)
einpassen(1, .10)
rendern('p04', br, br, pr, look=LOOK, belichtung=.55)
