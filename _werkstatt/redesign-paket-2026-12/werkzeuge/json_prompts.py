"""Turn every image job of the package into a detailed JSON prompt for Gemini.

Sources: auftraege.csv + prompts/*.txt (292 jobs) and fusion/GEMINI-DESIGNELEMENTE.md
(21 design elements). Every sentence of the original prompt is kept verbatim and sorted
into a JSON field; on top come structured specs per image family (style DNA of the
references in neutral words, camera, light, palette, layout zones), an anatomy library
for every object the scene names (real sizes, parts, typical generator errors), hard
constraints, negatives and a self-check.

Output (gemini-json/):
  prompts/<name>.json   pretty JSON, one file per job
  lose/<lot>.md         one file per lot, each job as ONE line (lead sentence + minified JSON)
  00-START.md           start file with order, file table and check list

Usage: python3 -I json_prompts.py <paket_dir>
"""
import csv
import json
import re
import sys
from collections import OrderedDict, Counter
from pathlib import Path

paket = Path(sys.argv[1])
out = paket / "gemini-json"
(out / "prompts").mkdir(parents=True, exist_ok=True)
(out / "lose").mkdir(parents=True, exist_ok=True)

LEAD = ("Generate exactly one image from the following JSON image specification. Follow every field; "
        "where fields conflict, follow priority_order. Answer with the image only, no text.")

# ---------------------------------------------------------------- families
FAMILIES = [
    ("H", "Photorealistic architectural photograph at blue hour"),
    ("AZ", "Refined hand-drawn catalogue product illustration"),
    ("AR", "Photorealistic studio product render"),
    ("K", "Photorealistic e-commerce packshot"),
    ("F", "Photorealistic studio photograph of a generic"),
    ("S", "Photorealistic close-up product photo in its place of use"),
    ("T", "Photorealistic material photograph"),
]
PHOTO = {"H", "K", "F", "S", "T"}

