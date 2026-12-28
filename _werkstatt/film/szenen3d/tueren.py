"""Fünf Türen als Nahaufnahme (A-197): Drücker, Schild und Zylinder. Der passende Schlüssel fährt ein, schließt, die Tür geht auf.
Maß hier: 1 Einheit = 10 cm. Jede Tür ist eine eigene kurze Bildfolge, 0 = zu, 1 = offen."""
import math
import bpy
import bau, foto
from bau import abzug, gruppe, quader, zyl, kamera, blick, anteil, weich, einaus
from foto import studio, softbox, flach, rund, Point, unary_union, box

KANTE = .75         # Türkante rechts vom Dornmaß


def rohr(name, punkte, r, mat):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 10; s = c.splines.new('NURBS'); s.points.add(len(punkte) - 1); s.use_endpoint_u = True; s.order_u = 3; s.resolution_u = 16; c.use_fill_caps = True
    for q, p in zip(s.points, punkte): q.co = (*p, 1)
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); c.materials.append(mat); return o


def lochform(x=0, z=-.72): return unary_union([Point(x, z).buffer(.090, quad_segs=24), box(x - .054, z - .245, x + .054, z), Point(x, z - .245).buffer(.054, quad_segs=16)])


def durchsicht(ding):
    """Eigene Stoffe für das Ding, damit es weich erscheinen kann; liefert ihre Deckkraft-Eingänge."""
    neu = {}
    for f in (f for o in ding.children_recursive for f in o.material_slots if f.material):
        if f.material.name not in neu: neu[f.material.name] = f.material.copy()
        f.material = neu[f.material.name]
    return [m.node_tree.nodes['Principled BSDF'].inputs['Alpha'] for m in neu.values()]


