#!/usr/bin/env bash
set -euo pipefail
BASE="https://br-still-star-b99xns2r-bananacup.compute.c-7.eu-central-1.aws.neon.tech"
rm -f cookies.txt access.json gate.html app.html state.json
curl --fail --silent --show-error --retry 3 --retry-delay 2 -o gate.html "$BASE/"
grep -q 'Zugangspasswort' gate.html
HTTP=$(curl --silent -o /dev/null -w '%{http_code}' "$BASE/api/state")
test "$HTTP" = "401"
curl --fail --silent --show-error -c cookies.txt -H 'Content-Type: application/json' -d '{"password":"banana"}' "$BASE/api/access" -o access.json
python - <<'PYCHECK'
import json
assert json.load(open('access.json')).get('ok') is True
PYCHECK
curl --fail --silent --show-error -b cookies.txt "$BASE/" -o app.html
grep -q 'banana-cup-crest-mini' app.html
curl --fail --silent --show-error -b cookies.txt "$BASE/static/app.js" -o published-app.js
grep -q 'settingsFieldsV2' published-app.js
grep -q 'teamCredentialsModalV2' published-app.js
curl --fail --silent --show-error -b cookies.txt "$BASE/static/style.css" -o published-style.css
grep -q 'admin-options' published-style.css
grep -q 'pcmMediaPartnerSection' published-app.js
grep -q 'Offizieller Medienpartner' published-app.js
grep -q 'pcm-partner-link' published-style.css
curl --fail --silent --show-error -b cookies.txt "$BASE/static/pcm-official-media-partner.png" -o pcm-live.png
curl --fail --silent --show-error -b cookies.txt "$BASE/static/banana-cup-crest.webp" -o crest-live.webp
curl --fail --silent --show-error -b cookies.txt "$BASE/static/banana-cup-crest-mini.webp" -o crest-mini-live.webp
cmp -s pcm-live.png static/pcm-official-media-partner.png
cmp -s crest-live.webp static/banana-cup-crest.webp
cmp -s crest-mini-live.webp static/banana-cup-crest-mini.webp
echo "BRANDING OK: official Banana Cup shield and PCM media-partner PNG served correctly"
curl --fail --silent --show-error -b cookies.txt "$BASE/api/state" -o state.json
python - <<'PYCHECK'
import json
x=json.load(open('state.json'))
assert isinstance(x['cup']['team_limit'],int)
assert 2 <= x['cup']['team_limit'] <= 64
assert x['me']['admin'] is False
assert x['me']['logged_in'] is False
assert 'matches' in x
print('PUBLIC SITE / GATE / DATABASE / ACCESS CONTROLS OK:', x['cup']['team_limit'], 'teams')
PYCHECK
HTTP=$(curl --silent -b cookies.txt -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' -d '{"name":"Unbefugtes Team","password":"anypassword"}' "$BASE/api/register")
test "$HTTP" = "403"
HTTP=$(curl --silent -b cookies.txt -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' -d '{"name":"Unbefugtes Team"}' "$BASE/api/admin/teams")
test "$HTTP" = "401"
HTTP=$(curl --silent -b cookies.txt -o /dev/null -w '%{http_code}' -X PATCH -H 'Content-Type: application/json' -d '{"color":"#111111"}' "$BASE/api/me")
test "$HTTP" = "403"