FAM_SPEC = {
    "H": {
        "family_name": "hero photograph at blue hour",
        "intended_use": "full-width page hero of a locksmith and security web shop; a white headline and a button are overlaid later in the empty zone",
        "style_dna": {
            "genre": "architectural entrance photography for a premium home-security brand",
            "mood": "calm, safe, premium, a quiet evening at home",
            "look": [
                "low-key image: most of the frame is very dark blue-anthracite",
                "exactly one warm practical light source as the only warm accent",
                "cool, dim blue-hour ambient light on all other surfaces",
                "matte, finely textured surfaces: render, stone, clinker, concrete",
                "metal hardware catches small, believable highlights from the warm light",
            ],
        },
        "camera_spec": {
            "body": "full-frame camera on a tripod, long exposure at dusk",
            "lens": "35 mm rectilinear (no fisheye, no wide-angle bulge)",
            "aperture": "f/8 to f/11, deep focus from front to back",
            "iso": "100, clean image",
            "height": "eye level, about 1.6 m",
            "perspective": "sensor parallel to the facade, all vertical lines exactly vertical (shift-lens look), no tilt",
        },
        "lighting_spec": {
            "ambient": "blue-hour sky light, very dim and cool (about 8000 K)",
            "key_light": "one warm practical light of about 2700 K, exactly the lamp the scene names",
            "falloff": "the warm light falls off naturally across wall and door; a soft cone, not a hard beam",
            "highlights": "no clipped highlights; the lamp itself may be bright but small",
            "forbidden": ["sun", "moon", "stars", "a second warm lamp", "neon", "volumetric light rays", "lens flare"],
        },
        "background_spec": "dark, smooth, finely textured wall surfaces around the subject; nothing at all in the empty text zone",
        "color_palette": [
            {"name": "night blue-anthracite", "approx_hex": "#141D29", "use": "empty text zone and dominant surfaces"},
            {"name": "dark graphite", "approx_hex": "#1F2630", "use": "floor, recess, shadows"},
            {"name": "warm lamp light", "approx_hex": "#F2B36B", "use": "only the practical light and its reflections"},
            {"name": "brushed stainless steel", "approx_hex": "#9EA3A8", "use": "hardware highlights"},
        ],
        "series_consistency": "all hero images share the same dusk world: very dark blue-anthracite surfaces, one warm 2700 K light, calm architecture, no people",
        "do_not_add": ["people or silhouettes", "house numbers", "door bells with name plates", "cars unless the scene names one",
                       "olive trees", "ribbed glass side panels", "wall lamps unless the scene names one", "snow, rain or puddles",
                       "seasonal decoration", "graffiti or posters"],
    },
    "AZ": {
        "family_name": "catalogue drawing (task tile)",
        "intended_use": "square tile image on a white card in the shop's task grid; the object must read clearly at 160 px",
        "style_dna": {
            "genre": "refined technical catalogue illustration as in premium hardware catalogues",
            "technique": [
                "fine dark-grey ink contour lines with a calm, even line weight; outer contour slightly heavier",
                "pencil hatching only in the shadow areas, parallel and calm",
                "soft grey watercolour wash in two or three tonal values",
                "highlights on metal are the untouched white paper",
                "hand-made feel, but precise like a technical draughtsman",
            ],
            "colour": "almost monochrome warm grey and silver; only when the scene names an accent colour does that one small part carry it as a soft watercolour wash",
        },
        "camera_spec": {
            "view": "three-quarter view from the upper left at about 30 degrees, object turned slightly to the right",
            "perspective": "gentle, natural foreshortening like a long lens; no wide-angle distortion",
        },
        "lighting_spec": {
            "implied_light": "imagined light from the upper left; hatching and wash on the lower right sides",
            "consistency": "the same light direction on every object in the drawing",
        },
        "background_spec": "pure white paper (#FFFFFF), no visible paper texture, no border, only a soft grey contact shadow directly beneath",
        "color_palette": [
            {"name": "white paper", "approx_hex": "#FFFFFF", "use": "background and metal highlights"},
            {"name": "ink grey", "approx_hex": "#3A3F45", "use": "contours"},
            {"name": "silver wash", "approx_hex": "#B9BEC4", "use": "metal surfaces"},
            {"name": "soft shadow grey", "approx_hex": "#D6D9DC", "use": "contact shadow"},
        ],
        "series_consistency": "all tile drawings share the same pen, the same hatching, the same viewing angle and the same fill of about 90 percent",
        "do_not_add": ["labels, dimension lines, arrows, part numbers", "frames or borders", "a signature", "any colour except the named accent",
                       "background scenery", "a drop shadow offset to one side", "vector-flat or 3D-render look"],
    },
    "AR": {
        "family_name": "studio product render (task tile)",
        "intended_use": "square tile image on a white card in the shop's task grid; the object must read clearly at 160 px",
        "style_dna": {
            "genre": "premium photoreal product render as in hardware manufacturers' catalogues",
            "look": [
                "physically correct materials: brushed nickel, satin chrome, satin brass, matte black plastic",
                "large, soft studio reflections that follow the shape of the object",
                "crisp micro detail on edges and machined surfaces",
            ],
        },
        "camera_spec": {
            "view": "three-quarter view from the upper left at about 30 degrees, object turned slightly to the right",
            "lens": "about 100 mm equivalent, no distortion",
            "focus": "everything sharp from front to back",
        },
        "lighting_spec": {
            "key_light": "large softbox from the upper left",
            "fill_light": "gentle fill from the right",
            "rim": "a faint rim light to separate the object from the white",
            "shadow": "soft neutral-grey contact shadow directly beneath, no hard cast shadow",
        },
        "background_spec": "pure white seamless (#FFFFFF), no horizon line, no gradient",
        "color_palette": [
            {"name": "white", "approx_hex": "#FFFFFF", "use": "background"},
            {"name": "nickel", "approx_hex": "#B8BCC0", "use": "metal"},
            {"name": "satin brass", "approx_hex": "#C8A96A", "use": "only where the scene names brass"},
            {"name": "matte black", "approx_hex": "#1E1F21", "use": "plastic parts"},
        ],
        "series_consistency": "all tile renders share the same light set-up, the same viewing angle and the same fill of about 90 percent",
        "do_not_add": ["labels, dimension lines, arrows", "frames", "background props", "coloured backgrounds", "glossy mirror floor"],
    },
    "K": {
        "family_name": "e-commerce packshot",
        "intended_use": "product image on product cards and product pages of the web shop, cut out on white",
        "style_dna": {
            "genre": "e-commerce packshot as in premium German hardware online shops",
            "look": [
                "product cut out on pure white, sharp from front to back",
                "neutral, true colours; metal looks like real metal",
                "centred, calm, nothing but the product",
            ],
        },
        "camera_spec": {
            "lens": "100 mm macro, no distortion",
            "aperture": "f/11 to f/16 with a focus-stacked look: everything sharp",
            "view": "as the scene states; otherwise frontal or slight three-quarter",
        },
        "lighting_spec": {
            "set_up": "even soft studio light from above and both sides",
            "white_balance": "neutral 5000 K",
            "background_exposure": "background exposed to pure white #FFFFFF",
            "shadow": "no shadow, no reflection",
        },
        "background_spec": "pure white #FFFFFF everywhere, clean edges for a cut-out, no floor line",
        "color_palette": [
            {"name": "white", "approx_hex": "#FFFFFF", "use": "background"},
            {"name": "nickel", "approx_hex": "#B8BCC0", "use": "metal"},
            {"name": "black plastic", "approx_hex": "#1E1F21", "use": "plastic parts"},
        ],
        "series_consistency": "all packshots share pure white, the same neutral light and a fill of about 80 percent",
        "do_not_add": ["packaging, boxes, labels", "price tags", "props or hands", "glossy floor reflections", "coloured backgrounds"],
    },
    "F": {
        "family_name": "generic vehicle studio photograph",
        "intended_use": "tile image in the vehicle selection of the car-key area; it stands for a vehicle type, not for a real model",
        "style_dna": {
            "genre": "studio vehicle photograph for a catalogue, of an invented, unbranded design",
            "look": [
                "calm, generic, timeless design that no one can assign to a manufacturer",
                "true paint with soft studio reflections",
                "isolated on white with a soft floor shadow",
            ],
        },
        "camera_spec": {
            "view": "three-quarter front view from slightly above, as the scene states",
            "lens": "70 to 85 mm, no distortion",
            "aperture": "f/11, the whole vehicle sharp",
        },
        "lighting_spec": {
            "set_up": "large overhead softbox and two side strip lights",
            "white_balance": "neutral 5500 K",
            "shadow": "soft floor shadow under the vehicle",
        },
        "background_spec": "pure white seamless with a soft floor shadow only",
        "color_palette": [
            {"name": "white", "approx_hex": "#FFFFFF", "use": "background"},
            {"name": "neutral grey shadow", "approx_hex": "#E3E5E7", "use": "floor shadow"},
        ],
        "series_consistency": "all vehicle images share the same view, the same white studio and the same fill of about 80 percent of the width",
        "vehicle_rules": [
            "invented design: no characteristic grille, headlight graphic or silhouette of a real manufacturer",
            "no badges, emblems, lettering or license plates; the plate area is a smooth plain surface",
            "correct number of wheels for the vehicle type, all rims identical, tyres without sidewall lettering",
            "symmetric body, consistent panel gaps, mirrors on both sides where the type has them",
            "no driver and no rider",
        ],
        "do_not_add": ["driver or rider", "plates or dealer stickers", "road or scenery", "reflections of a studio crew"],
    },
    "S": {
        "family_name": "product at its place of use",
        "intended_use": "content image in guides, service pages and product pages; often cropped to 4:3, 3:2 or 16:9",
        "style_dna": {
            "genre": "bright product-in-use photography as in premium lock and security brands",
            "look": [
                "one product at its real place of use, close and sharp",
                "friendly, tidy, modern German home, office or workshop",
                "white, light grey, natural oak, a small touch of green",
                "high-key but with gentle modelling shadows",
            ],
        },
        "camera_spec": {
            "body": "full-frame camera",
            "lens": "50 to 85 mm",
            "aperture": "f/2.8 to f/4, focus on the main subject",
            "background_blur": "soft natural blur, no artificial bokeh balls",
            "height_and_angle": "as the scene states",
        },
        "lighting_spec": {
            "key_light": "soft natural window daylight from the left",
            "white_balance": "neutral-warm 5200 K",
            "shadows": "soft, falling to the right, never harsh",
            "forbidden": ["flash look", "coloured light", "spotlights"],
        },
        "background_spec": "tidy modern interior in white, light grey and natural oak with a small green plant, softly blurred, no readable details",
        "color_palette": [
            {"name": "warm white", "approx_hex": "#F7F7F5", "use": "walls, doors"},
            {"name": "light grey", "approx_hex": "#D9DCDF", "use": "surfaces"},
            {"name": "natural oak", "approx_hex": "#C9A27A", "use": "floors, tables"},
            {"name": "plant green", "approx_hex": "#6E8B5A", "use": "one small plant, out of focus"},
            {"name": "nickel", "approx_hex": "#B8BCC0", "use": "hardware"},
        ],
        "series_consistency": "all scene images share the same bright interior world, the same window light from the left and the same calm palette",
        "do_not_add": ["people or faces (hands only where the scene asks)", "pets", "clutter or cables", "readable papers, books, posters or screens",
                       "clocks with numerals", "branded products", "extra keys, cylinders or tools beyond the scene"],
    },
    "T": {
        "family_name": "material surface",
        "intended_use": "background surface of dark bands on the website, used with object-fit cover and a colour overlay",
        "style_dna": {
            "genre": "material photograph of a wall surface",
            "look": ["seamless, calm, even", "texture only just visible", "true dark colours"],
        },
        "camera_spec": {"view": "perpendicular to the wall", "lens": "50 mm", "aperture": "f/8, everything sharp"},
        "lighting_spec": {"key_light": "soft, even light from the upper left that grazes the grain very gently", "forbidden": ["light spots", "vignette"]},
        "background_spec": "the whole frame is the wall surface",
        "color_palette": [
            {"name": "night blue-anthracite", "approx_hex": "#141D29", "use": "whole surface"},
            {"name": "slightly lighter grain", "approx_hex": "#1B2533", "use": "fine texture"},
        ],
        "series_consistency": "matches the dark text zone of the hero images",
        "do_not_add": ["objects", "joints or edges", "stains or cracks", "light spots", "vignette"],
    },
}

