# Wine regions: how the app knows where a wine is from

**Status: agreed and built.** The places and the label reader are in `regions.js`; `checks.html` tests them. Research checked in December 2026.

## In short

- Every wine points to **one place**, as exact as its label allows. The app works out the larger places around it.
- The screen shows three levels: **country, region, subregion**. Anything smaller, such as a village, is kept and searchable but gets no heading of its own.
- Nothing new to fill in. The place is read from what is already written. "Burgundy" or just "France" is a complete answer, and is never flagged.
- Doubtful matches are shown for review, never guessed silently. The original label text is never changed.
- Quality words, grapes and brands are not places.

## Decisions

| | Question | Example | Status |
|---|---|---|---|
| 1 | Where famous villages sit inside a larger area, which is the heading? | A Pauillac from Bordeaux | **Agreed:** the larger area (Médoc), with "Pauillac" beside the wine |
| 2 | In the United States and Australia, is the state the region? | A Napa Valley Cabernet | **Agreed:** yes. California, then Napa Valley |
| 3 | When a wine's name differs from its place, which is the heading? | A Brunello, a Vintage Port | **Agreed after testing:** the famous wine name, for a short fixed list. The place for everything else |

### Decision 3: the rule and how it was tested

A wine name becomes a heading when all three are true:

1. It is a recognised wine name, not a grape plus a place. "Barbera d'Alba" stays under Alba.
2. People use it alone. They say "a Brunello" or "a Port", but not "a Rosso" when they mean Rosso di Montalcino.
3. It would be a heading anyway, not a village or vineyard. This keeps decision 1 intact: Corton stays under Côte de Beaune.

Other wines from the same place stay under the place, next to the famous one.

| Place | Headings |
|---|---|
| Montalcino | **Brunello**; Rosso di Montalcino under **Montalcino** |
| Douro | **Port**; dry wines under **Douro** |
| Valpolicella | **Amarone**, **Recioto**; Ripasso and the rest under **Valpolicella** |
| Montepulciano (town) | **Vino Nobile**; Rosso under **Montepulciano** |

The first list: Brunello, Vino Nobile, Morellino, Amarone, Recioto, Prosecco, Port, Sherry (including Manzanilla), Cava, Vinho Verde, Txakoli, Muscadet, Retsina, Bikavér and Commandaria. Whether people use a name alone is a judgement, so names can be added or removed: they are marked `*` in `regions.js`.

Three rules were compared on 2,207 real wines that match one of 142 researched wine names:

| Rule | Headings | Average headings in a simulated 200-wine fine cellar | Problem found |
|---|---|---|---|
| Always the place | 118 | 29.0 | 86 Amarones appear only as "Valpolicella", and 112 Ports only as "Douro" |
| Always the wine name | 130 | 31.0 | Alba splits into three grape headings, and Abruzzo into two |
| Famous name, else place | 120 | 30.5 | Needs a short list kept by hand |

The averages count only wines matching those names. The choice barely affects how busy the page looks, so it can rest on what reads naturally. The proposed rule changes the heading for 536 of the 10,539 test wines.

- **Several regions:** Cava and Retsina sit directly under their country. Prosecco sits under Veneto.
- **Borrowed names:** an Australian "Vintage Port" stays under its Australian region. The heading applies only in the name's home country.

Decision 1 also applies to the Loire and the Rhône: Sancerre is shown beside the wine under Centre-Loire, and Châteauneuf-du-Pape under Southern Rhône.

## 1. The levels

| Level | Meaning | Examples | On screen |
|---|---|---|---|
| Country | Where it was made | France | Map or flag on Home |
| Region | The broad area people use to divide that country | Burgundy, Piedmont, California, Mosel | Heading on the country page |
| Subregion | The next name a collector would use | Chablis, Barolo, Napa Valley | Smaller heading inside the region |
| Smaller places | Village, district or named vineyard | Gevrey-Chambertin, Rutherford | Text beside the wine |

These are **display levels, not legal ranks**. No legal rank works everywhere: "region" is a legal term in Australia, Chile and South Africa, each with a different meaning. The official category is therefore recorded as a source, not used as the structure.

Three rules cover the uneven cases:

1. **One home.** Each place has one parent, so a bottle is counted once.
2. **Also inside.** A place can list other parents. They are used for search and filters, not for counting.
3. **Depth can vary.** Rías Baixas needs no subregion. Burgundy can go four levels down.

### How real systems fit

