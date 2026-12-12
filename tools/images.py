#!/usr/bin/env python3
"""Variantes responsives des photos (AVIF + WebP, 480/828/1200 px de large).
Les originaux ne sont jamais modifiés. Usage : python3 tools/images.py
Sortie : assets/img/<dossier>/r/<nom>-<largeur>.<avif|webp>
"""
import os
from PIL import Image, ImageOps

RACINE = os.path.join(os.path.dirname(__file__), "..", "assets", "img")
SOURCES = ["galerie", "resultats", "competition", "portrait", "hero/finale.jpg", "outils/application.jpg"]
LARGEURS = [480, 828, 1200]
# Recadrage portrait 5:6 de la photo d'accueil pour les téléphones (coach et client dans le cadre)
HERO_MOBILE = ("hero/hero.jpg", (820, 0, 2020, 1440), [480, 750, 1080], "hero-m")


def sorties(im, base, largeurs):
    os.makedirs(os.path.dirname(base), exist_ok=True)
    for w in largeurs:
        if w > im.width:
            continue
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(f"{base}-{w}.webp", "WEBP", quality=72, method=6)
        r.save(f"{base}-{w}.avif", "AVIF", quality=50)


def main():
    for s in SOURCES:
        p = os.path.join(RACINE, s)
        fichiers = [p] if os.path.isfile(p) else [os.path.join(p, f) for f in sorted(os.listdir(p)) if f.lower().endswith(".jpg")]
        for f in fichiers:
            im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
            nom = os.path.splitext(os.path.basename(f))[0]
            sorties(im, os.path.join(os.path.dirname(f), "r", nom), LARGEURS)
    src, box, larg, nom = HERO_MOBILE
    im = Image.open(os.path.join(RACINE, src)).convert("RGB").crop(box)
    sorties(im, os.path.join(RACINE, "hero", "r", nom), larg)


if __name__ == "__main__":
    main()
