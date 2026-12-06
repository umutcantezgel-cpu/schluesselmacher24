# Logo „Der Schlüsselmacher“ · Generieren mit Gemini

Ziel: dieselbe eigene Figur wie im Entwurf (`../emblem.svg`), aber hochwertig gezeichnet. Die Referenzbilder sind ausschließlich unsere eigenen Entwürfe.

## Ablauf (je Prompt)

1. Neuen Gemini-Chat öffnen und die drei Referenzbilder aus `referenz/` hochladen: `R1-pose-und-farbe.png`, `R2-pose-skizze.png`, `R3-farbpalette.png`.
2. Den Prompt aus `prompts/<ID>.json` vollständig einfügen. Die Kurzfassung `verbatim_prompt` steht unten als eine Zeile, wenn Gemini mit JSON schlechter arbeitet.
3. Vier Durchläufe erzeugen und den besten nach den Prüfpunkten wählen. Bei Fehlern gezielt nachbessern, etwa „Gleiches Bild, aber die Hand mit genau fünf Fingern“.
4. Den Gewinner als PNG ablegen unter `_werkstatt/ausbau/bilder/eingang/logo/<ID>-<Nr>.png` (Eingang, nicht committen). Der Inhaber wählt aus.
5. Nach der Wahl LG-02 als Vorlage nehmen und in eine saubere SVG umsetzen (nachzeichnen). Erst die vektorisierte, von Hand nachgearbeitete Fassung wird Logo und Marke.

## Wichtig

- Als Referenz nur eigene Bilder hochladen: unsere Entwürfe, Fotos des Inhabers (mit seiner Zustimmung) oder freie Stilbeispiele. Keine Filmbilder und keine Fotos bekannter Personen. Gemini würde deren Gesicht übernehmen, und damit wäre das Logo rechtlich angreifbar.
- Ein rein generiertes Bild ist urheberrechtlich kaum geschützt. Die von Hand nachgezeichnete Vektorfassung (Schritt 5) ist deshalb auch für eine Markenanmeldung die bessere Grundlage.
- Das Logo der Seite wechselt erst nach Freigabe durch den Inhaber (G9).

## Prompts

### LG-01 · Emblem, gezeichnet (Hauptweg)

Zweck: main logo emblem for website header, vehicle lettering and social media · Format 1:1 · Datei `prompts/LG-01.json`

Prüfpunkte:
- Gesicht freundlich, Brille symmetrisch, beide Augen gleich hoch
- Hand mit genau fünf Fingern, Daumen vorn
- genau ein Schlüssel, Bart nach rechts, Spitze ragt oben links aus dem Kreis
- kein Text, keine Ähnlichkeit mit realen Personen oder Filmfiguren
- Farben passen zur Palette R3

Kurzfassung (eine Zeile):

```text
Logo emblem: a perfectly circular badge filled with deep brand blue #123780 and a thin light inner ring, on a plain white background. Inside the badge, shown from mid-chest up and facing the viewer, is an original, fictional master locksmith invented for this brand: a friendly man in his early sixties with a kind, warm, well-proportioned face, soft laugh lines, rosy cheeks, round thin wire-rim glasses, a neatly trimmed short white beard and white moustache, a gentle closed-mouth smile and eyes slightly squinted from smiling; he wears a dark navy flat cap with a short brim, a white work shirt with the sleeves rolled up to the elbows and a royal-blue work apron with one small chest pocket that holds a single orange screwdriver handle. his right hand is raised above head height and holds the key bow in a natural fist: exactly five fingers, four fingers wrapped around the bow, the thumb resting in front, anatomically correct proportions; his other arm is out of frame. He holds exactly one large classic bit key (warded key): a round ring bow with one round hole, a straight round shank, a simple rectangular bit with two steps; burnt orange #C04606 with lighter orange highlights #E07A3A; the key is held upright by its bow, blade pointing up, the bit facing the viewer's right. The tip of the key breaks out of the circle at the upper left; three short white sparkle strokes beside the key tip. Style: hand-drawn editorial illustration with clean, confident ink outlines in dark navy #0F1E36 of slightly varying line weight, soft cel shading with two tones per colour, a very subtle paper-grain texture, warm and trustworthy; illustrated, not photorealistic, not anime, not caricature. Avoid: no text, letters, numbers or words anywhere; no watermark, signature or logo of any brand; no resemblance to any real person, actor, celebrity or existing film, game or comic character; no second key, no key ring or bunch of keys, no padlock; no extra fingers, no extra hands or arms; no sunglasses; no photorealism, no photograph, no 3D render, no plastic look; no copying of the labels or swatches from the reference images; no gradients outside the badge; no drop shadow under the badge.
```

### LG-02 · Emblem, flach (für Vektorisierung)

Zweck: flat version of the emblem that can be traced into a clean vector logo · Format 1:1 · Datei `prompts/LG-02.json`

Prüfpunkte:
- höchstens neun Farben, keine Verläufe
- klare Kanten, lässt sich nachzeichnen
- Hand, Schlüssel und Gesicht wie bei LG-01

Kurzfassung (eine Zeile):