REALISM = {
    "optics": "real lens rendering: subtle vignetting, natural depth-of-field falloff, no artificial bokeh shapes",
    "surfaces": "visible micro-texture: fine brushing lines and tiny machining marks on metal, grain on wood, grain on plaster or stone",
    "imperfections": "small and subtle only: faint dust, faint fingerprints on polished metal in scene images; no dirt and no damage unless the scene names it",
    "noise": "fine natural sensor grain, a little stronger only in the deepest shadows",
    "avoid_generator_artifacts": ["waxy or plastic sheen", "over-sharpened halos", "perfectly uniform gradients", "melted or merged small parts",
                                  "repeated identical texture patches", "reflections that do not match the surroundings"],
}

# ---------------------------------------------------------------- anatomy
def A(name, match, anatomy, size, errors, exclude=None):
    return {"name": name, "match": re.compile(match, re.I), "exclude": re.compile(exclude, re.I) if exclude else None,
            "anatomy": anatomy, "size": size, "errors": errors}

EURO = ("cross-section is the European profile: a round upper body about 17 mm in diameter merging into a narrower lower web "
        "about 10 mm wide, total height about 33 mm, like a keyhole silhouette")
LIB = [
    A("euro profile double cylinder", r"double cylinder|euro-profile (double )?cylinder|profile cylinder",
      [EURO,
       "two cylinder halves; in the middle of the length a rotating cam (a small flat lobe) sits in a gap",
       "a threaded fixing hole for the forend screw passes through the lower web directly below the cam",
       "each end face shows one keyway: a narrow vertical slot with a wavy profile, centred in the round upper part, never in the web",
       "end faces flat with a slightly chamfered edge; the same finish along the whole body",
       "when installed in a door, only the end face with the keyway is visible, flush with the escutcheon or protruding a few millimetres; body and cam stay hidden inside the door"],
      "typical length 60 to 70 mm, height 33 mm",
      ["round tube without the web", "keyway horizontal or in the web", "cam at the end instead of in the middle", "two cams",
       "numbers or brand stamped on the face"]),
    A("euro profile half cylinder", r"half cylinder",
      [EURO, "only ONE end face with a keyway; the other end is closed and carries the cam directly at that end",
       "fixing hole through the web near the cam"],
      "length about 40 mm, height 33 mm", ["keyways on both ends", "cam in the middle"]),
    A("knob cylinder (thumb turn)", r"knob cylinder|thumb[- ]?turn",
      [EURO, "one end face with a keyway; the other end carries a round or oval knob about 30 mm in diameter, fixed on the cylinder axis",
       "cam in the middle of the length, as with a double cylinder"],
      "length about 60 to 70 mm plus the knob", ["knob on both ends", "keyway in the knob"]),
    A("electronic cylinder", r"electronic (knob )?(lock|cylinder)|digital cylinder|smart lock",
      [EURO, "on the outside a round knob about 30 to 35 mm in diameter that contains the electronics, without a keyway",
       "subtle seam lines and at most one tiny status light"],
      "length about 60 to 70 mm plus the knob", ["display with characters", "keyway in the electronic knob"]),
    A("cylinder key", r"\bkeys?\b",
      ["flat key in nickel silver or brass: a bow (head) with a round hole, a shoulder (stop) where bow and blade meet, and ONE straight blade",
       "a standard key has 5 or 6 V-shaped cuts of different depths along ONE edge only, the other edge is straight",
       "long milled grooves run along both flat faces of the blade (the profile); the blade tip is slightly pointed",
       "a reversible or dimple key (only if the scene says so) has a symmetric blade with round dimples on the flat faces and no edge cuts",
       "blade about 2 mm thick and 8 to 9 mm wide, never twisted or bent",
       "identical keys have exactly the same cut pattern",
       "bow plain and smooth, without stamped numbers or logos"],
      "total length about 50 to 60 mm, blade about 30 mm",
      ["two blades on one key", "cuts on both edges of a standard key", "blade wider than the bow", "saw teeth or old bit-key wards",
       "keys merging into each other or into the surface"]),
    A("small flat key (letterbox or furniture)", r"furniture keys?|letterbox keys?|mailbox keys?|small flat keys?|flat keys?",
      ["small flat key with a simple bow and a short thin blade with a few simple cuts", "plain metal, no markings"],
      "total length about 35 to 45 mm", ["as large as a house key", "car-key features"]),
    A("flip remote car key", r"flip|folding (car )?key|switchblade",
      ["plastic housing in black or anthracite, ergonomic, with 2 or 3 rubber buttons on the top face, plain without any symbols",
       "a metal key blade attached by a pivot at one end of the housing; folded out it extends straight in line with the housing, folded in it lies in a groove of the housing",
       "a car-type blade: a laser-cut blade with a wavy track milled into the flat faces, or a classic edge-cut blade",
       "a small release button on the side near the pivot and an eyelet for a key ring at the other end"],
      "housing about 60 to 70 mm, blade about 40 mm",
      ["blade folded out at an angle", "a blade on both ends", "buttons with lock or unlock symbols or letters", "emblem on the housing"]),
    A("car key with fixed blade or opened shell", r"(?<!flip )remote (car )?keys?|(?<!flip remote )car keys?|mechanical (car )?keys?|shell halves|circuit board",
      ["a car key with a fixed blade: plastic head (with plain buttons only if the scene says remote) and a metal blade that sticks straight out of the head and cannot fold",
       "an opened remote key: two plastic shell halves lying apart, a small dark green circuit board with tiny button contacts and no printed text, one plain silver coin cell without markings",
       "the blade stays attached to one shell half when the scene says so; nothing is broken"],
      "head about 35 to 45 mm, blade about 40 mm, coin cell about 20 mm", ["readable text on the board or battery", "a folding mechanism on a fixed-blade key"]),
    A("security camera or motion detector", r"security camera|dome camera|bullet|motion detector",
      ["dome camera: a flat round base with a dark tinted half-sphere dome; bullet camera: a short cylindrical housing with a sun shield on a wall bracket",
       "motion detector: a compact white wall box with a faceted white lens",
       "plain white or grey plastic, no brand, no lights, no symbols"],
      "camera about 10 to 20 cm, detector about 10 cm", ["logo", "red recording light", "cables hanging loose"]),
    A("access card", r"\bcards?\b",
      ["plain plastic card of credit-card size with rounded corners, completely blank: no print, no chip contacts, no numbers"],
      "85.6 x 54 mm", ["printed logo or numbers", "visible chip contacts"]),
    A("smartphone", r"smartphone|\bphone\b",
      ["slim smartphone in a plain dark case; the screen is dark or faces away; no user interface, no logo"],
      "about 15 x 7 cm", ["readable screen", "brand logo"]),
    A("keyless smart key fob", r"smart key|keyless|key fob",
      ["compact fob, oval or rounded rectangle, black plastic, optionally with a satin metal frame",
       "2 to 4 flush or slightly raised buttons, plain without symbols",
       "no visible blade (the emergency blade is hidden inside) unless the scene says it is pulled out",
       "a small loop or eyelet for a key ring"],
      "about 60 to 75 mm long", ["emblem", "screen", "a blade sticking out without reason"]),
    A("transponder chip", r"transponder",
      ["either a clear glass capsule about 3 x 12 mm with a fine copper coil visible inside, or a small black or grey wedge chip about 6 x 8 mm",
       "never larger than a fingernail, no markings",
       "next to a car key it is much smaller than the key housing"],
      "3 to 12 mm", ["chip as large as a key", "circuit board with printed text"]),
    A("door lever handle", r"lever handle|door handle|(?<!opening )\blever\b",
      ["a horizontal grip about 120 to 140 mm long on a square spindle through a round rose or a long escutcheon",
       "at rest the lever is exactly horizontal and points away from the door edge, towards the hinge side",
       "the profile cylinder sits directly BELOW the lever on the same vertical axis (72 mm centre distance, on many front doors 92 mm)"],
      "grip about 120 to 140 mm", ["cylinder above the handle", "handle pointing out over the door edge", "two handles on one side"]),
    A("escutcheon or rose", r"escutcheon|\brose\b|long plate|door plate",
      ["a long narrow plate, or two round roses: the spindle hole for the lever at the top, the cylinder cut-out in European profile outline at the bottom",
       "screw heads hidden or flush",
       "the cylinder face sits flush or protrudes only a few millimetres"],
      "long plate about 240 x 40 mm, rose about 50 mm", ["round cylinder hole", "cylinder sticking out far"]),
    A("mortise lock and forend", r"mortise lock|forend|dead ?bolt|latch",
      ["the lock body is hidden inside the door leaf; on the narrow door edge only the forend is visible: a vertical metal strip about 20 to 24 mm wide",
       "on the forend the angled latch bolt sits above the rectangular dead bolt",
       "the cylinder sits in the lock below the handle spindle and is not visible on the door edge"],
      "forend about 20 to 24 mm wide", ["lock box mounted on the door surface", "bolts on the hinge side"]),
    A("letterbox", r"(letterbox|mailbox|letter box)(?!\s+keys?)",
      ["wall- or post-mounted letterbox in powder-coated metal, rectangular",
       "a mail slot with a flap at the top front or on top",
       "a removal door with a small round cam lock (face about 19 mm, one small keyway) near the top edge of the door",
       "the name-plate area is blank or absent: no names, no numbers"],
      "about 30 to 40 cm wide", ["readable name plate", "house number", "advertising stickers"]),
    A("key ring", r"split ring|key ?ring|on a (small )?ring|\bring of\b",
      ["polished steel split ring of double-coiled flat wire",
       "keys hang through the hole in their bows; when hanging they fan downwards with gravity"],
      "about 25 to 30 mm in diameter", ["keys passing through the ring without a bow hole", "ring merging into a key"]),
    A("blank tag", r"\btags?\b",
      ["completely blank: no writing, no numbers, no symbols", "attached by a short string or a small ring through its hole"],
      "about 30 to 40 mm", ["handwriting or numbers on the tag"]),
    A("key cabinet", r"key cabinet|key box|key safe",
      ["shallow wall cabinet with a hinged door; inside, rows of small hooks; keys hang on hooks with blank light tags",
       "the cabinet door has a small cam lock"],
      "about 30 to 40 cm wide", ["numbered hooks", "readable tags"]),
    A("padlock", r"padlock",
      ["U-shaped steel shackle, one end fixed and one end locking into the body", "solid brass or steel body with the keyway at the bottom face",
       "no embossing"], "body about 40 to 50 mm wide", ["shackle not connected", "brand embossing"]),
    A("overhead door closer", r"door closer",
      ["rectangular closer body on the top of the door leaf, linked to the frame by a two-part scissor arm or a slide rail"],
      "body about 25 cm long", ["arm floating unconnected"]),
    A("panic bar", r"panic bar|push bar",
      ["horizontal push bar across the inside of the door at about hip height, mounted on two end housings"],
      "nearly the door width", ["bar on the outside of the door"]),
    A("keypad or access reader", r"keypad|code lock|access reader|\breader\b|fingerprint",
      ["slim wall-mounted unit, rounded rectangle, matte black or brushed metal",
       "keys without printed digits or symbols: blank keys or a smooth touch surface without visible characters",
       "at most one small status LED glowing softly",
       "mounted at about 1.0 to 1.2 m height beside the door frame"],
      "about 120 x 80 mm", ["digits or letters on keys", "display with text"]),
    A("window handle", r"window handle",
      ["handle on a small rectangular rose; pointing straight down means closed, horizontal means open",
       "optionally a small lockable cylinder in the handle base"],
      "about 120 mm", ["handle pointing up when the scene says closed"]),
    A("car door handle", r"car door|door skin",
      ["a flush exterior car door handle set into the painted door skin, aligned with the body surface",
       "no keyhole and no cap unless the scene names one; a touch sensor area is a slightly recessed, smooth matte field"],
      "handle about 18 to 20 cm long", ["house door lever on a car", "emblem or lettering"]),
    A("generic car", r"\bcars?\b(?![\s-]+(keys?|key fobs?|transponder|door))|hatchback|saloon|estate car|\bsuv\b|\bvan\b",
      ["invented, generic design that does not resemble any manufacturer or model",
       "no badges, emblems, lettering or license plates; the plate area is a smooth plain surface",
       "four wheels with identical rims, two side mirrors, consistent panel gaps, door handles where the doors are"],
      "real car proportions", ["brand-typical grille", "readable plate", "five wheels or mismatched rims"]),
    A("generic two-wheeler or mobility vehicle", r"motorcycle|scooter|bicycle|e-bike|moped",
      ["invented, generic design without badges or lettering", "correct number of wheels for the type, both wheels round with the same diameter where usual",
       "plausible frame, handlebar, seat and lights"], "real proportions", ["extra wheels", "brand logos on tank or frame"]),
    A("diagnostic or programming device", r"diagnostic|programming (device|tool)|\btablets?\b|laptop",
      ["handheld diagnostic or programming tool or tablet with a rugged rubber bumper",
       "the screen is dark or shows only abstract coloured bars: never letters, numbers or icons",
       "if the scene says so, a cable leads to the 16-pin trapezoid diagnostic socket under the dashboard"],
      "about 20 to 25 cm", ["readable user interface", "brand logo"]),
    A("key-cutting machine", r"key[- ]cutting|key copying|duplicat",
      ["bench key-cutting machine: two small vices on a sliding carriage, a tracer guide on one side and a rotating cutting wheel on the other",
       "the original key in one vice, the blank in the other, aligned in parallel",
       "a few fine bright metal shavings below the cutter"],
      "about 30 cm wide", ["cutter touching the wrong key", "keys clamped at an angle to each other"]),
    A("key blank", r"key blanks?|blank keys?|uncut blanks?",
      ["uncut key blank: the same profile grooves as a key but a straight top edge without any cuts"],
      "about 50 to 60 mm", ["cuts on a blank"]),
    A("mailing envelope or parcel", r"envelope|parcel|shipping box|\bpackage\b",
      ["padded mailing envelope or small shipping box, plain kraft or white", "no address, no labels, no stamps, no barcode"],
      "envelope about 18 x 26 cm", ["address or barcode", "postal logos"]),
    A("hands", r"\bhands?\b|\bfingers?\b",
      ["adult hands cropped at the wrist, natural proportions, exactly five fingers on each hand, relaxed pose",
       "natural neutral skin, clean short nails, no rings, no tattoos, no watch",
       "the hands hold or touch only what the scene names"],
      "real proportions", ["six or four fingers", "merged fingers", "a third hand"]),
    A("door", r"\bdoors?\b",
      ["a door leaf in a frame, hinges on one vertical side, hardware on the opposite lock side",
       "on the lock side: lever handle or pull bar above, profile cylinder below on the same vertical axis"],
      "German standard door about 2 m high", ["hinges and handle on the same side", "cylinder above the handle"]),
    A("paper, plan, notebook or folder", r"\bplan\b|notebook|folder|printed|sheets? of paper|\bpapers\b|document",
      ["no readable text, letters or numbers: only abstract thin lines, blank pages or closed covers"],
      "real size", ["readable words", "numbers or dimension figures"]),
    A("measuring tool", r"folding rule|\bruler\b|tape measure",
      ["only tick marks, no numbers", "light wood or plain metal"], "real size", ["numbers on the scale"]),
]
CAR_PHRASES = re.compile(r"(flip remote car keys?|car keys?|smart key fobs?|smart keys?|key fobs?|keyless|remote keys?|folding keys?|"
                         r"key cabinets?|key safes?|key box(es)?|key ?rings?|key tags?|key[- ]cutting machines?|key blanks?|blank keys?|"
                         r"keyways?|key holders?|key hooks?|furniture keys?|letterbox keys?|mailbox keys?|small flat keys?|flat keys?)", re.I)


