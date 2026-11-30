#!/bin/bash
# Aqua — builds the package for Aruba Hosting Linux: aqua-aruba.zip in the project folder,
# with only the files of the public site (see DOCUMENTAZIONE.md, chapter 7).
# The zip is not tracked by Git (.gitignore).
#
# Usage, from the project folder:
#   deploy/crea-pacchetto-aruba.sh                     same addresses as the GitHub version
#   deploy/crea-pacchetto-aruba.sh tuodominio.it       final domain written into the package
#                                                      (canonical, social previews, sitemap, robots, .htaccess)
set -euo pipefail
cd "$(dirname "$0")/.."

GITHUB_URL="https://francescomalaccari98.github.io/aqua-sito/"
OUT="aqua-aruba.zip"
DOMAIN="${1:-}"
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

# ---------- Final domain ----------
if [ -n "$DOMAIN" ]; then
  NEW_URL="https://www.${DOMAIN}/"
  for f in index.html menu.html carta.html food.html privacy.html robots.txt sitemap.xml; do
    sed -i '' "s#${GITHUB_URL}#${NEW_URL}#g" "$STAGE/$f"
  done
  sed -i '' "s#tuodominio\.it#${DOMAIN}#g" "$STAGE/.htaccess"
  # privacy: on Aruba the host is Aruba S.p.A. (EU servers), not GitHub (USA)
  perl -0pi -e 's#<strong>GitHub, Inc\.</strong> \(servizio GitHub Pages\)#<strong>Aruba S.p.A.</strong> (Italia, servizio Hosting Linux)#; s#<p>GitHub, Inc\. ha sede negli Stati Uniti\..*?</p>#<p>Il sito è ospitato da Aruba S.p.A. su server nell\x27Unione europea: i dati di navigazione non vengono trasferiti fuori dall\x27Unione europea.</p>#s' "$STAGE/privacy.html"
  say "Privacy del pacchetto: hosting Aruba S.p.A., nessun trasferimento fuori dall'UE."
  say "Indirizzo del sito nel pacchetto: ${NEW_URL}"
else
  warn "nessun dominio indicato: canonical, anteprime social e sitemap puntano ancora a GitHub."
  say "Per il pacchetto definitivo: deploy/crea-pacchetto-aruba.sh tuodominio.it"
fi

# ---------- Checks before publishing (warnings only) ----------
if grep -q 'github.io' "$STAGE"/index.html "$STAGE"/menu.html "$STAGE"/carta.html "$STAGE"/food.html "$STAGE"/privacy.html "$STAGE"/robots.txt "$STAGE"/sitemap.xml; then
  [ -n "$DOMAIN" ] && warn "è rimasto un indirizzo github.io nelle pagine."
fi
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
