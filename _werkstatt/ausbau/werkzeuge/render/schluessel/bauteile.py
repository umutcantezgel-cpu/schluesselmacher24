"""Gemeinsame Bauteile: Geometrie, Werkstoffe, Licht, Ausgabe.
Maße in Millimetern, eine Blender-Einheit ist ein Zentimeter (MM = 0,1)."""
import math
import os
import sys
import time
import warnings

warnings.filterwarnings("ignore", category=DeprecationWarning)
import bpy  # muss vor bmesh stehen
import bmesh
import numpy as np
from mathutils import Matrix, Vector

MM = 0.1
WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


# ---------------------------------------------------------------- Szene
def neu():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.render.threads_mode = "FIXED"
    s.render.threads = 2
    s.cycles.use_adaptive_sampling = True
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    s.cycles.max_bounces = 8
    s.cycles.glossy_bounces = 5
    s.cycles.diffuse_bounces = 4
    s.cycles.sample_clamp_indirect = 6
    s.cycles.caustics_reflective = True
    s.cycles.blur_glossy = 0.4
    return s


def aktiv(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def anwenden(o, mod):
    aktiv(o)
    bpy.ops.object.modifier_apply(modifier=mod.name)


# ---------------------------------------------------------------- Umrisse
def runden(ecken, schritt=5.0):
    """Vieleck aus (x, y, r) mit echten Bögen; r=0 bleibt scharf."""
    n = len(ecken)
    aus = []
    for i in range(n):
        x, y, r = ecken[i]
        p = Vector((x, y))
        a = Vector(ecken[i - 1][:2]) - p
        b = Vector(ecken[(i + 1) % n][:2]) - p
        if r <= 0 or a.length < 1e-6 or b.length < 1e-6:
            aus.append((x, y))
            continue
        la, lb = a.length, b.length
        a.normalize(); b.normalize()
        w = math.acos(max(-1, min(1, a.dot(b))))
        if w > math.pi - 1e-3:
            aus.append((x, y))
            continue
        t = r / math.tan(w / 2)
        t_max = min(la, lb) * 0.4999
        if t > t_max:
            t = t_max
            r = t * math.tan(w / 2)
        mitte = p + (a + b).normalized() * (r / math.sin(w / 2))
        p1, p2 = p + a * t - mitte, p + b * t - mitte
        w1, w2 = math.atan2(p1.y, p1.x), math.atan2(p2.y, p2.x)
        d = (w2 - w1 + math.pi) % (2 * math.pi) - math.pi
        k = max(2, int(abs(math.degrees(d)) / schritt) + 1)
        for j in range(k + 1):
            u = w1 + d * j / k
            aus.append((mitte.x + r * math.cos(u), mitte.y + r * math.sin(u)))
    sauber = []
    for q in aus:
        if not sauber or math.dist(q, sauber[-1]) > 4e-3:   # fast doppelte Punkte geben Haarlinien
            sauber.append(q)
    if math.dist(sauber[0], sauber[-1]) < 4e-3:
        sauber.pop()
    return sauber


def flaeche(pts):
    return 0.5 * sum(pts[i - 1][0] * p[1] - p[0] * pts[i - 1][1] for i, p in enumerate(pts))


def ccw(pts):
    return pts if flaeche(pts) > 0 else pts[::-1]


def einwaerts(pts, d):
    """Umriss um d nach innen versetzt, gleiche Punktzahl (für sanfte Formen)."""
    pts = ccw(pts)
    n = len(pts)
    aus = []
    for i in range(n):
        p = Vector(pts[i]); a = Vector(pts[i - 1]); b = Vector(pts[(i + 1) % n])
        t1 = (p - a).normalized(); t2 = (b - p).normalized()
        n1 = Vector((-t1.y, t1.x)); n2 = Vector((-t2.y, t2.x))
        m = n1 + n2
        m = m / max(0.4, (1 + n1.dot(n2)))
        aus.append(tuple(p + m * d))
    return aus


def kreis(cx, cy, r, n=72):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def langloch(cx, cy, lx, ly, n=24):
    r = min(lx, ly) / 2
    return runden([(cx - lx / 2, cy - ly / 2, r * .999), (cx + lx / 2, cy - ly / 2, r * .999),
                   (cx + lx / 2, cy + ly / 2, r * .999), (cx - lx / 2, cy + ly / 2, r * .999)], 90 / n * 2)


def superellipse(cx, cy, a, b, n=3.0, k=144):
    aus = []
    for i in range(k):
        t = 2 * math.pi * i / k
        c, s = math.cos(t), math.sin(t)
        aus.append((cx + a * math.copysign(abs(c) ** (2 / n), c), cy + b * math.copysign(abs(s) ** (2 / n), s)))
    # gleichmäßig neu verteilen
    q = np.array(aus + [aus[0]])
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))])
    u = np.linspace(0, s[-1], k, endpoint=False)
    return list(zip(np.interp(u, s, q[:, 0]).tolist(), np.interp(u, s, q[:, 1]).tolist()))


# ---------------------------------------------------------------- Körper
def netz(name, verts, faces):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(c * MM for c in v) for v in verts], [], faces)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o


def loft(name, ringe, zu=True):
    """Ringe gleicher Punktzahl (x, y, z) verbinden, Enden schließen."""
    n = len(ringe[0])
    v = [p for r in ringe for p in r]
    f = []
    for k in range(len(ringe) - 1):
        for i in range(n):
            j = (i + 1) % n
            f.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
    if zu:
        f.append(tuple(range(n))[::-1])
        f.append(tuple((len(ringe) - 1) * n + i for i in range(n)))
    return netz(name, v, f)


def platte(name, pts, z0, z1):
    pts = ccw(pts)
    return loft(name, [[(x, y, z0) for x, y in pts], [(x, y, z1) for x, y in pts]])


def volumen(o):
    bm = bmesh.new(); bm.from_mesh(o.data)
    v = bm.calc_volume()
    bm.free()
    return v


