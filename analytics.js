// Analytics page: figures, charts, and the step where Claude fills in missing details.
const chartView = { measure: 'bottles', spread: 'region' };
// Wines known only to their region are grouped as "California, not specified".
const subregionLabel = w => INSIGHTS.subregionOf(w) || (INSIGHTS.regionOf(w) ? `${INSIGHTS.regionOf(w)}, not specified` : '');
const SPREADS = {
  region: ['Region', w => INSIGHTS.regionOf(w)], subregion: ['Subregion', subregionLabel], country: ['Country', w => INSIGHTS.countryOf(w)],
  grape: ['Grape', w => w.grape || ''], type: ['Type', w => w.type],
};
const amountText = n => chartView.measure === 'value' ? INSIGHTS.money(n) : String(n);
const amountTip = n => chartView.measure === 'value' ? INSIGHTS.money(n) : bottles(n);

function barRow(label, amount, most, { go, value, within, text = amountText(amount), tip, rest } = {}) {
  const tag = go ? 'button' : 'div';
  return `<${tag} class="bar" data-tip="${esc(tip ?? `${label}: ${amountTip(amount)}`)}"${go ? ` data-go="${go}" data-value="${esc(value)}"${within ? ` data-within="${esc(JSON.stringify(within))}"` : ''}` : ''}><span>${esc(label)}</span><span><i${rest ? ' class="rest"' : ''} style="width:${most ? amount / most * 100 : 0}%"></i></span><span>${esc(text)}</span></${tag}>`;
}
function yearColumns(list, yearOf, measure, describe) {
  const dated = list.filter(yearOf);
  if (!dated.length) return '<p>No years recorded yet.</p>';
  const by = new Map(INSIGHTS.group(dated, yearOf, measure).map(g => [g.label, g.amount]));
  const last = Math.max(...by.keys()), first = Math.max(Math.min(...by.keys()), last - 39), years = [];
  // A very long tail of old years would squash the rest, so it is gathered into the first column.
  const early = [...by].filter(([y]) => y < first).reduce((n, [, a]) => n + a, 0);
  for (let y = first; y <= last; y++) years.push([y, (by.get(y) ?? 0) + (y === first ? early : 0)]);
  const most = Math.max(...years.map(y => y[1])), step = years.length > 12 ? 5 : years.length > 6 ? 2 : 1;
  const name = y => early && y === first ? `${y} or earlier` : y;
  return `<div class="columns" role="img" aria-label="${esc(years.filter(y => y[1]).map(([y, n]) => `${name(y)}: ${amountTip(n)}`).join('; '))}">${years.map(([y, n]) =>
    `<div data-tip="${esc(`${describe(name(y))}: ${amountTip(n)}`)}">${n === most ? esc(amountText(n)) : ''}<i style="height:${n ? Math.max(1, n / most * 86) : 0}%"></i></div>`).join('')}</div>
    <div class="years" aria-hidden="true">${years.map(([y]) => `<span>${y % step === 0 ? y : ''}</span>`).join('')}</div>`;
}
const chart = (title, note, body, wide) => `<section class="chart${wide ? ' wide' : ''}"><h2>${title}</h2>${note ? `<p>${note}</p>` : ''}${body}</section>`;

