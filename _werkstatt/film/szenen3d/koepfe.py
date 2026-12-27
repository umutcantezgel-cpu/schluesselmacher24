"""Kopfbilder für Übersichtsseiten (A-197): ein Querriegelschloss auf der Haustür, eine Tischglocke auf dem Tresen.
Links bleibt die halbe Breite ruhig für die Überschrift; am Telefon zeigt die Seite die rechte Hälfte als Streifen. Maß: 1 Einheit = 10 mm."""
import math
import bau, foto
from bau import abzug, gruppe, quader, zyl, dreh, kamera, blick
from foto import studio, softbox, flach, rund, Point, Polygon, unary_union, box, schluessel
from brett import schrift, tinte
from tueren import rohr


def querriegel(M, hoch):
    """Innen auf der nachtblauen Tür: Kasten mit Zylinder, Riegelstange aus geschliffenem Stahl, Schließkasten an der Zarge."""
    X = 7.0      # Mitte des Kastens
    studio('studio_small_09', 0, .42); softbox((-20, -36, 30), (0, 0, 0), 19000, 18, 15, verlauf='schraeg'); softbox((44, -30, -6), (4, 0, 0), 3800, 4, 26, farbe=(1, .80, .56)); softbox((-16, -72, -6), (4, 0, 0), 9000, 54, 22, verlauf='schraeg')
    tuer = foto.lack('nacht', (.009, .021, .068), .36, welle=.06, kante=.05, klar=.30); zarge = foto.lack('zarge', (.007, .016, .052), .42, welle=.05, kante=.05, klar=.2)
    stange = foto.metall('stange', (.62, .625, .63), .24, schliff='X', fein=1.6, kante=.03, finger=.04, kratzer=.30, wolke=.06); edel = foto.metall('edel', (.60, .605, .61), .30, schliff='X', fein=1.8, kante=.03, finger=.05, kratzer=.2, wolke=.06)
    blatt = quader('blatt', -9, 90, 0, 4, -60, 60, tuer, .12)
    for z in (-13, 13): abzug(blatt, quader('f', -12, 95, -.2, .16, z - .12, z + .12, tuer))
    quader('zarge', -22, -9.5, -.9, 4, -60, 60, zarge, .15); quader('wand', -120, -22, -.2, 4, -60, 60, foto.scanstoff('putz', 'Concrete034', .0247, ton=(.014, .024, .062), hell=1.6, tiefe=.8, abstand=.12))
    # Schließkasten an der Zarge: Bügel mit zwei Innensechskantschrauben
    form = rund(8.4, 9.4, .9, -14.9, 0, 16)
    quader('sk1', -18.3, -11.5, -4.1, -.9, -3.3, 3.3, edel, .28); flach('sk2', form, -1.35, -.9, edel, .08, 4)
    for z in (-3.95, 3.95): schraube((-14.9, -1.35, z), M)
    # Stange und Kasten
    quader('st', -16.5, 90, -3.05, -1.85, -2.25, 2.25, stange, .10)
    kasten = foto.metall('kasten', (.17, .178, .19), .36, schliff='X', fein=1.4, finger=.08, kratzer=.12, kante=.05, wolke=.08); loch = unary_union([Point(X, 1.2).buffer(.90, quad_segs=32), box(X - .54, -1.25, X + .54, 1.2), Point(X, -1.25).buffer(.54, quad_segs=24)])
    k = flach('kasten', rund(17.5, 12.6, 1.5, X, 0, 24), -4.7, 0, kasten, .36, 6); abzug(k, flach('loch', loch, -9, -3.4, M['schacht'])); r = flach('ros', rund(3.5, 6.2, 1.70, X, -.1, 32).difference(loch), -4.98, -4.70, edel, .10, 5)
    for x in (X - 6.8, X + 6.8):
        for z in (-4.5, 4.5): schraube((x, -4.7, z), M, .36)
    # Zylinder und Schlüssel, halb gedreht, mit Ring und zweitem Schlüssel
    h = bau.halbzylinder('zz', {**M, 'nickel_glatt': M['nickel_rein']}, 3.1, -1); z = gruppe('zyl', *h); s = schluessel('key', M); s.location = (-3.12, 0, 0); d = gruppe('dreher', s, h[1]); d.parent = z; z.rotation_euler = (0, 0, math.pi / 2); z.location = (X, -1.98, 1.2)
    ring = bau.dreh('ring', [(1.45 + .085 * math.cos(math.tau * i / 14), .085 * math.sin(math.tau * i / 14)) for i in range(15)], M['nickel_rein'], n=120); ring.rotation_euler = (math.radians(84), 0, math.radians(8)); ring.location = (X + .05, -7.16, -.12)
    k2 = schluessel('k2', M, tiefen=[bau.TIEFEN[(j * 2 + 1) % 5] for j in range(5)], mat='messing'); a = gruppe('a', k2); k2.location = (-foto.KOPF + .70, 0, 0); a.rotation_euler = (math.radians(12), math.radians(84), math.radians(20)); a.location = (X + .1, -7.2, -1.50)
    cam = kamera(76, 11); cam.data.shift_x = -.50

    def pose(q):
        blick(cam, (8, -62, 9), (-3.6, 0, .4), 0, (X, -4.5, 0))
    return dict(pose=pose, mass=dict(quer=(2560, 960)))