def schneiden(o, werkzeug, art="DIFFERENCE", weg=True):
    """Boolesche Verknüpfung mit Volumenprobe: Liefert ein Löser Unsinn, kommt der nächste dran."""
    vorher, w = volumen(o), volumen(werkzeug)
    sicher = o.data.copy()
    for loeser in ("EXACT", "MANIFOLD", "FLOAT"):
        m = o.modifiers.new("b", "BOOLEAN")
        m.operation = art
        m.solver = loeser
        m.object = werkzeug
        anwenden(o, m)
        nachher = volumen(o)
        gut = vorher - w * 1.01 - 1e-6 <= nachher <= vorher * 1.0001 if art == "DIFFERENCE" else nachher >= vorher * .999
        if gut and nachher > 0:
            break
        o.data = sicher.copy()
    else:
        raise RuntimeError(f"Verknüpfung {o.name} / {werkzeug.name} misslungen")
    if weg:
        bpy.data.objects.remove(werkzeug, do_unlink=True)
    return o


def glatt(o, grad=28):
    aktiv(o)
    bpy.ops.object.shade_smooth()
    o.data.set_sharp_from_angle(angle=math.radians(grad))
    # ebene Deckflächen flach lassen, sonst zieht die Normale zum Nutauslauf hin
    fl = [abs(p.normal.z) < 0.9995 for p in o.data.polygons]
    o.data.polygons.foreach_set("use_smooth", fl)


def entartet(o, d=2e-5):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=d)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=d)
    offen = sum(1 for e in bm.edges if not e.is_manifold)
    bm.to_mesh(o.data); bm.free()
    return offen


# ---------------------------------------------------------------- Schlüssel
def bart_linie(tiefen, erster=6.0, teilung=4.0, kante=-4.2, flach=0.9, steigung=1.0):
    """Eckpunkte der gefrästen Kante: Keilschnitte mit flachem Grund, gemeinsame Hüllkurve."""
    xs = [erster + teilung * i for i in range(len(tiefen))]

    def tiefe(x):
        return max(0.0, max(t - max(0.0, abs(x - c) - flach / 2) / steigung for c, t in zip(xs, tiefen)))
    kand = set()
    linien = []
    for c, t in zip(xs, tiefen):
        kand |= {c - flach / 2, c + flach / 2, c - flach / 2 - t * steigung, c + flach / 2 + t * steigung}
        linien += [(1 / steigung, t - (c - flach / 2) / steigung), (-1 / steigung, t + (c + flach / 2) / steigung), (0, t)]
    for i, (m1, b1) in enumerate(linien):
        for m2, b2 in linien[i + 1:]:
            if abs(m1 - m2) > 1e-9:
                kand.add((b2 - b1) / (m1 - m2))
    pts = []
    for x in sorted(k for k in kand if xs[0] - 8 < k < xs[-1] + 8):
        pts.append((x, kante + tiefe(x)))
    # gerade Zwischenpunkte entfernen
    aus = [pts[0]]
    for a, p, b in zip(pts, pts[1:], pts[2:]):
        k = (p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])
        if abs(k) > 1e-6:
            aus.append(p)
    aus.append(pts[-1])
    while len(aus) > 2 and abs(aus[1][1] - kante) < 1e-6:
        aus.pop(0)
    while len(aus) > 2 and abs(aus[-2][1] - kante) < 1e-6:
        aus.pop()
    return aus


def nut(name, y0, y1, tiefe, x0, x1, oben, dicke, flanke=0.35, fraeser=14.0):
    """Profilnut mit schrägen Flanken und rundem Auslauf des Scheibenfräsers zum Kopf hin."""
    ringe = []
    z_auf = dicke if oben else 0.0
    r = -1.0 if oben else 1.0
    auslauf = math.sqrt(max(0.01, fraeser ** 2 - (fraeser - tiefe - 0.3) ** 2))
    stellen = [x0 + auslauf * (1 - math.cos(math.pi / 2 * i / 14)) for i in range(15)] + [x1]
    for x in stellen:
        d = min(auslauf, max(0.0, x - x0))
        rest = auslauf - d
        heb = fraeser - math.sqrt(fraeser ** 2 - rest ** 2)     # so weit steht der Fräser höher
        zg = z_auf + r * (tiefe - heb)
        ho = 0.6
        def bei(z):                                             # halbe Aufweitung je Höhe
            return abs(z - zg) * flanke
        za = zg - r * (tiefe + ho)
        ringe.append([(x, y0 + 0.12, zg), (x, y1 - 0.12, zg), (x, y1 + bei(zg - r * .12) , zg - r * .12),
                      (x, y1 + bei(za), za), (x, y0 - bei(za), za), (x, y0 - bei(zg - r * .12), zg - r * .12)])
    return loft(name, ringe)


FORMEN = {
    # Kopfecken (x, y, r) vom oberen Hals gegen die Spitze; allgemein gehaltene Formen
    "rund": dict(kopf=[(-3.0, 5.4, 2.6), (-6.4, 12.0, 7.5), (-27.0, 12.0, 11.4),
                       (-27.0, -12.0, 11.4), (-6.4, -12.0, 7.5), (-3.0, -7.0, 2.2)],
                 loch=("rund", -21.6, 0, 3.0), feld=1.6),
    "eckig": dict(kopf=[(-2.6, 5.4, 2.2), (-5.4, 11.0, 4.2), (-24.6, 11.0, 5.2),
                        (-28.4, 5.2, 4.0), (-28.4, -5.2, 4.0),
                        (-24.6, -11.0, 5.2), (-5.4, -11.0, 4.2), (-2.6, -7.0, 2.0)],
                  loch=("lang", -24.0, 0, 3.8, 9.0), feld=1.5),
}


