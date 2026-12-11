# Prüft alle Prompt-Adressen aus reihe.json gegen die lokalen Dateien (höchstens ein Abruf je Sekunde). Aufruf: python3 runde4_rohadressen.py <paketordner runde4>
import json, hashlib, subprocess, sys, time
paket = sys.argv[1]
rows = json.load(open(paket + '/reihe.json'))['auftraege']
ok = 0; fehler = []
for x in rows:
    lokal = open(paket + '/' + x['prompt_datei'], 'rb').read()
    r = subprocess.run(['curl', '-sS', '-A', 'sm24-pruefung', '-w', '\n%{http_code}', x['prompt_url']], capture_output=True)
    body, _, code = r.stdout.rpartition(b'\n')
    code = code.decode().strip()
    gleich = hashlib.sha256(body).hexdigest() == hashlib.sha256(lokal).hexdigest()
    if code == '200' and gleich: ok += 1
    else: fehler.append((x['auftrag_id'], code, gleich, len(body), len(lokal)))
    time.sleep(1.1)
print(f'{time.strftime("%H:%M:%S")} Rohadressen: {ok} von {len(rows)} mit 200 und inhaltsgleich')
for f in fehler: print('  abweichend:', f)
