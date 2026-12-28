"""Eingang der Startseite (A-198): der Schlüsselschrank vor dem Schlüsselbrett.

Der Schlüssel fährt ein und dreht, der Kurvenring zieht acht Riegel aus den Schließstücken, beide Türen schwingen
nach vorn auf. Dahinter ist das Bild durchsichtig: Dort steht auf der Website die echte Seite. Maß: 1 Einheit = 10 mm.
Aufbau: Vorderseite der Türen in der XZ-Ebene, die Kamera steht bei -Y, Fuge und Schloss liegen auf der Mittelachse."""
import math
import bpy
import bau, foto
from bau import TAU, abzug, gruppe, quader, zyl, dreh, kamera, blick, misch, anteil, einaus, fahrt, weich
from foto import Bau, Point, Polygon, box, flach, rund, softbox, studio, unary_union

DAUER = 3.6                    # Sekunden
BILDER = 108                   # 30 Bilder je Sekunde
FUGE = .035                    # halbe Fuge zwischen den Türen
R_SCHLOSS, R_FELD = 6.5, 17.02  # Riegelwerk und glattes Mittelfeld: das 2,618-Fache (Goldener Schnitt)
RIEGEL = 8
HUB = 1.35                     # Weg der Riegel
SCHWENK = math.radians(50)     # Weg des Kurvenrings
SCHRAEG = 1.0                  # so weit weicht die Fugenkante hinten zurück
NAH = -.30                     # Vorderseite des Mittelfelds


# ---------------------------------------------------------------- Werkstoffe
def plandreh(name, farbe, rau, *, anis=.75, rille=.35, fein=34.0):
    """Auf der Drehbank plan gedreht: feine Rillen rund um die Achse Y, Glanzkeile wandern mit Licht und Drehung."""
    k = Bau(name); wo = k.ort(1.0)
    s = k.neu('SeparateXYZ'); k.l.new(wo, s.inputs[0]); r = k.rechne('SQRT', k.rechne('ADD', k.rechne('MULTIPLY', s.outputs['X'], s.outputs['X']), k.rechne('MULTIPLY', s.outputs['Z'], s.outputs['Z'])))
    v = k.neu('CombineXYZ'); k.l.new(k.rechne('MULTIPLY', r, fein), v.inputs[0]); z = k.rausch(v.outputs[0], 3, .65)
    t = k.neu('Tangent', direction_type='RADIAL', axis='Y'); k.l.new(t.outputs[0], k.b.inputs['Tangent'])
    ho = k.bild('Scratches003', 'Color', k.ort(.17, (.2, .5, .1)))
    ra = k.rechne('ADD', k.rechne('ADD', k.rechne('MULTIPLY', k.rechne('SUBTRACT', z, .5), .16), rau), k.rechne('MULTIPLY', ho, .10))
    nrm = k.relief(z, rille, .0012)
    k.setze(k.b, Metallic=1.0, Roughness=k.rechne('MAXIMUM', ra, .06), Anisotropic=anis, Normal=nrm); k.b.inputs['Base Color'].default_value = (*farbe, 1)
    return k.m


def schranklack(name, farbe, rau=.30):
    """Nachtblauer Feinstrukturlack mit Klarschicht."""
    k = Bau(name); nrm = k.relief(k.rausch(k.ort(2.2), 2, .4), .02, .05)
    r = k.rechne('ADD', k.rechne('MULTIPLY', k.bild('SurfaceImperfections001', 'Color', k.ort(.045)), .10), rau)
    k.setze(k.b, Roughness=r, Normal=nrm, Metallic=.35, Coat_Weight=.55, Coat_Roughness=.16); k.b.inputs['Base Color'].default_value = (*farbe, 1)
    return k.m


def glut(farbe):
    """Warmes Licht im Schrank: leuchtet durch die Fuge und löst sich auf, sobald die Seite dahinter zu sehen ist."""
    m = bpy.data.materials.new('glut'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*farbe, 1)
    d, x, o = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeMixShader'), n.new('ShaderNodeOutputMaterial')
    l.new(d.outputs[0], x.inputs[1]); l.new(e.outputs[0], x.inputs[2]); l.new(x.outputs[0], o.inputs[0]); return m, x.inputs[0], e.inputs[1]


