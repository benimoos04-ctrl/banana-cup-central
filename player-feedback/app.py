import os, hmac, hashlib, secrets, io, uuid, json
from flask import Flask, request, session, redirect, url_for, abort, render_template_string, send_file, flash
import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from PIL import Image, ImageDraw, ImageFont
from markupsafe import Markup

app=Flask(__name__)
app.config.update(SECRET_KEY=os.environ['SESSION_SECRET'],SESSION_COOKIE_HTTPONLY=True,SESSION_COOKIE_SECURE=True,SESSION_COOKIE_SAMESITE='Lax',MAX_CONTENT_LENGTH=100000)
DB=os.environ['DATABASE_URL']
ADMIN=os.environ['ADMIN_PASSWORD']
Q=[
('team','Wie zufrieden bist du aktuell mit Banana United?','rate'),
('climate','Wie wohl fühlst du dich im Team?','rate'),
('fun','Wie viel Spass macht dir Pro Clubs bei uns?','rate'),
('respect','Fühlst du dich wertgeschätzt?','rate'),
('role','Wie zufrieden bist du mit deiner Rolle?','rate'),
('position','Wie zufrieden bist du mit deiner Position?','rate'),
('minutes','Wie zufrieden bist du mit deiner Einsatzzeit?','rate'),
('performance','Wie bewertest du deine eigene Leistung?','rate'),
('development','Wie zufrieden bist du mit deiner Entwicklung?','rate'),
('training','Wie zufrieden bist du mit dem Training?','rate'),
('organization','Wie zufrieden bist du mit der Organisation?','rate'),
('tactics','Wie zufrieden bist du mit unserer Taktik?','rate'),
('communication','Wie bewertest du die Kommunikation im Team?','rate'),
('leadership','Wie zufrieden bist du mit der Vereinsleitung?','rate'),
('pressure','Wie empfindest du den Leistungsdruck?','pressure'),
('activity','Findest du deine Onlinetage genügend?','yes'),
('strength','Wo siehst du deine persönlichen Stärken?','text'),
('weakness','Wo siehst du deine persönlichen Schwächen?','text'),
('preferred','Auf welcher Position würdest du gerne häufiger spielen?','text'),
('likes','Was gefällt dir besonders gut?','text'),
('dislikes','Was gefällt dir nicht?','text'),
('favorite','Wer ist deine Lieblingsperson im Team und warum?','text'),
('harmony','Mit wem harmonierst du spielerisch am besten?','text'),
('wishes','Was wünschst du dir von der Vereinsleitung?','text'),
('other','Gibt es sonst etwas, das du ansprechen möchtest?','text')]
AGG=[('team','Teamzufriedenheit'),('role','Rolle'),('position','Position'),('climate','Teamklima'),('fun','Spielspass'),('training','Training'),('organization','Organisation'),('tactics','Taktik'),('communication','Kommunikation'),('leadership','Vereinsleitung')]
def db(): return psycopg.connect(DB,row_factory=dict_row)
def init():
 with db() as c:
  c.execute("CREATE TABLE IF NOT EXISTS bu_players(id uuid PRIMARY KEY,name text NOT NULL,version integer NOT NULL DEFAULT 1,active boolean DEFAULT true)")
  c.execute("CREATE TABLE IF NOT EXISTS bu_rounds(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,title text NOT NULL,opened boolean NOT NULL DEFAULT true,created timestamptz DEFAULT now())")
  c.execute("CREATE TABLE IF NOT EXISTS bu_responses(round_id bigint REFERENCES bu_rounds(id),player_id uuid REFERENCES bu_players(id),answers jsonb NOT NULL,feedback text NOT NULL DEFAULT '',submitted timestamptz DEFAULT now(),PRIMARY KEY(round_id,player_id))")
  c.execute("CREATE TABLE IF NOT EXISTS bu_login_attempts(key text PRIMARY KEY,attempts integer NOT NULL,started timestamptz NOT NULL DEFAULT now())")
  c.execute("INSERT INTO bu_rounds(title) SELECT 'Player Check-in 01' WHERE NOT EXISTS (SELECT 1 FROM bu_rounds)")
