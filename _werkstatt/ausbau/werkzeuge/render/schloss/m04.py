"""M04: Zylinderschloss für den Spind mit kleinem Hebel, daneben ein Schlüssel mit rundem Kopf, 1:1"""
from hebel import *
br = argument(1, 560); pr = argument(2, 32)
s = neu()
t = hebelzylinder(r_flansch=11.0, d_flansch=2.2, r_g=8.9, lang=24, flach=7.6, x_mutter=3.2, hebel=(25, 15, 2.0), h_winkel=-98, m_k=metall('spind_nickel', NICKEL, .16, .05, 'n', .0015, 0, .8, .10), kegel=False)
g = gruppe('schloss', t); g.rotation_euler.z = radians(136); aufsetzen(g)
k = schluessel(m_schluessel(), kopf='kreis', reide=9.8, **KLEIN); gk = gruppe('k', [k]); k.rotation_euler = (radians(90), 0, 0)
gk.rotation_euler.z = radians(-8); gk.location = (4, -38, 0); aufsetzen(gk)
ziel = (-3, -13, 4)
studio_weiss(ziel, .8, seite=1)
kamera((20, -265, 150), ziel, 122, blende=16, fokus=(-1, -8, 8))
einpassen(1, .10)
rendern('m04', br, br, pr, look=LOOK, belichtung=.65)
