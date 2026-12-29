"""Bühnen für die Website (A-197): dieselben Modelle wie im Film, eigene Kamerafahrten im Quer- und Hochformat.

Aufruf: web.py <bühne> --format quer|hoch --ziel <ordner> [--bilder 72] [--probe 0,.5,1] [--breite 1600] [--proben 16]
        [--schritt n --rest r]
Jede Bühne liefert pose(q) für q von 0 bis 1 und auf Wunsch anker(q) mit Punkten für Beschriftungen im HTML.
Arbeitsordner mit den Schriften (`schrift/*.ttf`) über die Umgebungsvariable SM24_FILM."""
import sys, os, json, time, argparse, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
import bau
from bau import *

bau.HIER = os.environ.get('SM24_FILM', bau.HIER)
import szenen, foto
from foto import studio, softbox, flach, hinten
from brett import STUECKE, funk
from tueren import TUEREN
from koepfe import KOEPFE
from eingang import EINGANG


def einmessen(cam, g, linse, breite=.86, hoehe=.84, stellungen=(None,)):
    """Alles unter g mittig ins Bild setzen: Der Ausschnitt richtet sich nach den Teilen, nichts wird angeschnitten.
    stellungen: Funktionen, die bewegliche Teile an ihre äußeren Lagen setzen; der Ausschnitt fasst sie alle."""
    s = bpy.context.scene; asp = s.render.resolution_x / s.render.resolution_y; cam.data.lens = linse; cam.data.shift_x = cam.data.shift_y = 0; p = []
    for stelle in stellungen:
        if stelle: stelle()
        bpy.context.view_layer.update()
        p += [world_to_camera_view(s, cam, o.matrix_world @ Vector(c)) for o in g.children_recursive if o.type in ('MESH', 'CURVE') for c in o.bound_box]
    x0, x1, y0, y1 = min(v.x for v in p), max(v.x for v in p), min(v.y for v in p), max(v.y for v in p); m = min(breite / (x1 - x0), hoehe / (y1 - y0))
    cam.data.lens = linse * m; cam.data.shift_x = ((x0 + x1) / 2 - .5) * m * asp; cam.data.shift_y = ((y0 + y1) / 2 - .5) * m


# ---------------------------------------------------------------- Auftakt: der Schlüssel dreht sich in der Hand
def schluesseldreh(M, hoch):
    studio('studio_small_09', 0, .6); softbox((-7, -10, 6), (0, 0, 0), 1100, 7, 9, verlauf='schraeg'); softbox((8, -6, -2), (0, 0, 0), 170, 2, 9, farbe=(1, .80, .58))
    s = foto.schluessel('key', M); s.location = (-.30, 0, 0); g = gruppe('g', s)
    cam = kamera(70)

    def pose(q):
        w = misch(-1, 1, q)
        g.rotation_mode = 'XYZ'
        if hoch:
            g.rotation_euler = (math.radians(78 * w), math.radians(-62), math.radians(10 * w)); blick(cam, (0, -12.6, 0), (0, 0, 0))
        else:
            g.rotation_euler = (math.radians(78 * w), math.radians(-13), math.radians(12 * w)); blick(cam, (0, -9.4, 0), (0, 0, 0))
    return dict(pose=pose, alpha=True, mass=dict(quer=(1600, 900), hoch=(800, 1000)))


# ---------------------------------------------------------------- Der Schlüssel im aufgeschnittenen Zylinder
def nur_fuer(leuchte, ding, ja):
    """Die Leuchte trifft nur dieses Ding (ja) oder alles außer ihm (nein)."""
    c = bpy.data.collections.new('licht'); leuchte.light_linking.receiver_collection = c
    for o in (ding, *ding.children_recursive):
        if o.type != 'MESH': continue
        c.objects.link(o); c.collection_objects[-1].light_linking.link_state = 'INCLUDE' if ja else 'EXCLUDE'


