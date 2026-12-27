"""Foto-Werkstatt für die Website (A-197): Werkstoffe aus Materialscans, Licht aus echten Studios, Modelle mit Fertigungsspuren.

Maß wie in bau.py: 1 Einheit = 10 mm. Scans und Lichtkarten sind gemeinfrei (CC0, ambientcg.com und polyhaven.com) und
liegen nicht im Repo: `quellen.sh <ordner>` lädt sie, SM24_FILM zeigt auf den Arbeitsordner (quelle/tex, quelle/hdr, schrift)."""
import os, math, glob
import bpy, bmesh
from mathutils import Vector
from shapely.geometry import Polygon, Point, box
from shapely.ops import unary_union
import bau
from bau import TAU, abzug, gruppe, objekt, quader, zyl, dreh, text, kreis

ORT = lambda: os.path.join(os.environ.get('SM24_FILM', bau.HIER), 'quelle')


# ---------------------------------------------------------------- Licht
def studio(karte, drehung=0.0, staerke=1.0, grund=None):
    """Echte Studioaufnahme als Rundum-Licht; die Kamera sieht davon nichts (freigestellt oder grund als Farbe)."""
    s = bpy.context.scene; w = bpy.data.worlds.new('studio'); w.use_nodes = True; s.world = w
    n, l = w.node_tree.nodes, w.node_tree.links
    t = n.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(os.path.join(ORT(), 'hdr', karte + '.hdr'), check_existing=True)
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(drehung))
    l.new(tc.outputs['Generated'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], t.inputs['Vector']); l.new(t.outputs['Color'], n['Background'].inputs['Color'])
    n['Background'].inputs['Strength'].default_value = staerke
    if grund:
        lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader'); hg = n.new('ShaderNodeBackground'); hg.inputs['Color'].default_value = (*grund, 1)
        l.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); l.new(n['Background'].outputs[0], mx.inputs[1]); l.new(hg.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['World Output'].inputs['Surface'])
    s['art'] = 'foto'
    return mp


def softbox(ort, ziel, watt, b=4.0, h=None, farbe=(1, .97, .93), verlauf=True):
    """Flächenlicht mit weichem Helligkeitsabfall zum Rand, wie eine bespannte Leuchte."""
    d = bpy.data.lights.new('sb', 'AREA'); d.energy = watt; d.color = farbe; d.shape = 'RECTANGLE'; d.size = b; d.size_y = h or b
    if verlauf:
        d.use_nodes = True; n, l = d.node_tree.nodes, d.node_tree.links; e = n['Emission']
        g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.vector_type = 'POINT'; mp.inputs['Location'].default_value = (-.5, -.5, 0)
        if verlauf == 'schraeg':      # hell oben links, dunkel unten rechts: ergibt auf blankem Blech einen Verlauf
            ln = n.new('ShaderNodeVectorMath'); ln.operation = 'DOT_PRODUCT'; ln.inputs[1].default_value = (.62, -.78, 0)
        else: ln = n.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'
        mr = n.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHERSTEP'
        a, z, h1, h0 = (-.62, .55, 1.5, .02) if verlauf == 'schraeg' else (.12, .72, 1.25, .12); mr.inputs['From Min'].default_value = a; mr.inputs['From Max'].default_value = z; mr.inputs['To Min'].default_value = h1; mr.inputs['To Max'].default_value = h0
        l.new(g.outputs['Parametric'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], ln.inputs[0]); l.new(ln.outputs['Value'], mr.inputs['Value']); l.new(mr.outputs['Result'], e.inputs['Strength'])
    o = bpy.data.objects.new('sb', d); bpy.context.scene.collection.objects.link(o); o.location = ort
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y')
    o.visible_camera = False      # nur Licht und Spiegelung, nie selbst im Bild
    return o


def fahne(ort, ziel, b, h):
    """Schwarze Tafel neben dem Motiv: gibt blankem Metall seine dunkle Kante."""
    o = quader('fahne', -b / 2, b / 2, -.01, .01, -h / 2, h / 2, bau.stoff('schwarz', (.002, .002, .002), metall=0, rau=1)); o.location = ort
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(ziel) - Vector(ort)).to_track_quat('Y', 'Z'); o.visible_camera = False
    return o


