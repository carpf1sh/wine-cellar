# Wine cellar: notes for Claude

A wine cellar app: see what you own, and choose what to drink by age and by meal. `README.md` lists the files. `docs/plan.md` has the decisions so far and what comes next: read it before starting new work.

## Rules

- **This repository is public, and `main` is the live demo.** Merging to `main` publishes it. Work on a branch and open a pull request. The owner decides when to merge.
- **Never commit real cellar data.** The demo uses invented wines only, and `test-data/` holds real wines from public sources, not the owner's. Exports and label photos go in `private/`, which Git ignores.
- **Never commit personal details.** Before the first commit on a computer, set this repository's Git email to the owner's GitHub no-reply address.
- **Keep it simple.** An early version was rejected as far too busy. Only a name and a bottle count are required. Missing details are fine and never nag, every change can be undone, and nothing should feel like a chore.
- Explain things to the owner briefly and in plain language.

## Working on it

- Plain HTML, CSS and JavaScript. No build step, no packages, no Node. The scripts share globals and load in the order given in `index.html`.
- Use a web server, not the files opened directly: `python -m http.server 8765 --bind 127.0.0.1`. `.claude/launch.json` starts the same thing. If the command is `python3` or `py` on this computer, change it there.
- After changing regions, the label reader or the sample wines, open `checks.html` from the server. It must report no problems.
- Look at changes at desktop and phone width (375px), in light and dark.
- Escape any wine text with `esc()` before it goes into HTML.

## Things worth knowing

- `store` in `app.js` is the only code that loads and saves wines. The demo uses the browser's `localStorage`; the private version replaces it there.
- Use `PLACES.of(wine)` in `regions.js`, or `INSIGHTS.regionOf`, to show or group by place. `wine.region` is the text as typed and is never rewritten.
- `wine.place` is optional: a place id, or `"none"`. It holds only a choice a person made, and the private version must store it.
- Flags and country outlines load from cdn.jsdelivr.net, so they need a connection.