def schluessel(name, bart=None, laenge=31.0, dicke=2.3, form="rund", kopfmass=1.0, feldtiefe=0.22,
               nuten=True, erster=6.2, spitze=True):
    """Flacher Zylinderschlüssel. Blatt nach +x, Schulter bei x=0, Bart bei -y, Unterseite z=0."""
    f = FORMEN[form]
    k = kopfmass
    h = 4.2
    kopf = [(x * k if x < -4 else x, y * k if abs(y) > 7.5 else y, r * k) for x, y, r in f["kopf"]]
    p = []
    # Rücken: kleiner Absatz, dann gerade bis zur Spitze
    p += [(laenge - 2.6, h, 0.5), (0.0, h, 0.25), (0.0, 5.4, 0.5)]
    p += kopf
    p += [(0.0, -7.0, 0.7), (0.0, -h, 0.3)]
    if bart:
        lin = bart_linie(bart, erster=erster, kante=-h)
        letzter = lin[-1][0]
        # hinter dem letzten Einschnitt läuft die Kante in die Spitzenschräge
        lin = [q for q in lin if q[0] < laenge - 3.0]
        p += [(x, y, 0.07) for x, y in lin]
        if letzter < laenge - 3.2 and lin[-1][1] <= -h + 1e-6:
            pass
        p += [(laenge - 2.9, -h + 0.0, 0.3)] if lin[-1][1] <= -h + 1e-3 else []
    else:
        p += [(laenge - 3.4, -h, 0.5)]
    p += [(laenge, -0.9, 0.5), (laenge, 1.6, 0.5)]
    umriss = runden(p, 4.0)
    o = platte(name, umriss, 0, dicke)

    # Loch
    if f["loch"][0] == "rund":
        lx, ly, lr = f["loch"][1] * k, 0, f["loch"][3] * k
        loch = kreis(lx, ly, lr, 96)
        rand = lambda d: kreis(lx, ly, lr + d, 96)
    else:
        lx, ly = f["loch"][1] * k, 0
        a, b = f["loch"][3] * k, f["loch"][4] * k
        loch = langloch(lx, ly, a, b)
        rand = lambda d: langloch(lx, ly, a + 2 * d, b + 2 * d)
    # vertieftes Kopffeld beidseitig, um das Loch bleibt ein Rand stehen
    if feldtiefe:
        d = f["feld"]
        feld = [(x * k, y * k, max(.3, (r - d) * k)) for x, y, r in f["kopf"][1:-1]]
        feld = runden(feld, 4.0)
        for oben in (True, False):
            z = dicke if oben else 0.0
            r = 1 if oben else -1
            ring = lambda e, zz: [(x, y, zz) for x, y in einwaerts(feld, d * k + e)]
            w = loft("feld", [ring(0.32, z - r * feldtiefe), ring(0.22, z - r * feldtiefe * .72), ring(0.0, z), ring(-0.35, z + r * .4)])
            isl = lambda e, zz: [(x, y, zz) for x, y in rand(1.15 * k + e)]
            i = loft("insel", [isl(0.35, z - r * (feldtiefe + .3)), isl(0.30, z - r * feldtiefe), isl(0.0, z), isl(-0.3, z + r * .7)])
            schneiden(w, i)
            schneiden(o, w)
    schneiden(o, platte("loch", loch, -1, dicke + 1))
    if nuten:
        for y0, y1, t, x0, oben in ((1.05, 2.35, 0.95, -4.6, True), (-1.75, -0.55, 0.85, -3.6, True),
                                    (-0.45, 0.95, 0.95, -4.2, False), (2.75, 3.75, 0.7, -3.0, False)):
            schneiden(o, nut("nut", y0, y1, t, x0, laenge + 3, oben, dicke))
    offen = entartet(o)
    if offen:
        print("WARNUNG offene Kanten", name, offen)
    glatt(o)
    o.data.materials.clear()      # die Verknüpfungen hinterlassen leere Plätze
    o.data.polygons.foreach_set("material_index", [0] * len(o.data.polygons))
    o["laenge"] = laenge
    o["gebartet"] = bool(bart)
    o["bartende"] = erster + 4.0 * len(bart or []) + 1.0
    return o


def bart_material(o, index=1, h=4.2):
    """Seitenflächen der Einschnitte bekommen den zweiten Werkstoff (nach dem Vernickeln geschnitten)."""
    n = 0
    for p in o.data.polygons:
        c = p.center / MM
        if abs(p.normal.z) < 0.15 and 1.0 < c.x < min(o["laenge"] - 3.2, o["bartende"]) and c.y < -0.95 + 3.0 and p.normal.y < 0.1 and c.y > -h + 0.03:
            p.material_index = index
            n += 1
    return n


# ---------------------------------------------------------------- Werkstoffe
class Knoten:
    """Kleine Hilfe, um Knotenbäume lesbar zu schreiben."""

    def __init__(self, name):
        self.mat = bpy.data.materials.new(name)
        self.mat.use_nodes = True
        self.nt = self.mat.node_tree
        self.bsdf = self.nt.nodes["Principled BSDF"]

    def neu(self, typ, ein=None, **attr):
        n = self.nt.nodes.new(typ)
        for k, v in attr.items():
            setattr(n, k, v)
        for k, v in (ein or {}).items():
            self.setz(n.inputs[k], v)
        return n

    def setz(self, ziel, v):
        if isinstance(v, bpy.types.NodeSocket):
            self.nt.links.new(v, ziel)
        else:
            ziel.default_value = v

    def rechne(self, op, a, b=0.0, c=0.0, klemm=False):
        n = self.nt.nodes.new("ShaderNodeMath")
        n.operation = op
        n.use_clamp = klemm
        self.setz(n.inputs[0], a); self.setz(n.inputs[1], b); self.setz(n.inputs[2], c)
        return n.outputs[0]

    def bereich(self, v, a, b, c, d, weich=False):
        n = self.neu("ShaderNodeMapRange", {0: v, 1: a, 2: b, 3: c, 4: d})
        if weich:
            n.interpolation_type = "SMOOTHSTEP"
        return n.outputs[0]

    def abbild(self, vektor, skala=(1, 1, 1), dreh=(0, 0, 0), ort=(0, 0, 0)):
        return self.neu("ShaderNodeMapping", {"Vector": vektor, "Scale": skala, "Rotation": dreh, "Location": ort}).outputs[0]

    def rauschen(self, vektor, skala=1.0, detail=2.0, rau=0.5, verzerrt=0.0, farbe=False):
        n = self.neu("ShaderNodeTexNoise", {"Vector": vektor, "Scale": skala, "Detail": detail, "Roughness": rau, "Distortion": verzerrt})
        return n.outputs["Color" if farbe else "Fac"]

    def misch(self, f, a, b, art="MIX"):
        n = self.nt.nodes.new("ShaderNodeMix")
        n.data_type = "RGBA"
        n.blend_type = art
        self.setz(n.inputs[0], f)
        self.setz(n.inputs[6], a if isinstance(a, bpy.types.NodeSocket) else (*a, 1) if len(a) == 3 else a)
        self.setz(n.inputs[7], b if isinstance(b, bpy.types.NodeSocket) else (*b, 1) if len(b) == 3 else b)
        return n.outputs[2]

    def punkt(self, a, b):
        n = self.nt.nodes.new("ShaderNodeVectorMath")
        n.operation = "DOT_PRODUCT"
        self.setz(n.inputs[0], a); self.setz(n.inputs[1], b)
        return n.outputs["Value"]

    def trenn(self, v):
        return self.neu("ShaderNodeSeparateXYZ", {0: v}).outputs


