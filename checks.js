// Checks for the region data and the label reader. Open checks.html from a web server to run them.
(() => {
  const problems = [];
  let count = 0;
  const check = (ok, message) => { count++; if (!ok) problems.push(message); };
  const { all, aliases, notPlaces, key, chain, inside, of, resolve } = PLACES;

  // The list itself.
  const lines = PLACE_LIST.split('\n').filter(l => l.trim()), ids = lines.map(l => l.split('|')[1]?.trim());
  check(new Set(ids).size === ids.length, `Repeated ids: ${ids.filter((id, i) => ids.indexOf(id) !== i).join(', ')}`);
  let last = 0;
  for (const line of lines) {
    const indent = line.length - line.trimStart().length;
    check(indent % 2 === 0 && indent / 2 <= last + 1, `Indentation skips a level: ${line.trim()}`);
    last = indent / 2;
  }
  for (const p of all.values()) {
    check(/^[a-z]{2}(-[a-z0-9-]+)?$/.test(p.id), `Unusual id: ${p.id}`);
    check(p.depth ? all.has(p.parent) && p.id.startsWith(chain(p.id)[0] + '-') : p.id.length === 2, `No parent, or an id from another country: ${p.id}`);
    check(!p.depth || p.source, `No source: ${p.id}`);
    check(!p.depth === !!INSIGHTS.COUNTRIES[p.name], p.depth ? `Has a country's name: ${p.id}` : `No flag or map for ${p.name}`);
    for (const a of p.also) check(all.has(a) && !chain(p.id).includes(a) && !chain(a).includes(p.id), `"Also inside" is wrong for ${p.id}: ${a}`);
  }
  // One name for two places is allowed only here. Without a second clue, these wines go to review.
  const SHARED = ['aegean', 'central valley', 'georgia', 'la rioja', 'moselle', 'shenandoah valley', 'thrace', 'tokaj'];
  const shared = [...aliases].filter(([, places]) => [...places.keys()].some(a => [...places.keys()].some(b => !inside(a, b) && !inside(b, a)))).map(([k]) => k).sort();
  check(shared.join() === SHARED.join(), `Names shared by two places have changed: ${shared.join(', ')}`);
  for (const k of notPlaces) check(!aliases.has(k), `Listed both as a place and as not a place: ${k}`);

  // Labels with a known answer: country, region, name, then the expected id and state.
  const LABELS = `
    | | Chambertin Grand Cru | fr-chambertin
    | | Montepulciano d’Abruzzo | it-abruzzo
    | | Vino Nobile di Montepulciano | it-vino-nobile
    | | Montepulciano | | check
    | | Rioja Reserva | es-rioja
    Argentina | La Rioja | Torrontés | ar-la-rioja
    Spain | La Rioja | Crianza | es-rioja
    | La Rioja | Torrontés | | check
    | Tokaj | Aszú 5 Puttonyos | | check
    Slovakia | Tokaj | | sk-tokaj
    | | Napa Valley Rutherford Cabernet | us-rutherford
    | | Rutherford Hill Merlot | | check
    | Napa, Sonoma | Red blend | us-california | check
    France | | Vin de France Rouge | fr
    | Walla Walla Valley | Syrah | us-walla-walla-valley
    | Oregon | Walla Walla Valley Syrah | us-walla-walla-valley
    | | California Champagne | | check
    | | South Eastern Australia Shiraz | au-south-eastern-australia
    | Bordeaux | Chablis | fr-bordeaux | check
    | St. Emilion | | fr-saint-emilion
    | Barossa Valley | Vintage Port | au-barossa-valley
    | | Barbera d'Alba | it-alba
    | | Rosso di Montalcino | it-montalcino
    | | Brunello di Montalcino Riserva | it-brunello
    | | Amarone della Valpolicella Classico | it-amarone
    | | 10 Year Old Tawny Port | pt-port
    | | Fino Sherry | es-sherry
    | | Cote-Rotie | fr-cote-rotie
    | | Pouilly-Fuisse | fr-pouilly-fuisse
    | | Pouilly Fumé | fr-pouilly-fume
    | | Chianti Classico Gran Selezione | it-chianti-classico
    | | Hospices de Beaune Pommard | fr-pommard
    | | Uncle Bob's Red | | none
    Moldova | Codru | Red | | none
  `.trim().split('\n').map(l => l.split('|').map(s => s.trim()));
  for (const [country, region, name, id, state = 'sure'] of LABELS) {
    const r = resolve({ country, region, name });
    check((r.id ?? '') === id && r.state === state, `"${[country, region, name].filter(Boolean).join(' / ')}" gave ${r.state} ${r.id}, not ${state} ${id || 'nothing'}`);
  }
  // Every place can be found by its own full name.
  for (const p of all.values()) {
    const at = chain(p.id), r = resolve({ country: all.get(at[0]).name, region: p.depth ? p.name : '' });
    check(r.id === p.id || r.options.includes(p.id), `${p.name} (${p.id}) isn't found by its own name: ${r.state} ${r.id}`);
  }

  // Headings.
  const HEADINGS = [
    [{ name: 'Pauillac' }, 'France|Bordeaux|Médoc|Pauillac'],
    [{ name: 'Brunello di Montalcino' }, 'Italy|Tuscany|Brunello|'],
    [{ name: 'Rosso di Montalcino' }, 'Italy|Tuscany|Montalcino|'],
    [{ name: 'Vintage Port' }, 'Portugal|Douro|Port|'],
    [{ region: 'Douro', name: 'Tinto' }, 'Portugal|Douro||'],
    [{ name: 'Corton' }, 'France|Burgundy|Côte de Beaune|Corton'],
    [{ name: 'Cava Brut' }, 'Spain|Cava||'],
    [{ name: 'Prosecco' }, 'Italy|Veneto|Prosecco|'],
    [{ region: 'Oregon', name: 'Walla Walla Valley Syrah' }, 'United States|Oregon|Walla Walla Valley|'],
    [{ region: 'Walla Walla Valley' }, 'United States|Washington|Walla Walla Valley|'],
    [{ country: 'Moldova', region: 'Codru' }, 'Moldova|Codru||'],
    [{ region: 'My uncle\'s farm' }, '|My uncle\'s farm||'],
    [{ region: 'France' }, 'France|||'],
    [{ name: 'Old Quarry', region: 'California', place: 'us-dry-creek-valley' }, 'United States|California|Sonoma County|Dry Creek Valley'],
  ];
  for (const [wine, expected] of HEADINGS) {
    const w = of(wine), got = [w.country, w.region, w.subregion, w.smaller].join('|');
    check(got === expected, `Headings for ${JSON.stringify(wine)}: ${got}, not ${expected}`);
  }

  // A place suggested by Claude is used only when it is certain and adds detail.
  const SUGGESTED = [
    [{ region: 'California', name: 'Old Quarry Dry Creek' }, 'Dry Creek Valley', 'us-dry-creek-valley'],
    [{ region: 'Burgundy', name: 'Maison Aubrac' }, 'Gevrey-Chambertin', 'fr-gevrey-chambertin'],
    [{ region: 'Burgundy', name: 'Maison Aubrac' }, 'Pauillac', null],
    [{ region: 'Burgundy', name: 'Maison Aubrac' }, 'Burgundy', null],
    [{ region: 'California', name: 'Old Quarry Dry Creek', place: 'us-california' }, 'Dry Creek Valley', null],
    [{ name: 'Casa Orlena' }, 'Chianti Classico', 'it-chianti-classico'],
  ];
  for (const [wine, text, id] of SUGGESTED) check(PLACES.moreExact(wine, text) === id, `Suggesting ${text} for ${wine.name} gave ${PLACES.moreExact(wine, text)}, not ${id}`);

  // Pairing knows a village's region.
  check(PAIRING.suggest([{ name: 'Gevrey-Chambertin', grape: 'Pinot Noir', type: 'Red', qty: 1 }], { cuisine: 'French' })[0].food === 5.5, 'A Gevrey-Chambertin should count as a Burgundy with French food.');

  // The demo wines: each lands in the region it is filed under, and only one needs a look.
  for (const w of SAMPLE_WINES) check(of(w).region === w.region && of(w).country, `${w.name} moved from ${w.region} to ${of(w).region}`);
  const unsure = SAMPLE_WINES.filter(w => of(w).state !== 'sure').map(w => w.name);
  check(unsure.join() === 'Old Quarry Dry Creek', `Demo wines to review: ${unsure.join(', ') || 'none'}`);

  document.getElementById('summary').textContent = problems.length ? `${problems.length} of ${count} checks failed.` : `All ${count} checks passed. ${all.size} places.`;
  document.getElementById('summary').className = problems.length ? 'bad' : '';
  for (const p of problems) document.getElementById('problems').append(Object.assign(document.createElement('li'), { textContent: p }));
})();