NEG = re.compile(r"\b(no|without|nor|never)\b(\s+(any|a|an|the|visible|printed))?(\s+[\w'-]+){1,2}", re.I)
CAR_DOOR = re.compile(r"(\w+-door|driver's door|passenger door|car door|rear door|door gap|door mirror)", re.I)
CAR_CTX = re.compile(r"flip|remote|car keys?|smart key|key fob|keyless", re.I)
HOUSE_KEY = re.compile(r"\b(house|cylinder|door|nickel|brass|apartment|spare|reversible|dimple|identical|system|master|copied|duplicate|worn|flat|furniture|letterbox|mailbox)\s+(\w+\s+)?keys?\b", re.I)


def anatomy_for(scene):
    scene = NEG.sub(" ", scene)
    found = []
    for e in LIB:
        text = scene
        if e["name"] == "door":
            text = CAR_DOOR.sub(" ", scene)
        if e["name"] == "cylinder key":
            if CAR_CTX.search(scene):
                text = "key" if HOUSE_KEY.search(scene) else ""
            else:
                text = CAR_PHRASES.sub(" ", text)
        if e["match"].search(text):
            found.append(OrderedDict([("object", e["name"]), ("anatomy", e["anatomy"]),
                                      ("real_size", e["size"]), ("typical_errors_to_avoid", e["errors"])]))
    # only one cylinder type entry: drop the generic double cylinder when a more specific one matched
    names = [f["object"] for f in found]
    if re.search(r"\bcars?\b(?![\s-]+keys?)|vehicle", scene, re.I) and not re.search(r"(front|house|apartment|entrance|interior|office|room) doors?", scene, re.I):
        found = [f for f in found if f["object"] not in ("door", "door lever handle", "escutcheon or rose", "mortise lock and forend")]
        names = [f["object"] for f in found]
    if re.search(r"\bmodel\b", scene, re.I):
        found = [f for f in found if f["object"] != "door"]
        names = [f["object"] for f in found]
    if "electronic cylinder" in names:
        found = [f for f in found if f["object"] != "knob cylinder (thumb turn)"]
    if "small flat key (letterbox or furniture)" in names and not re.search(r"(house|cylinder|door|apartment) keys?", scene, re.I):
        found = [f for f in found if f["object"] != "cylinder key"]
    names = [f["object"] for f in found]
    if any(n in names for n in ("euro profile half cylinder", "knob cylinder (thumb turn)", "electronic cylinder")) \
            and "euro profile double cylinder" in names and not re.search(r"double cylinder|profile cylinder", scene, re.I):
        found = [f for f in found if f["object"] != "euro profile double cylinder"]
    return found


