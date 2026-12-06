# Logo „Der Schlüsselmacher“ · Generieren mit Gemini

Ziel: Porträt der eigenen Figur in Schwarz-Weiß. Nur das Gesicht frontal mit Blick in die Kamera, daneben seine rechte Hand (im Bild links), die den Schlüssel zeigt. Kontrastreich und dramatisch gezeichnet, nicht fotorealistisch. Die Referenzbilder sind ausschließlich unsere eigenen Entwürfe; Vorlage ist `../portraet-referenz.svg`. Auf der Seite kann das Schwarz später im Ink-Ton #0F1E36 erscheinen und die „24“ im Schriftzug orange bleiben.

## Ablauf (je Prompt)

1. Neuen Gemini-Chat öffnen und die beiden Referenzbilder aus `referenz/` hochladen: `R1-pose-sw.png` (Aufbau in Schwarz-Weiß), `R2-pose-skizze.png` (Pose als Strich).
2. Den Prompt aus `prompts/<ID>.json` vollständig einfügen. Die Kurzfassung `verbatim_prompt` steht unten als eine Zeile, wenn Gemini mit JSON schlechter arbeitet.
3. Vier Durchläufe erzeugen und den besten nach den Prüfpunkten wählen. Bei Fehlern gezielt nachbessern, etwa „Gleiches Bild, aber die Hand mit genau fünf Fingern“.
4. Den Gewinner als PNG ablegen unter `_werkstatt/ausbau/bilder/eingang/logo/<ID>-<Nr>.png` (Eingang, nicht committen). Der Inhaber wählt aus.
5. Nach der Wahl LG-02 als Vorlage nehmen und in eine saubere SVG umsetzen (nachzeichnen). Erst die vektorisierte, von Hand nachgearbeitete Fassung wird Logo und Marke.

## Wichtig

- Als Referenz nur eigene Bilder hochladen: unsere Entwürfe, Fotos des Inhabers (mit seiner Zustimmung) oder freie Stilbeispiele. Keine Filmbilder und keine Fotos bekannter Personen. Gemini würde deren Gesicht übernehmen, und damit wäre das Logo rechtlich angreifbar.
- Ein rein generiertes Bild ist urheberrechtlich kaum geschützt. Die von Hand nachgezeichnete Vektorfassung (Schritt 5) ist deshalb auch für eine Markenanmeldung die bessere Grundlage.
- Das Logo der Seite wechselt erst nach Freigabe durch den Inhaber (G9).

## Prompts

### LG-01 · Emblem Schwarz-Weiß, gezeichnet (Hauptweg)

Zweck: main logo emblem for website header, vehicle lettering and social media · Format 1:1 · Datei `prompts/LG-01.json`

Prüfpunkte:
- nur Schwarz, Weiß, Grau
- Blick direkt in die Kamera, Brille symmetrisch, beide Augen gleich hoch
- rechte Hand (im Bild links) neben dem Gesicht, genau fünf Finger
- genau ein Schlüssel, Bart nach rechts
- kein Text, kein Code-Regen, keine Sonnenbrille, keine Ähnlichkeit mit realen Personen oder Filmfiguren

Kurzfassung (eine Zeile):

```text
Logo emblem: a perfectly circular badge filled with solid black and a thin white inner ring, on a plain white background. Inside the badge, facing the viewer, is an original, fictional master locksmith invented for this brand: a man in his early sixties with a kind, characterful, well-proportioned face, soft laugh lines, round thin wire-rim glasses, a neatly trimmed short white beard and white moustache, a calm, confident closed-mouth half-smile; his eyes are open and look straight into the camera; he wears a flat cap with a short brim and the collar of a white work shirt is just visible. tight portrait: only his face, the top of the neck and his right hand are in the picture; because he faces the camera, his right hand appears on the viewer's left, raised beside his face at cheek height with the forearm coming up from the lower edge, and holds the key bow between thumb and fingers to show the key: exactly five fingers, anatomically correct proportions; no other body parts, his left hand is not visible. He holds exactly one large classic bit key (warded key): a round ring bow with one round hole, a straight round shank, a simple rectangular bit with two steps; drawn in black and white with a crisp metallic highlight; the key is held upright by its bow, blade pointing up, the bit facing the viewer's right, presented to the viewer. The face fills most of the badge; the key sits to the viewer's left of the face. Style: black-and-white ink illustration with a cinematic, high-contrast noir look: dramatic light from the upper right, deep solid blacks, crisp cross-hatching in the shadows, clean confident contour lines, bright rim light on the glasses and the key, intense but kind direct gaze; beautifully and carefully drawn, illustrated, not photorealistic, not anime, not caricature. Avoid: no text, letters, numbers or words anywhere; no watermark, signature or logo of any brand; no resemblance to any real person, actor, celebrity or existing film, game or comic character; no second key, no key ring or bunch of keys, no padlock; no extra fingers, no extra hands or arms; no sunglasses, no long leather coat, no trench coat; no green tint, no digital rain, no falling code or characters, no computer screens; no colour at all: only black, white and neutral greys; no photorealism, no photograph, no 3D render, no plastic look; no copying of the labels or swatches from the reference images; no gradients outside the badge; no drop shadow under the badge.
```

### LG-02 · Emblem zweifarbig Schwarz/Weiß (für Vektorisierung)

Zweck: two-tone version of the emblem that can be traced into a clean vector logo · Format 1:1 · Datei `prompts/LG-02.json`

Prüfpunkte:
- nur reines Schwarz und reines Weiß, keine Grautöne
- klare Kanten, lässt sich nachzeichnen
- Hand, Schlüssel und Gesicht wie bei LG-01

Kurzfassung (eine Zeile):