# ---------------------------------------------------------------- Teile
def stab(name, p, hoehe, mat):
    """Umriss in der XY-Ebene, nach oben und unten gezogen."""
    import bmesh
    bm = bmesh.new(); u = [bm.verts.new((x, y, -hoehe)) for x, y in p]; o = [bm.verts.new((x, y, hoehe)) for x, y in p]; k = len(p)
    for i in range(k): bm.faces.new((u[i], u[(i + 1) % k], o[(i + 1) % k], o[i]))
    bm.faces.new(u); bm.faces.new(o)
    return bau.objekt(name, bm, mat, 32)


def kannelur(name, x0, x1, hoehe, mat, dicke=3.0, teilung=1.62, tiefe=.34, schraeg=(0, 0)):
    """Türblatt mit senkrechten Hohlkehlen; die Fugenkante ist hinten abgeschrägt, sonst klemmen die Türen beim Öffnen."""
    n = round((x1 - x0) / teilung); b = (x1 - x0) / n
    p = [(x0 + (i + j / 16) * b, tiefe * math.sin(math.pi * j / 16) ** .8) for i in range(n) for j in range(16)]
    return stab(name, p + [(x1, 0), (x1 - schraeg[1], dicke), (x0 + schraeg[0], dicke)], hoehe, mat)


def riegelwerk(M, W):
    """Runde Schlossplatte auf der rechten Tür: Grundplatte, Rand mit Teilstrichen, acht Riegel, Kurvenring, Zylinder."""
    ring = lambda a, b: Point(0, 0).buffer(b, quad_segs=96).difference(Point(0, 0).buffer(a, quad_segs=96))
    fest = [flach('grund', Point(0, 0).buffer(R_SCHLOSS - .05, quad_segs=96), -.40, 0, W['dunkelplan'], .02, 2)]
    rand = flach('rand', ring(5.42, R_SCHLOSS), -1.18, 0, W['plan'], .10, 4)
    winkel = [TAU * (i + .5) / RIEGEL for i in range(RIEGEL)]
    bohrer = []
    for w in winkel:
        b = zyl('b', .375, 4.8, 7.2, W['dunkel'], n=48); b.rotation_euler = (0, -w, 0); b.location = (0, -.74, 0); bohrer.append(b)
    striche = []
    for i in range(96):
        w = TAU * i / 96; lang = 6.10 if i % 12 else 5.86
        if min(abs((w - v + math.pi) % TAU - math.pi) for v in winkel) < .070 and i % 12: continue
        c, s = math.cos(w), math.sin(w); q = lambda r, d: (r * c - d * s, r * s + d * c); d = .018 if i % 12 else .034
        striche.append(Polygon([q(lang, -d), q(6.34, -d), q(6.34, d), q(lang, d)]))
    abzug(rand, *bohrer); fest.append(rand)
    fest += [flach('strich', s, -1.1825, -1.1, W['dunkel'], .001, 1) for s in striche]      # mit Farbe ausgelegte Skala
    # Riegel mit Mitnehmerstift aus Messing, jeder eine eigene Gruppe, die nach innen läuft
    laeufer = []
    for w in winkel:
        st = dreh('riegel', [(0, 0), (.33, 0), (.33, 4.42), (.25, 4.58), (0, 4.58)], W['stahl'], 'X', 64); st.location = (3.12, -.74, 0)
        kopf = dreh('stift', [(0, 0), (.225, 0), (.225, .62), (.17, .70), (0, .70)], M['messing_dreh'], 'Z', 48); kopf.rotation_euler = (math.pi / 2, 0, 0); kopf.location = (4.05, -.74, 0)
        g = gruppe('lauf', st, kopf); r = gruppe('arm', g); r.rotation_euler = (0, -w, 0); laeufer.append((g, r))
    # Kurvenring mit acht Spiralschlitzen
    schlitze = []
    for w in winkel:
        spur = []
        for j in range(25):
            t = j / 24; r = 4.05 - HUB * t; a = w + SCHWENK * t; spur.append(Point(r * math.cos(a), r * math.sin(a)).buffer(.262, quad_segs=20))
        schlitze.append(unary_union([unary_union([spur[j], spur[j + 1]]).convex_hull for j in range(24)]))
    form = ring(2.06, 4.62).difference(unary_union(schlitze))
    kurve = flach('kurve', form, -1.36, -1.12, W['hellplan'], .035, 3)
    marke = flach('marke', Polygon([(4.56, -.17), (4.56, .17), (4.18, 0)]), -1.375, -1.2, W['signal'], .008, 2); marke.rotation_euler = (0, -math.pi / 2, 0)
    kurvenring = gruppe('kurvenring', kurve, marke)
    # Rosette und Rundzylinder
    fest.append(dreh('rosette', [(1.30, .30), (1.30, 1.66), (1.38, 1.74), (1.50, 1.74), (1.98, 1.42), (2.02, 1.36), (2.02, .30)], W['chrom'], 'Z', 256, 25)); fest[-1].rotation_euler = (math.pi / 2, 0, 0)
    fest.append(flach('stirn', ring(bau.RK + .012, 1.29), -1.62, -.4, W['plan'], .03, 3))
    kern = zyl('kern', bau.RK, -1.66, 2, M['nickel_rein'], fase=.03, n=128); abzug(kern, bau.keilnut(M['schacht'], -9, 1.8)); s = foto.schluessel('key', M)
    dreher = gruppe('dreher', kern, s); achse = gruppe('achse', dreher); achse.rotation_euler = (0, 0, math.pi / 2)
    med = gruppe('med', *fest, *[r for _, r in laeufer], kurvenring, achse, ort=(0, NAH, 0))
    return med, [g for g, _ in laeufer], kurvenring, dreher, s, winkel


