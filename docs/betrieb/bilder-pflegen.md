# Bilder pflegen: eigene Fotos auf die Seite bringen

Diese Anleitung ist für das Team im Adminbereich unter `/admin`. Sie zeigt, wie ein eigenes Foto aus Werkstatt oder Büro auf die Seite kommt: aufnehmen, hochladen, beschreiben, Kennzeichen und Personen klären, auf Wunsch mit Wortmarke versehen, einer Bildstelle zuordnen. Dafür braucht es keinen Entwickler.

Solange an einer Stelle kein Foto hinterlegt ist, zeigt die Seite dort eine Zeichnung. Auf die Seite gehören nur eigene Fotos oder Fotos mit Nutzungsrechten (etwa vom Hersteller), keine erzeugten Bilder und nichts frei aus dem Netz.

## 1. Foto aufnehmen

- **Querformat.** Die meisten Bildstellen sind breit (16:9 oder 4:3). Welches Format eine Stelle hat, steht in der Aufnahmeliste (Abschnitt 6) und in der Auswahl im Admin.
- **Licht.** Tageslicht oder gleichmäßiges Werkstattlicht, kein Blitz direkt auf Metall. Schlüssel und Zylinder spiegeln; lieber schräg beleuchten.
- **Ruhiger Hintergrund.** Werkbank aufräumen, eine helle oder graue Fläche dahinter. Ein Motiv je Foto.
- **Scharf und gerade.** Kamera ruhig halten, das Motiv füllt das Bild, mit etwas Rand.
- **Unten rechts Platz lassen,** wenn das Foto die Wortmarke bekommen soll (Abschnitt 5).
- **Keine Kennzeichen und keine Gesichter,** wenn es sich vermeiden lässt (Abschnitt 4). Keine Kundendaten im Bild: keine Fahrzeugscheine, Sicherungskarten oder Schlüsselnummern von Kunden.

Am besten im Format der Bildstelle aufnehmen oder später im Admin zuschneiden. Passt das Format nicht, schneidet die Seite die Ränder ab.

## 2. Hochladen

1. Links unter **Inhalte** auf **Medien** klicken, dann **Neu erstellen**.
2. Datei wählen: JPEG, PNG, WebP oder AVIF, höchstens 4 MB, am besten 1600 bis 2560 Pixel breit. Die Seite macht daraus selbst kleinere Größen für schnelle Ladezeiten.
3. Bei Bedarf **Bild bearbeiten**: **Zuschneiden** auf das Format der Bildstelle, **Fokuspunkt setzen** auf das Wichtigste.
4. Die Felder ausfüllen (Abschnitte 3 bis 5) und **Speichern**.

## 3. Bildbeschreibung (Alternativtext)

Pflicht. Ein kurzer Satz, was auf dem Foto zu sehen ist, so, als würden Sie es am Telefon beschreiben. Menschen, die nicht sehen, hören diesen Satz; Suchmaschinen lesen ihn.

- Gut: „Schlüsselfräse fräst einen Autoschlüssel nach Code.“
- Gut: „Profilzylinder mit drei gleichschließenden Schlüsseln auf der Werkbank.“
- Nicht gut: „Foto 1“, „IMG_2041“, „Schlüsseldienst günstig“.

Ohne Beschreibung erscheint das Foto nicht auf der Seite.

## 4. Kennzeichen und Personen

Im Feld **Auf dem Bild sind** wählen Sie, was zu sehen ist:

- **Nichts davon**: kein lesbares Kennzeichen, keine erkennbare Person. Das Foto kann sofort auf die Seite.
- **Fahrzeug mit Kennzeichen**: Darunter erscheint der Haken **Kennzeichen unkenntlich gemacht**. Erst mit diesem Haken erscheint das Foto auf der Seite. Machen Sie das Kennzeichen vorher unkenntlich (unscharf oder abgedeckt) und laden Sie diese Fassung hoch.
- **Personen**: Darunter erscheint der Haken **Einwilligung der abgebildeten Personen liegt vor**. Erst mit diesem Haken erscheint das Foto auf der Seite. Die Einwilligung bewahren Sie im Betrieb auf.

