# FA-QA-01-UPLOAD · Gescheiterter Upload zählt nicht als Datei

Stand 29.11.2026 03:06, Worktree `/home/user/sm24-magtec`, Branch `fa-upload-weiter` auf 59de757. Befund aus den Pflichttests (FA-QA-01): Eine Datei mit `status: 'fehler'` zählte in den Schrittprüfungen als vorhanden. „Weiter“ blieb bedienbar, erst das Absenden meldete, was fehlt.

Nachtrag nach den Entscheidungen des Orchestrators (Ausnahme bei 503 und Wortlaut bestätigt; Zusammenfassungen und die doppelte Meldung am Bestellformular bleiben): Nach dem Warten auf die Uploads prüfen jetzt das Bestellformular „Schlüssel nach Code“ und die fünf weiteren Formulare mit Pflichtfoto den aktuellen Stand, bevor etwas in den Warenkorb oder an den Server geht (Abschnitt 4).

## GEÄNDERTE DATEIEN

Neu:
- `src/components/forms/upload-stand.ts`: die Regel und das Lesen des Stands nach dem Warten, ohne „use client“ und ohne Importe (A-071)
- `src/components/forms/upload-stand.test.ts`: Regel, Hinweis, Stand nach dem Warten, Dateigrenze, Stand im Upload-Feld
- `src/components/forms/upload-stand-formulare.test.ts`: Schlüsselfotos (Gehäuse) über die reine Funktion, die übrigen Formulare an ihrer Quelle, Reihenfolge Warten → Prüfen → Absenden
- `_werkstatt/ausbau/protokolle/FA-QA-01-UPLOAD/`: `gewicht-build.mjs`, `gewicht-vorher.json`, `gewicht-nachher.json`

Geändert:
- `src/components/forms/photo-upload.tsx`:
  - Feld `ohneAblage` an `PickedFile` und `uploadOhneAblage(status)`
  - Fehlschläge werden wie Erfolge festgehalten (`fehlschlaege`, `uploadErgebnisMerken`), beim Entfernen und beim erneuten Versuch vergessen
  - `uploadErgebnisVon(id)` liefert das festgehaltene Ergebnis
- `src/app/(site)/autoschluessel/anfrage/unterlagen-pruefung.ts` (+ Test), `assistent.tsx`
- `src/components/autoschluessel/schluessel-fotos.tsx`, `src/app/(site)/autoschluessel/gehaeuse/anfrage/anfrage-formular.tsx`
- `src/components/fahrzeug-anfrage/kern.ts` (+ Test), `zustand.ts`, `formular.tsx`
- `src/app/(site)/schluessel-einschicken/anmelden/einsende-formular.tsx`
- `src/app/(site)/schluessel-nach-vorlage/anfrage/anfrage-formular.tsx`
- `src/app/(site)/schluessel-nach-code/[slug]/bestell-formular.tsx`
- `src/components/forms/photo-upload.test.tsx`: Datei-Zeile bei Fehler, festgehaltene Ergebnisse

Nicht berührt: Server-Aktionen, `api/kunden-upload`, Dateiprüfung, Preise, Rechtstexte. Außer dem neuen Hinweissatz sind alle Wortlaute unverändert.

## WAS UND WARUM

### 1. Erhebung: wo die Zahl der Dateien eine Pflicht prüft

| Datei | Pflicht über Dateizahl | Stelle | Ergebnis |
|---|---|---|---|
| autoschluessel/anfrage/assistent.tsx + unterlagen-pruefung.ts | ja | `isStepComplete` → `unterlagenSchrittErfuellt` (Schlüsselfotos, Fahrzeugschein), `firstIncompleteStep` beim Absenden, `blockedHint` | umgestellt |
| autoschluessel/gehaeuse/anfrage/anfrage-formular.tsx | ja | `unterlagenFehlen` sperrt „Weiter“ (Unterlagen) und Absenden; `OffenerSchritt` | umgestellt |
| components/autoschluessel/schluessel-fotos.tsx | ja | `schluesselfotosVollstaendig` | umgestellt |
| components/fahrzeug-anfrage/kern.ts, zustand.ts, formular.tsx | ja | `eintragErfuellt` → `fehltImUnterlagenschritt`, `ersterOffenerSchritt` → Sperre in `zustand.ts` | umgestellt |
| schluessel-einschicken/anmelden/einsende-formular.tsx | ja | `karteFehlt`, `scheinFehlt` sperren „Weiter“ (Nachweis) und Absenden | umgestellt |
| schluessel-nach-vorlage/anfrage/anfrage-formular.tsx | ja | Fotoschritte (`fotoStatus`), `karteFehlt`, `dreiFotos`, Hinweis „Fotos fehlen“ | umgestellt |
| schluessel-nach-code/[slug]/bestell-formular.tsx | ja | `photoMissing` sperrt „In den Warenkorb“ | umgestellt |
| beratung, kontakt, vor-ort, partner-werden, sicherheitscheck, schliessanlagen/konfigurator, zutritt-konfigurator, service-und-termin/anfrage | nein | Dateien freiwillig; Zahl nur in Zusammenfassung, Payload-Zähler und Warnung vor dem Verlassen | unverändert |
| zutritt …/unterlagen.test.ts | Test | – | unverändert |
| forms/photo-upload.tsx | Typ und Upload-Feld | Stand der Datei | ergänzt |

