"""M08: zwei leere weiße Karten im Scheckkartenformat neben einem Hausschlüssel, 4:3."""
from bauteile import *


def karte_plastik(name, mat):
    u = runden([(-42.8, -27, 3.18), (42.8, -27, 3.18), (42.8, 27, 3.18), (-42.8, 27, 3.18)], 5)
    o = platte(name, u, 0, 0.78)
    glatt(o)
    o.data.materials.append(mat)
    return o


if __name__ == "__main__":
    modus = argumente()
    neu()
    weiss = kunststoff("karte", (.86, .86, .855), rau=.40, korn=.30, kornskala=110, kante=.2, glanz=.5)
    a = karte_plastik("a", weiss); a.location = (-4.62, 1.75, 0); a.rotation_euler = (0, 0, math.radians(5)); liegt_auf(a)
    b = karte_plastik("b", weiss); b.location = (4.72, 2.35, 0); b.rotation_euler = (0, 0, math.radians(-3)); liegt_auf(b)
    o = schluessel("schluessel", bart=[1.8, 3.2, 2.4, 1.2, 2.8], laenge=31, form="rund")
    o.data.materials.append(metall("nickel", NICKEL, rau=0.24, feld_z=(2.08, 2.28), kante=.22, welle=.02))
    o.data.materials.append(metall("schnitt", NEUSILBER, rau=0.25, fraes=True)); bart_material(o)
    o.location = (.9, -3.35, 0); o.rotation_euler = (0, 0, math.radians(-12)); liegt_auf(o)
    # ruhiges, geweißtes Holz: weite Ringe, wenig Kontrast
    ebene("tisch", (160, 110), holz("graues Holz", hell=(.47, .485, .50), dunkel=(.40, .415, .435), pore=(.17, .175, .185),
                                    saat=58.0, brett=13.5, porenstaerke=1.0, ring=.26, kern=(-5.0, -34.0), rau=.46))
    umgebung([(-90, 20, 50, 36, 1.0, 22)], decke=.16, horizont=.13, boden=.12)
    karte((-3, 16, 34), (0, 0, 0), (64, 44), [(0, 1.7), (.28, 1.9), (.45, 1.0), (.58, .35), (.68, .8), (.80, .3), (1, .5)], rollen=-25)
    flaechenlicht((-31, 19, 21), (1, 0, 0), (9, 9), 7600, (1, .97, .925))
    kamera((0, -26, 39), (0, -.2, 0), 81, blende=11, schaerfe=(0, -.6, .1))
    B = {"probe": ("m08", 640, 480, 32), "detail": ("m08d", 1600, 1200, 64), "fertig": ("M08", 1440, 1080, 96)}[modus]
    ausgabe(*B, look="AgX - High Contrast", belichtung=.5, ordner="fertig" if modus == "fertig" else "probe", feld=(.35, .85, .1, .55) if modus == "detail" else None)
