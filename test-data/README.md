# Wine test data

Real wines for testing how the app turns label text into a country, region, subregion and smaller place. Collected on 24 December 2026. **Nothing here comes from anyone's own cellar**, and the app does not load these files.

| File | Rows | What it is |
|---|---|---|
| `wines.csv` | 9,224 | One row per wine, in the source's own wording |
| `checked.csv` | 539 | Wines with an expected answer and the page it rests on |
| `researched.csv` | 2,313 | Missing countries and places, filled in, with a link where one was found |
| `names.csv` | 142 | Wine names compared with place names |

This is a reduced set. A fuller one also used Open Food Facts, whose share-alike licence would have applied to these files, so those 1,306 wines were left out and the counts redone. `docs/wine-regions.md` describes tests on the fuller set.

## Sources and credits

| Source | Wines | Licence |
|---|---|---|
| [X-Wines](https://github.com/rogerioxavier/X-Wines) | 6,524 | CC0 1.0. Its authors ask for a citation: de Azambuja et al. 2023, [doi 10.3390/bdcc7010020](https://doi.org/10.3390/bdcc7010020) |
| [BC Liquor price list](https://catalogue.data.gov.bc.ca/dataset/bc-liquor-store-product-price-list-historical-prices), September 2026 | 1,698 | [Open Government Licence – British Columbia](https://www2.gov.bc.ca/gov/content/data/policy-standards/open-data/open-government-licence-bc) |
| [Montgomery County](https://data.montgomerycountymd.gov/d/v76h-r7br) | 581 | Public domain |
| [UK Government wine cellar](https://www.gov.uk/government/publications/government-hospitality-wine-cellar-bi-annual-report-2020-to-2022), stock lists 2014–2022 | 421 | [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) |

Contains information licensed under the Open Government Licence – British Columbia. Contains public sector information licensed under the Open Government Licence v3.0.

Each row in `wines.csv` names its source, record and licence. The other files hold place names, short notes and links, not copied passages. X-Wines was gathered from the open web, and its authors do not vouch for the original rights. The reuse terms of every site linked as evidence were not checked.

## How to test with it

- **Clear answers:** `checked.csv` where `judgement_call` is "no" (294 rows).
- **Judgement calls:** the other 245 rows. Another answer would be reasonable, and the note says why. Report them separately.
- **`researched.csv`:** use only high (1,870) and medium (354) confidence. Do not treat low (76) or not found (13) as correct answers.
- In `researched.csv`, some labels name the place and some don't. Only the first kind tests whether the app can read a label.
- Some high rows have no region on purpose. "Vin de France" names none, so the country is the full answer. 2,195 of the 2,313 have a region or subregion.
- Join the files by `id`.

## How far the checking goes

- Rows in `checked.csv` were read one by one after a script proposed them. What was checked is mostly the place, not each bottle: that Pauillac is in the Médoc, not that this wine is a Pauillac. 5 rows rest on the label alone and have no link.
- For the wines searched individually in `researched.csv`, result summaries were mostly read, not full pages. Many links are shops, and cheap brands change origin between years.
- Italian answers rest mainly on Italian Wine Central, a reference site.
- US answers use the state as the region.

## Columns in `wines.csv`

- `name` to `appellation`, `price` and `currency` hold the source's text, including its spelling mistakes. Blank means the source has nothing.
- `region` for the UK list is its section heading, such as "Burgundy (Red)".
- BC Liquor and Montgomery County give the producer only inside the name. X-Wines lists many vintages per wine, so `vintage` is blank.
- `id`, `price_note`, `tier`, `tier_reason`, `country_group` and `type_group` were added here.

## Fine or everyday

Where the tier is known, 55% are fine and 45% everyday. The other 41% are `unknown`. Only the first rule is a fact about the wine itself. The rest are guesses, and `tier_reason` says which was used.

| Rule | Meaning | Fine | Everyday | Unknown |
|---|---|---|---|---|
| own price | BC Liquor price per 750 ml: CAD 40 or more is fine, less is everyday | 990 | 708 | 0 |
| proxy B | Montgomery County bottle or box of 1.5 litres or more | 0 | 133 | 0 |
| proxy P | Median BC Liquor price of at least 2 items naming the same producer | 360 | 430 | 0 |
| proxy V | 100 or more cases sold retail in Montgomery County | 0 | 287 | 0 |
| proxy D | A designation such as "grand cru" or "vin de pays" | 1,252 | 422 | 0 |
| proxy R | Most BC Liquor items from that region fall on one side of CAD 40 | 351 | 469 | 0 |
| none | No price and no related evidence | 0 | 0 | 3,822 |

## `names.csv`

- 67 of 142 names share their place with another registered wine name, such as Brunello and Rosso di Montalcino.
- 32 names cover several places, such as Prosecco and Cava.
- `rows_in_wines_csv` counts wines matching `match_pattern` in that country, or with no country stated. `rows_under_another_country` shows borrowed names, such as Port made in the US.

## Known gaps

- 387 wines from the UK list have no country in the source and were not researched. `country_group` holds the country implied by their section heading.
- X-Wines supplies 71% of the wines. It has no prices, and its regions are sometimes wrong.
- BC Liquor leans towards expensive Bordeaux, and the UK list is mostly French. Montgomery County names are heavily abbreviated and mostly American brands.
- Some countries, such as Georgia, Lebanon and Uruguay, have wines but no checked answers.

| Country | Wines |
|---|---|
| France | 1,717 |
| United States | 1,096 |
| Italy | 981 |
| Not stated | 615 |
| Spain | 480 |
| Australia | 475 |
| Germany | 427 |
| Chile | 381 |
| Portugal | 362 |
| Argentina | 331 |
| Canada | 330 |
| South Africa | 328 |
| New Zealand | 298 |
| Austria | 252 |
| Greece | 213 |
| Hungary | 166 |
| Switzerland | 88 |
| 46 others | 684 |
