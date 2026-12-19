"""Crée dist/ToneBook-v2.zip : sources complètes, documentation, tests (sans les fichiers générés de dist/)."""
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dist" / "ToneBook-v2.zip"
SKIP_DIRS = {"dist", "node_modules", "__pycache__", ".git"}

OUT.parent.mkdir(exist_ok=True)
n = 0
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
    for p in sorted(ROOT.rglob("*")):
        rel = p.relative_to(ROOT)
        if p.is_dir() or SKIP_DIRS & set(rel.parts):
            continue
        z.write(p, Path("ToneBook_v2") / rel)
        n += 1
print(f"{OUT.relative_to(ROOT)} : {n} fichiers, {OUT.stat().st_size // 1024} Ko")