NICKEL = (0.655, 0.625, 0.575)
NEUSILBER = (0.66, 0.615, 0.54)
MESSING = (0.80, 0.60, 0.29)
STAHL = (0.60, 0.60, 0.595)


def metall(name, farbe=NICKEL, rau=0.30, richtung=0.0, kante=0.13, kratzer=0.5, buerste=1.0, saat=0.0, feld_z=None, fraes=False, welle=0.012, fasenproben=4):
    """Satiniertes Metall: Bürststrich, Wolken in der Rauheit, einzelne Kratzer, gerundete und blankere Kanten."""
    k = Knoten(name)
    ort = k.neu("ShaderNodeTexCoord").outputs["Object"]
    v = k.abbild(ort, dreh=(0, 0, richtung), ort=(saat, saat * .7, saat * .3))
    if fraes:   # Fräsriefen quer zum Blatt
        strich = k.rauschen(k.abbild(v, (95, 25, 1.2)), 1, 3, .6)
        strich2 = k.rauschen(k.abbild(v, (260, 60, 3)), 1, 2, .6)
    else:
        strich = k.rauschen(k.abbild(v, (1.6, 70, 40)), 1, 3, .62)
        strich2 = k.rauschen(k.abbild(v, (5, 210, 120)), 1, 2, .6)
    wolke = k.rauschen(v, 1.7, 4, .6)
    fein = k.rauschen(v, 190, 2, .7)
    # Kratzer: schmale Bänder in stark gestrecktem Rauschen, mehrere Richtungen
    kr = 0.0
    for i, w in enumerate((0.35, -0.6, 1.25)):
        n = k.rauschen(k.abbild(v, (0.9, 16, 9), (0, 0, w), (3.1 * i, 1.7 * i, 0)), 1, 1, .5)
        band = k.bereich(k.rechne("ABSOLUTE", k.rechne("SUBTRACT", n, 0.5)), 0, 0.0035, 1, 0)
        mask = k.bereich(k.rauschen(v, 2.6 + i, 2, .5), .56, .66, 0, 1)
        kr = k.rechne("MAXIMUM", k.rechne("MULTIPLY", band, mask), kr)
    kr = k.rechne("MULTIPLY", kr, kratzer)
    bev = k.neu("ShaderNodeBevel", {"Radius": kante * MM}, samples=fasenproben).outputs[0]
    geo = k.neu("ShaderNodeNewGeometry")
    kant = k.bereich(k.punkt(bev, geo.outputs["Normal"]), 0.985, 0.86, 0, 1)
    r = k.rechne("MULTIPLY_ADD", k.rechne("SUBTRACT", strich, 0.5), 0.34 * buerste, rau)
    r = k.rechne("MULTIPLY_ADD", k.rechne("SUBTRACT", wolke, 0.5), 0.20, r)
    r = k.rechne("SUBTRACT", r, k.rechne("MULTIPLY", kant, 0.07))
    r = k.rechne("ADD", r, k.rechne("MULTIPLY", kr, 0.12))
    col = k.misch(k.bereich(wolke, .3, .75, 0, 1), farbe, tuple(c * .90 for c in farbe))
    col = k.misch(k.rechne("MULTIPLY", kant, .55), col, tuple(min(1, c * 1.16) for c in farbe))
    if feld_z is not None:      # geprägtes Feld liegt tiefer und ist etwas matter
        z = k.trenn(ort)[2]
        unten = k.bereich(z, feld_z[0] * MM, feld_z[1] * MM, 1, 0)
        x = k.trenn(ort)[0]
        kopf = k.bereich(x, -0.62, -0.5, 1, 0)
        m = k.rechne("MULTIPLY", unten, kopf)
        r = k.rechne("ADD", r, k.rechne("MULTIPLY", m, 0.07))
    k.setz(k.bsdf.inputs["Base Color"], col)
    k.bsdf.inputs["Metallic"].default_value = 1.0
    k.setz(k.bsdf.inputs["Roughness"], k.rechne("MAXIMUM", r, 0.09))
    hoehe = k.rechne("MULTIPLY_ADD", strich, 0.55 * buerste, k.rechne("MULTIPLY", strich2, 0.45 * buerste))
    hoehe = k.rechne("ADD", hoehe, k.rechne("MULTIPLY", fein, 0.22))
    hoehe = k.rechne("SUBTRACT", hoehe, k.rechne("MULTIPLY", kr, 0.9))
    hoehe = k.rechne("MULTIPLY", hoehe, k.rechne("SUBTRACT", 1.0, k.rechne("MULTIPLY", kant, .85)))   # Kanten bleiben ruhig
    b1 = k.neu("ShaderNodeBump", {"Strength": 0.30 if not fraes else 0.5, "Distance": 0.0009, "Height": hoehe, "Normal": bev})
    wn = k.rauschen(v, 0.9, 1, .4)
    b2 = k.neu("ShaderNodeBump", {"Strength": 0.35, "Distance": welle, "Height": wn, "Normal": b1.outputs[0]})
    k.setz(k.bsdf.inputs["Normal"], b2.outputs[0])
    return k.mat