# ---------------------------------------------------------------- sentence handling
SPLIT = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9])")
CATS = OrderedDict([
    ("composition", r"fill|frame|third|percent|centred|centered|negative space|sits low|occupies|crop|margin|calm and uncluttered"),
    ("camera", r"\bview\b|lens|angle|eye level|depth of field|focus|camera|three-quarter"),
    ("lighting", r"light|\blit\b|\d{4} K|softbox|exposure|dusk|dynamic range|low-key|high-key"),
    ("background", r"background|backdrop|paper|seamless|isolated"),
    ("materials", r"material|metal|monochrome|colou?r|nickel|chrome|brass"),
])


def classify(s):
    best, score = "style", 0
    for k, pat in CATS.items():
        n = len(re.findall(pat, s, re.I))
        if n > score:
            best, score = k, n
    return best


def build(job):
    text = job["prompt"]
    fam = start = None
    for f, st in FAMILIES:
        i = text.find(st)
        if i >= 0:
            fam, start = f, i
            break
    assert fam, job["name"]
    scene_txt = text[:start].strip()
    rest = SPLIT.split(text[start:].strip())
    scene = SPLIT.split(scene_txt)

    fam_sent, glob = [], {"hardware": [], "quality": [], "realism": [], "negative": [], "avoid": [], "format": [], "people": [], "composition": []}
    for s in rest:
        if re.match(r"(Mechanically plausible|Profile cylinders show|No impossible shapes)", s):
            glob["hardware"].append(s)
        elif s.startswith("Premium commercial"):
            glob["quality"].append(s)
        elif s.startswith("It must look like a genuine") or s.startswith("it must look like a genuine"):
            glob["realism"].append(s)
        elif s.startswith("Absolutely no text") or s.startswith("No recognizable human faces") or re.match(r"No badges", s):
            glob["negative"].append(s)
        elif s.startswith("Avoid:"):
            glob["avoid"] += [x.strip(" .") for x in s[len("Avoid:"):].split(",") if x.strip(" .")]
        elif re.search(r"aspect ratio \d+:\d+\.?$", s):
            glob["format"].append(s)
        elif s.startswith("No people") or s.startswith("No people;"):
            glob["people"].append(s)
        elif s.startswith("One clear subject"):
            glob["composition"].append(s)
        else:
            fam_sent.append(s)
    # realism sentence may be glued to the family sentence list for T; move it
    for s in list(fam_sent):
        if "it must look like a genuine" in s.lower():
            glob["realism"].append(s)

    by_cat = OrderedDict((k, []) for k in ["style", "composition", "camera", "lighting", "background", "materials"])
    for s in fam_sent:
        by_cat[classify(s)].append(s)
    by_cat["composition"] += glob["composition"]

    spec = FAM_SPEC[fam if fam != "T" else "T"]
    ar = job["aspect"]
    mobile = ar == "9:16"
    orientation = {"1:1": "square", "21:9": "wide panoramic landscape", "16:9": "landscape", "4:3": "landscape",
                   "3:2": "landscape", "9:16": "vertical portrait"}[ar]

    d = OrderedDict()
    d["format_version"] = "sm24-json-1"
    d["instruction"] = ("Create exactly one image that matches this specification. The scene and its object counts are binding; "
                        "add nothing that is not described. If any field conflicts, follow priority_order.")
    d["priority_order"] = ["output", "hard_constraints", "negative", "scene", "objects_anatomy", "composition", "camera",
                           "lighting", "style", "realism" if fam in PHOTO else "style_technique"]
    d["image_id"] = job["name"]
    d["output"] = OrderedDict([
        ("aspect_ratio", ar), ("orientation", orientation), ("number_of_images", 1),
        ("full_bleed", "the image fills the whole canvas: no borders, no frames, no letterboxing, no collage, no split screen"),
        ("verbatim", job["format_sentence"] or (glob["format"][0] if glob["format"] else "")),
    ])
    d["intended_use"] = spec["intended_use"]
    d["scene"] = OrderedDict([
        ("summary", scene[0] if scene else ""),
        ("details_verbatim", scene),
        ("binding_rule", "Everything named here appears exactly as described, with exactly the stated number of each object; "
                         "nothing else appears in the image."),
    ])
    anat = anatomy_for(scene_txt)
    d["objects_anatomy"] = OrderedDict([
        ("note", "Reference anatomy only for objects that scene.details_verbatim names. Never add an object because it is listed here. If the scene says an object is outside the frame, hidden or absent, it stays out of the image."),
        ("objects", anat),
    ])
    d["style"] = OrderedDict([("family", spec["family_name"]), ("dna", spec["style_dna"]), ("verbatim", by_cat["style"] + by_cat["materials"])])
    d["composition"] = OrderedDict([("verbatim", by_cat["composition"])])
    if fam == "H":
        d["composition"]["layout_zones"] = (
            OrderedDict([("text_zone", "upper 65 percent of the height: completely empty, very dark, finely textured, no objects, no light spots"),
                         ("subject_zone", "between about 66 and 92 percent of the image height"),
                         ("floor_strip", "the bottom 8 percent: a narrow, calm, dark floor strip")])
            if mobile else
            OrderedDict([("text_zone", "left 55 to 60 percent of the width: completely empty, very dark, finely textured, no objects, no light spots"),
                         ("subject_zone", "right third of the width"),
                         ("horizon", "subject group roughly centred vertically, nothing cut off at the top")]))
    d["camera"] = OrderedDict([("spec", spec["camera_spec"]), ("verbatim", by_cat["camera"])])
    d["lighting"] = OrderedDict([("spec", spec["lighting_spec"]), ("verbatim", by_cat["lighting"])])
    d["background"] = OrderedDict([("spec", spec["background_spec"]), ("verbatim", by_cat["background"])])
    pal = list(spec["color_palette"])
    if fam in ("AZ", "AR"):
        if re.search(r"\borange\b", scene_txt, re.I):
            pal.append({"name": "accent orange", "approx_hex": "#C04606", "use": "only the one part the scene names"})
        if re.search(r"\bblue\b", scene_txt, re.I):
            pal.append({"name": "accent blue", "approx_hex": "#123780", "use": "only the one part the scene names"})
    d["color_palette"] = pal
    if fam == "F":
        d["vehicle_rules"] = spec["vehicle_rules"]
    if fam in PHOTO:
        d["realism"] = OrderedDict([("verbatim", glob["realism"]), ("details", REALISM)])
    d["series_consistency"] = spec["series_consistency"]
    hc = [
        "Exactly the objects and counts of scene.details_verbatim; count every object before finishing.",
        "Every object rests on a surface, hangs from a hook or ring, or is mounted; nothing floats. Contact shadows where objects touch.",
        "Real-world scale between objects as given in objects_anatomy.real_size.",
        "No text of any kind anywhere: not on tags, screens, buttons, rulers, papers, packaging, walls or products.",
        "No brand: no logo, emblem or recognisable product design of a real manufacturer.",
        "No people. Hands only where the scene asks for them.",
        "One single image in the exact aspect ratio of output.aspect_ratio.",
    ]
    hc[2:2] = glob["hardware"]
    d["hard_constraints"] = hc
    d["negative"] = OrderedDict([
        ("verbatim", glob["negative"] + glob["people"]),
        ("avoid", glob["avoid"]),
        ("do_not_add", spec["do_not_add"]),
    ])
    d["quality"] = glob["quality"]
    checks = [
        f"Is the image exactly {ar} ({orientation}) and a single image without borders?",
        "Does every object of the scene appear, in exactly the stated number, and nothing else?",
        "Is there no letter, digit, symbol, logo or emblem anywhere, including tiny ones?",
        "Is every key, cylinder, handle and lock mechanically correct as in objects_anatomy?",
        "Do sizes between objects match real life?",
    ]
    if fam == "H":
        checks.append("Is the text zone completely empty and dark, with exactly one warm light source?")
    if fam in ("AZ", "AR", "K", "F"):
        checks.append("Is the background pure white and does the subject fill the stated share of the frame?")
    if fam == "S":
        checks.append("Does the light come softly from the left, and is the background calm, bright and unreadable?")
    if fam in PHOTO:
        checks.append("Does it look like a real photograph from a professional camera, not like a waxy render?")
    d["self_check_before_output"] = OrderedDict([("rule", "Check every point; if one fails, correct the image before you show it."), ("checks", checks)])
    return d, fam, anat


