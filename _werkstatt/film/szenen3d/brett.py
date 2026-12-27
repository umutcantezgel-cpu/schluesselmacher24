"""Das Schlüsselbrett der Startseite (A-197): sechs Stücke, Haken, Eichenleiste und Putzwand als Studioaufnahmen.
Jedes Stück hängt am Ursprung und wirft seinen echten Schatten auf eine unsichtbare Wand (Schattenfänger)."""
import math, random
import bpy
from mathutils import Vector
import bau, foto
from bau import TAU, abzug, gruppe, quader, zyl, kamera, blick, misch
from foto import *

WAND = .95      # Abstand der Wand hinter dem Aufhängepunkt


def licht_brett():
    """Ein Aufbau für alles am Brett: große Leuchte links oben, warme Kante rechts."""
    studio('studio_small_09', 0, .45)
    softbox((-7, -10, 7), (0, 0, -3), 1150, 7, 9, verlauf='schraeg'); softbox((9, -7, -3), (0, 0, -3), 150, 2, 9, farbe=(1, .80, .58))


def schattenwand():
    w = quader('fang', -30, 30, WAND, WAND + .1, -30, 30, bau.stoff('fang', (.05, .08, .16), metall=0, rau=.9)); w.is_shadow_catcher = True; return w


def schrift(t, g, mat, ort, tiefe=.004, dreh=0.0, art='ibm-plex-mono-latin-600.ttf'):
    m = bau.text('s', t, g, mat, tiefe, art); m.data.resolution_u = 24; m.rotation_euler = (math.pi / 2, dreh, 0); m.location = ort; return m


def tinte(farbe=(.012, .016, .030)): return bau.stoff('tinte', farbe, metall=0, rau=.55)


