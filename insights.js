// What the collection adds up to: country, value, rarity and variety. No page code here.
const INSIGHTS = (() => {
  // Flag code and map number for each country.
  const COUNTRIES = {
    Argentina: ['ar', '032'], Australia: ['au', '036'], Austria: ['at', '040'], Brazil: ['br', '076'], Bulgaria: ['bg', '100'],
    Canada: ['ca', '124'], Chile: ['cl', '152'], China: ['cn', '156'], Croatia: ['hr', '191'], Cyprus: ['cy', '196'], 'Czech Republic': ['cz', '203'],
    France: ['fr', '250'], Georgia: ['ge', '268'], Germany: ['de', '276'], Greece: ['gr', '300'], Hungary: ['hu', '348'],
    Israel: ['il', '376'], Italy: ['it', '380'], Japan: ['jp', '392'], Lebanon: ['lb', '422'], Luxembourg: ['lu', '442'], Mexico: ['mx', '484'],
    'New Zealand': ['nz', '554'], Peru: ['pe', '604'], Portugal: ['pt', '620'], Romania: ['ro', '642'], Slovakia: ['sk', '703'], Slovenia: ['si', '705'],
    'South Africa': ['za', '710'], Spain: ['es', '724'], Switzerland: ['ch', '756'], Turkey: ['tr', '792'],
    'United Kingdom': ['gb', '826'], 'United States': ['us', '840'], Uruguay: ['uy', '858'],
  };
  // Country, region and subregion come from the place each wine's text points to.
  const countryOf = w => PLACES.of(w).country, regionOf = w => PLACES.of(w).region, subregionOf = w => PLACES.of(w).subregion;

  const RARITY = {
    1: ['Everyday', 'widely sold'],
    2: ['Limited', 'specialist shops, smaller production'],
    3: ['Scarce', 'hard to find, or an older vintage'],
    4: ['Rare', 'mostly found at auction'],
  };
  const PRICES = [[0, 25, 'Under $25'], [25, 50, '$25 to $49'], [50, 100, '$50 to $99'], [100, 200, '$100 to $199'], [200, Infinity, '$200 and up']];
  const money = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  const bottles = list => list.reduce((n, w) => n + w.qty, 0);
  const worth = list => list.reduce((n, w) => n + (w.value || 0) * w.qty, 0);
  // Groups wines by a label, biggest first unless a fixed order is given.
  function group(list, labelOf, measure = bottles, order) {
    const groups = new Map();
    for (const w of list) { const k = labelOf(w); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(w); }
    const out = [...groups].map(([label, wines]) => ({ label, wines, bottles: bottles(wines), amount: measure(wines) }));
    return out.sort(order ? (a, b) => order.indexOf(a.label) - order.indexOf(b.label) : (a, b) => b.amount - a.amount || String(a.label).localeCompare(String(b.label)));
  }
  // Pick two bottles at random: how likely are they to differ? 0 to 1, or null if there are too few to say.
  function variety(list, labelOf) {
    const known = list.filter(w => labelOf(w)), n = bottles(known);
    if (n < 2) return null;
    return 1 - group(known, labelOf).reduce((s, g) => s + g.bottles * (g.bottles - 1), 0) / (n * (n - 1));
  }

  // Asking Claude for details. Only the wine's identity is shared: never counts, shelves or notes.
  const BATCH = 25;
  const stale = w => !w.value || !w.rarity || !countryOf(w) || !w.valueDate || Date.now() - new Date(w.valueDate) > 365 * 864e5;
  function request(list) {
    return `Please research these wines for my cellar records.

For each one find:
- country: where it is made
- place: the region or appellation on the label, as exact as you can confirm, or null
- value: typical current retail or auction price for one 750 ml bottle, in US dollars, as a number. Match the vintage. If you only find other vintages, or are not confident, use null rather than guessing.
- source: where the price came from
- checked: today's date as YYYY-MM-DD
- rarity: 1 everyday (widely sold), 2 limited (specialist shops, smaller production), 3 scarce (hard to find or an older vintage), 4 rare (mostly at auction)
- rarity_reason: a few words

Search the web for current prices. Reply with only a JSON array, one object per wine, keeping each id exactly:
[{"id":"...","country":"...","place":"...","value":45,"source":"...","checked":"YYYY-MM-DD","rarity":2,"rarity_reason":"..."}]

Wines:
${JSON.stringify(list.map(w => ({ id: w.id, vintage: w.vintage || 'NV', name: w.name, grape: w.grape || undefined, region: w.region || undefined })), null, 1)}`;
  }
  // Reads the reply, keeping only fields that make sense. Throws a message the page can show.
  function readReply(reply, wines) {
    const from = reply.indexOf('['), to = reply.lastIndexOf(']');
    let rows;
    try { rows = JSON.parse(reply.slice(from, to + 1)); } catch { throw new Error('That reply isn\'t complete. Copy the whole answer, from [ to ].'); }
    if (!Array.isArray(rows)) throw new Error('That reply isn\'t a list of wines.');
    const short = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
    const found = [];
    for (const r of rows) {
      const wine = wines.find(w => w.id === String(r?.id));
      if (!wine) continue;
      const fields = {}, value = Number(r.value);
      if (short(r.country, 60)) fields.country = short(r.country, 60);
      const place = short(r.place, 80) && PLACES.moreExact(wine, short(r.place, 80), fields.country);
      if (place) fields.place = place;
      if (r.value !== null && value > 0 && value < 1e6) {
        fields.value = Math.round(value * 100) / 100;
        fields.valueSource = short(r.source, 160) || 'Source not given';
        fields.valueDate = /^\d{4}-\d{2}-\d{2}$/.test(r.checked) && !isNaN(new Date(r.checked)) ? r.checked : new Date().toLocaleDateString('en-CA');
      }
      if (RARITY[r.rarity]) { fields.rarity = Number(r.rarity); fields.rarityReason = short(r.rarity_reason, 160); }
      if (Object.keys(fields).length) found.push({ wine, fields });
    }
    if (!found.length) throw new Error('None of the wines in that reply match your cellar.');
    return found;
  }
  return { COUNTRIES, countryOf, regionOf, subregionOf, RARITY, PRICES, money, bottles, worth, group, variety, BATCH, stale, request, readReply };
})();