init()
STYLE="""*{box-sizing:border-box}body{margin:0;background:#f5f5f3;color:#171717;font:16px system-ui,sans-serif}header{background:#151515;color:white;padding:20px 5%;display:flex;align-items:center;gap:15px}header a{color:#fff} .logo{background:#ffd31b;color:#171717;font-weight:950;padding:12px;border-radius:10px}main{max-width:1050px;margin:auto;padding:24px 16px 60px}h1{font-size:clamp(26px,4vw,40px);letter-spacing:-1px;margin:12px 0}h2{font-size:22px;margin:12px 0}p{line-height:1.6}.muted{color:#666;font-size:14px}.panel{background:white;border:1px solid #ddd;border-radius:15px;padding:22px;margin:16px 0}.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:15px 0}a.btn,button{display:inline-block;border:0;border-radius:9px;background:#ffd31b;color:#171717;padding:12px 16px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}a.alt,button.alt{background:#eee;color:#222}a.active{background:#171717;color:#fff}label{display:block;font-weight:650;margin:15px 0 8px}input,select,textarea{display:block;width:100%;font:inherit;border:1px solid #c8c8c8;border-radius:8px;padding:11px;background:#fff}textarea{min-height:95px}input[type=radio]{width:auto;display:inline-block;accent-color:#171717}.scale{display:flex;flex-wrap:wrap;gap:6px}.scale label{font-weight:500;background:#f5f5f5;padding:8px 10px;border-radius:7px;margin:0}.question{border-bottom:1px solid #eee;padding:8px 0 18px}.stat{display:grid;grid-template-columns:1fr auto;gap:8px;margin:18px 0}.track{grid-column:1/-1;height:9px;border-radius:8px;background:#eee;overflow:hidden}.fill{height:100%;background:#eab900}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:center}.row>*{flex:1}.notice{background:#fff6c7;padding:12px;border-radius:9px}.answer{white-space:pre-wrap;overflow-wrap:anywhere}.status{font-size:12px;color:#555}.small{font-size:13px}a{color:#594700}form.inline{display:inline}header form{margin-left:auto}header button{padding:8px 12px}@media(max-width:600px){.panel{padding:15px}.row{display:block}.row>*{margin:8px 0}header{padding:15px}main{padding:16px 12px 40px}}"""
BASE="""<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BU Player Feedback Center</title><style>{{style}}</style><header><span class="logo">BU</span><div><strong>BANANA UNITED</strong><br><small>PLAYER FEEDBACK CENTER</small></div>{% if session.get('role') %}<form method="post" action="/logout"><input type="hidden" name="csrf" value="{{csrf}}"><button class="alt">Abmelden</button></form>{% endif %}</header><main>{% for msg in get_flashed_messages() %}<p class="notice">{{msg}}</p>{% endfor %}{{body}}</main></html>"""
def csrf():
 if 'csrf' not in session: session['csrf']=secrets.token_urlsafe(32)
 return session['csrf']
def page(t,**ctx):
 body=render_template_string(t,csrf=csrf(),Q=Q,**ctx)
 return render_template_string(BASE,style=Markup(STYLE),body=Markup(body),csrf=csrf())
@app.before_request
def protection():
 if request.method=='POST' and not hmac.compare_digest(session.get('csrf','!'),request.form.get('csrf','')): abort(403)
@app.after_request
def headers(r):
 r.headers['Cache-Control']='no-store'
 r.headers['Referrer-Policy']='no-referrer'
 r.headers['X-Content-Type-Options']='nosniff'
 r.headers['X-Frame-Options']='DENY'
 r.headers['Content-Security-Policy']="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
 return r
def admin():
 if session.get('role')!='admin': abort(403)
