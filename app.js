const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plain = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const bottles = n => `${n} ${n === 1 ? 'bottle' : 'bottles'}`;
const TYPES = ['Red', 'White', 'Rosé', 'Sparkling', 'Sweet and fortified', 'Not sorted yet'];

// Storage. The demo uses this browser; the private version will swap in a database here.
const store = {
  key: 'wine-cellar-demo',
  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.key));
      // Demo wines saved before a field existed pick it up from the sample.
      if (Array.isArray(saved)) return saved.map(w => ({ ...window.SAMPLE_WINES.find(s => s.id === w.id), ...w }));
    } catch {}
    return structuredClone(window.SAMPLE_WINES);
  },
  save(wines) { try { localStorage.setItem(this.key, JSON.stringify(wines)); } catch {} },
  clear() { try { localStorage.removeItem(this.key); } catch {} },
};

// "Gevrey-Chambertin, Côte de Nuits": the exact place, then the heading it sits under.
const subregionText = w => { const p = PLACES.of(w); return [p.smaller, p.subregion].filter(Boolean).join(', '); };

// Every column: its heading, the value it sorts by, and what the cell shows.
const COLUMNS = {
  name: { label: 'Wine', value: w => w.name },
  vintage: { label: 'Vintage', value: w => w.vintage, show: w => esc(w.vintage || 'NV') },
  qty: { label: 'Bottles', value: w => w.qty, show: w => esc(w.qty), mostFirst: true },
  type: { label: 'Type', value: w => TYPES.indexOf(w.type), show: w => esc(w.type), optional: true },
  country: { label: 'Country', value: INSIGHTS.countryOf, show: w => esc(INSIGHTS.countryOf(w)), optional: true },
  region: { label: 'Region', value: INSIGHTS.regionOf, show: w => esc(INSIGHTS.regionOf(w)), optional: true },
  subregion: { label: 'Subregion', value: INSIGHTS.subregionOf, show: w => esc(subregionText(w)), optional: true },
  window: { label: 'Drinking window', value: w => w.to || w.from, show: windowCell, optional: true },
  grape: { label: 'Grape', value: w => w.grape, optional: true },
  shelf: { label: 'Shelf', value: w => w.shelf, optional: true },
  value: { label: 'Value', value: w => w.value || null, show: w => w.value ? esc(INSIGHTS.money(w.value)) : '', optional: true, mostFirst: true },
  rarity: { label: 'Rarity', value: w => w.rarity || null, show: w => esc(INSIGHTS.RARITY[w.rarity]?.[0]), optional: true, mostFirst: true },
};

// Which columns show and how they sort, remembered in this browser.
const view = { columns: ['type', 'region', 'window'], sort: 'type', down: false };
try {
  const saved = JSON.parse(localStorage.getItem('wine-cellar-view'));
  if (Array.isArray(saved?.columns)) view.columns = saved.columns.filter(c => COLUMNS[c]?.optional);
  if (COLUMNS[saved?.sort]) { view.sort = saved.sort; view.down = !!saved.down; }
} catch {}
function saveView() { try { localStorage.setItem('wine-cellar-view', JSON.stringify(view)); } catch {} }

const compare = (a, b) => typeof a === 'number' ? a - b : a.localeCompare(b, undefined, { numeric: true });
function sorted(list) {
  // Ties fall back to type, region, name, then vintage. Blanks always go last.
  const by = (key, down) => (a, b) => {
    const [x, y] = [a, b].map(COLUMNS[key].value);
    const [noX, noY] = [x, y].map(v => v === null || v === undefined || v === '');
    if (noX || noY) return noX - noY;
    return compare(x, y) * (down ? -1 : 1);
  };
  const order = [by(view.sort, view.down), ...['type', 'region', 'name', 'vintage'].map(k => by(k))];
  return [...list].sort((a, b) => { for (const f of order) { const r = f(a, b); if (r) return r; } return 0; });
}

