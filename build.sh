#!/bin/sh
# Régénère les cartes cadeaux, puis regroupe et minifie les styles et scripts.
# Usage : sh build.sh   (nécessite node et npx : csso-cli et terser)
# Images responsives (à relancer seulement si une photo change) : python3 tools/images.py
set -e
cd "$(dirname "$0")"
node tools/cartes.mjs
cat assets/css/apple.css assets/css/plateforme.css assets/css/refonte.css | npx --yes csso-cli -o assets/css/site.v2.min.css
cat assets/css/apple.css assets/css/refonte.css | npx --yes csso-cli -o assets/css/cartes.v2.min.css
for f in motion plateforme interactions assistant assistant-faq questionnaire; do npx --yes terser assets/js/$f.js -c -m -o assets/js/$f.min.js; done
node --test tools/*.test.mjs
echo "OK : cartes, assets/css/*.v2.min.css et assets/js/*.min.js"
