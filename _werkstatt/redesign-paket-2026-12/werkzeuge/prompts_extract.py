"""Extract every Gemini prompt (all variants and versions) from docs 14 and 15
into one text file per prompt_ref plus a job list auftraege.csv.

Naming follows doc 16 (section 9.1):
  prompt_ref = <Dok>:<Bild-ID>:<Fassung>:<Variante>
  Fassung: Z, R, Z+O, Z+B, R+O, R+B (A family), D or M (hero), S (all others)
  file     = prompts/<Dok>-<Bild-ID>-<Fassung without +>-<Variante>.txt
  auftrag_id = <Bild-ID><Variante>, hero mobile with suffix -M

Usage: python3 -I prompts_extract.py <paket_dir> <out_dir>
"""
import csv
import json
import re
import sys
from pathlib import Path

paket = Path(sys.argv[1])
out = Path(sys.argv[2])
(out / "prompts").mkdir(parents=True, exist_ok=True)

FAMILY_STARTS = [
    "Photorealistic architectural photograph at blue hour",
    "Refined hand-drawn catalogue product illustration",
    "Photorealistic studio product render",
    "Photorealistic e-commerce packshot",
    "Photorealistic studio photograph of a generic",
    "Photorealistic close-up product photo in its place of use",
]
FORMAT_RE = re.compile(r"aspect ratio (\d+:\d+)\.\s*$")
ID = r"[HAFKLCRB]\d\d"

matrix = (paket / "12-SORTIMENT-UND-BILDMATRIX.md").read_text()
anhang = matrix[matrix.find("## Anhang A"):]
final_names = dict(re.findall(r"^\| (" + ID + r") \| `src/bilder/[^`]+` \| `([^`]+)` \|", anhang, re.M))
folders = dict(re.findall(r"^\| (" + ID + r") \| `(src/bilder/[^`]+)` \|", anhang, re.M))
prio = dict(re.findall(r"^\| (" + ID + r") \| (\d) \|", anhang, re.M))


def split_sentences(text):
    return [s for s in re.split(r"(?<=[.!?])\s+(?=[A-Z])", text.strip()) if s]


def fassung_of(bid, label):
    l = label.lower()
    if bid.startswith("H"):
        return "M" if "mobil" in l else "D"
    if bid.startswith("A"):
        stil = "R" if "render" in l else "Z"
        if "orange" in l:
            return stil + "+O"
        if "blau" in l:
            return stil + "+B"
        return stil
    return "S"


entries = []
problems = []
inherited = {}
for doc in ["14-GEMINI-PROMPTS-TEIL-1.md", "15-GEMINI-PROMPTS-TEIL-2.md"]:
    dok = doc[:2]
    text = (paket / doc).read_text()
    for sec in re.split(r"^### ", text, flags=re.M)[1:]:
        head = sec.splitlines()[0]
        m = re.match(r"(" + ID + r") · (.+)", head)
        if not m:
            continue
        bid, title = m.group(1), m.group(2).strip()
        render_annex = "(Render)" in title
        vm = re.search(r"\*\*Varianten:\*\* ([a-c](?:, [a-c])*)", sec)
        variants = vm.group(1).split(", ") if vm else ["a"]
        prompts = re.findall(r"\*\*Prompt ?(.*?)\(Variante a[^)]*\), komplett kopieren:\*\*\s*\n+```text\n(.*?)\n```", sec, re.S)
        if not prompts:
            problems.append(f"{doc} {bid}: kein Prompt gefunden")
            continue
        repl = {}
        for v in ("b", "c"):
            rm = re.search(r"\*\*Variante " + v + r":\*\* Ersetze Satz (\d+) des Bildauftrags durch: „(.+?)“(?: \(bisher: „(.+?)(?: …)?“\))?", sec)
            if rm:
                repl[v] = (int(rm.group(1)), rm.group(2).strip(), (rm.group(3) or "").strip())
        if render_annex and not vm and bid in inherited:
            # doc 14 section 7: variants b and c apply unchanged from section 6.2
            variants, repl = inherited[bid]
        elif not render_annex:
            inherited[bid] = (variants, repl)
        alt = re.search(r"\*\*Alt-Text \(DE\):\*\* (.+)", sec)
        alt = alt.group(1).strip() if alt else ""
        for label, body in prompts:
            label = label.strip()
            if render_annex and "render" not in label.lower():
                label = ("Render " + label).strip()
            body = " ".join(body.split())
            pos = [body.find(f) for f in FAMILY_STARTS if body.find(f) > 0]
            if not pos:
                problems.append(f"{doc} {bid} {label}: Familienblock nicht gefunden")
                continue
            cut = min(pos)
            auftrag, rest = body[:cut].strip(), body[cut:].strip()
            fmt = FORMAT_RE.search(body)
            fmt = fmt.group(1) if fmt else "?"
            if fmt == "?":
                problems.append(f"{doc} {bid} {label}: Formatsatz fehlt")
            sents = split_sentences(auftrag)
            fassung = fassung_of(bid, label)
            for v in variants:
                if v == "a":
                    text_v = body
                else:
                    if v not in repl:
                        problems.append(f"{doc} {bid}: Variante {v} ohne Ersetzungssatz")
                        continue
                    n, new, old = repl[v]
                    if n < 1 or n > len(sents):
                        problems.append(f"{doc} {bid} {label} {v}: Satz {n} existiert nicht ({len(sents)} Sätze)")
                        continue
                    if old and not sents[n - 1].startswith(old.rstrip(" .…")):
                        problems.append(f"{doc} {bid} {label} {v}: Satz {n} beginnt nicht mit „{old[:40]}“ sondern „{sents[n-1][:40]}“")
                        continue
                    s2 = list(sents)
                    s2[n - 1] = new
                    text_v = " ".join(s2) + " " + rest
                ref = f"{dok}:{bid}:{fassung}:{v}"
                fname = f"{dok}-{bid}-{fassung.replace('+', '')}-{v}.txt"
                (out / "prompts" / fname).write_text(text_v.strip() + "\n")
                stil = fassung[0] if bid.startswith("A") else "-"
                akzent = fassung[2] if "+" in fassung else "-"
                fin = final_names.get(bid, "?")
                if fassung == "M":
                    fin = fin.replace(".webp", "-mobil.webp")
                entries.append({
                    "auftrag_id": f"{bid}{v}" + ("-M" if fassung == "M" else ""),
                    "stil": stil,
                    "akzent": akzent,
                    "prompt_ref": ref,
                    "prompt_datei": "prompts/" + fname,
                    "seitenverhaeltnis_soll": fmt,
                    "bild_id": bid,
                    "variante": v,
                    "titel": title.replace(" (Render)", ""),
                    "prioritaet": "P" + prio.get(bid, "?"),
                    "datei_final": fin,
                    "ordner_final": folders.get(bid, "?"),
                    "alt_text": alt,
                })