function renderAnalytics(owned) {
  const { group, money, worth, variety, RARITY, PRICES } = INSIGHTS, count = INSIGHTS.bottles;
  const valued = owned.filter(w => w.value), total = count(owned), rated = owned.filter(w => w.rarity);
  const byValue = chartView.measure === 'value', measure = byValue ? worth : count;
  const focused = document.activeElement?.dataset?.measure, spreadFocused = document.activeElement?.id === 'spread';

  $('measure').innerHTML = [['bottles', 'Bottles'], ['value', 'Value']].map(([k, t]) => `<button data-measure="${k}" aria-pressed="${chartView.measure === k}">${t}</button>`).join('');
  if (focused) document.querySelector(`[data-measure="${focused}"]`).focus();
  if (!owned.length) { $('figures').innerHTML = ''; $('charts').innerHTML = '<p>Add some wines and your charts will appear here.</p>'; return; }

  const scarce = count(rated.filter(w => w.rarity >= 3));
  $('figures').innerHTML = [
    [valued.length ? money(worth(owned)) : 'Not known', valued.length === owned.length || !valued.length ? 'estimated market value' : `estimated value of ${valued.length} of ${owned.length} wines`],
    [valued.length ? money(worth(valued) / count(valued)) : 'Not known', 'average per bottle'],
    [rated.length ? scarce : 'Not known', rated.length === owned.length || !rated.length ? 'scarce or rare bottles' : `scarce or rare, of ${rated.length} wines rated`],
  ].map(([n, t]) => `<div><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join('');

  const [spreadName, labelOf] = SPREADS[chartView.spread];
  const spread = group(owned, labelOf, measure), top = spread.length > 11 ? spread.slice(0, 10) : spread, rest = spread.slice(top.length);
  const restAmount = rest.reduce((n, g) => n + g.amount, 0), most = Math.max(...top.map(g => g.amount), restAmount);
  const spreadBars = top.map(g => barRow(g.label || 'Not recorded', g.amount, most, chartView.spread === 'subregion' && g.label && !INSIGHTS.subregionOf(g.wines[0])
    ? { go: 'subregion', value: '', within: { region: INSIGHTS.regionOf(g.wines[0]) } } : { go: chartView.spread, value: g.label })).join('') + (rest.length ? barRow(`${rest.length} others`, restAmount, most, { rest: true }) : '');

  const prices = PRICES.map(([low, high, label]) => [label, measure(valued.filter(w => w.value >= low && w.value < high)), String(low)]);
  const rarities = [...Object.entries(RARITY).map(([k, [label, meaning]]) => [label, measure(owned.filter(w => String(w.rarity) === k)), k, meaning]),
    ...(rated.length < owned.length ? [['Not rated', measure(owned.filter(w => !w.rarity)), 'none', 'no rating yet']] : [])];
  const mixes = [['Wine', w => w.name], ['Grape', w => w.grape], ['Region', INSIGHTS.regionOf], ['Vintage', w => w.vintage], ['Country', INSIGHTS.countryOf], ['Type', w => w.type]]
    .map(([label, f]) => [label, variety(owned, f)]).filter(m => m[1] !== null).sort((a, b) => b[1] - a[1]);
  const best = [...valued].sort((a, b) => b.value - a.value).slice(0, 6), unit = byValue ? 'value' : 'bottles';
  const maxOf = rows => Math.max(...rows.map(r => r[1]));

  $('charts').innerHTML = [
    chart(`Spread by ${spreadName.toLowerCase()}`, '', `<select id="spread" aria-label="Spread by">${Object.entries(SPREADS).map(([k, [t]]) => `<option value="${k}"${k === chartView.spread ? ' selected' : ''}>${t}</option>`).join('')}</select>${spreadBars}`),
    chart('How varied it is', 'If you picked two bottles at random, how often they would differ.', mixes.map(([label, n]) => barRow(label, n, 1, { text: `${Math.round(n * 100)}%`, tip: `${Math.round(n * 100)} in 100 pairs differ by ${label.toLowerCase()}` })).join('')),
    chart('Price per bottle', `${byValue ? 'Total value' : 'Bottles'} in each price range.`, valued.length ? prices.map(([l, n, v]) => barRow(l, n, maxOf(prices), { go: 'value', value: v })).join('') : '<p>No values recorded yet. Claude can help you find them.</p>'),
    chart('Rarity', 'From widely sold to mostly found at auction.', rated.length ? rarities.map(([l, n, v, meaning]) => barRow(l, n, maxOf(rarities), { go: 'rarity', value: v, tip: `${l} (${meaning}): ${amountTip(n)}` })).join('') : '<p>No rarity recorded yet. Claude can help you rate them.</p>'),
    chart('Best by year', `The last year of each wine's window, by ${unit}.`, yearColumns(owned, w => w.to, measure, y => `Drink by ${y}`)),
    chart('Vintages', `By ${unit}. Wines without a vintage are left out.`, yearColumns(owned, w => w.vintage, measure, y => `${y} vintage`)),
    best.length ? chart('Most valuable bottles', '', `<table class="top"><tbody>${best.map(w => `<tr><td>${esc(`${w.vintage || 'NV'} ${w.name}`)}</td><td>${esc(RARITY[w.rarity]?.[0])}</td><td>${esc(money(w.value))}</td></tr>`).join('')}</tbody></table>`, true) : '',
  ].join('');
  if (spreadFocused) $('spread').focus();
}