def kunststoff(name, farbe=(0.012, 0.012, 0.013), rau=0.42, korn=1.0, kornskala=95, kante=0.25, glanz=0.5):
    k = Knoten(name)
    ort = k.neu("ShaderNodeTexCoord").outputs["Object"]
    bev = k.neu("ShaderNodeBevel", {"Radius": kante * MM}, samples=6).outputs[0]
    vor = k.neu("ShaderNodeTexVoronoi", {"Vector": ort, "Scale": kornskala}).outputs["Distance"]
    fein = k.rauschen(ort, kornskala * 1.7, 2, .6)
    wolke = k.rauschen(ort, 1.3, 4, .6)
    h = k.rechne("ADD", k.rechne("MULTIPLY", vor, .6), k.rechne("MULTIPLY", fein, .5))
    b = k.neu("ShaderNodeBump", {"Strength": 0.32 * korn, "Distance": 0.0022, "Height": h, "Normal": bev})
    k.setz(k.bsdf.inputs["Normal"], b.outputs[0])
    k.bsdf.inputs["Base Color"].default_value = (*farbe, 1)
    k.setz(k.bsdf.inputs["Roughness"], k.rechne("MULTIPLY_ADD", k.rechne("SUBTRACT", wolke, .5), .16, rau))
    k.bsdf.inputs["Specular IOR Level"].default_value = glanz
    return k.mat


def holz(name, hell=(0.66, 0.485, 0.31), dunkel=(0.50, 0.335, 0.185), pore=(0.23, 0.14, 0.075), ring=0.30,
         kern=(-4.0, -7.0), rau=0.55, porenstaerke=1.0, saat=0.0, brett=None, drehung=0.0, unruhe=1.0):
    """Eiche als räumlicher Stamm: Jahrringe um eine Achse entlang x, Poren im Frühholz, feine Fasern."""
    k = Knoten(name)
    ort = k.neu("ShaderNodeTexCoord").outputs["Object"]
    if drehung:
        ort = k.abbild(ort, dreh=(0, 0, drehung))
    fuge = None
    if brett:       # Bretter mit eigenem Versatz und feiner Fuge
        y = k.trenn(ort)[1]
        yb = k.rechne("DIVIDE", k.rechne("ADD", y, 1000 * brett + brett * .37), brett)
        nr = k.rechne("FLOOR", yb)
        im = k.rechne("FRACT", yb)
        fuge = k.bereich(k.rechne("ABSOLUTE", k.rechne("SUBTRACT", im, .5)), .5 - .035 / brett, .5 - .012 / brett, 0, 1)
        zu = k.neu("ShaderNodeTexWhiteNoise", {"W": nr}, noise_dimensions="1D").outputs["Color"]
        v = k.nt.nodes.new("ShaderNodeVectorMath"); v.operation = "MULTIPLY_ADD"
        k.setz(v.inputs[0], zu); v.inputs[1].default_value = (90, 3.0, 3.0); k.setz(v.inputs[2], ort)
        ort = v.outputs[0]
        zf = k.trenn(zu)[0]
    v = k.abbild(ort, ort=(saat, 0, 0))
    x, y, z = k.trenn(v)
    lang = k.rauschen(k.abbild(v, (0.045, .22, .22)), 1, 3, .5)
    kurz = k.rauschen(k.abbild(v, (0.30, 1.3, 1.3)), 1, 3, .55)
    dy = k.rechne("SUBTRACT", y, kern[0]); dz = k.rechne("SUBTRACT", z, kern[1])
    r = k.rechne("SQRT", k.rechne("ADD", k.rechne("MULTIPLY", dy, dy), k.rechne("MULTIPLY", dz, dz)))
    r = k.rechne("ADD", r, k.rechne("MULTIPLY", k.rechne("SUBTRACT", lang, .5), 6.5 * unruhe))
    r = k.rechne("ADD", r, k.rechne("MULTIPLY", k.rechne("SUBTRACT", kurz, .5), .55 * unruhe))
    phase = k.rechne("DIVIDE", r, ring)
    fr = k.rechne("FRACT", phase)
    jahr = k.neu("ShaderNodeTexWhiteNoise", {"W": k.rechne("FLOOR", phase)}, noise_dimensions="1D").outputs["Value"]
    frueh = k.rechne("MULTIPLY", k.bereich(fr, .0, .10, 0, 1, True), k.bereich(fr, .22, .55, 1, 0, True))
    faser = k.rauschen(k.abbild(v, (0.8, 42, 42)), 1, 4, .65)
    faser2 = k.rauschen(k.abbild(v, (0.25, 11, 11)), 1, 3, .6)
    pn = k.rauschen(k.abbild(v, (1.7, 48, 48)), 1, 1.5, .5)
    pmask = k.rechne("ADD", .025, k.rechne("MULTIPLY", frueh, .105))
    poren = k.rechne("MULTIPLY", k.bereich(pn, k.rechne("SUBTRACT", .74, pmask), k.rechne("SUBTRACT", .80, pmask), 0, 1), porenstaerke)
    # Markstrahlen: kurze feine Striche
    st = k.bereich(k.rauschen(k.abbild(v, (1.1, 30, 9), ort=(7, 3, 1)), 1, 0, .5), .74, .80, 0, .35)
    ton = k.rechne("ADD", k.rechne("MULTIPLY", frueh, .42), k.rechne("MULTIPLY", k.rechne("SUBTRACT", faser2, .5), .9))
    ton = k.rechne("ADD", ton, k.rechne("MULTIPLY", k.rechne("SUBTRACT", jahr, .5), .22))
    ton = k.rechne("ADD", ton, k.rechne("MULTIPLY", k.rechne("SUBTRACT", faser, .5), .55))
    ton = k.rechne("ADD", ton, k.rechne("MULTIPLY", k.rechne("SUBTRACT", kurz, .45), .5))
    if brett:
        ton = k.rechne("ADD", ton, k.rechne("MULTIPLY", k.rechne("SUBTRACT", zf, .5), .3))
    col = k.misch(k.bereich(ton, -.15, .85, 0, 1), hell, dunkel)
    col = k.misch(st, col, dunkel)
    col = k.misch(k.rechne("MULTIPLY", poren, .72), col, pore)
    h = k.rechne("SUBTRACT", k.rechne("MULTIPLY", faser, .35), k.rechne("MULTIPLY", poren, 1.0))
    if fuge is not None:
        col = k.misch(k.rechne("MULTIPLY", fuge, .85), col, tuple(c * .35 for c in pore))
        h = k.rechne("SUBTRACT", h, k.rechne("MULTIPLY", fuge, 3))
    k.setz(k.bsdf.inputs["Base Color"], col)
    k.setz(k.bsdf.inputs["Roughness"], k.rechne("ADD", rau, k.rechne("MULTIPLY", poren, .2)))
    k.bsdf.inputs["Specular IOR Level"].default_value = .35
    b = k.neu("ShaderNodeBump", {"Strength": .55, "Distance": .006, "Height": h})
    k.setz(k.bsdf.inputs["Normal"], b.outputs[0])
    return k.mat


