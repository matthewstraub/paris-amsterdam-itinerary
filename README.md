# Paris & Amsterdam, with day trips

Our 11-day Paris and Amsterdam itinerary (June 2026), with day trips to Giverny, Reims,
Versailles and Utrecht, as a small static site: the day-by-day plan, an interactive map, and
links to each place's website, Apple Maps and Google Maps. Booking codes, reservation names
and times are left out.

**Live site:** <https://matthewstraub.github.io/paris-amsterdam-itinerary/>

## Editing

All the content lives in [`js/data.js`](js/data.js): days, places, notes and tips. Each
place needs `name`, `cat` (category), `town`, `lat` and `lng`; everything else is optional.
The comment at the top of the file lists every field.

## Previewing locally

```bash
python3 -m http.server 8765
```

Then open <http://localhost:8765>.

## Publishing

The site is served by GitHub Pages from the root of the `main` branch. Push to `main` and
Pages redeploys within a minute or two.

## Share card

`og-image.png` is a 1200×630 screenshot of [`tools/og-card.html`](tools/og-card.html). To change
it, edit that file and re-render it with headless Chrome (the command is in the appendix of
`trip-site-instructions.md`).

## A site like this for another trip

[`trip-site-instructions.md`](trip-site-instructions.md) is a brief for Claude: attach it to a
new chat along with a trip's itinerary to build the same kind of site for that trip, starting
from the [Italy site's code](https://github.com/matthewstraub/italy-itinerary).

## Credits

- Map: [MapLibre GL JS](https://maplibre.org) with the free [OpenFreeMap](https://openfreemap.org) "Liberty" style (colours nudged toward Apple Maps in `js/app.js`), © [OpenMapTiles](https://www.openmaptiles.org/), data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Icons: [Lucide](https://lucide.dev) (ISC licence)
- Fonts: [Fraunces](https://fonts.google.com/specimen/Fraunces) and [Inter](https://fonts.google.com/specimen/Inter)