let wines = store.load(), openId = null, type = null, editId = null, toastTimer;

function timing(w) {
  const year = new Date().getFullYear();
  if (!w.from && !w.to) return '';
  if (w.from > year) return `Hold until ${w.from}${w.to ? `, then best by ${w.to}` : ''}`;
  if (!w.to) return 'Ready to drink';
  if (w.to < year) return `Was best by ${w.to}, so open it soon`;
  return w.to === year ? 'Ready, best this year' : `Ready, best by ${w.to}`;
}

// A word is added only when a wine needs attention; plain years mean it is ready.
function status(w) {
  const year = new Date().getFullYear();
  if (!w.from && !w.to) return 'none';
  if (w.from > year) return 'hold';
  if (w.to && w.to < year) return 'past';
  return w.to && w.to <= year + 1 ? 'soon' : 'ready';
}
function windowCell(w) {
  if (!w.from && !w.to) return '';
  const years = w.from && w.to ? `${w.from}–${w.to}` : w.from ? `From ${w.from}` : `By ${w.to}`;
  const word = { hold: 'Hold', soon: 'Soon', past: 'Past' }[status(w)];
  return `${esc(years)}${word ? ` <b class="${status(w)}">${word}</b>` : ''}`;
}

// Filters, one per column. They combine with each other, the search box and the type links.
// The type filter shares its state with the type links, so the two can't disagree.
let filters = {}, filtersOpen = false;
const BLANK = '(blank)';
const WINDOWS = [['now', 'Ready to drink'], ['ready', 'Ready, no rush'], ['soon', 'Drink soon'], ['hold', 'Hold'], ['past', 'Past'], ['none', 'No dates']];
const COUNTS = [['1', 'Last bottle'], ['2+', '2 or more'], ['4+', '4 or more'], ['6+', '6 or more']];
// A filter that lists every value the wines have.
const listed = valueOf => ({
  options: owned => [...new Set(owned.map(w => valueOf(w) || BLANK))].sort((a, b) => (a === BLANK) - (b === BLANK) || compare(a, b)).map(v => [v, v]),
  test: (w, v) => (valueOf(w) || BLANK) === v,
});
const FILTERS = {
  name: { test: (w, v) => plain(v).split(/\s+/).every(q => plain(w.name).includes(q)) },
  vintage: { test: (w, v) => (!v.min && !v.max) || !!w.vintage && (!v.min || w.vintage >= v.min) && (!v.max || w.vintage <= v.max) },
  qty: { options: () => COUNTS, test: (w, v) => v === '1' ? w.qty === 1 : w.qty >= parseInt(v, 10) },
  type: { options: owned => TYPES.filter(t => owned.some(w => w.type === t)).map(t => [t, t]) },
  country: listed(INSIGHTS.countryOf),
  region: listed(INSIGHTS.regionOf),
  subregion: listed(INSIGHTS.subregionOf),
  window: { options: () => WINDOWS, test: (w, v) => v === 'now' ? ['ready', 'soon'].includes(status(w)) : status(w) === v },
  grape: listed(w => w.grape),
  shelf: listed(w => w.shelf),
  value: {
    options: () => [...INSIGHTS.PRICES.map(([low, , label]) => [String(low), label]), ['none', 'No value yet']],
    test: (w, v) => v === 'none' ? !w.value : !!w.value && INSIGHTS.PRICES.some(([low, high]) => String(low) === v && w.value >= low && w.value < high),
  },
  rarity: { options: () => [...Object.entries(INSIGHTS.RARITY).map(([k, [label]]) => [k, label]), ['none', 'Not rated yet']], test: (w, v) => String(w.rarity || 'none') === v },
};
function filterCell(c, owned) {
  const label = `Filter by ${COLUMNS[c].label.toLowerCase()}`;
  if (c === 'name') return `<input id="filter-name" data-filter="name" type="text" placeholder="Contains" aria-label="${label}" autocomplete="off">`;
  if (c === 'vintage') return ['min', 'max'].map(k => `<input id="filter-vintage-${k}" data-filter="vintage" data-part="${k}" inputmode="numeric" maxlength="4" placeholder="${k === 'min' ? 'From' : 'To'}" aria-label="Vintage ${k === 'min' ? 'from' : 'to'}" autocomplete="off">`).join('');
  return `<select id="filter-${c}" data-filter="${c}" aria-label="${label}"><option value="">Any</option>${FILTERS[c].options(owned).map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`;
}
function clearFilters() { filters = {}; type = null; $('search').value = ''; }
function wineRow(w, shown) {
  const open = w.id === openId, id = esc(w.id);
  const row = `<tr data-row="${id}"${open ? ' class="open"' : ''}><th scope="row"><button data-toggle="${id}" aria-expanded="${open}">${esc(w.name)}</button></th>${
    shown.slice(1).map(c => `<td class="${c}">${COLUMNS[c].show ? COLUMNS[c].show(w) : esc(w[c])}</td>`).join('')}</tr>`;
  if (!open) return row;
  const hidden = c => !shown.includes(c);
  const facts = [hidden('type') && w.type, hidden('subregion') && subregionText(w), hidden('region') && INSIGHTS.regionOf(w), hidden('country') && INSIGHTS.countryOf(w), hidden('grape') && w.grape, hidden('shelf') && w.shelf && `Shelf ${w.shelf}`].filter(Boolean).join(', ');
  const when = hidden('window') ? timing(w) : '';
  const worth = [w.value && `About ${INSIGHTS.money(w.value)} a bottle (${w.valueSource || 'source not given'}${w.valueDate ? `, ${w.valueDate}` : ''})`,
    INSIGHTS.RARITY[w.rarity] && `${INSIGHTS.RARITY[w.rarity][0]}${w.rarityReason ? `: ${w.rarityReason}` : ''}`].filter(Boolean).join('. ');
  return `${row}<tr class="more"><td colspan="${shown.length}"><div>${when ? `<p class="when">${esc(when)}</p>` : ''}${facts ? `<p>${esc(facts)}</p>` : ''}${worth ? `<p>${esc(worth)}.</p>` : ''}${w.notes ? `<p>${esc(w.notes)}</p>` : ''}
    <div class="actions"><button class="primary" data-drank="${id}">Drank it</button><button data-edit="${id}">Edit</button></div></div></td></tr>`;
}

