/* Paris & Amsterdam itinerary: renders the day-by-day list from TRIP (js/data.js) and keeps a
   MapLibre map (OpenFreeMap tiles, tuned toward Apple Maps' palette) in sync with it.
   No build step, no dependencies beyond MapLibre. */
(function () {
  'use strict';

  var T = window.TRIP;
  var CATS = T.categories;
  var CAT_KEYS = Object.keys(CATS);
  var desktopMQ = window.matchMedia('(min-width: 1024px)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
  var BLUE = '#0A7CFF';        // Apple Maps-style route blue
  var BLUE_EDGE = '#0556C4';

  // Nudge OpenFreeMap's "Liberty" style toward Apple Maps' light palette.
  var STYLE_TUNING = [
    ['background', 'background-color', '#F5F3EF'],
    ['water', 'fill-color', '#A6D2F5'],
    ['waterway_river', 'line-color', '#A6D2F5'],
    ['waterway_other', 'line-color', '#A6D2F5'],
    ['waterway_tunnel', 'line-color', '#A6D2F5'],
    ['park', 'fill-color', '#CDEBBE'],
    ['park_outline', 'line-color', '#BFE3AD'],
    ['landcover_grass', 'fill-color', '#D4EDC6'],
    ['landcover_wood', 'fill-color', '#C3E5AF'],
    ['building', 'fill-color', '#E6E2DC'],
    ['road_motorway', 'line-color', '#FFD35C'],
    ['road_motorway_link', 'line-color', '#FFD35C'],
    ['bridge_motorway', 'line-color', '#FFD35C'],
    ['bridge_motorway_link', 'line-color', '#FFD35C'],
    ['road_motorway_casing', 'line-color', '#E7B13F'],
    ['road_motorway_link_casing', 'line-color', '#E7B13F'],
    ['bridge_motorway_casing', 'line-color', '#E7B13F'],
    ['bridge_motorway_link_casing', 'line-color', '#E7B13F']
  ];

  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Icons (Lucide, ISC licence) ---------- */
  var ICONS = {
    car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    train: '<path d="M8 3.1V7a4 4 0 0 0 8 0V3.1"/><path d="m9 15-1-1"/><path d="m15 15 1-1"/><path d="M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"/><path d="m8 19-2 3"/><path d="m16 19 2 3"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    bus: '<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
    boat: '<path d="M12 2v2"/><path d="M12 9.189V13"/><path d="M19 12V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M19.38 19A11.6 11.6 0 0 0 21 13l-8.188-3.639a2 2 0 0 0-1.624 0L3 13.001a11.6 11.6 0 0 0 2.81 7.76"/><path d="M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
    web: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    tickets: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
    wiki: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    map: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
    tip: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    card: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
    banknote: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>'
  };
  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------- Index the places ---------- */
  function isPlace(it) { return !!it.id && typeof it.lat === 'number'; }
  var places = [];
  var byId = {};
  var dayByN = {};
  T.days.forEach(function (day) {
    dayByN[day.n] = day;
    var n = 0;
    var heading = '';
    day.items.forEach(function (it) {
      if (it.heading) heading = it.heading;
      if (isPlace(it)) {
        it.day = day.n;
        it.num = ++n;
        it.under = heading;
        places.push(it);
        byId[it.id] = it;
      }
    });
  });

  function catOf(p) { return CATS[p.cat] || CATS.sight; }
  function catVars(p) {
    var c = catOf(p);
    return '--c:' + c.color + ';--ci:' + (c.ink || c.color) + ';--on:' + (c.on || '#FFFFFF');
  }
  function labelOf(p) {
    if (p.nights) return 'Where we stayed · ' + p.nights + (p.nights === 1 ? ' night' : ' nights');
    return p.label || catOf(p).label;
  }

  // Lower-case and without accents, so "nino" finds "Niño" and "d’orcia" finds "d'Orcia".
  function fold(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[‘’]/g, "'");
  }
  // What a search looks through for each place: its card, its category and the sub-heading it sits under.
  places.forEach(function (p) {
    var c = catOf(p);
    p.hay = fold([p.name, p.town, labelOf(p), c.label, c.short, p.alt, p.addr, p.desc, p.note, p.tip, p.under]
      .filter(Boolean).join('\n'));
  });

  /* ---------- Outbound links ---------- */
  function searchText(p) { return p.q || [p.name, p.addr, p.town].filter(Boolean).join(', '); }
  // Searches for the place by name near our coordinates, so Apple Maps opens its own listing.
  function appleMapsUrl(p) {
    return 'https://maps.apple.com/?q=' + encodeURIComponent(searchText(p)) + '&sll=' + p.lat + ',' + p.lng + '&z=16';
  }
  function googleMapsUrl(p) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(searchText(p));
  }
  function linkBtn(href, label, ic) {
    return '<a class="btn" href="' + esc(href) + '" target="_blank" rel="noopener">' + icon(ic) + '<span>' + esc(label) + '</span></a>';
  }
  function linksHtml(p) {
    var l = p.links || {};
    var h = '';
    if (l.web) h += linkBtn(l.web, l.webLabel || 'Website', 'web');
    if (l.tickets) h += linkBtn(l.tickets, l.ticketsLabel || 'Tickets', 'tickets');
    if (l.wiki) h += linkBtn(l.wiki, l.wikiLabel || 'Wikipedia', 'wiki');
    h += linkBtn(appleMapsUrl(p), 'Apple Maps', 'pin');
    h += linkBtn(googleMapsUrl(p), 'Google Maps', 'pin');
    return h;
  }

  /* ---------- Render the page ---------- */
  function renderRoute() {
    $('#route').innerHTML = T.bases.map(function (b) {
      return '<li class="' + (b.dayTrip ? 'is-daytrip' : '') + '">' +
        '<a href="#' + esc(b.anchor) + '">' +
          '<span class="route-dot" aria-hidden="true"></span>' +
          '<span class="route-name">' + esc(b.name) + '</span>' +
          '<span class="route-meta">' + esc(b.meta) + '</span>' +
        '</a></li>';
    }).join('');
  }

  function itemHtml(it) {
    if (it.heading) return '<li class="subhead">' + esc(it.heading) + '</li>';
    if (it.leg) {
      return '<li class="leg"><span class="leg-icon">' + icon(it.leg) + '</span><span class="leg-text">' + esc(it.text) + '</span></li>';
    }
    return '' +
      '<li class="stop stop--' + esc(it.cat) + (it.alt ? ' stop--alt' : '') + '" id="p-' + esc(it.id) + '" data-id="' + esc(it.id) + '" style="' + catVars(it) + '">' +
        '<button class="stop-pin" type="button" data-focus="' + esc(it.id) + '" aria-label="Show ' + esc(it.name) + ' on the map">' + it.num + '</button>' +
        '<article class="stop-card">' +
          '<p class="stop-meta"><span class="stop-cat">' + esc(labelOf(it)) + '</span>' +
            (it.alt ? '<span class="stop-flag">' + esc(it.alt) + '</span>' : '') +
            '<span class="stop-town">' + esc(it.town) + '</span></p>' +
          '<h3 class="stop-name">' + esc(it.name) + '</h3>' +
          (it.addr ? '<p class="stop-addr">' + esc(it.addr) + '</p>' : '') +
          (it.desc ? '<p class="stop-desc">' + esc(it.desc) + '</p>' : '') +
          (it.note ? '<p class="stop-note">' + esc(it.note) + '</p>' : '') +
          (it.tip ? '<p class="stop-tip">' + icon('tip') + '<span>' + esc(it.tip) + '</span></p>' : '') +
          '<div class="stop-links">' + linksHtml(it) +
            '<button class="btn btn--map" type="button" data-focus="' + esc(it.id) + '">' + icon('map') + '<span>Show on map</span></button>' +
          '</div>' +
        '</article>' +
      '</li>';
  }

  function renderDays() {
    $('#day-list').innerHTML = T.days.map(function (d) {
      return '' +
        '<section class="day" id="day-' + d.n + '" data-day="' + d.n + '" aria-labelledby="day-' + d.n + '-title">' +
          '<header class="day-head">' +
            '<p class="day-kicker"><span class="day-num">Day ' + d.n + '</span><span class="day-where">' + esc(d.where) + '</span></p>' +
            '<h2 id="day-' + d.n + '-title">' + esc(d.title) + '</h2>' +
            (d.intro ? '<p class="day-intro">' + esc(d.intro) + '</p>' : '') +
          '</header>' +
          '<ol class="stops">' + d.items.map(itemHtml).join('') + '</ol>' +
        '</section>';
    }).join('');
  }

  // Toll-lane signs, drawn roughly as they look over Italian toll booths (yellow, blue, white).
  var LANE_SIGNS = {
    telepass: { label: 'Yellow Telepass sign', html: 'Telepass' },
    cards: { label: 'Blue “Carte” sign', html: icon('card') + 'Carte' },
    cash: { label: 'White sign with a cash symbol', html: icon('banknote') + icon('coins') }
  };
  function laneSign(kind) {
    var s = LANE_SIGNS[kind];
    if (!s) return '';
    return '<span class="lane-sign lane-sign--' + kind + '" role="img" aria-label="' + esc(s.label) + '">' + s.html + '</span>';
  }

  function renderTips() {
    $('#tip-list').innerHTML = T.tips.map(function (t) {
      var links = (t.links || (t.link ? [t.link] : [])).map(function (l) {
        return '<a href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(l.label) + ' ↗</a>';
      }).join(' · ');
      var linkHtml = links ? ' ' + links : '';
      var signs = t.signs
        ? '<ul class="lane-signs">' + t.signs.map(function (s) {
            return '<li>' + laneSign(s.sign) + '<p>' + esc(s.text) + '</p></li>';
          }).join('') + '</ul>'
        : '';
      return '<li><h3>' + esc(t.title) + '</h3>' +
        '<p>' + esc(t.text) + (t.more ? '' : linkHtml) + '</p>' +
        signs +
        (t.more ? '<p>' + esc(t.more) + linkHtml + '</p>' : '') +
      '</li>';
    }).join('');
    $('#checked-note').textContent = T.footnote || '';
  }

  /* ---------- Filter bars (one above the list, one on the phone map sheet) ---------- */
  function dayChips(withWholeTrip) {
    var first = withWholeTrip
      ? '<button class="chip chip--day" type="button" data-day="all" aria-pressed="true">Whole trip</button>'
      : '<button class="chip chip--day chip--top" type="button" data-day="top" title="Back to the top: the intro and the whole route">' +
          icon('up') + '<span>Overview</span></button>';
    return first +
      T.days.map(function (d) {
        return '<button class="chip chip--day" type="button" data-day="' + d.n + '"' +
          (withWholeTrip ? ' aria-pressed="false"' : '') +
          ' title="' + esc(d.where + ': ' + d.title) + '">Day ' + d.n + '</button>';
      }).join('');
  }
  function catChips() {
    return '<button class="chip chip--query" type="button" data-clear-search hidden>' +
        icon('search') + '<span class="chip-q"></span>' + icon('x') + '</button>' +
      '<button class="chip chip--all" type="button" data-cat="all" aria-pressed="true">All</button>' +
      CAT_KEYS.map(function (k) {
        var c = CATS[k];
        return '<button class="chip chip--cat" type="button" data-cat="' + k + '" aria-pressed="false" style="--c:' + c.color + ';--ci:' + (c.ink || c.color) + '">' +
          '<span class="chip-dot" aria-hidden="true"></span>' + esc(c.short || c.label) + '</button>';
      }).join('');
  }
  function renderFilterBars() {
    $('#fb-days').innerHTML = dayChips(false);
    $('#fb-cats').innerHTML = catChips();
    $('#sheet-days').innerHTML = dayChips(true);
    $('#sheet-cats').innerHTML = catChips();
  }

  var selected = {};   // chosen categories; empty means show everything
  var query = '';      // what's in the search box
  var words = [];      // the search, folded and split up; every word has to match
  var hitCount = 0;    // how many cards, travel notes and tips the search found
  function catFiltering() { return Object.keys(selected).length > 0; }
  function searching() { return words.length > 0; }
  function catVisible(cat) { return !catFiltering() || !!selected[cat]; }
  function matches(hay) {
    for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) === -1) return false;
    return true;
  }
  function placeVisible(p) { return catVisible(p.cat) && matches(p.hay); }
  // Travel notes and tips are searched by the text they show.
  function hayOf(el) { return el.hay || (el.hay = fold(el.textContent)); }

  function toggleCat(k) {
    if (k === 'all') selected = {};
    else if (selected[k]) delete selected[k];
    else selected[k] = true;
    if (Object.keys(selected).length === CAT_KEYS.length) selected = {};
    applyFilter();
  }

  function setQuery(raw) {
    query = String(raw || '').trim();
    words = fold(query).split(/\s+/).filter(Boolean);
    $('#search-clear').hidden = !raw;
    applyFilter();
  }
  function clearSearch() {
    $('#search-input').value = '';
    setQuery('');
  }
  function clearFilters() {
    selected = {};
    clearSearch();
  }

  function applyFilter() {
    var catOn = catFiltering();
    var qOn = searching();
    var on = catOn || qOn;
    document.body.classList.toggle('is-filtered', on);
    clearHits();
    hitCount = 0;
    var anything = false;
    $$('.day').forEach(function (sec) {
      var items = $$('.stops > li', sec);
      var any = false;
      items.forEach(function (li) {
        var vis;
        if (li.classList.contains('stop')) vis = placeVisible(byId[li.getAttribute('data-id')]);
        // Travel notes have no category: they show when nothing is filtered, or when the search finds them.
        else if (li.classList.contains('leg')) vis = !on || (!catOn && matches(hayOf(li)));
        else return;
        li.hidden = !vis;
        if (vis) { any = true; if (qOn) hitCount++; }
      });
      // A sub-heading stays only if something under it is still showing.
      items.forEach(function (li, i) {
        if (!li.classList.contains('subhead')) return;
        var vis = false;
        for (var j = i + 1; j < items.length && !items[j].classList.contains('subhead'); j++) {
          if (!items[j].hidden) { vis = true; break; }
        }
        li.hidden = !vis;
      });
      sec.hidden = !any;
      if (any) anything = true;
      $$('.chip[data-day="' + sec.getAttribute('data-day') + '"]').forEach(function (ch) { ch.disabled = !any; });
    });

    // The "Good to know" tips aren't places, so only the search narrows them down.
    var anyTip = false;
    $$('#tip-list > li').forEach(function (li) {
      var vis = !qOn || matches(hayOf(li));
      li.hidden = !vis;
      if (vis) { anyTip = true; if (qOn) hitCount++; }
    });
    $('#tips').hidden = !anyTip;

    $('#filter-empty').hidden = anything;
    $('#filter-empty-msg').textContent = qOn
      ? 'No places match “' + query + '”' + (catOn ? ' in the categories you picked.' : '.')
      : 'Nothing matches these filters.';
    if (qOn) markHits();

    syncMarkers();
    if (openId && !placeVisible(byId[openId])) closePopup();

    $$('.chip[data-cat]').forEach(function (ch) {
      var k = ch.getAttribute('data-cat');
      ch.setAttribute('aria-pressed', String(k === 'all' ? !catOn : !!selected[k]));
    });
    $$('.chip--query').forEach(function (ch) {
      ch.hidden = !qOn;
      $('.chip-q', ch).textContent = query;
      ch.setAttribute('aria-label', 'Clear the search for “' + query + '”');
      ch.title = 'Clear the search';
    });
    updateSearchCount();
    if (daySections.length) syncToScroll();   // the list just changed length under the reader
  }

  var statusTimer = null;
  function updateSearchCount() {
    var qOn = searching();
    var text = !qOn ? '' : hitCount ? hitCount + (hitCount === 1 ? ' match' : ' matches') : 'No matches';
    $('#search-count').textContent = text;
    // Screen readers hear the count once typing pauses, not after every letter.
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () {
      $('#search-status').textContent = qOn ? text + ' for “' + query + '”.' : '';
    }, 700);
  }

  // After pressing Return in the search box: bring the first result up under the pinned bar.
  function showResults() {
    var first = daySections.filter(function (s) { return !s.hidden; })[0];
    if (first) goToDay(Number(first.getAttribute('data-day')));
    else if (!$('#tips').hidden) $('#tips').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- Marking the words that matched ---------- */
  var HIT_AREAS = '.stop-name, .stop-meta span, .stop-addr, .stop-desc, .stop-note, .stop-tip span, ' +
    '.leg-text, .stops > .subhead, #tip-list h3, #tip-list p';

  function clearHits() {
    $$('mark.hit').forEach(function (m) {
      var parent = m.parentNode;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parent.normalize();
    });
  }
  function markHits() {
    $$(HIT_AREAS).forEach(function (el) {
      if (el.closest('[hidden]')) return;
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(markText);
    });
  }
  function markText(node) {
    var text = node.nodeValue;
    // Fold letter by letter, remembering where each folded letter came from, so "cafe" can mark "Café".
    var folded = '';
    var from = [];
    for (var i = 0; i < text.length; i++) {
      var f = fold(text[i]);
      for (var k = 0; k < f.length; k++) { folded += f[k]; from.push(i); }
    }
    var spans = [];
    words.forEach(function (w) {
      for (var at = folded.indexOf(w); at !== -1; at = folded.indexOf(w, at + w.length)) {
        spans.push([from[at], from[at + w.length - 1] + 1]);
      }
    });
    if (!spans.length) return;
    spans.sort(function (a, b) { return a[0] - b[0]; });
    var frag = document.createDocumentFragment();
    var pos = 0;
    spans.forEach(function (s) {
      var start = Math.max(s[0], pos);
      if (s[1] <= start) return;   // already inside an earlier mark
      if (start > pos) frag.appendChild(document.createTextNode(text.slice(pos, start)));
      var m = document.createElement('mark');
      m.className = 'hit';
      m.textContent = text.slice(start, s[1]);
      frag.appendChild(m);
      pos = s[1];
    });
    if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
    node.parentNode.replaceChild(frag, node);
  }

  // Slides a chip row only when the chip is out of view (or under the edge fades).
  function revealChip(ch) {
    var row = ch.parentNode;
    var margin = 36;
    var left = ch.offsetLeft;
    var right = left + ch.offsetWidth;
    if (left >= row.scrollLeft + margin && right <= row.scrollLeft + row.clientWidth - margin) return;
    var target = left - row.clientWidth / 2 + ch.offsetWidth / 2;
    row.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  // Highlights the day you're reading in the list's day row ("Overview" while you're at the top).
  var spyDay;
  function updateScrollSpy(n) {
    if (n === spyDay) return;
    spyDay = n;
    var key = n === null ? 'top' : String(n);
    $$('#fb-days .chip').forEach(function (ch) {
      var on = ch.getAttribute('data-day') === key;
      ch.classList.toggle('is-current', on);
      if (on) { ch.setAttribute('aria-current', 'true'); revealChip(ch); }
      else ch.removeAttribute('aria-current');
    });
  }

  function initFilterBar() {
    var bar = $('#filterbar');
    var sheetBar = $('#sheet-bar');
    function setHeight() {
      document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px');
      document.documentElement.style.setProperty('--sheet-h', sheetBar.offsetHeight + 'px');
    }
    setHeight();
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(setHeight);
      ro.observe(bar);
      ro.observe(sheetBar);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        bar.classList.toggle('is-stuck', entries[0].boundingClientRect.top < 0);
      }).observe($('.filterbar-sentinel'));
    }
  }

  /* ---------- Map ---------- */
  var map = null;
  var mapReady = false;
  var popup = null;
  var viaTip = null;
  var openId = null;
  var markers = {};
  var activeDay = null;   // day shown on the map (null = whole trip)
  var currentDay = null;  // day in view in the list
  var suppressSyncUntil = 0;
  var pane = $('#map-pane');
  var fab = $('#fab');
  var col = $('.col');
  var root = document.documentElement;
  var MAP_PREF = 'paris-amsterdam-map-hidden';
  var mapHidden = root.classList.contains('map-hidden');   // set before the first paint by a line in <head>
  var mapTried = false;

  function isDesktop() { return desktopMQ.matches; }
  function sheetOpen() { return document.body.classList.contains('map-open'); }
  // On computers the map sits beside the list and follows it, unless it has been put away.
  function mapBeside() { return isDesktop() && !mapHidden; }
  // With the map beside it, the list scrolls on its own, so its scrollbar sits next to it rather
  // than at the window's far edge. Otherwise (phones, or the map put away) the whole page scrolls.
  function scroller() { return mapBeside() ? col : (document.scrollingElement || root); }
  function onAnyScroll(fn) {
    window.addEventListener('scroll', fn, { passive: true });
    col.addEventListener('scroll', fn, { passive: true });
  }

  // A day's route as segments tagged with how we travelled them (car, transit or walk).
  function legMode(leg) { return leg === 'car' ? 'car' : 'transit'; }
  function daySegments(d) {
    var segs = [];
    var prev = d.from ? [d.from[1], d.from[0]] : null;
    var mode = 'walk';
    d.items.forEach(function (it) {
      if (it.leg) {
        mode = legMode(it.leg);
        (it.via || []).forEach(function (v) {
          var pt = [v[1], v[0]];
          if (prev) segs.push({ mode: mode, from: prev, to: pt });
          prev = pt;
        });
      } else if (isPlace(it) && !it.alt) {
        var pt = [it.lng, it.lat];
        if (prev) segs.push({ mode: it.by || mode, from: prev, to: pt });
        prev = pt;
        mode = 'walk';
      }
    });
    return segs;
  }
  function collection(features) { return { type: 'FeatureCollection', features: features }; }
  // Which way to draw each stretch. Two dashed or dotted lines that leave a place close together
  // look even only if both are drawn from there, so their dashes start in step. So on each map
  // (the whole trip, and each day on its own):
  // - a stretch we travelled both ways (Paris to Reims and back, say) is one line, drawn one way;
  // - where two lines of the same kind leave a place less than 30° apart, both are drawn from
  //   there, closest pairs first (a line starts at one end only, so the closer pair wins);
  // - any other line is drawn the way we first travelled it.
  function samePoint(p, q) { return p[0] === q[0] && p[1] === q[1]; }
  function onMap(p) { return [p[0] * Math.PI / 180, Math.log(Math.tan(Math.PI / 4 + p[1] * Math.PI / 360))]; }
  function angleAt(p, q, r) {   // in degrees, between p→q and p→r as drawn on the map
    var o = onMap(p), u = onMap(q), v = onMap(r);
    var ux = u[0] - o[0], uy = u[1] - o[1], vx = v[0] - o[0], vy = v[1] - o[1];
    return Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) * 180 / Math.PI;
  }
  function routeFeatures(days) {
    var segs = [], lines = {}, list = [], pairs = [];
    days.forEach(function (d) {
      daySegments(d).forEach(function (s) {
        var key = s.mode + ' ' + [String(s.from), String(s.to)].sort().join(' ');
        if (!lines[key]) { lines[key] = { mode: s.mode, ends: [s.from, s.to] }; list.push(lines[key]); }
        s.line = lines[key];
        s.day = d.n;
        segs.push(s);
      });
    });
    list.forEach(function (l, i) {
      list.slice(i + 1).forEach(function (m) {
        if (l.mode !== m.mode || samePoint(l.ends[0], l.ends[1]) || samePoint(m.ends[0], m.ends[1])) return;
        l.ends.forEach(function (p, e) {
          m.ends.forEach(function (q, f) {
            if (!samePoint(p, q)) return;
            var angle = angleAt(p, l.ends[1 - e], m.ends[1 - f]);
            if (angle < 30) pairs.push({ lines: [l, m], at: p, angle: angle });
          });
        });
      });
    });
    pairs.sort(function (x, y) { return x.angle - y.angle; });
    pairs.forEach(function (pr) {
      if (pr.lines.every(function (l) { return !l.start || samePoint(l.start, pr.at); })) {
        pr.lines.forEach(function (l) { l.start = pr.at; });
      }
    });
    return segs.map(function (s) {
      var a = s.line.start || s.line.ends[0];
      var b = samePoint(a, s.from) ? s.to : s.from;
      return { type: 'Feature', properties: { mode: s.mode, day: s.day }, geometry: { type: 'LineString', coordinates: [a, b] } };
    });
  }
  var tripData = collection(routeFeatures(T.days));
  function dayData(n) { return collection(n === null ? [] : routeFeatures([dayByN[n]])); }
  function viaData(n) {
    var f = [];
    if (n !== null) {
      dayByN[n].items.forEach(function (it) {
        if (it.leg && it.via) it.via.forEach(function (v) {
          f.push({ type: 'Feature', properties: { label: v[2] }, geometry: { type: 'Point', coordinates: [v[1], v[0]] } });
        });
      });
    }
    return collection(f);
  }

  function boundsFor(n) {
    var b = new maplibregl.LngLatBounds();
    places.forEach(function (p) { if (n === null || p.day === n) b.extend([p.lng, p.lat]); });
    if (n !== null) daySegments(dayByN[n]).forEach(function (s) { b.extend(s.from); b.extend(s.to); });
    return b;
  }
  function fitPadding() {
    if (isDesktop()) return { top: 96, bottom: 84, left: 56, right: 56 };
    return { top: $('#sheet-bar').offsetHeight + 28, bottom: 130, left: 36, right: 36 };
  }
  // A straight glide (no zoom-out-and-back "fly" arc), so following along while scrolling stays calm.
  // A day with nothing to map (just the drive home, say) shows the whole trip.
  function fit(n, animate) {
    if (!map) return;
    var b = boundsFor(n);
    if (b.isEmpty()) b = boundsFor(null);
    map.fitBounds(b, { padding: fitPadding(), maxZoom: 16, linear: true, duration: animate && !reduceMotion ? 650 : 0 });
  }

  function popupHtml(p) {
    return '<div class="pop" style="' + catVars(p) + '">' +
      '<p class="pop-meta"><span class="pop-cat">' + esc(labelOf(p)) + '</span> · Day ' + p.day + '</p>' +
      '<h3 class="pop-name">' + esc(p.name) + '</h3>' +
      (p.desc ? '<p class="pop-desc">' + esc(p.desc) + '</p>' : '') +
      '<div class="pop-links">' + linksHtml(p) + '</div>' +
      '<button class="pop-see" type="button" data-see="' + esc(p.id) + '">See it in the itinerary →</button>' +
    '</div>';
  }

  function addMarker(p) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'pin' + (p.cat === 'stay' ? ' pin--stay' : '') + (p.alt ? ' pin--alt' : '');
    el.setAttribute('style', catVars(p));
    el.innerHTML = '<span class="pin-dot"></span><span class="pin-num">' + p.num + '</span>';
    el.addEventListener('click', function (e) { e.stopPropagation(); onMarkerClick(p); });
    var marker = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([p.lng, p.lat]).addTo(map);
    el.setAttribute('aria-label', p.name + ', day ' + p.day);
    el.style.zIndex = p.cat === 'stay' ? 2 : 1;
    markers[p.id] = { marker: marker, el: el };
  }

  function tuneStyle() {
    STYLE_TUNING.forEach(function (t) {
      if (map.getLayer(t[0])) {
        try { map.setPaintProperty(t[0], t[1], t[2]); } catch (e) { /* layer shape changed upstream */ }
      }
    });
  }

  function addRouteLayers() {
    map.addSource('trip', { type: 'geojson', data: tripData });
    map.addSource('day', { type: 'geojson', data: collection([]) });
    map.addSource('via', { type: 'geojson', data: collection([]) });

    // Draw routes above roads and buildings but below the map's labels, as Apple Maps does:
    // insert them just before the first label that comes after the last non-label layer.
    var styleLayers = map.getStyle().layers;
    var lastShape = -1;
    styleLayers.forEach(function (l, i) { if (l.type !== 'symbol') lastShape = i; });
    var firstSymbol = styleLayers[lastShape + 1] ? styleLayers[lastShape + 1].id : undefined;
    function line(id, source, filter, paint, layout) {
      map.addLayer({
        id: id, type: 'line', source: source, filter: filter,
        layout: Object.assign({ 'line-join': 'round', 'line-cap': 'round' }, layout || {}),
        paint: paint
      }, firstSymbol);
    }
    var mode = ['get', 'mode'];
    var notWalk = ['!=', mode, 'walk'];
    var car = ['==', mode, 'car'];
    var transit = ['==', mode, 'transit'];
    var walk = ['==', mode, 'walk'];

    // The whole trip
    line('trip-halo', 'trip', notWalk, { 'line-color': '#FFFFFF', 'line-width': 7, 'line-opacity': 0.9 });
    line('trip-car', 'trip', car, { 'line-color': BLUE, 'line-width': 4 });
    line('trip-transit', 'trip', transit, { 'line-color': BLUE, 'line-width': 4, 'line-dasharray': [2, 1.6] }, { 'line-cap': 'butt' });
    line('trip-walk', 'trip', walk, { 'line-color': BLUE, 'line-width': 4, 'line-dasharray': [0, 2] });

    // The selected day: bolder, outlined like an Apple Maps route
    line('day-halo', 'day', notWalk, { 'line-color': '#FFFFFF', 'line-width': 11 });
    line('day-edge', 'day', car, { 'line-color': BLUE_EDGE, 'line-width': 8 });
    line('day-car', 'day', car, { 'line-color': BLUE, 'line-width': 5.5 });
    line('day-transit', 'day', transit, { 'line-color': BLUE, 'line-width': 5.5, 'line-dasharray': [1.8, 1.3] }, { 'line-cap': 'butt' });
    line('day-walk-halo', 'day', walk, { 'line-color': '#FFFFFF', 'line-width': 9, 'line-dasharray': [0, 1.6] });
    line('day-walk', 'day', walk, { 'line-color': BLUE, 'line-width': 6, 'line-dasharray': [0, 2.4] });

    map.addLayer({
      id: 'via', type: 'circle', source: 'via',
      paint: { 'circle-radius': 6, 'circle-color': '#FFFFFF', 'circle-stroke-color': BLUE, 'circle-stroke-width': 3 }
    });

    viaTip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: 'via-tip', offset: 12 });
    function showTip(e) {
      var f = e.features && e.features[0];
      if (f) viaTip.setLngLat(f.geometry.coordinates).setText(f.properties.label).addTo(map);
    }
    map.on('mouseenter', 'via', showTip);
    map.on('mouseleave', 'via', function () { viaTip.remove(); });
    map.on('click', 'via', showTip);
  }

  function applyDayLayers() {
    if (!mapReady) return;
    map.getSource('day').setData(dayData(activeDay));
    map.getSource('via').setData(viaData(activeDay));
    var o = activeDay === null ? 1 : 0.28;
    ['trip-car', 'trip-transit', 'trip-walk'].forEach(function (id) { map.setPaintProperty(id, 'line-opacity', o); });
    map.setPaintProperty('trip-halo', 'line-opacity', 0.9 * o);
  }

  // Builds the map the first time it's needed (a map that's been put away loads when it comes back).
  function initMap() {
    if (mapTried) return;
    mapTried = true;
    if (!window.maplibregl) return mapUnavailable();
    try {
      map = new maplibregl.Map({
        container: 'map',
        style: MAP_STYLE,
        bounds: boundsFor(null),
        fitBoundsOptions: { padding: fitPadding(), maxZoom: 16 },
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        maxZoom: 18
      });
    } catch (err) {
      map = null;
      return mapUnavailable();
    }
    map.touchZoomRotate.disableRotation();
    if (map.keyboard && map.keyboard.disableRotation) map.keyboard.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

    places.forEach(addMarker);
    syncMarkers();

    map.on('load', function () {
      tuneStyle();
      addRouteLayers();
      mapReady = true;
      applyDayLayers();
    });
    map.on('click', function (e) {
      var t = e.originalEvent && e.originalEvent.target;
      if (t && t.closest && t.closest('.maplibregl-marker')) return;
      closePopup();
      if (viaTip && mapReady && !map.queryRenderedFeatures(e.point, { layers: ['via'] }).length) viaTip.remove();
    });
  }

  function mapUnavailable() {
    $('#map').innerHTML = '<p class="map-error">The map couldn’t load in this browser, but every place still links to Apple Maps and Google Maps.</p>';
  }

  function openPopup(p) {
    if (!map) return;
    if (!popup) {
      popup = new maplibregl.Popup({ closeButton: true, closeOnClick: false, maxWidth: '300px', className: 'place-popup', focusAfterOpen: false });
      popup.on('close', function () { openId = null; });
    }
    popup.setOffset(activeDay === p.day ? 18 : (p.cat === 'stay' ? 12 : 10));
    popup.setLngLat([p.lng, p.lat]).setHTML(popupHtml(p)).addTo(map);
    openId = p.id;
    var see = popup.getElement().querySelector('[data-see]');
    if (see) see.addEventListener('click', function () { seeInItinerary(p.id); });
  }
  function closePopup() { if (popup && popup.isOpen()) popup.remove(); }

  // Pins follow the filters and the day on show: numbered for that day, faded for the rest.
  function syncMarkers() {
    places.forEach(function (p) {
      var m = markers[p.id];
      if (!m) return;
      var inDay = activeDay !== null && p.day === activeDay;
      m.el.classList.toggle('is-num', inDay);
      m.el.classList.toggle('is-dim', activeDay !== null && !inDay);
      m.el.classList.toggle('is-hidden', !placeVisible(p));
      m.el.style.zIndex = inDay ? 3 : (p.cat === 'stay' ? 2 : 1);
    });
  }

  function setActiveDay(n, opts) {
    opts = opts || {};
    if (n !== activeDay) {
      activeDay = n;
      if (openId && byId[openId].day !== n) closePopup();
      syncMarkers();
      applyDayLayers();
      updateMapChrome();
    }
    if (opts.fly !== false) fit(n, opts.animate !== false);
  }

  function updateMapChrome() {
    $$('#sheet-days .chip').forEach(function (ch) {
      var on = ch.getAttribute('data-day') === (activeDay === null ? 'all' : String(activeDay));
      ch.setAttribute('aria-pressed', String(on));
      if (on && sheetOpen()) revealChip(ch);
    });
    var label = $('#map-day');
    if (activeDay === null) {
      label.hidden = true;
    } else {
      label.hidden = false;
      label.textContent = 'Day ' + activeDay + ' · ' + dayByN[activeDay].title;
    }
    $('#overview-btn').setAttribute('aria-pressed', String(activeDay === null));
  }

  /* ---------- Linking the list and the map ---------- */
  function markCard(id) {
    $$('.stop.is-focus').forEach(function (el) { el.classList.remove('is-focus'); });
    var el = document.getElementById('p-' + id);
    if (!el) return;
    el.classList.add('is-focus');
    clearTimeout(markCard.timer);
    markCard.timer = setTimeout(function () { el.classList.remove('is-focus'); }, 2400);
  }

  function scrollToCard(id, block) {
    var el = document.getElementById('p-' + id);
    if (!el) return;
    suppressSyncUntil = Date.now() + 1200;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: block || 'center' });
  }

  function focusPlace(id) {
    var p = byId[id];
    if (!p) return;
    if (!placeVisible(p)) clearFilters();
    if (isDesktop()) setMapHidden(false);
    else openMap();
    if (!map) return;
    setActiveDay(p.day, { fly: false });
    // Keep the pin a little below centre so its popup has room above it.
    var camera = { center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), 15), offset: [0, 90] };
    if (reduceMotion || !isDesktop()) map.easeTo(Object.assign(camera, { duration: 0 }));
    else map.flyTo(Object.assign(camera, { duration: 800 }));
    openPopup(p);
    markCard(id);
  }

  function onMarkerClick(p) {
    if (activeDay !== p.day) setActiveDay(p.day, { fly: false });
    openPopup(p);
    markCard(p.id);
    if (isDesktop()) scrollToCard(p.id, 'nearest');
  }

  function seeInItinerary(id) {
    var p = byId[id];
    if (!p) return;
    closePopup();
    if (!placeVisible(p)) clearFilters();
    setActiveDay(p.day, { fly: false });
    if (!isDesktop()) closeMap();
    setTimeout(function () { scrollToCard(id, 'center'); markCard(id); }, isDesktop() ? 0 : 60);
  }

  // Day chips above the list: scroll to that day (the map follows on computers).
  function goToDay(n, opts) {
    var section = document.getElementById('day-' + n);
    if (!section || section.hidden) return;
    suppressSyncUntil = Date.now() + 1200;
    holdOverviewFor = undefined;
    clearTimeout(mapSyncTimer);
    currentDay = n;
    updateScrollSpy(n);
    if (mapBeside()) setActiveDay(n);
    var smooth = !(opts && opts.instant) && !reduceMotion;
    section.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  }

  // The "Overview" chip: back to the intro, with the whole route on the map.
  function goToTop() {
    suppressSyncUntil = Date.now() + 1200;
    holdOverviewFor = undefined;
    clearTimeout(mapSyncTimer);
    currentDay = null;
    updateScrollSpy(null);
    if (mapBeside()) setActiveDay(null);
    scroller().scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  // Day chips on the phone map sheet: show that day, and move the list underneath to match.
  function showDayOnMap(value) {
    var n = value === 'all' ? null : Number(value);
    setActiveDay(n);
    if (n !== null) goToDay(n, { instant: true });
  }

  /* ---------- Following the list as you scroll ---------- */
  var daySections = [];
  var mapSyncTimer = null;
  var reconcileTimer = null;
  var holdOverviewFor;    // set when "Whole trip" is pressed; kept until you scroll to another day

  // The day being read is the last one whose top has passed a line about a third of the
  // way down the screen (always below the pinned filter bar).
  function dayInView() {
    var line = Math.max($('#filterbar').offsetHeight + 24, window.innerHeight * 0.35);
    var n = null;
    for (var i = 0; i < daySections.length; i++) {
      var s = daySections[i];
      if (s.hidden) continue;
      if (s.getBoundingClientRect().top <= line) n = Number(s.getAttribute('data-day'));
      else break;
    }
    return n;
  }

  // Move the map only once scrolling pauses, so it doesn't chase every day you pass.
  function scheduleMapSync() {
    clearTimeout(mapSyncTimer);
    mapSyncTimer = setTimeout(function () {
      if (mapBeside() && currentDay !== activeDay) setActiveDay(currentDay);
    }, 220);
  }

  function syncToScroll() {
    // Right after a jump we started ourselves, wait for it to land, then settle once.
    if (Date.now() < suppressSyncUntil) {
      clearTimeout(reconcileTimer);
      reconcileTimer = setTimeout(syncToScroll, suppressSyncUntil - Date.now() + 40);
      return;
    }
    var n = dayInView();
    currentDay = n;
    updateScrollSpy(n);
    if (holdOverviewFor !== undefined) {
      if (n === holdOverviewFor) return;
      holdOverviewFor = undefined;
    }
    if (n !== activeDay) scheduleMapSync();
  }

  function initScrollSync() {
    daySections = $$('.day');
    var queued = false;
    onAnyScroll(function () {
      rememberAnchorSoon();
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; syncToScroll(); });
    });
    window.addEventListener('resize', syncToScroll);
    syncToScroll();
  }

  /* ---------- Phone/tablet map sheet ---------- */
  function syncPaneInert() { pane.inert = isDesktop() ? mapHidden : !sheetOpen(); }

  // The round button at the bottom: Map/List on phones, "Show map" on computers once the map is put away.
  function updateFab() {
    var open = !isDesktop() && sheetOpen();
    fab.setAttribute('aria-expanded', String(open));
    $('.fab-label', fab).textContent = isDesktop() ? 'Show map' : (open ? 'List' : 'Map');
  }

  function openMap() {
    if (isDesktop() || sheetOpen()) return;
    initMap();
    document.body.classList.add('map-open');
    syncPaneInert();
    updateFab();
    if (map) map.resize();
    updateMapChrome();
  }
  function closeMap() {
    if (!sheetOpen()) return;
    document.body.classList.remove('map-open');
    syncPaneInert();
    updateFab();
    closePopup();
  }
  function syncLayoutMode() {
    var anchor = lastAnchor;
    if (isDesktop()) closeMap();
    syncPaneInert();
    updateFab();
    if (!isDesktop() || !mapHidden) initMap();
    // Let the new layout settle and put back what you were reading (phones scroll the page,
    // computers scroll the list), then resize the map and frame the day being read.
    requestAnimationFrame(function () {
      restoreAnchor(anchor);
      if (!map) return;
      map.resize();
      if (mapBeside()) {
        if (activeDay !== currentDay) setActiveDay(currentDay);
        else fit(currentDay, false);
      }
    });
  }

  /* ---------- Keeping your place when the layout changes ---------- */
  // Hiding or showing the map changes the list's width (and what scrolls), so keep whatever you
  // were reading in place.
  function readingAnchor() {
    if (scroller().scrollTop < 1) return null;
    var line = $('#filterbar').getBoundingClientRect().bottom;
    var els = $$('.day-head, .stops > li, .tips');
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.height && r.bottom > line) return { el: els[i], top: r.top };
    }
    return null;
  }
  function restoreAnchor(a) {
    if (!a) return;
    var d = a.el.getBoundingClientRect().top - a.top;
    if (Math.abs(d) < 1) return;
    var s = scroller();
    s.style.scrollBehavior = 'auto';   // a jump, not a glide
    s.scrollTop += d;
    s.style.scrollBehavior = '';
  }
  // Remember what's being read once scrolling settles, so switching between the phone and
  // computer layouts (turning a tablet, say) can put it back.
  var lastAnchor = null;
  var anchorTimer = null;
  function rememberAnchorSoon() {
    clearTimeout(anchorTimer);
    anchorTimer = setTimeout(function () { lastAnchor = readingAnchor(); }, 200);
  }

  function setMapHidden(hidden) {
    if (hidden === mapHidden) return;
    var anchor = readingAnchor();
    mapHidden = hidden;
    root.classList.toggle('map-hidden', hidden);
    try { localStorage.setItem(MAP_PREF, hidden ? '1' : '0'); } catch (e) { /* storage blocked: just don't remember */ }
    restoreAnchor(anchor);
    syncPaneInert();
    updateFab();
    if (hidden) { closePopup(); return; }
    initMap();
    if (!map) return;
    map.resize();
    // Catch up with the day being read.
    holdOverviewFor = undefined;
    clearTimeout(mapSyncTimer);
    setActiveDay(currentDay, { fly: false });
    fit(currentDay, false);
  }

  /* ---------- Events ---------- */
  function bindEvents() {
    $('#day-list').addEventListener('click', function (e) {
      var f = e.target.closest('[data-focus]');
      if (f) { focusPlace(f.getAttribute('data-focus')); return; }
      if (e.target.closest('a, button')) return;
      var stop = e.target.closest('.stop');
      if (stop && mapBeside()) focusPlace(stop.getAttribute('data-id'));
    });

    // Hovering a card highlights its pin, but not while the list is scrolling under the pointer.
    var hovered = null;
    var scrollQuietAt = 0;
    function setHovered(id) {
      if (id === hovered) return;
      if (hovered && markers[hovered]) markers[hovered].el.classList.remove('is-hover');
      hovered = id;
      if (id && markers[id]) markers[id].el.classList.add('is-hover');
    }
    onAnyScroll(function () {
      scrollQuietAt = Date.now() + 160;
      setHovered(null);
    });
    $('#day-list').addEventListener('mouseover', function (e) {
      if (Date.now() < scrollQuietAt) return;
      var stop = e.target.closest('.stop');
      setHovered(stop ? stop.getAttribute('data-id') : null);
    });
    $('#day-list').addEventListener('mouseleave', function () { setHovered(null); });

    function onChip(e) {
      var ch = e.target.closest('button.chip');
      if (!ch || ch.disabled) return;
      if (ch.hasAttribute('data-clear-search')) { clearSearch(); return; }
      if (ch.hasAttribute('data-cat')) { toggleCat(ch.getAttribute('data-cat')); return; }
      var v = ch.getAttribute('data-day');
      if (ch.closest('#sheet-bar')) showDayOnMap(v);
      else if (v === 'top') goToTop();
      else goToDay(Number(v));
    }
    $('#filterbar').addEventListener('click', onChip);
    $('#sheet-bar').addEventListener('click', onChip);

    $('#overview-btn').addEventListener('click', function () {
      holdOverviewFor = currentDay;
      clearTimeout(mapSyncTimer);
      setActiveDay(null);
    });

    fab.addEventListener('click', function () {
      if (isDesktop()) {
        setMapHidden(false);
        $('#map-hide').focus({ preventScroll: true });
        return;
      }
      if (sheetOpen()) { closeMap(); return; }
      openMap();
      setActiveDay(currentDay, { fly: false });
      fit(currentDay, false);
    });
    $('#map-hide').addEventListener('click', function () {
      setMapHidden(true);
      fab.focus({ preventScroll: true });
    });

    // Search: narrows the list (and the pins) as you type; Return jumps down to the first result.
    var input = $('#search-input');
    var typing = null;
    input.addEventListener('input', function () {
      $('#search-clear').hidden = !input.value;
      clearTimeout(typing);
      typing = setTimeout(function () { setQuery(input.value); }, 120);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && input.value) { e.preventDefault(); clearTimeout(typing); clearSearch(); }
    });
    $('#search').addEventListener('submit', function (e) {
      e.preventDefault();
      clearTimeout(typing);
      setQuery(input.value);
      if (searching() && hitCount) { input.blur(); showResults(); }
    });
    $('#search-clear').addEventListener('click', function () {
      clearTimeout(typing);
      clearSearch();
      input.focus();
    });
    $('#filter-reset').addEventListener('click', clearFilters);

    // The route strip links into the list: make sure a filter isn't hiding where it points.
    $('#route').addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      var el = a && document.getElementById(a.getAttribute('href').slice(1));
      if (el && el.closest('[hidden]')) clearFilters();
    });

    $$('[data-open-map]').forEach(function (b) {
      b.addEventListener('click', function () {
        openMap();
        setActiveDay(null, { fly: false });
        fit(null, isDesktop());
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMap();
    });

    // When the list scrolls on its own and nothing has focus yet, Page Down, the space bar and
    // the arrow keys have nothing to move, so hand them to the list.
    var SCROLL_KEYS = ['PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp', ' '];
    document.addEventListener('keydown', function (e) {
      if (!mapBeside() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      if (SCROLL_KEYS.indexOf(e.key) === -1) return;
      col.tabIndex = -1;
      col.focus({ preventScroll: true });
    });

    if (desktopMQ.addEventListener) desktopMQ.addEventListener('change', syncLayoutMode);
    else desktopMQ.addListener(syncLayoutMode);
  }

  /* ---------- Go ---------- */
  renderRoute();
  renderDays();
  renderTips();
  renderFilterBars();
  if (!mapHidden || !isDesktop()) initMap();
  syncPaneInert();
  updateFab();
  bindEvents();
  initFilterBar();
  setQuery($('#search-input').value);   // applies the filters, keeping any search the browser restored
  updateMapChrome();
  initScrollSync();

  // Links like …/#day-4 or …/#p-r-trevi land on that part of the page (it's built by this script).
  if (location.hash.length > 1) {
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(function () { target.scrollIntoView({ block: 'start' }); });
  }
})();
