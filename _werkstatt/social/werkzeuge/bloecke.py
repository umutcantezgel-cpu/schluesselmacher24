"""Feste englische Bausteine der Gemini-Spezifikation SOC-1 (Social-Media-Motive ohne Schrift).

Die Bausteine übernehmen die bewährten Regeln der Bildläufe 4 bis 9 (Mechanik, Echtheit, keine Schrift, keine Marke)
und ergänzen, was Social-Media-Motive brauchen: ruhige Textzonen, sichere Ausschnitte für 4:5, 1:1 und 9:16,
eine durchgehende Bildsprache der Marke. Alles Wechselnde kommt aus dem Plan (prompt_json.py).
"""

PRAEFIX = ("Generate exactly one photograph that follows this JSON specification precisely. "
           "Answer with the image only, without any text, and do not ask questions.")

ZWECK = [
    "Background photograph for a social media post of a local locksmith workshop in Hesse, Germany.",
    "Headline, logo and contact details are added later by a designer in the calm zone; the photograph itself carries no text.",
    "The image must work as a quiet, premium, trustworthy brand photograph in a feed that is viewed on a phone.",
    "One clear idea per image: the viewer understands the topic within one second, without reading anything.",
]

AUSGABE = {
    "count": "exactly one image",
    "aspect_ratio": "3:4 portrait",
    "orientation": "portrait",
    "resolution": "the highest resolution offered",
    "medium": "single still photograph, no collage, no split screen, no frame, no border",
}

SICHERE_ZONE = [
    "Keep every important part of the subject inside the central safe area: from 12 to 88 percent of the image width and from 18 to 82 percent of the image height.",
    "This safe area must survive later crops to 4:5 portrait, 1:1 square and 9:16 vertical without cutting the subject.",
    "Nothing important touches or crosses any edge of the image.",
    "Leave a little breathing room between the subject and the safe-area boundary on all sides.",
]

TEXTZONE = {
    "oben": ["The upper half of the image is a calm zone: soft, low-detail background (out-of-focus surface or plain wall) with even tone and no important detail.",
             "The subject sits entirely in the lower half of the frame, below the calm zone."],
    "unten": ["The lower half of the image is a calm zone: a plain, even, low-detail surface (table, floor or out-of-focus foreground) with no important detail.",
              "The subject sits entirely in the upper half of the frame, above the calm zone."],
    "links": ["The left half of the image is a calm zone: soft, even, low-detail background with no important detail.",
              "The subject sits entirely in the right half of the frame and faces slightly towards the calm zone."],
    "rechts": ["The right half of the image is a calm zone: soft, even, low-detail background with no important detail.",
               "The subject sits entirely in the left half of the frame and faces slightly towards the calm zone."],
}
TEXTZONE_GEMEINSAM = [
    "The calm zone stays free of objects, edges, strong highlights, patterns and busy textures.",
    "The calm zone is clearly darker or clearly lighter than a mid tone, so that white or dark headline text placed there later will be easy to read.",
    "The calm zone is part of the same photograph (same light, same space), not a blank panel, not a gradient overlay.",
]

KOMPOSITION = [
    "One dominant subject with a clear focal point; at most two supporting elements.",
    "Calm, uncluttered, editorial composition with generous negative space.",
    "Strong separation between subject and background through focus, light and tone.",
    "Lines in the scene (door edges, table edges, shelves) are straight and level unless the camera angle requires perspective.",
    "Depth in three layers where it fits: soft foreground, sharp subject, soft background.",
]

KAMERA = {
    "makro": {"type": "full-frame digital camera with a 100 mm macro lens", "aperture": "f/4 to f/5.6, so the whole subject detail is sharp and the background falls off softly",
              "distance": "very close, the subject fills about half of the frame", "height": "at subject height or slightly above"},
    "nah": {"type": "full-frame digital camera with an 85 mm lens", "aperture": "f/2.8 to f/4 with a soft background", "distance": "close-up, the subject fills about 40 to 55 percent of the frame",
            "height": "slightly above the subject"},
    "halbnah": {"type": "full-frame digital camera with a 50 mm lens", "aperture": "f/4", "distance": "medium shot, the subject and its immediate surroundings are visible",
                "height": "eye level or chest height"},
    "weit": {"type": "full-frame digital camera with a 35 mm lens, verticals kept straight", "aperture": "f/5.6 to f/8 with deep focus", "distance": "environmental wide shot, the place is part of the story",
             "height": "eye level, camera level, no tilt"},
    "draufsicht": {"type": "full-frame digital camera with a 50 mm lens mounted straight above", "aperture": "f/8, everything on the surface sharp", "distance": "top-down flat lay from directly above, perfectly parallel to the surface",
                   "height": "directly above the surface"},
    "haende": {"type": "full-frame digital camera with a 50 mm lens", "aperture": "f/2.8 to f/4", "distance": "close medium shot over the shoulder of the person working, only hands and forearms visible",
               "height": "slightly above and behind the hands"},
}
KAMERA_GEMEINSAM = [
    "Natural perspective with no wide-angle distortion and no fisheye effect.",
    "Focus exactly on the most important detail of the subject.",
    "No motion blur, no tilt-shift miniature effect, no lens flare, no chromatic aberration.",
    "Sharpness and grain like a real photograph from a good camera, not over-sharpened.",
]