let headHTML = '';
function renderHead(shown, owned) {
  const html = `<tr>${shown.map(c => {
    const on = view.sort === c;
    return `<th scope="col" class="${c}"${on ? ` aria-sort="${view.down ? 'descending' : 'ascending'}"` : ''}><button data-sort="${c}">${COLUMNS[c].label}<span aria-hidden="true">${on ? (view.down ? '↓' : '↑') : ''}</span></button></th>`;
  }).join('')}</tr>${filtersOpen ? `<tr class="filters">${shown.map(c => `<td class="${c}"><div>${filterCell(c, owned)}</div></td>`).join('')}</tr>` : ''}`;
  // Rebuild only when something changed, so typing in a filter is never interrupted.
  if (html !== headHTML) {
    const { id, dataset } = document.activeElement ?? {};
    $('table-head').innerHTML = headHTML = html;
    if (dataset?.sort) document.querySelector(`[data-sort="${dataset.sort}"]`)?.focus({ preventScroll: true });
    else if (dataset?.filter) $(id)?.focus({ preventScroll: true });
  }
  for (const field of $('table-head').querySelectorAll('[data-filter]')) {
    const { filter, part } = field.dataset;
    if (field === document.activeElement && field.tagName === 'INPUT') continue;
    field.value = filter === 'type' ? type ?? '' : part ? filters.vintage?.[part + 'Text'] ?? '' : filters[filter] ?? '';
  }
}

