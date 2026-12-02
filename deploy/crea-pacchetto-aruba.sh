#!/bin/bash
# Aqua — builds the package for Aruba Hosting Linux: aqua-aruba.zip in the project folder,
# with only the files of the public site (see DOCUMENTAZIONE.md, chapter 7).
# The zip is not tracked by Git (.gitignore).
#
# Usage, from the project folder (after every change, then upload the zip to Aruba):
#   deploy/crea-pacchetto-aruba.sh                     package for www.aquacivitanova.it
#   deploy/crea-pacchetto-aruba.sh altrodominio.it     only if the site ever moves to another domain
#                                                      (written into canonical, social previews, sitemap, robots, .htaccess)
set -euo pipefail
cd "$(dirname "$0")/.."

SITE_DOMAIN="aquacivitanova.it"      # the domain written in the project files
OUT="aqua-aruba.zip"
DOMAIN="${1:-$SITE_DOMAIN}"
DOMAIN="${DOMAIN#http://}"; DOMAIN="${DOMAIN#https://}"; DOMAIN="${DOMAIN#www.}"; DOMAIN="${DOMAIN%%/*}"

say() { printf '  %s\n' "$*"; }
warn() { printf '  ATTENZIONE: %s\n' "$*"; }

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
STAGE="$WORK/aqua-aruba"
mkdir -p "$STAGE"

# ---------- Files of the public site ----------
for f in .htaccess index.html menu.html carta.html food.html privacy.html 404.html manifest.webmanifest robots.txt sitemap.xml; do
  [ -f "$f" ] || { echo "Manca il file $f"; exit 1; }
  cp "$f" "$STAGE/"
done
# assets/ and data/, without Mac system files
EXCLUDE=(--exclude '.DS_Store')
# The previous cover video/photos ("calice") are included only if data/foto.properties uses them
if ! grep -v '^[[:space:]]*#' data/foto.properties | grep -q 'calice'; then
  EXCLUDE+=(--exclude '*calice*')
  say "File \"calice\" (video precedente, non usato) esclusi."
fi
rsync -a "${EXCLUDE[@]}" assets data "$STAGE/"

# ---------- Menus written into the pages, from the .properties files of the package ----------
# (for search engines and browsers without JavaScript: see deploy/genera-html.js)
if command -v node >/dev/null 2>&1; then
  node deploy/genera-html.js --dir "$STAGE" >/dev/null
  say "Carta e menu food scritti nelle pagine dai file .properties."
else
  warn "Node.js non trovato: nel pacchetto restano carta e menu food dell'ultimo commit."
fi

# ---------- Domain ----------
# The project already uses www.aquacivitanova.it; another domain is written only in the package
if [ "$DOMAIN" != "$SITE_DOMAIN" ]; then
  for f in index.html menu.html carta.html food.html privacy.html robots.txt sitemap.xml .htaccess; do
    sed -i '' "s#www\.${SITE_DOMAIN}#www.${DOMAIN}#g" "$STAGE/$f"
  done
fi
say "Indirizzo del sito nel pacchetto: https://www.${DOMAIN}/"

# ---------- Checks before publishing (warnings only) ----------
grep -q 'github.io' "$STAGE"/*.html "$STAGE"/robots.txt "$STAGE"/sitemap.xml && warn "è rimasto un indirizzo github.io nelle pagine."
grep -q '000 000 0000\|ciao@aqua.bar' "$STAGE/index.html" && warn "telefono/email della home sono ancora segnaposto (index.html, sezione Dove siamo)."
grep -q 'href="tel:' "$STAGE/index.html" || warn "nella home non c'è ancora un telefono (index.html, sezione Dove siamo)."
grep -q 'da completare' "$STAGE/privacy.html" && warn "privacy.html ha ancora campi \"da completare\"."
grep -q 'GitHub, Inc' "$STAGE/privacy.html" && warn "privacy.html indica ancora GitHub come hosting: va indicato Aruba S.p.A."

# ---------- Zip ----------
rm -f "$OUT"
# files at the root of the zip (no enclosing folder): extracted in the site folder on the server,
# they land exactly where they must be
(cd "$STAGE" && zip -rqX "$OLDPWD/$OUT" .)
say "Creato $OUT ($(du -h "$OUT" | cut -f1)): da estrarre nella cartella principale del sito su Aruba."