LICHT = {
    1: {"key": "soft morning daylight from a large window on one side, slightly cool", "fill": "gentle bounce light from a white wall on the opposite side",
        "colour_temperature": "about 5200 to 5600 kelvin, fresh and clean", "mood": "fresh start of the day, calm and clear"},
    2: {"key": "bright, even, neutral daylight, soft overcast quality", "fill": "soft fill that keeps detail in the shadows",
        "colour_temperature": "about 5500 kelvin, neutral", "mood": "clear, factual, helpful"},
    3: {"key": "warm late-day light or warm indoor practical light from one side", "fill": "low, cool ambient fill from the remaining daylight",
        "colour_temperature": "warm key around 3400 to 4000 kelvin against a cooler ambient, evening atmosphere", "mood": "calm evening, safe and at home"},
}
LICHT_GEMEINSAM = [
    "One clear main light direction; soft, natural shadows that match it.",
    "Metal reflects its surroundings realistically: brushed steel and brass show soft highlights, never mirror-like chrome everywhere.",
    "Light comes only from daylight and from ordinary lamps that naturally belong to the place.",
    "Natural, believable light without dramatic effects and without an HDR look.",
    "Highlights are not clipped and shadows keep detail.",
]

SAISON = {
    "winter": ["Season: winter in central Germany (January or February).",
               "If outdoors or seen through a window: grey or pale winter sky, bare trees, possibly light frost or a thin layer of snow; never deep snow drifts or Christmas decorations.",
               "People's clothing is not visible; indoor scenes feel warm and dry against the cold outside."],
    "spaetwinter": ["Season: late winter in central Germany (March, before the first day of spring).",
                    "If outdoors or seen through a window: clear cold light, bare trees with first buds, no snow, damp pavement possible."],
    "fruehling": ["Season: early spring in central Germany (the last days of March).",
                  "If outdoors or seen through a window: fresh light, first green on hedges and trees, a few early flowers possible, no summer foliage."],
}

REGION = [
    "The setting is a typical small town in the Lahn-Dill area of Hesse, Germany: a mix of half-timbered houses, plastered houses from the post-war decades and modern apartment buildings.",
    "Architecture, doors, cars and street furniture look German and European, never American.",
    "No building resembles a real, identifiable building; no landmark, no church, no cathedral, no castle is recognisable.",
    "German residential details are plausible: plastered facades, slate or clay tile roofs, wooden or aluminium front doors with profile cylinders, house entrances with a few steps.",
]