def player(c):
 if session.get('role')!='player': abort(403)
 p=c.execute('SELECT * FROM bu_players WHERE id=%s AND active AND version=%s',(session['pid'],session['version'])).fetchone()
 if not p: abort(403)
 return p
def sign(p): return hmac.new(app.secret_key.encode(),f"player:{p['id']}:{p['version']}".encode(),hashlib.sha256).hexdigest()
def link(p): return url_for('entry',pid=p['id'],sig=sign(p),_external=True,_scheme='https')
@app.get('/healthz')
def health(): return 'ok'
@app.get('/')
def home():
 if session.get('role')=='admin': return redirect('/admin')
 if session.get('role')=='player': return redirect('/player')
 return page('<h1>Dein Feedback zählt.</h1><div class="panel"><p>Spieler erhalten ihren persönlichen Link von der Vereinsleitung. Einzelantworten sind vertraulich und nur für dich und die Vereinsleitung sichtbar.</p><a class="btn alt" href="/login">Vereinsleitung – Login</a></div>')
@app.route('/login',methods=['GET','POST'])
def login():
 if request.method=='POST':
  key=hashlib.sha256((request.headers.get('X-Forwarded-For','').split(',')[-1].strip() or request.remote_addr or 'unknown').encode()).hexdigest()
  with db() as c:
   a=c.execute("INSERT INTO bu_login_attempts(key,attempts) VALUES(%s,1) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN bu_login_attempts.started<now()-interval '15 minutes' THEN 1 ELSE bu_login_attempts.attempts+1 END,started=CASE WHEN bu_login_attempts.started<now()-interval '15 minutes' THEN now() ELSE bu_login_attempts.started END RETURNING attempts",(key,)).fetchone()
   if a['attempts']>8: return page('<h1>Zu viele Loginversuche</h1><p>Bitte versuche es später erneut.</p>'),429
   if hmac.compare_digest(request.form.get('password','').encode(),ADMIN.encode()):
    c.execute('DELETE FROM bu_login_attempts WHERE key=%s',(key,))
    session.clear();session['role']='admin';return redirect('/admin')
  flash('Passwort nicht korrekt.')
 return page('<h1>Admin-Login</h1><div class="panel"><form method="post"><input type="hidden" name="csrf" value="{{csrf}}"><label>Passwort</label><input type="password" name="password" required autocomplete="current-password"><p><button>Anmelden</button></p></form></div>')
@app.post('/logout')
def logout():
 session.clear();return redirect('/')
@app.get('/p/<uuid:pid>/<sig>')
def entry(pid,sig):
 with db() as c: p=c.execute('SELECT * FROM bu_players WHERE id=%s AND active',(pid,)).fetchone()
 if not p or not hmac.compare_digest(sign(p),sig): abort(404)
 session.clear();session.update(role='player',pid=str(pid),version=p['version']);return redirect('/player')
@app.get('/player')
def player_home():
 with db() as c:
  p=player(c)
  rs=c.execute('SELECT r.*,x.answers,x.feedback,x.submitted FROM bu_rounds r LEFT JOIN bu_responses x ON x.round_id=r.id AND x.player_id=%s WHERE r.opened OR x.player_id IS NOT NULL ORDER BY r.id DESC',(p['id'],)).fetchall()
 return page("""<h1>Hallo {{p.name}}!</h1><p class="muted">Deine Antworten bleiben vertraulich. Nur die Vereinsleitung und du können sie sehen. Teamgrafiken enthalten keine Namen oder Freitextantworten.</p>{% for r in rs %}<div class="panel"><h2>{{r.title}}</h2>{% if r.answers is not none %}<p>✓ Ausgefüllt</p><details><summary>Eigene Antworten ansehen</summary>{% for k,q,t in Q %}<p><strong>{{q}}</strong><br><span class="answer">{{r.answers.get(k,'–')}}</span></p>{% endfor %}</details><h3>Feedback der Vereinsleitung</h3><p class="answer">{{r.feedback or 'Noch kein Feedback vorhanden.'}}</p>{% elif r.opened %}<a class="btn" href="/survey/{{r.id}}">Umfrage ausfüllen</a>{% endif %}</div>{% else %}<p>Aktuell ist keine Umfrage offen.</p>{% endfor %}""",p=p,rs=rs)