| Country | What the official system looks like | How it maps |
|---|---|---|
| France | 366 protected origins and 77 wider indications in the EU register [1]. Each origin is a flat entry: Bourgogne, Chablis, Chablis grand cru, Gevrey-Chambertin and Chambertin are all separate, with no parent recorded | Regions follow the wine trade (Bordeaux, Burgundy, Loire, Rhône). Bourgogne's [84 appellations][bourgogne] nest as Burgundy, Côte de Nuits, Gevrey-Chambertin, Chambertin |
| Italy | 412 protected origins and 119 indications [1]. They overlap: Barolo, Langhe and Piemonte are separate entries | Administrative region (Piedmont, Tuscany), then the denomination's place |
| Spain | 106 and 43 [1]. Rioja has [zones and municipalities][riojazones], plus [single vineyards][rioja] | The denomination is the region (Rioja, Rías Baixas), then its zone (Rioja Alavesa) |
| United States | 281 viticultural areas (AVAs) [2]. In the UC Davis data, **170 sit inside another and 86 of those have more than one parent**; 18 cross state lines [3] | State, then a well-known area or county, then smaller AVAs. The other parents go in "also inside" |
| Germany | [13 wine regions in law][weing], then district, collective site, village and vineyard. A few single vineyards, such as Uhlen, have their own protected origin [1] | The 13 are regions. A district or collective site must be labelled ["Region"][weinv] in German, which must not be read as our region level |
| Portugal | 30 and 14 [1]. Douro and Porto are separate entries for wines of the same valley | Main wine regions. Port belongs to Douro |
| Argentina | [Provinces, departments and localities][arg] in one flat list, plus areas such as Valle de Uco that span three departments | Province (Mendoza, Salta), then valley or department |
| New Zealand | [Official wine regions][nzlist], some nested: [Wairarapa has two others within it][wairarapa], such as Martinborough | Marlborough, Hawke's Bay and so on, then Wairau Valley or Martinborough |
| Australia | [States, zones, regions and subregions][au], plus "super zones" | State, then region (Barossa Valley). Zones become "also inside" |
| Chile | [Regions, subregions, zones and areas][cl]. The legal region Valle Central covers Maipo, Rapel, Curicó and Maule | The valley is the region (Maipo), because "Valle Central" says little. Costa, Andes and Entre Cordilleras are label terms |
| South Africa | [Geographical units, regions, 32 districts and about 102 wards][za] | District (Stellenbosch), then ward. "Coastal Region" and "Western Cape" are kept as wider areas |
| Austria | 29 and 3 [1], including both federal states and areas inside them | State (Niederösterreich), then Wachau or Kamptal |
| Greece | 33 and 114 [1], in Greek script | Main areas (Macedonia, Peloponnese, Aegean Islands), then Naoussa, Nemea, Santorini, with Greek names as aliases |
| Hungary | 38 and 6 [1]. Wines of Hungary groups its districts into [six regions][hu] | The wine district is the region (Tokaj, Eger, Villány) |

The model holds for all fourteen. The main compromise is that a region is sometimes a trade grouping, not a legal area, so the data file marks which is which.

## 2. Label words: place or not?

EU law draws this line itself. A "traditional term" describes [the production or ageing method, or the quality, colour or type of place][cmo], as opposed to the protected name.

| Word on the label | What it is | What the app does |
|---|---|---|
| DOCG, DOC, AOC, AOP, IGT, DOCa, DAC, AVA, WO | Type of legal protection | Ignored |
| Grand Cru, Premier Cru, Cru Classé, Grosses Gewächs, Classico | Rank or part of an area | Ignored alone. "Chianti Classico" and "Alsace grand cru" are recognised as whole names |
| Reserva, Gran Reserva, Riserva, Crianza | Ageing | Ignored |
| Kabinett, Spätlese, Auslese, Trocken, Brut | Ripeness or sweetness | Ignored. Not proof of Germany: Austria uses some too |
| Riesling, Malbec, Barbera | Grape | Never a place alone. "Barbera d'Alba" is, because it names Alba |
| Château X, Dry Creek Vineyard, Rutherford Hill | Producer or brand | Cannot set a place alone |

Some names do several jobs:

| Name | Place | Also | Treatment |
|---|---|---|---|
| Barolo | Village and area | Wine, denomination | Heading: Barolo |
| Brunello di Montalcino | Montalcino | Wine, denomination | Heading: Brunello, in Tuscany |
| Champagne | Region | Sparkling style | The region. If the label also names somewhere else, review. US rules still allow ["California champagne"][semi] on some labels |
| Port, Sherry | Douro, Jerez | Fortified styles | Headings: Port, Sherry. If the label also names somewhere else, review |
| Prosecco | Denomination | Sparkling style | Veneto by default, also inside Friuli-Venezia Giulia |
| Montepulciano | Tuscan town | Grape in Abruzzo | "Vino Nobile" gives Tuscany, "d'Abruzzo" gives Abruzzo. Alone, it goes to review |

