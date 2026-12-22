"""M01: vernickelter Profilzylinder, Hausschlüssel halb eingesteckt, 1:1"""
from studio import *
br = argument(1, 640); pr = argument(2, 32)
s = neu()
z = zylinder(kanal=(True, True))
k = schluessel(m_schluessel()); k.location = (-35.55-14.2, 0, 0)
g = gruppe('g', z+[k]); g.rotation_euler.z = radians(0); aufsetzen(g)
ziel = (-19, 0, 14.5)
studio_weiss(ziel, 1.0)
kamera((-300, -290, 165), ziel, 120, blende=16, fokus=(-36, -5, 20))
einpassen(1, .10)
rendern('m01', br, br, pr, look=LOOK, belichtung=.65)