function render() {
  const { toggle } = document.activeElement?.dataset ?? {};
  const owned = wines.filter(w => w.qty > 0);
  const count = list => list.reduce((n, w) => n + w.qty, 0);
  const present = TYPES.filter(t => owned.some(w => w.type === t));
  if (!present.includes(type)) type = null;
  // Forget a choice that no longer exists, such as a region whose last bottle was drunk.
  for (const c of ['country', 'region', 'subregion', 'grape', 'shelf']) if (filters[c] && !owned.some(w => FILTERS[c].test(w, filters[c]))) delete filters[c];

  $('total').textContent = bottles(count(owned));
  $('types').innerHTML = present.length < 2 ? '' : [null, ...present].map(t =>
    `<button data-type="${esc(t ?? '')}" aria-pressed="${t === type}">${t ?? 'All'}${t ? ` ${count(owned.filter(w => w.type === t))}` : ''}</button>`).join('');

  const words = plain($('search').value).split(/\s+/).filter(Boolean);
  const active = Object.keys(filters);
  const matches = owned.filter(w => (!type || w.type === type) &&
    active.every(c => FILTERS[c].test(w, filters[c])) &&
    words.every(q => plain([w.vintage || 'NV', w.name, w.grape, w.region, INSIGHTS.countryOf(w), PLACES.of(w).search, w.type, w.shelf].join(' ')).includes(q)));

  const unsure = owned.filter(w => PLACES.of(w).state === 'check');
  $('places').hidden = !unsure.length;
  $('places').textContent = `${unsure.length} to check`;
  $('places').setAttribute('aria-label', `${unsure.length} ${unsure.length === 1 ? 'wine' : 'wines'} with a place to check`);
  renderPlaces(unsure);

  $('filter').textContent = active.length ? `Filter (${active.length})` : 'Filter';
  $('filter').setAttribute('aria-expanded', filtersOpen);
  $('matching').hidden = !(active.length || words.length || type) || !owned.length;
  $('matching').firstElementChild.textContent = `Showing ${count(matches)} of ${bottles(count(owned))}.`;

  const shown = Object.keys(COLUMNS).filter(c => !COLUMNS[c].optional || view.columns.includes(c));
  $('scroll').hidden = !owned.length;
  renderHead(shown, owned);
  $('rows').innerHTML = sorted(matches).map(w => wineRow(w, shown)).join('');
  $('empty').hidden = matches.length > 0;
  $('empty').textContent = owned.length ? 'No wines match that.' : 'No wines yet. Add your first one above.';
  if (toggle) document.querySelector(`[data-toggle="${CSS.escape(toggle)}"]`)?.focus({ preventScroll: true });
  renderHome(owned);
  renderAnalytics(owned);
}

// Labels that could mean more than one place. Nothing depends on answering.
function renderPlaces(unsure) {
  $('places-list').innerHTML = unsure.map(w => {
    const { id, options } = PLACES.of(w), choice = (value, text) => `<button data-wine="${esc(w.id)}" data-place="${esc(value)}">${esc(text)}</button>`;
    return `<section><h3>${esc(`${w.vintage || 'NV'} ${w.name}`)}</h3><p>${id ? `Shown under ${esc(PLACES.all.get(id).name)} for now.` : 'Not placed for now.'}</p>
      <div>${options.map(o => choice(o, PLACES.all.get(o).name)).join('')}${choice(id ?? 'none', id ? `Just ${PLACES.all.get(id).name}` : 'None of these')}</div></section>`;
  }).join('');
}
$('places').addEventListener('click', () => $('places-dialog').showModal());
$('places-list').addEventListener('click', e => {
  const d = e.target.closest('[data-place]')?.dataset;
  if (!d) return;
  if (document.querySelectorAll('#places-list section').length === 1) $('places-dialog').close();
  change('Saved.', patch(d.wine, { place: d.place }));
  $('places-list').querySelector('button')?.focus();
});
// While editing: where the app will show this wine.
function notePlace() {
  const f = $('edit-form').elements, typed = { name: f.name.value, region: f.region.value, country: f.country.value };
  const w = wines.find(x => x.id === editId), p = PLACES.of(samePlace(w, typed) ? { ...typed, place: w.place } : typed);
  const at = p.id ? PLACES.describe(p.id) : '';
  $('place-note').textContent = p.state === 'check' ? `${at ? `Shown under ${at}. ` : ''}Could be ${p.options.map(o => PLACES.all.get(o).name).join(' or ')}.` : at ? `Shown under ${at}.` : '';
}
const samePlace = (w, f) => ['name', 'region', 'country'].every(k => (w[k] ?? '') === f[k].trim());