# ---------------------------------------------------------------- collect jobs
rows = list(csv.DictReader(open(paket / "auftraege.csv", encoding="utf-8")))
jobs = OrderedDict()
for r in rows:
    name = Path(r["prompt_datei"]).stem
    if name in jobs:
        jobs[name]["rows"].append(r)
        continue
    txt = (paket / r["prompt_datei"]).read_text(encoding="utf-8").strip()
    fmt = SPLIT.split(txt)[-1]
    jobs[name] = {"name": name, "prompt": txt, "aspect": r["seitenverhaeltnis_soll"], "format_sentence": fmt, "rows": [r], "de": None}

de_text = (paket / "fusion" / "GEMINI-DESIGNELEMENTE.md").read_text(encoding="utf-8")
de_jobs = []
for sec in re.split(r"^## ", de_text, flags=re.M)[1:]:
    m = re.match(r"(DE-[A-Z0-9]+) · (.+)", sec)
    if not m:
        continue
    did, titel = m.group(1), m.group(2).strip()
    ziel = re.search(r"\*\*Zieldatei:\*\* `([^`]+)`", sec).group(1)
    alt = re.search(r"\*\*Alt-Text:\*\* (.+)", sec).group(1).strip()
    einsatz = re.search(r"\*\*Einsatz:\*\* (.+)", sec).group(1).strip()
    blocks = re.findall(r"```text\n(.+?)\n```", sec, flags=re.S)
    if did.startswith("DE-H"):
        variants = [("D", "21:9", blocks[0], ziel), ("M", "9:16", blocks[1], ziel.replace(".webp", "-mobil.webp"))]
    elif did == "DE-T1":
        variants = [("", "16:9", blocks[0], ziel)]
    else:
        variants = [("", "1:1", blocks[0], ziel)]
    for suf, ar, txt, z in variants:
        name = did + (f"-{suf}" if suf else "")
        txt = txt.strip()
        jobs[name] = {"name": name, "prompt": txt, "aspect": ar, "format_sentence": SPLIT.split(txt)[-1], "rows": [],
                      "de": {"titel": titel, "ziel": z, "alt": alt, "einsatz": einsatz}}
        de_jobs.append(name)