document.addEventListener('click', e => {
  const m = e.target.closest('[data-measure]')?.dataset.measure;
  if (m) { chartView.measure = m; render(); }
});
document.addEventListener('change', e => { if (e.target.id === 'spread') { chartView.spread = e.target.value; render(); } });

// One tooltip for every mark, on hover or keyboard focus.
const tipBox = document.getElementById('tip');
function showTip(e) {
  const mark = e.target.closest?.('[data-tip]');
  if (!mark) { tipBox.hidden = true; return; }
  const box = mark.getBoundingClientRect(), pointer = e.type.startsWith('pointer');
  tipBox.textContent = mark.dataset.tip;
  tipBox.hidden = false;
  tipBox.style.left = Math.max(8, Math.min((pointer ? e.clientX + 14 : box.left + 140), innerWidth - tipBox.offsetWidth - 8)) + 'px';
  tipBox.style.top = Math.max(8, (pointer ? e.clientY : box.top) - tipBox.offsetHeight - 10) + 'px';
}
document.addEventListener('pointermove', showTip);
document.addEventListener('focusin', showTip);
document.addEventListener('click', () => { tipBox.hidden = true; });
addEventListener('scroll', () => { tipBox.hidden = true; }, { passive: true });

// Update details with Claude: copy a request, paste the reply, check it, save.
let asked = [], found = [];
document.getElementById('details').addEventListener('click', () => {
  const need = wines.filter(w => w.qty > 0 && INSIGHTS.stale(w));
  // With nothing missing, offer to refresh the oldest prices.
  const list = need.length ? need : wines.filter(w => w.qty > 0).sort((a, b) => String(a.valueDate).localeCompare(String(b.valueDate)));
  asked = list.slice(0, INSIGHTS.BATCH);
  $('details-count').textContent = !list.length ? 'Add some wines first.' : need.length
    ? `${need.length} ${need.length === 1 ? 'wine needs' : 'wines need'} a country, value or rarity, or ${need.length === 1 ? 'has' : 'have'} a price over a year old.${need.length > asked.length ? ` This request covers the first ${asked.length}; come back for the rest.` : ''}`
    : `Every wine has recent details. This request refreshes ${asked.length === list.length ? 'all' : 'the'} ${asked.length} ${asked.length === list.length ? 'of them' : 'with the oldest prices'}.`;
  $('copy-request').disabled = !asked.length;
  $('copy-request').textContent = 'Copy request';
  $('reply').value = '';
  readDetails();
  $('details-dialog').showModal();
});
document.getElementById('copy-request').addEventListener('click', async () => {
  const text = INSIGHTS.request(asked);
  try { await navigator.clipboard.writeText(text); $('copy-request').textContent = 'Copied'; }
  catch { $('reply').value = text; $('reply').select(); $('review').textContent = 'Copying was blocked. The request is in the box above: copy it, then replace it with the reply.'; }
});
function readDetails() {
  found = [];
  $('review').textContent = '';
  if ($('reply').value.trim()) {
    try { found = INSIGHTS.readReply($('reply').value, wines); } catch (e) { $('review').textContent = e.message; }
  }
  if (found.length) $('review').innerHTML = `<p>Check these before saving. Untick any that look wrong.</p><ul>${found.map(({ wine: w, fields: f }, i) => {
    const facts = [f.value ? `${INSIGHTS.money(f.value)}${w.value ? ` (was ${INSIGHTS.money(w.value)})` : ''}, ${f.valueSource}` : 'no price found', f.rarity && INSIGHTS.RARITY[f.rarity][0], f.place ? PLACES.describe(f.place) : f.country].filter(Boolean).join('. ');
    return `<li><label><input type="checkbox" id="found-${i}" checked><span><b>${esc(`${w.vintage || 'NV'} ${w.name}`)}</b><br>${esc(facts)}</span></label></li>`;
  }).join('')}</ul>`;
  $('apply-details').disabled = !found.length;
}
document.getElementById('reply').addEventListener('input', readDetails);
document.getElementById('apply-details').addEventListener('click', () => {
  const keep = new Map(found.filter((_, i) => $('found-' + i).checked).map(({ wine, fields }) => [wine.id, fields]));
  $('details-dialog').close();
  if (keep.size) change(`Updated ${keep.size} ${keep.size === 1 ? 'wine' : 'wines'}.`, wines.map(w => keep.has(w.id) ? { ...w, ...keep.get(w.id) } : w));
});
