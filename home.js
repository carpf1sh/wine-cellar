// Homepage: the collection by type (glasses), by country (maps or flags, opening onto regions),
// or by readiness (what to drink, year by year).
const PICTURE = { by: { type: 'Type', country: 'Country', window: 'Readiness' }, as: { maps: 'Maps', flags: 'Flags' } };
const picture = { by: 'type', as: 'maps' };
try {
  const saved = JSON.parse(localStorage.getItem('wine-cellar-picture'));
  if (PICTURE.by[saved?.by]) picture.by = saved.by;
  if (PICTURE.as[saved?.as]) picture.as = saved.as;
} catch {}

// Each type has its own glass. All stand on the same line, drawn to a common scale.
// Bowl outline, its top and bottom, and the stem (none for the tumbler).
const GLASSES = {
  Red: { colour: '#a3224a', bowl: 'M30 12C10 44 6 98 60 106C114 98 110 44 90 12', top: 12, bottom: 106, foot: 30 },
  White: { colour: '#e2c65b', bowl: 'M42 38C31 64 31 108 60 114C89 108 89 64 78 38', top: 38, bottom: 114, foot: 25 },
  'Rosé': { colour: '#f2929f', bowl: 'M27 46C42 62 36 72 37 88C39 108 48 116 60 116C72 116 81 108 83 88C84 72 78 62 93 46', top: 46, bottom: 116, foot: 25 },
  Sparkling: { colour: '#efe0a0', bowl: 'M46 6C42 50 44 104 60 122C76 104 78 50 74 6', top: 6, bottom: 122, foot: 22, bubbles: true },
  'Sweet and fortified': { colour: '#b9641f', bowl: 'M44 92C36 108 38 134 60 138C82 134 84 108 76 92', top: 92, bottom: 138, foot: 20 },
  'Not sorted yet': { colour: '#9a8f93', bowl: 'M34 104C30 134 34 170 44 180H76C86 170 90 134 86 104', top: 104, bottom: 180 },
};
function glassShape(type, share) {
  const g = GLASSES[type] ?? GLASSES['Not sorted yet'], id = 'bowl' + Object.keys(GLASSES).indexOf(type);
  const level = g.bottom - Math.max(4, (g.bottom - g.top) * .88 * share);
  const bubbles = g.bubbles ? [[57, 112], [63, 104], [58, 96], [62, 86], [57, 76], [63, 64], [58, 52], [61, 38]].filter(([, y]) => y > level + 4)
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('') : '';
  return `<svg viewBox="0 0 120 188" aria-hidden="true"><clipPath id="${id}"><path d="${g.bowl}Z"/></clipPath>
    <g clip-path="url(#${id})"><rect y="${level}" width="120" height="188" fill="${g.colour}"/><rect y="${level}" width="120" height="2.5" fill="#fff" opacity=".35"/>${bubbles}</g>
    <path d="${g.bowl}${g.foot ? `M60 ${g.bottom}V176M${60 - g.foot} 182Q60 170 ${60 + g.foot} 182Z` : ''}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// Country outlines come from Natural Earth (public domain), loaded only when Maps is chosen.
let outlines = null, outlinesState = 'idle';
async function loadOutlines() {
  outlinesState = 'loading';
  try {
    const reply = await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json');
    if (!reply.ok) throw new Error(reply.status);
    const { arcs, transform: { scale, translate }, objects } = await reply.json();
    const lines = arcs.map(arc => { let x = 0, y = 0; return arc.map(([dx, dy]) => [(x += dx) * scale[0] + translate[0], (y += dy) * scale[1] + translate[1]]); });
    const ring = ids => ids.flatMap((id, i) => { const line = id < 0 ? [...lines[~id]].reverse() : lines[id]; return i ? line.slice(1) : line; });
    outlines = {};
    for (const [name, [, id]] of Object.entries(INSIGHTS.COUNTRIES)) {
      const shape = objects.countries.geometries.find(g => g.id === id);
      if (shape) outlines[name] = outline((shape.type === 'Polygon' ? [shape.arcs] : shape.arcs).map(p => p.map(ring)));
    }
    outlinesState = 'ready';
  } catch { outlinesState = 'failed'; }
  render();
}
function outline(polygons) {
  const box = points => { const xs = points.map(p => p[0]), ys = points.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const parts = polygons.map(p => ({ p, b: box(p[0]) }));
  const size = ({ b }) => (b[2] - b[0]) * (b[3] - b[1]);
  const [a, b, c, d] = parts.reduce((m, x) => size(x) > size(m) ? x : m).b;
  // Keep the mainland and nearby islands; leave out distant territories.
  const w = Math.min(3.5, (c - a) * .45), h = Math.min(3.5, (d - b) * .45); // degrees
  const near = parts.filter(({ b: q }) => { const x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2; return x > a - w && x < c + w && y > b - h && y < d + h; });
  const squash = Math.cos((b + d) / 2 * Math.PI / 180);
  const rings = near.flatMap(({ p }) => p).map(r => r.map(([x, y]) => [x * squash, -y]));
  const [x0, y0, x1, y1] = box(rings.flat()), k = 200 / Math.max(x1 - x0, y1 - y0);
  return { w: (x1 - x0) * k, h: (y1 - y0) * k, d: rings.map(r => 'M' + r.map(([x, y]) => `${((x - x0) * k).toFixed(1)} ${((y - y0) * k).toFixed(1)}`).join('L') + 'Z').join('') };
}

// The open country is in the address (#country=Italy), so the browser's Back button works.
const openCountry = () => location.hash.startsWith('#country=') ? decodeURIComponent(location.hash.slice(9)) : null;
const mapSVG = (shape, across) => {
  const k = across / Math.sqrt(shape.w * shape.h);
  return `<svg viewBox="0 0 ${shape.w} ${shape.h}" width="${(shape.w * k).toFixed()}" height="${(shape.h * k).toFixed()}" aria-hidden="true"><path fill-rule="evenodd" d="${shape.d}"/></svg>`;
};
const flagImage = (code, w) => `<img src="https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/${code}.svg" width="${w.toFixed()}" height="${(w * .75).toFixed()}" alt="">`;

function typesView(owned) {
  const groups = INSIGHTS.group(owned, w => w.type, undefined, TYPES), most = Math.max(...groups.map(g => g.bottles));
  return `<div class="picture as-glasses">${groups.map(g => `<button data-go="type" data-value="${esc(g.label)}">${glassShape(g.label, g.bottles / most)}<b>${esc(g.label)}</b> <small>${g.bottles}</small></button>`).join('')}</div>
    <p class="note">The fullest glass is your largest group, and the others are filled in proportion. Select one to see its wines.</p>`;
}

function countriesView(owned) {
  if (picture.as === 'maps' && outlinesState === 'idle') loadOutlines();
  if (picture.as === 'maps' && outlinesState !== 'ready')
    return `<p>${outlinesState === 'failed' ? 'The map shapes couldn\'t load. Check your connection, or choose Flags.' : 'Drawing the maps…'}</p>`;
  const groups = INSIGHTS.group(owned, INSIGHTS.countryOf), most = Math.max(...groups.map(g => g.bottles));
  // Area, not width, follows the number of bottles.
  const draw = g => {
    const side = Math.sqrt(g.bottles / most), code = INSIGHTS.COUNTRIES[g.label]?.[0];
    if (picture.as === 'flags' && code) return flagImage(code, Math.max(30, 230 * side));
    if (picture.as === 'maps' && outlines[g.label]) return mapSVG(outlines[g.label], Math.max(28, 210 * side));
    return `<span class="blank" style="width:${Math.max(30, 170 * side)}px;height:${Math.max(30, 170 * side)}px">?</span>`;
  };
  return `<div class="picture as-${picture.as}">${groups.map(g => `<button ${g.label ? `data-country="${esc(g.label)}"` : 'data-go="country" data-value=""'}>${draw(g)}<b>${esc(g.label || 'No country yet')}</b> <small>${g.bottles}</small></button>`).join('')}</div>
    <p class="note">The larger the ${picture.as === 'maps' ? 'country' : 'flag'}, the more bottles you have from it. Select one to see its regions.${picture.as === 'maps' ? ' Shapes are not to geographic scale.' : ''}</p>`;
}

// One country: its regions, and the subregions inside each. Wines known only to the region come first.
function countryView(owned, country) {
  const list = owned.filter(w => INSIGHTS.countryOf(w) === country), code = INSIGHTS.COUNTRIES[country]?.[0];
  if (outlinesState === 'idle') loadOutlines();
  // Those known only to the country go last.
  const groups = INSIGHTS.group(list, INSIGHTS.regionOf).sort((a, b) => !a.label - !b.label);
  const link = (go, value, within) => `data-go="${go}" data-value="${esc(value)}" data-within="${esc(JSON.stringify(within))}"`;
  const rows = wines => sorted(wines).map(w => { const { smaller } = PLACES.of(w);
    return `<p><span>${esc(w.vintage || 'NV')}</span><span>${esc(w.name)}${smaller && !PLACES.key(w.name).includes(PLACES.key(smaller)) ? ` <small>${esc(smaller)}</small>` : ''}</span><span>${w.qty}</span></p>`; }).join('');
  const inner = g => INSIGHTS.group(g.wines, INSIGHTS.subregionOf).sort((a, b) => !!a.label - !!b.label).map(s => !s.label ? rows(s.wines)
    : `<h3><button ${link('subregion', s.label, { country, region: g.label })}>${esc(PLACES.short(s.label))}</button> <small>${s.bottles}</small></h3>${rows(s.wines)}`).join('');
  return `<div class="country"><div class="country-map">${outlines?.[country] ? mapSVG(outlines[country], 230) : code ? flagImage(code, 200) : ''}
      ${list.length ? `<button data-go="country" data-value="${esc(country)}">See all ${bottles(INSIGHTS.bottles(list))} in the cellar</button>` : ''}</div>
    <div>${groups.map(g => `<section class="place"><h2><button ${link('region', g.label, { country })}>${esc(PLACES.short(g.label) || country)}</button> <small>${g.bottles}</small></h2>
      ${inner(g)}</section>`).join('') || '<p>You have no bottles from here now.</p>'}</div></div>`;
}

// What to drink, most urgent first, by the last year of each wine's window.
function readinessView(owned) {
  const year = new Date().getFullYear(), has = k => owned.filter(w => status(w) === k), count = INSIGHTS.bottles;
  const ready = owned.filter(w => ['soon', 'ready'].includes(status(w)));
  const groups = [['Past their window', has('past')]];
  for (let y = year; y <= year + 3; y++) groups.push([y === year ? 'This year' : y === year + 1 ? 'Next year' : `By ${y}`, ready.filter(w => w.to === y)]);
  const later = ready.filter(w => !w.to || w.to > year + 3), hold = has('hold'), none = has('none');
  const rows = list => [...list].sort((a, b) => a.to - b.to || a.name.localeCompare(b.name)).map(w => `<div class="drink"><div><b>${esc(`${w.vintage || 'NV'} ${w.name}`)}</b>
    <p>${esc([w.type, [INSIGHTS.regionOf(w), INSIGHTS.countryOf(w)].filter(Boolean).join(', '), w.shelf && `Shelf ${w.shelf}`].filter(Boolean).join(' · '))}</p></div><span>${bottles(w.qty)}</span><button data-drank="${esc(w.id)}" aria-label="Drank one ${esc(w.name)}">Drank it</button></div>`).join('');
  const shown = groups.filter(([, l]) => l.length);
  const rest = [[later, 'window', 'ready', 'ready, with more time to spare'], [hold, 'window', 'hold', 'best held for later'], [none, 'window', 'none', 'without drinking dates']].filter(([l]) => l.length);
  return `<h2 class="lead">Drink these first</h2>${shown.map(([title, l]) => `<section class="due"><h3>${title} <small>${bottles(count(l))}</small></h3><div>${rows(l)}</div></section>`).join('') || '<p>Nothing needs drinking in the next few years.</p>'}
    ${rest.length ? `<section class="due"><h3>Everything else</h3><div class="rest-links">${rest.map(([l, go, value, text]) => `<button data-go="${go}" data-value="${value}">${bottles(count(l))} ${text}</button>`).join('')}</div></section>` : ''}`;
}

let pictureHTML = '';
function renderHome(owned) {
  const total = INSIGHTS.bottles(owned), countries = new Set(owned.map(INSIGHTS.countryOf).filter(Boolean)).size, country = openCountry();
  const inCountry = country && INSIGHTS.bottles(owned.filter(w => INSIGHTS.countryOf(w) === country));
  $('home-title').textContent = country ? `${bottles(inCountry)} from ${country === 'United States' || country === 'United Kingdom' ? 'the ' : ''}${country}`
    : !owned.length ? 'Your cellar is empty' : `${bottles(total)}${countries > 1 ? ` from ${countries} countries` : ''}`;
  $('back').hidden = !country;
  $('home-switches').hidden = !!country || !owned.length;
  const choices = set => Object.entries(PICTURE[set]).map(([k, t]) => `<button data-${set}="${k}" aria-pressed="${picture[set] === k}">${t}</button>`).join('');
  const focus = document.activeElement?.dataset;
  $('picture-by').innerHTML = choices('by');
  $('picture-as').innerHTML = choices('as');
  $('picture-as').hidden = picture.by !== 'country';
  if (focus?.by) document.querySelector(`[data-by="${focus.by}"]`)?.focus();
  if (focus?.as) document.querySelector(`[data-as="${focus.as}"]`)?.focus();

  const html = !owned.length ? '<p>Add a wine and it will appear here.</p>' : country ? countryView(owned, country)
    : picture.by === 'type' ? typesView(owned) : picture.by === 'country' ? countriesView(owned) : readinessView(owned);
  if (html !== pictureHTML) $('picture').innerHTML = pictureHTML = html;

  // Readiness already covers what to drink, and a country page stays about that country.
  const soon = owned.filter(w => ['soon', 'past'].includes(status(w))).sort((a, b) => a.to - b.to);
  const valued = owned.filter(w => w.value);
  $('home-foot').hidden = !owned.length || !!country || picture.by === 'window';
  $('home-foot').innerHTML = `<section><h2>Drink these first</h2>${soon.length
    ? soon.slice(0, 4).map(w => `<p>${esc(`${w.vintage || 'NV'} ${w.name}`)}, by ${esc(w.to)}</p>`).join('') + '<button data-by="window">See the full list</button>'
    : '<p>Nothing is close to the end of its window.</p>'}</section>
    <section><h2>Estimated value</h2>${valued.length ? `<p class="big">${INSIGHTS.money(INSIGHTS.worth(owned))}</p>${valued.length < owned.length ? `<p>Based on ${valued.length} of ${owned.length} wines.</p>` : ''}` : '<p>No values recorded yet.</p>'}<a href="#analytics">See analytics</a></section>`;
}

document.addEventListener('click', e => {
  const button = e.target.closest('[data-by],[data-as],[data-country]'), d = button?.dataset;
  if (!d) return;
  if (d.country) { location.hash = 'country=' + encodeURIComponent(d.country); return; }
  const fromFoot = button.closest('#home-foot');
  if (d.by) picture.by = d.by; else { picture.as = d.as; if (outlinesState === 'failed') outlinesState = 'idle'; }
  try { localStorage.setItem('wine-cellar-picture', JSON.stringify(picture)); } catch {}
  render();
  if (fromFoot) scrollTo(0, 0);
});
// If a flag can't load, show its country code instead of a broken image.
document.addEventListener('error', e => {
  if (e.target.tagName !== 'IMG' || !e.target.closest('#picture')) return;
  const box = document.createElement('span');
  box.className = 'blank';
  box.style.cssText = `width:${e.target.width}px;height:${e.target.height}px`;
  box.textContent = e.target.src.match(/\/([\w-]+)\.svg$/)?.[1].slice(0, 2).toUpperCase() ?? '?';
  e.target.replaceWith(box);
}, true);