# ---------------------------------------------------------------- Werkstoffe
def scan(satz, art):
    f = [p for p in glob.glob(os.path.join(ORT(), 'tex', satz, '*')) if art in os.path.basename(p)]
    if not f: raise FileNotFoundError(f'{satz}/{art}')
    b = bpy.data.images.load(f[0], check_existing=True); b.colorspace_settings.name = 'sRGB' if art == 'Color' and satz[:4] in ('Wood', 'Pape', 'Card', 'Pain', 'Conc', 'Leat') else 'Non-Color'
    return b


class Bau:
    """Kleine Hilfe, um Knotennetze lesbar zu halten."""
    def __init__(self, name):
        self.m = bpy.data.materials.new(name); self.m.use_nodes = True; self.n, self.l = self.m.node_tree.nodes, self.m.node_tree.links
        self.b = self.n['Principled BSDF']; self.tc = self.n.new('ShaderNodeTexCoord')
    def neu(self, art, **w):
        k = self.n.new('ShaderNode' + art)
        for a, v in w.items(): setattr(k, a, v)
        return k
    def setze(self, k, **w):
        for a, v in w.items():
            s = k.inputs[a.replace('_', ' ')]
            if isinstance(v, bpy.types.NodeSocket): self.l.new(v, s)
            else: s.default_value = v
        return k
    def ort(self, skala, dreh=(0, 0, 0), versatz=(0, 0, 0), quelle='Object'):
        k = self.neu('Mapping'); s = skala if isinstance(skala, (tuple, list)) else (skala,) * 3
        return self.setze(k, Vector=self.tc.outputs[quelle], Scale=s, Rotation=dreh, Location=versatz).outputs[0]
    def bild(self, satz, art, wo):
        k = self.neu('TexImage', image=scan(satz, art), projection='BOX', projection_blend=.25); self.l.new(wo, k.inputs['Vector']); return k.outputs['Color']
    def rechne(self, op, a, b=0.0, c=None):
        k = self.neu('Math', operation=op)
        for i, v in enumerate((a, b) if c is None else (a, b, c)):
            if isinstance(v, bpy.types.NodeSocket): self.l.new(v, k.inputs[i])
            else: k.inputs[i].default_value = v
        return k.outputs[0]
    def spanne(self, v, a, b, c, d): return self.setze(self.neu('MapRange'), Value=v, From_Min=a, From_Max=b, To_Min=c, To_Max=d).outputs['Result']
    def rausch(self, wo, detail=4, rau=.55): return self.setze(self.neu('TexNoise'), Vector=wo, Scale=1.0, Detail=detail, Roughness=rau).outputs['Fac']
    def mische(self, f, a, b):
        k = self.neu('Mix', data_type='RGBA'); self.setze(k, Factor=f)
        for i, v in ((6, a), (7, b)):
            if isinstance(v, bpy.types.NodeSocket): self.l.new(v, k.inputs[i])
            else: k.inputs[i].default_value = (*v, 1)
        return k.outputs[2]
    def relief(self, hoehe, staerke, abstand, normale=None):
        k = self.setze(self.neu('Bump'), Height=hoehe, Strength=staerke, Distance=abstand)
        if normale: self.l.new(normale, k.inputs['Normal'])
        return k.outputs['Normal']