HARDWARE = {
    "schluessel": ["Every key has a bow, a shoulder and a blade with clean, distinct cuts along the edge, or symmetric cuts on both edges for a reversible key.",
                   "Keys are flat house keys or plausible special keys; no fantasy shapes, no skeleton keys unless asked for.",
                   "Exactly the number of keys stated in the subject; none duplicated, merged or floating.",
                   "Key bows are plain metal or plain coloured plastic caps, without any letters, numbers or logos."],
    "autoschluessel": ["A car key is a modern remote key: either a folding key with a flip-out blade with milled cuts, or a smart key without a blade.",
                       "Buttons on a remote key are completely smooth and blank, without symbols, arrows, letters or dots.",
                       "The key housing has no manufacturer logo, no emblem and no recognisable brand design."],
    "zylinder": ["A profile cylinder shows the correct European profile outline: round upper body, narrower lower web, a narrow profiled keyway on the front face; the cam sits in the middle of a double cylinder and at the inner end of a half cylinder, opposite the keyway.",
                 "A cylinder in a door is flush with the escutcheon or protrudes only a few millimetres.",
                 "A key in a cylinder fits the keyway and sits straight in it."],
    "tuer": ["A front door has hinges on one side and the lever handle or pull bar on the opening side; the lever handle points towards the hinge side of the door, never towards the lock edge.",
             "The lock, escutcheon and cylinder sit on the opening side at plausible height.",
             "Door frames, sills and walls are straight and plausible; no door opens into a wall."],
    "schloss": ["Locks, padlocks and lock cases look mechanically plausible: shackles enter their bodies, bolts move in slots, screws sit in holes.",
                "No impossible shapes, no duplicated parts, no floating parts."],
    "werkzeug": ["Workshop tools and key-cutting machines look plausible and generic: a vice for the original key, a vice for the blank, a cutter wheel and a tracer.",
                 "Machines have no brand plate, no label and no display with readable content.",
                 "Tools lie or hang in a physically plausible way with contact shadows."],
    "elektronik": ["Electronic access readers, keypads and transponders are generic, plain and modern; keypad buttons are completely blank.",
                   "Screens are switched off or show only a plain, soft colour without any symbols or text.",
                   "Cables, if visible, are tidy and plausible."],
    "fahrzeug": ["A car is a generic modern European car that resembles no real model and no real manufacturer: no grille emblem, no badge, no model lettering.",
                 "The licence plate is either not visible or completely blank and plain, without any characters.",
                 "Mirrors, wheels and door handles are plausible and symmetric."],
    "gebaeude": ["House numbers, door signs, name plates and bells are blank or not visible.",
                 "Windows reflect the sky softly; no people are visible inside."],
    "haende": ["At most two hands, belonging to one adult; each hand has exactly five fingers with natural joints.",
               "Short, clean nails; no rings, no watch, no bracelet, no tattoos, no gloves unless stated.",
               "Only hands and forearms in plain dark work sleeves are visible; never a face, never a reflection of a face.",
               "The hands hold the object in a natural, functional grip that makes sense for the task."],
    "zweirad": ["Bicycles, motorcycles and scooters are generic and resemble no real model; no logos, no lettering on frames or tanks.",
                "Locks on two-wheelers are mounted in a physically plausible way."],
    "moebel": ["Furniture locks, letterbox locks and locker locks are small cam locks with a plain round face and a keyway.",
               "Letterboxes and lockers have no name labels and no numbers."],
}

MASSSTAB = {
    "schluessel": "A house key is about 5 to 7 cm long; a car remote key about 6 to 9 cm.",
    "zylinder": "A profile cylinder is about 6 to 10 cm long and about 1.7 cm wide.",
    "tuer": "A front door is about 2 m high and about 1 m wide; the handle sits at about 1 m height.",
    "werkzeug": "A key-cutting machine fits on a workbench and is about 35 to 45 cm wide.",
    "elektronik": "A wall reader or keypad is about the size of a hand; a transponder fob about the size of a thumb.",
    "haende": "Hands are adult size and in proportion to keys and tools.",
}

ECHTHEIT = [
    "It must look like a genuine photograph taken by a professional photographer, not like a 3D render or an illustration.",
    "Real materials: brushed and slightly used metal, fine scratches on frequently used parts, real wood grain, matt painted surfaces with subtle texture.",
    "Natural imperfections: a little dust in the light, slightly uneven surfaces, real-world wear where it belongs, but tidy and clean overall.",
    "No plastic or wax look, no overly smooth surfaces, no glossy CGI highlights, no overly saturated colours.",
    "Realistic depth of field and realistic light fall-off.",
]

STIL = {
    "genre": "premium editorial documentary photography for a local craft business",
    "qualities": ["honest and grounded", "quiet confidence", "clean and tidy", "warm but not cosy-kitschy", "consistent look across the whole series"],
    "avoid": ["stock-photo cliches", "staged scenes", "dramatic or fear-inducing imagery",
              "cartoon or comic look", "vintage filters", "heavy vignettes"],
}

SCHRIFT = [
    "Absolutely no text anywhere in the image: no letters, no words, no numbers, no digits.",
    "No logos, emblems, brand marks, symbols, icons, pictograms, arrows or stamped marks on any surface.",
    "No signs, posters, labels, stickers, price tags, name plates, house numbers or licence plate characters.",
    "No screens with interface content, no watermark, no signature, no star or sparkle mark in any corner.",
]

PERSONEN = [
    "No people, no faces, no bodies, also not in mirrors, windows or reflections.",
    "Exception only if hands are explicitly requested in this specification; then the hand rules apply.",
]

RECHT = [
    "The image must not resemble any real manufacturer's product, packaging or design.",
    "No recognisable real place, real building or real company premises.",
    "The mood is safe and orderly: every door, lock and key is intact and in good condition.",
    "The image shows normal, legitimate use of keys, locks and doors only.",
]

