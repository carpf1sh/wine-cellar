# Wine cellar

A simple app for keeping track of a wine collection and choosing what to open.

**[Try the demo](https://carpf1sh.github.io/wine-cellar/)**. It uses invented wines, and any changes stay in your own browser.

- **Home:** the collection by type, by country and region, or by what to drink first.
- **Cellar:** every wine in a table you can search, sort and filter by any column.
- **Analytics:** value, rarity, variety and timing.
- **Help me choose:** a bottle to suit the meal that is also ready to drink.

## Running it

There is no build step. Serve the folder with any web server, for example `python -m http.server`, and open the address it prints.

## Files

| File | What it holds |
|---|---|
| `index.html`, `style.css` | Page structure and look |
| `app.js` | Storage, the cellar table, page switching, adding and editing |
| `home.js` | Homepage views |
| `analytics.js` | Charts, and the step that fills in details with Claude |
| `regions.js` | Every wine region the app knows, and how label text is matched to one |
| `insights.js` | Value, rarity and variety calculations |
| `pairing.js` | Food pairing and readiness rules |
| `sample-wines.js` | Invented wines for the demo |
| `checks.html`, `checks.js` | Automated checks: open `checks.html` from the web server |
| `docs/wine-regions.md` | How regions are defined, with sources |
| `test-data/` | Real wines for testing the label reader, with sources and credits. The app does not load it |
| `docs/plan.md` | Decisions so far and what comes next |
| `CLAUDE.md`, `.claude/launch.json` | Notes and setup for working on the app with Claude |

No real cellar data belongs in this repository. Values and ratings in the demo are invented.

## Credits

The real wines in `test-data/` have their own sources and licences, listed in [its README](test-data/README.md).

Country outlines come from [Natural Earth](https://www.naturalearthdata.com/) through [world-atlas](https://github.com/topojson/world-atlas). Flags come from [flag-icons](https://github.com/lipis/flag-icons).

Wine region names were checked against [eAmbrosia](https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/), the EU register of geographical indications (© European Union, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), selected and rearranged), the [UC Davis AVA project](https://github.com/UCDavisLibrary/ava) (CC0), and the national sources listed in [docs/wine-regions.md](docs/wine-regions.md).
