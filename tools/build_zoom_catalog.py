"""Construit app/js/data/zoom-catalog.js à partir de deux sources :

1. reference/catalog-v1.js : les 150 effets de la v1 (nom, famille, paramètres,
   plages, page), déjà vérifiés par les tests de la v1.
2. reference/fx.txt : le texte de la liste officielle Zoom
   (E_MS-70CDRplus_FX-list.pdf, extrait avec `pdftotext -layout`).

Le script ajoute à chaque effet sa description officielle (en anglais) et à
chaque paramètre son explication officielle. Il ne crée aucun effet ni aucune
plage : si une explication n'est pas trouvée, le champ reste vide.

Usage : python tools/build_zoom_catalog.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
V1 = ROOT / "reference" / "catalog-v1.js"
FX = ROOT / "reference" / "fx.txt"
OUT = ROOT / "app" / "js" / "data" / "zoom-catalog.js"

FAMILIES = ["Modulation", "Delay", "Réverbération", "SFX", "Dynamique", "Filtres et EQ"]


def load_v1() -> list:
    src = V1.read_text(encoding="utf-8")
    body = src[src.index("[") : src.rindex("]") + 1]
    return json.loads(body)


def norm(s: str) -> str:
    return re.sub(r"[^A-Z0-9+]", "", s.upper())


def parse_text() -> list[str]:
    lines = []
    for raw in FX.read_text(encoding="utf-8").splitlines():
        line = raw.rstrip()
        # retire les en-têtes et numéros de page
        if not line.strip() or re.fullmatch(r"\s*\d+\s*", line):
            continue
        if line.strip() in {"MODULATION", "DELAY", "REVERB", "SFX", "DYNAMICS", "FILTER"} and not line.startswith(" "):
            lines.append("§" + line.strip())
            continue
        lines.append(line)
    return lines


def split_columns(text: str) -> list[str]:
    return [c for c in re.split(r"\s{2,}", text.strip()) if c]


def build() -> list:
    v1 = load_v1()
    lines = parse_text()
    # saute l'en-tête et le sommaire : on commence à la 1re section MODULATION après "Contents"
    pos = next(i for i, l in enumerate(lines) if l == "§MODULATION")
    out = []
    missing = 0
    for cat, name, params, page in v1:
        entry = {"cat": cat, "name": name, "page": page, "desc": "", "params": []}
        if page == 0:  # effet Handy Guitar Lab, absent de la liste officielle PDF
            entry["params"] = [{"k": k, "range": r, "help": ""} for k, r in params]
            entry["source"] = "Zoom Classics / Handy Guitar Lab"
            out.append(entry)
            continue
        # 1) repère la ligne de chaque paramètre, dans l'ordre
        idx = []
        cursor = pos
        for k, _ in params:
            found = None
            for m in range(cursor, min(cursor + 14, len(lines))):
                cols = split_columns(lines[m])
                if lines[m].startswith(" ") and cols and norm(cols[0]) == norm(k):
                    found = m
                    break
            idx.append(found)
            if found is not None:
                cursor = found + 1
        if idx[0] is None:
            missing += len(params)
            entry["params"] = [{"k": k, "range": r, "help": ""} for k, r in params]
            out.append(entry)
            continue
        # 2) description = texte entre la fin de l'effet précédent et le 1er paramètre
        desc = []
        for j in range(pos, idx[0]):
            if lines[j].startswith("§"):
                continue
            desc += [c for c in split_columns(lines[j]) if not is_name_fragment(c, name)]
        d = clean(" ".join(desc), is_help=False)
        # fin de la phrase TAIL de l'effet précédent, et nom répété en tête
        d = re.sub(r"^.*?turned off\.? (?=[A-Z])", "", d) if "turned off" in d[:120] else d
        d = re.sub(r"^Ensemble (?=This)", "", d)  # coquille du PDF officiel
        words = d.split(" ")
        while words and words[0].upper() == words[0] and norm(words[0]) and norm(words[0]) in norm(name):
            words.pop(0)
        entry["desc"] = " ".join(words)
        # 3) explication de chaque paramètre.
        # Le PDF centre verticalement les textes sur plusieurs lignes : une ligne
        # sans nom de paramètre appartient au paramètre précédent si elle prolonge
        # sa phrase (minuscule initiale / phrase inachevée), sinon au suivant.
        own = [[] for _ in params]
        pre = [[] for _ in params]
        for n, i in enumerate(idx):
            if i is not None:
                own[n] += [c for c in split_columns(lines[i])[1:] if not looks_like_range(c)]
        for n, i in enumerate(idx):
            if i is None:
                continue
            nxt_n = next((m for m in range(n + 1, len(idx)) if idx[m] is not None), None)
            j = i + 1
            forward = False
            while j < len(lines) and (nxt_n is None or j < idx[nxt_n]):
                l = lines[j]
                if l.startswith("§") or not l.startswith(" "):
                    break
                texts = [c for c in split_columns(l) if not looks_like_range(c)]
                if texts:
                    t = " ".join(texts)
                    prev = " ".join(own[n]).strip()
                    starts_desc = re.match(r"(This |Modeling |Modeled |By |ZOOM)", t)
                    if not forward and (starts_desc or prev.endswith((".", ")", "!")) and t[:1].isupper()):
                        forward = True
                    if forward:
                        if nxt_n is None:
                            break  # texte appartenant à l'effet suivant
                        pre[nxt_n].append(t)
                    else:
                        own[n].append(t)
                j += 1
            if nxt_n is None:
                pos = j
        for n, (k, r) in enumerate(params):
            entry["params"].append({"k": k, "range": r, "help": clean(" ".join(pre[n] + own[n]))})
        out.append(entry)
    print(f"{len(out)} effets, {missing} paramètres introuvables")
    return out


def is_name_fragment(c: str, name: str) -> bool:
    return c.upper() == c and norm(c) != "" and norm(c) in norm(name)


def clean(t: str, is_help: bool = True) -> str:
    t = re.sub(r"\s+", " ", t).strip()
    # texte de l'effet suivant accroché au dernier paramètre
    if is_help:
        t = re.split(r"(?<=[a-z]) (?=This (?:effect|is|delay|reverb|simulates|models|compressor)|Modeling |Modeled )", t)[0]
    # fragments de plage ou de nom restés après la dernière phrase
    if "." in t:
        head, _, tail = t.rpartition(".")
        if tail.strip() and not re.search(r"[a-z]{3}", tail):
            t = head + "."
    t = re.sub(r" (?:[A-Z]{4,}) (?=[a-z])", " ", t)  # ex. « a MODULATOR drastic »
    if t and not t.endswith((".", ")", "!")) and re.search(r"[a-z]", t):
        t += "."
    return t


RANGE_RE = re.compile(
    r"^(-?[\d.]+\s*-\s*-?[\d.]+|OFF,? ?ON|ON,? ?OFF|[A-Z0-9 ,./#♩×x\-+]+,|OFF -|\d+Hz|\d+(\.\d+)?kHz|-?\d+(\.\d+)?|"
    r"[A-Z]{2,}[0-9]*,?|Short,|Long,|MONO,?|STEREO|LATCH,?|UNLATCH)$"
)


def looks_like_range(c: str) -> bool:
    c = c.strip()
    return bool(RANGE_RE.match(c)) or bool(re.fullmatch(r"[A-Z0-9 ,./#\-+]+", c) and len(c) < 18 and c.upper() == c)


def main() -> None:
    data = build()
    js = (
        "// Généré par tools/build_zoom_catalog.py — ne pas modifier à la main.\n"
        "// Source : Zoom, MS-70CDR+ Effect Types and Parameters (E_MS-70CDRplus_FX-list.pdf, 2024)\n"
        "// https://zoomcorp.com/media/documents/E_MS-70CDRplus_FX-list.pdf\n"
        f"export const ZOOM_FAMILIES = {json.dumps(FAMILIES, ensure_ascii=False)};\n"
        f"export const ZOOM_CATALOG = {json.dumps(data, ensure_ascii=False, indent=0)};\n"
    )
    OUT.write_text(js, encoding="utf-8")
    print("écrit", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
