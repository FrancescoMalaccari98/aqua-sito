#!/usr/bin/env node
/* Aqua — writes the menus into the pages, from the .properties files
   (see DOCUMENTAZIONE.md, "La carta scritta nelle pagine").

   The .properties files stay the only place where products are managed: this script reads them
   and writes the resulting HTML into the pages, so that search engines and browsers without
   JavaScript read the whole menu. The HTML comes from assets/js/carta-render.js, the same code the
   browser uses, so the two can never differ.

   What it writes:
   - menu.html, food.html: category bar, categories with items, descriptions and prices, glass
     legend, background photo, a fingerprint of the written HTML (data-generato) and the menu
     as structured data for Google (schema.org Menu);
   - every page with "La carta" in the site's menu: the list of its categories.

   Usage, from the project folder (Node.js, no packages to install):
     node deploy/genera-html.js                writes the pages
     node deploy/genera-html.js --check        changes nothing; fails if a page is not up to date
     node deploy/genera-html.js --dir <path>   works on a copy of the site (the Aruba package)
   It runs by itself before every commit (.githooks/pre-commit) and when the Aruba package is built. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const dirArg = args.indexOf('--dir');
const ROOT = path.resolve(dirArg >= 0 ? args[dirArg + 1] : path.join(__dirname, '..'));

/* ---------- The browser code, run here as it is ---------- */
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const f of ['assets/js/properties.js', 'assets/js/carta-render.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sandbox, { filename: f });
}
const { parse } = sandbox.window.AquaProps;
const R = sandbox.window.AquaCartaRender;

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const props = (f) => parse(read(f));

/* ---------- Small helpers to rewrite parts of a page ---------- */
const fail = (msg) => { console.error(`  ERRORE: ${msg}`); process.exit(2); };
// sets (or removes, with value null) an attribute in an opening tag
const setAttr = (tag, name, value) => {
  const re = new RegExp(`\\s${name}(="[^"]*")?(?=[\\s>/])`);
  const clean = tag.replace(re, '');
  if (value === null) return clean;
  const attr = value === true ? ` ${name}` : ` ${name}="${value}"`;
  return clean.replace(/\s*(\/?)>$/, `${attr}$1>`);
};
// replaces the content of the element whose opening tag matches openRe (its content must not
// contain another element of the same kind: true for every part written here)
const replaceInner = (html, openRe, tagName, inner, attrs = {}, label) => {
  const m = html.match(openRe);
  if (!m) fail(`${label}: elemento non trovato`);
  const start = m.index + m[0].length;
  const close = html.indexOf(`</${tagName}>`, start);
  if (close < 0) fail(`${label}: chiusura </${tagName}> non trovata`);
  let open = m[0];
  for (const [k, v] of Object.entries(attrs)) open = setAttr(open, k, v);
  return html.slice(0, m.index) + open + inner + html.slice(close);
};

const NOTE = '<!-- scritto da deploy/genera-html.js a partire dal file .properties: non modificare a mano -->';

/* ---------- Structured data for Google: the menu as schema.org Menu ---------- */
const money = (s) => {
  const n = Number(String(s).replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n.toFixed(2) : null;
};
const menuJsonLd = (model, name, url) => {
  const currency = model.valuta === '€' ? 'EUR' : null;
  const offer = (prezzo, nome) => {
    const from = prezzo.match(/^da\s+(.+)$/i);
    const value = money(from ? from[1] : prezzo);
    if (!value) return null;
    const o = { '@type': 'Offer' };
    if (nome) o.name = nome;
    if (from) o.priceSpecification = { '@type': 'PriceSpecification', minPrice: value, ...(currency && { priceCurrency: currency }) };
    else { o.price = value; if (currency) o.priceCurrency = currency; }
    return o;
  };
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    name,
    url,
    inLanguage: 'it',
    hasMenuSection: model.categorie.map((c) => ({
      '@type': 'MenuSection',
      name: c.titolo,
      ...(c.descrizione && { description: c.descrizione }),
      hasMenuItem: c.voci.map((v) => {
        const offers = [v.prezzo && offer(v.prezzo, v.bottiglia ? 'Calice' : ''), v.bottiglia && offer(v.bottiglia, 'Bottiglia')].filter(Boolean);
        return {
          '@type': 'MenuItem',
          name: v.nome.replace(/\u00AD/g, ''), // without the invisible hyphens (they are only for line breaks)
          ...(v.ingredienti && { description: v.ingredienti }),
          ...(offers.length && { offers: offers.length === 1 ? offers[0] : offers }),
        };
      }),
    })),
  };
};

