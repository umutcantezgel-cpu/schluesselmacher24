"""P03: zwei neue Stulpschrauben neben einem Profilzylinder, 4:3"""
from studio import *
br = argument(1, 640); pr = argument(2, 32)
s = neu()
g = gruppe('z', zylinder()); g.rotation_euler.z = radians(20); aufsetzen(g)
for i in (0, 1):
    e = gruppe('s%d' % i, stulpschraube(45)); e.rotation_euler = Matrix.Rotation(radians(20), 3, 'Z').to_4x4().to_3x3().__matmul__(Matrix.Rotation(radians(2.75), 3, 'Y')@Matrix.Rotation(radians(20+50*i), 3, 'X')).to_euler() 
    e.location = (-8+i*6.0, -27-i*14, 0); aufsetzen(e)
ziel = (0, -9, 9)
studio_weiss(ziel, 1.1)
kamera((-95, -330, 215), ziel, 112, blende=16, fokus=(-5, -20, 8))
einpassen(4/3, .10)
rendern('p03', br, round(br*3/4), pr, look=LOOK, belichtung=.65)
