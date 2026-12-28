# Plan and decisions

Last updated 27 December 2026.

## Goal

An app the owner will keep using, because it takes almost no effort. The real cellar is private and available on several computers. The same code, with invented wines, is a public demo for a portfolio.

## Where things stand

| Step | Status |
|---|---|
| 1. Agree the main screens using invented wines | Done |
| 2. Publish the demo on GitHub Pages | Done |
| 3. Wine regions and subregions from one source of truth | Done. See [wine-regions.md](wine-regions.md) |
| 4. Test the label reader against real wines | Test set ready in [test-data](../test-data/README.md). The finished label reader has not been run against it |
| 5. Private version, tested on two computers | Not started |
| 6. Add the real cellar | Not started. Begin with a trial of about 10 bottles |
| 7. Connect it to Claude | Not started |

## Decisions

**Hosting**
- Demo: GitHub Pages, from `main`.
- Private version: the same code on Cloudflare, with a database and a login. This is the working proposal, and nothing has been set up.
- Not hosted through Claude, but Claude should be able to answer questions about the cellar.

**Screens**
- Home groups the collection by type, country or readiness.
  - Type: a differently shaped glass for each type. No bottles view.
  - Country: maps by default, flags as the alternative. No glasses. A country opens onto its regions and subregions.
  - Readiness: a full "Drink these first" list.
- Cellar is a table. Each detail is its own column, which can be shown, hidden, sorted and filtered.
- Analytics covers value, rarity, variety, spread and timing.
- Help me choose suggests a bottle for a meal, favouring wines that are ready.

**Regions**
- The larger area is the heading, with the village beside the wine: a Pauillac is under Médoc.
- In the United States and Australia, the state is the region.
- 15 famous wine names, such as Brunello and Port, are headings of their own. Every other wine is under its place.

## Next steps in detail

**Label reader test.** Compare the app's answers with the expected ones in `test-data/`. Its README explains how. Use only high and medium confidence answers. Report clear cases and judgement calls separately, and wines whose label names a place separately from those whose label does not.

**Private version.** Replace `store` with calls to a database behind a login. Keep undo working. Check that a change made on one computer appears on another.

**Adding the real cellar.** The sources are an out-of-date CellarTracker export and photos of the bottles. Photograph about 10 bottles first and agree the process. Then compare the photos with the export. Doubtful matches are shown for review and never guessed.

**Claude.** "Update details with Claude" on Analytics works by copy and paste: copy a request, then paste back the reply. It has been tested only with replies written by hand, never with a real search. Once the private version is connected, this could be automatic. Prices are estimates and always carry a source and a date.
