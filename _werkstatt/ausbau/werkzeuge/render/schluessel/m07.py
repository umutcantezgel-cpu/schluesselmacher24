"""M07: Smartphone steht quer in einem schlichten Block vor der Spitze eines Hausschlüssels, 4:3.
Das Bild auf dem Schirm ist die wirkliche Sicht der Linse auf die Schlüsselspitze (eigener Render)."""
from bauteile import *

modus = argumente()
neu()
LINSE = Vector((6.0, 1.0, 2.25))
SPITZE_Y = 5.2


def quader(name, x0, x1, y0, y1, z1, mat, fase=1.2, drehung=0.0):
    u = runden([(x0, y0, fase), (x1, y0, fase), (x1, y1, fase), (x0, y1, fase)], 10)
    o = platte(name, u, 0, z1)
    entartet(o); glatt(o); o.data.materials.clear(); o.data.materials.append(mat)
    return o


def smartphone(rahmen, glas, schirm):
    """Quer, Schirm nach -y; steht mit der langen Kante unten. Maße 148 x 71,5 x 8 mm."""
    b, h, d = 148.0, 71.5, 8.0
    u = runden([(-b / 2, 0, 9.5), (b / 2, 0, 9.5), (b / 2, h, 9.5), (-b / 2, h, 9.5)], 4)
    r = 1.7
    ringe = []
    for i in range(9):
        w = math.pi / 2 * i / 8
        ringe.append([(x, r * (1 - math.sin(w)), z) for x, z in einwaerts(u, r * (1 - math.cos(w)))])
    ringe = [ringe[8 - i] for i in range(9)]
    for i in range(9):
        w = math.pi / 2 * i / 8
        ringe.append([(x, d - r * (1 - math.sin(w)), z) for x, z in einwaerts(u, r * (1 - math.cos(w)))])
    koerper = loft("rahmen", ringe)
    entartet(koerper); glatt(koerper, 40); koerper.data.materials.append(rahmen)
    # Frontglas: hauchdünn vor dem Rahmen, fast randvoll
    g = einwaerts(u, 1.75)
    front = loft("glas", [[(x, 0.05, z) for x, z in g], [(x, -.10, z) for x, z in g], [(x, -.22, z) for x, z in einwaerts(g, .18)]])
    entartet(front); glatt(front, 60); front.data.materials.append(glas)
    # Bildfläche
    s = einwaerts(u, 4.0)
    me = netz("schirm", [(x, -.235, z) for x, z in s], [tuple(range(len(s)))])
    uv = me.data.uv_layers.new(name="uv")
    x0, x1 = min(p[0] for p in s), max(p[0] for p in s)
    z0, z1 = min(p[1] for p in s), max(p[1] for p in s)
    for l in me.data.loops:
        c = me.data.vertices[l.vertex_index].co / MM
        uv.data[l.index].uv = ((c.x - x0) / (x1 - x0), (c.z - z0) / (z1 - z0))
    if me.data.polygons[0].normal.y > 0:
        me.data.flip_normals()
    me.data.materials.append(schirm)
    # Seitentasten auf der oberen Längskante
    tasten = []
    for xa, xb in ((18, 29), (35, 46)):
        k = loft("taste", [[(x, y, z) for x, y in runden([(xa, 2.9, 1.0), (xb, 2.9, 1.0), (xb, 5.1, 1.0), (xa, 5.1, 1.0)], 15)] for z in (h - .3, h + .32)])
        glatt(k, 40); k.data.materials.append(rahmen); tasten.append(k)
    griff = bpy.data.objects.new("telefon", None); bpy.context.collection.objects.link(griff)
    for o in [koerper, front, me] + tasten:
        o.parent = griff
    return griff, (x1 - x0) / (z1 - z0)