```text
Logo emblem: a perfectly circular badge filled with flat brand blue #123780 on a plain white background. Inside, from mid-chest up and facing the viewer, is an original, fictional master locksmith invented for this brand: a friendly man in his early sixties with a kind, warm, well-proportioned face, soft laugh lines, rosy cheeks, round thin wire-rim glasses, a neatly trimmed short white beard and white moustache, a gentle closed-mouth smile and eyes slightly squinted from smiling; he wears a dark navy flat cap with a short brim, a white work shirt with the sleeves rolled up to the elbows and a royal-blue work apron with one small chest pocket that holds a single orange screwdriver handle. his right hand is raised above head height and holds the key bow in a natural fist: exactly five fingers, four fingers wrapped around the bow, the thumb resting in front, anatomically correct proportions; his other arm is out of frame. He holds exactly one large classic bit key (warded key): a round ring bow with one round hole, a straight round shank, a simple rectangular bit with two steps; burnt orange #C04606 with lighter orange highlights #E07A3A; the key is held upright by its bow, blade pointing up, the bit facing the viewer's right. The key tip breaks out of the circle at the upper left. Style: flat vector logo illustration: uniform bold outlines in #0F1E36, flat colour fills with no gradients, no texture and no shading except one flat shadow tone per colour, at most nine colours in total, crisp geometric shapes that can be vectorised cleanly. Avoid: no text, letters, numbers or words anywhere; no watermark, signature or logo of any brand; no resemblance to any real person, actor, celebrity or existing film, game or comic character; no second key, no key ring or bunch of keys, no padlock; no extra fingers, no extra hands or arms; no sunglasses; no photorealism, no photograph, no 3D render, no plastic look; no copying of the labels or swatches from the reference images; no gradients; no texture or noise; no soft shadows.
```

### LG-03 · Figur freigestellt (Maskottchen)

Zweck: mascot figure without badge, for use next to the wordmark, on the 404 page and in print · Format 1:1 · Datei `prompts/LG-03.json`

Prüfpunkte:
- weißer Hintergrund ohne Schatten (für Freistellung)
- gleiche Figur wie LG-01 (Mütze, Brille, Bart, Schürze)

Kurzfassung (eine Zeile):

```text
The brand mascot alone on a plain pure white background, no badge: from mid-chest up, facing the viewer, centered, an original, fictional master locksmith invented for this brand: a friendly man in his early sixties with a kind, warm, well-proportioned face, soft laugh lines, rosy cheeks, round thin wire-rim glasses, a neatly trimmed short white beard and white moustache, a gentle closed-mouth smile and eyes slightly squinted from smiling; he wears a dark navy flat cap with a short brim, a white work shirt with the sleeves rolled up to the elbows and a royal-blue work apron with one small chest pocket that holds a single orange screwdriver handle. his right hand is raised above head height and holds the key bow in a natural fist: exactly five fingers, four fingers wrapped around the bow, the thumb resting in front, anatomically correct proportions; his other arm is out of frame. He holds exactly one large classic bit key (warded key): a round ring bow with one round hole, a straight round shank, a simple rectangular bit with two steps; burnt orange #C04606 with lighter orange highlights #E07A3A; the key is held upright by its bow, blade pointing up, the bit facing the viewer's right. Even white margin around the figure. Style: hand-drawn editorial illustration with clean ink outlines in #0F1E36, soft cel shading with two tones per colour, warm and trustworthy; illustrated, not photorealistic. Avoid: no text, letters, numbers or words anywhere; no watermark, signature or logo of any brand; no resemblance to any real person, actor, celebrity or existing film, game or comic character; no second key, no key ring or bunch of keys, no padlock; no extra fingers, no extra hands or arms; no sunglasses; no photorealism, no photograph, no 3D render, no plastic look; no copying of the labels or swatches from the reference images; no background objects; no floor or shadow.
```

### LG-04 · Bildzeichen Hand mit Schlüssel (Favicon, App)

Zweck: small icon for favicon and app icon, must read at 32 px · Format 1:1 · Datei `prompts/LG-04.json`

Prüfpunkte:
- bei 32 px noch als Hand mit Schlüssel erkennbar
- Hand mit fünf Fingern
- nur Blau, Orange, Hautton, Weiß, Konturfarbe

Kurzfassung (eine Zeile):

```text
Minimal icon: a perfectly circular badge filled with flat brand blue #123780 on a plain white background; inside, one raised hand seen from the front holds exactly one large classic bit key (warded key): a round ring bow with one round hole, a straight round shank, a simple rectangular bit with two steps; burnt orange #C04606 with lighter orange highlights #E07A3A; the key is held upright by its bow, blade pointing up, the bit facing the viewer's right; only the hand, wrist and the start of a rolled white shirt sleeve are visible, no face, no person. The key is large and centered. Style: flat icon style: very bold uniform outlines in #0F1E36, flat fills, no shading, no texture, simple shapes that stay readable at 32 pixels. Avoid: no text, letters, numbers or words anywhere; no watermark, signature or logo of any brand; no resemblance to any real person, actor, celebrity or existing film, game or comic character; no second key, no key ring or bunch of keys, no padlock; no extra fingers, no extra hands or arms; no sunglasses; no photorealism, no photograph, no 3D render, no plastic look; no copying of the labels or swatches from the reference images; no face, no person; no gradients; no small details.
```
