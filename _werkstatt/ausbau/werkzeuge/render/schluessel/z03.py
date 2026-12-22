"""Z03: einzelner Rohling ohne Bart auf reinem Weiß, 16:9."""
from bauteile import *

modus = argumente()
neu()
o = schluessel("rohling", bart=None, laenge=32, form="rund")
o.data.materials.append(metall("nickel", NICKEL, rau=0.27, feld_z=(2.08, 2.28)))
o.rotation_euler = (0, 0, math.radians(-14))
o.location = (-0.25, 0.05, 0)
liegt_auf(o)

bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0))
g = bpy.context.object
g.is_shadow_catcher = True
m = bpy.data.materials.new("grund"); m.use_nodes = True
m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.9, .9, .9, 1)
m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 1
g.data.materials.append(m)

umgebung([(-80, 25, 40, 40, .7, 20), (100, 20, 30, 30, .5, 18)], decke=.22, horizont=.20, boden=.8)
# Spiegelung der Deckfläche liegt bei y 11..17 in 20 cm Höhe: dort hell nach dunkel
karte((0, 15, 20), (0, 0, 0), (30, 16), [(0, 1.5), (.36, 1.55), (.50, .95), (.63, .52), (.78, .9), (1, 1.2)])
karte((-20, 2, 13), (0, 0, 0), (16, 16), [(0, 1.6), (1, 1.6)])
flaechenlicht((-15, 14, 26), (0, 0, 0), (14, 10), 520, sichtbar=False)
kamera((0, -17, 24), (0, -.05, 0.05), 122)
if modus == "probe":
    e = ausgabe("z03", 688, 387, 32, transparent=True, look=None, exr=True)
    auf_weiss(e, os.path.join(WURZEL, "probe", "z03.png"), schatten=1.9)
elif modus == "detail":
    e = ausgabe("z03d", 1536, 864, 64, transparent=True, look=None, exr=True, feld=(.1, .55, .3, .85))
    auf_weiss(e, os.path.join(WURZEL, "probe", "z03d.png"), schatten=1.9, rand=.001)
else:
    # "satz": nur neu zusammensetzen, ohne Render
    e = os.path.join(WURZEL, "probe", "z03_end.exr") if modus == "satz" else ausgabe("z03_end", 1536, 864, 128, transparent=True, look=None, exr=True, schwelle=.025)
    auf_weiss(e, os.path.join(WURZEL, "fertig", "Z03.png"), schatten=1.9, belichtung=1.10, kontrast=1.15, versatz=(-5, -48))
