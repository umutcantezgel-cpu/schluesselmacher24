"""M09 und M10: derselbe Funkschlüssel mit festem Bart, Seite 1 mit glatten Tasten und gewendet, 4:3.
Aufruf: funk.py m09|m10 probe|detail|fertig"""
from bauteile import *


def funkschluessel(gummi, schale, stahl, naht):
    """Kopf links, Bart nach +x. Eigene, allgemein gehaltene Form: längliche Schale, drei runde Tasten in Reihe."""
    teile = []
    # Umriss der Schale: vorn schmaler, hinten breiter mit weichen Ecken
    u = runden([(-62, -14.6, 11.5), (-62, 14.6, 11.5), (-30, 17.2, 60), (-2.0, 13.0, 10), (0, 0, 60), (-2.0, -13.0, 10), (-30, -17.2, 60)], 3)
    u = ccw(u)
    H = 11.0
    def profil(rand, hoehe, z0, n=10, p=2.4):
        """Querschnitt als Superellipse: flache Mitte, weiche Schulter."""
        aus = []
        for i in range(n + 1):
            w = math.pi / 2 * i / n
            e = rand * (1 - math.cos(w) ** (2 / p))
            aus.append((e, z0 + hoehe * math.sin(w) ** (2 / p)))
        return aus
    mitte = 5.2
    oben = [[(x, y, z) for x, y in einwaerts(u, e)] for e, z in profil(6.0, H - mitte, mitte)]
    unten = [[(x, y, z) for x, y in einwaerts(u, e)] for e, z in profil(5.0, mitte - .2, 0)]
    unten = [[(x, y, mitte - .2 - (z)) for x, y, z in r] for r in unten][::-1]
    o_oben = loft("oberschale", oben)
    o_unten = loft("unterschale", unten)
    # schmale Nut zwischen den Schalen, dahinter ein dunkler Kern
    kern = platte("kern", einwaerts(u, .45), mitte - .5, mitte + .3)
    # Öse: Durchbruch am hinteren Ende
    for t in (o_oben, o_unten, kern):
        w = platte("oese", langloch(-56.6, 0, 4.4, 11.0), -3, H + 3)
        schneiden(t, w)
    def rille(ziel, form, z0, z1, breite=.42):
        """schmale Fuge entlang einer Form"""
        w = platte("rille", form(0), z0, z1)
        schneiden(w, platte("rillenkern", form(-breite), z0 - 1, z1 + 1))
        schneiden(ziel, w)
    # Fuge um das Tastenfeld, auf der Rückseite Fuge des Batteriedeckels
    rille(o_oben, lambda d: langloch(-28.6, 0, 45.6 + 2 * d, 17.2 + 2 * d, 36), H - .55, H + 3)
    rille(o_unten, lambda d: runden([(-48 - d, -9.6 - d, 5 + d), (-12 + d, -9.6 - d, 5 + d), (-12 + d, 9.6 + d, 5 + d), (-48 - d, 9.6 + d, 5 + d)], 8), -3, .5)
    # Tastenmulden und Tasten
    tasten = []
    for x, r in ((-43.4, 5.9), (-28.6, 5.9), (-13.8, 5.9)):
        schneiden(o_oben, platte("mulde", kreis(x, 0, r + .34, 96), H - 1.9, H + 3))
        k = kreis(x, 0, r, 96)
        ringe = [[(a, b, H - 2.0) for a, b in k]]
        for i in range(9):
            w = math.pi / 2 * i / 8
            f = 1 - .15 * (1 - math.cos(w))
            ringe.append([(x + (a - x) * f, b * f, H - .35 + .95 * math.sin(w)) for a, b in k])
        for i in range(1, 8):       # flache Fingermulde
            f = .85 * (1 - i / 8.0)
            ringe.append([(x + (a - x) * f, b * f, H + .60 - .42 * (1 - (f / .85) ** 2)) for a, b in k])
        tasten.append(loft("taste", ringe))
    # Kragen, aus dem der Bart kommt
    kragen = loft("kragen", [[(x0, y, z) for y, z in runden([(-6.6 * f, 5.2 - 2.7 * f, 1.6), (6.6 * f, 5.2 - 2.7 * f, 1.6), (6.6 * f, 5.2 + 2.7 * f, 1.6), (-6.6 * f, 5.2 + 2.7 * f, 1.6)], 12)]
                             for x0, f in ((-5, 1), (2.2, 1), (2.6, .985), (2.9, .95), (3.05, .89))])
    # Bart: feste Klinge, 40 mm, einseitig gefräst, Längsnut auf beiden Seiten
    L, h = 42.0, 4.0
    lin = bart_linie([1.7, .8, 2.3, 1.2, 2.6, 1.6, .9, 2.0], erster=8.2, teilung=3.6, kante=-h, flach=1.1, steigung=1.15)
    p = [(L - 2.2, h, .5), (-3, h, 0), (-3, -h, 0)] + [(x, y, .08) for x, y in lin if x < L - 4] + [(L - 3.6, -h, .4), (L, -1.0, .6), (L, 1.4, .6)]
    d = 2.6
    z = 5.2 - d / 2
    klinge = platte("klinge", runden(p, 4), 0, d)
    schneiden(klinge, nut("n1", .3, 1.9, .85, 5.5, L + 3, True, d))
    schneiden(klinge, nut("n2", .1, 1.7, .85, 5.5, L + 3, False, d))
    for v in klinge.data.vertices:
        v.co.z += z * MM
    entartet(klinge)
    klinge["laenge"] = L; klinge["bartende"] = 99
    for t, m in [(o_oben, schale), (o_unten, schale), (kern, naht), (kragen, schale)] + [(t, gummi) for t in tasten]:
        entartet(t)
        glatt(t, 32)
        t.data.polygons.foreach_set("use_smooth", [True] * len(t.data.polygons)) if t in tasten else None
        t.data.materials.clear(); t.data.polygons.foreach_set("material_index", [0] * len(t.data.polygons)); t.data.materials.append(m)
        teile.append(t)
    glatt(klinge)
    klinge.data.materials.clear(); klinge.data.polygons.foreach_set("material_index", [0] * len(klinge.data.polygons))
    klinge.data.materials.append(stahl[0]); klinge.data.materials.append(stahl[1])
    n = 0
    for f in klinge.data.polygons:
        c = f.center / MM
        if abs(f.normal.z) < .15 and 3 < c.x < L - 5 and -h + .03 < c.y < .5 and f.normal.y < .1:
            f.material_index = 1; n += 1
    teile.append(klinge)
    griff = bpy.data.objects.new("funk", None); bpy.context.collection.objects.link(griff)
    for t in teile:
        t.parent = griff
    return griff, teile


