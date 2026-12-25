// Food pairing and readiness. No page code here: wines and a meal go in, ranked suggestions come out.
const PAIRING = (() => {
  // The wine's words, plus every place it sits inside: a Gevrey-Chambertin is also a Burgundy.
  const text = w => `${w.name} ${w.grape} ${w.region} ${PLACES.of(w).line.map(id => PLACES.all.get(id).name).join(' ')}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  // Styles, in the order used by the score lists below.
  const STYLES = ['sparkling', 'crisp white', 'aromatic white', 'full white', 'rosé', 'light red', 'medium red', 'bold red', 'sweet wine', 'fortified wine'];

  function styleOf(w) {
    const t = text(w);
    switch (w.type) {
      case 'Sparkling': return 'sparkling';
      case 'Rosé': return 'rosé';
      case 'Sweet and fortified': return /\bport\b|sherry|madeira|marsala/.test(t) ? 'fortified wine' : 'sweet wine';
      case 'White':
        if (/chablis/.test(t)) return 'crisp white';
        if (/riesling|chenin|gewurz|pinot gris|torrontes|muscat/.test(t)) return 'aromatic white';
        return /chardonnay|viognier|semillon|marsanne|roussanne|white burgundy/.test(t) ? 'full white' : 'crisp white';
      case 'Red':
        if (/pinot noir|gamay|beaujolais|dolcetto/.test(t)) return 'light red';
        if (/cabernet franc/.test(t)) return 'medium red';
        return /cabernet|syrah|shiraz|malbec|zinfandel|primitivo|petite sirah|mourvedre|nebbiolo|barolo|barbaresco|aglianico|touriga|tannat|amarone/.test(t) ? 'bold red' : 'medium red';
      default: return null;
    }
  }

  // Scores run 0 (avoid) to 5 (classic), in STYLES order. The last item names classic partners.
  const CUISINES = {
    'American grill': [[2,1,1,3,3,3,4,5,0,1], 'Char and smoke want ripe fruit and body.', /zinfandel|cabernet|syrah|shiraz|malbec/],
    Chinese: [[4,3,5,3,4,5,2,1,1,1], 'Soy, ginger and sweet-sour sauces want fruit and little tannin.', /riesling|gewurz|pinot noir|gamay/],
    French: [[4,4,3,5,3,5,4,4,2,1], 'Butter, stock and herbs want balance and restraint.', /burgundy|bordeaux|rhone|loire|beaujolais/],
    Greek: [[3,5,3,3,5,3,4,3,1,1], 'Lemon, feta and oregano want something crisp or herbal.', /assyrtiko|sauvignon blanc|vermentino|grenache/],
    Indian: [[4,3,5,3,4,3,2,1,2,0], 'Layered spice is calmed by fruit and a touch of sweetness.', /riesling|gewurz|chenin|pinot gris/],
    Italian: [[3,4,2,3,3,4,5,4,1,1], 'Tomato, olive oil and hard cheese want good acidity.', /sangiovese|chianti|brunello|barbera|nebbiolo|barolo|barbaresco|montepulciano|vermentino/],
    Japanese: [[5,5,4,3,3,4,1,0,0,2], 'Raw fish and umami want something clean and delicate.', /champagne|chablis|riesling|gruner|pinot noir|albarino/],
    Korean: [[5,3,5,2,4,4,3,2,1,0], 'Fermented chilli and sesame want bright fruit.', /riesling|gewurz|gamay|pinot noir/],
    Mexican: [[4,4,5,2,5,3,3,2,1,0], 'Lime and chilli want freshness and little tannin.', /riesling|sauvignon blanc|albarino|grenache|tempranillo/],
    'Middle Eastern': [[3,4,3,3,5,4,4,3,1,1], 'Warm spice, tahini and herbs want fruit and freshness.', /grenache|mourvedre|cinsault|chenin/],
    Spanish: [[5,4,2,3,5,3,5,3,1,3], 'Smoky paprika, garlic and ham want savoury wines.', /tempranillo|rioja|albarino|garnacha|cava|sherry/],
    'Thai or Vietnamese': [[4,4,5,2,4,2,1,0,2,0], 'Chilli, lime and fish sauce want aromatic, off-dry wines.', /riesling|gewurz|chenin|torrontes|gruner/],
  };
  const MAINS = {
    'Beef or lamb': [[1,0,0,1,2,3,4,5,0,0], 'Firm tannin softens against rich red meat.'],
    Cheese: [[4,4,4,4,2,3,3,3,5,5], 'Salt and fat like acidity or sweetness.'],
    Dessert: [[2,0,2,0,1,0,0,0,5,5], 'The wine should be at least as sweet as the dessert.'],
    Fish: [[4,5,4,4,4,2,1,0,0,0], 'Acidity flatters fish, while strong tannin can taste metallic.'],
    Mushrooms: [[3,1,2,4,2,5,5,3,0,1], 'Earthy mushrooms echo savoury, mature wines.'],
    Pork: [[3,2,4,4,4,5,4,3,1,0], 'Pork likes fruit and acidity more than heavy tannin.'],
    Poultry: [[3,3,3,5,4,5,3,2,0,0], 'Poultry suits fuller whites and lighter reds.'],
    Shellfish: [[5,5,4,4,3,1,0,0,0,0], 'Briny shellfish shines beside crisp wines.'],
    'Tomato pasta': [[2,3,1,1,4,3,5,3,0,0], 'Tomato needs a wine as acidic as the sauce.'],
    Vegetables: [[4,5,4,3,4,4,3,1,0,0], 'Fresh, low-tannin wines suit green flavours.'],
  };

  // 0 to 5, or null when no meal is chosen or the wine's style is unknown.
  function foodScore(w, cuisine, main) {
    const i = STYLES.indexOf(styleOf(w)), c = CUISINES[cuisine], m = MAINS[main];
    if (i < 0 || (!c && !m)) return null;
    const mainWeight = !c ? 1 : !m ? 0 : main === 'Dessert' || main === 'Cheese' ? 0.85 : 0.55;
    const classic = c && c[2].test(text(w)) && main !== 'Dessert' ? 0.5 : 0;
    return (c ? c[0][i] * (1 - mainWeight) : 0) + (m ? m[0][i] * mainWeight : 0) + classic;
  }

  // 0 to 1. Wines late in their window rank a little higher, so they get used in time.
  function ageScore(w, year) {
    if (!w.from && !w.to) return 0.7;
    if (w.from && w.from > year) return 0;
    if (w.to && w.to < year) return Math.max(0, 0.5 - 0.1 * (year - w.to));
    if (!w.from || !w.to) return 0.85;
    if (w.to - year <= 1) return 1;
    const through = (year - w.from) / (w.to - w.from);
    return through < 0.25 ? 0.75 : through > 0.75 ? 1 : 0.9;
  }

  function suggest(wines, { cuisine, main }, year = new Date().getFullYear()) {
    const meal = !!(CUISINES[cuisine] || MAINS[main]);
    const owned = wines.filter(w => w.qty > 0);
    const ready = owned.filter(w => !(w.from > year));
    return (ready.length ? ready : owned).map(wine => {
      const food = foodScore(wine, cuisine, main), age = ageScore(wine, year);
      const score = !meal ? age : food === null ? 0 : (food / 5.5) * 0.7 + age * 0.3 - (food < 2.5 ? 0.25 : 0);
      return { wine, food, score, style: styleOf(wine), fit: !meal ? null : food >= 4 ? 'great' : food >= 3 ? 'good' : 'weak' };
    }).sort((a, b) => b.score - a.score || (a.wine.to || 9999) - (b.wine.to || 9999)).slice(0, 3);
  }

  const reasons = ({ cuisine, main }) => [MAINS[main]?.[1], CUISINES[cuisine]?.[1]].filter(Boolean).join(' ');
  // The styles to shop for when the cellar has nothing suitable.
  function idealStyles(meal) {
    const c = CUISINES[meal.cuisine]?.[0], m = MAINS[meal.main]?.[0];
    return STYLES.map((s, i) => [s, (c?.[i] ?? 0) + (m?.[i] ?? 0) * 1.2]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
  }
  return { cuisines: Object.keys(CUISINES), mains: Object.keys(MAINS), suggest, reasons, idealStyles };
})();
