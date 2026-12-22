"""Z04: sieben Schlüssel in drei Reihen (1, 2, 4) auf Schiefer, 4:3."""
from bauteile import *

modus = argumente()
neu()
nickel = metall("nickel", NICKEL, rau=0.22, feld_z=(2.08, 2.28), kante=.28, welle=.035)
schnitt = metall("schnitt", tuple(c * 1.04 for c in NEUSILBER), rau=0.25, fraes=True)
# Reihe: (Kopfmaß, y der Schulter, [(x, Einschnitte)]); jeder mittlere Schlüssel steht über seinen zwei unteren
REIHEN = [
    (1.24, 6.45, [(0, [1.0, 1.4, 1.0, 1.8, 1.4])]),
    (1.03, -.45, [(-6.6, [1.4, 2.6, 1.0, 2.2, 1.8]), (6.6, [2.2, 1.4, 3.0, 1.4, 2.2])]),
    (.86, -7.05, [(-9.9, [2.2, 3.4, 1.8, 2.6, 1.4]), (-3.3, [1.4, 2.6, 3.4, 1.8, 2.8]), (3.3, [3.0, 1.8, 2.6, 3.4, 1.8]), (9.9, [2.6, 3.2, 1.4, 2.2, 3.0])]),
]
kipp = [(.5, -.4), (-.7, .5), (.6, .6), (-.4, -.6), (.7, .3), (-.5, .7), (.4, -.7)]
dreh = [-.7, .5, -.4, .6, -.5, .3, -.6]
i = 0
for mass, y, reihe in REIHEN:
    for x, b in reihe:
        o = schluessel(f"s{i}", bart=b, laenge=31, form="rund", kopfmass=mass)
        o.data.materials.append(nickel); o.data.materials.append(schnitt)
        bart_material(o)
        o.rotation_euler = (math.radians(kipp[i][0]), math.radians(kipp[i][1]), math.radians(-90 + dreh[i]))
        o.location = (x, y, 0)
        liegt_auf(o)
        i += 1
ebene("schiefer", (90, 70), schiefer("schiefer"))
umgebung([(-60, 25, 60, 36, .9, 25)], decke=.10, horizont=.09, boden=.10)
# Fensterstreifen dicht über den Schlüsseln: jeder Schlüssel zeigt einen Verlauf statt einer grauen Fläche
hell = [1.25, .22, 1.05, .16, .85, .14, .7, .12]
karte((0, 2, 30), (0, 0, 0), (84, 84), [((i + .5) / 10, hell[i % 8] * 1.12) for i in range(10)], rollen=-32)
flaechenlicht((-52, 42, 40), (0, 0, 0), (12, 12), 17000, (1, .965, .92))
kamera((0, -6.6, 81.5), (0, -.1, 0), 100)
B = {"probe": ("z04", 640, 480, 32), "detail": ("z04d", 1600, 1200, 64), "fertig": ("Z04", 1440, 1080, 96)}[modus]
ausgabe(*B, look="AgX - High Contrast", belichtung=.3, ordner="fertig" if modus == "fertig" else "probe", feld=(.40, .80, .30, .97) if modus == "detail" else None)