```text
Logo emblem: a perfectly circular badge filled with solid black on a plain white background. Inside, facing the viewer, is an original, fictional master locksmith invented for this brand: a man in his early sixties with a kind, characterful, well-proportioned face, soft laugh lines, round thin wire-rim glasses, a neatly trimmed short white beard and white moustache, a calm, confident closed-mouth half-smile; his eyes are open and look straight into the camera; he wears a flat cap with a short brim and the collar of a white work shirt is just visible. tight portrait: only his face, the top of the neck and his right hand are in the picture; because he faces the camera, his right hand appears on the viewer's left, raised beside his face at cheek height with the forearm coming up from the lower edge, and holds the key bow between thumb and fingers to show the key: exactly five fingers, anatomically correct proportions; no other body parts, his left hand is not visible. He holds exactly one large classic bit key (warded key): a round ring bow with one round hole, a straight round shank, a simple rectangular bit with two steps; drawn in black and white with a crisp metallic highlight; the key is held upright by its bow, blade pointing up, the bit facing the viewer's right, presented to the viewer. Style: two-tone black-and-white logo illustration like a fine woodcut or stamp: only solid black and pure white shapes, no greys, no gradients, bold clear contours, shadows built from solid black areas and a few parallel hatch lines, crisp shapes that can be vectorised cleanly; dramatic high-contrast look, carefully drawn face. Avoid: no text, letters, numbers or words anywhere; no watermark, signature or logo of any brand; no resemblance to any real person, actor, celebrity or existing film, game or comic character; no second key, no key ring or bunch of keys, no padlock; no extra fingers, no extra hands or arms; no sunglasses, no long leather coat, no trench coat; no green tint, no digital rain, no falling code or characters, no computer screens; no colour at all: only black, white and neutral greys; no photorealism, no photograph, no 3D render, no plastic look; no copying of the labels or swatches from the reference images; no gradients; no texture or noise; no soft shadows.
```

### LG-03 · Porträt freigestellt

Zweck: portrait without badge, for use next to the wordmark, on the 404 page and in print · Format 1:1 · Datei `prompts/LG-03.json`

Prüfpunkte:
- weißer Hintergrund (für Freistellung)
- gleiche Figur wie LG-01 (Mütze, Brille, Bart, Blick in die Kamera)

Kurzfassung (eine Zeile):

```text
The brand portrait alone on a plain pure white background, no badge, centered: an original, fictional master locksmith invented for this brand: a man in his early sixties with a kind, characterful, well-proportioned face, soft laugh lines, round thin wire-rim glasses, a neatly trimmed short white beard and white moustache, a calm, confident closed-mouth half-smile; his eyes are open and look straight into the camera; he wears a flat cap with a short brim and the collar of a white work shirt is just visible. tight portrait: only his face, the top of the neck and his right hand are in the picture; because he faces the camera, his right hand appears on the viewer's left, raised beside his face at cheek height with the forearm coming up from the lower edge, and holds the key bow between thumb and fingers to show the key: exactly five fingers, anatomically correct proportions; no other body parts, his left hand is not visible. He holds exactly one large classic bit key (warded key): a round ring bow with one round hole, a straight round shank, a simple rectangular bit with two steps; drawn in black and white with a crisp metallic highlight; the key is held upright by its bow, blade pointing up, the bit facing the viewer's right, presented to the viewer. The drawing fades out softly at the lower edge; even white margin around it. Style: black-and-white ink illustration with a cinematic, high-contrast noir look: dramatic light from the upper right, deep solid blacks, crisp cross-hatching in the shadows, clean confident contour lines, bright rim light on the glasses and the key, intense but kind direct gaze; beautifully and carefully drawn, illustrated, not photorealistic, not anime, not caricature. Avoid: no text, letters, numbers or words anywhere; no watermark, signature or logo of any brand; no resemblance to any real person, actor, celebrity or existing film, game or comic character; no second key, no key ring or bunch of keys, no padlock; no extra fingers, no extra hands or arms; no sunglasses, no long leather coat, no trench coat; no green tint, no digital rain, no falling code or characters, no computer screens; no colour at all: only black, white and neutral greys; no photorealism, no photograph, no 3D render, no plastic look; no copying of the labels or swatches from the reference images; no background objects; no floor or shadow.
```

### LG-04 · Bildzeichen Hand mit Schlüssel (Favicon, App)

Zweck: small icon for favicon and app icon, must read at 32 px · Format 1:1 · Datei `prompts/LG-04.json`

Prüfpunkte:
- bei 32 px noch als Hand mit Schlüssel erkennbar
- Hand mit fünf Fingern
- nur Schwarz und Weiß

Kurzfassung (eine Zeile):

```text
Minimal icon: a perfectly circular badge filled with solid black on a plain white background; inside, one raised right hand seen from the front holds exactly one large classic bit key (warded key): a round ring bow with one round hole, a straight round shank, a simple rectangular bit with two steps; drawn in black and white with a crisp metallic highlight; the key is held upright by its bow, blade pointing up, the bit facing the viewer's right, presented to the viewer; only the hand and wrist are visible, drawn in white with black contours, no face, no person. The key is large and centered. Style: flat two-tone icon style: solid black and pure white only, very bold uniform contours, no shading, no texture, simple shapes that stay readable at 32 pixels. Avoid: no text, letters, numbers or words anywhere; no watermark, signature or logo of any brand; no resemblance to any real person, actor, celebrity or existing film, game or comic character; no second key, no key ring or bunch of keys, no padlock; no extra fingers, no extra hands or arms; no sunglasses, no long leather coat, no trench coat; no green tint, no digital rain, no falling code or characters, no computer screens; no colour at all: only black, white and neutral greys; no photorealism, no photograph, no 3D render, no plastic look; no copying of the labels or swatches from the reference images; no face, no person; no gradients; no small details.
```