@app.route('/survey/<int:rid>',methods=['GET','POST'])
def survey(rid):
 with db() as c:
  p=player(c);r=c.execute('SELECT * FROM bu_rounds WHERE id=%s AND opened',(rid,)).fetchone()
  if not r: abort(404)
  if c.execute('SELECT 1 FROM bu_responses WHERE round_id=%s AND player_id=%s',(rid,p['id'])).fetchone(): return redirect('/player')
  if request.method=='POST':
   ans={}
   for k,q,t in Q:
    v=request.form.get(k,'').strip()
    if t=='rate':
     if v not in [str(i) for i in range(1,11)]: abort(400)
     v=int(v)
    elif t=='yes' and v not in ('Ja','Nein','Teilweise'): abort(400)
    elif t=='pressure' and v not in ('Zu niedrig','Genau richtig','Zu hoch'): abort(400)
    elif len(v)>2000: abort(400)
    ans[k]=v
   c.execute('INSERT INTO bu_responses(round_id,player_id,answers) SELECT id,%s,%s FROM bu_rounds WHERE id=%s AND opened ON CONFLICT DO NOTHING',(p['id'],Jsonb(ans),rid))
   flash('Danke für dein ehrliches Feedback.');return redirect('/player')
 return page("""<a href="/player">← Übersicht</a><h1>{{r.title}}</h1><p class="muted">1 = sehr unzufrieden / niedrig, 10 = sehr zufrieden / hoch. Freitext ist freiwillig. Deine Antworten werden nicht anderen Spielern angezeigt.</p><form method="post" class="panel"><input type="hidden" name="csrf" value="{{csrf}}">{% for k,q,t in Q %}<div class="question"><label>{{loop.index}}. {{q}}</label>{% if t=='rate' %}<div class="scale">{% for i in range(1,11) %}<label><input type="radio" name="{{k}}" value="{{i}}" required> {{i}}</label>{% endfor %}</div>{% elif t in ['yes','pressure'] %}<div class="scale">{% for v in (['Ja','Nein','Teilweise'] if t=='yes' else ['Zu niedrig','Genau richtig','Zu hoch']) %}<label><input type="radio" name="{{k}}" value="{{v}}" required> {{v}}</label>{% endfor %}</div>{% else %}<textarea name="{{k}}" maxlength="2000" placeholder="Freiwillig"></textarea>{% endif %}</div>{% endfor %}<p><button>Verbindlich absenden</button></p><small>Nach dem Absenden ist keine Änderung mehr möglich.</small></form>""",r=r)
def stats(rows):
 out=[]
 if len(rows)<5:return out
 for k,label in AGG:
  vals=[x['answers'].get(k) for x in rows if isinstance(x['answers'].get(k),int)]
  if len(vals)>=5:out.append((label,round(sum(vals)/len(vals),1)))
 return out
