"""Gemeinsame Grundlage: Geometriehelfer, Materialien, Studio, Rendern, Freistellen. 1 Einheit = 1 mm."""
import bpy, bmesh, math, os, sys, time, zlib, struct
import numpy as np
from math import radians, sin, cos, pi, sqrt, atan2
from mathutils import Vector, Matrix

ORDNER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FERTIG = os.path.join(ORDNER, 'fertig')
PROBE = os.path.join(ORDNER, 'probe')


def neu():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MAT.clear()
    return bpy.context.scene


# ---------------------------------------------------------------- Geometrie

def objekt(name, me, mats=()):
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    for m in mats if isinstance(mats, (list, tuple)) else [mats]:
        me.materials.append(m)
    return o


def netz(name, verts, faces, mats=()):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    return objekt(name, me, mats)


def glatt(o, winkel=35, gewichtet=True):
    me = o.data
    me.shade_smooth()
    me.set_sharp_from_angle(angle=radians(winkel))
    if gewichtet:
        m = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 80
    return o


def anwenden(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
    alt = o.data
    o.modifiers.clear()
    o.data = me
    if alt.users == 0:
        bpy.data.meshes.remove(alt)
    return o


def backen(o):
    """Transformation in das Netz übernehmen."""
    o.data.transform(o.matrix_basis); o.matrix_basis = Matrix(); o.data.update()
    return o


def bool_(o, werkzeuge, art='DIFFERENCE', weg=True, solver='MANIFOLD'):
    """Boolesche Verknüpfung; Schnittflächen übernehmen das Material des Werkzeugs (gleiche Slotliste auf beiden Seiten)."""
    if not isinstance(werkzeuge, (list, tuple)):
        werkzeuge = [werkzeuge]
    slots = list(o.data.materials)
    for w in werkzeuge:
        for m in w.data.materials:
            if m not in slots:
                slots.append(m)
    for q in [o]+werkzeuge:
        me = q.data; alt = list(me.materials)
        ab = np.array([slots.index(m) for m in alt] or [0], dtype=np.int32)
        ix = np.empty(len(me.polygons), dtype=np.int32); me.polygons.foreach_get('material_index', ix)
        me.materials.clear()
        for m in slots:
            me.materials.append(m)
        me.polygons.foreach_set('material_index', ab[np.clip(ix, 0, len(ab)-1)]); me.update()
    for w in werkzeuge:
        m = o.modifiers.new('b', 'BOOLEAN')
        m.operation = art; m.solver = solver; m.object = w
        if solver == 'EXACT':
            m.material_mode = 'INDEX'
    bpy.context.view_layer.update()
    vor = len(o.data.polygons)
    anwenden(o)
    if len(o.data.polygons) == 0:
        raise RuntimeError('Boolesche Verknüpfung leer: '+o.name)
    if weg:
        for w in werkzeuge:
            bpy.data.objects.remove(w)
    return o


def offen(o):
    """Zahl der nicht geschlossenen Kanten und Volumen: Prüfung der Netze."""
    bm = bmesh.new(); bm.from_mesh(o.data); n = sum(1 for e in bm.edges if not e.is_manifold); v = bm.calc_volume(); bm.free()
    return n, round(v, 1)


def verbinden(name, teile):
    bpy.ops.object.select_all(action='DESELECT')
    for t in teile:
        t.select_set(True)
    bpy.context.view_layer.objects.active = teile[0]
    bpy.ops.object.join()
    teile[0].name = name
    return teile[0]


def innen_normal(pts):
    n = len(pts); fl = sum(pts[i][0]*pts[(i+1) % n][1]-pts[(i+1) % n][0]*pts[i][1] for i in range(n))
    s = 1 if fl > 0 else -1
    aus = []
    for i in range(n):
        a = Vector(pts[i])-Vector(pts[i-1]); b = Vector(pts[(i+1) % n])-Vector(pts[i])
        na = Vector((-a.y, a.x)).normalized()*s; nb = Vector((-b.y, b.x)).normalized()*s
        m = (na+nb)
        m = m.normalized() if m.length > 1e-6 else na
        f = 1/max(0.35, m.dot(na))
        aus.append(m*f)
    return aus


def prisma(name, umriss, a0, a1, achse='x', r0=0.0, r1=None, seg=4, mats=()):
    """Prisma aus 2D-Umriss mit gerundeten Stirnkanten. achse x: Umriss (y,z); y: (x,z); z: (x,y)."""
    if r1 is None:
        r1 = r0
    nn = innen_normal(umriss)
    ringe = []
    if r0 > 0:
        for k in range(seg+1):
            t = k/seg*pi/2; ringe.append((a0+r0*(1-sin(t)), r0*(1-cos(pi/2-t)) if False else r0*(1-sin(t))))
        # Viertelkreis: axial r(1-cos), radial r(1-sin)
        ringe = [(a0+r0*(1-cos(k/seg*pi/2)), r0*(1-sin(k/seg*pi/2))) for k in range(seg+1)]
    else:
        ringe = [(a0, 0)]
    if r1 > 0:
        ringe += [(a1-r1*(1-cos(k/seg*pi/2)), r1*(1-sin(k/seg*pi/2))) for k in range(seg, -1, -1)]
    else:
        ringe += [(a1, 0)]
    verts, faces = [], []
    n = len(umriss)
    for (a, ein) in ringe:
        for p, q in zip(umriss, nn):
            u, v = p[0]+q[0]*ein, p[1]+q[1]*ein
            verts.append({'x': (a, u, v), 'y': (u, a, v), 'z': (u, v, a)}[achse])
    for k in range(len(ringe)-1):
        for i in range(n):
            j = (i+1) % n
            faces.append((k*n+i, k*n+j, (k+1)*n+j, (k+1)*n+i))
    faces.append(tuple(range(n))); faces.append(tuple((len(ringe)-1)*n+i for i in range(n)))
    return netz(name, verts, faces, mats)


def drehteil(name, prof, achse='x', n=96, mats=(), ort=(0, 0, 0)):
    """Drehteil aus Profil [(a, r)], offen an der Achse geschlossen, wenn r=0."""
    verts, faces = [], []
    idx = []
    for a, r in prof:
        if r < 1e-6:
            idx.append([len(verts)]); verts.append((a, 0, 0))
        else:
            z = []
            for i in range(n):
                t = 2*pi*i/n; z.append(len(verts)); verts.append((a, r*cos(t), r*sin(t)))
            idx.append(z)
    geschlossen = prof[0] == prof[-1]
    if geschlossen:
        idx = idx[:-1]; verts = verts[:len(verts)-n]
    paare = list(zip(idx[:-1], idx[1:]))
    if geschlossen:
        paare.append((idx[-1], idx[0]))
    for p, q in paare:
        for i in range(n):
            j = (i+1) % n
            if len(p) == 1 and len(q) == 1:
                continue
            if len(p) == 1:
                faces.append((p[0], q[i], q[j]))
            elif len(q) == 1:
                faces.append((p[i], p[j], q[0]))
            else:
                faces.append((p[i], p[j], q[j], q[i]))
    if not geschlossen:
        for e, k in ((idx[0], 0), (idx[-1], 1)):
            if len(e) > 1:
                faces.append(tuple(e))
    f = {'x': lambda v: v, 'y': lambda v: (v[1], v[0], v[2]), 'z': lambda v: (v[1], v[2], v[0])}[achse]
    verts = [tuple(c+d for c, d in zip(f(v), ort)) for v in verts]
    return netz(name, verts, faces, mats)


def walze(name, r, a0, a1, achse='x', ort=(0, 0, 0), fase=0.0, n=96, mats=(), seg=3):
    if fase > 0:
        p = [(a0, 0)]+[(a0+fase*(1-cos(k/seg*pi/2)), r-fase*(1-sin(k/seg*pi/2))) for k in range(seg+1)]
        p += [(a1-fase*(1-cos(k/seg*pi/2)), r-fase*(1-sin(k/seg*pi/2))) for k in range(seg, -1, -1)]+[(a1, 0)]
    else:
        p = [(a0, 0), (a0, r), (a1, r), (a1, 0)]
    return drehteil(name, p, achse, n, mats, ort)


def quader(name, x, y, z, mats=(), fase=0.0, seg=3):
    """Quader aus Bereichen (von, bis) mit runden Kanten."""
    v = [(a, b, c) for a in x for b in y for c in z]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = netz(name, v, f, mats)
    if fase:
        m = o.modifiers.new('bv', 'BEVEL'); m.width = fase; m.segments = seg; m.limit_method = 'NONE'
        anwenden(o)
    return o


def bogen(cx, cy, r, w0, w1, n=16):
    return [(cx+r*cos(radians(w0+(w1-w0)*i/n)), cy+r*sin(radians(w0+(w1-w0)*i/n))) for i in range(n+1)]


def runden(pts, radien, seg=8):
    """Ecken eines Polygons verrunden; radien je Ecke oder eine Zahl."""
    n = len(pts); aus = []
    if not isinstance(radien, (list, tuple)):
        radien = [radien]*n
    for i in range(n):
        p = Vector(pts[i]); a = Vector(pts[i-1])-p; b = Vector(pts[(i+1) % n])-p; r = radien[i]
        if r <= 0 or a.length < 1e-6 or b.length < 1e-6:
            aus.append(tuple(p)); continue
        w = a.angle(b)
        if abs(w-pi) < 0.02:
            aus.append(tuple(p)); continue
        t = min(r/math.tan(w/2), a.length*0.499, b.length*0.499); rr = t*math.tan(w/2)
        c = p+(a.normalized()+b.normalized()).normalized()*(rr/sin(w/2))
        s = p+a.normalized()*t-c; e = p+b.normalized()*t-c
        a0 = atan2(s.y, s.x); d = atan2(e.y, e.x)-a0
        while d > pi: d -= 2*pi
        while d < -pi: d += 2*pi
        for k in range(seg+1):
            aus.append((c.x+rr*cos(a0+d*k/seg), c.y+rr*sin(a0+d*k/seg)))
    # Doppelte Punkte entfernen
    r = [aus[0]]
    for q in aus[1:]:
        if (Vector(q)-Vector(r[-1])).length > 1e-4:
            r.append(q)
    if (Vector(r[0])-Vector(r[-1])).length < 1e-4:
        r.pop()
    return r


def rohr(name, pfad, r, n=24, mats=(), kappen=True):
    """Rohr entlang eines 3D-Pfads mit fortgeführtem Rahmen."""
    P = [Vector(p) for p in pfad]; verts, faces = [], []
    t0 = (P[1]-P[0]).normalized(); u = t0.orthogonal().normalized()
    for i, p in enumerate(P):
        t = ((P[min(i+1, len(P)-1)]-P[max(i-1, 0)])).normalized()
        u = (u-t*u.dot(t)).normalized(); v = t.cross(u)
        rr = r(i/(len(P)-1)) if callable(r) else r
        for k in range(n):
            w = 2*pi*k/n; verts.append(p+(u*cos(w)+v*sin(w))*rr)
    for i in range(len(P)-1):
        for k in range(n):
            j = (k+1) % n; faces.append((i*n+k, i*n+j, (i+1)*n+j, (i+1)*n+k))
    if kappen:
        faces.append(tuple(range(n))); faces.append(tuple((len(P)-1)*n+k for k in range(n)))
    return netz(name, verts, faces, mats)


# ---------------------------------------------------------------- Materialien

MAT = {}


def metall(name, farbe, rauh=0.25, streu=0.08, richtung='x', bump=0.02, aniso=0.0, feinheit=1.0, kante=0.12,
           metallisch=1.0, flecken=0.04, farbstreu=0.06, laenge=0.035):
    """Metall mit gerichteter Bürstung. richtung x/y/z = Laufrichtung der Striche, 'r' = gedreht um x-Achse, 'n' = richtungslos."""
    if name in MAT:
        return MAT[name]
    m = bpy.data.materials.new(name); MAT[name] = m
    t = m.node_tree; N = t.nodes; L = t.links
    b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord')
    if richtung in 'xyz':
        mp = N.new('ShaderNodeMapping'); mp.vector_type = 'POINT'
        s = {'x': (laenge, 1, 1), 'y': (1, laenge, 1), 'z': (1, 1, laenge)}[richtung]
        mp.inputs['Scale'].default_value = s
        L.new(tc.outputs['Object'], mp.inputs['Vector']); vek = mp.outputs['Vector']
    elif richtung == 'r':
        sx = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sx.inputs[0])
        cb = N.new('ShaderNodeCombineXYZ'); L.new(sx.outputs['Y'], cb.inputs['X']); L.new(sx.outputs['Z'], cb.inputs['Y'])
        ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L.new(cb.outputs[0], ln.inputs[0])
        c2 = N.new('ShaderNodeCombineXYZ'); L.new(ln.outputs['Value'], c2.inputs['X']); L.new(sx.outputs['X'], c2.inputs['Y'])
        vek = c2.outputs[0]
    else:
        vek = tc.outputs['Object']
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 9*feinheit; n1.inputs['Detail'].default_value = 5; n1.inputs['Roughness'].default_value = .65
    L.new(vek, n1.inputs['Vector'])
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .16; n2.inputs['Detail'].default_value = 3
    L.new(tc.outputs['Object'], n2.inputs['Vector'])
    # Rauheit = Grundwert + Bürstung + großflächige Schwankung
    a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; L.new(n1.outputs['Fac'], a.inputs[0]); a.inputs[1].default_value = streu*2; a.inputs[2].default_value = rauh-streu
    c = N.new('ShaderNodeMath'); c.operation = 'MULTIPLY_ADD'; L.new(n2.outputs['Fac'], c.inputs[0]); c.inputs[1].default_value = flecken*2; L.new(a.outputs[0], c.inputs[2])
    d = N.new('ShaderNodeMath'); d.operation = 'SUBTRACT'; d.use_clamp = True; L.new(c.outputs[0], d.inputs[0]); d.inputs[1].default_value = flecken
    L.new(d.outputs[0], b.inputs['Roughness'])
    # Farbe leicht mit der Bürstung modulieren
    mx = N.new('ShaderNodeMapRange'); L.new(n1.outputs['Fac'], mx.inputs['Value']); mx.inputs['From Min'].default_value = .3; mx.inputs['From Max'].default_value = .7
    mx.inputs['To Min'].default_value = 1-farbstreu; mx.inputs['To Max'].default_value = 1
    vm = N.new('ShaderNodeVectorMath'); vm.operation = 'SCALE'; vm.inputs[0].default_value = farbe; L.new(mx.outputs[0], vm.inputs['Scale'])
    L.new(vm.outputs[0], b.inputs['Base Color'])
    b.inputs['Metallic'].default_value = metallisch
    b.inputs['Anisotropic'].default_value = aniso
    if aniso and richtung in 'xyz':
        cb = N.new('ShaderNodeCombineXYZ')
        for i, ax in enumerate('xyz'):
            cb.inputs[i].default_value = 1.0 if ax == richtung else 0.0
        vt = N.new('ShaderNodeVectorTransform'); vt.vector_type = 'VECTOR'; vt.convert_from = 'OBJECT'; vt.convert_to = 'WORLD'
        L.new(cb.outputs[0], vt.inputs[0]); L.new(vt.outputs[0], b.inputs['Tangent'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1; bp.inputs['Distance'].default_value = bump
    L.new(n1.outputs['Fac'], bp.inputs['Height'])
    if kante:
        bv = N.new('ShaderNodeBevel'); bv.samples = 6; bv.inputs['Radius'].default_value = kante
        L.new(bv.outputs[0], bp.inputs['Normal'])
    L.new(bp.outputs[0], b.inputs['Normal'])
    return m


def einfach(name, farbe, rauh=0.5, metallisch=0.0, bump=0.0, scale=3.0, kante=0.0, spek=0.5):
    if name in MAT:
        return MAT[name]
    m = bpy.data.materials.new(name); MAT[name] = m
    t = m.node_tree; b = t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*farbe, 1); b.inputs['Roughness'].default_value = rauh; b.inputs['Metallic'].default_value = metallisch
    b.inputs['Specular IOR Level'].default_value = spek
    nor = None
    if kante:
        bv = t.nodes.new('ShaderNodeBevel'); bv.samples = 6; bv.inputs['Radius'].default_value = kante; nor = bv.outputs[0]
    if bump:
        tc = t.nodes.new('ShaderNodeTexCoord'); n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 3
        t.links.new(tc.outputs['Object'], n.inputs['Vector'])
        bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = bump; bp.inputs['Strength'].default_value = 1
        t.links.new(n.outputs['Fac'], bp.inputs['Height'])
        if nor: t.links.new(nor, bp.inputs['Normal'])
        nor = bp.outputs[0]
    if nor: t.links.new(nor, b.inputs['Normal'])
    return m


NICKEL = (.72, .665, .60)
MESSING = (.88, .70, .36)
STAHL = (.62, .61, .60)
ZINK = (.70, .73, .76)
CHROM = (.70, .71, .72)


def m_nickel(r='x'): return metall('nickel_'+r, NICKEL, .27, .10, r, .0065, .35, 1.0, .10, farbstreu=.09, laenge=.02)
def m_nickel_glatt(): return metall('nickel_glatt', NICKEL, .20, .04, 'n', .001, 0, .6, .08)
def m_messing(r='x'): return metall('messing_'+r, MESSING, .25, .08, r, .004, .35, 1.0, .12)
def m_schwarz(): return metall('schwarz', (.19, .19, .20), .33, .05, 'n', .003, 0, 1.4, .22, farbstreu=.15)
def m_stahl(r='x'): return metall('stahl_'+r, STAHL, .24, .06, r, .003, .3, 1.0, .08)
def m_zink(r='n'): return metall('zink_'+r, ZINK, .26, .07, r, .002, 0, .9, .08)
def m_chrom(): return metall('chrom', CHROM, .10, .03, 'n', .0006, 0, .5, .10, farbstreu=.02)


# ---------------------------------------------------------------- Studio

def softbox(name, ort, ziel, b, h, staerke, farbe=(1, 1, 1), rand=.35, spiegel=True, diffus=True):
    """Leuchtfläche mit weich auslaufendem Rand, für die Kamera unsichtbar."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-b/2, -h/2, 0), (b/2, -h/2, 0), (b/2, h/2, 0), (-b/2, h/2, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name='UV')
    for i, k in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = k
    m = bpy.data.materials.new(name); t = m.node_tree; N = t.nodes; L = t.links
    N.clear()
    aus = N.new('ShaderNodeOutputMaterial'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*farbe, 1)
    uvn = N.new('ShaderNodeUVMap'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(uvn.outputs[0], sp.inputs[0])
    fak = []
    for ax in ('X', 'Y'):
        a = N.new('ShaderNodeMath'); a.operation = 'PINGPONG'; a.inputs[1].default_value = .5; L.new(sp.outputs[ax], a.inputs[0])
        r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Max'].default_value = max(.001, rand/2+.0001); L.new(a.outputs[0], r.inputs['Value'])
        fak.append(r.outputs[0])
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(fak[0], mu.inputs[0]); L.new(fak[1], mu.inputs[1])
    ge = N.new('ShaderNodeNewGeometry')
    inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; L.new(ge.outputs['Backfacing'], inv.inputs[1])
    m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L.new(mu.outputs[0], m2.inputs[0]); L.new(inv.outputs[0], m2.inputs[1])
    m3 = N.new('ShaderNodeMath'); m3.operation = 'MULTIPLY'; m3.inputs[1].default_value = staerke; L.new(m2.outputs[0], m3.inputs[0])
    L.new(m3.outputs[0], em.inputs[1])
    # Rand und Rückseite durchsichtig, damit die Fläche keine Umgebung verdeckt
    tr = N.new('ShaderNodeBsdfTransparent'); mi = N.new('ShaderNodeMixShader')
    L.new(m2.outputs[0], mi.inputs[0]); L.new(tr.outputs[0], mi.inputs[1]); L.new(em.outputs[0], mi.inputs[2]); L.new(mi.outputs[0], aus.inputs[0])
    o = objekt(name, me, m)
    o.location = ort
    o.rotation_euler = (Vector(ziel)-Vector(ort)).to_track_quat('Z', 'Y').to_euler()
    o.visible_camera = False; o.visible_shadow = False
    o.visible_glossy = spiegel; o.visible_diffuse = diffus
    return o


def flagge(name, ort, ziel, b, h, grau=.02):
    """Dunkle Fläche nur für Spiegelungen: zeichnet Kanten auf Metall."""
    o = softbox(name, ort, ziel, b, h, grau, rand=.5)
    o.visible_diffuse = False
    return o


def welt(oben=1.0, mitte=.55, unten=.8, staerke=1.0, farbe=(1, 1, 1)):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w
    t = w.node_tree; N = t.nodes; L = t.links
    bg = N.get('Background') or N.new('ShaderNodeBackground')
    aus = N.get('World Output') or N.new('ShaderNodeOutputWorld'); L.new(bg.outputs[0], aus.inputs[0])
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; L.new(sp.outputs['Z'], mr.inputs['Value'])
    cr = N.new('ShaderNodeValToRGB'); L.new(mr.outputs[0], cr.inputs[0]); e = cr.color_ramp.elements
    cr.color_ramp.interpolation = 'EASE'
    e[0].position = .3; e[0].color = (*[unten*f for f in farbe], 1); e[1].position = 1; e[1].color = (*[oben*f for f in farbe], 1)
    k = e.new(.52); k.color = (*[mitte*f for f in farbe], 1)
    L.new(cr.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = staerke
    return w


def boden(z=0, groesse=3000, fang=True, albedo=.8):
    me = bpy.data.meshes.new('boden'); g = groesse
    me.from_pydata([(-g, -g, z), (g, -g, z), (g, g, z), (-g, g, z)], [], [(0, 1, 2, 3)])
    o = objekt('boden', me, einfach('bodenweiss', (albedo,)*3, .9, spek=0))
    o.is_shadow_catcher = fang
    return o


def kamera(ort, ziel, brenn=85, sensor=36, ortho=None, blende=None, fokus=None, versatz=(0, 0)):
    c = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', c); bpy.context.scene.collection.objects.link(o)
    o.location = ort; o.rotation_euler = (Vector(ziel)-Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    c.sensor_width = sensor; c.lens = brenn; c.clip_end = 20000; c.clip_start = 1
    c.shift_x, c.shift_y = versatz
    if ortho:
        c.type = 'ORTHO'; c.ortho_scale = ortho
    if blende:
        c.dof.use_dof = True; c.dof.aperture_fstop = blende
        c.dof.focus_distance = (Vector(fokus or ziel)-Vector(ort)).dot((Vector(ziel)-Vector(ort)).normalized())
    bpy.context.scene.camera = o
    return o


def ausrichten(o, ort=(0, 0, 0), rot=(0, 0, 0)):
    o.location = ort; o.rotation_euler = [radians(w) for w in rot]
    return o


def gruppe(name, teile):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e)
    for t in teile:
        t.parent = e
    return e


def tiefster(teile):
    bpy.context.view_layer.update()
    z = 1e9
    for t in teile:
        if t.type == 'MESH':
            n = len(t.data.vertices); a = np.empty(n*3, dtype=np.float32); t.data.vertices.foreach_get('co', a); a = a.reshape(-1, 3)
            M = np.array(t.matrix_world); z = min(z, (a@M[:3, :3].T+M[:3, 3])[:, 2].min())
    return float(z)


def aufsetzen(e, z=0.0):
    """Gruppe so verschieben, dass der tiefste Punkt auf z liegt."""
    e.location.z += z-tiefster([c for c in e.children_recursive])
    bpy.context.view_layer.update()


# ---------------------------------------------------------------- Rendern und Freistellen

def png_schreiben(pfad, a):
    a = np.asarray(a); h, w = a.shape[:2]; k = a.shape[2]
    roh = np.empty((h, 1+w*k), dtype=np.uint8); roh[:, 0] = 0; roh[:, 1:] = a.reshape(h, w*k)
    def stueck(typ, d): return struct.pack('>I', len(d))+typ+d+struct.pack('>I', zlib.crc32(typ+d) & 0xffffffff)
    with open(pfad, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n'+stueck(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, {3: 2, 4: 6, 1: 0}[k], 0, 0, 0))
                + stueck(b'IDAT', zlib.compress(roh.tobytes(), 7))+stueck(b'IEND', b''))


def bild_lesen(pfad):
    im = bpy.data.images.load(pfad, check_existing=False); im.colorspace_settings.name = 'Non-Color'; im.alpha_mode = 'CHANNEL_PACKED'
    w, h = im.size; a = np.empty(w*h*4, dtype=np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im)
    return a.reshape(h, w, 4)[::-1]


def glaetten(w, maske, r):
    """Schattenmaske innerhalb der Maske glätten (Alpha wird nicht entrauscht); Kanten der Gegenstände bleiben unberührt."""
    k = np.exp(-.5*(np.arange(-3*r, 3*r+1)/(1.3*r))**2)
    def falten(a):
        for ax in (0, 1):
            p = np.pad(a, [(3*r, 3*r) if i == ax else (0, 0) for i in (0, 1)])
            a = sum(k[j]*np.take(p, np.arange(a.shape[ax])+j, axis=ax) for j in range(len(k)))
        return a
    m = maske.astype(np.float32); z = falten(w*m); n = falten(m)
    return np.where(m > 0, z/np.maximum(n, 1e-6), w)


def rendern(name, breite, hoehe, proben=32, transparent=True, sicht='AgX', look=None, belichtung=0.0, gamma=1.0,
            schatten=1.0, rand=.06, threads=2, prellen=8):
    aus = os.environ.get('AUS')  # Ausschnitt x0,x1,y0,y1 (Anteile, y von oben) nur zum Prüfen
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = proben; c.use_adaptive_sampling = True; c.adaptive_threshold = .01
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'
    c.max_bounces = prellen; c.diffuse_bounces = 3; c.glossy_bounces = prellen; c.transparent_max_bounces = 16; c.sample_clamp_indirect = 6
    c.caustics_reflective = False; c.caustics_refractive = False; c.blur_glossy = .5
    r = s.render; r.threads_mode = 'FIXED'; r.threads = threads; r.resolution_x = breite; r.resolution_y = hoehe; r.resolution_percentage = 100
    r.film_transparent = transparent; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'
    v = s.view_settings; v.view_transform = sicht; v.exposure = belichtung; v.gamma = gamma
    if look: v.look = look
    probe = breite <= 760 or bool(aus)
    if aus:
        x0, x1, y0, y1 = [float(q) for q in aus.split(',')]
        r.use_border = True; r.use_crop_to_border = True; r.border_min_x = x0; r.border_max_x = x1; r.border_min_y = 1-y1; r.border_max_y = 1-y0
        name += '_aus'
    roh = os.path.join(PROBE, '_roh_%s_%d.png' % (name, os.getpid())); r.filepath = roh
    t = time.time(); bpy.ops.render.render(write_still=True); dt = time.time()-t
    a = bild_lesen(roh); os.remove(roh)
    if aus: schatten = None if schatten is None else schatten; hoehe, breite = a.shape[:2]; rand = 1e-6
    if transparent:
        rgb, al = a[..., :3], a[..., 3:4]
        hell = rgb.max(axis=2, keepdims=True)
        # Schattenanteil: feine Reste abschneiden und zum Bildrand auslaufen lassen
        if schatten is not None:
            yy, xx = np.mgrid[0:hoehe, 0:breite]
            d = np.minimum.reduce([xx/breite, 1-(xx+1)/breite, yy/hoehe, 1-(yy+1)/hoehe])
            ab = np.clip((d-.012)/rand, 0, 1); ab = (ab*ab*(3-2*ab))[..., None]
            istschatten = np.clip((al < .9985) & (hell < .02), 0, 1)
            als = np.clip((al-.014)/(1-.014), 0, 1)*schatten*ab
            als = glaetten(als[..., 0], istschatten[..., 0], max(1, round(breite/700)))[..., None]
            al = np.where(istschatten, als, al)
        out = rgb*al+(1-al)
    else:
        out = a[..., :3]
    out8 = np.clip(np.round(out*255), 0, 255).astype(np.uint8)
    ziel = os.path.join(PROBE if probe else FERTIG, name+'.png')
    png_schreiben(ziel, out8)
    rnd = np.concatenate([out8[0], out8[-1], out8[:, 0], out8[:, -1]])
    print('%s %dx%d %d Proben %.1fs Rand min %d weiss %s' % (ziel, breite, hoehe, proben, dt, rnd.min(), bool((rnd == 255).all())), flush=True)
    return ziel


def argument(n, standard):
    return type(standard)(sys.argv[n]) if len(sys.argv) > n else standard