### 2. Eine Regel an einer Stelle (`upload-stand.ts`)
- `dateiZaehlt`, `nutzbareDateien`, `hatNutzbareDatei`: Eine Datei mit `status: 'fehler'` zählt nicht. Dateien mit `'laedt'` und ohne Stand (Felder ohne Upload) zählen wie bisher.
- `uploadGescheitert(...felder)`: Ein Feld hat Dateien, aber keine davon zählt. Daran hängt der Hinweis.
- `mitUploadHinweis(hinweis, gescheitert)` und `HINWEIS_UPLOAD_GESCHEITERT`.
- `aktuellerStand(liste, uploadErgebnisVon)` und `aktuelleFelder(felder, uploadErgebnisVon)`: der Stand nach dem Warten (Abschnitt 4).
- **Ausnahme `ohneAblage` (bestätigt):** Antwortet der Upload-Server mit 503, nimmt er gerade gar keine Dateien an. Das ist der Fall ohne eingerichtete Dateiablage: JSON-Modus der Entwicklung, Notbetrieb mit Datenbank ohne Bucket oder eine Umgebung ohne Speicher. Die Datei-Zeile sagt dann „Sie können das Formular trotzdem absenden“, und der Server lässt dort die Auswahl genügen (`unterlagen-pflicht.ts`). Solche Dateien zählen deshalb weiter. Ratenbegrenzung (429), Netzfehler, zu große oder abgelehnte Dateien (400/413/415/422) und Serverfehler (500) zählen nicht.

### 3. Angewandt, Hinweise am gesperrten Schritt
Jede Pflichtprüfung oben nutzt `hatNutzbareDatei`. Ist ein Schritt wegen eines gescheiterten Uploads gesperrt, folgt dem bisherigen Hinweis der Satz (Wortlaut bestätigt):
> Eine Datei konnte nicht hochgeladen werden. Bitte versuchen Sie es erneut oder entfernen Sie die Datei und laden Sie sie noch einmal hoch.

Bei den Hinweisen im Schritt Absenden (Gehäuse, Einsendung, Vorlage, Fahrzeug-Anfrage) ersetzt der Satz die Erklärung „Das passiert, wenn die Seite neu geladen wurde.“ bzw. „Nach einem Neuladen …“, solange ein gescheiterter Upload der Grund ist. Sonst bleibt der Wortlaut gleich.

### 4. Absenden nach dem Warten: aktueller Stand statt Stand aus dem Klick (Nachtrag)
Alle Formulare warten vor dem Absenden mit `await uploadsAbwarten()`. Ihr React-Zustand stammt aber aus dem Klick und kennt einen Upload nicht, der während des Wartens scheiterte. Das Upload-Feld hält deshalb neben den Erfolgen (`ergebnisse`, schon bisher für `alsUpload`) jetzt auch die Fehlschläge außerhalb der Komponente fest. Die Formulare lesen sie nach dem Warten mit `aktuellerStand(…, uploadErgebnisVon)` und prüfen nach der einen Regel:

| Formular | Nach dem Warten | Ist ein Pflicht-Upload gescheitert |
|---|---|---|
| Schlüssel nach Code (Warenkorb) | `aktuellerStand(photos)`, bei Pflichtfoto `hatNutzbareDatei` | kein Artikel in den Warenkorb; der Knopf ist gesperrt, darüber steht der Hinweis mit dem neuen Satz, das Feld zeigt den Fehler |
| Gehäuse | Fahrzeugschein und drei Schlüsselfotos | nicht absenden; der Schritt Absenden zeigt „Es fehlen Fotos oder der Fahrzeugschein. Eine Datei konnte nicht …“ mit dem Weg zurück |
| Einsendung | Fahrzeugschein bzw. Karte (bei „ja“) | nicht absenden; Hinweis im Schritt Absenden |
| Schlüssel nach Vorlage | drei Pflichtfotos, Karte bei „ja“ | nicht absenden; Hinweis im Schritt Absenden |
| Fahrzeug-Anfrage | `fehltImUnterlagenschritt` mit dem aktuellen Stand | nicht absenden; „Im Schritt „Unterlagen“ fehlt noch etwas. Eine Datei konnte nicht …“ |
| Autoschlüssel-Assistent | `firstIncompleteStep` und `blockedHint` mit dem aktuellen Stand (bisher mit dem Stand aus dem Klick) | Meldung „Bitte ergänzen Sie zuerst den Schritt …“ mit dem neuen Satz, Sprung zum Schritt |

Die Hinweise erscheinen, weil das Upload-Feld den Fehler auch selbst an das Formular meldet: Dessen Zustand ist nach dem Warten neu gerendert, die bisherigen Sperren greifen. Dateien, die währenddessen fertig wurden, tragen Kennung und Schlüssel. `alsUpload` las sie schon bisher aus derselben Ablage.

Dasselbe Muster haben auch die acht Formulare mit freiwilligem Upload. Dort entscheidet keine Pflicht, und eine gescheiterte Datei geht ohne Kennung mit. Der Server übernimmt sie nicht und vermerkt „Einige Ihrer Dateien konnten nicht übernommen werden …“. Das ist unverändert, wie für die Zusammenfassungen entschieden.

### 5. Datei-Zeile im Upload-Feld: geprüft, kein Umbau nötig
Bei einem Fehler zeigt die Zeile eine rote Statuszeile mit Warnzeichen und der Meldung des Servers (sonst „Nicht hochgeladen.“). Dazu kommt „Erneut versuchen“, solange die Originaldatei im Speicher liegt. Der Papierkorb („Name entfernen“) ist immer da. Ein Einzelfeld ersetzt die Datei bei neuer Auswahl. Vorleseprogramme hören „Name: Meldung“. Ein Test hält Meldung, Entfernen-Knopf und rote Darstellung fest.

## PRÜFUNG UND ERGEBNIS

| Prüfung | Befehl | Ergebnis |
|---|---|---|
| Typprüfung | `sicher.sh --json -- npx tsc --noEmit` | 0 Fehler |
| Lint | `sicher.sh --json -- npm run lint` | 0 Befunde |
| Unit | `sicher.sh --json -- npx vitest run` | 337 Dateien, **5651 bestanden**, 2 übersprungen (vorher 5622, +29 neue) |
| Build | `sicher.sh --json -- npm run build` | erfolgreich, **206/206** Seiten |
| DB-Tests | – | nicht nötig: kein Server-Code geändert (`photo-upload.tsx` ist Client-Code) |

Neue Fälle:
- **Regel:** fertig, lädt, ohne Stand, Fehler, Fehler ohne Ablage; `uploadOhneAblage` (503 ja, 400/403/413/415/422/429/500 nein); `uploadGescheitert`; Hinweis.
- **Stand nach dem Warten:** `aktuellerStand` und `aktuelleFelder` für gescheitert, fertig, ohne Ablage und unbekannt. `uploadErgebnisMerken` und `uploadErgebnisVon`: ein Fehlschlag, den das Formular noch als „lädt“ führt; ein späterer Erfolg ersetzt den Fehler, und `alsUpload` trägt Kennung und Schlüssel.
- **Unterlagen-Prüfungen:** `unterlagenSchrittErfuellt` mit gescheitertem Fahrzeugschein bzw. Schlüsselfoto, ersetzt, ladend, freiwillige Nahaufnahme, Totalverlust. Fahrzeug-Anfrage: Fahrzeugschein, Schlüsselfoto, Typenschild, ladend, ohne Ablage. `schluesselfotosVollstaendig`.
- **Formulare:** Für alle sechs Formulare prüft ein Quelltest die Reihenfolge Warten → aktueller Stand → Prüfung → `submitRecord`/`addCodeKey`. Die Regeldatei hat weder „use client“ noch Importe.

### Skript-Gewicht (A-071), Build vorher gegen nachher
Methode: `.next/diagnostics/route-bundle-stats.json`, Chunks der ersten Ladung je Route, roh und gzip (Stufe 9), ohne Server (`protokolle/FA-QA-01-UPLOAD/gewicht-build.mjs`). „Vorher“ ist im Worktree auf 59de757 vor jeder Änderung gebaut, „nachher“ ist der Stand nach dem Nachtrag. **76 von 95 Routen sind Byte für Byte gleich.** Die Zahl der Chunks ist überall gleich. Zunahmen:

| Route | JS roh vorher → nachher | Δ roh | Δ gz |
|---|---|---|---|
| /motorradschluessel, /e-scooter, /fahrradschluessel, /roller-und-kleinstfahrzeuge, /seniorenmobile (je /anfrage), /autoschluessel/fahrzeug-nicht-gefunden | 770 096 → 771 727 | +1 631 B | +517 B |
| /autoschluessel/anfrage | 772 384 → 773 731 | +1 347 B | +513 B |
| /schluessel-nach-vorlage/anfrage | 734 575 → 735 847 | +1 272 B | +487 B |
| /schluessel-einschicken/anmelden | 737 211 → 738 455 | +1 244 B | +455 B |
| /autoschluessel/gehaeuse/anfrage | 740 249 → 741 456 | +1 207 B | +441 B |
| /schluessel-nach-code/[slug] | 735 670 → 736 799 | +1 129 B | +431 B |
| /schliessanlagen/konfigurator, /elektronische-zutrittsloesungen/konfigurator, /sicherheitstechnik/sicherheitscheck, /service-und-termin/anfrage, /partner-werden, /service-und-termin/vor-ort, /service-und-termin/kontakt, /beratung | je +325 B | +325 B | +106 B |

Grund:
- **Formulare mit Pflichtfoto:** Sie laden die Regeldatei (Regel, Hinweissatz, Stand nach dem Warten), den Hinweis-Code und die Prüfung nach dem Warten.
- **Jede Seite mit Upload-Feld:** Sie trägt die 503-Erkennung und das Festhalten und Nachschlagen der Fehlschläge.
- **Zwei Fassungen, die mehr kosteten:**
  - 503-Prüfung in der Regeldatei: Die acht Seiten ohne Pflichtfoto luden die ganze Regeldatei mit (je +521 B).
  - `aktuellerStand` im Upload-Feld: Dieselben acht Seiten trugen die Lesefunktion mit (je +534 B).
- **Jetzige Fassung:** Die Lesefunktion steht als reine Funktion in der Regeldatei und bekommt das Nachschlagen (`uploadErgebnisVon`) übergeben. Die Zunahme auf den Seiten ohne Pflichtfoto liegt damit bei +325 B roh bzw. +106 B gz.

## OFFENE FRAGEN

Entschieden (Orchestrator): Ausnahme bei 503 bleibt; Wortlaut des Hinweises bestätigt; Zusammenfassungen und die doppelte Meldung am Bestellformular unverändert; Warenkorb und Formulare mit Pflichtfoto prüfen nach dem Warten den aktuellen Stand (erledigt, Abschnitt 4).

Offen:
1. Nicht im Browser geprüft (kein Browser in diesem Paket): ein Upload, der während des Absendens scheitert (etwa Ratenbegrenzung in den Pflichttests). Erwartet wird: kein Vorgang und kein Warenkorb-Artikel, Hinweis am gesperrten Knopf bzw. im Schritt Absenden. Bitte beim nächsten Lauf der Pflichttests mit ansehen.

## Abnahme durch den Orchestrator (29.11.2026, gegen 03:45 MEZ)
- Übernommen als 306b513 (mit Nachzug Warenkorb und Absenden nach dem Warten). Entscheidungen: Ausnahme ohne Dateiablage (503) bestätigt; Wortlaut des Hinweises bestätigt; Zusammenfassungen und doppelte Feldmeldung unverändert.
- Gemeinsamer Stand: Typprüfung, Lint, Unit 5651 grün; Build der Prüfkopie 210/210 (Datenbank `sm24_schluss`) und 206/206 (frische Datenbank `sm24_upload`).
- Browser-Nachlauf der sechs Abläufe mit Pflichtfoto: P-02 bis P-06 bestanden auf vier Geräteprofilen (Datenbank `sm24_schluss`). P-01 brach dort erst bei der Buchung ab, weil zur Test-E-Mail aus dem Schlusslauf noch Termine mit offener Anzahlung bestanden (Schutzregel, kein Befund); auf frischer Datenbank `sm24_upload` bestanden.
- Nicht im Browser geprüft: ein Upload, der genau während des Absendens scheitert (braucht eine gezielt gestörte Ablage); durch Unit- und Quelltests der Reihenfolge belegt.