@app.get('/admin')
def dashboard():
 admin()
 with db() as c:
  players=c.execute('SELECT * FROM bu_players ORDER BY lower(name)').fetchall()
  rounds=c.execute('SELECT * FROM bu_rounds ORDER BY id DESC').fetchall()
  rid=request.args.get('round',type=int) or rounds[0]['id']
  r=next((x for x in rounds if x['id']==rid),None)
  if not r:abort(404)
  rows=c.execute('SELECT * FROM bu_responses WHERE round_id=%s',(rid,)).fetchall()
 selected=next((p for p in players if str(p['id'])==request.args.get('player')),None)
 lookup={str(x['player_id']):x for x in rows}
 return page("""<h1>Vereinsleitung</h1><div class="panel"><form method="get"><label>Umfragerunde</label><select name="round">{% for x in rounds %}<option value="{{x.id}}" {% if x.id==r.id %}selected{% endif %}>{{x.title}} · {{'Offen' if x.opened else 'Geschlossen'}}</option>{% endfor %}</select><p><button class="alt">Anzeigen</button></p></form><p>{{rows|length}} Antworten · {{active_count}} aktive Spieler</p><form class="inline" method="post" action="/admin/round/{{r.id}}/toggle"><input type="hidden" name="csrf" value="{{csrf}}"><button class="alt">{{'Runde schliessen' if r.opened else 'Runde öffnen'}}</button></form></div><div class="tabs"><a class="btn {{'active' if not selected else 'alt'}}" href="/admin?round={{r.id}}">Übersicht</a>{% for p in players %}<a class="btn {{'active' if selected and p.id==selected.id else 'alt'}}" href="/admin?round={{r.id}}&player={{p.id}}">{{p.name}} {{'✓' if p.id|string in lookup else '·'}}</a>{% endfor %}</div>{% if selected %}<div class="panel"><h2>{{selected.name}}</h2><label>Persönlicher Link – nur diesem Spieler senden</label><input readonly value="{{player_link}}"><form method="post" action="/admin/player/{{selected.id}}/rotate"><input type="hidden" name="csrf" value="{{csrf}}"><p><button class="alt">Zugangslink erneuern (alter wird ungültig)</button></p></form>{% set x=lookup.get(selected.id|string) %}{% if x %}<p>✓ Ausgefüllt am {{x.submitted.strftime('%d.%m.%Y')}}</p>{% for k,q,t in Q %}<div class="question"><strong>{{q}}</strong><p class="answer">{{x.answers.get(k,'–')}}{% if t=='rate' %} / 10{% endif %}</p></div>{% endfor %}<form method="post" action="/admin/feedback/{{r.id}}/{{selected.id}}"><input type="hidden" name="csrf" value="{{csrf}}"><label>Persönliches Feedback (nur für diesen Spieler)</label><textarea name="feedback" maxlength="10000">{{x.feedback}}</textarea><p><button>Feedback speichern</button></p></form>{% else %}<p>Für diese Runde noch keine Antwort.</p>{% endif %}</div>{% else %}<div class="panel"><h2>Anonymisierte Teamzufriedenheit</h2><p class="muted">Nur gerundete Teammittelwerte; keine Namen, keine Freitexte. Freigabe ab fünf Antworten.</p>{% if averages %}{% for label,v in averages %}<div class="stat"><strong>{{label}}</strong><span>{{v}} / 10</span><div class="track"><div class="fill" style="width:{{v*10}}%"></div></div></div>{% endfor %}<a class="btn" href="/admin/graphic/{{r.id}}">Teamgrafik als PNG herunterladen</a>{% if r.opened %}<p class="muted">Empfehlung: Erst nach Ende der Runde teilen, damit Zwischenstände keine Rückschlüsse auf Einzelne zulassen.</p>{% endif %}{% else %}<p>Mindestens fünf Antworten erforderlich.</p>{% endif %}</div>{% endif %}<div class="panel"><h2>Spieler hinzufügen</h2><form method="post" action="/admin/player"><input type="hidden" name="csrf" value="{{csrf}}"><label>Spielername</label><input name="name" maxlength="80" required><p><button>Spieler erstellen</button></p></form></div><div class="panel"><h2>Neue Umfragerunde</h2><form method="post" action="/admin/round"><input type="hidden" name="csrf" value="{{csrf}}"><label>Titel</label><input name="title" maxlength="120" required placeholder="Player Check-in 02"><p><button>Runde erstellen</button></p></form></div>""",players=players,rounds=rounds,r=r,rows=rows,selected=selected,lookup=lookup,player_link=link(selected) if selected else '',averages=stats(rows),active_count=sum(p['active'] for p in players))