def metall(name, farbe, rau=.2, *, kante=.012, schliff=None, kratzer=.5, finger=.35, abrieb=None, wolke=.25, spur=0.0, anis=0.0, fein=1.0):
    """Blankes Metall: Kanten gebrochen, feine Kratzer, Griffspuren, wolkige Politur; abrieb = Farbe an abgenutzten Kanten.
    schliff: Achse, entlang der geschliffen oder gefräst wurde, mit „o“ davor (oZ) rundum gedreht; spur: Tiefe der Frässpuren."""
    k = Bau(name); b = k.b
    nrm = k.setze(k.neu('Bevel', samples=6), Radius=kante).outputs[0] if kante else None
    r = rau
    w = k.rausch(k.ort(1.7), 5); r = k.rechne('ADD', k.rechne('MULTIPLY', k.rechne('SUBTRACT', w, .5), wolke * .5), rau)
    if finger: r = k.rechne('ADD', r, k.rechne('MULTIPLY', k.bild('Fingerprints002', 'Color', k.ort(.42, (0, .3, .5))), finger * .34))
    ho = None
    if kratzer:
        a = k.bild('Scratches003', 'Color', k.ort(.33, (.2, .5, .1))); c = k.bild('Scratches005', 'Color', k.ort(.61, (0, 1.1, .4), (.3, .1, .7)))
        ho = k.rechne('MAXIMUM', a, k.rechne('MULTIPLY', c, .7)); r = k.rechne('ADD', r, k.rechne('MULTIPLY', ho, kratzer * .30))
    if schliff:
        s = [130.0 * fein] * 3; s['XYZ'.index(schliff[-1])] = 1.1 * fein
        if schliff[0] == 'o': s = [130.0 * fein if x == 1.1 * fein else 1.1 * fein for x in s]      # Drehteil: Rillen laufen rundum
        z = k.rausch(k.ort(s), 3, .7)
        r = k.rechne('ADD', r, k.rechne('MULTIPLY', k.rechne('SUBTRACT', z, .5), .22))
        nrm = k.relief(z, .10 + spur, .003 / fein, nrm)
    if ho: nrm = k.relief(k.rechne('MULTIPLY', ho, -1.0), .16 * kratzer, .003, nrm)
    fa = farbe
    if abrieb:
        g = k.neu('NewGeometry'); v = k.neu('VectorMath', operation='DOT_PRODUCT'); k.l.new(g.outputs['Normal'], v.inputs[0])
        k.l.new(k.setze(k.neu('Bevel', samples=4), Radius=kante * 2.2).outputs[0], v.inputs[1])
        maske = k.rechne('MULTIPLY', k.spanne(v.outputs['Value'], .985, .90, 0, 1), k.spanne(k.rausch(k.ort(9), 4), .48, .62, 0, 1)); fa = k.mische(maske, farbe, abrieb)
    k.setze(b, Metallic=1.0, Roughness=k.rechne('MINIMUM', k.rechne('MAXIMUM', r, .05), .8), Anisotropic=anis)
    if isinstance(fa, bpy.types.NodeSocket): k.l.new(fa, b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*fa, 1)
    if nrm: k.l.new(nrm, b.inputs['Normal'])
    return k.m


def kunststoff(name, farbe, rau=.42, *, narbe=.25, fein=55, kante=.02, finger=.5, kratzer=.25):
    """Spritzguss: feine Narbung, Griffglanz, gebrochene Kanten."""
    k = Bau(name); n0 = k.rausch(k.ort(fein), 2, .5); nrm = k.setze(k.neu('Bevel', samples=6), Radius=kante).outputs[0] if kante else None
    r = k.rechne('ADD', k.rechne('MULTIPLY', k.bild('Fingerprints002', 'Color', k.ort(.36, (0, .2, .9))), -finger * .22), rau)
    ho = k.bild('Scratches003', 'Color', k.ort(.29, (.4, .1, .2))); r = k.rechne('ADD', r, k.rechne('MULTIPLY', ho, kratzer * .3))
    nrm = k.relief(n0, narbe, .006, nrm); k.setze(k.b, Metallic=0.0, Roughness=k.rechne('MAXIMUM', r, .08), Normal=nrm, IOR=1.49); k.b.inputs['Base Color'].default_value = (*farbe, 1)
    return k.m