The full names of wines count as aliases of a place, or of a famous wine name listed under decision 3. The other words go in a short "not a place" list, so they cannot cause false matches.

## 3. Names and IDs

- **Name shown:** the usual English name where one exists (Burgundy, Tuscany, Piedmont), as the app does now. Otherwise the local name with its accents (Rías Baixas, Côte de Nuits).
- **Matching** ignores accents, capitals, hyphens and apostrophe style, so "Cote-Rotie" finds Côte-Rôtie.
- **Aliases** hold official names, translations and common variants: Bourgogne, Toscana, Moselle, St Emilion, Hawkes Bay. Only known misspellings are listed. The app does not accept "close enough" spellings silently, because Barbera and Barbaresco are close too.
- **IDs** are the country code plus a plain name: `fr-chablis`, `it-barolo`. The parent is left out so a place can move without its ID changing. An ID is never reused; a retired one points to its replacement.

## 4. Unclear cases

| Case | Example | What happens |
|---|---|---|
| Only a country | Vin de France | Placed in France. Listed on the country page under "France", with no prompt |
| Only a state or region | "California" | Placed in California, above its subregions |
| Several regions | "Napa, Sonoma" | Offered for review, with California (the smallest place holding both) suggested |
| Very large area | South Eastern Australia | A place directly under the country |
| Area crosses a state line | Walla Walla Valley | Washington by default. If the wine says Oregon, it is shown under Oregon |
| Area crosses a country border | Tokaj | Two places, one each in Hungary and Slovakia. The country decides; without one it goes to review |
| Same name in two countries | "La Rioja" is a province of Argentina and also the Spanish region around Rioja | The country decides; without one it goes to review. Plain "Rioja" is always Spain |
| Details disagree | Region "Bordeaux", name "Chablis" | Review. Neither is overruled |
| Nothing recognised | "Uncle Bob's Red" | "No country yet", as before. Nothing is lost |

A place on a label does not always mean all the grapes came from there. The usual minimum is [75% for a US state or county and 85% for a US AVA][ttbapp], and [85% for an EU indication, but 100% for an EU protected origin][cmo]. The app records what the label claims.

## 5. Reading a label

1. Look for places in the country, then the region, then the wine's name. Longer names are tried first, so "Chianti Classico" beats "Chianti".
2. Each step can only narrow the one before. If a step contradicts it, stop and ask.
3. Names that are also common producer names are marked doubtful. They count only when a parent smaller than a state is also named: "Rutherford" beside "Napa Valley" does, "Rutherford Hill" alone does not.
4. The result is **sure**, **check** or **none**. A "check" wine stays at the last level that was certain.

**Results.** The finished reader was run on 622 real wines whose places had been worked out separately. Half were set aside unseen while the data was written.

| Wines | Right | Sent to review | Not found or not covered | Wrong |
|---|---|---|---|---|
| Clear answer, set aside | 175 | 0 | 0 | 0 |
| Clear answer, used while building | 157 | 3 | 1 | 0 |
| Answer is a judgement call | 254 | 10 | 12 | 10 |

- "Right" includes answers more exact than the expected one, and five that were less exact.
- Three of the ten wrong ones were in the half used for building: a Lugana whose record was filed under Port, a Californian "Chablis" with no place stated, and a Valdobbiadene Prosecco that decision 3 puts under Prosecco. The other seven were not examined, so the set-aside half stays unseen.
- Given only the wine's name, with no region or country, it found the place for about half: many names simply don't say. Of the 336 clear-cut wines, one was wrong.
- In the wider set of 10,539 wines, 252 (2.4%) go to review.
- Of the 44 demo wines, 8 now have a subregion and one goes to review.

**CellarTracker.** Its own structure is country, region, subregion and appellation, which this model accepts directly by using the most exact field. The column names still need checking against your real export, because CellarTracker [lets you choose the columns][ct] and its help page does not list them.

**Claude.** The "Update details" request asks for one more thing: the place on the label. An answer is offered only if it is certain and more exact than what the app has, and goes through the existing review step. A missing subregion alone never makes a wine "need details".

## 6. What each part of the app does

