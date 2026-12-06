# Trip itinerary site: instructions for Claude

> **How to use this file:** start a new chat in the Claude Code tab (it needs files, a browser
> preview and GitHub). Attach this file and the trip's itinerary (a PDF, doc, notes or a list of
> places), and say something like: *"Build a trip site from this itinerary, following these
> instructions."*
>
> The finished example is the Italy site: <https://matthewstraub.github.io/italy-itinerary/>
> (code: <https://github.com/matthewstraub/italy-itinerary>).

---

## 1. What you're building

A small static website for **one trip**, for friends who want our itinerary and recommendations.
It has the day-by-day plan, every place on a map, links to each place's website and to Apple Maps
and Google Maps, our own notes, and practical tips. Personal details are removed.

- **One site per trip.** Each gets its own public GitHub repo named `<destination>-itinerary` (for
  example `japan-itinerary`), served by GitHub Pages at `https://matthewstraub.github.io/<repo>/`.
  Work in `~/Documents/GitHub/<repo>`, where our repos live.
- **Start from the Italy site's code.** It already has every feature in section 8, tested on
  desktop, tablet and phone. A new trip mostly means new content in `js/data.js`, new titles and a
  new share image.

## 2. How we work

- **Workshop locally first.** Build in the local folder, preview it in the browser pane, and
  iterate on our feedback. For the preview, add `.claude/launch.json` running
  `python3 -m http.server 8765 --bind 127.0.0.1`, and keep `.claude/` in `.gitignore`.
- **Ask before anything goes public.** Creating the repo, turning on GitHub Pages and every push each
  need a clear yes in chat. After a push, confirm the change on the live site.
- **When we send a list of changes,** ask about anything unclear first, in one round of questions.
  Then work through all of it and summarize what changed, including any judgment calls you made.
- **Show our notes before publishing.** When we send personal notes, tidy them and show the final
  wording before pushing.
- **Test before asking to push.** Check the page in the preview at desktop, tablet and phone sizes,
  with no console errors.
- **GitHub:** the `gh` CLI is signed in as `matthewstraub`. GitHub Pages on this account needs a
  public repo. Commit straight to `main`; Pages serves the root of `main`.

## 3. Privacy: what to strip

The itinerary we hand over is our personal plan. Before anything is published, remove:

- booking, confirmation and reservation codes, PINs, door and lockbox codes;
- whose name a booking is under, and the names of other people (guides, hosts, friends). If we
  put a name in the content ourselves, flag it before publishing;
- exact times of our plans and reservations ("dinner 7pm", "tour at 10:30");
- phone numbers, email addresses, flight numbers, seats and prices we paid;
- day-by-day dates. Keep only the month and year ("October 2023") and nights per stay;
- anything else that reads as private. Ask if unsure.

Keep place names, public business addresses, how long things took, practical tips, and what we
thought of places.

**Before every publish, run a privacy sweep** over the files being committed: search for emails,
phone-like numbers, clock times, all-caps codes, and words like confirmation, booking,
reservation and PIN, then review each hit. Never commit the source itinerary or working files:
keep scratch files outside the repo, and add fill-in files (like `notes-to-add.md`) to
`.gitignore`.

## 4. Starting a new trip from the Italy site

```bash
gh repo clone matthewstraub/italy-itinerary ~/Documents/GitHub/<repo> -- --depth 1
cd ~/Documents/GitHub/<repo> && rm -rf .git && git init -b main
```

Then change:

| File | What to change |
|---|---|
| `js/data.js` | All the content: categories, bases, days, places, tips and footnote (section 5). |
| `index.html` | `<title>`, the meta description, the `og:` tags and canonical link (absolute: `https://matthewstraub.github.io/<repo>/`), and the hero: eyebrow ("Month Year · N days · N nights"), title and subtitle (`<h1>Destination<span class="vh">:</span> <em>Route</em></h1>`), and intro paragraph. |
| `index.html` and `js/app.js` | The storage key `italy-map-hidden`, in the inline `<head>` script and in `MAP_PREF`. Every site on matthewstraub.github.io shares one browser storage, so give each trip its own key (for example `japan-map-hidden`), or hiding the map on one site hides it on the others. |
| `og-image.png` | Re-render the 1200×630 share card (see the appendix). |
| `README.md` | Title, description and live link. |
| Comments | The "Italy itinerary" header comments in `js/app.js` and `css/styles.css`. |

Keep `.nojekyll`, `favicon.svg` and the rest of the code as they are unless we ask for design
changes. If the trip's categories differ, update the search placeholder ("Search places, towns,
food…") to match. A different accent colour per trip is optional: change `--accent` and
`--accent-ink` in `css/styles.css`, the eyebrow background, `favicon.svg` and the share card.

## 5. The content (`js/data.js`)

`window.TRIP` has five parts: `footnote`, `categories`, `bases`, `days` and `tips`. The comment at
the top of the file documents every field. In short:

- **categories**: a key mapping to `{ label, short, color, ink, on }` (pin colour, text colour,
  number colour). Italy used Apple Maps-style colours: stay `#5856D6`, sight `#FF2D55`, food
  `#FF9500`, wine `#AF52DE`, shop `#FFCC00`, parking `#1F6FEB`. Restaurants and bars went under
  Food; wineries, wine bars and wine windows under Wine. Adapt the set to the trip (swap Wine for
  Drinks or Beaches, say); 4–7 categories works best.
- **bases**: the route strip under the intro, as `{ name, meta, anchor, dayTrip? }`, for example
  `{ name: "Chianti", meta: "2 nights", anchor: "p-c-casa-ercole" }`. `anchor` points at a day
  (`day-4`) or a place (`p-<id>`).
- **days**: `{ n, where, title, intro?, from?, items }`.
  - `where` is the town or towns ("Siena · Val d'Orcia").
  - `title` is a short summary ("Siena, then on to Pienza").
  - `from: [lat, lng]` is where the day's route line starts, usually the night's stay.
- **items**, in the order we did them:
  - a place: `{ id, name, cat, town, lat, lng, label?, addr?, desc?, note?, tip?, links?, nights?, alt?, q?, by? }`
  - a travel leg: `{ leg: "car" | "train" | "plane", text, via?: [[lat, lng, "label"], ...] }`
  - a sub-heading: `{ heading: "Dinner in Greve" }`
- **tips** ("Good to know"): `{ title, text, link? or links?, signs?, more? }`. `signs` draws the
  Italian toll-lane badges (`telepass`, `cards`, `cash`); reuse the pattern if another trip needs
  visual cues.
- **footnote**: "Place details were last checked in <Month Year>. Hours, prices and rules change,
  so confirm before you go."

Place ids use a short prefix for the base (`f-` for Florence, `c-` for Chianti, …) and must be
unique. Place numbers, the map, search and the filters are all generated from this file.

## 6. Writing the content

- **Voice:** "we", as in the people who took the trip. Warm, plain and specific, in short
  sentences and US English. No marketing language.
- **What goes where on a card:**
  - `desc` says what the place is, factual and verified, in one or two sentences.
  - `note` (shown in italics) is what we did or thought, in our voice ("We reserved ahead." "Our
    favorite winery.").
  - `tip` (shown with a lightbulb) is practical advice: booking, hours, closures, dress codes,
    parking.
  - `label` is a short tag ("Lunch", "Dinner", "Winery", "Museum"). Stays use `nights` instead and
    read "Where we stayed · 3 nights". Backups use `alt: "Backup"` (a dashed card, left off the
    route line).
- **Day titles** sum the day up in a few words. **Travel legs** read like "Drive to Pienza (about
  1 hr)."
- **Good to know** covers practical things about the country: getting around (trains, car
  rental), driving rules (Italy had ZTLs and toll lanes), booking ahead and local customs.
- **Our notes:** once the places are in, generate a fill-in list of every place by day with its
  current note (`notes-to-add.md`, kept out of git). Tell us we can fill it in and paste it back,
  or just type notes in chat. When notes come back:
  1. sort each one into note, tip or description;
  2. merge with what's already there instead of repeating it;
  3. fix spelling and grammar but keep our voice;
  4. show us the final wording before pushing.

## 7. Research and accuracy

- **Look up every place.** Confirm it exists and is still open, and find its official website and
  ticket page. Use Wikipedia for landmarks. Prefer the place's own site to aggregators, and note
  anything that has changed since the trip (new fees, closures).
- **Don't invent details.** If something can't be verified, say so, leave it out or ask.
- **Coordinates:** use OpenStreetMap Nominatim
  (`https://nominatim.openstreetmap.org/search?format=jsonv2&q=…`) with a generic User-Agent such
  as `static-itinerary-map/1.0`, and at most one request a second.
  - Check each result's `type` (restaurant, cafe, museum…) so the pin is on the place itself, not
    just the street.
  - For estates and rural places, compare the candidates and check the map.
  - Never send personal details to outside services.
- **Links:** check that every link loads (`curl -sL -o /dev/null -w '%{http_code}' <url>`). Avoid
  dead links and links that redirect to a homepage.
- **Map links are generated for you:** Apple Maps
  `https://maps.apple.com/?q=<name, addr, town>&sll=<lat>,<lng>&z=16` and Google Maps
  `https://www.google.com/maps/search/?api=1&query=…`. Set `q` on a place to override the search
  text.
- **Cite sources** in chat for the facts you researched.

## 8. What the site does (keep these working)

- **Top of the page:**
  - an eyebrow line (Month Year · N days · N nights);
  - the title with an italic subtitle, and an intro;
  - a search bar;
  - the route strip of bases: same-size dots joined by evenly dashed lines, each linking to its
    day or stay;
  - on phones, a "See the whole route on a map" button.
- **Pinned filter bar:**
  - an "Overview" chip (back to the top) and a chip per day, highlighting the day you're reading;
  - category chips (pick several; "All" resets);
  - while searching, a chip showing the search with an ×.
  - Chip rows scroll sideways, edge to edge.
- **Search:**
  - narrows the list and the pins as you type;
  - ignores accents and capitals, and every word must match;
  - searches places (including their category and sub-heading), travel notes and tips;
  - highlights matches and shows a count;
  - Return jumps to the first result, and an empty result offers "Show everything".
- **The list:**
  - a numbered timeline per day, with travel legs and sub-headings between the stops;
  - each card has its label, town, name, address, description, note, tip, and link buttons
    (Website, Tickets, Wikipedia, Apple Maps, Google Maps);
  - "Good to know" tips at the end, then the footnote with the last-checked date.
- **The map (computers):**
  - MapLibre GL JS with OpenFreeMap's free "liberty" style, recoloured toward Apple Maps: light
    land, sky-blue water, soft green parks and yellow motorways.
  - Routes in Apple blue `#0A7CFF` with a white halo: solid for driving, dashed for trains,
    dotted for walking.
  - Pins are category-coloured dots for the whole trip, and numbered for the day on show.
    Popups have the links plus "See it in the itinerary".
  - The map follows the list as you scroll (after a short pause), "Whole trip" zooms out, and
    clicking a card shows that place on the map.
  - "Hide map" puts the map away, and each browser remembers that choice. The list becomes one
    centred column and a "Show map" button brings the map back, keeping your place.
  - With the map showing, the list scrolls by itself, so its scrollbar sits beside the map.
    Keyboard scrolling works without clicking first.
- **Phones and tablets (narrower than 1024px):** the map is a full-screen sheet with its own day
  and category chips, opened with a floating Map/List button.
- **Everywhere:**
  - links to other sites open in new tabs;
  - the share card (`og:image` with an absolute URL, 1200×630) and favicon;
  - print styles, reduced-motion support, and keyboard and screen-reader labels.

## 9. Publishing (only after we say yes)

```bash
gh repo create <repo> --public --source=. --remote=origin --push \
  --description "<one line>" --homepage "https://matthewstraub.github.io/<repo>/"
gh api -X POST repos/matthewstraub/<repo>/pages -f "source[branch]=main" -f "source[path]=/"
gh api repos/matthewstraub/<repo>/pages/builds/latest --jq '.status + " " + .commit'   # wait for "built <sha>"
```

- **Before the first push,** make sure `og:url`, `og:image` and the canonical link use the live URL.
- **After each push,** wait for the Pages build, then check the live site in the browser (map,
  search, no console errors).
- **Caching:** GitHub Pages lets browsers keep files for up to 10 minutes, so tell us to refresh if
  we had the site open.
- **Commit messages:** a clear summary line, then what changed.

## 10. Lessons from the Italy site

- **Map tiles:** CARTO's basemaps now need an API key (otherwise they show a watermark), and
  Apple's own MapKit JS needs a paid developer token, so use OpenFreeMap.
- **Pins and popups:** don't set `position` on a MapLibre marker element (MapLibre positions it
  itself), and give popups a z-index above the pins.