def lack(name, farbe, rau=.3, *, welle=.03, kante=.03, klar=.6):
    """Pulverlack mit leichter Orangenhaut und Klarglanz."""
    k = Bau(name); nrm = k.relief(k.rausch(k.ort(9), 2, .4), welle, .02, k.setze(k.neu('Bevel', samples=4), Radius=kante).outputs[0])
    r = k.rechne('ADD', k.rechne('MULTIPLY', k.bild('SurfaceImperfections001', 'Color', k.ort(.12)), .10), rau)
    k.setze(k.b, Roughness=r, Normal=nrm, Coat_Weight=klar, Coat_Roughness=.12); k.b.inputs['Base Color'].default_value = (*farbe, 1)
    return k.m


def scanstoff(name, satz, skala, *, ton=None, hell=1.0, tiefe=.5, abstand=.02, dreh=(0, 0, 0), rau=None, versatz=(0, 0, 0)):
    """Werkstoff ganz aus einem Scan: Farbe, Rauheit, Relief. ton: Zielfarbe, in die der Scan umgefärbt wird."""
    k = Bau(name); wo = k.ort(skala, dreh, versatz); f = k.bild(satz, 'Color', wo)
    if ton:
        g = k.setze(k.neu('RGBToBW'), Color=f).outputs[0]; f = k.setze(k.neu('VectorMath', operation='SCALE'), Scale=k.rechne('MULTIPLY', g, hell)); f.inputs[0].default_value = ton; f = f.outputs[0]
    elif hell != 1: v = k.neu('VectorMath', operation='SCALE'); k.l.new(f, v.inputs[0]); v.inputs['Scale'].default_value = hell; f = v.outputs[0]
    r = k.bild(satz, 'Roughness', wo); r = k.rechne('MULTIPLY', r, rau) if rau else r
    k.l.new(f, k.b.inputs['Base Color']); k.setze(k.b, Roughness=r, Normal=k.relief(k.bild(satz, 'Displacement', wo), tiefe, abstand))
    return k.m


NICKEL, MESSING, STAHL = (.790, .735, .640), (.830, .600, .270), (.560, .565, .575)


def stoffe():
    return dict(
        nickel=metall('nickel', NICKEL, .16, abrieb=(.84, .64, .34), finger=.10, kratzer=.30, wolke=.10),
        nickel_rein=metall('nickel_rein', NICKEL, .10, finger=.15, kratzer=.25),
        schnitt=metall('schnitt', MESSING, .20, schliff='Y', spur=.22, kante=.006, finger=0, kratzer=0, wolke=.1),
        messing=metall('messing', MESSING, .18, finger=.25), messing_dreh=metall('messing_dreh', (.87, .64, .30), .15, schliff='oZ', spur=.1, kante=.008, finger=0, kratzer=.2),
        messing_flach=metall('messing_flach', (.80, .575, .255), .27, schliff='X', spur=.12, kante=.010, finger=.1, kratzer=.35),
        stahl=metall('stahl', STAHL, .20, finger=.2), stahl_dreh=metall('stahl_dreh', (.62, .625, .635), .16, schliff='oZ', spur=.1, kante=.008, finger=0, kratzer=.2),
        feder=metall('feder', (.50, .51, .53), .16, kante=0, finger=0, kratzer=0), prage=metall('prage', (.30, .275, .235), .42, kante=0, finger=0, kratzer=0),
        dunkel=metall('dunkel', (.085, .088, .095), .33, finger=.2, abrieb=(.40, .40, .41)), schacht=bau.stoff('schacht', (.010, .010, .012), metall=.4, rau=.55),
        kunststoff=kunststoff('kunststoff', (.0125, .0130, .0145)), gummi=kunststoff('gummi', (.022, .023, .026), .55, narbe=.35, fein=90, finger=.2, kratzer=0),
        linie=bau.stoff('linie', (0, 0, 0), metall=0, rau=1, leucht=(1.0, .22, .025), staerke=0),
        zeichen=bau.stoff('zeichen', (.70, .72, .74), metall=0, rau=.45), chrom=metall('chrom', (.70, .705, .715), .045, finger=.12, kratzer=.12, wolke=.05))