def schliessstueck(w, W):
    """Block aus Stahl, in dem die Riegelspitze steckt."""
    o = flach('block', rund(1.62, 1.30, .22, 7.66, 0, 16), -1.34, 0, W['block'], .10, 4); b = zyl('b', .40, 6, 7.98, W['schacht'], n=48); b.location = (0, -.74, 0); abzug(o, b)
    c = zyl('schr', .20, -.02, .3, W['stahl'], 'Y', 48, .015); sk = bau.prisma('sk', bau.kreis(.105, 6), -1, .16, W['schacht'], 'Y', glatt=20); abzug(c, sk); c.location = (7.98, -1.335, 0)
    g = gruppe('stueck', o, c); g.rotation_euler = (0, -w, 0); g.location = (0, NAH, 0); return g


def schrank(M, hoch):
    studio('studio_small_09', 0, .30)
    W = dict(lack=schranklack('schranklack', (.0095, .0170, .0480)), feld=schranklack('feldlack', (.0070, .0125, .0360), .22),
             plan=plandreh('plan', (.70, .69, .665), .19), hellplan=plandreh('hellplan', (.60, .605, .62), .24, fein=26), dunkelplan=plandreh('dunkelplan', (.050, .056, .075), .26, fein=30),
             stahl=foto.metall('riegelstahl', (.66, .665, .675), .13, finger=.12, kratzer=.25, kante=0), chrom=foto.metall('rosette', (.74, .735, .72), .085, finger=.08, kratzer=.15, wolke=.05, kante=0),
             dunkel=M['dunkel'], schacht=M['schacht'], schrift=bau.stoff('schrift', (.80, .80, .78), metall=0, rau=.30, lack=.6),
             block=foto.metall('block', (.70, .69, .67), .22, finger=.10, kratzer=.25, kante=0),
             signal=bau.stoff('signal', (.86, .20, .025), metall=0, rau=.30, lack=.6), blau=bau.stoff('blau', (.30, .52, .86), metall=0, rau=.28, lack=.6))
    med, riegel, kurvenring, dreher, key, winkel = riegelwerk(M, W)
    feld = Point(0, 0).buffer(R_FELD, quad_segs=128); zier = feld.buffer(.24, quad_segs=128).difference(feld)
    breite, hoehe = (17.6 if hoch else 26.0), 62.0; tueren = []
    # Wortmarke: links SCHLÜSSEL bis an die Fuge, rechts MACHER24 ab der Fuge
    gr = 2.0; zs = -10.55; halbe_marke = 7.75
    for s in (-1, 1):
        halb = box(*((-60, -80, -FUGE, 80) if s < 0 else (FUGE, -80, 60, 80)))
        x0, x1 = (-breite, -FUGE) if s < 0 else (FUGE, breite)
        blatt = kannelur('blatt', x0, x1, hoehe, W['lack'], schraeg=(0, SCHRAEG) if s < 0 else (SCHRAEG, 0)); blatt.location = (0, 0, 0)
        teile = [blatt, flach('feld', feld.intersection(halb), NAH, .5, W['feld'], .02, 2), flach('zier', zier.intersection(halb), NAH - .10, .5, W['plan'], .05, 3)]
        teile.append(stab('stulp', [(s * (FUGE + a), y) for a, y in ((.16, .5), (.4, .5), (SCHRAEG + .4, 3.01), (SCHRAEG - .02, 3.01))][::s], hoehe, W['stahl']))
        def wort(text, mat):
            o = bau.text('wort', text, gr, mat, .055, 'sans700.ttf'); c = o.data; c.align_x = 'LEFT'; c.align_y = 'BOTTOM_BASELINE'; c.bevel_depth = .022; c.bevel_resolution = 3; c.resolution_u = 24; c.offset = -.012
            return o
        # Beide Hälften gleich breit gesetzt, damit die Wortmarke genau auf der Mittelachse sitzt
        reihe = [wort('SCHLÜSSEL', W['schrift'])] if s < 0 else [wort('MACHER', W['schrift']), wort('24', W['blau'])]; bpy.context.view_layer.update()
        mass = [(min(v[0] for v in o.bound_box), max(v[0] for v in o.bound_box)) for o in reihe]; luft = .10; ganz = sum(b - a for a, b in mass) + luft * gr * (len(mass) - 1); f = halbe_marke / ganz; x = -FUGE - .07 - halbe_marke if s < 0 else FUGE + .07
        for o, (a, b) in zip(reihe, mass): o.scale = (f,) * 3; o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x - a * f, NAH - .06, zs); x += (b - a + luft * gr) * f; teile.append(o)
        for w in winkel:
            if math.cos(w) * s > 0: teile.append(schliessstueck(w, W))
        if s > 0: teile.append(med)
        innen = gruppe('innen', *teile); schar = gruppe('schar', innen); schar.location = (s * breite, 0, 0); innen.location = (-s * breite, 0, 0); tueren.append(schar)
    seiten = [kannelur('seite', *((-breite - 90, -breite - .1) if s < 0 else (breite + .1, breite + 90)), hoehe, W['lack'], teilung=1.62) for s in (-1, 1)]; seiten += [quader('rueck', -900, 900, 3.2, 3.4, -600, 600, W['feld']), quader('quer', 150, 152, -700, 4, -600, 600, W['feld'])]
    # Licht: großes Verlaufslicht oben links, schmale warme Kante rechts, wandernder Streifen, warmes Licht aus dem Schrank
    softbox((-46, -52, 40), (0, 0, 2), 15000, 46, 40, verlauf='schraeg'); softbox((40, -20, -8), (0, 0, 0), 2600, 5, 60, farbe=(1, .78, .54)); softbox((0, -34, 58), (0, 0, 6), 5200, 60, 12)
    softbox((-16, -84, 16), (0, 0, 0), 12500, 60, 46, verlauf='schraeg')          # Aufheller hinter der Kamera: gibt den planen Metallflächen Licht
    streif = softbox((0, -46, 6), (0, 0, 0), 8000, 3.2, 150, farbe=(1, .98, .95)); streif.rotation_mode = 'QUATERNION'
    keylicht = softbox((-13, -4.6, 2.5), (0, -5.2, 0), 1, 6, 10, farbe=(1, .96, .90))
    glutstoff, glutmass, glutkraft = glut((1, .36, .075)); quader('glut', -breite - 4, breite + 4, 3.6, 3.7, -hoehe, hoehe, glutstoff)
    warm = softbox((0, 17, 0), (0, 0, 0), 1, 46, 90 if hoch else 46, farbe=(1, .56, .24), verlauf=False)
    cam = kamera(43 if hoch else 50, 9); D = 47.5 if hoch else 34.7; MITTE = -1.25
    bewegt = [cam, streif, key, dreher, kurvenring, *riegel, *tueren]

    def stand(t):
        weg = fahrt(t, (.26, 19.0), (.76, 4.0), (1.04, 0), kurve=lambda v: v * (1.35 - .35 * v)); u = 1 - anteil(t, .26, .78); u = u * u * (3 - 2 * u)
        key.location = (-1.68 - weg, -13.5 * u, -5.0 * u); key.rotation_euler = (math.radians(24) * u, math.radians(9) * u, math.radians(16) * u)
        dreher.rotation_euler.x = -math.pi / 2 * einaus(anteil(t, 1.12, 1.68), 2.2)
        z = einaus(anteil(t, 1.30, 1.98), 2.0); kurvenring.rotation_euler.y = -SCHWENK * z
        for g in riegel: g.location.x = -HUB * z
        # Ruck beim Anschlag des Schlüssels und beim Lösen der Riegel
        ruck = sum(a * math.exp(-(t - t0) * 24) * math.sin((t - t0) * 95) for t0, a in ((1.02, .035), (1.96, .07)) if t >= t0)
        auf = anteil(t, 2.36, 3.62) ** 1.75        # schwere Türen: kommen langsam in Gang, bleiben lange im Bild
        for s, o in zip((-1, 1), tueren): o.rotation_euler.z = s * math.radians(67) * auf
        sx = misch(-58, 46, einaus(anteil(t, -.15, 1.35), 1.6)) if t < 1.6 else misch(46, -30, einaus(anteil(t, 1.7, 3.0), 2)); streif.location = (sx, -44, 0)
        from mathutils import Vector
        streif.rotation_quaternion = (Vector((0, 0, 0)) - streif.location).to_track_quat('-Z', 'Y')
        # Kamera: frontal, im Bogen an den Schlüssel heran, zurück auf die Mittelachse, am Ende durch die Tür
        n = einaus(anteil(t, .10, .92), 2.3) * (1 - einaus(anteil(t, 1.46, 2.34), 2.4))
        wk = math.radians(-50) * n; hk = math.radians(15) * n; ab = misch(D, 15.8 if hoch else 14.6, n) - misch(0, D * .07, einaus(anteil(t, 2.3, 3.6), 1.6))
        zx, zz = misch(0, .4 if hoch else 1.5, n), misch(MITTE, .1, n); zy = misch(NAH, -3.1, n)
        von = (zx + ab * math.sin(wk) * math.cos(hk), zy - ab * math.cos(wk) * math.cos(hk), zz + ab * math.sin(hk) + ruck)
        blick(cam, von, (zx, zy, zz + ruck), math.radians(-5) * n, (0, NAH - 1.6 - misch(0, 1.1, n), 0))
        cam.data.dof.aperture_fstop = misch(16, 3.6, n)
        return auf

    def pose(q):
        t = q * DAUER
        for o in [*bewegt, cam.data]:
            if o.animation_data: o.animation_data_clear()
        for f, d in ((9.5, -.5), (10, 0), (10.5, .5)):
            stand(t + d / 30)
            for o in bewegt:
                o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion' if o.rotation_mode == 'QUATERNION' else 'rotation_euler', frame=f)
            cam.data.dof.keyframe_insert('focus_distance', frame=f)
        auf = stand(t); warm.data.energy = 60 + 60000 * weich(anteil(t, 2.2, 2.7)) * (1 - .55 * auf); glutkraft.default_value = 4.2 * weich(anteil(t, 2.12, 2.42)); glutmass.default_value = 1 - weich(anteil(t, 2.72, 3.22)); keylicht.data.energy = .01 + 1100 * weich(anteil(t, .15, .5)) * (1 - weich(anteil(t, 1.65, 2.15))); bpy.context.scene.frame_set(10)
        for k in [key, *key.children]: k.hide_render = t < .26
        for k in seiten: k.hide_render = t > 2.2

    def anker(q):
        return dict(r1=(1, NAH, 0), oben=(0, NAH, 0))
    return dict(pose=pose, anker=anker, alpha=True, unschaerfe=True, belichtung=.3, wege=dict(adaptive_min_samples=6, max_bounces=4, glossy_bounces=4, diffuse_bounces=1, transmission_bounces=0, caustics_reflective=False, caustics_refractive=False, denoising_prefilter='FAST'), mass=dict(quer=(1520, 800), hoch=(720, 1560)))


EINGANG = dict(eingang=schrank)