| Part | Change |
|---|---|
| Home, country page | Regions as headings, subregions inside. Wines known only to the region come first, with no "missing" label |
| Cellar columns | Region stays. A Subregion column is available but off by default |
| Cellar filters | Choosing Burgundy includes everything inside it. Subregion gets its own filter |
| Search | Matches every level and alias: "Toscana", "Tuscany" and "Montalcino" all find a Brunello |
| Analytics | "Spread by" gains Subregion. Wines without one are grouped as, for example, "California, not specified" |
| Variety score | Stays at region level. Mixing levels would make a cellar look more varied just because some labels say more |
| Pairing | Uses the place and its parents, so a Gevrey-Chambertin counts as Burgundy even if the label never says so |
| Editing | The Region box stays as free text. The place it will be shown under appears below as you type. To change it, change the region |
| Review | Doubtful matches appear as "1 to check" beside the Cellar filters. Ignoring it has no effect |

### Wines already saved

They need no conversion. The place is worked out from the saved text each time, and `region` stays exactly as typed. Only a choice you make or confirm is stored, as `place: "fr-chablis"`. This makes it easy to undo, means corrections to the file reach every wine, and works the same in the demo and the private version.

## 7. The data file

One plain-text list inside `regions.js`, in the style of `sample-wines.js`. Indentation shows what is inside what, so a place cannot lose its parent.

```
# name | id | other names | also inside | source
France | fr | Francia!; Frankreich; French!; Vin de France | |
  Burgundy | fr-burgundy | Bourgogne; Burgundy~; Burgandy; Coteaux Bourguignons; Bourgogne Aligoté; Bourgogne Grand Ordinaire; +Crémant de Bourgogne; +Bourgogne Passe-tout-grains | | PDO-FR-A0650
    Chablis | fr-chablis | Chablis~; Petit Chablis; Chablis Premier Cru; Chablis 1er Cru; Chablis grand cru | | PDO-FR-A0736
    Côte de Nuits | fr-cote-de-nuits | Côte de Nuits-Villages | | PDO-FR-A0409
      Gevrey-Chambertin | fr-gevrey-chambertin | Gevrey | | PDO-FR-A0168
        Chambertin | fr-chambertin | | | PDO-FR-A0313
Italy | it | Italia; Italie; Italien!; Italian!; Vino d'Italia | |
  Tuscany | it-tuscany | Toscana; Toscano; Colli della Toscana Centrale; Alta Valle della Greve | | PGI-IT-A1517
    Montalcino | it-montalcino | +Rosso di Montalcino; +Moscadello di Montalcino; Sant'Antimo | | PDO-IT-A1456
      *Brunello | it-brunello | Brunello di Montalcino | | PDO-IT-A1199
United States | us | USA; US!; United States of America; American!; Estados Unidos; États-Unis; Etats-Unis | |
  California | us-california | Californian | | usage
    Napa Valley | us-napa-valley | Napa; Napa County | us-north-coast | PDO-US-17738
      Rutherford | us-rutherford | Rutherford? | | 27 CFR 9.133
```

Marks on the names are explained at the top of the file: `*` a famous wine name, `+` a wine made there, `?` also a common producer name or word, `!` trusted only in the region field, `~` also used as a style elsewhere.

- **Coverage:** 1,263 places, in 35 countries. The fourteen researched countries are the fullest. Others have their main regions only.
- **Vineyards:** Burgundy's grands crus are included, because [their labels leave out the village][grandcru]. Other single vineyards mostly are not.
- **Sources:** EU places carry their register number, which points to one entry, and US areas their regulation. "Wine Australia", "WOSA", "NZ list", "INV" and "Decree 464" mean the name appears in that national source; the grouping above it is ours. "usage" marks villages, US states and trade groupings with no register entry matched.
- **Unknown countries:** wines from a country not listed keep the country and region exactly as typed.
- **Checks:** open `checks.html` from a web server. It covers unique ids, valid parents and "also inside" links, no unplanned shared names, that every place is found by its own name, a set of awkward labels, and every demo wine. Real wines for wider testing are in `test-data/`, a reduced version of the set described here.

### Licences

Place names are facts, but large collections of them can be protected. This is a practical reading, not legal advice.

| Source | Terms | Use |
|---|---|---|
| EU register (eAmbrosia) | The Commission's [general notice][ecnotice] is CC BY 4.0. No separate notice for the register was found | Yes, with credit |
| TTB list of AVAs | US government publication | Yes, with credit |
| UC Davis AVA project | [CC0][ava] | Yes |
| INAO datasets | [Licence Ouverte 2.0][inao] | Yes, with credit |
| Other national lists | Terms vary | Check facts against them, do not copy whole lists |
| Liv-ex LWIN | Described as Creative Commons, but the exact version could not be confirmed | No |
| CellarTracker, Wikipedia | Own terms, or share-alike | Do not copy |

