// Invented wines for the public demo. Real cellar data never belongs in this repository.
// type | region | vintage | name | grape | bottles | drink from | drink by | shelf | value | rarity
window.SAMPLE_WINES = `
Red|Bordeaux|2010|Château Marsolle|Cabernet blend|2|2018|2032|A1|120|3
Red|Bordeaux|2015|Château Marsolle|Cabernet blend|4|2022|2038|A1|95|3
Red|Bordeaux|2016|Château Vieux Tilleul|Merlot blend|3|2021|2034|A1|55|2
Red|Bordeaux|2019|Clos des Hérons|Cabernet blend|6|2026|2040|A2|48|2
Red|Burgundy|2017|Domaine Perrault Vieilles Vignes|Pinot Noir|3|2021|2030|A3|68|2
Red|Burgundy|2019|Domaine Perrault Premier Cru|Pinot Noir|2|2025|2036|A3|135|3
Red|Burgundy|2020|Maison Aubrac|Pinot Noir|5|2023|2030|A3|32|1
Red|California|2014|Fennick Ridge Estate|Cabernet Sauvignon|3|2019|2032|B1|140|3
Red|California|2018|Fennick Ridge Estate|Cabernet Sauvignon|6|2023|2038|B1|110|2
Red|California|2020|Hollis & Wren Coastal|Pinot Noir|4|2022|2028|B2|34|1
Red|California|2021|Old Quarry Dry Creek|Zinfandel|5|2023|2029|B2|28|1
Red|California|2019|Three Oaks Hillside|Syrah|2|2023|2033|B2|52|2
Red|Oregon|2018|Larkfall Vineyard|Pinot Noir|3|2021|2029|B3|46|2
Red|Oregon|2021|Larkfall Vineyard|Pinot Noir|6|2024|2032|B3|42|2
Red|Piedmont|2013|Cascina Belfiore Barolo|Nebbiolo|2|2022|2038|A4|98|3
Red|Piedmont|2016|Cascina Belfiore Barolo|Nebbiolo|4|2025|2042|A4|125|3
Red|Piedmont|2018|Tre Noci Barbaresco|Nebbiolo|3|2024|2036|A4|64|2
Red|Piedmont|2022|Tre Noci|Barbera|5|2023|2028|A4|19|1
Red|Rhône|2016|Domaine du Mistral|Grenache blend|3|2021|2033|A5|72|2
Red|Rhône|2019|Les Terrasses Rouges|Syrah|4|2024|2036|A5|58|2
Red|Rhône|2021|Domaine du Mistral Villages|Grenache blend|6|2022|2027|A5|22|1
Red|Rioja|2011|Bodega Tresaguas Gran Reserva|Tempranillo|2|2019|2031|B4|85|3
Red|Rioja|2017|Bodega Tresaguas Reserva|Tempranillo|5|2022|2032|B4|36|1
Red|Tuscany|2015|Casa Orlena Brunello|Sangiovese|3|2022|2036|A6|105|3
Red|Tuscany|2018|Casa Orlena Riserva|Sangiovese|4|2022|2031|A6|38|2
Red|Tuscany|2021|Poggio Sereno Chianti|Sangiovese|6|2023|2029|A6|21|1
Red|Mendoza|2020|Finca Altacuesta|Malbec|5|2022|2029|B4|24|1
White|Burgundy|2018|Domaine Perrault Blanc|Chardonnay|2|2021|2028|C1|88|3
White|Burgundy|2020|Maison Aubrac Chablis|Chardonnay|4|2022|2029|C1|34|1
White|California|2021|Hollis & Wren Sonoma|Chardonnay|5|2023|2028|C1|36|1
White|California|2023|Three Oaks|Sauvignon Blanc|4|2023|2026|C2|18|1
White|Loire|2022|Clos de la Brume Sancerre|Sauvignon Blanc|3|2023|2028|C2|33|1
White|Loire|2018|Domaine Fontaigne|Chenin Blanc|2|2021|2033|C2|44|2
White|Marlborough|2024|Kōwhai Bay|Sauvignon Blanc|6|2024|2027|C2|17|1
White|Mosel|2015|Weingut Talberg Spätlese|Riesling|2|2019|2035|C3|62|3
White|Mosel|2020|Weingut Talberg Kabinett|Riesling|5|2022|2034|C3|27|1
White|Rías Baixas|2023|Pazo da Lúa|Albariño|4|2024|2027|C3|23|1
Rosé|Provence|2024|Clos Vermeille|Grenache blend|5|2025|2026|C4|24|1
Rosé|Provence|2024|Mas du Cigalon|Cinsault blend|3|2025|2026|C4|19|1
Sparkling|Champagne||Maison Delorme Brut|Champagne blend|4|2024|2029|D1|52|1
Sparkling|Champagne|2012|Maison Delorme Millésime|Champagne blend|2|2020|2034|D1|160|3
Sparkling|Veneto||Ca' Lunella|Prosecco|4|2025|2027|D1|16|1
Sweet and fortified|Bordeaux|2009|Château Lamothe-Clairet|Sémillon blend|2|2015|2040|D2|145|3
Sweet and fortified|Douro|2003|Quinta do Salgueiro Vintage Port|Port blend|1|2020|2045|D2|190|4
`.trim().split('\n').map((line, i) => {
  const [type, region, vintage, name, grape, qty, from, to, shelf, value, rarity] = line.split('|');
  return { id: 's' + i, type, region, vintage: +vintage || null, name, grape, qty: +qty, from: +from, to: +to, shelf, notes: '',
    value: +value, valueSource: 'Invented for this demo', valueDate: '2026-12-01', rarity: +rarity };
});
