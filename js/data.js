/*
  Trip content. Edit this file to change what the site shows; no build step needed.

  Each day has a title and a list of items, in the order we did them:

  - A place needs: id, name, cat, town, lat, lng. Optional:
      label   short tag shown instead of the category name ("Lunch", "Museum")
      addr    street address (shown on the card, used for the map links)
      desc    one line about the place
      note    what we did there
      tip     practical advice
      links   { web, tickets, wiki } plus optional webLabel / ticketsLabel / wikiLabel
      nights  for places we stayed
      alt     marks a backup option, e.g. "Backup" (dashed card, left off the route line)
      q       custom search text for the Apple Maps / Google Maps links
      by      how we got there ("car", "walk", "transit") when no travel leg comes right before it
  - A travel leg:  { leg: "car" | "train" | "bus" | "boat" | "plane", text, via: [[lat, lng, "label"], ...] }
  - A sub-heading: { heading: "Dinner options" }
  - A day's optional  from: [lat, lng]  is where its route line starts (usually the night's stay).

  Each "Good to know" tip has a title and text. Optional: link { href, label } or links [ ... ];
  signs [{ sign: "telepass" | "cards" | "cash", text }] to draw toll-lane signs with what each means;
  more, a second paragraph shown after the signs.
*/
window.TRIP = {
  footnote: "Place details were last checked in December 2026. Hours, prices and rules change, so confirm before you go.",

  // Apple Maps-style category colours: color = pin, ink = text on the page, on = number on the pin
  categories: {
    stay:   { label: "Stay",                short: "Stays",  color: "#5856D6", ink: "#5856D6", on: "#FFFFFF" },
    sight:  { label: "Sights & activities", short: "Sights", color: "#FF2D55", ink: "#D0103A", on: "#FFFFFF" },
    food:   { label: "Food",                short: "Food",   color: "#FF9500", ink: "#A85700", on: "#3A2000" },
    drinks: { label: "Drinks",              short: "Drinks", color: "#AF52DE", ink: "#8E3FB8", on: "#FFFFFF" },
    shop:   { label: "Shopping",            short: "Shops",  color: "#FFCC00", ink: "#8A6A00", on: "#3A2E00" }
  },

  bases: [
    { name: "Paris",      meta: "6 nights", anchor: "day-1" },
    { name: "Giverny",    meta: "day trip", anchor: "day-2", dayTrip: true },
    { name: "Reims",      meta: "day trip", anchor: "day-4", dayTrip: true },
    { name: "Versailles", meta: "day trip", anchor: "day-5", dayTrip: true },
    { name: "Amsterdam",  meta: "4 nights", anchor: "day-7" },
    { name: "Utrecht",    meta: "day trip", anchor: "day-8", dayTrip: true }
  ],

  days: [
    {
      n: 1, where: "Paris", title: "Land in Paris, dinner around the corner",
      items: [
        { leg: "plane", text: "Overnight flight from Newark to Paris Orly on French bee. We bid for an upgrade to the Premium cabin and got it, and for us it was worth it: better service and meals, and it was easier to rest on the flight.",
          via: [[48.730060, 2.367831, "Paris Orly airport (ORY)"]] },
        { id: "p-citizenm", name: "citizenM Paris Opera", cat: "stay", nights: 6,
          town: "Paris", addr: "18 Rue du Croissant", lat: 48.869086, lng: 2.343776,
          desc: "citizenM hotel on a quiet street near the Bourse, with compact rooms you control from a tablet and a lobby canteen that's open around the clock.",
          tip: "The Bourse metro stop (line 3) is about a minute's walk away.",
          links: { web: "https://www.marriott.com/en-us/hotels/parop-citizenm-paris-opera/overview/" } },
        { id: "p-aux-crus", name: "Aux Crus de Bourgogne", cat: "food", label: "Dinner",
          town: "Paris", addr: "3 Rue Bachaumont", lat: 48.865815, lng: 2.346602,
          desc: "Burgundian bistro on the Rue Bachaumont since 1932, serving classics like escargots, oeufs en meurette and boeuf bourguignon with Burgundy wines.",
          note: "We reserved ahead.",
          links: { web: "https://auxcrusdebourgogne.com/en" } }
      ]
    },

    {
      from: [48.869086, 2.343776],
      n: 2, where: "Giverny", title: "Monet's house and gardens at Giverny",
      items: [
        { leg: "train", text: "Train from Paris Saint-Lazare to Vernon-Giverny (about 1 hr).",
          via: [[48.877041, 2.325067, "Paris Saint-Lazare"], [49.091526, 1.478371, "Vernon-Giverny station"]] },
        { leg: "bus", text: "Shuttle bus from the station to the village." },
        { id: "g-monet", name: "Claude Monet's House and Gardens", cat: "sight", label: "House & gardens",
          town: "Giverny", addr: "84 Rue Claude Monet", lat: 49.075349, lng: 1.533788,
          q: "Fondation Claude Monet, 84 Rue Claude Monet, Giverny",
          desc: "Monet's home from 1883 until his death in 1926: the pink house, the Clos Normand flower garden, and the water garden with the Japanese bridge and the water lilies.",
          tip: "Open April 1 to November 1 only. Book online: once the online tickets sell out, the wait on site can be long. E-ticket holders have their own entrance (ours was on the Sente Leroy). Allow about two hours, and bring only a small bag, since there's no luggage storage.",
          links: { web: "https://claudemonetgiverny.fr/en/useful-information/", webLabel: "Visit info", wiki: "https://en.wikipedia.org/wiki/Fondation_Monet_in_Giverny" } },
        { leg: "train", text: "Shuttle back to Vernon-Giverny station, then the train to Saint-Lazare.",
          via: [[49.091526, 1.478371, "Vernon-Giverny station"], [48.877041, 2.325067, "Paris Saint-Lazare"]] },
        { id: "p-cherche-midi", name: "Le Cherche Midi", cat: "food", label: "Dinner",
          town: "Paris", addr: "22 Rue du Cherche-Midi", lat: 48.850678, lng: 2.328007,
          desc: "Italian bistro in Saint-Germain since 1978, known for its fresh pasta, antipasti and Italian charcuterie.",
          tip: "Reservations are recommended.",
          links: { web: "https://lecherchemidi.fr/" } }
      ]
    },

    {
      from: [48.869086, 2.343776],
      n: 3, where: "Paris", title: "Notre-Dame, the Eiffel Tower and a cruise on the Seine",
      items: [
        { id: "p-bon-bo", name: "Bon & Bô", cat: "food", label: "Breakfast",
          town: "Paris", addr: "53 Rue Montmartre", lat: 48.865888, lng: 2.344478,
          desc: "Neighborhood bakery on the Rue Montmartre, a few minutes' walk from our hotel. Takeaway only." },
        { id: "p-notre-dame", name: "Notre-Dame de Paris", cat: "sight", label: "Cathedral",
          town: "Paris", addr: "6 Parvis Notre-Dame – Place Jean-Paul II", lat: 48.852937, lng: 2.350050,
          q: "Cathédrale Notre-Dame de Paris",
          desc: "Gothic cathedral begun in 1163. It reopened in December 2024, after five years of restoration following the 2019 fire.",
          tip: "Going in is free. You can reserve a free time slot on the official site, up to two days ahead, so don't pay anyone for tickets. Climbing the towers costs extra and is booked online.",
          links: { web: "https://www.notredamedeparis.fr/en/", tickets: "https://www.notredamedeparis.fr/en/visit/reservation-free/", ticketsLabel: "Free time slots", wiki: "https://en.wikipedia.org/wiki/Notre-Dame_de_Paris" } },
        { id: "p-sainte-chapelle", name: "Sainte-Chapelle", cat: "sight", label: "Chapel",
          town: "Paris", addr: "10 Boulevard du Palais", lat: 48.855393, lng: 2.344994,
          desc: "Royal chapel built in the 1240s for Louis IX, famous for the stained glass that fills the walls of its upper chapel.",
          tip: "Book a time slot online and arrive at that time, not earlier. It's inside the Palais de Justice, so there's a security check.",
          links: { web: "https://www.sainte-chapelle.fr/en/visit/practical-information", tickets: "https://tickets.monuments-nationaux.fr/en-GB/families?site=2035141861660400306", wiki: "https://en.wikipedia.org/wiki/Sainte-Chapelle" } },
        { id: "p-shakespeare", name: "Shakespeare and Company", cat: "shop", label: "Bookshop",
          town: "Paris", addr: "37 Rue de la Bûcherie", lat: 48.852575, lng: 2.347112,
          desc: "English-language bookshop across the Seine from Notre-Dame, opened in 1951 and named after Sylvia Beach's original shop. Its café is next door.",
          tip: "Entry is limited, so there's sometimes a line. No photos inside the shop.",
          links: { web: "https://www.shakespeareandcompany.com/prepare-your-visit", wiki: "https://en.wikipedia.org/wiki/Shakespeare_and_Company_(bookstore)" } },
        { id: "p-eiffel", name: "Eiffel Tower", cat: "sight", label: "Landmark",
          town: "Paris", addr: "Champ de Mars, 5 Avenue Anatole France", lat: 48.858260, lng: 2.294501,
          q: "Eiffel Tower, Paris",
          desc: "Gustave Eiffel's wrought-iron tower, built for the 1889 World's Fair, with two viewing floors and a summit.",
          tip: "Elevator tickets go on sale online up to 90 days ahead; tickets on the day depend on what's left. No large bags.",
          links: { web: "https://www.toureiffel.paris/en/rates-opening-times", tickets: "https://ticket.toureiffel.paris/en", wiki: "https://en.wikipedia.org/wiki/Eiffel_Tower" } },
        { id: "p-hemingway", name: "Bar Hemingway", cat: "drinks", label: "Cocktails",
          town: "Paris", addr: "Ritz Paris (go in on the Rue Cambon side)", lat: 48.868786, lng: 2.327511,
          q: "Bar Hemingway, Ritz Paris",
          desc: "Small wood-paneled bar in the Ritz, named for Ernest Hemingway, with about 25 seats and classic cocktails, including the Serendipity, which was invented here.",
          tip: "There's a dress code, and they will turn you away: dress smartly, and no shorts. It takes no reservations, so get there soon after it opens in the evening.",
          links: { web: "https://www.ritzparis.com/hotel/paris/bars-restaurants/bar-hemingway", wiki: "https://en.wikipedia.org/wiki/H%C3%B4tel_Ritz_Paris", wikiLabel: "About the Ritz" } },
        { id: "p-augustins", name: "Bistro des Augustins", cat: "food", label: "Dinner",
          town: "Paris", addr: "39 Quai des Grands Augustins", lat: 48.854734, lng: 2.342095,
          desc: "Small, old-fashioned bistro on the Left Bank quay facing the Île de la Cité, known for its gratins.",
          note: "We reserved ahead." },
        { id: "p-seine-cruise", name: "Vedettes du Pont Neuf", cat: "sight", label: "Seine cruise",
          town: "Paris", addr: "Square du Vert-Galant (down the steps behind Henri IV's statue on the Pont Neuf)", lat: 48.857421, lng: 2.340960,
          q: "Vedettes du Pont Neuf, Square du Vert-Galant, Paris",
          desc: "One-hour guided cruises on the Seine from the western tip of the Île de la Cité, with live commentary in French and English.",
          note: "We took a late-evening cruise.",
          tip: "Tickets cost a little less online.",
          links: { web: "https://www.vedettesdupontneuf.com/", tickets: "https://www.vedettesdupontneuf.com/cruises/" } }
      ]
    },

    {
      from: [48.869086, 2.343776],
      n: 4, where: "Reims · Paris", title: "Champagne cellars in Reims, then the Eiffel Tower at night",
      items: [
        { leg: "train", text: "Train from Paris Gare de l'Est to Reims (about 45 min).",
          via: [[48.877098, 2.359491, "Paris Gare de l'Est"], [49.258970, 4.024450, "Reims station"]] },
        { id: "r-taittinger", name: "Taittinger", cat: "drinks", label: "Champagne house",
          town: "Reims", addr: "9 Place Saint-Nicaise", lat: 49.244287, lng: 4.045710,
          desc: "Champagne house whose cellar tours go 18 m (60 ft) underground, into Gallo-Roman chalk quarries and the remains of a medieval abbey. The cellars are part of a UNESCO World Heritage site.",
          note: "We did the cellar tour and tasting.",
          tip: "Book a tour online. There are several, from about an hour long.",
          links: { web: "https://www.taittinger.com/en/les-experiences", tickets: "https://book-a-visit.taittinger.fr/en/", wiki: "https://en.wikipedia.org/wiki/Taittinger" } },
        { id: "r-cafe-clicquot", name: "Café Clicquot", cat: "food", label: "Lunch",
          town: "Reims", addr: "1 Rue Albert Thomas", lat: 49.240209, lng: 4.045847,
          q: "Café Clicquot, Veuve Clicquot Visit Center, Reims",
          desc: "Veuve Clicquot's café on the terrace of its Reims visitor center, with a seasonal bistro menu and Clicquot champagnes by the glass.",
          tip: "It isn't open year-round: it closes from early January to mid-March, and its open days change with the season. No reservations.",
          links: { web: "https://www.veuveclicquot.com/en-int/cafeclicquot.html" } },
        { id: "r-veuve-clicquot", name: "Veuve Clicquot", cat: "drinks", label: "Champagne house",
          town: "Reims", addr: "1 Rue Albert Thomas", lat: 49.240209, lng: 4.045847,
          q: "Veuve Clicquot Visit Center, Reims",
          desc: "Champagne house founded in 1772. Madame Clicquot is credited with the first known vintage champagne, the riddling table and blended rosé. Tours go down into its chalk cellars.",
          note: "We did the cellar tour and tasting.",
          tip: "Book a tour online. Like the café, the visitor center closes from early January to mid-March.",
          links: { web: "https://www.veuveclicquot.com/en-int/visitus.html", wiki: "https://en.wikipedia.org/wiki/Veuve_Clicquot" } },
        { leg: "train", text: "Train back to Gare de l'Est (about 45 min).",
          via: [[49.258970, 4.024450, "Reims station"], [48.877098, 2.359491, "Paris Gare de l'Est"]] },
        { id: "p-popolare", name: "Pizzeria Popolare", cat: "food", label: "Dinner",
          town: "Paris", addr: "111 Rue Réaumur", lat: 48.868092, lng: 2.343302,
          desc: "Big, busy Neapolitan pizzeria from the Big Mamma group, known for low prices and ingredients brought in from Italy.",
          note: "We reserved ahead.",
          tip: "Online booking opens 30 days ahead, and some tables are kept for walk-ins.",
          links: { web: "https://www.circolopopolare.com/restaurants/pizzeriapopolare-paris" } },
        { id: "p-eiffel-night", by: "transit", name: "The Eiffel Tower at night", cat: "sight", label: "Night view",
          town: "Paris", lat: 48.858260, lng: 2.294501,
          q: "Eiffel Tower, Paris",
          desc: "After dark the tower glows gold, and for five minutes at the start of every hour it sparkles with flashing lights.",
          tip: "In June it doesn't get dark until late, so the sparkling starts late too.",
          links: { web: "https://www.toureiffel.paris/en/the-monument/lights", webLabel: "About the lights" } }
      ]
    },

    {
      from: [48.869086, 2.343776],
      n: 5, where: "Versailles · Paris", title: "Versailles, then shopping in the Marais",
      items: [
        { leg: "train", text: "Train to Versailles. The RER C to Versailles Château Rive Gauche takes about 45 minutes from central Paris, then it's a 10-minute walk.",
          via: [[48.800301, 2.129040, "Versailles Château Rive Gauche station"]] },
        { id: "v-versailles", by: "walk", name: "Palace of Versailles", cat: "sight", label: "Palace",
          town: "Versailles", addr: "Place d'Armes", lat: 48.804425, lng: 2.120285,
          q: "Château de Versailles",
          desc: "The palace of Louis XIV, XV and XVI, home to the royal court from 1682 to 1789, with the Hall of Mirrors, the State Apartments, the gardens and the Trianon estate.",
          note: "We booked a morning time slot.",
          tip: "Closed Mondays. Every visitor needs a time slot, even those who get in free, and the Passport is the only ticket that includes the palace.",
          links: { web: "https://en.chateauversailles.fr/plan-your-visit/practical-information", tickets: "https://ticket.chateauversailles.fr/en", wiki: "https://en.wikipedia.org/wiki/Palace_of_Versailles" } },
        { leg: "train", text: "Train back into Paris." },
        { heading: "Shopping in the Marais" },
        { id: "p-sabre", name: "Sabre", cat: "shop", label: "Tableware",
          town: "Paris", addr: "39 Rue de Poitou", lat: 48.861669, lng: 2.361645,
          desc: "The Marais shop of Sabre, a Paris tableware brand known for its colorful bistro-style cutlery, plus dinnerware and table accessories.",
          links: { web: "https://sabre-paris.com/en/pages/nos-boutiques", webLabel: "Shops" } },
        { id: "p-merci", name: "Merci", cat: "shop", label: "Concept store",
          town: "Paris", addr: "111 Boulevard Beaumarchais", lat: 48.860771, lng: 2.366929,
          desc: "Concept store, open since 2009, selling fashion, homeware, stationery and design pieces, with a café lined with used books.",
          links: { web: "https://merci-merci.com/en/pages/lieux/le-111-boulevard-beaumarchais" } },
        { id: "p-rsvp", name: "RSVP Paris", cat: "shop", label: "Leather goods",
          town: "Paris", addr: "8 Rue Saint-Claude", lat: 48.860173, lng: 2.366420,
          desc: "Flagship shop of RSVP, a French brand founded in Paris in 2015 that makes leather bags and small leather goods.",
          links: { web: "https://rsvp-paris.com/pages/store-paris" } },
        { heading: "Dinner" },
        { id: "p-altro-frenchie", name: "L'Altro Frenchie", cat: "food", label: "Dinner",
          town: "Paris", addr: "9 Rue du Nil", lat: 48.867681, lng: 2.347728,
          desc: "Chef Grégory Marchand's Italian-inspired restaurant, across the street from his Frenchie, with dishes like crudo, pappardelle and a veal cotoletta for two.",
          note: "We reserved ahead.",
          links: { web: "https://altro-frenchie.com/en/home/" } }
      ]
    },

    {
      from: [48.869086, 2.343776],
      n: 6, where: "Paris", title: "The Louvre, then La Grande Épicerie",
      items: [
        { id: "p-louvre", name: "Louvre", cat: "sight", label: "Museum",
          town: "Paris", addr: "Main entrance: the Pyramid, Cour Napoléon", lat: 48.860994, lng: 2.335843,
          q: "Musée du Louvre, Paris",
          desc: "France's national art museum, in the former royal palace, home to the Mona Lisa, the Venus de Milo and the Winged Victory of Samothrace.",
          note: "We booked a morning time slot.",
          tip: "Closed Tuesdays. Book a time slot online. With a ticket, you can also go in through the Carrousel entrance at 99 Rue de Rivoli instead of the Pyramid.",
          links: { web: "https://www.louvre.fr/en/visit/hours-admission", tickets: "https://ticket.louvre.fr/en", wiki: "https://en.wikipedia.org/wiki/Louvre" } },
        { id: "p-grande-epicerie", name: "La Grande Épicerie de Paris", cat: "shop", label: "Food hall",
          town: "Paris", addr: "38 Rue de Sèvres", lat: 48.850004, lng: 2.323283,
          desc: "Le Bon Marché's upscale food hall and grocery, with prepared-food counters, pastries, wine, and French and imported specialty foods.",
          links: { web: "https://www.lagrandeepicerie.com/en/rive-gauche" } },
        { id: "p-chez-janou", name: "Chez Janou", cat: "food", label: "Dinner",
          town: "Paris", addr: "2 Rue Roger Verlomme", lat: 48.856707, lng: 2.367214,
          desc: "Provençal bistro with a terrace near the Place des Vosges, known for its list of more than 80 pastis and its chocolate mousse, served from a big shared bowl.",
          note: "We reserved ahead.",
          links: { web: "https://www.chezjanou.com/" } }
      ]
    },

    {
      from: [48.869086, 2.343776],
      n: 7, where: "Paris → Amsterdam", title: "The train to Amsterdam, dinner at the Foodhallen",
      items: [
        { leg: "train", text: "Eurostar from Paris Gare du Nord to Amsterdam Centraal (about 3½ hrs).",
          via: [[48.879567, 2.357212, "Paris Gare du Nord"], [52.378901, 4.900581, "Amsterdam Centraal"]] },
        { id: "a-citizenm", name: "citizenM Amsterdam Amstel", cat: "stay", nights: 4,
          town: "Amsterdam", addr: "Sarphatistraat 47", lat: 52.361018, lng: 4.906376,
          desc: "citizenM hotel in a converted 1920s building on Weesperplein, at the edge of the canal ring. Compact rooms built around a big bed, and a lobby canteen that's open around the clock.",
          tip: "The Weesperplein metro and tram stop is about a minute's walk away.",
          links: { web: "https://www.marriott.com/en-us/hotels/amsma-citizenm-amsterdam-amstel/overview/" } },
        { id: "a-foodhallen", by: "transit", name: "Foodhallen", cat: "food", label: "Dinner",
          town: "Amsterdam", addr: "Hannie Dankbaarpassage 16 (De Hallen)", lat: 52.366948, lng: 4.868200,
          desc: "Indoor food hall in De Hallen, a converted tram depot in Amsterdam-West, with about 20 street-food stands and a few bars.",
          tip: "No reservations: just walk in and pick a stand.",
          links: { web: "https://foodhallen.nl/amsterdam?lang=en" } }
      ]
    },

    {
      from: [52.361018, 4.906376],
      n: 8, where: "Utrecht · Amsterdam", title: "Utrecht's Apple Museum, then stroopwafels and Heineken",
      items: [
        { leg: "train", text: "Train to Utrecht (about 30 min).",
          via: [[52.089393, 5.109821, "Utrecht Centraal"]] },
        { id: "u-apple-museum", name: "The Apple Museum", cat: "sight", label: "Museum",
          town: "Utrecht", addr: "Proostwetering 5d", lat: 52.108427, lng: 5.052576,
          desc: "A large private collection of Apple computers and devices, from a recreation of the Jobs family garage to original 1984 Macintoshes you can use. It opened in April 2026 and isn't affiliated with Apple.",
          tip: "Timed tickets online; open Wednesday to Sunday. It's inside The Wall, the long red building beside the A2, and its website explains how to find the entrance. From Utrecht Centraal, bus 73 takes about 15 minutes (get off at Rijpwetering).",
          links: { web: "https://applemuseum.nl/", tickets: "https://applemuseum.nl/tickets/", wiki: "https://en.wikipedia.org/wiki/The_Apple_Museum" } },
        { leg: "train", text: "Train back to Amsterdam.",
          via: [[52.089393, 5.109821, "Utrecht Centraal"]] },
        { id: "a-albert-cuyp", name: "Albert Cuypmarkt", cat: "shop", label: "Street market",
          town: "Amsterdam", addr: "Albert Cuypstraat", lat: 52.355730, lng: 4.894361,
          desc: "Street market in De Pijp, held since 1905, with about 260 stalls selling produce, fish, cheese, flowers, clothes and snacks.",
          note: "Get a fresh stroopwafel here.",
          tip: "Open Monday to Saturday; closed Sundays. Rudi's Original Stroopwafels, near no. 182, makes them on the spot (closed Wednesdays and Thursdays).",
          links: { web: "https://albertcuyp-markt.amsterdam/?lang=en", wiki: "https://en.wikipedia.org/wiki/Albert_Cuyp_Market" } },
        { id: "a-heineken", name: "Heineken Experience", cat: "drinks", label: "Brewery tour",
          town: "Amsterdam", addr: "Stadhouderskade 78", lat: 52.357840, lng: 4.891784,
          desc: "Self-guided tour through Heineken's old Amsterdam brewery, built in 1867, covering the company's history and how its beer is made.",
          note: "A little cheesy, but quick and fun, and it includes a few beers.",
          tip: "Adults only (18+). Book a time slot online. The basic ticket now includes one beer; the Tour + Rooftop ticket includes two drinks.",
          links: { web: "https://www.heinekenexperience.com/en", tickets: "https://www.heinekenexperience.com/en/checkout", wiki: "https://en.wikipedia.org/wiki/Heineken_Experience" } },
        { id: "a-little-bonfire", name: "Little Bonfire", cat: "food", label: "Dinner",
          town: "Amsterdam", addr: "Keizersgracht 449", lat: 52.366337, lng: 4.886416,
          desc: "Restaurant and bar on the Keizersgracht serving shareable plates, many of them from the grill, with a canal-side terrace and a fireplace in winter.",
          note: "One of the best meals of the trip. We reserved ahead.",
          tip: "Cards only, no cash.",
          links: { web: "https://www.littlebonfire.amsterdam/" } }
      ]
    },

    {
      from: [52.361018, 4.906376],
      n: 9, where: "Amsterdam", title: "Van Gogh, then dinner on a lighthouse island",
      items: [
        { id: "a-van-gogh", name: "Van Gogh Museum", cat: "sight", label: "Museum",
          town: "Amsterdam", addr: "Museumplein 6", lat: 52.358367, lng: 4.881090,
          desc: "The world's largest collection of Vincent van Gogh's paintings, drawings and letters, including Sunflowers, The Potato Eaters and Almond Blossom.",
          note: "We booked a morning time slot.",
          tip: "Tickets are timed and sold online only, with none at the door. Buy from the museum's own site: it warns about fake sellers.",
          links: { web: "https://www.vangoghmuseum.nl/en", tickets: "https://tickets.vangoghmuseum.com/en/tickets", wiki: "https://en.wikipedia.org/wiki/Van_Gogh_Museum" } },
        { leg: "boat", text: "The restaurant's own boat leaves from the quay opposite the Lloyd Hotel (about 1¼ hrs each way).",
          via: [[52.374900, 4.935151, "Vuurtoreneiland boat, opposite the Lloyd Hotel"]] },
        { id: "a-vuurtoreneiland", name: "Vuurtoreneiland", cat: "food", label: "Dinner",
          town: "Amsterdam", addr: "Boat from the Veemkade, opposite Oostelijke Handelskade 34", lat: 52.372372, lng: 5.013650,
          q: "Lloyd Hotel, Oostelijke Handelskade 34, Amsterdam",
          desc: "Restaurant on a small island in the IJmeer, home to Amsterdam's only lighthouse and a 19th-century fort. The set menu is cooked largely over open fire, from local, seasonal produce.",
          note: "An incredible experience! You take a ferry out to the island, have six courses and ferry back.",
          tip: "Book online. Dates open three months ahead and sell out, especially in summer. Be on time: if you miss the boat, there's no refund. A new chef took over in summer 2026.",
          links: { web: "https://vuurtoreneiland.nl/", webLabel: "Website (Dutch)", tickets: "https://vuurtoreneiland.nl/reserveren", ticketsLabel: "Book (Dutch)", wiki: "https://en.wikipedia.org/wiki/Vuurtoreneiland" } }
      ]
    },

    {
      from: [52.361018, 4.906376],
      n: 10, where: "Amsterdam", title: "The Anne Frank House and a canal cruise",
      items: [
        { id: "a-spanjer", name: "Spanjer en van Twist", cat: "food", label: "Lunch",
          town: "Amsterdam", addr: "Leliegracht 60", lat: 52.375935, lng: 4.884912,
          desc: "Café-restaurant with a terrace beside the Leliegracht canal, a few minutes from the Anne Frank House. It serves Chilean dishes such as empanadas and pisco sours alongside burgers, sandwiches and salads.",
          note: "Great food, and you sit right on the canal.",
          links: { web: "https://spanjerenvantwist.nl/" } },
        { id: "a-anne-frank", name: "Anne Frank House", cat: "sight", label: "Museum",
          town: "Amsterdam", addr: "Westermarkt 20 (entrance)", lat: 52.375156, lng: 4.884081,
          desc: "The canal house where Anne Frank, her family and four others hid from 1942 to 1944, including the Secret Annex behind its movable bookcase.",
          tip: "Tickets are sold online only, for a set time. They go on sale every Tuesday for visits six weeks later and go fast. The stairs are steep.",
          links: { web: "https://www.annefrank.org/en/", tickets: "https://www.annefrank.org/en/museum/tickets/", wiki: "https://en.wikipedia.org/wiki/Anne_Frank_House" } },
        { id: "a-canal-cruise", name: "Flagship Amsterdam", cat: "sight", label: "Canal cruise",
          town: "Amsterdam", addr: "Prinsengracht 267, in front of the Anne Frank House", lat: 52.375335, lng: 4.883889,
          q: "Flagship Amsterdam, Prinsengracht 267, Amsterdam",
          desc: "One-hour canal cruises in electric boats, with a skipper, a live guide and a bar on board. Boats leave from the dock in front of the Anne Frank House, and also from Centraal and the Rijksmuseum.",
          note: "There are hundreds of these tours, and it doesn't have to be this one, but a canal cruise is worth doing.",
          tip: "Get there 10 to 15 minutes early and look for the crew in orange on the quay. You can cancel for free up to 24 hours ahead.",
          links: { web: "https://flagshipamsterdam.com/", tickets: "https://flagshipamsterdam.com/public-cruises/amsterdam-luxury-cruise/" } },
        { id: "a-wil-graanstra", name: "Wil Graanstra Friteshuis", cat: "food", label: "Fries",
          town: "Amsterdam", addr: "Westermarkt, beside the Westerkerk", lat: 52.374190, lng: 4.884187,
          q: "Wil Graanstra Friteshuis, Westermarkt, Amsterdam",
          desc: "A fries stand beside the Westerkerk, known for fresh-cut fries with mayonnaise and other sauces.",
          note: "Get the fries with mayo. There was a line, but it moved fast." },
        { id: "a-tujuh-maret", name: "Tujuh Maret", cat: "food", label: "Dinner",
          town: "Amsterdam", addr: "Utrechtsestraat 73", lat: 52.363319, lng: 4.898629,
          desc: "Indonesian restaurant known for spicy dishes from North Sulawesi and charcoal-grilled satay. It serves several rijsttafels, the Dutch-Indonesian feast of many small dishes.",
          note: "We reserved ahead.",
          links: { web: "https://tujuhmaret.nl/" } }
      ]
    },

    {
      from: [52.361018, 4.906376],
      n: 11, where: "Amsterdam → Dublin → home", title: "Home through Dublin",
      items: [
        { leg: "plane", text: "Aer Lingus from Schiphol to Dublin. Trains from Amsterdam Centraal to Schiphol take under 20 minutes.",
          via: [[52.309597, 4.762072, "Amsterdam Airport Schiphol"]] },
        { leg: "plane", text: "Then Dublin to New York JFK. We flew home through Dublin on purpose: you go through US customs there before you board, which skips the long lines in the US, and we got to grab a Guinness." }
      ]
    }
  ],

  tips: [
    { title: "Book the big sights ahead",
      text: "Most big sights sell timed tickets, and the popular ones sell out. In France that means Monet's garden, Sainte-Chapelle, the Eiffel Tower, Versailles and the Louvre. In Amsterdam, the Van Gogh Museum and the Anne Frank House sell tickets online only, and Anne Frank tickets go on sale every Tuesday for visits six weeks later. We booked Giverny, Versailles, the Louvre, both champagne houses, the Van Gogh Museum and the Anne Frank House before the trip." },
    { title: "Flying there and back",
      text: "French bee sells Premium upgrades by auction through EasyUpgrade: you make an offer, can change or cancel it until 7 hours before departure, and pay only if it's accepted. An upgrade doesn't add any bag allowance. Coming home through Dublin, you clear US immigration and customs there before you board, so you land in the US as a domestic passenger. Not every flight has it (Aer Lingus's late flights to New York and Boston don't), so check when you book, and leave extra time at Dublin's Terminal 2, which is busiest in the mornings.",
      links: [
        { href: "https://us.frenchbee.com/en/upgrade-to-premium-class", label: "French bee EasyUpgrade" },
        { href: "https://www.dublinairport.com/flight-information/travelling-to-usa/usa-preclearance", label: "Dublin US preclearance" }
      ] },
    { title: "Getting around Paris",
      text: "Paper metro tickets are gone. Buy tickets on your phone with the Île-de-France Mobilités app, or load them onto a Navigo Easy card, sold at stations. One Métro-Train-RER ticket covers any metro, RER or train ride in the region, Versailles included; buses and trams take a separate Bus-Tram ticket. From Orly, metro line 14 gets you to central Paris in about 25 minutes, but it needs the special airport ticket.",
      link: { href: "https://www.iledefrance-mobilites.fr/en/dossiers/preparer-son-sejour-en-ile-de-france", label: "Transport tips for visitors" } },
    { title: "Day trips by train from Paris",
      text: "For Giverny, regional trains from Saint-Lazare reach Vernon-Giverny in 45 to 60 minutes, and from April to November a shuttle bus timed to the trains runs from the station to the village. For Reims, the TGV from the Gare de l'Est takes about 45 minutes: pick a train to “Reims”, the city-center station, not Champagne-Ardenne TGV. For Versailles, the RER C runs to Versailles Château Rive Gauche on an ordinary Métro-Train-RER ticket. We bought our Giverny and Reims train tickets ahead; SNCF Connect sells both.",
      links: [
        { href: "https://www.sncf-connect.com/en-en/", label: "SNCF Connect" },
        { href: "https://www.sngo.fr/navette-shuttle-english-version/", label: "Giverny shuttle" }
      ] },
    { title: "Paris to Amsterdam by train",
      text: "Eurostar (formerly Thalys) runs direct from Paris Gare du Nord to Amsterdam Centraal in about 3 hours 20 minutes. Eurostar asks you to be at the station 20 minutes before departure.",
      link: { href: "https://www.eurostar.com/us-en/train/paris-to-amsterdam", label: "Eurostar: Paris to Amsterdam" } },
    { title: "Getting around Amsterdam",
      text: "The easiest way to pay for trams, buses, the metro and trains is to tap a contactless bank card or phone on the reader when you get on, and again when you get off. Use one card per person, and check out with the same card or phone you checked in with, or you'll be charged extra. Trains to Utrecht run about every 10 minutes, and Schiphol is under 20 minutes from Centraal.",
      link: { href: "https://www.iamsterdam.com/en/travel-stay/getting-around/public-transport/pay-for-public-transport", label: "Paying for public transport" } },
    { title: "Watch for bikes",
      text: "Bike lanes run beside most streets in Amsterdam, often paved in red. Don't walk in them, and look both ways for bikes, not just cars, before you cross.",
      link: { href: "https://www.iamsterdam.com/en/travel-stay/getting-around/cycling-in-amsterdam", label: "Cycling in Amsterdam" } },
    { title: "Reserve dinners",
      text: "We reserved most of our dinners ahead. In France, service is included in menu prices, so a tip is optional, and restaurants must bring you a free carafe of tap water if you ask." }
  ]
};