# Lots from doc 16, section 8.2 and 4.2
d16 = (paket / "16-GEMINI-ABLAUF-5-KONTEN.md").read_text()
lot_of = {}
order = []
for schritt, aid in re.findall(r"^\| (M-\d\d) \| (" + ID + r"a(?:-M)?) \|", d16, re.M):
    lot_of.setdefault(("M", schritt), []).append(aid)
muster_refs = dict(re.findall(r"^\| (M-\d\d) \| " + ID + r"a(?:-M)? \| [^|]+\| [^|]+\| `([^`]+)` \|", d16, re.M))


def expand(token):
    token = token.strip()
    m = re.match(r"(" + ID + r")a bis (" + ID + r")c$", token)
    if m:  # e.g. "A03a bis A06c"
        a, b = int(m.group(1)[1:]), int(m.group(2)[1:])
        fam = m.group(1)[0]
        return [f"{fam}{i:02d}{v}" for i in range(a, b + 1) for v in "abc"]
    return [token]


for los, liste in re.findall(r"^\| (G-P[13]-\d\d) \| ([^|]+) \|", d16, re.M):
    for tok in liste.split(","):
        for aid in expand(tok):
            lot_of.setdefault(("G", los), []).append(aid)

# P4 (doc 16: groups in order, each motif a then b, lots of 10)
p4 = d16[d16.find("**P4 · Produktion P2**"):]
p4 = p4[:p4.find("Schnitt:")]
p4_ids = []
for row in re.findall(r"^\| \d [^|]+\| ([^|]+) \| \d+ \|", p4, re.M):
    for bid in [x.strip() for x in row.split(",")]:
        p4_ids += [bid + "a", bid + "b"]
for i in range(0, len(p4_ids), 10):
    for aid in p4_ids[i:i + 10]:
        lot_of.setdefault(("G", f"G-P2-{i // 10 + 1:02d}"), []).append(aid)

where = {}
for (kind, los), aids in lot_of.items():
    for k, aid in enumerate(aids, 1):
        where.setdefault(aid, []).append((los, k))

rows = []
for e in entries:
    if e["prompt_ref"] in muster_refs.values():
        schritt = [s for s, r in muster_refs.items() if r == e["prompt_ref"]][0]
        e["los"], e["nr_im_los"], e["hinweis"] = schritt, "1", "Musterrunde P2"
    elif e["auftrag_id"] in where:
        los, k = [w for w in where[e["auftrag_id"]] if w[0].startswith("G-")][0] if any(w[0].startswith("G-") for w in where[e["auftrag_id"]]) else where[e["auftrag_id"]][0]
        e["los"], e["nr_im_los"] = los, str(k)
        if e["bild_id"].startswith("A"):
            e["hinweis"] = "nur im Stil (und bei A02 im Akzent) aus H-2"
        else:
            e["hinweis"] = ""
    else:
        e["los"], e["nr_im_los"] = "", ""
        e["hinweis"] = "kein Los: nur bei Bedarf oder Nachbesserung"
    rows.append(e)

missing_in_entries = sorted({aid for aids in lot_of.values() for aid in aids} - {e["auftrag_id"] for e in entries})


def sortkey(e):
    los = e["los"] or "ZZ"
    rank = {"M": 0, "G-P1": 1, "G-P2": 2, "G-P3": 3}
    r = rank.get(los[:4] if los.startswith("G-") else los[:1], 9)
    return (r, los, int(e["nr_im_los"] or 999), e["prompt_ref"])


rows.sort(key=sortkey)
fields = ["los", "nr_im_los", "auftrag_id", "stil", "akzent", "prompt_ref", "prompt_datei", "seitenverhaeltnis_soll",
          "bild_id", "variante", "titel", "prioritaet", "datei_final", "ordner_final", "alt_text", "hinweis"]
with open(out / "auftraege.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=fields)
    w.writeheader()
    for e in rows:
        w.writerow({k: e[k] for k in fields})

ids = sorted({e["bild_id"] for e in entries})
lots = sorted({e["los"] for e in rows if e["los"]})
print(json.dumps({
    "prompts": len(entries),
    "bild_ids": len(ids),
    "fehlende_ids_gegen_bildliste": sorted(set(final_names) - set(ids)),
    "lose": len(lots),
    "auftraege_im_losplan_ohne_prompt": missing_in_entries,
    "auftraege_ohne_los": sorted({e["auftrag_id"] for e in rows if not e["los"]}),
    "probleme": problems,
}, ensure_ascii=False, indent=1))
