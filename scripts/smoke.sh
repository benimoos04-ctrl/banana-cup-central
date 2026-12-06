#!/usr/bin/env bash
set -euxo pipefail
BASE="https://br-still-star-b99xns2r-bananacup.compute.c-7.eu-central-1.aws.neon.tech"
echo "Checking public Banana Cup..."
curl --fail --silent --show-error --retry 3 --retry-delay 2 "$BASE/" -o cup-home.html
grep -q 'banana-cup-crest-mini' cup-home.html
if grep -q '<form id="gate">' cup-home.html; then echo "Website is still password-gated"; exit 1; fi
curl --fail --silent --show-error "$BASE/api/state" -o cup-state.json
python - <<'PYCHECK'
import json
s=json.load(open('cup-state.json'))
assert s['cup']['format']=='groups_final', s['cup']
assert int(s['cup']['team_limit']) == 8
assert s['me']['admin'] is False
assert 'Gruppe A' in s['tables'] and 'Gruppe B' in s['tables']
print('PUBLIC PAGE & GROUP TABLES OK')
PYCHECK
curl --fail --silent --show-error "$BASE/static/app.js" -o live-app.js
curl --fail --silent --show-error "$BASE/static/style.css" -o live-style.css
grep -q 'groupsCupOverview' live-app.js
grep -q 'cupHomeHero2026' live-app.js
grep -q 'cupPartners2026' live-app.js
grep -q 'cupEditorBar2026' live-app.js
grep -q "if(type==='admin-login')page='overview'" live-app.js
grep -q 'group-direct-score' live-app.js
grep -q 'group-direct-score' live-style.css
grep -q 'groupsFinalHeadline' live-app.js
grep -q 'pcmMediaPartnerSection' live-app.js
grep -q 'group-schedule-columns' live-style.css
grep -q 'cup2026-partner-grid' live-style.css
grep -q 'cup2026-hero' live-style.css
grep -q 'pcm-partner-link' live-style.css
curl --fail --silent --show-error "$BASE/static/pcm-official-media-partner.png" -o live-pcm.png
curl --fail --silent --show-error "$BASE/static/banana-cup-crest.webp" -o live-crest.webp
cmp -s live-pcm.png static/pcm-official-media-partner.png
curl --fail --silent --show-error "$BASE/static/fk-gaming-sponsor.png" -o live-fk.png
cmp -s live-fk.png static/fk-gaming-sponsor.png
python - <<'PY'
for path in ('live-fk.png','live-pcm.png'):
    with open(path,'rb') as f: assert f.read(8)==b'\x89PNG\r\n\x1a\n', path
print('FK GAMING & PCM PNG ASSETS OK')
PY
cmp -s live-crest.webp static/banana-cup-crest.webp
# Public visitors must not be able to update teams or scores.
HTTP=$(curl --silent -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' -d '{"name":"Unbefugtes Team"}' "$BASE/api/admin/teams")
test "$HTTP" = "401"
HTTP=$(curl --silent -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' -d '{"home_score":1,"away_score":0}' "$BASE/api/matches/1/score")
test "$HTTP" = "401"
HTTP=$(curl --silent -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' -d '{"name":"Offenes Team","password":"team12345"}' "$BASE/api/register")
test "$HTTP" = "403"
echo "PUBLIC SITE / GROUP A+B / FINAL / LOGOS / ADMIN ACCESS CONTROLS OK"