def schnur(punkte, d=.045, farbe=(.50, .36, .20), windung=9.0):
    """Gedrehte Hanfschnur aus drei Strängen entlang eines weichen Zuges."""
    c = bpy.data.curves.new('weg', 'CURVE'); c.dimensions = '3D'; s = c.splines.new('NURBS'); s.points.add(len(punkte) - 1); s.use_endpoint_u = True; s.order_u = 4; s.resolution_u = 24
    for q, p in zip(s.points, punkte): q.co = (*p, 1)
    o = bpy.data.objects.new('weg', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
    me = o.to_mesh(); v = [x.co.copy() for x in me.vertices]; o.to_mesh_clear(); bpy.data.objects.remove(o, do_unlink=True)
    k = foto.Bau('hanf'); k.setze(k.b, Roughness=.85, Normal=k.relief(k.rausch(k.ort(60), 4), .8, .02)); k.l.new(k.mische(k.rausch(k.ort(22), 3), tuple(x * .55 for x in farbe), farbe), k.b.inputs['Base Color'])
    teile = []; lang = 0; L = [0]
    for a, b in zip(v, v[1:]): lang += (b - a).length; L.append(lang)
    for j in range(3):
        c = bpy.data.curves.new('strang', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = d * .56; c.bevel_resolution = 3; s = c.splines.new('POLY'); s.points.add(len(v) - 1)
        for i, p in enumerate(v):
            t = (v[min(i + 1, len(v) - 1)] - v[max(i - 1, 0)]).normalized(); a = t.cross(Vector((.13, 1, .09))).normalized(); b = t.cross(a); w = L[i] * windung + TAU * j / 3
            s.points[i].co = (*(p + (a * math.cos(w) + b * math.sin(w)) * d * .5), 1)
        o = bpy.data.objects.new('strang', c); bpy.context.scene.collection.objects.link(o); c.materials.append(k.m); teile.append(o)
    return gruppe('schnur', *teile)


def haenge(teil, z, schwenk=0.0, y=0.0, x=0.0, kipp=0.0, s=1.0):
    """Schlüssel senkrecht aufhängen: Loch der Reide im Punkt (x, y, z)."""
    teil.rotation_euler = (0, math.radians(90), 0); a = gruppe('a', teil); teil.location = (0, 0, foto.KOPF - .86); a.scale = (s,) * 3
    a.rotation_euler = (0, math.radians(kipp), math.radians(schwenk)); a.location = (x, y, z); return a


def bahnbart(M, laenge=3.75):
    """Autoschlüssel-Bart mit gefräster Wellenbahn."""
    f = Polygon([(0, .44), (laenge - .42, .44), (laenge - .06, .16), (laenge, 0), (laenge - .06, -.16), (laenge - .42, -.44), (0, -.44)]).buffer(-.04).buffer(.04, quad_segs=8)
    b = flach('bahn', f, -.13, .13, M['nickel'], .02)
    p = [(.75 + (laenge - .55) * i / 90, .10 * math.sin(i * .165) + .07 * math.sin(i * .41 + 1.2)) for i in range(91)]
    from shapely.geometry import LineString
    weg = LineString(p).buffer(.135, quad_segs=8)
    abzug(b, flach('w1', weg, -1, -.055, M['stahl']), flach('w2', scherung(weg), .055, 1, M['stahl']))
    return b


def scherung(g):
    from shapely import affinity
    return affinity.scale(g, 1, -1, origin=(0, 0))


def funk(M):
    """Klappschlüssel: zwei Schalen, Gummitasten, Klappgelenk; Bart mit Wellenbahn. Liefert dasselbe wie szenen.fernbedienung."""
    from szenen import fernbedienung
    M = {**M, 'neusilber': M['nickel'], 'nickel_glatt': M['chrom']}
    g, arm, tasten, knopf = fernbedienung(M)
    for o in [c for c in arm.children if c.name.startswith('bart')]:
        for k in list(o.children): bpy.data.objects.remove(k, do_unlink=True)
        bpy.data.objects.remove(o, do_unlink=True)
    b = bahnbart(M); b.parent = arm; b.location = (.70, 0, 0)
    return g, arm, tasten, knopf


def stueck(art):
    def bau_(M, hoch):
        licht_brett(); schattenwand(); g = gruppe('g'); random.seed(3)
        def dran(*os):
            for o in os: o.parent = g
        def ringan(rr=.62, d=.055, w=74): r = ring(rr, d, M['nickel_rein'], (0, 0, -rr + d)); r.rotation_euler = (0, 0, math.radians(w)); dran(r); return -2 * rr + 2 * d
        if art == 'auto':
            f, arm, tasten, knopf = funk(M); arm.rotation_euler.y = 0; f.rotation_euler = (0, math.radians(90), 0); f.scale = (.64,) * 3; h = gruppe('h', f); f.location = (.22, 0, -2.86)
            oese = ring(.30, .075, M['chrom'], (0, 0, -.86 - .18), False); oese.rotation_euler = (0, 0, 0); dran(h, oese); ringan(.56, .055, 80); h.rotation_euler = (0, 0, math.radians(26))
        elif art == 'code':
            z = ringan(); a = haenge(schluessel('k', M), z + .06, 32, 0, -.10, 13, 1.12); dran(a)
            m = flach('marke', rund(1.75, 2.9, .30).difference(Point(0, 1.10).buffer(.17, quad_segs=24)), -.045, .045, M['stahl'], .02); tief = foto.metall('tief', (.055, .055, .06), .5, kante=0, finger=0, kratzer=0)
            worte = [schrift(t, .60, tief, (0, -.0455, .28 - i * .62), .0015) for i, t in enumerate(('SM', '24', '12'))]
            mg = gruppe('mg', m, *worte); m2 = gruppe('m2', mg); mg.location = (0, 0, -1.10); m2.location = (.12, -.30, z + .10); m2.rotation_euler = (0, math.radians(-27), math.radians(27)); dran(m2)
        elif art == 'zylinder':
            z = bau.zylinder('z', {**M, 'nickel_glatt': M['nickel_rein']}, 2.7, 2.7); k = schluessel('k', M); a = gruppe('a', z['g'], k); k.location = (-2.72, 0, 0)
            zg = ringan(); s = .80; a.rotation_euler = (0, math.radians(90), 0); b = gruppe('b', a); a.location = (0, 0, foto.KOPF - .86 - 2.72); b.scale = (s,) * 3; b.location = (0, 0, zg + .06); b.rotation_euler = (0, 0, math.radians(38)); dran(b)
        elif art == 'anlage':
            z = ringan(.74, .06, 62)
            for i in range(5):
                t = [bau.TIEFEN[(j * (i + 2) + i) % 5] for j in range(5)]; k = schluessel(f'k{i}', M, tiefen=t, mat='messing' if i in (1, 3) else 'nickel', inschrift=str(i + 1)); w = (i - 2) * 16.5
                dran(haenge(k, z + .10, (30, 28, 24, 17, 12)[i], (2 - i) * .16 - .05, .05 * (i - 2), -w, 1.02))
        elif art == 'zutritt':
            z = ringan()
            pvc = foto.kunststoff('pvc', (.80, .81, .82), .30, narbe=.04, fein=70, kante=.008, finger=.4); nacht = foto.kunststoff('nacht', (.012, .030, .105), .30, narbe=.04, fein=70, kante=0, finger=.4)
            f = rund(3.65, 5.75, .32); schlitz = rund(.95, .26, .13, 0, 2.38); karte = flach('karte', f.difference(schlitz), -.042, .042, pvc, .012)
            druck = flach('druck', f.buffer(-.004).intersection(box(-9, -9, 9, -.55)), -.0432, -.0420, nacht); teile = [karte, druck]
            for i in range(3):
                b = Point(0, 0).buffer(.42 + .30 * i, quad_segs=32).difference(Point(0, 0).buffer(.33 + .30 * i, quad_segs=32)).intersection(Polygon([(0, 0), (4, -2.6), (4, 2.6)])); w = flach('w', b, -.0445, -.0430, pvc); w.location = (-.62, 0, -1.75); teile.append(w)
            teile.append(schrift('0024', .30, nacht, (-1.02, -.0425, -.18), .0008))
            kg = gruppe('kg', *teile); k2 = gruppe('k2', kg); kg.location = (0, 0, -2.38); k2.location = (-.10, .12, z + .06); k2.rotation_euler = (0, math.radians(4), math.radians(12)); dran(k2)
            orange = foto.kunststoff('orange', (.62, .115, .012), .34, narbe=.12, finger=.4)
            form = unary_union([Point(0, 0).buffer(1.02, quad_segs=40), rund(.98, 1.2, .46, 0, 1.12)]).buffer(.35, quad_segs=16).buffer(-.35, quad_segs=16).difference(Point(0, 1.30).buffer(.18, quad_segs=24))
            fob = flach('fob', form, -.20, .20, M['kunststoff'], .13, 6); teller = zyl('teller', .66, -.235, -.15, orange, 'Y', 96, .03)
            fg = gruppe('fg', fob, teller); f2 = gruppe('f2', fg); fg.location = (0, 0, -1.30); f2.location = (.24, -.34, z + .08); f2.rotation_euler = (0, math.radians(-24), math.radians(-14)); dran(f2)
        elif art == 'einschicken':
            kraft = foto.scanstoff('kraft', 'Paper006', .22, hell=1.05, tiefe=.35, abstand=.01); pappe = foto.scanstoff('pappe', 'Paper006', .30, hell=.70, tiefe=.4, abstand=.01); druck = tinte(); rot = tinte((.55, .075, .012))
            f = Polygon([(-1.55, -3.0), (1.55, -3.0), (1.55, 1.75), (.85, 2.65), (-.85, 2.65), (-1.55, 1.75)]); loch = Point(0, 2.02).buffer(.17, quad_segs=24)
            blatt = flach('blatt', f.difference(loch), -.030, .030, kraft, .004, 1); scheibe = flach('scheibe', Point(0, 2.02).buffer(.42, quad_segs=32).difference(loch), -.040, -.028, pappe, .003, 1)
            oese = bau.dreh('oese', [(.17, -.03), (.24, -.045), (.27, -.03), (.27, .03), (.17, .03)], M['messing'], n=64); oese.rotation_euler = (math.pi / 2, 0, 0); oese.location = (0, -.02, 2.02)
            teile = [blatt, scheibe, oese, schrift('AN', .24, druck, (-1.03, -.0305, -.55), .0006), schrift('SCHLÜSSEL-', .37, druck, (-.23, -.0305, -1.06), .0006, art='sans700.ttf'), schrift('MACHER24', .37, druck, (-.23, -.0305, -1.50), .0006, art='sans700.ttf')]
            teile += [quader('z', -1.18, 1.18, -.0312, -.0300, z_, z_ + .014, druck) for z_ in (-2.05, -2.45)] + [flach('balken', box(-1.55, -3.0, 1.55, -2.80), -.0312, -.0295, rot)]
            tg = gruppe('tg', *teile); t2 = gruppe('t2', tg); tg.location = (0, 0, -2.02); t2.location = (-.20, .10, -2.05); t2.rotation_euler = (math.radians(-1), math.radians(5), math.radians(14)); dran(t2)
            dran(schnur([(-.02, 0, -.02), (-.30, .02, -.55), (-.34, .05, -1.35), (-.24, .12, -1.98), (-.19, .16, -2.10), (-.14, -.02, -2.16), (-.12, -.09, -2.02), (.06, -.10, -1.2), (.14, -.05, -.5), (.02, 0, -.02)]))
            k = haenge(schluessel('k', M), -2.02, 30, -.42, .46, -31, .92); dran(k); r = ring(.46, .05, M['nickel_rein'], (.26, -.30, -1.84)); r.rotation_euler = (0, math.radians(18), math.radians(66)); dran(r)
        cam = kamera(70)

        def pose(q): blick(cam, (0, -19.0, -2.9), (0, 0, -3.95))
        return dict(pose=pose, alpha=True, mass=dict(quer=(720, 1080), hoch=(720, 1080)))
    return bau_


def haken(M, hoch):
    """Haken aus gebogenem Messingband mit zwei Senkkopfschrauben; der Aufhängepunkt liegt in der Rinne."""
    studio('studio_small_09', 60, .55); schattenwand(); softbox((-5, -14, 8), (0, 0, 0), 1500, 10, 7, verlauf='schraeg'); softbox((9, -7, -3), (0, 0, 0), 150, 2, 9, farbe=(1, .80, .58))
    g = quader('band', -.36, .36, 0, .13, -.35, 2.05, M['messing_flach'], .02); g.location.y = .52
    def zug(p, b, d=.13):     # gebogenes Band: Weg (y, z), Breite b
        from shapely.geometry import LineString
        f = LineString(p).buffer(d / 2, cap_style='flat', quad_segs=8); o = flach('zug', f, -b, b, M['messing_flach'], .02); o.rotation_euler = (0, 0, -math.pi / 2); return o
    n = 18; bogen = [(.585, .2)] + [(.585 - .42 + .42 * math.cos(math.pi * i / n), -.12 - .42 * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(-.255, .42)]
    z = zug([(-y, z) for y, z in bogen], .30); rundung = flach('m', box(-9, -9, 9, 9).difference(kehle(unary_union([rund(.60, 1.6, .28, 0, -.38), box(-.3, -9, .3, 0)]), .02)), -3, .25, M['messing_flach']); abzug(z, rundung)
    for h in (1.62, .72):
        k = zyl('kopf', .15, .47, .56, M['messing'], 'Y', 48, .025); k.location.z = h; abzug(k, quader('sl', -.20, .20, .40, .505, h - .022, h + .022, M['dunkel']))
    cam = kamera(157.6)
    return dict(pose=lambda q: blick(cam, (0, -19, 1.2), (0, 0, .75)), alpha=True, mass=dict(quer=(320, 480), hoch=(320, 480)))


def leiste(M, hoch):
    """Geölte Eichenleiste, 24 mm hoch, mit gebrochenen Kanten."""
    studio('studio_small_09', 0, .5); softbox((-14, -16, 14), (0, 0, 0), 4200, 16, 9)
    holz = foto.scanstoff('holz', 'Wood049', (.075, .075, .075), hell=.62, tiefe=.45, abstand=.05, rau=.8); quader('l', -30, 30, 0, .9, -1.2, 1.2, holz, .10)
    cam = kamera(50); cam.data.type = 'ORTHO'; cam.data.sensor_fit = 'VERTICAL'; cam.data.ortho_scale = 2.4
    return dict(pose=lambda q: blick(cam, (0, -40, 0), (0, 0, 0)), alpha=True, mass=dict(quer=(3200, 160), hoch=(3200, 160)))


def wand(M, hoch):
    """Nachtblaue, von Hand gespachtelte Putzwand im Streiflicht; ein Scan deckt die ganze Breite, nichts wiederholt sich."""
    studio('studio_small_09', 90, .10)
    putz = foto.scanstoff('putz', 'Concrete034', .0247, ton=(.020, .036, .092), hell=1.75, tiefe=1, abstand=.17, rau=1.1); quader('w', -70, 70, 0, .5, -50, 50, putz)
    softbox((-26, -13, 24), (-2, 0, -2), 30000, 12, 10, farbe=(1, .94, .86), verlauf=False); softbox((34, -26, -6), (10, 0, -8), 6000, 14, 14, farbe=(.55, .70, 1), verlauf=False)
    B, H = (18, 32) if hoch else (40, 20); cam = kamera(50); cam.data.type = 'ORTHO'; cam.data.ortho_scale = H; cam.data.sensor_fit = 'VERTICAL'; oben = 3.2 if hoch else 3.4
    return dict(pose=lambda q: blick(cam, (0, -40, oben - H / 2), (0, 0, oben - H / 2)), mass=dict(quer=(2560, 1280), hoch=(900, 1600)))


STUECKE = dict(wand=wand, leiste=leiste, haken=haken, **{f'brett_{a}': stueck(a) for a in ('auto', 'code', 'zylinder', 'anlage', 'zutritt', 'einschicken')})
