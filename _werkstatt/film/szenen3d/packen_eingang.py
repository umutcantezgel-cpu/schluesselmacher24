"""Verpackt den Eingangsfilm (A-198) für die Website: packen_eingang.py <arbeitsordner> [--guete av1,h264]

Erwartet <arbeitsordner>/voll-quer und voll-hoch mit den Bildern aus `web.py eingang`. Je Format und Kodierung entsteht
eine Datei unter public/schau/eingang-1/: oben das Bild (Farbe mit Deckung verrechnet, Lichtschein schon darin), unten
die Deckung in halber Höhe. Aufbau der Datei: 4 Byte Länge (little endian), Kopf als JSON, danach die kodierten Bilder
hintereinander. So lädt der Spieler (`film.js`) sie im Strom und braucht kein Videoelement."""
import glob, json, os, re, struct, subprocess, sys, tempfile
import cv2
import numpy as np

WURZEL = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
ZIEL = os.path.join(WURZEL, 'public', 'schau', 'eingang-1')
TAKT = 30
FARBRAUM = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-color_range', 'tv']


def schein(rgb):
    """Lichtschein um alles, was überstrahlt: eng und weit gestreut, warmes Licht streut wärmer."""
    h, b = rgb.shape[:2]; k = cv2.resize(rgb, (b // 4, h // 4), interpolation=cv2.INTER_AREA); hell = k.max(2, keepdims=True); q = k * np.clip((hell - .74) / .26, 0, 1) ** 2
    warm = np.clip((q[..., :1] - q[..., 2:3]) * 5, 0, 1); q = q * (1 - warm + warm * np.array([1.0, .60, .26], np.float32)); s = 0
    for weite, kraft in ((2.5, .10), (9, .16), (34, .26)): s = s + kraft * cv2.GaussianBlur(q, (0, 0), weite * h / 800, borderType=cv2.BORDER_REPLICATE)
    return cv2.resize(s.astype(np.float32), (b, h), interpolation=cv2.INTER_CUBIC)


def bild(pfad):
    p = cv2.imread(pfad, cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; a = p[..., 3:]; rgb = p[..., 2::-1] * a; s = np.clip(schein(rgb), 0, 1)
    rgb = 1 - (1 - rgb) * (1 - s); a = np.where(a > .996, 1, np.where(a < .004, 0, a)); h, b = a.shape[:2]
    maske = cv2.resize(a[..., 0], (b, h // 2), interpolation=cv2.INTER_AREA)
    return (np.clip(np.concatenate([rgb, np.repeat(maske[..., None], 3, 2)]), 0, 1) * 255 + .5).astype(np.uint8)


def kodiere(roh, b, h, art, guete, ordner, gruppe=999):
    """Kodiert die Rohbilder; alle `gruppe` Bilder steht ein Vollbild, mit dem ein Spieler neu beginnen kann."""
    ein = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{b}x{h}', '-r', str(TAKT), '-i', roh, '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', *FARBRAUM]
    if art == 'av1':
        aus = os.path.join(ordner, 'x.ivf'); subprocess.run([*ein, '-c:v', 'libsvtav1', '-preset', os.environ.get('SVT', '3'), '-crf', str(guete), '-g', str(gruppe), '-svtav1-params', 'tune=0:film-grain=0:enable-qm=1:qm-min=0:scd=0' + (':irefresh-type=2' if gruppe < 999 else ''), aus], check=True, stderr=subprocess.DEVNULL)
        d = open(aus, 'rb').read(); i, t = struct.unpack('<H', d[6:8])[0], []
        while i < len(d): n = struct.unpack('<I', d[i:i + 4])[0]; t.append(d[i + 12:i + 12 + n]); i += 12 + n
        return t, 'av01.0.12M.08'
    aus = os.path.join(ordner, 'x.264'); subprocess.run([*ein, '-c:v', 'libx264', '-preset', 'veryslow', '-crf', str(guete), '-profile:v', 'high', '-level', '4.2', '-bf', '0', '-refs', '4', '-g', str(gruppe), '-sc_threshold', '0', '-x264-params', 'aud=1:aq-mode=3', aus], check=True)
    d = open(aus, 'rb').read(); s = [m.start() for m in re.finditer(b'\x00\x00\x00\x01\x09', d)]
    return [d[x:y] for x, y in zip(s, s[1:] + [len(d)])], 'avc1.64002A'


if __name__ == '__main__':
    arbeit = sys.argv[1]; guete = dict(zip(('av1', 'h264'), (sys.argv[3] if '--guete' in sys.argv else '34,24').split(','))); os.makedirs(ZIEL, exist_ok=True)
    for f in ('quer', 'hoch'):
        pfade = sorted(glob.glob(f'{arbeit}/voll-{f}/[0-9][0-9][0-9].png'))
        if not pfade: continue
        with tempfile.TemporaryDirectory(dir=arbeit) as ordner:
            roh = os.path.join(ordner, 'x.rgb')
            with open(roh, 'wb') as aus:
                for p in pfade: x = bild(p); aus.write(x.tobytes())
            h, b = x.shape[:2]
            for art in ('av1', 'h264'):
                t, codec = kodiere(roh, b, h, art, guete[art], ordner); assert len(t) == len(pfade), (art, len(t), len(pfade))
                kopf = json.dumps(dict(codec=codec, breite=b, hoehe=h, bild=h * 2 // 3, takt=TAKT, stuecke=[len(x) for x in t]), separators=(',', ':')).encode()
                with open(os.path.join(ZIEL, f'{f}-{art}.bin'), 'wb') as aus: aus.write(struct.pack('<I', len(kopf)) + kopf + b''.join(t))
                print(f'{f}-{art}: {len(t)} Bilder, {sum(map(len, t)) / 1024:.0f} KB', flush=True)