def politur(ding):
    """Gibt dem Ding eigene Stoffe mit einem Regler, der auf ihre Rauheit aufschlägt; liefert die Regler."""
    neu, regler = {}, []
    for f in (f for o in ding.children_recursive for f in o.material_slots if f.material):
        if f.material.name not in neu:
            m = neu[f.material.name] = f.material.copy(); r = m.node_tree.nodes['Principled BSDF'].inputs['Roughness']; a = m.node_tree.nodes.new('ShaderNodeMath')
            a.inputs[1].default_value = 0; m.node_tree.links.new(r.links[0].from_socket, a.inputs[0]) if r.is_linked else setattr(a.inputs[0], 'default_value', r.default_value)
            m.node_tree.links.new(a.outputs[0], r); regler.append(a.inputs[1])
        f.material = neu[f.material.name]
    return regler


def zylinderfahrt(M, hoch):
    studio('studio_small_09', 25, .30); hinten((.020, .034, .085), 15, (-14, 7, 3), 1500); M = {**M, 'schnitt': M['messing_flach'], 'nickel_glatt': M['nickel_rein'], 'messing_glatt': M['messing_dreh'], 'stahl': M['stahl_dreh']}
    A = 3.1
    halb = lambda n: quader(n, -9, 9, -5, 0, -5, 5, M['schnitt'])
    vorn = lambda n: quader(n, -9, 9, 0, 5, -5, 5, M['schnitt'])
    def gehaeuse(name, x0, x1, weg):
        g = prisma(name, profil(), x0, x1, M['nickel'], fase=.035, stufen=3); wz = [zyl('k', RK + .012, -20, 20, M['schnitt'])]
        if x0 < 0:
            for i, p in enumerate(STIFTE):
                b = zyl(f'p{i}', .152, TIEF + .12, -.3, M['schnitt'], 'Z', 40); b.location = (-A + p, 0, 0); wz.append(b)
        abzug(g, *wz, weg('h')); return g
    def kern(name, x0, x1, weg):
        k = zyl(name, RK, x0, x1, M['nickel_glatt'], fase=.03); wz = [keilnut(M['messing'], -9, 9)]
        if x0 < 0:
            for i, p in enumerate(STIFTE):
                b = zyl(f'q{i}', .152, -1, .02, M['messing'], 'Z', 40); b.location = (-A + p, 0, 0); wz.append(b)
        abzug(k, *wz, weg('h')); return k
    g = gehaeuse('g', -A, -.5, halb); k = kern('kern', -A - .02, -.45, halb)
    g2 = gehaeuse('g2', .5, A, halb); k2 = kern('kern2', .45, A, halb)
    # Ring und Steg stecken in Kern und Gehäuse. Ihre Schnittflächen liegen einen Hauch dahinter: Genau aufeinander liegende
    # Flächen werfen auf jedem Bild andere Schatten und flimmern beim Blättern.
    luft = lambda h: setattr(h.location, 'y', .004) or h
    ring = zyl('ring', RG - .004, -.497, .497, M['dunkel'], fase=.0); abzug(ring, luft(halb('h')))
    steg = quader('steg', -.52, .52, .006, STEG, TIEF, -RG + .012, M['schnitt'])
    # Die vordere Hälfte kommt am Ende dazu und schließt den Zylinder
    vg, vk = gehaeuse('vg', -A, -.5, vorn), kern('vkern', -A - .02, -.45, vorn)
    vg2, vk2 = gehaeuse('vg2', .5, A, vorn), kern('vkern2', .45, A, vorn)
    vring = zyl('vring', RG - .004, -.497, .497, M['dunkel']); abzug(vring, luft(vorn('h')))
    vsteg = quader('vsteg', -.52, .52, -STEG, .006, TIEF, -RG + .012, M['nickel'])
    deckel = gruppe('deckel', vg, vg2, vring, vsteg)
    kern_, geh, fed = [], [], []
    for i, (p, t) in enumerate(zip(STIFTE, TIEFEN)):
        L = (UNTEN + t) + RK
        o = dreh(f'kern{i}', [(0, 0), (.035, -.004), (.135, -.105), (.135, -L + .014), (.122, -L), (0, -L)], M['messing_glatt'])
        o.location = (-A + p, 0, 0); kern_.append((o, L))
        d = dreh(f'geh{i}', [(0, 0), (.122, 0), (.135, -.013), (.135, -.20), (.105, -.22), (.105, -.34), (.135, -.36), (.135, -.507), (.122, -.52), (0, -.52)], M['stahl'])
        d.location = (-A + p, 0, 0); geh.append(d)
        f = feder(f'fed{i}', M, r=.108, h=1.0, w=8.5, d=.019); f.location = (-A + p, 0, TIEF + .13); fed.append(f)
    s = foto.schluessel('key', M); s.scale = (1, .93, 1); matt = politur(s)
    # Kern, Kernstifte und Schlüssel drehen gemeinsam
    dreher = gruppe('dreher', s, k, vk, *[o for o, _ in kern_])
    linie = quader('linie', 0, A - .42, -.146, -.002, -.0065, .0065, M['linie']); linie.location = (-A, 0, -RK - .004)
    ls = bpy.data.materials['linie'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    seite = ((-9, -8, 7), (-2, 0, -.5), 620, 7, 6); front = ((-2, -19, 5), (-2, 0, 0), 1500, 15, 10); haupt = [softbox(*x, verlauf='schraeg') for x in (seite, front)]
    softbox((9, -6, 3), (-1, 0, -.5), 150, 2, 7, farbe=(1, .80, .58))
    glanz_o = softbox((7.5, -11, .5), (-1, 0, -.5), 1, 7, 8, verlauf='schraeg'); glanz = glanz_o.data      # Verlauf auf der Flanke, sobald das Schloss zu ist
    # Der blanke Schlüsselkopf würde beim Drehen aufblitzen: Er bekommt drei Leuchten für sich; vor der Drehung werden sie schwächer und er matter
    eigen = [softbox(*x, verlauf='schraeg') for x in (seite, front, ((7.5, -11, .5), (-1, 0, -.5), 1, 13, 13))]
    for o in (*haupt, glanz_o): nur_fuer(o, s, False)
    for o in eigen: nur_fuer(o, s, True)
    cam = kamera(50 if hoch else 62, 7)
    RUHE = .06

    def pose(q):
        # 0–.5 einstecken · .5–.62 Trennlinie · .62–.80 schließen · .8–1 drehen
        x = fahrt(q, (0, -3.35), (.5, 0), kurve=lambda v: v * v * (3 - 2 * v) * .35 + v * .65)
        s.location = (-A - .02 + x, 0, 0)
        for (o, L), d, f, p in zip(kern_, geh, fed, STIFTE):
            u = p - x + .02; z = RUHE
            if 0 <= u <= LANG: z = min(RUHE, min(bart(u + du) + abs(du) * .95 for du in (-.08, -.04, 0, .04, .08)))
            o.location.z = z; zb = z - L - .010; d.location.z = zb
            f.scale.z = (zb - .52 + .16 - (TIEF + .13)) / 1.0
        b = anteil(q, .51, .57); weg = 1 - anteil(q, .62, .71); linie.scale = (max(.001, aus(b)), 1, max(.001, weich(weg))); linie.hide_render = b <= 0 or weg <= 0
        ls.default_value = 24 * (1 - .6 * aus(anteil(q, .57, .64))) * weg ** 3 if b > 0 else 0
        # Die vordere Hälfte gleitet entlang der Achse von rechts auf, nie an der Kamera vorbei. Im breiten Bild wartet sie außerhalb:
        # Halb angeschnitten am Rand sähe sie wie ein Fehler aus.
        ab_ = .62 if hoch else .585; zu = misch(8.4 if hoch else 9.3, 0, einaus(anteil(q, ab_, .80), 2))
        for o in (vg, vg2, vring, vsteg, vk, vk2): o.hide_render = not hoch and q < ab_
        for o in (deckel, vk, vk2): o.location = (zu, 0, 0)
        # Halbe Drehung: Beide Seiten des Kopfes sind gleich, und je Bild wandert das Licht nur wenige Grad
        w = math.pi * einaus(anteil(q, .80, 1), 2.0); glanz.energy = misch(1, 950, einaus(anteil(q, .62, .84), 2))
        ruhig = weich(anteil(q, .62, .80))
        for o, e in zip(eigen, (misch(620, 130, ruhig), misch(1500, 430, ruhig), glanz.energy * .62)): o.data.energy = e
        for r in matt: r.default_value = .17 * ruhig
        dreher.rotation_euler.x = -w; ring.rotation_euler.x = 0
        if hoch:
            zx = fahrt(q, (0, -2.9), (.34, -1.7), (.62, -1.45), (.82, -1.5), (1, -1.4)); zz = fahrt(q, (0, -.95), (.4, -.85), (.62, -.85), (.82, -.6), (1, -.55))
            ab = fahrt(q, (0, 12.4), (.38, 9.4), (.60, 8.8), (.80, 14.6), (1, 15.4)); wk = fahrt(q, (0, -.46), (.45, .05), (.60, .16), (.80, -.50), (1, -.66)); ho = fahrt(q, (0, 2.2), (.5, .5), (.8, 3.2), (1, 3.4))
        else:
            zx = fahrt(q, (0, -3.1), (.34, -1.75), (.62, -1.5), (.82, -1.4), (1, -1.35)); zz = fahrt(q, (0, -.36), (.4, -.72), (.62, -.74), (.82, -.42), (1, -.34))
            ab = fahrt(q, (0, 11.6), (.38, 9.2), (.60, 9.1), (.80, 10.4), (1, 10.2)); wk = fahrt(q, (0, -.40), (.45, .04), (.60, .14), (.80, -.46), (1, -.62)); ho = fahrt(q, (0, 1.8), (.5, .4), (.8, 2.4), (1, 2.6))
        ro = 0
        blick(cam, (zx + ab * math.sin(wk), -ab * math.cos(wk), zz + ho), (zx, 0, zz), ro, (max(zx, -A + x + 1.4) if q < .5 else zx, -.12, -.5))
    return dict(pose=pose, mass=dict(quer=(1920, 662), hoch=(880, 990)))


# ---------------------------------------------------------------- Der Autoschlüssel zerlegt sich
def autoschluessel(M, hoch):
    studio('studio_small_09', 0, .85); softbox((-9, -15, 11), (0, 0, 0), 2300, 11, 9, verlauf='schraeg'); softbox((12, 2, 7), (0, 0, 0), 700, 3, 11); softbox((0, 14, 9), (0, 0, 0), 900, 12, 4, verlauf=False)
    from szenen import platte, rundrecht
    leiter = foto.lack('leiter', (.006, .052, .034), .28, welle=.05, kante=.008, klar=.8); gold = foto.metall('gold', (.93, .67, .25), .20, kante=.003, finger=0, kratzer=.1)
    chip = foto.kunststoff('chip', (.010, .011, .013), .46, narbe=.12, fein=140, kante=.008, finger=0, kratzer=0); silber = foto.metall('silber', (.78, .79, .80), .17, kante=.010, finger=.25, kratzer=.35)
    kupfer = foto.metall('kupfer', (.84, .40, .21), .22, kante=0, finger=0, kratzer=0); keramik = foto.kunststoff('keramik', (.46, .36, .25), .45, narbe=.05, kante=.004, finger=0, kratzer=0)
    g, arm, tasten, knopf = funk(M)
    alle = {o.name.split('.')[0]: o for o in g.children}
    vorn, hint = alle['vorn'], alle['hint']; bpy.data.objects.remove(alle['naht'], do_unlink=True)
    # beide Schalen aushöhlen, damit innen etwas zu sehen ist
    innen = lambda y0, y1: platte('i', rundrecht(5.7, 3.0, 1.05, 14, .13), y0, y1, M['kunststoff'], .10, 3)
    abzug(vorn, innen(-.46, 1)); abzug(hint, innen(-1, .42))
    for x in (-1.72, -.35, 1.02):
        d = platte('d', rundrecht(1.22, 1.81, .38, 10), -2, 1, M['kunststoff'], 0); d.location.x = x; abzug(vorn, d)
    for x, z in ((-2.1, .85), (-2.1, -.85), (1.6, -.7)):
        o = zyl('dom', .12, .10, .44, M['kunststoff'], 'Y', 24, .02); o.location = (x, 0, z); o.parent = hint
    steg = platte('steg', rundrecht(2.2, 2.2, 1.08, 20), .26, .44, M['kunststoff'], .03); abzug(steg, platte('s', rundrecht(2.02, 2.02, 1.0, 20), -1, 1, M['kunststoff'], 0)); steg.location = (-.9, 0, 0); steg.parent = hint
    # Tastenmatte
    matte = platte('matte', rundrecht(4.3, 2.3, .6, 12, .08), -.05, .02, M['gummi'], .02, 2); matte.location.x = -.35
    mattengruppe = gruppe('mattengruppe', matte, *tasten)
    for x in (-1.72, -.35, 1.02): k = platte('sockel', rundrecht(1.13, 1.72, .35, 10), -.60, -.03, M['gummi'], .02, 2); k.location.x = x; k.parent = mattengruppe
    # Platine
    pl = platte('pl', rundrecht(5.3, 2.7, .8, 12, .12), -.045, .045, leiter, .01, 1); teile = [pl]
    def kl(x, z, b, h, d, mat, f=.015): o = quader('kl', x - b / 2, x + b / 2, -.045 - d, -.04, z - h / 2, z + h / 2, mat, f); teile.append(o); return o
    for x in (-1.72, -.35, 1.02):
        kl(x, .55, .46, .46, .10, silber); o = zyl('ta', .13, -.20, -.10, chip, 'Y', 32, .02); o.location = (x, 0, .55); teile.append(o)
    kl(-.55, -.35, .92, .92, .11, chip); kl(.85, -.45, .62, .42, .10, chip); kl(1.75, .1, .30, .72, .16, silber)
    for k in range(7):
        kl(-.55 - .36 + k * .12, -.87, .05, .12, .03, gold, .004); kl(-.55 - .36 + k * .12, .17, .05, .12, .03, gold, .004)
    rng = random.Random(4)
    for k in range(16):
        x, z = rng.uniform(-2.3, 2.1), rng.uniform(-1.05, .98)
        if abs(x + .55) < .7 and abs(z + .35) < .7: continue
        kl(x, z, .16, .08, .06, rng.choice([keramik, chip, keramik]), .006)
    for k in range(11):      # Leiterbahnen
        z = -1.1 + k * .2; x0 = rng.uniform(-2.3, -1.2); x1 = rng.uniform(.2, 2.0)
        teile.append(quader('lb', x0, x1, -.0475, -.04, z - .012, z + .012, gold))
    for r in range(5):       # Antenne
        w = 2.42 - r * .07; h = 1.18 - r * .07
        for z in (-h, h): teile.append(quader('an', -w, -w + 1.3, -.0475, -.04, z - .010, z + .010, kupfer))
        teile.append(quader('an', -w - .010, -w + .010, -.0475, -.04, -h, h, kupfer))
    platine = gruppe('platine', *teile)
    # Batterie: Knopfzelle mit gerändeltem Rand
    zelle = dreh('zelle', [(0, -.10), (.86, -.10), (.90, -.085), (.92, -.05), (.92, .0), (.98, .015), (1.0, .04), (1.0, .10), (.98, .12), (0, .12)], silber, n=96); zelle.rotation_euler = (math.pi / 2, 0, 0)
    pluszeichen = [quader('pl', -.22, .22, -.128, -.118, -.035, .035, chip), quader('pl', -.035, .035, -.128, -.118, -.22, .22, chip)]
    rille = platte('ri', rundrecht(1.5, 1.5, .74, 24), -.1235, -.11, silber, .004, 1)
    batterie = gruppe('batterie', zelle, rille, *pluszeichen, ort=(-.9, 0, 0))
    # Transponder: kleiner Glaskörper mit Spule
    glas = stoff('glas', (.85, .92, .95), metall=0, rau=.05, lack=1); glas.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .85
    hue = zyl('hue', .17, -.62, .62, glas, 'X', 48, .12)
    sp = bpy.data.curves.new('spule', 'CURVE'); sp.dimensions = '3D'; sp.bevel_depth = .014; q = sp.splines.new('POLY'); n = 30 * 24; q.points.add(n)
    for k in range(n + 1): a = TAU * 30 * k / n; q.points[k].co = (-.42 + .55 * k / n, .10 * math.cos(a), .10 * math.sin(a), 1)
    spule = bpy.data.objects.new('spule', sp); bpy.context.scene.collection.objects.link(spule); sp.materials.append(kupfer)
    kernchip = quader('kc', .20, .46, -.05, .05, -.07, .07, chip, .01)
    transponder = gruppe('transponder', hue, spule, kernchip, ort=(1.15, 0, .35)); transponder.scale = (1.35,) * 3
    for o in (mattengruppe, platine, batterie, transponder): o.parent = g
    mechanik = [alle['nabe'], knopf, arm]
    grund = {o: o.location.copy() for o in (vorn, mattengruppe, platine, batterie, transponder, hint, *mechanik)}
    #            Teil: (Weg in Y, x, z) im zerlegten Zustand
    ziel = {vorn: (-5.6, 0, 0), mattengruppe: (-3.6, 0, 0), platine: (-1.2, 0, 0), batterie: (.9, .9, 0), transponder: (2.4, -2.5, -.2), hint: (3.9, 0, 0)}
    ziel.update({o: (3.9, 0, 0) for o in mechanik})
    cam = kamera(70)

    def pose(q):
        offen = math.pi / 2 if hoch else 0
        w = fahrt(q, (.02, math.pi), (.20, offen), kurve=lambda v: feder_(v, .42, 1.3)) if hoch else fahrt(q, (.01, math.pi), (.295, offen), kurve=lambda v: feder_(v ** 1.5, .38, .9))
        knopf.location.y = grund[knopf].y + .10 * (1 - abs(2 * anteil(q, 0, .06) - 1))
        for i, (o, (y, x, z)) in enumerate(ziel.items()):
            e = einaus(anteil(q, .24 + min(i, 5) * .018, .82 + min(i, 5) * .018), 2.4)
            o.location = grund[o] + Vector((x * e, y * e, z * e))
        e = einaus(anteil(q, .16, .80), 2.2)
        if hoch:
            g.rotation_euler = (misch(.18, 1.02, e), misch(-1.05, .06, e), misch(.20, .34, e)); ab = misch(21, 33, e)
        else:
            nahe = weich(anteil(q, .10, .30)); g.rotation_euler = (misch(.12, .30, e), misch(-.22, -.05, e) * nahe, misch(.34, .95, e)); ab = misch(16, 26.0, e)
        blick(cam, (0, -ab, 0), (0, 0, 0)); bart = lambda winkel: (lambda: setattr(arm.rotation_euler, 'y', -winkel)); d = cam.data
        einmessen(cam, g, 70, stellungen=(bart(offen),)); nah = d.lens, d.shift_x, d.shift_y
        if not hoch and nahe < 1:      # quer schwenkt der Bart über den Kopf: Er bekommt Platz, danach hebt sich der Schlüssel und die Kamera fährt heran
            einmessen(cam, g, 70, hoehe=.92, stellungen=(bart(offen), bart(math.pi / 2)))
            d.lens, d.shift_x, d.shift_y = misch((d.lens, d.shift_x, d.shift_y), nah, nahe)
        arm.rotation_euler.y = -w

    def anker(q):
        bpy.context.view_layer.update(); p = lambda o, *v: tuple(o.matrix_world @ Vector(v))
        # Ansatz der Hinweislinien: quer an der Unterkante der Teile, am Telefon links und rechts, das Gehäuse links (rechts unten schweben Knöpfe)
        if hoch: return dict(bart=p(arm, 2.6, 0, .3), transponder=p(transponder, -.62, 0, 0), batterie=p(batterie, 1.0, 0, 0), platine=p(platine, -2.65, 0, 0), gehaeuse=p(vorn, -2.9, -.6, 0))
        return dict(bart=p(arm, 2.6, 0, .35), transponder=p(transponder, 0, 0, -.17), batterie=p(batterie, 0, 0, -1.0), platine=p(platine, .2, 0, -1.35), gehaeuse=p(vorn, -.4, -.6, -1.7))
    return dict(pose=pose, anker=anker, alpha=True, mass=dict(quer=(1760, 880), hoch=(880, 1100)))


# ---------------------------------------------------------------- Die Fräse an der Hand des Besuchers
def fraesrad(M, R=2.3, n=72):
    """Scheibenfräser mit V-Schneide und Sägezähnen, Achse X."""
    bm = bmesh.new(); ringe = []
    for i in range(2 * n):
        a = math.tau * (i // 2 + (.74 if i % 2 else 0)) / n; k = -.085 if i % 2 else 0
        ringe.append([bm.verts.new((x, (r + k * f) * math.cos(a), (r + k * f) * math.sin(a))) for x, r, f in ((-.20, .55, 0), (-.20, R - .30, 0), (-.17, R - .24, 1), (-.035, R, 1), (.035, R, 1), (.17, R - .24, 1), (.20, R - .30, 0), (.20, .55, 0))])
    for A, B in zip(ringe, ringe[1:] + ringe[:1]):
        for j in range(8): bm.faces.new((A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j]))
    return bau.objekt('rad', bm, M['stahl'], 24)


def fraesen(M, hoch):
    studio('studio_small_09', -20, .28); hinten((.018, .030, .075), 17, (-12, 8, 6), 1500)
    softbox((-8, -9, 9), (1, 0, 0), 900, 7, 6, verlauf='schraeg'); softbox((9, -5, 4), (1, 0, 0), 240, 2, 8, farbe=(1, .78, .54)); softbox((-6, -20, 4), (0, 0, 0), 2300, 15, 11, verlauf='schraeg')
    halter = gruppe('halter'); halter.rotation_euler = (math.pi, 0, 0)
    teile = foto.rohling('key', M); s = gruppe('key', *teile); s.parent = halter; blank = teile[0]; roh = blank.data.copy()
    r = gruppe('r', fraesrad(M), zyl('nabe', .85, -.34, .34, M['stahl'], fase=.05), zyl('mutter', .46, -.62, .62, M['dunkel'], n=6, fase=.05), zyl('welle', .28, -.95, 9, M['stahl'], fase=.04))
    # Schraubstock: zwei geschliffene Backen halten die Reide, darunter das Bett
    for y0, y1 in ((-1.35, -.125), (.125, 1.35)): quader('backe', -2.75, -1.45, y0, y1, -2.2, .62, M['stahl'], .07)
    for y in (-.75, .75):
        k = zyl('kopf', .30, .62, .92, M['dunkel'], 'Z', 48, .04); k.location = (-2.1, y, 0); abzug(k, bau.prisma('sk', bau.kreis(.17, 6), .74, 2, M['schacht'], 'Z', glatt=20)); k.location = (-2.1, y, 0)
    quader('bett', -40, 40, -2.6, 2.6, -2.6, -2.05, M['dunkel'], .08)
    rng = random.Random(7); spaene = []
    for i in range(130):
        c = bpy.data.curves.new('span', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = rng.uniform(.006, .013); c.extrude = rng.uniform(.01, .035); sp = c.splines.new('POLY'); m = rng.randint(7, 16); sp.points.add(m); rr = rng.uniform(.03, .09)
        for j in range(m + 1): w = j * .55; sp.points[j].co = (rr * math.cos(w), rr * math.sin(w), j * .012, 1)
        o = bpy.data.objects.new('span', c); bpy.context.scene.collection.objects.link(o); c.materials.append(M['schnitt'])
        o.location = (rng.gauss(1.4, 1.1), rng.gauss(-.2, .8), -2.03 + rng.uniform(0, .05)); o.rotation_euler = [rng.uniform(0, 6) for _ in range(3)]; spaene.append(o)
    cam = kamera(52, 5); cam.data.shift_x = 0 if hoch else -.29   # quer gehören links 38,2 % dem Text

    def pose(q):
        u = misch(bau.LANG + .25, .45, q); n = 240
        p = [(bau.LANG * i / n, bau.bart(bau.LANG * i / n) if bau.LANG * i / n >= u - .03 else bau.UNTEN) for i in range(n + 1)]
        p = [(x, z if z > bau.UNTEN + .004 else bau.UNTEN - .2) for x, z in p]; blank.data = roh.copy()
        weg = flach('weg', foto.Polygon([(0, -2)] + p + [(bau.LANG + .4, p[-1][1]), (bau.LANG + .4, -2)]).buffer(0), -1, 1, M['schnitt']); weg.parent = s
        bpy.context.view_layer.update(); abzug(blank, weg)
        # Vor dem ersten Schnitt senkt sich das Rad weich über die Spitze, erst an ihrem Ende setzt es auf
        ab = bau.LANG - .34; tief = -bau.bart(u) if u < ab else misch(-bau.bart(ab), .62, weich((u - ab) / (bau.LANG + .25 - ab)))
        # Das Rad läuft auf jedem Bild: Bei offener Blende dreht es genau eine Seite der Sechskantmutter weiter. So sieht jedes
        # Bild gleich verwischt aus, und beim Blättern flimmert nichts.
        if r.animation_data: r.animation_data_clear()
        lauf = math.pi / 3 / bpy.context.scene.render.motion_blur_shutter
        for f in (9, 10, 11): r.rotation_euler.x = (f - 10) * lauf; r.keyframe_insert('rotation_euler', frame=f)
        bpy.context.scene.frame_set(10); r.location = (u, 0, tief + 2.30)
        for i, o in enumerate(spaene): o.hide_render = i / len(spaene) > q + .08
        if hoch: blick(cam, (misch(3.0, .6, q), -13.5, 3.4), (misch(.95, .35, q), 0, .1), 0, (u, -.1, .4))
        else: blick(cam, (misch(4.2, -.2, q), -9.4, 2.5), (misch(1.05, .45, q), 0, .42), 0, (u, -.1, .4))
    return dict(pose=pose, unschaerfe=True, mass=dict(quer=(1920, 820), hoch=(880, 1100)))


ALLE = dict(dreh=schluesseldreh, zylinder=zylinderfahrt, auto=autoschluessel, fraesen=fraesen, **TUEREN, **STUECKE, **KOEPFE, **EINGANG)

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('buehne'); p.add_argument('--format', default='quer'); p.add_argument('--ziel', required=True)
    p.add_argument('--bilder', type=int, default=72); p.add_argument('--probe'); p.add_argument('--breite', type=int, default=0)
    p.add_argument('--proben', type=int, default=96, help='Lichtwege je Punkt'); p.add_argument('--schwelle', type=float, default=.015); p.add_argument('--schritt', type=int, default=1); p.add_argument('--rest', type=int, default=0)
    p.add_argument('--faeden', type=int, default=0); p.add_argument('--anker', action='store_true')
    a = p.parse_args()
    hoch = a.format == 'hoch'
    bau.leer(); M = foto.stoffe(); sz = ALLE[a.buehne](M, hoch)
    B, H = sz.get('mass', {}).get(a.format, (720, 1280) if hoch else (1600, 900))
    if a.breite: B, H = a.breite, round(a.breite * H / B)
    s = foto.einrichten(B, H, a.proben, sz.get('alpha', False), sz.get('unschaerfe', False), a.schwelle)
    for k, v in sz.get('wege', {}).items(): setattr(s.cycles, k, v)
    s.render.use_persistent_data = 'wege' in sz; s.view_settings.exposure = sz.get('belichtung', 0)
    if a.faeden: s.render.threads_mode = 'FIXED'; s.render.threads = a.faeden
    os.makedirs(a.ziel, exist_ok=True)
    qs = [(float(x), f'p{float(x):.3f}.png') for x in a.probe.split(',')] if a.probe else [(q, f'{i:03d}.png') for i, q in enumerate(sz['folge'](a.bilder) if 'folge' in sz else [i / (a.bilder - 1) for i in range(a.bilder)]) if i % a.schritt == a.rest]
    if a.anker:
        r = []
        for q, _ in qs:
            sz['pose'](q); bpy.context.view_layer.update()
            r.append({k: [round(v.x, 4), round(1 - v.y, 4)] for k, v in ((k, world_to_camera_view(s, s.camera, Vector(o))) for k, o in sz['anker'](q).items())})
        json.dump(r, open(os.path.join(a.ziel, 'anker.json'), 'w')); print('ANKER', len(r)); sys.exit()
    for q, name in qs:
        ziel = os.path.join(a.ziel, name)
        if not a.probe and os.path.exists(ziel): continue
        t0 = time.time(); sz['pose'](q); s.render.filepath = ziel; s.cycles.seed = int(q * 1000)
        bpy.ops.render.render(write_still=True); print('BILD', a.buehne, name, round(time.time() - t0, 1), flush=True)
    print('FERTIG', a.buehne, flush=True)
