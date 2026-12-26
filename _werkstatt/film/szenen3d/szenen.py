"""Die Szenen. Jede liefert: dauer (s), pose(t), optional bild(t) je Einzelbild, anker(t) -> Punkte für die Beschriftung."""
import bpy, math, random
from mathutils import Vector
from bau import *

BAR = 2.0


# ------------------------------------------------ s01 Makro im Schnitt
def s01(M):
    umgebung('nacht', math.radians(-20), 1.0)
    A = 3.1
    halb = lambda n: quader(n, -9, 9, -5, 0, -5, 5, M['schnitt'])
    g = prisma('g', profil(), -A, -.5, M['nickel'], fase=.035, stufen=3)
    bohr = [zyl(f'p{i}', .152, TIEF + .12, -.3, M['schnitt'], 'Z', 40) for i in range(5)]
    for b, p in zip(bohr, STIFTE): b.location = (-A + p, 0, 0)
    abzug(g, zyl('k', RK + .012, -20, 20, M['schnitt']), *bohr, halb('h'))
    k = zyl('kern', RK, -A - .02, -.45, M['nickel_glatt'], fase=.03)
    bohr = [zyl(f'q{i}', .152, -1, .02, M['messing'], 'Z', 40) for i in range(5)]
    for b, p in zip(bohr, STIFTE): b.location = (-A + p, 0, 0)
    abzug(k, keilnut(M['messing'], -9, 9), *bohr, halb('h'))
    # zweite Hälfte und Schließbart angeschnitten, damit der Raum weitergeht
    g2 = prisma('g2', profil(), .5, A, M['nickel'], fase=.035); abzug(g2, zyl('k', RK + .012, -20, 20, M['schnitt']), halb('h'))
    k2 = zyl('kern2', RK, .45, A, M['nickel_glatt'], fase=.03); abzug(k2, keilnut(M['messing'], -9, 9), halb('h'))
    ring = zyl('ring', RG - .004, -.497, .497, M['dunkel'], fase=.0); abzug(ring, halb('h'))
    steg = quader('steg', -.52, .52, 0, STEG, TIEF, -RG + .012, M['schnitt'])
    kern_, geh, fed = [], [], []
    for i, (p, t) in enumerate(zip(STIFTE, TIEFEN)):
        L = (UNTEN + t) + RK
        o = dreh(f'kern{i}', [(.0, 0), (.125, 0), (.135, -.012), (.135, -(L - .02) + .11 if L > .25 else -.12), (.135, -L + .012), (.123, -L), (0, -L)], M['messing_glatt'])
        # Spitze kegelig: Profil von oben neu aufbauen
        bpy.data.objects.remove(o, do_unlink=True)
        o = dreh(f'kern{i}', [(0, 0), (.035, -.004), (.135, -.105), (.135, -L + .014), (.122, -L), (0, -L)], M['messing_glatt'])
        o.location = (-A + p, 0, 0); kern_.append((o, L))
        d = dreh(f'geh{i}', [(0, 0), (.122, 0), (.135, -.013), (.135, -.20), (.105, -.22), (.105, -.34), (.135, -.36), (.135, -.507), (.122, -.52), (0, -.52)], M['stahl'])
        d.location = (-A + p, 0, 0); geh.append(d)
        f = feder(f'fed{i}', M, r=.108, h=1.0, w=8.5, d=.019); f.location = (-A + p, 0, TIEF + .13); fed.append(f)
    s = schluessel('key', M, mat='neusilber', marke='quer')
    linie = quader('linie', 0, A - .42, -.146, -.002, -.0065, .0065, M['linie']); linie.location = (-A, 0, -RK - .004)
    ls = bpy.data.materials['linie'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    cam = kamera(62, 5.6)
    RUHE = .06

    def weg(t):  # Abstand des Anschlags von der Stirn
        return fahrt(t, (-.4, -3.05), (2.72, 0), kurve=lambda x: 1 - (1 - x) ** 1.55)

    def pose(t):
        x = weg(t)
        s.location = (-A - .02 + x, 0, 0)
        for (o, L), d, f, p in zip(kern_, geh, fed, STIFTE):
            u = p - x + .02
            z = RUHE
            if 0 <= u <= LANG:
                z = min(RUHE, max(bart(u + du) - abs(du) * .8 for du in (-.09, -.05, 0, .05, .09)) if False else min(bart(u + du) + abs(du) * .95 for du in (-.08, -.04, 0, .04, .08)))
            o.location.z = z
            zb = z - L - .010
            d.location.z = zb
            f.scale.z = (zb - .52 + .16 - (TIEF + .13)) / 1.0
        blitz = anteil(t, 2.98, 3.14)
        linie.scale.x = max(.001, aus(blitz)); linie.hide_render = blitz <= 0
        linie.keyframe_insert('hide_render') if False else None
        ls.default_value = 26 * (1 - .72 * aus(anteil(t, 3.1, 3.9))) if blitz > 0 else 0
        spitze = -A + x + LANG
        zx = fahrt(t, (0, -A + .85), (2.6, -A + 1.95), (4, -A + 1.55))
        zz = fahrt(t, (0, -.42), (2.4, -.62), (4, -.75))
        ab = fahrt(t, (0, 4.3), (2.5, 4.9), (3.0, 5.2), (4.0, 7.2))
        wk = fahrt(t, (0, -.62), (2.6, .16), (4.0, .34))
        blick(cam, (zx + ab * math.sin(wk), -ab * math.cos(wk), zz + fahrt(t, (0, 1.5), (2.6, .55), (4, .9))), (zx, 0, zz),
              fahrt(t, (0, .30), (2.4, .02), (4, -.06)), (zx, -.13, -.5))
    keys = [s, cam, linie, *[o for o, _ in kern_], *geh, *fed]
    return dict(dauer=4, pose=pose, keys=keys, werte=[ls], sicht=[linie], stoesse=[(i, p) for i, p in enumerate(STIFTE)], weg=weg)


# ------------------------------------------------ s02 Der Schlüssel dreht
def s02(M):
    umgebung('nacht', math.radians(35), 1.15)
    z = zylinder('z', M, 3.1, 3.1)
    s = schluessel('key', M, mat='messing', marke='quer'); s.location = (-4.3, 0, 0)
    dreher = gruppe('dreher'); s.parent = dreher; z['kA'].parent = dreher
    cam = kamera(58, 4.0)

    def pose(t):
        w = math.radians(200) * einaus(anteil(t, .12, 1.75), 2.6) if t > .12 else 0
        dreher.rotation_euler.x = -w; z['bart'].rotation_euler.x = -w
        a = fahrt(t, (0, 2.34), (2, 1.90)); r = fahrt(t, (0, 13.0), (2, 11.4))
        blick(cam, (-3.6 + r * math.cos(a), -r * math.sin(a), fahrt(t, (0, 3.4), (2, 2.2))), (-3.95, 0, .35), fahrt(t, (0, -.12), (2, .05)), (-3.7, -.2, .1))
    return dict(dauer=2, pose=pose, keys=[dreher, z['bart'], cam])


# ------------------------------------------------ s03 Marke und Maß (8 s, hell)
def s03(M):
    umgebung('hell', math.radians(10), 1.0)
    z = zylinder('z', M, 3.1, 3.1); g = z['g']
    cam = kamera(62)
    grau = stoff('grau', (0, 0, 0), metall=0, rau=1, leucht=(.60, .655, .755), staerke=1.0)
    zahl = text('zahl', '62', 7.4, grau, .0, 'sans700.ttf'); zahl.rotation_euler = (math.pi / 2, 0, 0)
    kA = [o.data.shape_keys.key_blocks['lang'] for o in z['A']]; kI = [o.data.shape_keys.key_blocks['lang'] for o in z['I']]
    def masse(t):
        a = fahrt(t, (3.0, 31), (4.0, 40), kurve=lambda x: feder_(x, .3, 1.4)); i = fahrt(t, (4.6, 31), (5.6, 45), kurve=lambda x: feder_(x, .3, 1.4))
        return a, i

    def pose(t):
        a, i = masse(t)
        for k in kA: k.value = (a - 31) / 10
        for k in kI: k.value = (i - 31) / 10
        r = aus(anteil(t, 0, 1.5), 4)
        g.rotation_euler = (misch(-1.1, 0, r), misch(.5, 0, r), misch(-5.2, 0, r) + fahrt(t, (2, 0), (8, .10)))
        s = misch(.25, 1, aus(anteil(t, 0, .7), 3)); g.scale = (s, s, s)
        mx = fahrt(t, (3, 0), (4, -.4), (4.6, -.4), (5.6, .25))
        c = fahrt(t, (0, (-12, -17, 7)), (2.0, (-15, -21, 7.4)), (3.0, (-12.5, -26.0, 7.8)), (8.0, (-9.6, -27.2, 7.0)))
        blick(cam, (c[0] + mx, c[1], c[2]), (mx, 0, fahrt(t, (0, -.7), (2, -.7), (3, -2.25))), fahrt(t, (0, .16), (2, .06), (3, 0)))
        auf_ = aus(anteil(t, 2.2, 3.0), 3); zahl.scale = (auf_,) * 3; zahl.location = (3.0, 9.5, misch(-3, -.55, auf_)); zahl.rotation_euler = (math.radians(80), 0, math.radians(-19))
    def anker(t):
        a, i = masse(t); R = g.matrix_world
        p = lambda x, y, zz: tuple(R @ Vector((x, y, zz)))
        return dict(a0=p(-a / 10, -.5, TIEF), a1=p(0, -.5, TIEF), i1=p(i / 10, -.5, TIEF), schraube=p(0, -.5, TIEF + .5), oben=p(0, 0, .85), werte=(a, i))
    def bild(t):
        a, i = masse(t); zahl.data.body = str(round(min(a, 40) + min(i, 45)))
    return dict(dauer=8, pose=pose, bild=bild, anker=anker, keys=[g, cam, zahl], werte=[(k, 'value') for k in kA + kI])


# ------------------------------------------------ s05 Gefahrenfunktion (4 s, hell)
HALS = .85  # sichtbarer Schaft zwischen Reide und Stirnfläche

def s05(M):
    umgebung('hell', math.radians(-35), 1.0)
    z = zylinder('z', M, 3.1, 3.1)
    innen = schluessel('ki', M, mat='messing'); innen.rotation_euler = (0, 0, math.pi); innen.location = (3.1 + HALS, 0, 0)
    aussen = schluessel('ka', M, mat='messing', marke='quer')
    d = gruppe('d'); aussen.parent = d; z['kA'].parent = d
    cam = kamera(46)

    def pose(t):
        x = fahrt(t, (.15, -5.2), (1.35, 0), kurve=lambda q: aus(q, 2.4))
        aussen.location = (-3.1 - HALS + x, 0, 0)
        w = math.tau * einaus(anteil(t, 1.6, 3.2), 2.2)
        d.rotation_euler.x = -w; z['bart'].rotation_euler.x = -w
        c = fahrt(t, (0, (-7.6, -27.6, 10.4)), (1.6, (-10.4, -26.4, 9.1)), (4, (-11.6, -25.4, 7.9)))
        blick(cam, c, (fahrt(t, (0, .2), (1.6, -.25), (4, -.28)), 0, -.55), fahrt(t, (0, -.05), (4, .06)))
    def anker(t):
        return dict(aussen=(-3.1, 0, 1.0), innen=(3.1, 0, 1.0), bart=(0, 0, -.9))
    return dict(dauer=4, pose=pose, anker=anker, keys=[aussen, d, z['bart'], cam])


# ------------------------------------------------ s06 Ein Schlüssel, 20 Zylinder (4 s, hell)
def s06(M):
    umgebung('hell', math.radians(-75), 1.0)
    v = zylinder('z', M, 3.1, 3.1)
    felder = []
    for r in range(5):
        for c in range(4):
            y, zz = (c - 1.5) * 2.5, (2 - r) * 3.35 + .7
            if r == 0 and c == 0: teile = v; g = v['g']; k = v['kA']
            else:
                g = bpy.data.objects.new(f'g{r}{c}', None); bpy.context.scene.collection.objects.link(g); k = None
                for o in [*v['A'], *v['I'], *[x for x in v['g'].children if x not in v['A'] + v['I'] and x.type == 'MESH']]:
                    n = o.copy(); bpy.context.scene.collection.objects.link(n); n.parent = g
                    if o is v['kA']: k = n
            felder.append((g, k, y, zz, math.hypot(y, zz * .8 - .4)))
    s = schluessel('key', M, mat='messing'); s.scale = (1.25,) * 3
    cam = kamera(35, 5.0)

    def pose(t):
        for g, k, y, zz, d in felder:
            e = aus(anteil(t, .02 + d * .075, .55 + d * .075), 4)
            g.location = (misch(16, 0, e), y, zz)
            k.rotation_euler.x = -math.radians(90) * feder_(anteil(t, 2.0 + d * .05, 2.7 + d * .05), .33, 1.6)
        s.location = (-8.4, fahrt(t, (0, -6), (.9, -1.2), (4, -.4), kurve=lambda q: aus(q)), fahrt(t, (0, -6), (.9, -1.5), (4, -1.0), kurve=lambda q: aus(q)))
        s.rotation_euler = (-math.radians(90) * feder_(anteil(t, 1.95, 2.6), .33, 1.6), 0, 0)
        blick(cam, (fahrt(t, (0, -20), (4, -23.5)), fahrt(t, (0, -9.5), (4, -7.0)), fahrt(t, (0, 6.2), (4, 4.4))), (0, 0, 3.7), fahrt(t, (0, .10), (4, 0)), (-3.1, 0, 0))
    def anker(t): return dict(mitte=(-3, 0, 0))
    return dict(dauer=4, pose=pose, anker=anker, keys=[s, cam, *[f[0] for f in felder], *[f[1] for f in felder]])


# ------------------------------------------------ s06b Drei Schlüssel (2 s, hell)
def s06b(M):
    umgebung('hell', math.radians(-30), .72)
    ks = [schluessel(f'k{i}', M, tiefen=TIEFEN, marke='hoch') for i in range(3)]
    gs = []
    for i, k in enumerate(ks):
        k.location = (1.72, 0, 0); g = gruppe(f'g{i}', k); gs.append(g)
    cam = kamera(46)

    def pose(t):
        for i, g in enumerate(gs):
            w = (i - 1) * math.radians(33) * feder_(anteil(t, .15, 1.0), .34, 1.5)
            g.rotation_euler = (0, math.radians(90) + w, 0); g.location = (0, (i - 1) * .27, 1.5)
        c = fahrt(t, (0, -.75), (2, .32))
        blick(cam, (13.4 * math.sin(c), -13.4 * math.cos(c), 2.8), (0, 0, .45), fahrt(t, (0, .2), (2, -.03)))
    return dict(dauer=2, pose=pose, keys=[cam, *gs])


# ------------------------------------------------ s07 Autoschlüssel (8 s, hell -> Karte)
def rundrecht(b, h, r, n=10, spitz=0.0):
    p = []
    for cx, cz, a in ((b / 2 - r, h / 2 - r, 0), (-b / 2 + r, h / 2 - r, 90), (-b / 2 + r, -h / 2 + r, 180), (b / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            w = math.radians(a + 90 * i / n); x, z = cx + r * math.cos(w), cz + r * math.sin(w)
            p.append((x, z * (1 - spitz * (x / b + .5))))
    return p


def platte(name, umr, y0, y1, mat, fase=.05, stufen=4):
    bm = bmesh.new()
    a = [bm.verts.new((x, y0, z)) for x, z in umr]; b = [bm.verts.new((x, y1, z)) for x, z in umr]
    f0, f1 = bm.faces.new(a), bm.faces.new(b); k = len(a)
    for i in range(k): bm.faces.new((a[i], a[(i + 1) % k], b[(i + 1) % k], b[i]))
    if fase: bmesh.ops.bevel(bm, geom=list(f0.edges) + list(f1.edges), offset=fase, segments=stufen, profile=.5, affect='EDGES')
    return objekt(name, bm, mat, 40)


def fernbedienung(M):
    teile = []
    vorn = platte('vorn', rundrecht(6.2, 3.5, 1.25, 14, .13), -.66, -.02, M['kunststoff'], .36, 7)
    hint = platte('hint', rundrecht(6.2, 3.5, 1.25, 14, .13), .02, .62, M['kunststoff'], .36, 7)
    naht = platte('naht', rundrecht(6.12, 3.42, 1.2, 14, .13), -.05, .05, M['stahl'], 0)
    mulde = platte('m', rundrecht(4.3, 2.35, .8, 12, .1), -2, -.60, M['kunststoff'], .05, 3); mulde.location.x = -.35
    abzug(vorn, mulde)
    # Schlitz für den Bart an der Oberkante
    for o in (vorn, hint, naht):
        sch = quader('s', -2.5, 3.4, -.15, .15, .92, 3, M['schacht']); abzug(o, sch)
    teile += [vorn, hint, naht]
    tasten = []
    for i, x in enumerate((-1.72, -.35, 1.02)):
        t = platte(f't{i}', rundrecht(1.16, 1.75, .36, 10), -.70, -.52, M['gummi'], .07, 4); t.location.x = x; tasten.append(t); teile.append(t)
    def sym(o): o.parent = tasten[sym.i]; teile.append(o); return o
    def buegel(offen, i):
        sym.i = i
        c = bpy.data.curves.new('b', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .032; sp = c.splines.new('POLY')
        pts = [(-.15, .02)] + [(.15 * math.cos(math.pi - math.pi * k / 14), .20 + .15 * math.sin(math.pi * k / 14)) for k in range(15)] + ([(.15, .02)] if not offen else [(.15, .16)])
        sp.points.add(len(pts) - 1)
        for q, (x, z) in zip(sp.points, pts): q.co = (x + (0 if not offen else .0), -.715, z, 1)
        o = bpy.data.objects.new('b', c); bpy.context.scene.collection.objects.link(o); c.materials.append(M['zeichen']); sym(o)
        k = platte('k', rundrecht(.46, .36, .07, 5), -.735, -.69, M['zeichen'], .012, 2); k.location.z = -.15; sym(k)
    buegel(False, 0); buegel(True, 1)
    sym.i = 2
    kof = platte('kof', [(-.30, -.18), (.30, -.18), (.30, .02), (.16, .05), (.02, .24), (-.16, .24), (-.30, .05)], -.735, -.69, M['zeichen'], .012, 2); sym(kof)
    # Gelenk und Bart
    nabe = zyl('nabe', .46, -.60, .60, M['stahl'], 'Y', 64, .05); nabe.location = (2.72, 0, 1.12)
    knopf = zyl('knopf', .30, -.72, -.50, M['nickel_glatt'], 'Y', 64, .05); knopf.location = (2.72, 0, 1.12)
    b = schluessel('bart', M, tiefen=[.16, .24, .08, .22, .12], mat='neusilber', reide=False, dick=.12); b.scale = (1.15, 1, 1.0)
    halt = platte('halt', rundrecht(1.1, .92, .16, 6), -.13, .13, M['stahl'], .03, 2); halt.location = (.38, 0, 0)
    arm = gruppe('arm', b, halt, ort=(2.72, 0, 1.12)); b.location.x = .8
    g = gruppe('fern', *[t for t in teile if t.parent is None], nabe, knopf, arm)
    return g, arm, tasten, knopf


def s07(M):
    umgebung('hell', math.radians(-10), .92)
    g, arm, tasten, knopf = fernbedienung(M)
    cam = kamera(64)
    def pose(t):
        w = fahrt(t, (.85, math.pi), (1.35, 0), kurve=lambda q: feder_(q, .42, 1.5))
        arm.rotation_euler.y = -w
        knopf.location.y = .10 * (1 - abs(2 * anteil(t, .65, .95) - 1))
        for i, ta in enumerate(tasten): ta.location.y = .09 * (1 - abs(2 * anteil(t, 2.0 + i * .5, 2.28 + i * .5) - 1))
        e = aus(anteil(t, 0, 1.0), 4); u = einaus(anteil(t, 3.55, 4.35), 3)
        ruck = math.sin(anteil(t, 1.2, 1.6) * math.pi) * .05
        g.rotation_euler = (misch(misch(1.3, .20, e), .34, u) , misch(misch(-2.4, -1.10, e), -.42, u) + ruck + .05 * math.sin(t * 1.1), misch(misch(-2.2, .34, e), .52, u) + .05 * math.sin(t * .9))
        g.location = (misch(-.9, -.75, u), 0, misch(misch(-8, -2.6, e), 1.55, u) + .06 * math.sin(t * 1.7))
        s = misch(.94, .62, u); g.scale = (s, s, s)
        blick(cam, (0, -24, 1.2), (0, 0, 0))
    def anker(t):
        R = g.matrix_world; return dict(mitte=tuple(R @ Vector((0, -.7, 0))), t0=tuple(R @ Vector((-1.72, -.7, 0))), t1=tuple(R @ Vector((-.35, -.7, 0))), t2=tuple(R @ Vector((1.02, -.7, 0))))
    return dict(dauer=8, pose=pose, anker=anker, keys=[g, arm, knopf, cam, *tasten])


# ------------------------------------------------ s08 Code schlagen (3 s, dunkel)
CODE = 'SM2412'
def s08(M):
    umgebung('nacht', math.radians(10), 1.0)
    s = schluessel('key', M, frei=-1, mat='messing')
    zeichen = []
    for i, c in enumerate(CODE):
        o = text(f'c{i}', c, .30, M['prage'], .004); o.rotation_euler = (math.pi / 2, -math.pi / 2, 0)
        o.location = (-.82, -.1265, -.43 + i * .172); zeichen.append(o)
    # Prägestempel: schlanker Vierkant aus Stahl
    st = quader('st', -.13, .13, -3.2, 0, -.09, .09, M['stahl'], .02)
    g = gruppe('g', s, st, *zeichen)
    cam = kamera(80, 4.0)
    T0, DT = .5, .25
    def pose(t):
        n = (t - T0) / DT; i = int(klemm(math.floor(n + .5), 0, len(CODE) - 1)); q = n - i
        st.location = (-.82, -.127 - .9 * min(1, abs(q) * 2) ** 1.4 - (3 * anteil(t, T0 + DT * 5.3, T0 + DT * 7)), -.43 + klemm(n, 0, 5) * .172)
        if t < T0 - DT: st.location.y = -.127 - .9 - 3 * (1 - anteil(t, 0, T0 - DT))
        for k, o in enumerate(zeichen): o.hide_render = t < T0 + k * DT
        stoss = sum(math.exp(-(t - T0 - k * DT) * 26) for k in range(6) if t >= T0 + k * DT)
        g.location.y = .035 * stoss
        a = fahrt(t, (0, -.55), (3, .30)); r = fahrt(t, (0, 5.4), (2.1, 6.4), (3, 13.5))
        zx = fahrt(t, (0, -.85), (2.1, -.85), (3, .5))
        blick(cam, (zx + r * math.sin(a), -r * math.cos(a), fahrt(t, (0, .9), (3, .7))), (zx, 0, -.02), fahrt(t, (0, 1.42), (2.1, 1.5), (3, 1.05)), (-.85, -.1, 0))
    return dict(dauer=3, pose=pose, keys=[st, g, cam], sicht=zeichen)


# ------------------------------------------------ s08b Fräsen (5 s) und fertiger Schlüssel (2 s)
def s08b(M):
    licht = umgebung('nacht', math.radians(-10), 1.05)
    # Der Bart zeigt nach oben: Schlüssel um X gedreht
    halter = gruppe('halter'); halter.rotation_euler = (math.pi, 0, 0)
    s = schluessel('key', M, frei=-1, mat='messing'); s.parent = halter
    schaft = [o for o in s.children if 'schaft' in o.name][0]
    zeilen = []
    for i, c in enumerate(CODE):
        o = text(f'c{i}', c, .30, M['prage'], .004); o.rotation_euler = (math.pi / 2, math.pi / 2, 0)
        o.location = (-.82, .1265, -.43 + i * .172); o.rotation_euler = (math.pi / 2, -math.pi / 2, math.pi); o.parent = s; zeilen.append(o)
    # Fräsrad mit Zähnen, Achse längs X
    n = 36; umr = []
    for i in range(n):
        a = math.tau * i / n; b = math.tau * (i + .72) / n
        umr += [(1.34 * math.cos(a), 1.34 * math.sin(a)), (1.22 * math.cos(b), 1.22 * math.sin(b))]
    rad = prisma('rad', umr, -.075, .075, M['stahl'], glatt=20)
    abzug(rad, *[ (lambda o: (setattr(o, 'location', (0, .78 * math.cos(math.tau * k / 6), .78 * math.sin(math.tau * k / 6))), o)[1])(zyl(f'l{k}', .2, -1, 1, M['dunkel'], n=32)) for k in range(6)])
    nabe = zyl('nabe', .42, -.30, .30, M['dunkel'], fase=.04); welle = zyl('welle', .16, -.3, 9, M['stahl'], fase=.03)
    r = gruppe('r', rad, nabe, welle)
    rng = random.Random(7); spaene = []
    T0, T1 = .35, 4.35
    def ort(t): return fahrt(t, (T0, LANG + .1), (T1, .42), kurve=lambda q: q)
    grund = None
    for i in range(170):
        L = rng.uniform(.03, .10); bg = rng.uniform(2, 7)
        c = bpy.data.curves.new('sp', 'CURVE'); c.dimensions = '3D'; c.extrude = rng.uniform(.006, .02); c.bevel_depth = .002
        sp = c.splines.new('POLY'); m = 9; sp.points.add(m)
        for k in range(m + 1): a = bg * k / m; rr = L * (.5 + .5 * k / m); sp.points[k].co = (rr * math.cos(a), rr * math.sin(a), 0, 1)
        o = bpy.data.objects.new('sp', c); bpy.context.scene.collection.objects.link(o); c.materials.append(M['span'])
        t0 = rng.uniform(T0 + .05, T1 - .05)
        spaene.append((o, t0, Vector((rng.gauss(0, .9), -abs(rng.gauss(3.6, 1.6)), rng.gauss(2.6, 1.3))), [rng.uniform(-14, 14) for _ in range(3)]))
    cam = kamera(50, 4.0)
    def bild(t):
        u = ort(t)
        neu = schluessel_schaft(M, u)
        alt = schaft.data; schaft.data = neu; bpy.data.meshes.remove(alt)
    def schluessel_schaft(M, u):
        o = _schaft(M, u)
        me = o.data; bpy.data.objects.remove(o, do_unlink=True); return me
    def _schaft(M, u):
        import bau
        alt = bau.bart
        def b2(x, tiefen=TIEFEN, stifte=STIFTE, frei=None): return alt(x, tiefen, stifte) if x >= u else (UNTEN)
        bau.bart = b2
        try: return bau.schluessel('tmp', M, mat='messing', reide=False)
        finally: bau.bart = alt
    def pose(t):
        u = ort(t); tief = -bart(u) if u < LANG else .4
        weg = einaus(anteil(t, T1, T1 + .6), 3)
        r.location = (u, 0, tief + 1.33 + weg * 5 + (1 - aus(anteil(t, 0, T0))) * 1.2); r.rotation_euler.x = -t * 21
        for o, t0, v, w in spaene:
            d = t - t0
            if d <= 0 or d > 1.3: o.location = (0, 60, -60); o.rotation_euler = (0, 0, 0); continue
            p = Vector((ort(t0), -.1, -bart(ort(t0)) if ort(t0) < LANG else .4))
            o.location = p + v * d + Vector((0, 0, -4.9 * 1.35 * d * d)); o.rotation_euler = tuple(k * d for k in w)
        halter.location.y = .006 * math.sin(t * 160) * (1 - anteil(t, T1, T1 + .1)) * anteil(t, T0, T0 + .1)
        fertig = einaus(anteil(t, T1 + .15, 6.2), 3)
        halter.rotation_euler = (math.pi, 0, 0);
        s.rotation_euler = (fertig * math.tau, 0, 0)
        zx = fahrt(t, (0, 2.5), (T1, 1.0), (5.4, .55), (7, .5))
        a = fahrt(t, (0, -.80), (T1, -.38), (5.6, .22), (7, .34)); ab = fahrt(t, (0, 9.0), (T1, 10.4), (5.6, 13.6), (7, 12.6))
        blick(cam, (zx + ab * math.sin(a), -ab * math.cos(a), fahrt(t, (0, 1.7), (T1, 2.1), (5.6, 1.6), (7, 1.2))), (zx, 0, fahrt(t, (0, .75), (T1, .7), (5.4, .42))), fahrt(t, (0, -.10), (T1, .05), (5.6, .95), (7, .85)), (zx if t < T1 else .5, -.1, .3 if t < T1 else 0))
    def studio(t):
        bild(t); q = weich(anteil(t, 4.55, 5.7)); licht.inputs['Rotation'].default_value = (0, 0, math.radians(-10 + 40 * q))
        bpy.context.scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.05 + .2 * q
    return dict(dauer=7, pose=pose, bild=studio, keys=[r, halter, s, cam, *[x[0] for x in spaene]])


# ------------------------------------------------ s09 Schließanlage (8 s, dunkel)
TUEREN = [('Büro', -2.35, 6.1, 1.0), ('Werkstatt', 2.35, 6.1, 1.0), ('Lager', -2.35, .5, 1.0), ('Keller', 2.35, .5, 1.0), ('Haustür', 0, -5.5, 1.18)]
PLAN = [('Hauptschlüssel', 2.0, 4.1, [0, 1, 2, 3, 4]), ('Werkstatt', 4.5, 5.9, [4, 1, 2]), ('Büro', 6.25, 7.8, [4, 0])]
def lichtwand(name):
    """Rückwand mit warmem Verlauf: oben hell, unten ruhig."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    tc = n.new('ShaderNodeTexCoord'); se = n.new('ShaderNodeSeparateXYZ'); cr = n.new('ShaderNodeValToRGB'); ma = n.new('ShaderNodeMath'); em = n.new('ShaderNodeEmission'); au = n.new('ShaderNodeOutputMaterial')
    ma.name = 'staerke'; ma.operation = 'MULTIPLY'; ma.inputs[0].default_value = 1; ma.inputs[1].default_value = 0
    cr.color_ramp.elements[0].color = (.16, .045, .012, 1); cr.color_ramp.elements[1].color = (1, .52, .20, 1); cr.color_ramp.elements[1].position = .92
    l.new(tc.outputs['Generated'], se.inputs[0]); l.new(se.outputs['Z'], cr.inputs[0]); l.new(cr.outputs[0], em.inputs['Color']); l.new(ma.outputs[0], em.inputs['Strength']); l.new(em.outputs[0], au.inputs[0])
    return m


def s09(M):
    umgebung('nacht', math.radians(130), .9)
    wandst = stoff('wand', (.020, .030, .062), metall=0, rau=.55, korn=.12, skala=.5)
    zarge = stoff('zarge', (.05, .06, .085), metall=.2, rau=.35)
    wand = quader('wand', -16, 16, 0, .5, -20, 20, wandst)
    loecher = []; T = []
    for i, (n, x, z, s) in enumerate(TUEREN):
        b, h = 1.25 * s, 2.25 * s
        loecher.append(quader('l', x - b, x + b, -2, 2, z - h, z + h, zarge))
    abzug(wand, *loecher)
    for i, (n, x, z, s) in enumerate(TUEREN):
        b, h = 1.25 * s, 2.25 * s
        for (x0, x1, z0, z1) in ((x - b - .16, x - b + .04, z - h - .02, z + h + .16), (x + b - .04, x + b + .16, z - h - .02, z + h + .16), (x - b - .16, x + b + .16, z + h - .04, z + h + .16)):
            quader('z', x0, x1, -.12, .3, z0, z1, zarge, .02)
        blatt = quader('blatt', .02, 2 * b - .02, 0, .16, -h + .02, h - .03, M['blau'] if i == 4 else M['weiss'], .02)
        teile = [blatt]
        for (a0, a1, c0, c1) in ((.22, .78, .14, .86),) if i != 4 else ((.2, .8, .56, .88), (.2, .8, .12, .46)):
            f = quader('f', 2 * b * a0, 2 * b * a1, -.02, .04, -h + 2 * h * c0, -h + 2 * h * c1, M['blau'] if i == 4 else M['weiss'], .02); teile.append(f)
        schild = quader('sch', 2 * b - .42, 2 * b - .20, -.06, 0, -.55, .35, M['nickel_glatt'], .02)
        griff = zyl('gr', .055, 2 * b - .86, 2 * b - .28, M['nickel_glatt'], 'X', 24, .01); griff.location = (0, -.20, .12)
        hals = zyl('ha', .05, -.20, 0, M['nickel_glatt'], 'Y', 24); hals.location = (2 * b - .31, 0, .12)
        zyl_ = zyl('zy', .09, -.10, 0, M['dunkel'], 'Y', 32); zyl_.location = (2 * b - .31, 0, -.28)
        g = gruppe(f'tuer{i}', *teile, schild, griff, hals, zyl_, ort=(x - b, .10, z))
        # Lichtraum dahinter
        lm = lichtwand(f'licht{i}')
        lf = quader('lf', x - b + .02, x + b - .02, 2.3, 2.35, z - h, z + h, lm)
        for x0, x1 in ((x - b - .06, x - b), (x + b, x + b + .06)): quader('sw', x0, x1, .5, 2.4, z - h, z + h, M['weiss'])
        quader('bo', x - b, x + b, .5, 2.4, z - h - .06, z - h, M['weiss']); quader('de', x - b, x + b, .5, 2.4, z + h, z + h + .06, M['weiss'])
        T.append((g, lm.node_tree.nodes['staerke'].inputs[1]))
    for z0 in (-2.55, 3.3): quader('gesims', -14, 14, -.34, .02, z0 - .10, z0 + .10, zarge, .03)
    quader('stufe', -2.3, 2.3, -1.5, 0, -8.55, -8.18, zarge, .04); quader('stufe2', -2.9, 2.9, -2.3, 0, -8.95, -8.55, zarge, .04)
    cam = kamera(36.5)
    def auf(i, t):
        w = 0
        for name, a, e, wer in PLAN:
            if i in wer:
                j = wer.index(i); w = max(w, feder_(anteil(t, a + j * .16, a + j * .16 + .8), .42, 1.1) * (1 - ein(anteil(t, e, e + .28), 2)))
        return w
    def pose(t):
        for i, (g, li) in enumerate(T):
            w = auf(i, t); g.rotation_euler.z = -math.radians(68) * w; li.default_value = 3.4 * klemm(w * 1.4)
        a = fahrt(t, (0, -.30), (8, .16), kurve=lambda q: q); r = fahrt(t, (0, 33), (1, 31), (8, 28.5))
        blick(cam, (r * math.sin(a), -r * math.cos(a), fahrt(t, (0, 3.6), (8, 2.9))), (0, 0, 2.75))
    def anker(t):
        return {f't{i}': (x, -.15, z + 2.25 * s + .16) for i, (n, x, z, s) in enumerate(TUEREN)} | {'auf': tuple(auf(i, t) for i in range(5))}
    return dict(dauer=8, pose=pose, anker=anker, keys=[cam, *[g for g, _ in T]], werte=[l for _, l in T])


# ------------------------------------------------ s11 Schluss (6 s, dunkel)
def s11(M):
    umgebung('nacht', math.radians(120), 1.3)
    z = zylinder('z', M, 3.1, 3.1); s = schluessel('key', M, mat='messing', marke='quer')
    d = gruppe('d'); s.parent = d; z['kA'].parent = d
    g = gruppe('alles', z['g'], d)
    cam = kamera(49, 5.6)
    def pose(t):
        x = fahrt(t, (0, -7.5), (.75, -3.3), (1.45, 0), kurve=einaus)
        s.location = (-4.35 + x, 0, 0); s.rotation_euler.x = fahrt(t, (0, -2.4), (.75, 0), kurve=lambda q: aus(q))
        w = math.tau * einaus(anteil(t, 2.0, 3.1), 2.2); d.rotation_euler.x = -w; z['bart'].rotation_euler.x = -w
        g.rotation_euler.z = fahrt(t, (0, .12), (6, -.04), kurve=lambda q: q); g.location.x = 1.6
        blick(cam, (-11.6, -26.0, 8.6), (0, 0, fahrt(t, (0, 1.3), (6, 1.5))), fahrt(t, (0, .19), (6, .09)), (-1.4, -.6, 0))
    return dict(dauer=6, pose=pose, keys=[s, d, z['bart'], g, cam])


ALLE = dict(s01=(s01, 0), s02=(s02, 4), s03=(s03, 6), s05=(s05, 14), s06=(s06, 18), s06b=(s06b, 22), s07=(s07, 24), s08=(s08, 32), s08b=(s08b, 35), s09=(s09, 42), s11=(s11, 54))
