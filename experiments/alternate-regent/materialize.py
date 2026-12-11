#!/usr/bin/env python3
"""Recreate and validate the comparison build without changing its bytes."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "out"
PARTS = (
    ("00", 8_000_001, "470f3cafbe6cad59cad4697b4b13a0c49ce4b6994690c7761bae368206059676"),
    ("01", 8_000_001, "2a65752e0bcfa44b5dbc0885fab6b7befdc45a3affde96c86e6ab8467c782a9d"),
    ("02", 7_443_187, "2b78f7d53c091516ea08e47a812c2d254106d186ab1af2ec1a41c3b7ae124205"),
)
ZIP_SHA = "32c1b53aef2c744627801596dc6fbeb87c6f19cd18b3fd997166e720f2b6fb36"
HTML_SHA = "9a0ba8c969a14f642cc5349f94c346f0fdb668bf37509e3254fb6e948440d980"
NAME = "Vesper Deep.html"


def verified(label, data, size, digest):
    if len(data) != size or sha256(data).hexdigest() != digest:
        raise SystemExit(f"Checksum or length mismatch: {label}")
    return data


def materialize():
    archive = verified(
        "ZIP", b"".join(
            verified(suffix, (ROOT / "parts" / f"regent.zip.part-{suffix}").read_bytes(), size, digest)
            for suffix, size, digest in PARTS
        ), 23_443_189, ZIP_SHA
    )
    with ZipFile(BytesIO(archive)) as z:
        if z.namelist() != [NAME] or z.getinfo(NAME).file_size != 31_363_015:
            raise SystemExit("Unexpected ZIP member or file size")
        html = verified(NAME, z.read(NAME), 31_363_015, HTML_SHA)
    if OUT.is_symlink():
        raise SystemExit("Refusing a symlink output directory")
    OUT.mkdir(exist_ok=True)
    destinations = ((OUT / "Vesper Deep.zip", archive), (OUT / NAME, html))
    for path, data in destinations:
        if path.is_symlink() or (path.exists() and path.read_bytes() != data):
            raise SystemExit(f"Output exists with different bytes: {path}")
    for path, data in destinations:
        if not path.exists():
            with path.open("xb") as f:
                f.write(data)
    print(f"Verified original ZIP and HTML. Open: {OUT / NAME}")


if __name__ == "__main__":
    materialize()