@app.post('/admin/player')
def create_player():
 admin();name=request.form.get('name','').strip()
 if not 1<=len(name)<=80:abort(400)
 pid=uuid.uuid4()
 with db() as c:c.execute('INSERT INTO bu_players(id,name) VALUES(%s,%s)',(pid,name))
 return redirect(url_for('dashboard',player=str(pid)))
@app.post('/admin/player/<uuid:pid>/rotate')
def rotate(pid):
 admin()
 with db() as c:c.execute('UPDATE bu_players SET version=version+1 WHERE id=%s',(pid,))
 flash('Alter Zugangslink und bestehende Spielersitzungen sind ungültig.')
 return redirect(url_for('dashboard',player=str(pid)))
@app.post('/admin/round')
def create_round():
 admin();title=request.form.get('title','').strip()
 if not 1<=len(title)<=120:abort(400)
 with db() as c:r=c.execute('INSERT INTO bu_rounds(title) VALUES(%s) RETURNING id',(title,)).fetchone()
 return redirect(url_for('dashboard',round=r['id']))
@app.post('/admin/round/<int:rid>/toggle')
def toggle(rid):
 admin()
 with db() as c:c.execute('UPDATE bu_rounds SET opened=NOT opened WHERE id=%s',(rid,))
 return redirect(url_for('dashboard',round=rid))
@app.post('/admin/feedback/<int:rid>/<uuid:pid>')
def feedback(rid,pid):
 admin();v=request.form.get('feedback','').strip()
 if len(v)>10000:abort(400)
 with db() as c:c.execute('UPDATE bu_responses SET feedback=%s WHERE round_id=%s AND player_id=%s',(v,rid,pid))
 flash('Feedback gespeichert.');return redirect(url_for('dashboard',round=rid,player=str(pid)))
@app.get('/admin/graphic/<int:rid>')
def graphic(rid):
 admin()
 with db() as c:
  r=c.execute('SELECT * FROM bu_rounds WHERE id=%s',(rid,)).fetchone()
  rows=c.execute('SELECT answers FROM bu_responses WHERE round_id=%s',(rid,)).fetchall()
 av=stats(rows)
 if not r or not av:abort(404)
 im=Image.new('RGB',(1080,1350),'#f7f7f4');d=ImageDraw.Draw(im)
 def font(n,b=False):
  try:return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
  except OSError:return ImageFont.load_default(size=n)
 d.rectangle((0,0,1080,230),fill='#151515')
 d.rounded_rectangle((60,50,156,146),radius=15,fill='#ffd31b')
 d.text((81,77),'BU',font=font(36,True),fill='#151515')
 d.text((180,54),'BANANA UNITED',font=font(33,True),fill='white')
 d.text((180,105),'PLAYER CHECK-IN',font=font(27),fill='#ffd31b')
 d.text((60,164),'TEAMZUFRIEDENHEIT',font=font(37,True),fill='white')
 d.text((60,264),'Anonymisierte Teamauswertung · Skala 1–10',font=font(27),fill='#555555')
 for i,(label,v) in enumerate(av):
  y=330+i*87
  d.text((60,y),label,font=font(29,True),fill='#151515')
  d.text((1020,y),f'{v:.1f} / 10'.replace('.',','),font=font(29,True),fill='#151515',anchor='ra')
  d.rounded_rectangle((60,y+42,1020,y+57),radius=7,fill='#dededb')
  d.rounded_rectangle((60,y+42,60+int(960*v/10),y+57),radius=7,fill='#eab900')
 d.text((60,1255),'Nur Teamdurchschnitte. Keine Einzelantworten.',font=font(24),fill='#555555')
 d.text((60,1292),f'Umfragerunde {rid}',font=font(23),fill='#555555')
 out=io.BytesIO();im.save(out,format='PNG');out.seek(0)
 return send_file(out,mimetype='image/png',as_attachment=True,download_name=f'BU-Teamzufriedenheit-{rid}.png')