Sind Fahrzeug und Personen zu sehen, wählen Sie beides und setzen beide Haken. „Nichts davon“ lässt sich nicht mit den anderen kombinieren.

Das ist eine Arbeitshilfe, keine Rechtsberatung. Im Zweifel ein anderes Foto wählen.

Fotos, die beim Einführen dieses Felds schon an einer Stelle der Seite standen, haben „Nichts davon“ bekommen und bleiben sichtbar. Prüfen Sie diese Angabe beim nächsten Öffnen. Alle anderen älteren Fotos haben noch keine Angabe: Sie erscheinen erst auf der Seite, wenn Sie das Feld ausfüllen und speichern.

Kundenuploads (Unterlagen und Schlüsselfotos aus den Anfragen) liegen in eigenen Ablagen und sind davon nicht betroffen.

## 5. Wortmarke unten rechts

Eigene, hochwertige Fotos können dezent die Wortmarke SCHLÜSSELMACHER24 unten rechts tragen.

1. Beim Hochladen entsteht neben dem Original immer eine zweite Fassung mit Wortmarke: so groß, wie die Seite das Foto zeigt, mit der Wortmarke auf einer hellen, halbtransparenten Fläche, höchstens ein Fünftel so breit wie das Bild. Das Original bleibt unverändert.
2. Ansehen: oben bei der Datei auf **Bildgrößen anzeigen** klicken, dann **wortmarke**.
3. Wirkt das Foto damit ruhig, den Haken **Mit Wortmarke versehen** setzen und speichern. Die Seite zeigt dann die Fassung mit Wortmarke. Haken entfernen: Die Seite zeigt wieder das Foto ohne.

Wann nicht: bei fremden Fotos (etwa vom Hersteller), bei unruhigem Bildrand unten rechts, wenn die Wortmarke etwas Wichtiges verdeckt, und bei sehr kleinen Bildern. Passt das Format nicht zur Bildstelle, kann die Seite die Wortmarke beim Zuschneiden abschneiden; deshalb vorher im Admin auf das Format der Bildstelle zuschneiden.

Ältere Fotos, hochgeladen vor Einführung der Wortmarke, haben noch keine Fassung mit Wortmarke. Für sie die Datei einmal neu hochladen: im Eintrag die Datei entfernen, dieselbe Datei wieder wählen (**Datei auswählen**) und speichern.

## 6. Foto einer Bildstelle zuordnen

Welche Stellen es gibt und welches Motiv dort gewünscht ist, steht in der Aufnahmeliste `_werkstatt/ausbau/BILDBEDARF.md` (Teil A, nach Seiten geordnet, mit Format und Hinweis zu Kennzeichen und Personen). Die Auswahl im Admin nennt jede Stelle ebenfalls mit Seite, Lage, Motiv und Format.

- **Fest gezeichnete Stellen** (Startseite, Autoschlüssel, Schließanlagen, Zutritt, Kontakt und andere): **Inhalte** → **Bildstellen** → **Foto hinzufügen**, die Stelle wählen (Seite, Lage, Motiv, Format), das Foto wählen, speichern. Jede Stelle gibt es nur einmal. Zeile löschen bringt die Zeichnung zurück.
- **Datensätze mit eigenem Bildfeld** (Produkte, Ratgeber, Leistungsseiten, Tutorials, Kategorien, Fahrzeugmarken, Zylinderkatalog): das Foto direkt im Datensatz wählen und speichern.
- **Modellseiten:** **Fahrzeugmarken** → Marke → **Modelle** → **Foto der Modellseite**.

## 7. Warum ein Foto nicht erscheint

Ein zugeordnetes Foto erscheint nur, wenn

- die Bildbeschreibung ausgefüllt ist,
- **Auf dem Bild sind** ausgefüllt ist,
- bei Kennzeichen der Haken **Kennzeichen unkenntlich gemacht** gesetzt ist,
- bei Personen der Haken **Einwilligung der abgebildeten Personen liegt vor** gesetzt ist,
- der Datensatz, an dem es hängt, veröffentlicht ist.

Sonst bleibt an der Stelle die Zeichnung. Die Seite zeigt Änderungen nach kurzer Zeit.
