"""M03: Vorhangschloss Messing, geschlossen, zwei gleiche Schlüssel davor, 1:1"""
from vorhang import *
br = argument(1, 560); pr = argument(2, 32)
s = neu()
g = gruppe('schloss', messingschloss()); g.rotation_euler.z = radians(-14); aufsetzen(g)
mk = metall('schluessel_ms', (.87, .66, .32), .22, .10, 'x', .006, .2, .9, .16, farbstreu=.06, laenge=.05)
KL = dict(oben=3.2, unten=-3.2, dicke=1.9, laenge=24.5, stifte=[4.6, 7.6, 10.6, 13.6, 16.6], kerben=[1.2, 2.2, .9, 2.0, 1.4], flach=.4,
          nuten=[(1.0, -.2, .55, 1), (-1.2, -2.2, .5, -1)], hals=4.6, loch=2.4, reide=10.8)
for i, (x, y, w) in enumerate([(-13, -33, 33), (27, -35, 29)]):
    k = schluessel(mk, mk, **KL); e = gruppe('k%d' % i, [k]); k.rotation_euler = (radians(90), 0, 0)
    e.rotation_euler.z = radians(-w); e.location = (x, y, 0); aufsetzen(e)
ziel = (3, -10, 24)
studio_weiss(ziel, 1.0)
kamera((-70, -385, 195), ziel, 118, blende=16, fokus=(0, -10, 20))
einpassen(1, .10)
rendern('m03', br, br, pr, look=LOOK, belichtung=.65)
