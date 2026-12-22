# Eigene 3D-Bilder (M-2112, E-19)

Szenen für die Bilder zu Code, Zylindern, Schließanlagen und Zubehör. Alles ist hier modelliert, nichts stammt von
Dritten: keine Texturen, keine Fremdmodelle, keine Marken, keine Schrift. Herkunft und Prüfsummen stehen in
`_werkstatt/ausbau/BILDRECHTE.md`.

- `schluessel/`: M05, M07, M08, M09, M10, Z03, Z04 (`bauteile.py` enthält Schlüssel, Holz, Papier, Licht).
- `schloss/`: M01 bis M04, M06, Z01, Z01-X, P01 bis P04 (`basis.py`, `teile.py`, `vorhang.py`, `studio.py`).

Umgebung: Python 3.13 mit `bpy` 5.3 und `numpy` in einer eigenen virtuellen Umgebung außerhalb des Repos. Die Skripte
legen `probe/` und `fertig/` neben den Szenenordner; deshalb vor dem Rechnen in einen Arbeitsordner kopieren
(`<arbeit>/schluessel/szenen/`). Aufruf und Stufen (`probe`, `detail`, `fertig`) stehen am Kopf jeder Datei. Ein
Endbild braucht auf vier Kernen 5 bis 30 Minuten.

Danach wie jedes andere Bild einlesen: `werkzeuge/bilder-einlesen.mjs`, siehe
`_werkstatt/meeting-2026-12-21/medien-paket/EINLESEN.md`.