def schiefer(name, farbe=(0.075, 0.080, 0.088), rau=0.58):
    """Geschliffener dunkler Schiefer: Wolken, feine Körnung, flache Spaltstufen, einzelne helle Einschlüsse."""
    k = Knoten(name)
    v = k.neu("ShaderNodeTexCoord").outputs["Object"]
    gross = k.rauschen(v, .16, 5, .6, .6)
    mittel = k.rauschen(k.abbild(v, (.55, 1.0, 1), (0, 0, .5)), .9, 7, .62, .9)
    fein = k.rauschen(v, 14, 6, .7)
    korn = k.rauschen(v, 70, 2, .7)
    stufe = k.bereich(mittel, .44, .50, 0, 1, True)
    stufe2 = k.bereich(mittel, .56, .60, 0, 1, True)
    punkte = k.bereich(k.rauschen(v, 34, 1, .5), .735, .77, 0, 1)
    ton = k.rechne("ADD", k.rechne("MULTIPLY", gross, .8), k.rechne("MULTIPLY", mittel, .55))
    col = k.misch(k.bereich(ton, .45, .95, 0, 1), tuple(c * .72 for c in farbe), tuple(c * 1.45 for c in farbe))
    col = k.misch(k.bereich(fein, .35, .75, 0, .5), col, tuple(c * 1.6 for c in farbe))
    col = k.misch(k.rechne("MULTIPLY", punkte, .35), col, (.20, .20, .19))
    k.setz(k.bsdf.inputs["Base Color"], col)
    k.setz(k.bsdf.inputs["Roughness"], k.rechne("ADD", rau, k.rechne("MULTIPLY", k.rechne("SUBTRACT", fein, .5), .35)))
    k.bsdf.inputs["Specular IOR Level"].default_value = .42
    h = k.rechne("ADD", k.rechne("MULTIPLY", stufe, .55), k.rechne("MULTIPLY", stufe2, .45))
    h = k.rechne("ADD", h, k.rechne("MULTIPLY", fein, .55))
    h = k.rechne("ADD", h, k.rechne("MULTIPLY", korn, .16))
    b = k.neu("ShaderNodeBump", {"Strength": .75, "Distance": .035, "Height": h})
    k.setz(k.bsdf.inputs["Normal"], b.outputs[0])
    return k.mat


def papier(name, farbe=(0.62, 0.63, 0.635), korn=1.0):
    k = Knoten(name)
    v = k.neu("ShaderNodeTexCoord").outputs["Object"]
    fein = k.rauschen(v, 38, 5, .72)
    faser = k.rauschen(k.abbild(v, (9, 34, 1), (0, 0, .7)), 1, 3, .6, 1.5)
    wolke = k.rauschen(v, .5, 4, .6)
    ton = k.rechne("ADD", k.rechne("MULTIPLY", fein, .5), k.rechne("MULTIPLY", wolke, .5))
    k.setz(k.bsdf.inputs["Base Color"], k.misch(k.bereich(ton, .3, .7, 0, 1), tuple(c * .965 for c in farbe), tuple(min(1, c * 1.025) for c in farbe)))
    k.bsdf.inputs["Roughness"].default_value = .9
    k.bsdf.inputs["Specular IOR Level"].default_value = .2
    h = k.rechne("ADD", k.rechne("MULTIPLY", fein, .7), k.rechne("MULTIPLY", faser, .4))
    b = k.neu("ShaderNodeBump", {"Strength": .28 * korn, "Distance": .007, "Height": h})
    k.setz(k.bsdf.inputs["Normal"], b.outputs[0])
    return k.mat


