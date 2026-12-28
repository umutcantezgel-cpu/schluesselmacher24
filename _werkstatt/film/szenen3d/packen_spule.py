"""Verpackt die Filme an der Hand (A-200) für die Website: packen_spule.py <arbeitsordner> [--nur zylinder,auto] [--doppelt]

Erwartet <arbeitsordner>/<folge>-quer und -hoch mit den Bildern aus web.py. Je Folge, Format und Kodierung entsteht eine
Datei unter public/schau/spule-1/, gebaut wie der Eingangsfilm: 4 Byte Länge (little endian), Kopf als JSON, danach die
kodierten Bilder hintereinander. Alle GRUPPE Bilder steht ein Vollbild, damit der Spieler (`spule.js`) jede Stelle schnell
erreicht und auch rückwärts läuft. Freigestellte Folgen: oben die Farbe mit Deckung verrechnet, unten die Deckung in halber
Höhe. Die Maße der Dateien stehen danach in src/lib/schau/spulen.json.

--doppelt setzt zwischen je zwei gerechnete Bilder eines aus dem Bewegungsfluss (nur bei enger Bildfolge: Bei Wegen über
etwa 60 Bildpunkte von Bild zu Bild reißt der Fluss)."""
import glob, json, os, struct, sys, tempfile
import cv2
import numpy as np
from packen_eingang import WURZEL, kodiere

FASSUNG = 'spule-1'
ZIEL = os.path.join(WURZEL, 'public', 'schau', FASSUNG)
GRUPPE = 5
#       Folge: (Güte AV1, Güte H.264, freigestellt); kleiner ist feiner
FOLGEN = {'zylinder': (30, 21, False), 'auto': (30, 21, True), 'fraesen': (31, 22, False), **{f'tuer_{a}': (32, 23, False) for a in ('haustuer', 'buero', 'werkstatt', 'lager', 'keller')}}


def zwischen(a, b):
    """Bild in der Mitte zwischen a und b (0…255): beide folgen dem Bewegungsfluss halb aufeinander zu."""
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(0); dis.setUseSpatialPropagation(True)
    ga, gb = (((x.astype(np.float32).mean(2) / 255) ** .7 * 255).astype(np.uint8) for x in (a, b)); vor, rueck = dis.calc(ga, gb, None), dis.calc(gb, ga, None)
    X, Y = np.meshgrid(np.arange(a.shape[1], dtype=np.float32), np.arange(a.shape[0], dtype=np.float32)); weg = (vor - rueck) / 4
    x, y = (cv2.remap(p.astype(np.float32), X + v * weg[..., 0], Y + v * weg[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) for p, v in ((a, -1), (b, 1)))
    return np.clip((x + y) / 2 + .5, 0, 255).astype(np.uint8)


def bild(pfad, frei):
    p = cv2.imread(pfad, cv2.IMREAD_UNCHANGED); h, b = p.shape[0] // 2 * 2, p.shape[1] // 2 * 2; p = p[:h, :b]   # beide Kodierungen brauchen gerade Maße
    if not frei: return p[..., 2::-1], h
    p = p.astype(np.float32) / 255; a = p[..., 3:]; rgb = p[..., 2::-1] * a; a = np.where(a > .996, 1, np.where(a < .004, 0, a)); m = h // 4 * 2
    maske = cv2.resize(a[..., 0], (b, m), interpolation=cv2.INTER_AREA)
    return (np.clip(np.concatenate([rgb, np.repeat(maske[..., None], 3, 2)]), 0, 1) * 255 + .5).astype(np.uint8), h


if __name__ == '__main__':
    arbeit = sys.argv[1]; nur = sys.argv[sys.argv.index('--nur') + 1].split(',') if '--nur' in sys.argv else FOLGEN; doppelt = '--doppelt' in sys.argv; os.makedirs(ZIEL, exist_ok=True)
    register = os.path.join(WURZEL, 'src', 'lib', 'schau', 'spulen.json'); masse = json.load(open(register)) if os.path.exists(register) else {}
    for n in nur:
        av1, h264, frei = FOLGEN[n]
        for f in ('quer', 'hoch'):
            pfade = sorted(glob.glob(f'{arbeit}/{n}-{f}/[0-9][0-9][0-9].png'))
            if not pfade: continue
            name = f"{n.replace('_', '-')}-{f}"
            with tempfile.TemporaryDirectory(dir=arbeit) as ordner:
                roh = os.path.join(ordner, 'x.rgb')
                with open(roh, 'wb') as aus:
                    vorher = None
                    for p in pfade:
                        x, hoehe = bild(p, frei)
                        if doppelt and vorher is not None: aus.write(zwischen(vorher, x).tobytes())
                        aus.write(x.tobytes()); vorher = x
                anzahl = len(pfade) * 2 - 1 if doppelt else len(pfade); h, b = x.shape[:2]; masse[name] = [b, h]
                for art, guete in (('av1', av1), ('h264', h264)):
                    t, _ = kodiere(roh, b, h, art, guete, ordner, GRUPPE); assert len(t) == anzahl, (name, art, len(t), anzahl)
                    kopf = json.dumps(dict(breite=b, hoehe=h, bild=hoehe, gruppe=GRUPPE, stuecke=[len(x) for x in t]), separators=(',', ':')).encode()
                    with open(os.path.join(ZIEL, f'{name}-{art}.bin'), 'wb') as aus: aus.write(struct.pack('<I', len(kopf)) + kopf + b''.join(t))
                    print(f'{name}-{art}: {len(t)} Bilder, {b}×{h}, {sum(map(len, t)) / 1024:.0f} KB', flush=True)
    json.dump(masse, open(register, 'w'), indent=1); open(register, 'a').write('\n')