# ---------------------------------------------------------------- german metadata from 13, 14, 15
d13 = (paket / "13-BILDSPRACHE-STILBIBEL.md").read_text(encoding="utf-8").splitlines()
herkunft = {}
for l in d13:
    m = re.match(r"\| ([HAKFLCRB, ]+) · [^|]+\| [^|]+\| ([^|]+) \|", l)
    if m:
        for k in re.findall(r"[HAKFLCRB]", m.group(1)):
            herkunft.setdefault(k, m.group(2).strip())
abstand = {}
for l in d13:
    m = re.match(r"\| ([^|]+) \| ((?:[HAKFLCRB]\d\d(?:, )?)+) \| ([^|]+) \|", l)
    if m:
        for bid in re.findall(r"[HAKFLCRB]\d\d", m.group(2)):
            abstand[bid] = (m.group(1).strip(), m.group(3).strip())

pruef = {}
for doc in ["14-GEMINI-PROMPTS-TEIL-1.md", "15-GEMINI-PROMPTS-TEIL-2.md"]:
    t = (paket / doc).read_text(encoding="utf-8")
    for sec in re.split(r"^### ", t, flags=re.M)[1:]:
        m = re.match(r"([HAFKLCRB]\d\d) · ", sec)
        if not m or m.group(1) in pruef:
            continue
        pm = re.search(r"\*\*Prüfpunkte:\*\* (.+)", sec)
        if pm:
            pruef[m.group(1)] = pm.group(1).strip()

# ---------------------------------------------------------------- build all
stats = Counter()
lines_total = []
built = {}
for name, job in jobs.items():
    d, fam, anat = build(job)
    pretty = json.dumps(d, ensure_ascii=False, indent=2)
    (out / "prompts" / f"{name}.json").write_text(pretty + "\n", encoding="utf-8")
    one = LEAD + " " + json.dumps(d, ensure_ascii=False, separators=(",", ":"))
    assert "\n" not in one
    built[name] = (one, fam, len(pretty.splitlines()), [a["object"] for a in anat])
    stats[fam] += 1
    lines_total.append(len(pretty.splitlines()))

FAM_DE = {"H": "Hero", "AZ": "Zeichnung", "AR": "Render", "K": "Freisteller", "F": "Fahrzeug", "S": "Szene", "T": "Fläche"}
KOPF = ("Den Block im Codeblock **vollständig und unverändert** in einen **neuen** Gemini-Chat einfügen. "
        "Er ist **eine einzige Zeile** (Einleitungssatz plus JSON); keine Zeilenumbrüche einfügen, denn Enter sendet. "
        "Je Auftrag ein neuer Chat, nur das erste Bild zählt, nie im Chat nachbessern. "
        "Prüfen mit KL-1 bis KL-10 und den Prüfpunkten des Eintrags (`gemini-json/00-START.md`).\n")


def eintrag(name, label, r=None):
    one, fam, nlines, objs = built[name]
    job = jobs[name]
    if r is not None:
        stil = {"Z": "Zeichnung", "R": "Render"}.get(r["stil"], "")
        akz = {"O": "Orange", "B": "Blau"}.get(r["akzent"], "")
        fassung = " · ".join(x for x in [stil, akz] if x)
        kopf = f"### {label} · {r['auftrag_id']}" + (f" · {fassung}" if fassung else "") + f" · {r['titel']}"
        bid = r["bild_id"]
        z = [kopf, "",
             f"- **Format:** {r['seitenverhaeltnis_soll']} · **Familie:** {FAM_DE[fam]} · **prompt_ref:** `{r['prompt_ref']}` · **JSON:** `gemini-json/prompts/{name}.json` ({nlines} Zeilen)",
             f"- **Zieldatei (CODE benennt um):** `{r['ordner_final']}{r['datei_final']}`",
             f"- **Alt-Text:** {r['alt_text']}"]
        if bid in pruef:
            z.append(f"- **Prüfpunkte:** {pruef[bid]}")
        z.append(f"- **Stil-DNA aus:** {herkunft.get(bid[0], '–')} (nur Licht, Format, Füllung, Material; Motiv eigen)")
        if bid in abstand:
            z.append(f"- **Abstand zur Referenz (K10):** nicht „{abstand[bid][0]}“; sichtbar anders: {abstand[bid][1]}")
        if r["hinweis"]:
            z.append(f"- **Hinweis:** {r['hinweis']}")
    else:
        de = job["de"]
        z = [f"### {label} · {name} · {de['titel']}", "",
             f"- **Format:** {job['aspect']} · **Familie:** {FAM_DE[fam]} · **JSON:** `gemini-json/prompts/{name}.json` ({nlines} Zeilen)",
             f"- **Zieldatei (CODE benennt um):** `{de['ziel']}`",
             f"- **Einsatz:** {de['einsatz']}",
             f"- **Alt-Text:** {de['alt']}",
             f"- **Stil-DNA aus:** {herkunft.get('H' if fam == 'H' else ('A' if fam in ('AZ', 'AR') else 'H'), '–')} (nur Licht, Format, Füllung, Material; Motiv eigen)"]
    if objs:
        z.append(f"- **Bauteil-Anatomie im JSON:** {', '.join(objs)}")
    z += ["", "```text", one, "```", ""]
    return "\n".join(z)


WARTEN = {"G-P1-01", "G-P1-05", "G-P1-07", "G-P2-01", "G-P3-01"}
PHASE = {"G-P1": "P3 · Produktion Priorität 1", "G-P2": "P4 · Produktion Priorität 2", "G-P3": "P5 · Produktion Priorität 3"}
dateien = []

pl = sorted([r for r in rows if r["prompt_ref"] in ("14:A01:Z:a", "14:A01:Z:b")], key=lambda r: r["variante"])
t = ["# P1 · Probelauf (JSON-Fassung)", "", "A01a und A01b als JSON; danach „Mit Pro wiederholen“ an A01b (Dokument 16, Abschnitt 3). Dann H-1: warten.", "", KOPF]
t += [eintrag(Path(r["prompt_datei"]).stem, f"PL · {i}", r) for i, r in enumerate(pl, 1)]
(out / "lose" / "P1-PROBELAUF.md").write_text("\n".join(t), encoding="utf-8")
dateien.append(("lose/P1-PROBELAUF.md", "P1 Probelauf", len(pl)))

mu = sorted([r for r in rows if r["los"].startswith("M-")], key=lambda r: r["los"])
t = ["# P2 · Musterrunde M-01 bis M-12 (JSON-Fassung)", "", "Je Schritt ein Bild, nach jeder Meldung auf `[CODE]` warten. Danach H-2: warten.", "", KOPF]
t += [eintrag(Path(r["prompt_datei"]).stem, r["los"], r) for r in mu]
(out / "lose" / "P2-MUSTERRUNDE.md").write_text("\n".join(t), encoding="utf-8")
dateien.append(("lose/P2-MUSTERRUNDE.md", "P2 Musterrunde", len(mu)))