def ebene(name, groesse, werkstoff, z=0.0):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, z))
    o = bpy.context.object
    o.name = name
    o.scale = (groesse[0], groesse[1], 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(werkstoff)
    return o


# ---------------------------------------------------------------- Licht
def umgebung(kaesten, decke=0.75, horizont=0.55, boden=0.35, staerke=1.0, drehung=0.0, b=768):
    """Gemaltes Studio-Umfeld: (azimut, höhe, breite, höhe°, helligkeit, weichheit°[, farbe])."""
    h = b // 2
    az = (np.arange(b) + .5) / b * 360 - 180
    el = (np.arange(h) + .5) / h * 180 - 90
    A, E = np.meshgrid(az, el)
    grund = np.where(E >= 0, horizont + (decke - horizont) * (np.clip(E, 0, 90) / 90) ** .8,
                     horizont + (boden - horizont) * (np.clip(-E, 0, 90) / 90) ** .6)
    bild = np.repeat(grund[..., None], 3, axis=2).astype(np.float32)
    R = np.radians
    d = np.stack([np.cos(R(E)) * np.sin(R(A)), np.cos(R(E)) * np.cos(R(A)), np.sin(R(E))], -1)
    for q in kaesten:
        a0, e0, wb, wh, hell, weich = q[:6]
        farbe = np.array(q[6] if len(q) > 6 else (1, 1, 1), dtype=np.float32)
        c = np.array([math.cos(R(e0)) * math.sin(R(a0)), math.cos(R(e0)) * math.cos(R(a0)), math.sin(R(e0))])
        rechts = np.array([math.cos(R(a0)), -math.sin(R(a0)), 0.0])
        auf = np.cross(rechts, c)
        auf = auf if auf[2] >= 0 else -auf
        t = d @ c
        x = np.degrees(np.arctan2(d @ rechts, np.maximum(t, 1e-4)))
        y = np.degrees(np.arctan2(d @ auf, np.maximum(t, 1e-4)))
        m = np.clip((wb / 2 - np.abs(x)) / weich + .5, 0, 1) * np.clip((wh / 2 - np.abs(y)) / weich + .5, 0, 1) * (t > 0)
        m = m * m * (3 - 2 * m)
        bild = bild * (1 - m[..., None]) + farbe * hell * m[..., None] if hell < 1 and len(q) > 7 else bild + farbe * hell * m[..., None]
    img = bpy.data.images.new("umfeld", b, h, float_buffer=True)
    img.colorspace_settings.name = "Linear Rec.709"
    rgba = np.concatenate([bild, np.ones((h, b, 1), np.float32)], -1).astype(np.float32)
    img.pixels.foreach_set(rgba.ravel())
    img.update()
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = img
    mp = nt.nodes.new("ShaderNodeMapping"); tc = nt.nodes.new("ShaderNodeTexCoord")
    # Blender: Bildmitte liegt bei -y? Azimut 0 wird hier auf +y gelegt.
    mp.inputs["Rotation"].default_value = (0, 0, math.radians(90 + drehung))
    nt.links.new(tc.outputs["Generated"], mp.inputs[0]); nt.links.new(mp.outputs[0], env.inputs[0])
    nt.links.new(env.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = staerke
    w.cycles.sampling_method = "MANUAL"
    w.cycles.sample_map_resolution = 512
    return w


def flaechenlicht(ort, ziel, groesse, watt, farbe=(1, 1, 1), spread=180, sichtbar=True):
    d = bpy.data.lights.new("licht", "AREA")
    d.shape = "RECTANGLE"
    d.size, d.size_y = groesse
    d.energy = watt
    d.color = farbe
    d.spread = math.radians(spread)
    o = bpy.data.objects.new("licht", d)
    bpy.context.collection.objects.link(o)
    o.location = ort
    o.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = False
    o.visible_glossy = sichtbar
    return o


def karte(ort, ziel, groesse, stufen, farbe=(1, 1, 1), rollen=0.0, staerke=1.0):
    """Leuchtende Verlaufskarte in endlicher Entfernung: stufen = [(0..1 entlang der Breite, Helligkeit), ...]."""
    bpy.ops.mesh.primitive_plane_add(size=1)
    o = bpy.context.object
    o.scale = (*groesse, 1)
    o.location = ort
    q = (Vector(ziel) - Vector(ort)).to_track_quat("Z", "Y")
    o.rotation_euler = (q @ Matrix.Rotation(math.radians(rollen), 4, "Z").to_quaternion()).to_euler()
    m = bpy.data.materials.new("karte"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord"); tr = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], tr.inputs[0])
    kurve = nt.nodes.new("ShaderNodeValToRGB"); kurve.color_ramp.interpolation = "EASE"
    e = kurve.color_ramp.elements
    top = max(h for _, h in stufen)
    while len(e) < len(stufen):
        e.new(0.5)
    for el, (x, h) in zip(e, stufen):
        el.position = x; el.color = (h / top,) * 3 + (1,)
    nt.links.new(tr.outputs[0], kurve.inputs[0])
    # Ränder der Karte weich auslaufen lassen
    rand = None
    for i in (0, 1):
        a = nt.nodes.new("ShaderNodeMath"); a.operation = "SUBTRACT"; a.inputs[1].default_value = .5
        nt.links.new(tr.outputs[i], a.inputs[0])
        b = nt.nodes.new("ShaderNodeMath"); b.operation = "ABSOLUTE"; nt.links.new(a.outputs[0], b.inputs[0])
        c = nt.nodes.new("ShaderNodeMapRange"); c.interpolation_type = "SMOOTHSTEP"
        c.inputs[1].default_value = .30; c.inputs[2].default_value = .5; c.inputs[3].default_value = 1; c.inputs[4].default_value = 0
        nt.links.new(b.outputs[0], c.inputs[0])
        if rand is None:
            rand = c.outputs[0]
        else:
            d = nt.nodes.new("ShaderNodeMath"); d.operation = "MULTIPLY"
            nt.links.new(rand, d.inputs[0]); nt.links.new(c.outputs[0], d.inputs[1]); rand = d.outputs[0]
    st = nt.nodes.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = top * staerke
    nt.links.new(rand, st.inputs[0])
    mi = nt.nodes.new("ShaderNodeMix"); mi.data_type = "RGBA"; mi.blend_type = "MULTIPLY"; mi.inputs[0].default_value = 1
    nt.links.new(kurve.outputs[0], mi.inputs[6]); mi.inputs[7].default_value = (*farbe, 1)
    em = nt.nodes.new("ShaderNodeEmission"); nt.links.new(mi.outputs[2], em.inputs[0]); nt.links.new(st.outputs[0], em.inputs[1])
    # nur zur Szene hin leuchten
    geo = nt.nodes.new("ShaderNodeNewGeometry"); tp = nt.nodes.new("ShaderNodeBsdfTransparent"); ms = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(geo.outputs["Backfacing"], ms.inputs[0]); nt.links.new(em.outputs[0], ms.inputs[1]); nt.links.new(tp.outputs[0], ms.inputs[2])
    out = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(ms.outputs[0], out.inputs[0])
    o.data.materials.append(m)
    o.visible_camera = False
    o.visible_shadow = False
    return o


def kamera(ort, ziel, brennweite, rollen=0.0, blende=None, schaerfe=None):
    d = bpy.data.cameras.new("kamera")
    d.lens = brennweite
    d.clip_start = 0.05
    d.clip_end = 2000
    o = bpy.data.objects.new("kamera", d)
    bpy.context.collection.objects.link(o)
    o.location = ort
    q = (Vector(ziel) - Vector(ort)).to_track_quat("-Z", "Y")
    o.rotation_euler = (q @ Matrix.Rotation(math.radians(rollen), 4, "Z").to_quaternion()).to_euler()
    if blende:
        d.dof.use_dof = True
        d.dof.focus_distance = (Vector(schaerfe or ziel) - Vector(ort)).length
        # eine Einheit ist 1 cm, Cycles rechnet mit 1 m: Blende um 100 kleiner angeben
        d.dof.aperture_fstop = blende / 100
        d.dof.aperture_blades = 0
    bpy.context.scene.camera = o
    return o


def liegt_auf(o, z=0.0):
    """Objekt senkrecht so verschieben, dass sein tiefster Punkt auf z liegt."""
    bpy.context.view_layer.update()
    tief = min((o.matrix_world @ v.co).z for v in o.data.vertices)
    o.location.z += z - tief + 0.0002
    bpy.context.view_layer.update()


# ---------------------------------------------------------------- Ausgabe
def ausgabe(name, breite, hoehe, proben, transparent=False, look="AgX - Medium High Contrast", belichtung=0.0,
            schwelle=0.03, exr=False, ordner="probe", feld=None):
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y = breite, hoehe
    s.render.resolution_percentage = 100
    s.cycles.samples = proben
    s.cycles.adaptive_min_samples = min(24, proben)
    s.render.use_border = s.render.use_crop_to_border = feld is not None
    if feld:        # Ausschnitt in Endauflösung: x0, x1, y0, y1 als Anteil, y von unten
        s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = feld
    s.cycles.adaptive_threshold = schwelle
    s.render.film_transparent = transparent
    if look:
        s.view_settings.view_transform = "AgX"
        s.view_settings.look = look
    else:
        s.view_settings.view_transform = "Standard"
    s.view_settings.exposure = belichtung
    pfad = os.path.join(WURZEL, ordner, name)
    f = s.render.image_settings
    if exr:
        f.file_format = "OPEN_EXR"; f.color_mode = "RGBA"; f.color_depth = "32"
        s.render.filepath = pfad + ".exr"
    else:
        f.file_format = "PNG"; f.color_mode = "RGB"; f.color_depth = "8"; f.compression = 60
        s.render.filepath = pfad + ".png"
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"RENDER {name} {breite}x{hoehe} {proben} Proben {time.time() - t:.1f} s", flush=True)
    return s.render.filepath


def exr_lesen(pfad):
    i = bpy.data.images.load(pfad)
    i.colorspace_settings.name = "Linear Rec.709"
    b, h = i.size
    a = np.empty(b * h * 4, np.float32)
    i.pixels.foreach_get(a)
    return a.reshape(h, b, 4)


def png_schreiben(pfad, rgb):
    """rgb 0..1 bereits sRGB-kodiert, Zeile 0 unten."""
    h, b = rgb.shape[:2]
    i = bpy.data.images.new("aus", b, h, alpha=False, float_buffer=False)
    i.colorspace_settings.name = "sRGB"
    a = np.ones((h, b, 4), np.float32); a[..., :3] = np.clip(rgb, 0, 1)
    i.pixels.foreach_set(a.ravel())
    i.filepath_raw = pfad
    i.file_format = "PNG"
    i.save()


def srgb(x):
    x = np.clip(x, 0, None)
    return np.where(x <= .0031308, 12.92 * x, 1.055 * np.power(np.maximum(x, 1e-9), 1 / 2.4) - .055)


def auf_weiss(exr, ziel, belichtung=1.0, kontrast=1.0, schulter=0.72, schatten=1.0, schwelle=0.02, rand=0.10, versatz=(0, 0)):
    """Freisteller über reinem Weiß: Vordergrund mit weicher Schulter, Schatten läuft vor dem Rand aus."""
    a = exr_lesen(exr)
    al = np.clip(a[..., 3:4], 0, 1)
    rgb = a[..., :3] / np.maximum(al, 1e-4) * belichtung
    if kontrast != 1.0:
        rgb = 0.18 * np.power(np.maximum(rgb, 0) / 0.18, kontrast)
    s = schulter
    rgb = np.where(rgb > s, s + (1 - s) * (1 - np.exp(-(rgb - s) / (1 - s))), rgb)
    h, b = al.shape[:2]
    # Schattenanteil (schwarz mit Teildeckung) am Rand sicher auf null
    y, x = np.mgrid[0:h, 0:b]
    d = np.minimum(np.minimum(x, b - 1 - x), np.minimum(y, h - 1 - y)) / h
    f = np.clip(d / rand, 0, 1); f = (f * f * (3 - 2 * f))[..., None]
    # reiner Schatten ist schwarz mit Teildeckung; er wird weich verstärkt, ohne schwarz zuzulaufen
    dunkel = 1 - np.clip(rgb.max(-1, keepdims=True) / 0.12, 0, 1)
    al2 = np.where(al < 0.995, np.clip((al - schwelle) / (1 - schwelle), 0, 1), al)
    al2 = al2 * (1 + (schatten - 1) * (1 - al2) * dunkel)
    al2 = np.where(al < .995, al2 * f, al2)
    aus = rgb * al2 + (1 - al2)
    aus = srgb(aus)
    # Rundungsrest: alles knapp unter Weiß im freien Grund ist Weiß
    aus = np.where((al2 < 0.004), 1.0, aus)
    aus = np.roll(aus, versatz[::-1], (0, 1))      # Motiv mittig; der Rand ist reinweiß, darum verlustfrei
    png_schreiben(ziel, aus)
    rand_px = np.concatenate([aus[0], aus[-1], aus[:, 0], aus[:, -1]])
    print("RAND min", int(round(float(rand_px.min()) * 255)), "max", int(round(float(rand_px.max()) * 255)))


def argumente(standard="probe"):
    a = sys.argv[1:]
    return a[0] if a else standard