# ---- Schlüssel auf seinem Block
eiche = holz("eiche", hell=(.86, .72, .54), dunkel=(.66, .50, .335), pore=(.27, .17, .095), ring=.21, kern=(-2.0, -6.0), saat=11.0, unruhe=.16)
HOEHE = 21.2
key = schluessel("schluessel", bart=[2.2, 3.2, 1.4, 2.8, 1.9], laenge=31, form="rund")
key.data.materials.append(metall("nickel", NICKEL, rau=.23, feld_z=(2.08, 2.28), kante=.18, welle=.02))
key.data.materials.append(metall("schnitt", NEUSILBER, rau=.24, fraes=True)); bart_material(key)
key.rotation_euler = (math.pi, 0, 0)
key.rotation_euler = (Matrix.Rotation(math.radians(-90), 4, "Z") @ Matrix.Rotation(math.pi, 4, "X")).to_euler()
key.location = (LINSE.x, SPITZE_Y + 3.1, 0)
liegt_auf(key, HOEHE * MM)
quader("schluesselblock", 38, 82, SPITZE_Y / MM + 11, SPITZE_Y / MM + 70, HOEHE, eiche)
ebene("papier", (400, 400), papier("papier", (.70, .71, .715)))

umgebung([(-75, 25, 60, 45, 1.8, 25), (170, 25, 60, 40, .8, 25)], decke=.26, horizont=.20, boden=.2)
flaechenlicht((-30, -14, 32), (4, 3, 2), (12, 12), 8600, (1, .975, .94))
karte((6, 22, 26), (6, 6, 2), (40, 26), [(0, .7), (.4, .85), (.6, .32), (1, .35)])

# ---- 1. Sicht der Linse
if modus != "nochmal":
    kamera(LINSE, (LINSE.x, 20, LINSE.z), 62, blende=20, schaerfe=(LINSE.x, SPITZE_Y + .12, LINSE.z))
    # Raumwand hinter dem Aufbau: nur die Linse sieht sie, die Hauptkamera blickt nach unten
    wand = ebene("wand", (300, 200), papier("wandfarbe", (.115, .13, .145)))
    wand.rotation_euler = (math.radians(90), 0, 0); wand.location = (0, 70, 60)
    sicht = ausgabe("m07_sicht", 860, 390, 64, look=None, exr=True)
    bpy.data.objects.remove(wand, do_unlink=True)
else:
    sicht = os.path.join(WURZEL, "probe", "m07_sicht.exr")

# ---- 2. Telefon im Block
rahmen = metall("rahmen", (.030, .031, .033), rau=.36, buerste=.25, kante=.2, kratzer=.15)
glas = Knoten("glas"); glas.bsdf.inputs["Base Color"].default_value = (.004, .004, .005, 1); glas.bsdf.inputs["Roughness"].default_value = .04
schirm = Knoten("schirm")
tex = schirm.neu("ShaderNodeTexImage"); tex.image = bpy.data.images.load(sicht); tex.image.colorspace_settings.name = "Linear Rec.709"
schirm.bsdf.inputs["Base Color"].default_value = (.004, .004, .005, 1); schirm.bsdf.inputs["Roughness"].default_value = .04
schirm.setz(schirm.bsdf.inputs["Emission Color"], tex.outputs[0]); schirm.bsdf.inputs["Emission Strength"].default_value = .95
tel, seiten = smartphone(rahmen, glas.mat, schirm.mat)
print("Schirm-Seitenverhältnis", round(seiten, 3))
tel.location = (0, 0, .8)
halter = quader("halter", -52, 31, -13, 21, 17, eiche)
schneiden(halter, platte("schlitz", [(-60, -.35), (60, -.35), (60, 8.35), (-60, 8.35)], 7.9, 40))
glatt(halter); halter.data.materials.clear(); halter.data.polygons.foreach_set("material_index", [0] * len(halter.data.polygons)); halter.data.materials.append(eiche)

bpy.data.objects.remove(bpy.context.scene.camera, do_unlink=True)
kamera((33, -36, 25), (2.05, 2.3, 2.95), 86, blende=11, schaerfe=(5.0, 2.0, 3.0))
B = {"probe": ("m07", 640, 480, 32), "nochmal": ("m07", 640, 480, 32), "detail": ("m07d", 1600, 1200, 64), "fertig": ("M07", 1440, 1080, 96)}[modus]
ausgabe(*B, look="AgX - High Contrast", belichtung=.5, ordner="fertig" if modus == "fertig" else "probe",
        feld=(.45, .98, .3, .8) if modus == "detail" else None)
