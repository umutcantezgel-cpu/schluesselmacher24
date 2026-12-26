"""licht.py <szene> <zeit> <ziel> <drehung,staerke> … : Standbild mit verschiedenen Studiodrehungen"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bau, szenen
n, t, ziel = sys.argv[1], float(sys.argv[2]), sys.argv[3]
bau.leer(); M = bau.stoffe(); orig = bau.umgebung; mp = []
szenen.umgebung = lambda *a, **k: mp.append(orig(*a, **k))
sz = szenen.ALLE[n][0](M); s = bau.einrichten(360, 640, 10); s.render.threads_mode = 'FIXED'; s.render.threads = 2; s.render.use_motion_blur = False
sz['pose'](t)
if 'bild' in sz: sz['bild'](t)
for q in sys.argv[4:]:
    d, k = map(float, q.split(',')); mp[0].inputs['Rotation'].default_value = (0, 0, math.radians(d)); bpy.context.scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = k
    s.render.filepath = f'{ziel}/{n}_{t:.1f}_{d:+04.0f}_{k}.png'; bpy.ops.render.render(write_still=True)