// Pages: #home, #cellar and #analytics. A country opens within Home.
function showPage() {
  const page = ['cellar', 'analytics'].find(p => location.hash === '#' + p) ?? 'home';
  for (const p of document.querySelectorAll('[data-page]')) p.hidden = p.dataset.page !== page;
  for (const a of document.querySelectorAll('.pages a')) a.hash === '#' + page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  render();
  scrollTo(0, 0);
}
// Opens the cellar showing one group, such as everything from Italy. Within narrows it further, such as { country: 'Italy' }.
function openGroup(column, value, within = {}) {
  clearFilters();
  for (const [c, v] of Object.entries({ ...within, [column]: value })) {
    if (COLUMNS[c].optional && !view.columns.includes(c)) {
      view.columns = optional.filter(o => o === c || view.columns.includes(o));
      $('column-' + c).checked = true;
      saveView();
    }
    if (c === 'type') type = v; else filters[c] = v || BLANK;
  }
  location.hash = 'cellar';
  render();
}

// Help me choose: one suggestion, with two alternatives that can be swapped in.
let picked = 0;
function renderSuggestion() {
  const meal = { cuisine: $('cuisine').value, main: $('main').value };
  const options = PAIRING.suggest(wines, meal);
  const best = options[picked] ?? options[0];
  if (!best) { $('suggestion').innerHTML = '<p>Add some wines first, then come back for a suggestion.</p>'; return; }
  const w = best.wine;
  const title = x => esc(`${x.vintage || 'NV'} ${x.name}`);
  const why = best.fit === null ? 'Choose a cuisine, an ingredient or both to match it to your meal.'
    : best.fit === 'weak' ? `This isn't a natural match for the meal. If you're buying, look for a ${PAIRING.idealStyles(meal).join(' or a ')}.`
    : `${best.fit === 'great' ? 'A great match' : 'A good match'}: ${best.style}. ${PAIRING.reasons(meal)}`;
  $('suggestion').innerHTML = `<h3>${title(w)}</h3>
    <p>${esc([w.grape, subregionText(w), INSIGHTS.regionOf(w), w.shelf && `Shelf ${w.shelf}`].filter(Boolean).join(', '))}</p>
    <p class="when">${esc(why)}</p>
    <p class="when">${esc(timing(w) || 'No drinking window recorded')}.</p>
    <button class="primary" data-drank="${esc(w.id)}">Drank it</button>
    ${options.length > 1 ? `<div class="others"><p>Or try</p>${options.map((o, i) => o === best ? '' : `<button data-pick="${i}">${title(o.wine)}</button>`).join('')}</div>` : ''}`;
}
for (const [id, first, list] of [['cuisine', 'Any', PAIRING.cuisines], ['main', 'Any', PAIRING.mains]]) {
  $(id).innerHTML = `<option value="">${first}</option>` + list.map(x => `<option>${x}</option>`).join('');
  $(id).addEventListener('change', () => { picked = 0; renderSuggestion(); });
}
$('choose').addEventListener('click', () => { picked = 0; renderSuggestion(); $('choose-dialog').showModal(); });

function toast(message, undo) {
  const [text, button] = $('toast').children;
  text.textContent = message;
  button.hidden = !undo;
  button.onclick = () => { $('toast').hidden = true; undo(); };
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 8000);
}