NEGATIV = [
    "text", "letters", "words", "numbers", "digits", "logo", "emblem", "brand name", "watermark", "signature",
    "label", "sticker", "sign", "poster", "price tag", "licence plate characters", "house number", "user interface", "screen text",
    "people", "face", "portrait", "body", "reflection of a person", "crowd",
    "damaged objects", "dirt", "mess",
    "3D render look", "CGI", "plastic look", "wax look", "cartoon", "illustration", "painting", "anime",
    "oversaturated colours", "HDR look", "lens flare", "fisheye", "tilt-shift", "heavy vignette", "vintage filter",
    "duplicated objects", "merged objects", "floating objects", "extra fingers", "deformed hands", "impossible mechanics",
    "skeleton key", "fantasy key", "medieval lock", "American style door", "American mailbox",
    "Christmas decoration", "fireworks", "collage", "split screen", "frame", "border",
]


def selbstpruefung(textzone: str) -> list[str]:
    return [
        "Before answering, check the image against every point of this specification.",
        "Check: there is no text, no number, no logo and no symbol anywhere.",
        "Check: there is no person and no face, also not in reflections.",
        "Check: the number of objects matches the subject exactly.",
        "Check: every key, cylinder, lock and door is mechanically plausible.",
        f"Check: the calm zone ({textzone}) is free and even.",
        "Check: the subject stays inside the central safe area.",
        "Check: it looks like a real photograph, not a render.",
        "If any check fails, correct the image before answering.",
    ]

MATERIAL = {
    "schluessel": ["House keys in nickel silver or brass with a satin finish and fine wear marks on the blade.",
                   "Key bows plain metal or with a plain matt plastic cap."],
    "autoschluessel": ["Remote key housing in matt black or dark grey plastic with a fine texture; the folding blade in polished steel."],
    "zylinder": ["Profile cylinders in brushed nickel or satin brass; the front face shows fine concentric machining marks."],
    "tuer": ["Front doors in powder-coated aluminium, painted wood or a smooth composite panel with realistic surface texture.",
             "Escutcheons and handles in brushed stainless steel."],
    "schloss": ["Lock bodies in hardened steel or brass with a satin finish, shackles in polished steel."],
    "werkzeug": ["Workshop surfaces in oiled oak or grey powder-coated steel; tools in steel with dark handles, slightly used."],
    "elektronik": ["Readers and keypads in matt anthracite or white plastic with a fine texture and a subtle glass front."],
    "fahrzeug": ["Car paint in a calm metallic grey, silver or dark blue with realistic reflections of the surroundings."],
    "gebaeude": ["Facades in fine plaster, natural stone or clinker brick; window frames in white or anthracite."],
    "haende": ["Natural skin with fine texture, slightly work-worn but clean."],
    "zweirad": ["Frames in matt dark paint, components in brushed aluminium and black rubber."],
    "moebel": ["Letterboxes and lockers in powder-coated steel; cam lock faces in satin nickel."],
}

NACHBEARBEITUNG = [
    "Deliver the photograph as it is: no added text, no border, no frame, no vignette, no watermark.",
    "No colour filter, no film emulation, no artificial grain beyond natural sensor grain.",
    "Keep the calm zone clean so that it can carry typography later outside of this task.",
    "Keep the full resolution; do not upscale artificially.",
]

QUALITAET = [
    "The image must be good enough for the feed of a premium brand: sharp where it matters, calm everywhere else.",
    "The topic is clear at thumbnail size on a phone.",
    "The image would pass a professional photo editor's review for realism and craftsmanship.",
    "If in doubt between more and less detail, choose less detail and more calm.",
]

MECHANIK_ALLGEMEIN = [
    "Everything rests on a surface or is mounted in a physically plausible way, with matching contact shadows.",
    "No duplicated, merged, bent or floating parts; screws sit in holes, parts connect where they should.",
    "Proportions between all objects are realistic.",
]

NEUVERSUCH = [
    "If this specification is sent again in a new chat, create a new photograph of the same subject with a slightly different camera position and different background details.",
    "Never reuse or copy an earlier image; never add text to fix a problem.",
]


REIHE = [
    "This photograph is one tile of a long series in a brand feed; it must look like it belongs to the same photographer and the same day of shooting as all others.",
    "Repeat the restrained palette, the neutral grade and the calm editorial framing of the series, but never repeat a composition literally.",
    "The subject is shown honestly and plainly, as a craftsperson would show their work to a neighbour.",
    "The image stays readable as a small thumbnail: one clear subject, clear contrast between subject and calm zone, no tiny clutter.",
    "Edges of the frame stay clean: no cut off objects at the borders, no distracting bright spots in the corners.",
    "Nothing in the image dates it to a specific year: no screens with content, no printed matter, no packaging.",
    "Nothing suggests danger, damage, crime or haste; the mood is orderly, competent and calm.",
    "When in doubt between two options, choose the simpler, calmer and more realistic one.",
]