def auflegen(griff, teile):
    """Der Schlüssel liegt mit der Schale (Seite 2) oder den Tasten (Seite 1) flach auf, der Bart bleibt frei."""
    bpy.context.view_layer.update()
    griff.location.z -= min((t.matrix_world @ v.co).z for t in teile for v in t.data.vertices)
    bpy.context.view_layer.update()


if __name__ == "__main__":
    motiv = sys.argv[1]
    modus = sys.argv[2] if len(sys.argv) > 2 else "probe"
    neu()
    gummi = kunststoff("gummi", (.040, .040, .042), rau=.55, korn=.5, kornskala=120, kante=.2, glanz=.4)
    schale = kunststoff("schale", (.017, .017, .018), rau=.40, korn=1.0, kornskala=85, kante=.25, glanz=.5)
    naht = kunststoff("naht", (.006, .006, .006), rau=.5, korn=.3, kante=.15, glanz=.4)
    stahl = (metall("stahl", STAHL, rau=.25, kante=.16, welle=.02), metall("fraes", STAHL, rau=.23, fraes=True))
    g, teile = funkschluessel(gummi, schale, stahl, naht)
    if motiv == "m10":
        g.rotation_euler = (math.pi, 0, 0)      # um die Längsachse gewendet: Lage bleibt, Bart spiegelt sich
    g.location = (1.0, 0, 0)
    auflegen(g, teile)
    ebene("papier", (60, 45), papier("papier", (.70, .71, .715)))
    umgebung([(-80, 24, 50, 38, 5.0, 22), (75, 18, 40, 24, 1.2, 22)], decke=.34, horizont=.24, boden=.2)
    karte((-8, 8, 40), (0, 0, 0), (60, 44), [(0, 1.2), (.28, 2.4), (.44, 1.7), (.58, 1.0), (.67, .28), (.78, .35), (.9, 1.0), (1, .4)], rollen=-28)
    flaechenlicht((-34, 26, 26), (0, 0, 0), (12, 12), 9000, (1, .98, .955))
    kamera((0, 0, 44), (0, .001, 0), 100, blende=22, schaerfe=(0, 0, .8))
    B = {"probe": (motiv, 640, 480, 32), "detail": (motiv + "d", 1600, 1200, 64), "fertig": (motiv.upper(), 1440, 1080, 96)}[modus]
    ausgabe(*B, look="AgX - Medium High Contrast", belichtung=.45, ordner="fertig" if modus == "fertig" else "probe",
            feld=(.32, .86, .32, .66) if modus == "detail" else None)
