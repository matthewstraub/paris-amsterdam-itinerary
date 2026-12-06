#!/bin/bash
# Privacy sweep over every file that would be committed. It finds candidates; review each hit.
# Run it with bash (zsh doesn't split $FILES into words):
#   bash tools/privacy-sweep.sh [terms-file]
# terms-file (optional): private words from the source itinerary, one per line (names on
# bookings, confirmation codes, our home town). Keep that file OUTSIDE the repo.
cd "$(git rev-parse --show-toplevel)" || exit 1
ALL=$(git ls-files -co --exclude-standard)
FILES=$(echo "$ALL" | grep -v -E '\.(png|jpe?g|gif|webp|ico|svg)$' | grep -v -x 'tools/privacy-sweep.sh')
echo "Checking: $(echo $FILES)"
# Lines of SVG path data (d="...") look like times and codes, so they're skipped.
SVG=$(grep -n -I 'd="' $FILES | cut -d: -f1,2)

show() { echo; echo "== $1"; if [ -n "$2" ]; then echo "$2"; else echo "(none)"; fi; }
# find_ "title" grep-options... ; set KEEP to an awk test on the match ($3) to filter further.
find_() {
  title=$1; shift
  show "$title" "$(grep -n -I -o "$@" $FILES | awk -F: 'NR == FNR { skip[$1 ":" $2] = 1; next }
    !(($1 ":" $2) in skip) && ('"${KEEP:-1}"')' <(echo "$SVG") -)"
}

show "Files that shouldn't be committed (source itineraries, notes, exports)" \
  "$(echo "$ALL" | grep -i -E '\.(pdf|docx?|xlsx?|csv|zip|txt|ics|eml|pages|numbers)$|\.md$' | grep -v -x 'README.md')"
find_ "Emails" -E '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'
find_ "Phone numbers" -E '(\+[0-9]{1,3}[ .-]?)?\(?\b[0-9]{3}\)?[ .-][0-9]{3}[ .-][0-9]{4}\b|\+[0-9]{1,3}([ .-][0-9]{2,4}){2,}'
find_ "Clock times (fine in opening hours, not for our plans)" -i -E '.{0,25}(\b(2[0-3]|[01]?[0-9])[:h][0-5][0-9]\b|\b[0-9]{1,2}(:[0-5][0-9])? ?(am|pm|a\.m\.|p\.m\.)\b|\b(noon|midnight)\b).{0,15}'
KEEP='$3 !~ /^#/ && $3 ~ /[0-9]/ && $3 ~ /[A-Z]/' find_ "Codes (5 to 8 capitals and digits)" -E '#?\b[A-Z0-9]{5,8}\b'
find_ "Booking details" -i -E '.{0,30}(\b(confirmation|booking|reservation|reference|ref)\b ?(number|no\.?|code|#|:|under)|\b(voucher|PNR|seat [0-9]+[A-K]?|door code|lockbox|access code|check-in code|password)\b).{0,30}'
find_ "PIN" -E '.{0,30}\bPIN\b.{0,30}'
find_ "Dates with a day (keep only the month and year)" -E '.{0,20}(\b(Jan(uary)?|Feb(ruary)?|Mar(ch)?|Apr(il)?|May|June?|July?|Aug(ust)?|Sept?(ember)?|Oct(ober)?|Nov(ember)?|Dec(ember)?)\.? [0-9]{1,2}(st|nd|rd|th)?\b|\b[0-9]{1,2}(st|nd|rd|th)? (of )?(January|February|March|April|May|June|July|August|September|October|November|December)\b).{0,15}'
if [ -n "$1" ]; then find_ "Private words from $(basename "$1")" -i -F -f "$1"; fi
echo