def tuer(art):
    def bau_(M, hoch):
        breit = art == 'haustuer'
        studio('studio_small_09', 0, .42); softbox((-9, -11, 9), (0, 0, 0), 1500, 8, 9, verlauf='schraeg'); softbox((7, -10, -4), (0, 0, 0), 150, 2, 9, farbe=(1, .84, .64))
        edel, dunkel = M['stahl'], M['kunststoff']
        edel = foto.metall('edel', (.80, .575, .285) if art == 'keller' else (.66, .66, .655), .27, schliff='X', fein=5.0, kante=.008, finger=.12, kratzer=.12)
        holz = dict(buero=lambda: foto.scanstoff('eiche', 'Wood049', (.21, .21, .13), hell=.95, tiefe=.16, abstand=.01, dreh=(0, math.pi / 2, 0), rau=.8),
                    haustuer=lambda: foto.lack('nacht', (.010, .024, .078), .34, welle=.05, kante=.012, klar=.35),
                    werkstatt=lambda: foto.scanstoff('zink', 'Metal061B', .22, hell=.62, tiefe=.25, abstand=.01),
                    lager=lambda: foto.lack('grau', (.200, .225, .245), .42, welle=.16, kante=.012, klar=.1),
                    keller=lambda: foto.lack('weiss', (.60, .59, .55), .46, welle=.30, kante=.012, klar=.08))[art]()
        zarge = {'buero': holz, 'keller': holz}.get(art) or foto.lack('zarge', {'haustuer': (.010, .024, .078), 'werkstatt': (.13, .14, .15), 'lager': (.085, .095, .11)}[art], .42, kante=.012, klar=.1)
        teile = []
        blatt = quader('blatt', -8, KANTE, 0, .45, -9, 9, holz, .018)
        if art == 'keller':       # senkrechte Bretter mit Fugen
            abzug(blatt, *[quader('f', x - .012, x + .012, -.03, .03, -10, 10, holz) for x in (-3.2, -2.1, -1.0, .10)])
        if art == 'haustuer': abzug(blatt, *[quader('f', -9, KANTE - .62, -.03, .035, z - .016, z + .016, holz) for z in (-2.4, -1.2, 0, 1.2, 2.4)])
        if art == 'werkstatt': abzug(blatt, *[quader('f', x - .02, x + .02, -.02, .02, -10, 10, holz) for x in (-1.9, -1.8)])
        abzug(blatt, flach('zl', lochform(), -.2, .3, M['schacht'])); teile.append(blatt)
        # Beschlag
        if art == 'haustuer':
            stange = rohr('stange', [(-1.35, -.62, -2.15), (-1.35, -.62, 0), (-1.35, -.62, 2.15)], .15, edel); teile.append(stange)
            for z in (-1.55, 1.55): k = zyl('steg', .075, -.62, 0, edel, 'Y', 40, .01); k.location = (-1.35, 0, z); teile.append(k)
            r = flach('ros', rund(.42, .82, .21, 0, -.79, 24).difference(lochform()), -.12, 0, edel, .03, 4); teile.append(r); griff = None
        else:
            if art in ('werkstatt', 'lager'): schild = flach('schild', rund(.46, 2.55, .10 if art == 'lager' else .23, 0, -.32, 20).difference(lochform()), -.09, 0, dunkel if art == 'werkstatt' else edel, .03, 4); teile.append(schild)
            else:
                teile.append(flach('ros1', Point(0, 0).buffer(.27, quad_segs=40), -.09, 0, edel, .025, 4)); teile.append(flach('ros2', rund(.54, .66, .27, 0, -.78, 24).difference(lochform()), -.09, 0, edel, .025, 4))
            mat = dunkel if art == 'werkstatt' else edel
            griff = rohr('griff', [(0, 0, 0), (0, -.50, 0), (0, -.60, 0), (-.12, -.60, 0), (-1.18, -.60, 0), (-1.24, -.60, 0), (-1.24, -.50, 0), (-1.24, -.36, 0)], .100, mat); teile.append(griff)
        # Zylinder und Schlüssel im Maßstab 1:10 (Modelle sind in cm gebaut)
        z = gruppe('zyl', *[o for o in bau.halbzylinder('zz', {**M, 'nickel_glatt': M['nickel_rein']}, 3.1, -1)]); s = foto.schluessel('key', M); deckung = durchsicht(s); dreher = gruppe('dreher', s, z.children[1]); dreher.parent = z
        z.scale = (.1,) * 3; z.rotation_euler = (0, 0, math.pi / 2); z.location = (0, .31 - .13, -.72); teile.append(z)
        # Falle und Riegel an der Kante
        teile.append(quader('stulp', KANTE - .004, KANTE + .004, .10, .32, -1.6, .8, edel, .002)); riegel = quader('riegel', KANTE, KANTE + .20, .14, .27, -.95, -.55, edel, .01); riegel.parent = blatt.parent
        blattgruppe = gruppe('blattgruppe', *teile, riegel); schar = gruppe('schar', blattgruppe); schar.location = (-8, 0, 0); blattgruppe.location = (8, 0, 0)
        # Zarge und heller Raum dahinter
        quader('zarge1', KANTE + .035, KANTE + .55, -.16, .62, -9, 9, zarge, .02); quader('falz', KANTE + .035, KANTE + .12, .5, .8, -9, 9, zarge)
        putz = foto.scanstoff('putz', 'Concrete034', .09, ton=(.45, .47, .50) if art != 'haustuer' else (.36, .38, .42), hell=1.3, tiefe=.6, abstand=.03); quader('wand', KANTE + .55, 9, -.05, .8, -9, 9, putz)
        # Raum dahinter: warme Wand unter einer Leuchte, Boden im Dunkeln
        warm = foto.scanstoff('warm', 'Concrete034', .06, ton=(.80, .60, .40), hell=1.2, tiefe=.5, abstand=.04); quader('raum', -16, 8, 9, 9.2, -9, 9, warm); quader('decke', -16, 8, .7, 9, 5.5, 5.6, warm)
        d = bpy.data.lights.new('lampe', 'AREA'); d.energy = 1500; d.color = (1, .62, .30); d.size = 3.5; o = bpy.data.objects.new('lampe', d); bpy.context.scene.collection.objects.link(o); o.location = (-1.0, 5.2, 5.2)
        quader('innen', KANTE + .5, KANTE + .6, .6, 9, -9, 9, bau.stoff('innenwand', (.75, .72, .68), metall=0, rau=.8)); quader('dunkelwand', -12, KANTE + .6, .55, .56, 9, 9.5, zarge)
        sperre = quader('sperre', -12, KANTE + .3, .47, .50, -9, 9, M['schacht'])
        cam = kamera(100); H = 6.8

        def pose(q):      # 0–.35 Schlüssel fährt ein · .35–.6 schließt · .50–.73 Drücker · .65–1 Tür geht auf
            weg = einaus(anteil(q, 0, .35), 2.2); s.location = (-3.12 - 3.6 * (1 - weg), 0, 0); s.hide_render = q <= 0
            for k in s.children: k.hide_render = q <= 0
            for d in deckung: d.default_value = weich(anteil(q, 0, .11))      # erscheint weich statt schlagartig
            dreher.rotation_euler.x = math.tau * einaus(anteil(q, .35, .62), 2); riegel.location.x = -.20 * anteil(q, .40, .60)
            if griff: griff.rotation_euler.y = -math.radians(34) * weich(anteil(q, .50, .73)) * (1 - .8 * weich(anteil(q, .76, 1)))
            w = einaus(anteil(q, .66, 1), 2.2); schar.rotation_euler.z = math.radians(13.5) * w; sperre.hide_render = q > .66
            blick(cam, (-1.0 if breit else -.25, -19, .9), (-.62 if breit else -.22, 0, -.32))
        return dict(pose=pose, mass=dict(quer=(720, 1165) if breit else (450, 1178), hoch=(720, 1165) if breit else (450, 1178)))
    return bau_


TUEREN = {f'tuer_{a}': tuer(a) for a in ('haustuer', 'buero', 'werkstatt', 'lager', 'keller')}
