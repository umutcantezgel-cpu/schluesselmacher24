# Leistung mobil · messung

Stand 2026-12-13T05:23:37.292Z · Basis http://localhost:3000 · Lighthouse 12.6.1 · Chrome 158.0.0.0 · 3 Läufe je Ansicht, Median

Maßstab: Lighthouse-Standardprofil mobil (412 × 823, DPR 1.75, mobile), angewandte Drosselung (devtools): Latenz 562,5 ms je Anfrage, 1.474,6 kbit/s, CPU 4-fach. Zeiten und Gewichte gemessen.

## Übersicht (Median, Spanne)

| Ansicht | Läufe | Leistung | FCP | LCP | Speed Index | TBT | CLS | Gewicht | Dateien | JS | HTML |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Startseite (/) | 3/3 | 89 (85 bis 89) | 1.164 ms (1.137 bis 1.172) | 1.822 ms (1.806 bis 1.849) | 1.622 ms (1.593 bis 1.631) | 432 ms (420 bis 555) | 0,001 (0,001 bis 0,001) | 861 KB (861 bis 861) | 87 (87 bis 87) | 452 KB (452 bis 452) | 100 KB (100 bis 100) |

## Startseite · /

Medianlauf 3: Leistung 89, LCP 1.806 ms, TBT 432 ms.

- LCP-Element: section.flaeche-dunkel > div.absolute > picture > img.absolute · <img alt="Moderne nachtblaue Haustür mit senkrechter Edelstahl-Griffstange neben ein…" loading="eager" width="2560" height="960" decoding="async" style="color:t
- LCP-Phasen (gemessen): Serverantwort 574 ms, Ladeverzögerung 174 ms, Ladedauer 1.014 ms, Darstellungsverzögerung 43 ms
- Hauptthread 3.511 ms; Inline-Skripte im Dokument 41 ms
- Attrappen (G5) in 3 Läufen: fremd 0, upload 0, action-schreibend 0, action-unbekannt 0, post-sonstig 0
- Blockierend: nichts

| Skript | KB | Ausführung ms | ungenutzt KB | Priorität |
|---|---|---|---|---|
| /_next/static/chunks/42_o486q8n6kp.js | 73,0 | 589 | 25,3 | Low |
| /_next/static/chunks/2ftncwtppwkfx.js | 45,3 | 199 | n. g. | Low |
| /_next/static/chunks/3ae_w8u_1jxsl.js | 31,9 | n. g. | 30,8 | Low |
| /_next/static/chunks/39rlra93zwrvq.js | 28,7 | n. g. | 27,6 | Low |
| /_next/static/chunks/0psn01uuj_fcf.js | 23,1 | n. g. | n. g. | Low |
| /_next/static/chunks/2q8k9kzksfbji.js | 20,7 | n. g. | n. g. | Low |
| /_next/static/chunks/3gipku38kw201.js | 18,6 | n. g. | n. g. | Low |
| /_next/static/chunks/2r3h-91l7-hh9.js | 18,3 | 82 | n. g. | Low |
| /_next/static/chunks/1hmncdcpenz8y.js | 17,1 | n. g. | n. g. | Low |
| /_next/static/chunks/1qi3txv_4rx8h.js | 15,9 | n. g. | n. g. | Low |
| /_next/static/chunks/0m2p5_j8ode1v.js | 14,5 | n. g. | n. g. | Low |
| /_next/static/chunks/2jjmhaipm1d2b.js | 13,3 | n. g. | n. g. | Low |

| Lange Aufgabe | Start ms | Dauer ms |
|---|---|---|
| / | 821 | 323 |
| /_next/static/chunks/42_o486q8n6kp.js | 3835 | 208 |
| /_next/static/chunks/turbopack-27u243h3tbor7.js | 2360 | 187 |
| /_next/static/chunks/42_o486q8n6kp.js | 3449 | 137 |
| / | 1905 | 99 |

| Befund (Score unter 0,9) | Anzeige | Einsparung ms | Einsparung KB |
|---|---|---|---|
| total-blocking-time | 430 ms | n. g. | n. g. |
| dom-size-insight | n. g. | n. g. | n. g. |
| forced-reflow-insight | n. g. | n. g. | n. g. |
| legacy-javascript-insight | Est savings of 14 KiB | n. g. | n. g. |
| network-dependency-tree-insight | n. g. | n. g. | n. g. |
| interactive | 4.0 s | n. g. | n. g. |
| max-potential-fid | 320 ms | n. g. | n. g. |
| unused-css-rules | Est savings of 12 KiB | 0 | 12,4 |