- **Route layers:** insert them before the first label layer that follows the last non-label
  layer. That puts routes above roads and buildings but below place names.
- **Days with nothing to map:** a day with no places and no `via` points (just the drive home,
  say) has empty bounds, which MapLibre's `fitBounds` can't handle, so `fit()` falls back to the
  whole trip.
- **Built by JavaScript:** the page is rendered by script, so scroll to `location.hash` after
  rendering, and escape all text.
- **The app's preview pane:**
  - it opens new-tab links in the same tab (that's not a bug in the site);
  - a hidden pane or a background tab pauses animations and smooth scrolling, so test with the
    pane visible;
  - for key tests use "PageDown", not "Page_Down", and click by coordinates rather than by
    element for anything sticky.
- **Browser storage:** it's shared by every site on matthewstraub.github.io (see section 4).
- **Filtering:** day intros and travel legs hide while a filter or search is on. Keep that.

## 11. Questions to ask at the start

- Title and subtitle (Italy used "Italy" with "Florence to Rome").
- Repo name (default `<destination>-itinerary`).
- Anything to keep private beyond section 3, such as where we stayed or the month and year.
- Places to leave out or add, and any links or notes we already have. Notes can also come later,
  through the fill-in list.

---

## Appendix: share card template

Save this as `tools/og-card.html` in the repo, so the card can be re-rendered later. Fill in the
details and screenshot it at 1200×630:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --hide-scrollbars --no-first-run --user-data-dir="$(mktemp -d)" --window-size=1200,630 \
  --virtual-time-budget=8000 --screenshot="$PWD/og-image.png" "file://$PWD/tools/og-card.html"
```

```html
<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,400&family=Inter:wght@500;600&display=block">
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #FBF7F0; color: #221E1A; }
  .wrap { position: relative; box-sizing: border-box; width: 1200px; height: 630px; padding: 64px 80px; }
  .eyebrow { display: inline-block; padding: 11px 18px; border-radius: 999px; background: #F2E1D3; color: #8E3E1E;
             font: 600 18px/1 Inter, sans-serif; letter-spacing: .1em; text-transform: uppercase; }
  h1 { margin: 30px 0 0; font: 600 96px/1 Fraunces, serif; letter-spacing: -.025em; font-variation-settings: "opsz" 144; }
  h1 em { display: block; font-style: italic; font-weight: 400; color: #B4532A; }
  .sub { margin: 26px 0 0; font: 500 26px/1.35 Inter, sans-serif; color: #3F3832; }
  .badge { position: absolute; top: 64px; right: 80px; width: 120px; height: 120px; border-radius: 28px;
           background: #B4532A; display: grid; place-items: center; }
  /* The route: equal columns and dots, with one evenly dashed stretch from each stop to the next */
  .route { position: absolute; left: 60px; right: 60px; bottom: 56px; display: flex; }
  .stop { position: relative; flex: 1 1 0; text-align: center; }
  .stop:not(:last-child)::after { content: ""; position: absolute; top: 13px; left: calc(50% + 19px);
    width: calc(100% - 38px); height: 3px; opacity: .6;
    background: linear-gradient(90deg, transparent 25%, #B4532A 25% 75%, transparent 75%) 0 0 / 16px 3px round no-repeat; }
  .dot { box-sizing: border-box; width: 30px; height: 30px; margin: 0 auto 14px; border: 5px solid #B4532A;
         border-radius: 50%; background: #FBF7F0; }
  .name { font: 600 26px/1.1 Fraunces, serif; }
  .meta { margin-top: 6px; font: 500 17px/1.2 Inter, sans-serif; color: #6F665D; }
</style></head>
<body><div class="wrap">
  <span class="eyebrow">Month Year · N days · N nights</span>
  <div class="badge"><svg width="64" height="64" viewBox="0 0 64 64"><path d="M32 6c-10.5 0-19 8.2-19 18.5C13 38.3 32 58 32 58s19-19.7 19-33.5C51 14.2 42.5 6 32 6z" fill="#FBF7F0"/><circle cx="32" cy="24.5" r="7" fill="#B4532A"/></svg></div>
  <h1>Destination<em>First city to last city</em></h1>
  <p class="sub">Our itinerary, with every stop mapped and linked.</p>
  <div class="route">
    <!-- One .stop per base, in the same order as the site's route strip -->
    <div class="stop"><div class="dot"></div><div class="name">First base</div><div class="meta">3 nights</div></div>
    <div class="stop"><div class="dot"></div><div class="name">Day trip</div><div class="meta">day trip</div></div>
    <div class="stop"><div class="dot"></div><div class="name">Last base</div><div class="meta">2 nights</div></div>
  </div>
</div></body></html>
```
