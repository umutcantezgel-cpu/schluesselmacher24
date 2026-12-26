"""Aufruf: render.py <szene> [--probe t,t,t] [--von f --bis f --schritt n --rest r] [--breite 1080] [--proben 12]"""
import sys, os, json, time, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
import bau, szenen

p = argparse.ArgumentParser()
p.add_argument('szene'); p.add_argument('--probe'); p.add_argument('--von', type=int, default=0); p.add_argument('--bis', type=int)
p.add_argument('--schritt', type=int, default=1); p.add_argument('--rest', type=int, default=0)
p.add_argument('--breite', type=int, default=1080); p.add_argument('--proben', type=int, default=12); p.add_argument('--faeden', type=int, default=0)
p.add_argument('--ziel'); p.add_argument('--nur-anker', action='store_true')
a = p.parse_args()
FPS = 30
bau.leer(); M = bau.stoffe()
sz = szenen.ALLE[a.szene][0](M)
s = bau.einrichten(a.breite, a.breite * 16 // 9, a.proben)
if a.faeden: s.render.threads_mode = 'FIXED'; s.render.threads = a.faeden
ziel = a.ziel or os.path.join(bau.HIER, '..', 'bilder', a.szene); os.makedirs(ziel, exist_ok=True)
N = int(round(sz['dauer'] * FPS))
cam = s.camera

def punkte(t):
    if 'anker' not in sz: return {}
    out = {}
    bpy.context.view_layer.update()
    for k, v in sz['anker'](t).items():
        if len(v) == 3 and k not in ('werte', 'auf'):
            q = world_to_camera_view(s, cam, Vector(v)); out[k] = [round(q.x, 5), round(1 - q.y, 5), round(q.z, 3)]
        else: out[k] = [round(x, 4) for x in v]
    return out

if a.nur_anker:
    r = []
    for f in range(N): sz['pose'](f / FPS); r.append(punkte(f / FPS))
    json.dump(r, open(os.path.join(ziel, '..', a.szene + '.json'), 'w')); print('ANKER', a.szene, len(r)); sys.exit()

def einfrieren(f, t):
    """Pose an dieser (Teil-)Bildstelle als lineare Schlüsselbilder ablegen, damit die Bewegungsunschärfe echt ist."""
    sz['pose'](t)
    for o in sz['keys']:
        o.keyframe_insert('location', frame=f)
        o.keyframe_insert('rotation_quaternion' if o.rotation_mode == 'QUATERNION' else 'rotation_euler', frame=f)
        o.keyframe_insert('scale', frame=f)
    if cam.data.dof.use_dof: cam.data.dof.keyframe_insert('focus_distance', frame=f)

def szenenbild(f, name, versatz=1000):
    t = f / FPS
    # eigene Zeitstelle je Bild; nur drei Stützen, damit nichts anwächst
    for o in [*sz['keys'], cam.data]:
        if o.animation_data: o.animation_data_clear()
    for d in (-1, 0, 1): einfrieren(10 + d * .5, t + d * .5 / FPS)
    if 'bild' in sz: sz['bild'](t)
    s.frame_set(10)
    sz['pose'](t) if False else None
    # nicht animierte Werte (Leuchtstärke, Sichtbarkeit, Formschlüssel) für die Bildmitte setzen
    werte(t)
    s.render.filepath = os.path.join(ziel, name); s.cycles.seed = f
    bpy.ops.render.render(write_still=True)

def werte(t):
    lage = [(o, o.location.copy(), o.scale.copy()) for o in ()]
    if sz.get('werte') or sz.get('sicht'): sz['pose'](t)

if a.probe:
    bilder = [(int(round(float(x) * FPS)), f'p_{float(x):05.2f}.png') for x in a.probe.split(',')]
else:
    bilder = [(f, f'{f:04d}.png') for f in range(a.von, min(N, a.bis if a.bis is not None else N)) if f % a.schritt == a.rest]
for f, name in bilder:
    if not a.probe and (os.path.exists(os.path.join(ziel, name)) or os.path.exists(os.path.join(bau.HIER, '..', 'gross', a.szene, name[:-3] + 'jpg'))): continue
    t0 = time.time(); szenenbild(f, name); print('BILD', a.szene, f, round(time.time() - t0, 1), flush=True)
print('FERTIG', a.szene, flush=True)