# ---------------------------------------------------------------- Flächige Teile
def flach(name, form, y0, y1, mat, fase=0.0, stufen=3):
    """Shapely-Fläche (x, z) in Y ausziehen, Löcher eingeschlossen; fase bricht die Kanten rundum."""
    form = form if form.geom_type == 'Polygon' else max(form.geoms, key=lambda g: g.area)
    ringe = [list(form.exterior.coords)[:-1]] + [list(i.coords)[:-1] for i in form.interiors]
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; d = (y1 - y0) / 2; c.extrude = max(0, d - fase); c.bevel_depth = fase; c.bevel_resolution = stufen; c.offset = -fase
    for r in ringe:
        s = c.splines.new('POLY'); s.points.add(len(r) - 1); s.use_cyclic_u = True
        for q, (x, z) in zip(s.points, r): q.co = (x, z, 0, 1)
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (math.pi / 2, 0, 0); o.location.y = (y0 + y1) / 2
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world)
    bpy.data.objects.remove(o, do_unlink=True)
    bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); e = objekt(name, bm, None, 32); e.data.materials.clear(); e.data.materials.append(mat)
    return e


def rund(b, h, r, cx=0, cz=0, n=12): return box(cx - b / 2 + r, cz - h / 2 + r, cx + b / 2 - r, cz + h / 2 - r).buffer(r, quad_segs=n)
def ei(a, b, n=2.0, cx=0, cz=0, k=160):
    p = [(math.copysign(abs(math.cos(TAU * i / k)) ** (2 / n), math.cos(TAU * i / k)) * a + cx, math.copysign(abs(math.sin(TAU * i / k)) ** (2 / n), math.sin(TAU * i / k)) * b + cz) for i in range(k)]
    return Polygon(p).buffer(0)
def kehle(form, r): return form.buffer(-r, quad_segs=10).buffer(r, quad_segs=10).buffer(r, quad_segs=10).buffer(-r, quad_segs=10)


# ---------------------------------------------------------------- Schlüssel
DICK = .118                                             # halbe Blechstärke
NUTEN = [(-1, .035, .175, .100), (-1, -.215, -.130, .055), (1, -.085, .035, .100), (1, .225, .300, .050)]     # Seite, z von, z bis, Tiefe
KOPF = -1.36                                            # Mitte der Reide


def schneide(tiefen, stifte, bis=None, n=260):
    """Fläche unter dem Schnittverlauf: das, was der Fräser wegnimmt."""
    p = [(bau.LANG * i / n, bau.bart(bau.LANG * i / n, tiefen, stifte, bis)) for i in range(n + 1)]
    p = [(x, z if z > bau.UNTEN + .004 else bau.UNTEN - .2) for x, z in p]
    return Polygon([(0, -2)] + p + [(bau.LANG + .4, p[-1][1]), (bau.LANG + .4, -2)]).buffer(0)


