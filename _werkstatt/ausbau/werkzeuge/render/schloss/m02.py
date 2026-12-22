"""M02: Briefkastenschloss mit Hebel, daneben der Schlüssel, 1:1"""
from hebel import *
br = argument(1, 640); pr = argument(2, 32)
s = neu()
t = hebelzylinder(h_winkel=94.5)
g = gruppe('schloss', t); g.rotation_euler = (0, 0, radians(0)); aufsetzen(g)
k = schluessel(m_schluessel(), kopf='eckig', reide=10.5, **KLEIN); gk = gruppe('k', [k]); k.rotation_euler = (radians(90), 0, 0)
gk.rotation_euler.z = radians(-26); gk.location = (-6, -44, 0); aufsetzen(gk)
ziel = (6, -19, 4)
studio_weiss(ziel, .8)
kamera((-190, -190, 150), ziel, 118, blende=16, fokus=(0, -12, 8))
einpassen(1, .10)
rendern('m02', br, br, pr, look=LOOK, belichtung=.65)