The repository has no licence of its own. Credits are in the README beside the existing ones.

## 8. Maps of regions

Possible, but better left until after this work.

| Data | Covers | Licence | Size |
|---|---|---|---|
| [UC Davis AVAs][ava] | 276 US areas | CC0 | 42.7 MB. All of them, simplified to the app's map size: 567 KB, or 212 KB compressed (measured) |
| [European wine origins, 2022][eupdo] | 1,177 EU origins | CC0 | 44.6 MB. Five regions simplified (Bordeaux, Burgundy, Barolo, Montalcino, Rioja): 15 KB, or 6 KB compressed (measured) |
| [INAO areas][inao] | France, updated November 2026 | Licence Ouverte 2.0 | 88.6 MB zipped, or 267 MB for parcels |
| Australia | Zones, regions, subregions | Not confirmed | [Open Data Hub][au], not measured |

Size is not the obstacle. The gaps are:

- No single source covers every country here.
- The European set has protected origins only. Tuscany is an indication, so it is missing.
- It follows whole municipalities, so shapes are approximate.
- Trade groupings such as Côte de Nuits have no official outline.

A sensible later step is to shade the regions you own on the existing country outline, starting with France, Italy, Spain and the United States.

## Sources

1. EU register of geographical indications, [eAmbrosia][ea]. Counts are registered wine entries from its [public data service][eaapi], read in December 2026, given as protected origins (PDO) then indications (PGI).
2. TTB, [Established American Viticultural Areas][ttb].
3. UC Davis Library, [AVA Digitizing Project][ava]. It holds 276 areas against TTB's 281, so the nesting counts are slightly low.

Confidence is lower in two places. Totals from trade bodies differ between publications. Regional groupings for Bordeaux, the [Loire][loire] and the [Rhône][rhone] follow trade usage, and are ours to adjust.

[ea]: https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/
[eaapi]: https://webgate.ec.europa.eu/eambrosia-api/
[ttb]: https://www.ttb.gov/regulated-commodities/beverage-alcohol/wine/established-avas
[ttbapp]: https://www.ttb.gov/regulated-commodities/beverage-alcohol/wine/appellations-of-origin
[semi]: https://www.ecfr.gov/current/title-27/chapter-I/subchapter-A/part-4/subpart-C/section-4.24
[ava]: https://github.com/UCDavisLibrary/ava
[eupdo]: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9276794/
[inao]: https://www.data.gouv.fr/datasets/5d7fb2856f444171a5f2780b
[cmo]: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32013R1308
[weing]: https://www.gesetze-im-internet.de/weing_1994/__3.html
[weinv]: https://www.gesetze-im-internet.de/weinv_1995/__39.html
[rioja]: https://mapa.gob.es/gl/alimentacion/temas/calidad-diferenciada/documento_unico_doca_rioja_tcm37-655340.pdf
[riojazones]: https://jancisrobinson.com/articles/rioja-embraces-geography
[bourgogne]: https://www.bourgogne-wines.com/our-wines-our-terroir/the-bourgogne-winegrowing-region-and-its-appellations/the-appellations-of-bourgogne,2458,9253.html
[grandcru]: https://en.wikipedia.org/wiki/Burgundy_wine
[loire]: https://vinsvaldeloire.fr/en/interloire
[rhone]: https://www.vins-rhone.com/en/cotes-du-rhone-crus-aoc
[arg]: https://www.argentina.gob.ar/sites/default/files/i.g._y_d.o.c._de_la_republica_argentina18_de_abril_2024.pdf
[nzlist]: https://wwtg.gov/assets/uploads/nzwineregions.pdf
[wairarapa]: https://www.iponz.govt.nz/get-ip/geographical-indications/register/wairarapa
[au]: https://wineaustralia.com/labelling/register-of-protected-gis-and-other-terms/geographical-indications
[cl]: https://sag.cl/sites/default/files/decreto_ndeg_464.pdf
[za]: https://www.wosa.co.za/The-Industry/Winegrowing-Areas/Winelands-of-South-Africa/
[hu]: https://winesofhungary.hu/wine-regions
[ct]: https://support.cellartracker.com/article/29-exporting-data
[ecnotice]: https://commission.europa.eu/legal-notice_en
