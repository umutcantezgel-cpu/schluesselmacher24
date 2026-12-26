"""Modelle, Werkstoffe und Licht für den Film. Maß: 1 Blender-Einheit = 10 mm."""
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector, Matrix

HIER = os.path.dirname(os.path.abspath(__file__))
SCHRIFT = '/home/user/schluesselmacher24/src/fonts/'
TAU = math.tau
LOESER = 'MANIFOLD'


def leer():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'


# ---------------------------------------------------------------- Werkstoffe
def stoff(name, farbe, metall=1.0, rau=.3, *, buerste=None, anis=0.0, lack=0.0, leucht=None, staerke=0.0, korn=0.0, skala=1.0):
    """buerste: Achse 'X'|'Y'|'Z', entlang der die Bürstung läuft."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*farbe, 1)
    b.inputs['Metallic'].default_value = metall
    b.inputs['Roughness'].default_value = rau
    b.inputs['Coat Weight'].default_value = lack
    b.inputs['Coat Roughness'].default_value = .08
    b.inputs['Anisotropic'].default_value = anis
    if leucht:
        b.inputs['Emission Color'].default_value = (*leucht, 1)
        b.inputs['Emission Strength'].default_value = staerke
    if buerste or korn:
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); no = n.new('ShaderNodeTexNoise')
        s = [22 * skala] * 3
        if buerste:
            s = [90 * skala] * 3; s['XYZ'.index(buerste)] = 1.4 * skala
        mp.inputs['Scale'].default_value = s
        no.inputs['Detail'].default_value = 3
        no.inputs['Scale'].default_value = 1
        l.new(tc.outputs['Object'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], no.inputs['Vector'])
        mr = n.new('ShaderNodeMapRange')
        mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7
        mr.inputs['To Min'].default_value = max(.04, rau * .72); mr.inputs['To Max'].default_value = rau * 1.35
        l.new(no.outputs['Fac'], mr.inputs['Value']); l.new(mr.outputs['Result'], b.inputs['Roughness'])
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = korn or .06; bu.inputs['Distance'].default_value = .01
        l.new(no.outputs['Fac'], bu.inputs['Height']); l.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m


def stoffe():
    return dict(
        nickel=stoff('nickel', (.70, .685, .655), rau=.27, buerste='X', anis=.35, korn=.05),
        nickel_glatt=stoff('nickel_glatt', (.76, .745, .72), rau=.16),
        messing=stoff('messing', (.86, .60, .24), rau=.24, buerste='X', korn=.05),
        messing_glatt=stoff('messing_glatt', (.92, .66, .28), rau=.14),
        schnitt=stoff('schnitt', (.80, .56, .24), rau=.34, buerste='X', korn=.10, skala=1.6),
        stahl=stoff('stahl', (.62, .64, .67), rau=.18),
        feder=stoff('feder', (.55, .57, .60), rau=.22),
        neusilber=stoff('neusilber', (.80, .77, .71), rau=.22, buerste='X', korn=.05),
        dunkel=stoff('dunkel', (.045, .05, .06), rau=.34),
        schacht=stoff('schacht', (.012, .013, .016), metall=.3, rau=.6),
        kunststoff=stoff('kunststoff', (.018, .02, .025), metall=0, rau=.42, korn=.10, skala=6, lack=.12),
        gummi=stoff('gummi', (.032, .035, .042), metall=0, rau=.55),
        zeichen=stoff('zeichen', (.75, .78, .82), metall=0, rau=.4),
        blau=stoff('blau', (.012, .055, .27), metall=0, rau=.32, lack=.6),
        orange=stoff('orange', (.80, .115, .012), metall=0, rau=.3, lack=.5),
        weiss=stoff('weiss', (.82, .83, .85), metall=0, rau=.45),
        linie=stoff('linie', (0, 0, 0), metall=0, rau=1, leucht=(1.0, .22, .025), staerke=0),
        span=stoff('span', (.95, .72, .34), rau=.2),
        prage=stoff('prage', (.10, .10, .10), metall=.6, rau=.5),
    )


# ---------------------------------------------------------------- Netzhilfen
def objekt(name, bm, mat=None, glatt=30):
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if mat: me.materials.append(mat)
    if glatt:
        me.shade_smooth() if hasattr(me, 'shade_smooth') else None
        me.set_sharp_from_angle(angle=math.radians(glatt))
    return o


def prisma(name, umriss, x0, x1, mat, achse='X', fase=0.0, stufen=2, glatt=30, loecher=()):
    """Umriss (y,z) entlang X ausziehen; Fase an den Stirnkanten. loecher: Liste von Umrissen (nur ohne Fase am Loch)."""
    bm = bmesh.new()
    a = [bm.verts.new((x0, y, z)) for y, z in umriss]
    b = [bm.verts.new((x1, y, z)) for y, z in umriss]
    k = len(a)
    f0 = bm.faces.new(a); f1 = bm.faces.new(b)
    for i in range(k):
        bm.faces.new((a[i], a[(i + 1) % k], b[(i + 1) % k], b[i]))
    if fase:
        kanten = list(f0.edges) + list(f1.edges)
        bmesh.ops.bevel(bm, geom=kanten, offset=fase, segments=stufen, profile=.5, affect='EDGES')
    if achse != 'X':
        R = {'Y': Matrix.Rotation(math.pi / 2, 4, 'Z'), 'Z': Matrix.Rotation(-math.pi / 2, 4, 'Y')}[achse]
        bmesh.ops.transform(bm, matrix=R, verts=bm.verts)
    return objekt(name, bm, mat, glatt)


def kreis(r, n=96, cy=0, cz=0, a0=0.0, a1=TAU, zu=True):
    k = n if zu else n + 1
    return [(cy + r * math.cos(a0 + (a1 - a0) * i / n), cz + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(k)]


def zyl(name, r, x0, x1, mat, achse='X', n=96, fase=0.0, ort=(0, 0, 0)):
    o = prisma(name, kreis(r, n), x0, x1, mat, achse, fase)
    o.location = ort
    return o


def dreh(name, profil, mat, achse='Z', n=48, glatt=35):
    """Drehkörper aus (r, h)."""
    bm = bmesh.new()
    ringe = []
    for r, h in profil:
        if r < 1e-6: ringe.append([bm.verts.new((0, 0, h))]); continue
        ringe.append([bm.verts.new((r * math.cos(TAU * i / n), r * math.sin(TAU * i / n), h)) for i in range(n)])
    for A, B in zip(ringe, ringe[1:]):
        for i in range(n):
            j = (i + 1) % n
            q = [A[i % len(A)], A[j % len(A)], B[j % len(B)], B[i % len(B)]]
            q = list(dict.fromkeys(q))
            if len(q) >= 3: bm.faces.new(q)
    for R in (ringe[0], ringe[-1]):
        if len(R) > 1: bm.faces.new(R)
    if achse == 'X': bmesh.ops.transform(bm, matrix=Matrix.Rotation(math.pi / 2, 4, 'Y'), verts=bm.verts)
    return objekt(name, bm, mat, glatt)


def abzug(o, *werkzeuge, weg=True):
    for w in werkzeuge:
        m = o.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.solver = LOESER; m.object = w
        if hasattr(m, 'material_mode'): m.material_mode = 'TRANSFER'
    backen(o)
    if weg:
        for w in werkzeuge: bpy.data.objects.remove(w, do_unlink=True)
    o.data.set_sharp_from_angle(angle=math.radians(30))
    return o


def backen(o):
    dg = bpy.context.evaluated_depsgraph_get()
    neu = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    o.modifiers.clear(); o.data = neu
    return o


def quader(name, x0, x1, y0, y1, z0, z1, mat=None, fase=0):
    return prisma(name, [(y0, z0), (y1, z0), (y1, z1), (y0, z1)], x0, x1, mat, fase=fase, glatt=20)


def gruppe(name, *teile, ort=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e.location = ort
    for t in teile: t.parent = e
    return e


def text(name, inhalt, groesse, mat, tiefe=.02, schrift='ibm-plex-mono-latin-600.woff2', mitte=True):
    c = bpy.data.curves.new(name, 'FONT'); c.body = inhalt; c.size = groesse; c.extrude = tiefe
    c.align_x = 'CENTER' if mitte else 'LEFT'; c.align_y = 'CENTER'
    ttf = os.path.join(HIER, 'schrift', schrift.replace('.woff2', '.ttf'))
    c.font = bpy.data.fonts.load(ttf)
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o)
    c.materials.append(mat)
    return o


# ---------------------------------------------------------------- Schlüssel
STIFTE = [.72, 1.17, 1.62, 2.07, 2.52]              # Abstand der Stifte von der Stirn
TIEFEN = [.10, .21, .05, .26, .14]                  # Einschnitttiefe je Stift
OBEN, UNTEN, LANG = .40, -.40, 3.02                  # Schaft: Oberkante, Unterkante, Länge ab Anschlag


def bart(u, tiefen=TIEFEN, stifte=STIFTE, frei=None):
    """Unterkante des Schaftes an der Stelle u (Abstand vom Anschlag). frei: bis hierhin ist gefräst."""
    z = UNTEN
    for t, p in zip(tiefen, stifte):
        z = max(z, UNTEN + t - max(0, abs(u - p) - .07) * 1.05)
    if frei is not None and u > frei: z = UNTEN
    if u > LANG - .34: z = max(z, UNTEN + (u - (LANG - .34)) * 1.15)     # Spitze
    return min(z, 0)


def schluessel(name, M, frei=None, tiefen=TIEFEN, kopf='rund', mat='neusilber', dick=.105, reide=True, marke=None):
    """Schaft läuft vom Anschlag (x=0) nach +X, Reide nach -X. Fläche in der XZ-Ebene, Dicke in Y."""
    n = 220
    us = [LANG * i / n for i in range(n + 1)]
    bm = bmesh.new()
    # Querschnitt mit Nuten: Stützstellen über die Höhe, links/rechts versetzt
    def dicke(z, seite):
        d = dick
        if seite > 0 and .06 < z < .20: d *= .42
        if seite < 0 and -.10 < z < .02: d *= .42
        if seite > 0 and -.20 < z < -.11: d *= .62
        return d * seite
    hoehen = [OBEN, OBEN - .02, .215, .20, .06, .045, .035, .02, -.10, -.115, -.125, -.20, -.215]
    ringe = []
    for u in us:
        zu = bart(u, tiefen, frei=frei)
        zo = OBEN - max(0, (u - (LANG - .16)) * 1.2)
        ring = []
        for seite in (1, -1):
            hs = hoehen if seite > 0 else hoehen[::-1]
            teil = []
            for h in hs:
                z = min(zo, max(h, zu + .012))
                f = .82 if h == OBEN else 1
                teil.append((dicke(h, seite) * f, z))
            if seite > 0: teil.append((dick * .8, zu)); ring += teil
            else: ring += [(-dick * .8, zu)] + teil
        ringe.append([bm.verts.new((u, y, z)) for y, z in ring])
    k = len(ringe[0])
    for A, B in zip(ringe, ringe[1:]):
        for i in range(k): bm.faces.new((A[i], A[(i + 1) % k], B[(i + 1) % k], B[i]))
    bm.faces.new(ringe[0]); bm.faces.new(ringe[-1])
    schaft = objekt(name + '_schaft', bm, M[mat], 28)
    if not reide: return schaft
    # Reide: abgerundeter Umriss (x,z), Dicke in Y
    pts = []
    def bogen(cx, cz, r, a, b, s=14):
        for i in range(s + 1):
            w = math.radians(a + (b - a) * i / s); pts.append((cx + r * math.cos(w), cz + r * math.sin(w)))
    if kopf == 'rund':
        pts += [(0, OBEN + .10), (-.10, OBEN + .10)]
        bogen(-.62, .72, .30, 60, 90, 6); bogen(-1.72, .56, .46, 90, 180); bogen(-1.72, -.56, .46, 180, 270); bogen(-.62, -.72, .30, 270, 300, 6)
        pts += [(-.10, UNTEN - .10), (0, UNTEN - .10)]
    umr = [(p[0], p[1]) for p in pts]
    bm = bmesh.new(); d = .125
    a = [bm.verts.new((x, -d, z)) for x, z in umr]; b = [bm.verts.new((x, d, z)) for x, z in umr]
    kk = len(a); f0 = bm.faces.new(a); f1 = bm.faces.new(b)
    for i in range(kk): bm.faces.new((a[i], a[(i + 1) % kk], b[(i + 1) % kk], b[i]))
    bmesh.ops.bevel(bm, geom=list(f0.edges) + list(f1.edges), offset=.035, segments=3, profile=.5, affect='EDGES')
    r = objekt(name + '_reide', bm, M[mat], 28)
    loch = zyl('l', .24, -1, 1, M['nickel_glatt'], 'Y', 64); loch.location = (-1.72, 0, 0)
    if marke:      # vertieftes Feld für die 24 auf beiden Seiten
        abzug(r, *[quader('f', -1.30, -.34, y0, y1, -.52, .52, M[mat]) for y0, y1 in ((-1, -(d - .022)), (d - .022, 1))])
    abzug(r, loch)
    teile = [schaft, r]
    if marke:
        for seite in (-1, 1):
            m = text(name + '_m', '24', .74, M[mat], .012, 'sans700.ttf')
            m.rotation_euler = (math.pi / 2, 0 if marke == 'quer' else -math.pi / 2 * -seite, 0 if seite < 0 else math.pi)
            m.location = (-.82, seite * (d - .022 + .006), 0); teile.append(m)
    return gruppe(name, *teile)


# ---------------------------------------------------------------- Profilzylinder
RK, RG, STEG, TIEF = .65, .85, .5, -2.45           # Kernradius, Gehäuseradius, halbe Stegbreite, Unterkante


def profil(rg=RG, steg=STEG, tief=TIEF):
    a = math.asin(steg / rg)
    p = kreis(rg, 72, 0, 0, -math.pi / 2 + a, 1.5 * math.pi - a, zu=False)
    p += [(-steg, tief + steg)]
    p += kreis(steg, 24, 0, tief + steg, math.pi, TAU, zu=False)[1:]
    return p


def keilnut(mat, x0, x1):
    """Schlüsselkanal: gewinkelter Schlitz."""
    p = [(.115, .43), (-.115, .43), (-.115, .04), (-.045, .02), (-.045, -.12), (-.115, -.14), (-.115, -.46), (.115, -.46),
         (.115, -.22), (.055, -.20), (.055, -.12), (.115, -.10), (.115, .04), (.045, .06), (.045, .20), (.115, .22)]
    return prisma('nut', p, x0, x1, mat, glatt=0)


def halbzylinder(name, M, laenge, seite=-1, kern=True, mat='nickel'):
    """Eine Hälfte: Stirn bei x = seite*laenge, Mitte bei x=0 (Ausschnitt für den Schließbart ab .5)."""
    x0, x1 = sorted((seite * laenge, seite * .5))
    g = prisma(name + '_g', profil(), x0, x1, M[mat], fase=.035, stufen=3)
    loch = zyl('k', RK + .012, -20, 20, M['dunkel'])
    abzug(g, loch)
    teile = [g]
    if kern:
        k0, k1 = sorted((seite * (laenge + .02), seite * .5))
        kk = zyl(name + '_k', RK, k0, k1, M['nickel_glatt'], fase=.03)
        n0, n1 = sorted((seite * (laenge + 1), seite * .55))
        nut = keilnut(M['schacht'], n0, n1)
        abzug(kk, nut)
        teile.append(kk)
    return teile


def laengbar(o, seite, grenze):
    """Formschlüssel: verschiebt alles jenseits der Grenze um eine Einheit nach außen."""
    if not o.data.shape_keys: o.shape_key_add(name='Basis')
    k = o.shape_key_add(name='lang')
    for i, v in enumerate(o.data.vertices):
        if v.co.x * seite > grenze: k.data[i].co.x += seite
    return k


def zylinder(name, M, a=3.1, i=3.1):
    """Ganzer Zylinder, Achse X, Stirn außen bei -a, innen bei +i. Kerne und Bart einzeln drehbar."""
    A = halbzylinder(name + 'A', M, a, -1); B = halbzylinder(name + 'I', M, i, 1)
    # Brücke unten mit Gewindeloch
    br = prisma(name + '_b', profil(), -.52, .52, M['nickel']); abzug(br, quader('o', -3, 3, -3, 3, TIEF + .95, 9, M['nickel']))
    lo = zyl('l', .25, -2, 2, M['dunkel'], 'Y', 48); lo.location = (0, 0, TIEF + .50)
    abzug(br, lo)
    # Schließbart
    ring = zyl(name + '_ring', RG - .04, -.44, .44, M['dunkel'], fase=.03)
    nase = prisma(name + '_nase', [(-.30, -.5), (.30, -.5), (.26, -1.42), (.18, -1.5), (-.18, -1.5), (-.26, -1.42)], -.40, .40, M['dunkel'], fase=.04)
    bart_ = gruppe(name + '_bart', ring, nase)
    for o in A: laengbar(o, -1, 1.5)
    for o in B: laengbar(o, 1, 1.5)
    g = gruppe(name, *A, *B, br, bart_)
    return dict(g=g, kA=A[1], kI=B[1], bart=bart_, A=A, I=B, teile=[*A, *B, br, ring, nase])


def feder(name, M, r=.115, h=1.0, w=7.5, d=.022):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = d; c.bevel_resolution = 3
    s = c.splines.new('POLY'); n = int(w * 24); s.points.add(n)
    for k in range(n + 1):
        t = k / n; s.points[k].co = (r * math.cos(TAU * w * t), r * math.sin(TAU * w * t), t * h, 1)
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); c.materials.append(M['feder'])
    return o


# ---------------------------------------------------------------- Licht
def umgebung(art, drehung=0.0, staerke=1.0):
    """Studio als gemalte Rundum-Karte: weiche Leuchtflächen, wenig Rauschen."""
    W, H = 1024, 512
    u = (np.arange(W) + .5) / W * 360 - 180; v = 90 - (np.arange(H) + .5) / H * 180
    U, V = np.meshgrid(u, v)
    img = np.zeros((H, W, 3), np.float32)
    def flaeche(cu, cv, bu, bv, f, weich=5.0, rand=0.0):
        du = np.abs((U - cu + 180) % 360 - 180) - bu / 2; dv = np.abs(V - cv) - bv / 2
        k = 1 / (1 + np.exp(np.clip(np.maximum(du, dv) / weich * 4, -40, 40)))
        img[...] += k[..., None] * np.array(f, np.float32)
    if art == 'hell':
        img += np.array((.30, .315, .345), np.float32) * (0.35 + .65 * np.clip((V + 40) / 110, 0, 1))[..., None]
        flaeche(-62, 40, 62, 40, (3.1, 3.1, 3.15)); flaeche(78, 22, 26, 74, (2.1, 2.2, 2.35)); flaeche(10, 82, 220, 14, (2.0, 2.0, 2.0))
        flaeche(150, 20, 60, 50, (1.2, 1.3, 1.5)); flaeche(-10, 12, 30, 40, (.45, .46, .5), 12)
        flaeche(22, 5, 20, 120, (-.35, -.35, -.35), 5); flaeche(-112, 0, 22, 130, (-.35, -.35, -.35), 5); img += np.array((.42, .43, .46), np.float32) * np.clip((-V - 6) / 40, 0, 1)[..., None]
    elif art == 'nacht':
        img += np.array((.020, .028, .050), np.float32)
        flaeche(-75, 30, 16, 90, (9, 9.4, 10.5), 4); flaeche(70, 22, 10, 100, (7.5, 4.0, 1.9), 4); flaeche(0, 72, 120, 12, (4.2, 4.8, 6.2), 6)
        flaeche(160, 10, 40, 40, (1.0, 1.5, 3.2), 8); flaeche(-20, -50, 90, 10, (.35, .5, 1.0), 8); flaeche(-10, 25, 40, 26, (.55, .6, .7), 14)
    img = np.clip(img, 0.002, None)
    b = bpy.data.images.new('env_' + art, W, H, float_buffer=True, alpha=False)
    px = np.ones((H, W, 4), np.float32); px[..., :3] = img[::-1]
    b.pixels.foreach_set(px.ravel()); b.pack()
    w = bpy.data.worlds.new('w_' + art); w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    t = n.new('ShaderNodeTexEnvironment'); t.image = b; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0, 0, drehung)
    l.new(tc.outputs['Generated'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], t.inputs['Vector'])
    l.new(t.outputs['Color'], n['Background'].inputs['Color']); n['Background'].inputs['Strength'].default_value = staerke
    # Für die Kamera sichtbar ist nur ein ruhiger Verlauf, für die Spiegelungen das Studio
    lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader'); hg = n.new('ShaderNodeBackground')
    tw = n.new('ShaderNodeTexCoord'); mw = n.new('ShaderNodeMapping'); gr = n.new('ShaderNodeTexGradient'); cr = n.new('ShaderNodeValToRGB')
    mw.inputs['Location'].default_value = (-.5 * 1.25, -.52 * 1.5, 0); mw.inputs['Scale'].default_value = (1.25, 1.5, 0); gr.gradient_type = 'SPHERICAL'
    innen, aussen = ((.955, .965, .985), (.80, .83, .88)) if art == 'hell' else ((.030, .044, .088), (.0055, .0080, .0170))
    cr.color_ramp.interpolation = 'EASE'; cr.color_ramp.elements[0].color = (*aussen, 1); cr.color_ramp.elements[1].color = (*innen, 1); cr.color_ramp.elements[1].position = .85
    l.new(tw.outputs['Window'], mw.inputs['Vector']); l.new(mw.outputs['Vector'], gr.inputs['Vector']); l.new(gr.outputs['Color'], cr.inputs['Fac']); l.new(cr.outputs['Color'], hg.inputs['Color'])
    l.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); l.new(n['Background'].outputs[0], mx.inputs[1]); l.new(hg.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['World Output'].inputs['Surface'])
    bpy.context.scene['art'] = art
    bpy.context.scene.world = w
    return mp


def kamera(linse=70, blende=None):
    c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c)
    bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o
    c.lens = linse; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.clip_start = .05
    if blende: c.dof.use_dof = True; c.dof.aperture_fstop = blende
    return o


def blick(cam, von, nach, rolle=0.0, fokus=None):
    von, nach = Vector(von), Vector(nach)
    q = (nach - von).to_track_quat('-Z', 'Y')
    cam.location = von
    cam.rotation_mode = 'QUATERNION'
    cam.rotation_quaternion = q @ Matrix.Rotation(rolle, 4, 'Z').to_quaternion()
    if cam.data.dof.use_dof: cam.data.dof.focus_distance = (Vector(fokus) - von).length if fokus else (nach - von).length


def einrichten(b=1080, h=1920, proben=12, alpha=False, unschaerfe=True):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = proben; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.adaptive_min_samples = 4
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'FAST'
    c.max_bounces = 4; c.glossy_bounces = 4; c.diffuse_bounces = 1; c.transmission_bounces = 2; c.caustics_reflective = False; c.caustics_refractive = False
    c.sample_clamp_indirect = 4; c.sample_clamp_direct = 12; c.blur_glossy = .6
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = b, h, 100
    s.render.film_transparent = alpha; s.render.use_persistent_data = True
    s.render.use_motion_blur = unschaerfe; s.render.motion_blur_shutter = .5
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if alpha else 'RGB'; s.render.image_settings.compression = 25
    if s.get('art') == 'hell': s.view_settings.view_transform = 'Khronos PBR Neutral'
    else: s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.fps = 30
    return s


# ---------------------------------------------------------------- Kurven
def klemm(x, a=0.0, b=1.0): return max(a, min(b, x))
def anteil(t, a, b): return klemm((t - a) / (b - a)) if b > a else float(t >= a)
def weich(x): return x * x * (3 - 2 * x)
def aus(x, p=3): return 1 - (1 - x) ** p
def ein(x, p=3): return x ** p
def einaus(x, p=3): return .5 * (2 * x) ** p if x < .5 else 1 - .5 * (2 * (1 - x)) ** p
def feder_(x, z=.32, w=2.6):  # gedämpftes Überschwingen
    return 1 if x >= 1 else (0 if x <= 0 else 1 - math.exp(-x / z * 2.1) * math.cos(TAU * w * x))
def misch(a, b, x): return a + (b - a) * x if not isinstance(a, (tuple, list)) else tuple(p + (q - p) * x for p, q in zip(a, b))
def fahrt(t, *punkte, kurve=einaus):
    """punkte: (zeit, wert) … ; glatt dazwischen."""
    if t <= punkte[0][0]: return punkte[0][1]
    for (a, va), (b, vb) in zip(punkte, punkte[1:]):
        if t <= b: return misch(va, vb, kurve(anteil(t, a, b)))
    return punkte[-1][1]