def schraube(ort, M, r=.52):
    k = zyl('kopf', r, -.34, 0, M['stahl_dreh'], 'Y', 64, .07); abzug(k, bau.prisma('sk', bau.kreis(r * .52, 6), -1, -.14, M['schacht'], 'Y', glatt=20)); k.location = ort; return k


def empfang(M, hoch):
    """Tischglocke aus Nickel auf geölter Eiche, daneben ein Schlüssel mit Auftragsanhänger."""
    studio('studio_small_09', -30, .62); softbox((-9, -30, 20), (1, 0, 3), 9000, 26, 15, verlauf='schraeg'); softbox((3, 4, 42), (1, 0, 3), 5200, 22, 16); softbox((36, -12, 12), (2, 0, 2), 3000, 4, 20, farbe=(1, .78, .52)); softbox((2, 30, 34), (3, 47, 5), 9000, 14, 8, farbe=(.62, .74, 1), verlauf=False)
    holz = foto.scanstoff('tresen', 'Wood066', (.026, .040, .040), hell=.42, tiefe=.25, abstand=.02, rau=.62); quader('tresen', -160, 160, -16, 40, -4, 0, holz, .35)
    quader('wand', -200, 200, 46, 48, -40, 120, foto.scanstoff('putz', 'Concrete034', .0135, ton=(.016, .029, .076), hell=1.7, tiefe=.9, abstand=.2, rau=1.1))
    # Glocke: Fuß, Schale mit Lippe, Knopf
    sockel = foto.lack('fuss', (.010, .011, .013), .22, welle=.02, kante=.03, klar=.7); chrom = foto.metall('glocke', (.77, .745, .70), .055, finger=.14, kratzer=.16, wolke=.05, kante=0)
    fuss = dreh('fuss', [(0, 0), (4.55, 0), (4.72, .10), (4.74, .34), (4.60, .58), (4.20, .74), (3.2, .95), (.9, 1.12), (.9, 1.35), (0, 1.35)], sockel, n=192, glatt=50)
    aussen = [(4.10 * math.cos(t) ** .82, 1.38 + 3.05 * math.sin(t) ** .96) for t in [math.pi / 2 * i / 40 for i in range(41)]]; aussen[-1] = (.30, aussen[-2][1] + .012)
    innen = [(max(r - .13, .30), z - .11) for r, z in aussen[::-1]]; schale = dreh('schale', [(4.10, 1.30), (4.26, 1.26), (4.33, 1.33), (4.27, 1.42)] + aussen[1:] + innen[:-1] + [(3.96, 1.30), (4.10, 1.30)], chrom, n=256, glatt=60)
    mutter = dreh('hals', [(0, 4.30), (.62, 4.30), (.62, 4.42), (.46, 4.58), (.30, 4.62), (.30, 5.05), (0, 5.05)], M['messing'], n=96, glatt=40)
    knopf = dreh('knopf', [(0, 4.92), (.52, 4.92), (.72, 4.99), (.80, 5.14), (.74, 5.33), (.50, 5.50), (.24, 5.57), (0, 5.59)], chrom, n=96, glatt=60)
    g = gruppe('glocke', fuss, schale, mutter, knopf); g.scale = (1.15,) * 3
    # Schlüssel und Anhänger liegen flach auf dem Holz
    k = schluessel('k', M); kg = gruppe('kg', k); k.rotation_euler = (math.pi / 2, 0, 0); kg.location = (6.9, -4.6, .14); kg.rotation_euler = (0, 0, math.radians(-16))
    kraft = foto.scanstoff('kraft', 'Paper006', .22, hell=1.0, tiefe=.35, abstand=.01); druck = tinte()
    f = Polygon([(-1.55, -3.0), (1.55, -3.0), (1.55, 1.75), (.85, 2.65), (-.85, 2.65), (-1.55, 1.75)]); loch = Point(0, 2.02).buffer(.17, quad_segs=24); blatt = flach('blatt', f.difference(loch), -.030, .030, kraft, .004, 1)
    oese = bau.dreh('oese', [(.17, -.03), (.24, -.045), (.27, -.03), (.27, .03), (.17, .03)], M['messing'], n=64); oese.rotation_euler = (math.pi / 2, 0, 0); oese.location = (0, -.02, 2.02)
    tg = gruppe('tg', blatt, oese, schrift('24', 1.25, druck, (0, -.0305, -.95), .0006, art='sans700.ttf'), quader('z', -1.18, 1.18, -.0312, -.0300, -2.05, -2.03, druck), quader('z', -1.18, 1.18, -.0312, -.0300, -2.45, -2.43, druck))
    tg.rotation_euler = (-math.pi / 2, 0, 0); t2 = gruppe('t2', tg); t2.location = (6.3, -8.6, .05); t2.rotation_euler = (0, 0, math.radians(104))
    cam = kamera(128, 6.3); cam.data.shift_x = -.52

    def pose(q):
        blick(cam, (-3, -56, 13.5), (.2, 0, 3.0), 0, (0, -4.6, 3))
    return dict(pose=pose, mass=dict(quer=(2560, 960)))


KOEPFE = dict(kopf_querriegel=querriegel, kopf_empfang=empfang)
