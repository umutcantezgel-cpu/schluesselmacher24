"""Gemeinsames Studio für Produkte auf weißem Grund."""
from teile import *


def studio_weiss(m=(0, 0, 0), k=1.0, seite=-1, oben=3.4, vorn=.9, links=3.0, rechts=.7, hinten=1.5, wm=.30, wo=.55, wu=.8):
    """k = Größe der Szene (1 = etwa 100 mm), seite = von wo das Hauptlicht kommt."""
    boden(0)
    M = Vector(m); P = lambda x, y, z: tuple(M+Vector((x, y, z))*k)
    welt(wo, wm, wu, .75)
    softbox('oben', P(60*seite, 60, 300), m, 320*k, 240*k, oben, rand=.9)
    softbox('haupt', P(290*seite, -190, 170), m, 220*k, 260*k, links, rand=.8)
    softbox('fuell', P(-300*seite, -120, 120), m, 160*k, 240*k, rechts, rand=.8)
    softbox('hinten', P(120*seite, 420, 190), m, 420*k, 220*k, hinten, rand=1.0)
    softbox('vorn', P(0, -420, 200), m, 300*k, 160*k, vorn, rand=.8)


def einpassen(seiten=4/3, rand=.095):
    """Motiv mittig setzen und auf den Weißraum skalieren: nur Brennweite und Objektivverschiebung, der Blickwinkel bleibt."""
    bpy.context.view_layer.update()
    k = bpy.context.scene.camera; inv = np.array(k.matrix_world.inverted()); u, v = [], []
    for o in bpy.data.objects:
        if o.type != 'MESH' or o.is_shadow_catcher or not o.visible_camera: continue
        n = len(o.data.vertices); a = np.empty(n*3, dtype=np.float32); o.data.vertices.foreach_get('co', a)
        a = np.c_[a.reshape(-1, 3), np.ones(n)]@np.array(o.matrix_world).T@inv.T
        u.append(a[:, 0]/-a[:, 2]); v.append(a[:, 1]/-a[:, 2])
    u, v = np.concatenate(u), np.concatenate(v); b, h = np.ptp(u), np.ptp(v)
    f = min((1-2*rand)/b, (1/seiten)*(1-2*rand)/h)     # Bildbreite = 1
    k.data.lens = f*k.data.sensor_width
    # Verschiebung in Einheiten der größeren Bildseite; unten etwas Platz für den Schatten
    k.data.shift_x = f*(u.max()+u.min())/2; k.data.shift_y = f*(v.max()+v.min())/2-.006
    print('Brennweite %.0f, Motiv %.0f %% breit, %.0f %% hoch' % (k.data.lens, f*b*100, f*h*seiten*100))


def m_schluessel(): return metall('schluessel', (.74, .69, .62), .23, .10, 'x', .006, .2, .9, .16, farbstreu=.08, laenge=.04)


LOOK = 'AgX - High Contrast'
