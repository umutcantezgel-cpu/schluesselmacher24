# Leistung mobil · h5-devtools

Stand 2026-12-13T16:52:01.567Z · Basis http://localhost:3000 · Lighthouse 12.6.1 · Chrome 158.0.0.0 · 3 Läufe je Ansicht, Median

Maßstab: Lighthouse-Standardprofil mobil (412 × 823, DPR 1.75, mobile), angewandte Drosselung (devtools): Latenz 562,5 ms je Anfrage, 1.474,6 kbit/s, CPU 4-fach. Zeiten und Gewichte gemessen.

## Übersicht (Median, Spanne)

| Ansicht | Läufe | Leistung | FCP | LCP | Speed Index | TBT | CLS | Gewicht | Dateien | JS | HTML |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Startseite (/) | 3/3 | 90 (89 bis 93) | 1.141 ms (1.092 bis 1.148) | 1.828 ms (1.825 bis 1.834) | 1.605 ms (1.567 bis 1.608) | 410 ms (312 bis 424) | 0,001 (0,001 bis 0,001) | 870 KB (870 bis 870) | 93 (93 bis 93) | 454 KB (454 bis 454) | 100 KB (100 bis 100) |

## Startseite · /

Medianlauf 1: Leistung 90, LCP 1.834 ms, TBT 410 ms.

- LCP-Element: section.flaeche-dunkel > div.absolute > picture > img.absolute · <img alt="Moderne nachtblaue Haustür mit senkrechter Edelstahl-Griffstange neben ein…" loading="eager" width="2560" height="960" decoding="async" style="color:t
- LCP-Phasen (gemessen): Serverantwort 575 ms, Ladeverzögerung 178 ms, Ladedauer 1.028 ms, Darstellungsverzögerung 53 ms
- Hauptthread 3.985 ms; Inline-Skripte im Dokument 47 ms
- Attrappen (G5) in 3 Läufen: fremd 0, upload 0, action-schreibend 0, action-unbekannt 0, post-sonstig 0
- Blockierend: nichts

| Skript | KB | Ausführung ms | ungenutzt KB | Priorität |
|---|---|---|---|---|
| /_next/static/chunks/42_o486q8n6kp.js | 73,0 | 681 | 22,9 | Low |
| /_next/static/chunks/2ftncwtppwkfx.js | 45,3 | 248 | n. g. | Low |
| /_next/static/chunks/2-jpb_s57oy15.js | 34,0 | n. g. | 32,8 | Low |
| /_next/static/chunks/3ae_w8u_1jxsl.js | 31,9 | n. g. | 30,8 | Low |
| /_next/static/chunks/0psn01uuj_fcf.js | 23,1 | n. g. | n. g. | Low |
| /_next/static/chunks/0t7awrzcmvbo7.js | 19,3 | n. g. | n. g. | Low |
| /_next/static/chunks/2dt82pf3tl75h.js | 17,2 | n. g. | n. g. | Low |
| /_next/static/chunks/2mxs8n4dc_v-a.js | 15,3 | n. g. | n. g. | Low |
| /_next/static/chunks/1oo5wij3vluak.js | 13,2 | n. g. | n. g. | Low |
| /_next/static/chunks/04j1g0h6outw2.js | 12,0 | n. g. | n. g. | Low |
| /_next/static/chunks/1_hdejan-6j_h.js | 11,4 | 34 | n. g. | Low |
| /_next/static/chunks/1ywylwvgc34yb.js | 10,6 | n. g. | n. g. | Low |

| Lange Aufgabe | Start ms | Dauer ms |
|---|---|---|
| / | 833 | 316 |
| /_next/static/chunks/turbopack-27u243h3tbor7.js | 2385 | 198 |
| /_next/static/chunks/42_o486q8n6kp.js | 3976 | 191 |
| /_next/static/chunks/42_o486q8n6kp.js | 3423 | 150 |
| / | 1928 | 66 |
| /_next/static/chunks/42_o486q8n6kp.js | 4170 | 54 |
| / | 599 | 53 |
| /_next/static/chunks/2r1cvciu99z92.js | 2669 | 50 |

| Befund (Score unter 0,9) | Anzeige | Einsparung ms | Einsparung KB |
|---|---|---|---|
| total-blocking-time | 410 ms | n. g. | n. g. |
| dom-size-insight | n. g. | n. g. | n. g. |
| forced-reflow-insight | n. g. | n. g. | n. g. |
| legacy-javascript-insight | Est savings of 14 KiB | n. g. | n. g. |
| network-dependency-tree-insight | n. g. | n. g. | n. g. |
| interactive | 4.2 s | n. g. | n. g. |
| max-potential-fid | 320 ms | n. g. | n. g. |
| unused-css-rules | Est savings of 12 KiB | 0 | 12,4 |