// Every change goes through here, so every change can be undone.
function change(message, next) {
  const before = wines;
  wines = next;
  store.save(wines);
  render();
  toast(message, () => { wines = before; store.save(wines); render(); });
}
const patch = (id, fields) => wines.map(w => w.id === id ? { ...w, ...fields } : w);

// Adding needs only a name: read the vintage and guess the type from the words.
const GUESSES = [
  ['Sparkling', /champagne|prosecco|cava|cremant|sparkling|brut/],
  ['Sweet and fortified', /\bport\b|sherry|madeira|sauternes|tokaji|ice wine|moscato/],
  ['Rosé', /\brose\b|rosado|rosato/],
  ['White', /chardonnay|chablis|sauvignon blanc|sancerre|riesling|pinot gri|albarino|chenin|viognier|gruner|gewurz|semillon|vermentino|\bwhite\b|blanc\b/],
  ['Red', /cabernet|merlot|pinot noir|syrah|shiraz|malbec|zinfandel|nebbiolo|barolo|barbaresco|barbera|sangiovese|chianti|brunello|tempranillo|rioja|grenache|garnacha|chateauneuf|beaujolais|gamay|carmenere|\bred\b/],
];
function wineFromText(text) {
  const vintage = +text.match(/\b(18|19|20)\d\d\b/)?.[0] || null;
  const name = (vintage ? text.replace(vintage, '') : text).replace(/\bNV\b/, '').replace(/\s+/g, ' ').trim() || text;
  const guess = GUESSES.find(([, words]) => words.test(plain(name)));
  return { vintage, name, type: guess ? guess[0] : 'Not sorted yet', region: '', grape: '', shelf: '', notes: '', from: null, to: null };
}

document.addEventListener('click', e => {
  const button = e.target.closest('button') || e.target.closest('tr[data-row]')?.querySelector('button');
  if (!button) return;
  const d = button.dataset;
  if ('toggle' in d) { openId = openId === d.toggle ? null : d.toggle; render(); }
  else if ('sort' in d) {
    view.down = view.sort === d.sort ? !view.down : !!COLUMNS[d.sort].mostFirst;
    view.sort = d.sort;
    saveView();
    render();
  } else if ('type' in d) { type = d.type || null; render(); document.querySelector('nav [aria-pressed=true]')?.focus(); }
  else if ('go' in d) openGroup(d.go, d.value, d.within && JSON.parse(d.within));
  else if ('clear' in d) { clearFilters(); render(); $('search').focus(); }
  else if ('close' in d) button.closest('dialog').close();
  else if ('pick' in d) { picked = +d.pick; renderSuggestion(); $('suggestion').querySelector('.primary').focus(); }
  else if ('drank' in d) {
    button.closest('dialog')?.close();
    const w = wines.find(x => x.id === d.drank);
    change(w.qty > 1 ? `Enjoy. ${w.qty - 1} left.` : 'Enjoy. That was your last one.', patch(w.id, { qty: w.qty - 1 }));
    document.querySelector(`[data-toggle="${CSS.escape(w.id)}"]`)?.focus();
  } else if ('edit' in d) {
    const w = wines.find(x => x.id === d.edit), form = $('edit-form');
    editId = w.id;
    for (const field of form.elements) if (field.name) field.value = w[field.name] ?? '';
    form.elements.to.setCustomValidity('');
    notePlace();
    $('edit-dialog').showModal();
  }
});

const optional = Object.keys(COLUMNS).filter(c => COLUMNS[c].optional);
$('column-options').innerHTML = optional.map(c =>
  `<label><input type="checkbox" id="column-${c}"${view.columns.includes(c) ? ' checked' : ''}> ${COLUMNS[c].label}</label>`).join('');
