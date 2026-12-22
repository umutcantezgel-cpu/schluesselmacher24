"""P02: Vorhängeschloss aus Stahl mit eingesetztem Halbzylinder, liegt auf dem Rücken, daneben ein Schlüssel, 4:3"""
from vorhang import *
br = argument(1, 640); pr = argument(2, 32)
s = neu()
t = stahlschloss()+halbzylinder_im_schloss()
g = gruppe('schloss', t); g.rotation_euler = (radians(-90), 0, 0)
gg = gruppe('dreh', []); g.parent = gg; gg.rotation_euler.z = radians(52); bpy.context.view_layer.update(); aufsetzen(gg)
k = schluessel(m_schluessel()); e = gruppe('k', [k]); k.rotation_euler = (radians(90), 0, 0)
e.rotation_euler.z = radians(-20); e.location = (27, -46, 0); aufsetzen(e)
ziel = (-7, 4, 8)
studio_weiss(ziel, 1.2)
kamera((-30, -400, 290), ziel, 101, blende=16, fokus=(0, -10, 15))
einpassen(4/3, .10)
rendern('p02', br, round(br*3/4), pr, look=LOOK, belichtung=.65)
