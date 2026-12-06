#!/bin/bash
# Checks every link in js/data.js. Prints the status code and, after a redirect, where it ended up.
#   bash tools/check-links.sh
# "CHECK" marks a failure or a redirect to a site's home page. Some sites refuse scripts (403, 429
# or a bot challenge): open those in the browser pane instead, and never try to get around the check.
cd "$(git rev-parse --show-toplevel)" || exit 1
node -e '
  global.window = {}; require("./js/data.js"); const T = window.TRIP, urls = new Set();
  T.days.forEach(d => d.items.forEach(it => it.links && ["web", "tickets", "wiki"].forEach(k => it.links[k] && urls.add(it.links[k]))));
  T.tips.forEach(t => (t.links || (t.link ? [t.link] : [])).forEach(l => urls.add(l.href)));
  console.log([...urls].join("\n"));
' | while read -r url; do
  res=$(curl -sL -o /dev/null --max-time 25 -w '%{http_code} %{url_effective}' "$url")
  code=${res%% *}; final=${res#* }
  path=$(echo "$url" | sed -E 's#^https?://[^/]+##; s#[?#].*##; s#/$##')
  fpath=$(echo "$final" | sed -E 's#^https?://[^/]+##; s#[?#].*##; s#/$##')
  flag=""
  [ "$code" != "200" ] && flag="  CHECK"
  [ -n "$path" ] && [ -z "$fpath" ] && flag="  CHECK (went to the home page)"
  if [ "$final" != "$url" ]; then echo "$code $url -> $final$flag"; else echo "$code $url$flag"; fi
  sleep 0.3
done