/* ---------- One page ---------- */
const menuModel = R.build(props('data/menu.properties'));
const foto = props('data/foto.properties');

const pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();
const changed = [];
const summary = [];

for (const file of pages) {
  const before = read(file);
  let html = before;
  const notes = [];

  // the menu of a menu page (menu.html, food.html)
  const main = html.match(/<main\b[^>]*\bdata-carta-page\b[^>]*>/);
  if (main) {
    const source = (main[0].match(/\bdata-source="([^"]+)"/) || [])[1] || 'data/menu.properties';
    const model = source === 'data/menu.properties' ? menuModel : R.build(props(source));
    const parts = R.page(model);
    // each part is written up to the first closing tag of its element: it must not contain one
    if (/<\/nav>/i.test(parts.nav) || /<\/div>/i.test(parts.body) || /<\/ul>/i.test(parts.legend)) fail(`${file}: HTML inatteso nella carta`);

    html = replaceInner(html, /<nav\b[^>]*\bdata-carta-nav\b[^>]*>/, 'nav', parts.nav, { hidden: parts.navHidden ? true : null }, `${file} barra`);
    html = replaceInner(html, /<div\b[^>]*\bdata-carta-body\b[^>]*>/, 'div', `\n      ${NOTE}${parts.body}\n    `, {}, `${file} carta`);
    if (/\bdata-carta-legend\b/.test(html)) {
      html = replaceInner(html, /<ul\b[^>]*\bdata-carta-legend\b[^>]*>/, 'ul', parts.legend, {}, `${file} legenda`);
    }
    html = html.replace(/<main\b[^>]*\bdata-carta-page\b[^>]*>/, (tag) => setAttr(tag, 'data-generato', R.pageFingerprint(parts)));

    // background photo (it fades in when the page has JavaScript)
    html = html.replace(/<img\b[^>]*\bdata-foto="([^"]+)"[^>]*>/g, (tag, key) => {
      const src = foto.get(`${key}.foto`);
      return src ? setAttr(tag, 'src', src) : tag;
    });

    // the menu as structured data for Google, next to the page's own address
    const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    const title = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || 'Menu').split(' — ')[0].trim();
    const json = JSON.stringify(menuJsonLd(model, title, canonical)).replace(/</g, '\\u003c');
    const script = `<script type="application/ld+json" data-generato="menu">${json}</script>`;
    html = /<script type="application\/ld\+json" data-generato="menu">[\s\S]*?<\/script>/.test(html)
      ? html.replace(/<script type="application\/ld\+json" data-generato="menu">[\s\S]*?<\/script>/, () => script)
      : html.replace('</head>', () => `  ${script}\n</head>`);

    const voci = model.categorie.reduce((n, c) => n + c.voci.length, 0);
    notes.push(`${model.categorie.length} ${model.categorie.length === 1 ? "categoria" : "categorie"}, ${voci} voci (${source})`);
  }

  // "La carta" categories in the site's menus
  let lists = 0;
  html = html.replace(/(<ul\b[^>]*\bdata-carta-links(?:="([^"]*)")?[^>]*>)([\s\S]*?)(<\/ul>)/g, (all, open, kind) => {
    lists++;
    const inner = R.cartaLinks(menuModel, kind === 'tutta');
    return setAttr(open, 'data-generato', R.fingerprint(inner)) + inner + '</ul>';
  });
  if (lists) notes.push(`${lists} ${lists === 1 ? 'elenco' : 'elenchi'} "La carta" nel menu`);

  if (!notes.length) continue;
  summary.push(`  ${file}: ${notes.join('; ')}`);
  if (html !== before) {
    changed.push(file);
    if (!CHECK) fs.writeFileSync(path.join(ROOT, file), html);
  }
}

console.log(summary.join('\n'));
if (CHECK) {
  if (changed.length) {
    console.error(`  DA AGGIORNARE: ${changed.join(', ')} (eseguire: node deploy/genera-html.js)`);
    process.exit(1);
  }
  console.log('  Pagine aggiornate rispetto ai file .properties.');
} else {
  console.log(changed.length ? `  Pagine riscritte: ${changed.join(', ')}` : '  Nessuna modifica: le pagine erano già aggiornate.');
}