lose = OrderedDict()
for r in rows:
    if r["los"].startswith("G-"):
        lose.setdefault(r["los"], []).append(r)
for los in sorted(lose, key=lambda x: (x[:4], x)):
    rs = sorted(lose[los], key=lambda r: (int(r["nr_im_los"]), r["stil"], r["akzent"]))
    n = len({r["auftrag_id"] for r in rs})
    t = [f"# {los} · {PHASE[los[:4]]} (JSON-Fassung)", "", f"{n} Aufträge in der Reihenfolge `nr_im_los`."]
    if any(r["bild_id"].startswith("A") for r in rs):
        t.append("**Familie A:** nur die Fassung erzeugen, die der Inhaber bei H-2 gewählt hat (Zeichnung oder Render, bei A02 Orange oder Blau).")
    if los in WARTEN:
        t.append("**Nach diesem Los wartest du auf die vollständige Prüfung durch CODE** (Dokument 16, Abschnitt 5.1).")
    t += ["", KOPF] + [eintrag(Path(r["prompt_datei"]).stem, f"{los} · {r['nr_im_los']}", r) for r in rs]
    (out / "lose" / f"{los}.md").write_text("\n".join(t), encoding="utf-8")
    dateien.append((f"lose/{los}.md", PHASE[los[:4]], n))

t = ["# DE · Designelemente der Fusion (JSON-Fassung)", "",
     "DE-01 bis DE-10 (Zeichnungen 1:1), DE-H1 bis DE-H5 je Desktop (-D, 21:9) und Mobil (-M, 9:16), DE-T1 (Fläche 16:9). "
     "Protokoll: `schritt_id` = Kennung, Dateiname `<Kennung>-v<Versuch>.png`.", "", KOPF]
t += [eintrag(n, f"DE · {i}") for i, n in enumerate(de_jobs, 1)]
(out / "lose" / "DE-DESIGNELEMENTE.md").write_text("\n".join(t), encoding="utf-8")
dateien.append(("lose/DE-DESIGNELEMENTE.md", "Fusion · Designelemente", len(de_jobs)))

d17 = (paket / "17-BILD-PRUEFUNG-UND-AUSLIEFERUNG.md").read_text(encoding="utf-8")
kl = "\n".join(l for l in d17.splitlines() if l.startswith("| KL-"))
tab = "\n".join(f"| `gemini-json/{d}` | {t_} | {n} |" for d, t_, n in dateien)
gen = sum(1 for n in jobs)
start = f"""# Gemini · JSON-Fassung aller Bildaufträge

Diese Fassung **ersetzt für die Erzeugung** die Fließtext-Prompts aus `gemini/`. Inhalt und Reihenfolge sind gleich; jeder Auftrag ist jetzt eine ausführliche JSON-Spezifikation ({min(lines_total)} bis {max(lines_total)} Zeilen, im Mittel {sum(lines_total)//len(lines_total)}), damit Gemini nichts dazuerfindet:

- **scene:** jeder Satz des bisherigen Bildauftrags wortgleich, dazu die Regel „genau diese Gegenstände in genau dieser Anzahl, sonst nichts“.
- **objects_anatomy:** für jeden genannten Gegenstand Aufbau, echte Maße und typische Generatorfehler (Profilzylinder, Schlüssel, Klappschlüssel, Smart Key, Transponder, Drücker, Rosette, Schloss, Briefkasten, Ring, Anhänger, Tastatur, Fahrzeug, Hände und mehr).
- **style, camera, lighting, background, color_palette:** Stil-DNA der Referenzfamilie in neutralen Worten (Licht, Format, Füllung, Material), ohne Markennamen und ohne fremdes Motiv.
- **hard_constraints, negative, self_check_before_output:** Mechanik, Maßstab, keine Schrift, keine Marke, keine Personen, genaues Format.

Erzeugt mit `werkzeuge/json_prompts.py` aus `auftraege.csv`, `prompts/` und `fusion/GEMINI-DESIGNELEMENTE.md`; Familien: {dict(stats)}.

## So arbeitest du

1. Los-Datei öffnen (Rohadresse wie in PROMPT.md, Abschnitt 2, mit `gemini-json/lose/<Datei>`), Aufträge von oben nach unten.
2. Richtiges Konto, **Neuer Chat**, Modell prüfen (bei „Lite“ nichts senden, Konto ruht).
3. Den Block aus dem Codeblock **als eine Zeile** einfügen (Einfügen aus der Zwischenablage, nicht Zeichen für Zeichen tippen). Erstes Wort „Generate“, letztes Zeichen `}}`. Absenden.
4. Antwortet Gemini mit Text statt Bild: technischer Fehlschlag (Dokument 16, Abschnitt 7.2), neuer Chat, gleicher Block.
5. Nur das erste Bild zählt. Prüfen mit KL-1 bis KL-10 und den Prüfpunkten des Eintrags.
6. Bestanden: „In Originalgröße herunterladen“, Protokollzeile mit `bemerkung` „json“. Ausschuss: Grund ins Protokoll, neuer Versuch in neuem Chat; nach dem dritten Ausschuss `blockiert` an CODE und weiter.
7. Mindestens 60 Sekunden zwischen zwei Absendungen; Ruheregel und Kontowechsel nach Dokument 16, Abschnitt 7.

**Reihenfolge:** P1 → H-1 → P2 → H-2 → G-P1-01 … G-P1-13 → H-3 → G-P2-01 … G-P2-12 → H-4 → G-P3-01, G-P3-02 → H-5. Die Designelemente (`DE-DESIGNELEMENTE.md`) laufen nach H-2 in Ruhezeiten anderer Konten oder nach G-P1-13.

## Dateien

| Datei | Inhalt | Aufträge |
|---|---|---|
{tab}
| `gemini-json/prompts/` | dieselben JSON-Spezifikationen lesbar formatiert, eine Datei je Auftrag | {gen} |

## Kurzliste KL-1 bis KL-10 (Dokument 17, Abschnitt 1.1)

| Kürzel | Prüfe | Woran du es siehst | K.-o. in Dokument 13 |
|---|---|---|---|
{kl}

Ein Bild mit Schrift, Logo, Person, falscher Mechanik oder falschem Format wird nie heruntergeladen. Bilder werden nicht bearbeitet, beschnitten oder gefiltert; das macht CODE. Alt-Texte bleiben wie im Eintrag (mit „KI-generiert“ in Kaufwegen nach Dokument 13).
"""
(out / "00-START.md").write_text(start, encoding="utf-8")

anat_cov = Counter(o for v in built.values() for o in v[3])
print(json.dumps({"jobs": len(jobs), "de": len(de_jobs), "families": stats, "lines_min": min(lines_total), "lines_max": max(lines_total),
                  "lines_avg": sum(lines_total) // len(lines_total), "lose": len(dateien), "anatomy": anat_cov}, ensure_ascii=False))