$('column-options').addEventListener('change', () => {
  view.columns = optional.filter(c => $('column-' + c).checked);
  // Never leave the list sorted or filtered by something you can't see.
  for (const c of optional) if (!view.columns.includes(c)) { delete filters[c]; if (c === 'type') type = null; }
  if (COLUMNS[view.sort].optional && !view.columns.includes(view.sort)) { view.sort = 'name'; view.down = false; }
  saveView();
  render();
});
document.addEventListener('click', e => { if (!$('columns').contains(e.target)) $('columns').open = false; });
$('columns').addEventListener('keydown', e => {
  if (e.key === 'Escape') { $('columns').open = false; $('columns').querySelector('summary').focus(); }
});

$('filter').addEventListener('click', () => {
  filtersOpen = !filtersOpen;
  render();
  // On a phone, focusing would throw up the keyboard.
  if (filtersOpen && matchMedia('(hover: hover)').matches) $('filter-name').focus({ preventScroll: true });
});
$('table-head').addEventListener('input', e => {
  const { filter, part } = e.target.dataset, value = e.target.value.trim();
  if (!filter) return;
  if (filter === 'type') type = value || null;
  else if (part) {
    // Only a complete year counts, so the list doesn't empty while you type one.
    const v = { ...filters.vintage, [part + 'Text']: value, [part]: /^\d{4}$/.test(value) ? +value : null };
    if (v.min || v.max || v.minText || v.maxText) filters.vintage = v; else delete filters.vintage;
  } else if (value) filters[filter] = value;
  else delete filters[filter];
  render();
});

$('search').addEventListener('input', render);
$('add').addEventListener('click', () => { $('add-form').reset(); $('add-dialog').showModal(); });
$('add-form').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('add-name').value.trim();
  if (!text) return;
  const wine = { ...wineFromText(text), id: 'w' + Date.now().toString(36), qty: +$('add-qty').value };
  $('add-dialog').close();
  clearFilters(); openId = wine.id;
  location.hash = 'cellar';
  change(`Added ${bottles(wine.qty)}.`, [...wines, wine]);
  document.querySelector(`[data-toggle="${wine.id}"]`)?.scrollIntoView({ block: 'center' });
});
$('edit-form').addEventListener('input', () => { $('edit-form').elements.to.setCustomValidity(''); notePlace(); });
$('edit-form').addEventListener('submit', e => {
  e.preventDefault();
  const f = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
  for (const k of ['vintage', 'qty', 'from', 'to', 'value', 'rarity']) f[k] = f[k] === '' ? null : +f[k];
  if (f.from && f.to && f.to < f.from) {
    e.target.elements.to.setCustomValidity('This is earlier than "Drink from".');
    e.target.elements.to.reportValidity();
    return;
  }
  if (f.value !== (wines.find(w => w.id === editId).value ?? null)) Object.assign(f, { valueSource: f.value ? 'Entered by hand' : '', valueDate: f.value ? new Date().toLocaleDateString('en-CA') : '' });
  // A chosen place belongs to the words it was chosen for.
  if (!samePlace(wines.find(w => w.id === editId), f)) f.place = '';
  $('edit-dialog').close();
  change('Saved.', patch(editId, f));
});
$('reset').addEventListener('click', () => { openId = null; change('Back to the original demo wines.', structuredClone(window.SAMPLE_WINES)); });

$('edit-form').elements.type.innerHTML = TYPES.map(t => `<option>${t}</option>`).join('');
$('edit-form').elements.rarity.innerHTML = '<option value="">Not rated</option>' + Object.entries(INSIGHTS.RARITY).map(([k, [label]]) => `<option value="${k}">${label}</option>`).join('');
$('countries').innerHTML = Object.keys(INSIGHTS.COUNTRIES).map(c => `<option value="${c}">`).join('');
$('regions').innerHTML = [...PLACES.all.values()].filter(p => p.depth).map(p => `<option value="${esc(p.name)}">`).join('');
addEventListener('hashchange', showPage);
showPage();
