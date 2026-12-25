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
| `insights.js` | Country, value, rarity and variety calculations |
| `pairing.js` | Food pairing and readiness rules |
| `sample-wines.js` | Invented wines for the demo |

No real cellar data belongs in this repository. Values and ratings in the demo are invented.

## Credits

Country outlines come from [Natural Earth](https://www.naturalearthdata.com/) through [world-atlas](https://github.com/topojson/world-atlas). Flags come from [flag-icons](https://github.com/lipis/flag-icons).