def rohling(name, M, mat='nickel', kopf=True, laenge=None, inschrift='24'):
    """Rohling: Reide mit Loch, Prägefeld und Bund; Profilnuten laufen wie vom Scheibenfräser in den Kopf aus."""
    L = laenge or bau.LANG; sch = Polygon([(-1.0, bau.OBEN), (L - .30, bau.OBEN), (L - .02, .10), (L, .0), (L - .06, -.12), (L - .36, bau.UNTEN), (-1.0, bau.UNTEN)])
    if kopf:
        r = ei(1.18, 1.27, 2.7, KOPF); bund = box(-.62, -.56, -.02, .56).buffer(.03); f = unary_union([r, bund, sch]); f = f.buffer(.10, quad_segs=10).buffer(-.10, quad_segs=10)
        f = f.difference(rund(.40, .62, .19, KOPF - .70, 0, 16))
    else: f = sch
    o = flach(name, f, -DICK, DICK, M[mat], .022, 3)
    wz = []
    for s, z0, z1, t in NUTEN:
        aus = -.22 if kopf else -3.0; m = (z1 - z0) * .16
        p = [(s * (DICK - t), z0 + m), (s * (DICK - t), z1 - m), (s * (DICK + .3), z1 + m), (s * (DICK + .3), z0 - m)]
        wz.append(bau.prisma('nut', p, aus, 6, M[mat], glatt=20))
        if kopf:     # Auslauf: Scheibe mit 55 mm Durchmesser
            R = 2.75; c = zyl('aus', R, z0 + m * .3, z1 - m * .3, M[mat], 'Z', 256); c.location = (aus, s * (DICK - t + R), 0); wz.append(c)
    # Anlauf an der Spitze
    for s in (-1, 1): wz.append(bau.prisma('sp', [(0, -1), (0, 1), (.4, 1), (.4, -1)], -.4, .4, M[mat], glatt=20)); wz[-1].rotation_euler = (0, 0, s * math.radians(-17 if s > 0 else -17)); wz[-1].location = (L + .05, s * .035 if s > 0 else -.035, 0); wz[-1].scale = (1, s, 1)
    abzug(o, *wz)
    if not kopf: return [o]
    # Prägefeld auf beiden Seiten, Kante umlaufend
    feld = kehle(ei(.80, .93, 2.8, KOPF + .26).difference(rund(.86, 1.0, .3, KOPF - .74, 0)), .07)
    abzug(o, *[flach('feld', feld, *sorted((s * (DICK - .032), s * 1)), M[mat]) for s in (-1, 1)])
    teile = [o]
    for s in (-1, 1):
        for t, g, x in ((inschrift, .66, KOPF - .06),):
            if not t: continue
            m = text(name + '_m', t, g, M[mat], .010, 'sans700.ttf'); m.data.bevel_depth = .004; m.data.bevel_resolution = 2; m.data.resolution_u = 24
            m.rotation_euler = (math.pi / 2, -math.pi / 2 * -s, 0 if s < 0 else math.pi); m.location = (x, s * (DICK - .032 + .012), 0); teile.append(m)
    return teile


def schluessel(name, M, tiefen=bau.TIEFEN, stifte=bau.STIFTE, frei=None, mat='nickel', **w):
    """Fertiger Schlüssel; die Kerben zeigen das Messing unter der Vernickelung. Schaft nach +X, Fläche in XZ."""
    teile = rohling(name, M, mat, **w)
    abzug(teile[0], flach('fraes', schneide(tiefen, stifte, frei), -1, 1, M['schnitt']))
    return gruppe(name, *teile)


def ring(rr, d, mat, ort=(0, 0, 0), spalt=True):
    """Schlüsselring aus Federstahl: zwei Windungen, die übereinander liegen."""
    c = bpy.data.curves.new('ring', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = d; c.bevel_resolution = 8; s = c.splines.new('POLY'); n = 300; s.points.add(n); W = 1.93 if spalt else 1.0
    for i in range(n + 1):
        t = i / n; a = TAU * (W * t) + .6; ab = (t - .5) * 2; y = d * 1.02 * math.tanh(ab * 9) if spalt else 0
        s.points[i].co = (rr * math.sin(a), y, rr * math.cos(a), 1)
    s.use_cyclic_u = not spalt; o = bpy.data.objects.new('ring', c); bpy.context.scene.collection.objects.link(o); c.materials.append(mat); c.use_fill_caps = True; o.location = ort
    return o


def hinten(farbe, y=16.0, licht=(-9, 6, 5), watt=900, rau=.8):
    """Hintergrundkarton in Hausfarbe mit weichem Lichtfleck."""
    quader('karton', -600, 600, y, y + .2, -300, 300, bau.stoff('karton', farbe, metall=0, rau=rau)); return softbox(licht, (licht[0] + 5, y, licht[2] - 6), watt, 5, 5, verlauf=False)


def einrichten(b, h, proben, alpha=False, unschaerfe=False, schwelle=.012):
    s = bau.einrichten(b, h, proben, alpha, unschaerfe); c = s.cycles
    c.adaptive_threshold = schwelle; c.adaptive_min_samples = 16; c.denoising_prefilter = 'ACCURATE'; c.max_bounces = 10; c.glossy_bounces = 8; c.diffuse_bounces = 3; c.transmission_bounces = 6
    c.sample_clamp_indirect = 8; c.sample_clamp_direct = 0; c.blur_glossy = .3
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    return s
