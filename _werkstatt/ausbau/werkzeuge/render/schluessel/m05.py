"""M05: Schlüsselkopf nah auf heller Eiche, glatte leere Fläche am Kopf, 4:3."""
from bauteile import *

modus = argumente()
neu()
o = schluessel("schluessel", bart=[2.2, 3.4, 1.4, 2.8, 1.9], laenge=31, form="eckig")
o.data.materials.append(metall("nickel", NICKEL, rau=0.25, feld_z=(2.08, 2.28), kante=.11, welle=.02, fasenproben=12))
o.data.materials.append(metall("messing", MESSING, rau=0.24, fraes=True))
print("Bartflächen", bart_material(o))
o.rotation_euler = (0, 0, math.radians(-16))
o.location = (-0.05, 0.12, 0)
liegt_auf(o)
ebene("tisch", (120, 80), holz("eiche", hell=(.86, .72, .54), dunkel=(.66, .50, .335), pore=(.27, .17, .095), ring=.21, kern=(-7.0, -10.0), saat=11.0))

umgebung([(-90, 18, 50, 36, 1.2, 25)], decke=.12, horizont=.12, boden=.15)
karte((-2.0, 9, 24), (0, 0, 0), (34, 24), [(0, .4), (.24, .7), (.36, 1.2), (.45, 1.05), (.53, .30), (.62, .22), (.70, .6), (.80, .25), (1, .5)], rollen=-22)
flaechenlicht((-30, 15, 20), (0, 0, 0), (9, 9), 6400, (1, .97, .93))
ziel = (0.1, -0.02, 0.1)
kamera((0.1, -6.2, 18.0), ziel, 100, blende=18, schaerfe=(0.1, -.1, .2))
B = {"probe": ("m05", 640, 480, 32), "detail": ("m05d", 1600, 1200, 64), "fertig": ("M05", 1440, 1080, 96)}[modus]
ausgabe(*B, look="AgX - High Contrast", belichtung=.22, ordner="fertig" if modus == "fertig" else "probe", feld=(.30, .5, .38, .75) if modus == "detail" else None)
if modus == "fertig":
    from bpy_extras.object_utils import world_to_camera_view as w2c
    p = o.matrix_world @ Vector((-1.25, 0, .23))
    c = w2c(bpy.context.scene, bpy.context.scene.camera, p)
    print("RING", round(c.x * 100, 1), round((1 - c.y) * 100, 1))
