#!/bin/sh
# Regroupe et minifie les styles et scripts de la page d'accueil (une seule feuille CSS bloquante au lieu de deux).
# Usage : sh build.sh   (nécessite npx : csso-cli et terser)
set -e
cd "$(dirname "$0")"
cat assets/css/apple.css assets/css/plateforme.css | npx --yes csso-cli -o assets/css/site.min.css
for f in apple plateforme motion3d interactions; do npx --yes terser assets/js/$f.js -c -m -o assets/js/$f.min.js; done
echo "OK : assets/css/site.min.css et assets/js/*.min.js"
