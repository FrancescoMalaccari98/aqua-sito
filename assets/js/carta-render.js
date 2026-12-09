/* Aqua — how a menu (.properties file) becomes HTML
   One single piece of code, used in two places:
   - in the browser, by carta.js and menu.js (menu.html and food.html, the site's menu);
   - by deploy/genera-html.js, which writes the same HTML into the pages beforehand, so that
     search engines and browsers without JavaScript read the whole menu.
   It only turns data into text: no page access here (it also runs outside the browser). */
(() => {
  const ICONS = 'assets/icons/bicchieri.svg?v=3';

  /* ---------- From the file to the menu model ---------- */
  const build = (props) => {
    const get = (k, d = '') => (props.has(k) ? props.get(k) : d);
    const list = (k) => get(k).split(',').map((s) => s.trim()).filter(Boolean);

    const bicchieri = {};
    props.forEach((v, k) => { const m = k.match(/^bicchiere\.([\w-]+)$/); if (m) bicchieri[m[1]] = v; });

    const categorie = list('categorie').map((id) => {
      const nums = new Set();
      props.forEach((_, k) => {
        const m = k.match(new RegExp(`^${id}\\.(\\d+)\\.`));
        if (m) nums.add(Number(m[1]));
      });
      // categoria.ID.prezzo / .prezzo.bottiglia / .bicchiere: the value of every item without its own
      const cat = (campo) => get(`categoria.${id}.${campo}`);
      const voci = [...nums].sort((a, b) => a - b).map((n) => {
        const f = (campo) => get(`${id}.${n}.${campo}`);
        // "prezzo = -": no glass price, not even the category one (e.g. a wine sold only by the bottle)
        const soloBottiglia = f('prezzo') === '-';
        return {
          nome: f('nome'),
          ingredienti: f('ingredienti'),
          prezzo: soloBottiglia ? '' : f('prezzo') || cat('prezzo'),
          soloBottiglia,
          bottiglia: f('prezzo.bottiglia') || cat('prezzo.bottiglia'),
          bicchiere: (f('bicchiere') || cat('bicchiere')).toLowerCase(),
          gruppo: f('gruppo'),
        };
      }).filter((v) => v.nome);
      return {
        id,
        titolo: get(`categoria.${id}.titolo`, id),
        descrizione: get(`categoria.${id}.descrizione`),
        // categoria.ID.gruppi = titoli: the group headings look like category titles (e.g. "Salato" in the food menu)
        gruppiTitoli: get(`categoria.${id}.gruppi`).toLowerCase() === 'titoli',
        voci,
      };
    }).filter((c) => c.voci.length);

    return {
      valuta: get('carta.valuta', '€'),
      bicchieri,
      categorie,
    };
  };

  /* ---------- HTML snippets ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const glass = (model, id, cls = 'glass') => {
    if (!id) return '';
    const nome = model.bicchieri[id] || id;
    return `<span class="${cls}" title="Servito in ${esc(nome.toLowerCase())}">`
      + `<svg aria-hidden="true" focusable="false"><use href="${ICONS}#${esc(id)}"></use></svg>`
      + `<span class="sr-only">Servito in ${esc(nome.toLowerCase())}</span></span>`;
  };

  // "da 4" in the file becomes "da € 4" (starting price); an empty price leaves the slot empty.
  // kind and label: the bottle or glass column, with its name for screen readers
  const amount = (model, value, kind, label) => {
    if (!value) return '<span class="drink__price"></span>';
    const m = value.match(/^da\s+(.+)$/i);
    const cls = `drink__price${kind ? ` drink__price--${kind}` : ''}`;
    const cur = `<span class="drink__cur">${esc(model.valuta)}</span>`;
    const sr = label ? `<span class="sr-only"> ${label}</span>` : '';
    return m
      ? `<span class="${cls}"><span class="drink__from">da</span> ${cur} ${esc(m[1])}${sr}</span>`
      : `<span class="${cls}">${cur} ${esc(value)}${sr}</span>`;
  };
  const price = (model, v) => amount(model, v.prezzo);
  // both prices (e.g. the wines): two columns at the end of the line, glass then bottle;
  // a bottle-only item keeps the columns, with the glass one empty
  const twoPrices = (v) => Boolean(v.bottiglia && (v.prezzo || v.soloBottiglia));

  const drink = (model, v) => {
    const prices = twoPrices(v)
      ? `<span class="drink__prices">${amount(model, v.prezzo, 'glass', 'al calice')}${amount(model, v.bottiglia, 'bottle', 'in bottiglia')}</span>`
      : price(model, v);
    return `
    <li class="drink"${v.bicchiere ? ` data-glass="${esc(v.bicchiere)}"` : ''}>
      ${glass(model, v.bicchiere, 'drink__glass')}
      <span class="drink__name">${esc(v.nome)}</span>${v.prezzo || twoPrices(v) ? `<span class="drink__leader" aria-hidden="true"></span>${prices}` : ''}
      ${v.ingredienti ? `<span class="drink__notes">${esc(v.ingredienti)}</span>` : ''}
      ${v.bottiglia && !twoPrices(v) ? `<span class="drink__bottle">Bottiglia ${esc(model.valuta)} ${esc(v.bottiglia)}</span>` : ''}
    </li>`;
  };

  // headings of the two price columns, with the bottle and glass icons
  const columns = () => {
    const col = (icon, label) => `<span class="drinks__col"><svg aria-hidden="true" focusable="false"><use href="${ICONS}#${icon}"></use></svg>${label}</span>`;
    return `<li class="drinks__cols" aria-hidden="true">${col('calice', 'Calice')}${col('bottiglia', 'Bottiglia')}</li>`;
  };

  // A category's items, with a small heading each time the group changes (e.g. the gin families)
  const drinks = (model, voci, asTitles = false) => {
    let last = '';
    const heading = (g) => (asTitles
      ? `<li class="drinks__group drinks__group--title"><h2 class="carta__title">${esc(g)}</h2></li>`
      : `<li class="drinks__group">${esc(g)}</li>`);
    return (voci.some(twoPrices) ? columns() : '') + voci.map((v) => {
      const head = v.gruppo && v.gruppo !== last ? heading(v.gruppo) : '';
      if (v.gruppo) last = v.gruppo;
      return head + drink(model, v);
    }).join('');
  };

  const legend = (model) => {
    const used = [...new Set(model.categorie.flatMap((c) => c.voci.map((v) => v.bicchiere)).filter(Boolean))];
    return used.map((id) => `<li>${glass(model, id, 'legend__glass')}<span>${esc(model.bicchieri[id] || id)}</span></li>`).join('');
  };

  /* ---------- The parts of a menu page (menu.html, food.html) ---------- */
  const page = (model) => {
    // with a single category the page title already says it all: no category bar, no heading
    const single = model.categorie.length < 2;
    const nav = model.categorie.map((c) => `<a href="#${esc(c.id)}">${esc(c.titolo)}</a>`).join('');
    const body = model.categorie.map((c) => `
        <section class="carta__cat" id="${esc(c.id)}" aria-labelledby="t-${esc(c.id)}">
          <h2 class="carta__title${single ? ' sr-only' : ''}" id="t-${esc(c.id)}">${esc(c.titolo)}</h2>
          ${c.descrizione ? `<p class="carta__desc">${esc(c.descrizione)}</p>` : ''}
          <ul class="drinks${c.voci.some((v) => v.bicchiere) ? '' : ' drinks--plain'}">${drinks(model, c.voci, c.gruppiTitoli)}</ul>
        </section>`).join('');
    return { navHidden: single, nav, body, legend: legend(model) };
  };

  /* ---------- "La carta" in the site's menus: one link per category ----------
     withAll: the list ends with "Tutta la carta" (the full-screen menu and the header list) */
  const cartaLinks = (model, withAll) => {
    // --i staggers the entrance of each item
    const items = model.categorie.map((c, i) => `<li style="--i:${i}"><a href="menu#${encodeURIComponent(c.id)}">${esc(c.titolo)}</a></li>`).join('');
    return items + (withAll
      ? `<li class="mobile-menu__all" style="--i:${model.categorie.length}"><a href="menu">Tutta la carta <span aria-hidden="true">→</span></a></li>` : '');
  };

  /* ---------- Fingerprint of a piece of HTML ----------
     The pages carry the fingerprint of the HTML written in advance: if the browser, reading the
     .properties file, gets the same fingerprint, the page is already right and nothing is redrawn. */
  const fingerprint = (text) => {
    let h = 0x811c9dc5; // FNV-1a, 32 bit
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  };
  const pageFingerprint = (parts) => fingerprint([parts.navHidden, parts.nav, parts.body, parts.legend].join('\u0000'));

  window.AquaCartaRender = { build, esc, glass, price, drink, drinks, legend, page, cartaLinks, fingerprint, pageFingerprint, ICONS };
})();
