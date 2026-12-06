'use strict';
let state=null, page='overview', filter='alle', modal=null, allClubs=null, busy=false;
const API='/api';
const root=document.getElementById('app'), modalRoot=document.getElementById('modal-root');
const htmlEscape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const h=htmlEscape;
const $=(sel,el=document)=>el.querySelector(sel);
const formatTypes={knockout:'Direktes K.-o.',league:'Liga',league_ko:'Liga + K.-o.'};
const getClub=id=>state.clubs.find(c=>c.id===id)||((state.me.club||{}).id===id?state.me.club:null);
const clubName=id=>id?(getClub(id)?.name||'Unbekannter Verein'):'Noch offen';
const badge=badgeTeamV2;
const playable=m=>!!(m.home_id&&m.away_id);
const scored=m=>m.home_score!==null&&m.away_score!==null;
const canScore=m=>playable(m)&&(state.me.admin||(state.me.club&&[m.home_id,m.away_id].includes(state.me.club.id)&&!scored(m)));
const miniStatus=()=>!state.generated?'IN VORBEREITUNG':state.matches.filter(m=>m.home_id&&m.away_id).every(scored)?'ERGEBNISSE VOLLSTÄNDIG':'TURNIER LÄUFT';
const activeClub=()=>!!(state.me.club&&state.clubs.some(c=>c.id===state.me.club.id));
const iconButton=(action,text,klass='btn-ghost')=>`<button class="btn btn-sm ${klass}" data-action="${action}">${text}</button>`;
function nav(){
 const tabs=[['overview','HOME'],['bracket','TURNIERBAUM'],['fixtures','SPIELPLAN'],['clubs','TEAMS']];
 if(state.me.admin)tabs.push(['admin','VERWALTUNG']);
 return `<header class="top"><div class="shell top-inner"><a class="brand" href="#" data-action="nav" data-page="overview"><img class="brand-logo" src="/static/banana-cup-crest-mini.webp" alt="Banana Cup Wappen"><div><div class="brand-name">BANANA <span>CUP</span></div><span class="brand-sub">BY BANANA UNITED <em>·</em> EA FC</span></div></a><nav class="nav" aria-label="Hauptnavigation">${tabs.map(([id,t])=>`<button class="nav-btn ${page===id?'active':''}" data-action="nav" data-page="${id}">${t}</button>`).join('')}</nav><div class="top-actions">${state.me.admin?`<button class="btn btn-outline btn-sm" data-action="nav" data-page="admin">TURNIERLEITUNG</button><button class="btn btn-ghost btn-sm" data-action="logout">ABMELDEN</button>`:state.me.club?`<button class="btn btn-outline btn-sm" data-action="profile">${h(state.me.club.name)} ↗</button>`:`<button class="btn btn-ghost btn-sm" data-action="login">LOGIN</button>${state.clubs.length<8?`<button class="btn btn-yellow btn-sm" data-action="register">JETZT ANMELDEN</button>`:`<span class="pill">8/8 TEAMS · VOLL</span>`}`}</div></div></header>`;
}
function hero(){return `<section class="hero" aria-label="Banana Cup – offizielles Turnier"><div class="hero-skyline"><i class="floodlight light-left"></i><i class="floodlight light-right"></i><i class="stadium-crowd"></i></div><div class="hero-grid"><div class="hero-main"><div class="hero-eyebrow"><span class="hero-live-dot"></span>BANANA UNITED PRÄSENTIERT <span class="hero-issue">EAFC · COMMUNITY CUP</span></div><h1 class="heading hero-title"><span>BANANA</span><strong>CUP</strong></h1><p class="hero-tagline">DAS EAFC / FUSSBALL-TURNIER<br>DER BANANA UNITED COMMUNITY</p><p class="hero-description">Acht Teams. Ein K.-o.-System. Ein Sieger. Alle Begegnungen, Ergebnisse und der Weg ins Finale an einem Ort.</p><div class="hero-buttons"><button class="btn btn-yellow btn-hero" data-action="nav" data-page="bracket"><span class="btn-symbol">♛</span> TURNIERBAUM <span class="icon-arrow">↗</span></button><button class="btn btn-outline btn-hero" data-action="nav" data-page="fixtures"><span class="btn-symbol">▦</span> SPIELPLAN</button></div><div class="hero-mini-info"><span>◉ ${h(miniStatus())}</span><span>01 CUP</span><span>08 TEAMS</span><span>01 SIEGER</span></div></div><div class="hero-logo-wrap"><span class="hero-glow"></span><img class="hero-crest" src="/static/banana-cup-crest.webp" alt="Banana Cup – Banane mit Pixelbrille, Krone und Pokal"></div></div><div class="hero-feature-strip"><div><span class="feature-icon">▦</span><span><strong>8 TEAMS</strong><small>1 TURNIER</small></span></div><div><span class="feature-icon">✦</span><span><strong>EA FC</strong><small>COMMUNITY CUP</small></span></div><div><span class="feature-icon">🏆</span><span><strong>K.-O.-SYSTEM</strong><small>VIERTEL · HALB · FINALE</small></span></div><div><span class="feature-icon">♛</span><span><strong>1 SIEGER</strong><small>BANANA CUP CHAMPION</small></span></div></div></section>`}
function summaryStats(){const games=state.matches;return `<div class="stats"><div class="stat"><span>Teams · maximal 8</span><b>${state.clubs.length.toString().padStart(2,'0')}</b></div><div class="stat"><span>Spiele im Cup</span><b>${games.length.toString().padStart(2,'0')}</b></div><div class="stat"><span>Gespielte Partien</span><b>${games.filter(scored).length.toString().padStart(2,'0')}</b></div><div class="stat"><span>Offene Begegnungen</span><b>${games.filter(g=>!scored(g)).length.toString().padStart(2,'0')}</b></div></div>`}
function sectionHead(kicker,title,extra=''){return `<div class="section-bar"><div><div class="section-kicker">${kicker}</div><h2 class="section-title">${title}</h2></div>${extra}</div>`}
function noData(title='Noch keine Begegnungen',desc='Sobald die Turnierleitung den Spielplan generiert, erscheinen hier alle Partien.'){return `<div class="empty"><div class="empty-art">00—00</div><h4>${title}</h4><p>${desc}</p></div>`}
function matchHtml(m){return `<div class="match"><div class="match-info"><div class="day">${h(m.label || (m.stage==='ko'?'K.-o.-Phase':'Spieltag '+m.round_no))}</div><div class="time">${h(m.kickoff||'Termin offen')}</div></div><div class="match-teams"><div class="team-side">${badge(m.home_id)}<span class="team-name">${h(clubName(m.home_id))}</span></div><div class="score ${scored(m)?'':'empty'}">${scored(m)?m.home_score+' : '+m.away_score:'VS'}</div><div class="team-side away"><span class="team-name">${h(clubName(m.away_id))}</span>${badge(m.away_id)}</div></div><div class="match-actions">${canScore(m)?`<button class="btn btn-sm ${scored(m)?'btn-ghost':'btn-outline'}" data-action="score" data-id="${m.id}">${scored(m)?'Ändern':'Resultat +'}</button>`:''}${state.me.admin?`<button class="btn btn-sm btn-ghost" data-action="kickoff" data-id="${m.id}" title="Termin festlegen">◷</button>`:''}</div></div>`}
function matchesPanel(title,games,link=false){return `<div class="panel"><div class="panel-title"><h3>${title}</h3>${link?`<button class="section-link" data-action="nav" data-page="fixtures">ALLE SPIELE ↗</button>`:`<span class="panel-tag">${games.length} PARTIEN</span>`}</div>${games.length?games.map(matchHtml).join(''):noData()}</div>`}
function standingsTable(rows,qualifiers=0){return `<div class="table-scroll"><table class="stand-table"><thead><tr><th>#</th><th>Verein</th><th>SP</th><th>S</th><th>U</th><th>N</th><th>TD</th><th>PKT</th></tr></thead><tbody>${rows.map(r=>`<tr class="${r.rank<=qualifiers?'hi':''}"><td class="rank ${r.rank<=qualifiers?'qualify':''}">${r.rank}</td><td><div class="club-column">${badge(r.id)}<span>${h(r.name)}</span></div></td><td>${r.played}</td><td>${r.wins}</td><td>${r.draws}</td><td>${r.losses}</td><td>${r.gd>0?'+':''}${r.gd}</td><td class="points">${r.points}</td></tr>`).join('')}</tbody></table></div>`}
function standingsPanel(name,rows,qualifiers=0){return `<div class="panel"><div class="panel-title"><h3>${h(name)}</h3><span class="panel-tag">${rows.length} VEREINE</span></div>${standingsTable(rows,qualifiers)}</div>`}
function overview(){
 const next=state.matches.filter(m=>!scored(m)&&playable(m)).slice(0,4),prev=state.matches.filter(scored).slice().reverse().slice(0,4);
 return `${hero()}${summaryStats()}${bracketBoard(true)}<section class="section">${sectionHead('02 / MATCHCENTER','SPIELPLAN & RESULTATE',`<button class="section-link" data-action="nav" data-page="fixtures">ALLE BEGEGNUNGEN ↗</button>`)}<div class="two-col"><div class="stack">${matchesPanel('NÄCHSTE SPIELE',next,true)}${prev.length?matchesPanel('LETZTE ERGEBNISSE',prev):''}</div><div class="stack"><div class="panel info-panel"><div class="panel-title"><h3>SO FUNKTIONIERT DER CUP</h3><span class="panel-tag">FAIR PLAY</span></div><div class="info-steps"><div><b>01</b><span>8 Vereine melden sich mit ihrem Vereinsnamen und Passwort an.</span></div><div><b>02</b><span>Die Turnierleitung lost die vier Viertelfinals aus.</span></div><div><b>03</b><span>Ergebnisse eintragen – die Sieger ziehen automatisch weiter.</span></div><div><b>04</b><span>Ein Finale entscheidet über den Banana Cup Champion.</span></div></div></div><div class="notice"><strong>FAIR PLAY:</strong> EA-FC-Community-Turnier von Banana United. Teamkader sind freiwillig, Resultate lassen sich nach der Partie direkt melden.</div></div></div></section>`;
}
function fixture(){let games=state.matches;let choices=[['alle','Alle Spiele'],['offen','Offen'],['gespielt','Gespielt']];if(state.cup.format==='groups')choices.push(['gruppen','Gruppen'],['ko','K.-o.']);const visible=games.filter(m=>(filter==='offen'?!scored(m):filter==='gespielt'?scored(m):filter==='gruppen'?m.stage==='group':filter==='ko'?m.stage==='ko':true));let grouped={};visible.forEach(m=>{let key=m.stage==='ko'?m.label+' · Runde '+m.round_no:(m.stage==='group'?'Gruppe '+String.fromCharCode(64+m.group_no)+' · ':'')+'Spieltag '+m.round_no;(grouped[key]??=[]).push(m)});return `<section class="section">${sectionHead('02 / Die Begegnungen','Spielplan',`<span class="pill">${games.length} MATCHES</span>`)}<div class="notice">Alle Ergebnisse erscheinen nach der Eingabe direkt im K.-o.-Baum. <strong>Dein Team spielt mit?</strong> Nach dem Login kannst du die eigenen Resultate eintragen.</div><div class="filter-row">${choices.map(([id,t])=>`<button class="filter ${filter===id?'active':''}" data-action="filter" data-id="${id}">${t}</button>`).join('')}</div>${Object.keys(grouped).length?Object.entries(grouped).map(([label,ms])=>`<div class="group-header"><span>${h(label)}</span><span class="group-tag">${ms.length} SPIELE</span></div>${matchesPanel(label,ms)}`).join(''):`<div class="panel">${noData(visible.length?'Keine Spiele':'Keine passenden Spiele','Hier werden die Partien angezeigt, sobald der Spielplan bereitsteht bzw. der Filter geändert wird.')}</div>`}</section>`}
function tablesPage(){let entries=Object.entries(state.tables);return `<section class="section">${sectionHead('03 / Der Stand','Tabellen')}<div class="notice"><strong>Wertung:</strong> Sieg = 3 Punkte, Unentschieden = 1 Punkt. Bei Punktgleichheit entscheiden zuerst Tordifferenz, dann erzielte Tore und anschliessend der Vereinsname. ${state.cup.format==='groups'?'Die gelb markierten Ränge qualifizieren sich für die K.-o.-Phase.':''}</div><div class="section" style="margin-top:22px">${entries.length?`<div class="group-block ${entries.length===1?'single':''}">${entries.map(([label,rows])=>standingsPanel(label,rows,state.cup.format==='groups'?state.cup.qualifiers:0)).join('')}</div>`:`<div class="panel">${noData(state.cup.format==='knockout'?'Keine Tabelle im K.-o.-Modus':'Noch keine Tabellen','Die Tabelle entsteht automatisch aus den Spielpaarungen. Im reinen K.-o.-Modus gibt es stattdessen den Turnierbaum.')}</div>`}</div></section>`}
function bracketBoard(compact=false){
 const ms=state.matches.filter(m=>m.stage==='ko'),byRound=new Map();
 for(const m of ms){const list=byRound.get(m.round_no)||[];list.push(m);byRound.set(m.round_no,list)}
 for(const list of byRound.values())list.sort((a,b)=>a.slot-b.slot);
 const labels=[['VIERTELFINALE','8 TEAMS'],['HALBFINALE','4 TEAMS'],['FINALE','2 TEAMS']];
 function pair(m,round,pos){
   function line(which){const id=m?.[which+'_id']||null;let name=id?clubName(id):(round===1?'TEAM '+String.fromCharCode(65+(pos*2+(which==='away'?1:0))):round===2?'SIEGER VF '+(pos*2+(which==='away'?2:1)):'SIEGER HF '+(which==='away'?'2':'1'));
   const win=m?.winner_id===id&&id;const number=m&&scored(m)?String(m[which+'_score']):'–';
   return `<div class="bracket-team ${win?'winner':''}"><span class="bracket-shield">${win?'★':'♢'}</span><span class="bracket-team-name">${h(name)}</span><span class="bracket-score">${h(number)}</span></div>`;
   }
   return `<div class="bracket-match ${m&&scored(m)?'done':''}"><div class="bracket-match-label">MATCH ${round===1?pos+1:round===2?pos+5:7}</div>${line('home')}${line('away')}${m&&canScore(m)?`<button class="bracket-edit" data-action="score" data-id="${m.id}">${scored(m)?'RESULTAT ÄNDERN':'ERGEBNIS MELDEN'} ↗</button>`:''}</div>`;
 }
 const columns=labels.map(([title,sub],r)=>{
  const count=4/(2**r),games=byRound.get(r+1)||[];
  return `<div class="bracket-stage bracket-stage-${r+1}"><div class="bracket-stage-heading"><span>${title}</span><small>${sub}</small></div><div class="bracket-stage-matches">${Array.from({length:count},(_,i)=>pair(games[i],r+1,i)).join('')}</div></div>`;
 }).join('');
 const final=byRound.get(3)?.[0],champ=final?.winner_id?clubName(final.winner_id):'BANANA CUP';
 return `<section class="bracket-section ${compact?'bracket-home':''}"><div class="section-bar bracket-section-head"><div><div class="section-kicker">DER WEG ZUM TITEL · 8ER K.-O.-MODUS</div><h2 class="section-title">TURNIER<span class="yellow">BAUM</span></h2></div><span class="pill"><span class="pulse"></span>${h(miniStatus())}</span></div><div class="bracket-board"><div class="board-topline"><span>⚡ ROAD TO THE FINAL</span><span>VIERTELFINALE → HALBFINALE → FINALE</span></div><div class="bracket-scroll"><div class="bracket-track">${columns}</div></div><div class="bracket-champion"><span class="champion-icon">🏆</span><div><small>${final?.winner_id?'UNSER CHAMPION':'DAS GROSSE ZIEL'}</small><strong>${h(champ)}</strong></div><button class="btn btn-yellow btn-sm" data-action="nav" data-page="fixtures">ZUM SPIELPLAN ↗</button></div></div>${!state.generated?`<div class="bracket-notice"><span class="notice-icon">★</span><span><strong>${state.clubs.length}/8 Teams angemeldet.</strong> Der offizielle Turnierbaum wird nach Anmeldung aller acht Teams ausgelost. Die Namen oben sind bis dahin Platzhalter.</span>${state.clubs.length<8&&!state.me.logged_in?`<button class="btn btn-outline btn-sm" data-action="register">TEAM ANMELDEN</button>`:''}</div>`:''}</section>`;
}
function koCard(m){const winner=m.winner_id;return `<div class="bracket-game"><div class="brow ${winner===m.home_id&&winner?'win':''}"><span>${h(clubName(m.home_id))}</span><span class="bscore">${scored(m)?m.home_score:'–'}</span></div><div class="brow ${winner===m.away_id&&winner?'win':''}"><span>${h(clubName(m.away_id))}</span><span class="bscore">${scored(m)?m.away_score:'–'}</span></div>${canScore(m)?`<button class="bedit" data-action="score" data-id="${m.id}">${scored(m)?'RESULTAT ÄNDERN':'RESULTAT MELDEN'} ↗</button>`:''}</div>`}
function bracketPage(){return `${bracketBoard(false)}<section class="section">${sectionHead('ALLE ENTSCHEIDUNGEN','ROAD TO THE FINAL')}<div class="notice"><strong>Wichtig:</strong> Die Sieger rücken automatisch in die nächste Runde vor. Bei einem Unentschieden wird der Sieger nach Penaltyschiessen ausgewählt. Ergebnisänderungen sind nur für beteiligte Teams oder die Turnierleitung möglich.</div></section>`}
function clubsPage(){return `<section class="section">${sectionHead('05 / Die Teilnehmer','Vereinsprofile',`<span class="pill">${state.clubs.length} TEAMS</span>`)}<div class="clubs-grid">${state.clubs.map(c=>`<div class="club-card" style="--accent:${h(c.color)}"><div class="club-top">${badge(c.id,true)}<div><h3>${h(c.name)}</h3><p>${h(c.tag||'EA FC • CLUB')}</p></div></div><div class="club-bottom"><span>${c.players.length} SPIELER ERFASST <span class="muted">(OPTIONAL)</span></span><button class="section-link" data-action="club" data-id="${c.id}">PROFIL ↗</button></div></div>`).join('')||`<div class="panel">${noData('Noch keine Vereine','Der erste Verein kann sich jetzt ohne E-Mail registrieren.')}</div>`}</div></section>`}
function adminPage(){if(!state.me.admin)return overview();let generated=state.generated;const count=state.clubs.length;return `<section class="section">${sectionHead('06 / Organisator','Cup verwalten')}<div class="admin-grid"><div class="panel admin-control"><h3>Turnier konfigurieren</h3><p>Ein aktiver Cup. Name und Format gelten für die aktuelle Veranstaltung.</p><form data-form="cup"><div class="field"><label>Cup-Name</label><input name="name" required maxlength="90" value="${h(state.cup.name)}" ${generated?'disabled':''}></div><div class="notice" style="margin-top:20px"><strong>Fester Modus:</strong> 8 Teams · Viertelfinale · Halbfinale · Finale. Andere Turnierarten sind deaktiviert.</div><input type="hidden" name="format" value="knockout"><input type="hidden" name="group_count" value="2"><input type="hidden" name="qualifiers" value="2"><div class="modal-footer" style="justify-content:flex-start;margin-top:22px"><button class="btn btn-ghost" type="submit" ${generated?'disabled':''}>ÄNDERUNGEN SPEICHERN</button></div></form></div><div class="panel admin-control"><h3>Turnier starten</h3><p>Genau acht Teams melden sich an. Sobald alle acht Plätze belegt sind, kannst du die sieben Begegnungen generieren.</p><div class="notice"><strong>${count} / 8 Teams</strong> angemeldet · ${state.generated?'Spielplan erstellt':'Wartet auf Spielplan'}</div><div style="margin-top:18px;display:flex;flex-direction:column;gap:10px">${!generated?`<button class="btn btn-yellow" data-action="generate" ${count!==8?'disabled title="Genau 8 Teams erforderlich"':''}>8ER K.-O.-BAUM GENERIEREN ↗</button><button class="btn btn-ghost" data-action="registration">${state.cup.status==='anmeldung'?'ANMELDUNG SCHLIESSEN':'ANMELDUNG ÖFFNEN'}</button>`:`<span class="success-msg">✓ Der Cup ist gestartet. Resultate werden sofort ausgewertet.</span>`}${state.can_start_ko?`<button class="btn btn-yellow" data-action="start-ko">K.-O.-PHASE STARTEN ↗</button><div class="helper">Erst möglich, sobald alle Gruppenspiele beendet sind.</div>`:''}<button class="btn btn-ghost" data-action="manage-clubs">VEREINE VERWALTEN ↗</button></div></div><div class="panel admin-control wide"><h3>Spieltermine</h3><p>Optional: Für jede Begegnung kannst du eine Uhrzeit oder einen Hinweis eingeben. Die Ergebnisse können Admin und beteiligte Vereine bearbeiten.</p>${state.matches.length?state.matches.slice(0,14).map(m=>`<div class="admin-player"><div><strong>${h(clubName(m.home_id))} – ${h(clubName(m.away_id))}</strong><div><small>${h(m.label)} · ${h(m.kickoff||'Noch kein Termin')}</small></div></div><button class="btn btn-sm btn-ghost" data-action="kickoff" data-id="${m.id}">TERMIN</button></div>`).join('')+ (state.matches.length>14?`<div class="helper">Weitere ${state.matches.length-14} Spiele können im Spielplan geöffnet werden.</div>`:''):`<div class="helper">Noch keine Begegnungen vorhanden.</div>`}</div><div class="panel admin-control wide danger"><h3>Neuen Cup beginnen</h3><p>Ersetzt den aktuellen Cup vollständig. Alte Resultate und Spielpläne verschwinden aus der Plattform. Bestehende Vereinsaccounts bleiben erhalten und können sich für den neuen Cup anmelden.</p><button class="btn btn-red" data-action="new-cup">NEUEN CUP ERSTELLEN</button></div></div></section>`}
function footer(){return `<footer class="footer"><span><b>BANANA UNITED</b> / CUP CENTRAL</span><span>ONE CUP. ONE COMMUNITY. © ${new Date().getFullYear()}</span><span>EA FC COMMUNITY TOOL • UNOFFICIAL</span></footer>`}
function render(){if(!state)return;root.innerHTML=nav()+`<main class="shell">`+(page==='overview'?overview():page==='fixtures'?fixture():page==='bracket'?bracketPage():page==='clubs'?clubsPage():adminPage())+footer()+`</main>`;renderModal()}
function modalTemplate(title,body,wide=false,kicker='CUP CENTRAL'){return `<div class="modal-shade" data-action="close-shade"><div class="modal ${wide?'wide':''}" role="dialog" aria-modal="true"><div class="modal-head"><div><div class="section-kicker">${kicker}</div><h2>${title}</h2></div><button class="btn btn-sm btn-icon btn-ghost" data-action="close-modal" aria-label="Schliessen">✕</button></div><div class="modal-body">${body}</div></div></div>`}
function authForm(type){if(type==='login')return modalTemplate('Vereinslogin',`<p class="modal-help">Melde dich mit dem Vereinsnamen und dem gemeinsamen Team-Passwort an. Keine E-Mail erforderlich.</p><form data-form="login"><div class="field"><label>Vereinsname</label><input name="name" required autocomplete="username" placeholder="Dein Verein"></div><div class="field"><label>Passwort</label><input name="password" required type="password" autocomplete="current-password" placeholder="Dein Passwort"></div><button class="btn btn-yellow" style="width:100%" type="submit">JETZT ANMELDEN ↗</button></form><p class="helper">Noch keinen Verein? <button class="section-link" data-action="register">Jetzt registrieren</button> · <button class="section-link" data-action="admin-login">Turnierleitung</button></p>`);
if(type==='register')return modalTemplate('Verein anmelden',`<p class="modal-help">In weniger als einer Minute dabei. Ein Vereinsname und ein selbst gewähltes Passwort reichen völlig aus. Dein ganzes Team kann diesen Login verwenden.</p><form data-form="register"><div class="field"><label>Vereinsname</label><input name="name" minlength="3" maxlength="55" required autocomplete="organization" placeholder="z. B. Banana United"></div><div class="field"><label>Gemeinsames Passwort</label><input name="password" minlength="6" maxlength="128" required type="password" autocomplete="new-password" placeholder="Mindestens 6 Zeichen"><small>Teile das Passwort nur mit vertrauenswürdigen Teammitgliedern.</small></div><button class="btn btn-yellow" style="width:100%" type="submit">VEREIN ERSTELLEN ↗</button></form><p class="helper">Bereits registriert? <button class="section-link" data-action="login">Zum Login</button></p>`);
return modalTemplate('Admin-Login',`<p class="modal-help">Nur für die Turnierleitung. Das Admin-Passwort wird beim Betrieb der Website eingerichtet.</p><form data-form="admin-login"><div class="field"><label>Admin-Passwort</label><input name="password" type="password" required autocomplete="current-password" placeholder="Administrationspasswort"></div><button class="btn btn-yellow" style="width:100%" type="submit">VERWALTUNG ÖFFNEN ↗</button></form><p class="helper"><button class="section-link" data-action="login">← Zum Vereinslogin</button></p>`)}
function scoreForm(m){let tie=scored(m)&&m.home_score===m.away_score,ko=m.stage==='ko';return modalTemplate('Resultat eintragen',`<p class="modal-help">${h(m.label)}${m.kickoff?' · '+h(m.kickoff):''}. Nach dem Speichern wird der K.-o.-Baum automatisch aktualisiert.</p><form data-form="score" data-id="${m.id}"><div class="modal-split"><div class="field"><label>${h(clubName(m.home_id))}</label><input type="number" min="0" max="99" inputmode="numeric" name="home_score" required value="${m.home_score??''}" placeholder="0"></div><div class="modal-vs">:</div><div class="field"><label>${h(clubName(m.away_id))}</label><input type="number" min="0" max="99" inputmode="numeric" name="away_score" required value="${m.away_score??''}" placeholder="0"></div></div>${ko?`<div class="field"><label>Sieger nach Penaltyschiessen (nur bei Gleichstand)</label><select name="winner_id"><option value="">Bei regulärem Sieg nicht erforderlich</option><option value="${m.home_id}" ${m.winner_id===m.home_id&&tie?'selected':''}>${h(clubName(m.home_id))}</option><option value="${m.away_id}" ${m.winner_id===m.away_id&&tie?'selected':''}>${h(clubName(m.away_id))}</option></select></div>`:''}<div class="modal-footer"><button class="btn btn-ghost" type="button" data-action="close-modal">ABBRECHEN</button>${scored(m)?`<button class="btn btn-red" data-action="clear-score" data-id="${m.id}" type="button">LÖSCHEN</button>`:''}<button class="btn btn-yellow" type="submit">RESULTAT SPEICHERN</button></div></form>${ko?`<p class="helper">Achtung: Wird ein K.-o.-Sieger nachträglich geändert, werden abhängige Resultate späterer Runden zurückgesetzt.</p>`:''}`)}
function clubModal(c){let mine=state.me.club&&c.id===state.me.club.id;return modalTemplate(h(c.name),`<div style="display:flex;align-items:center;gap:17px;margin-bottom:23px">${badge(c.id,true)}<div><div class="tiny yellow">VEREINSPROFIL</div><div class="muted" style="font-size:12px">${h(c.tag||'EA FC / Pro Clubs')} · ${c.players.length} Spieler</div></div></div>${c.players.length?`<div class="field"><label>Freiwilliger Kader</label><div class="panel panel-pad" style="padding:12px 17px">${c.players.map((p,i)=>`<div class="admin-player"><strong>${h(p)}</strong><small>#${i+1}</small></div>`).join('')}</div></div>`:`<div class="notice">Für diesen Verein ist noch kein Kader hinterlegt. Das ist völlig in Ordnung – die Teilnahme funktioniert auch ohne Spielerlisten.</div>`}${mine?`<div class="modal-footer"><button class="btn btn-yellow" data-action="profile">PROFIL BEARBEITEN</button></div>`:''}`)}
function profileModal(){const c=state.me.club;if(!c)return '';return modalTemplate('Mein Verein',`<p class="modal-help">Dein Vereinsname ist der Loginname. Du kannst hier Kurzname, Akzentfarbe und optional die Spieler hinterlegen. Eine Spielerregistrierung ist nicht nötig.</p><form data-form="profile"><div class="field"><label>Vereinsname (Login)</label><input value="${h(c.name)}" disabled></div><div class="form-row"><div class="field"><label>Kurzname / Kürzel</label><input name="tag" maxlength="12" value="${h(c.tag||'')}" placeholder="z. B. BU"></div><div class="field"><label>Vereinsfarbe</label><input name="color" type="color" value="${h(c.color)}" style="height:48px;padding:6px"></div></div><div class="field"><label>Spieler (freiwillig, einer pro Zeile)</label><textarea name="players" placeholder="Keine Pflicht. Ein Spieler pro Zeile.">${h(c.players.join('\n'))}</textarea></div><div class="modal-footer"><button class="btn btn-ghost" type="button" data-action="logout">LOGOUT</button><button class="btn btn-yellow" type="submit">PROFIL SPEICHERN</button></div></form>${!activeClub()&&state.cup.status==='anmeldung'?`<div style="margin-top:15px"><button class="btn btn-outline" data-action="join">FÜR AKTUELLEN CUP ANMELDEN</button></div>`:''}`)}
function kickoffModal(m){return modalTemplate('Spieltermin',`<p class="modal-help">${h(clubName(m.home_id))} – ${h(clubName(m.away_id))}</p><form data-form="kickoff" data-id="${m.id}"><div class="field"><label>Termin oder Hinweis</label><input name="kickoff" maxlength="45" value="${h(m.kickoff||'')}" placeholder="z. B. Samstag, 20:30 Uhr"><small>Freiwillige Angabe, frei formatierbar.</small></div><div class="modal-footer"><button class="btn btn-yellow" type="submit">TERMIN SPEICHERN</button></div></form>`)}
function resetModal(){return modalTemplate('Neuer Cup',`<p class="modal-help">Damit wird der aktuelle Cup <strong>komplett ersetzt</strong>. Alle bisherigen Resultate, Gruppentabellen, Turnierbäume und Teilnahmezuordnungen werden gelöscht. Die Vereins-Logins bleiben erhalten.</p><form data-form="reset"><div class="field"><label>Name des neuen Cups</label><input name="name" maxlength="90" required value="BANANA UNITED OPEN CUP"></div><div class="notice">Fester Turniermodus: 8 Teams im K.-o.-System (Viertelfinale, Halbfinale, Finale).</div><input type="hidden" name="format" value="knockout"><input type="hidden" name="group_count" value="2"><input type="hidden" name="qualifiers" value="2"><div class="field" style="margin-top:18px"><label>Bestätigung: NEUER CUP eintippen</label><input name="confirm" placeholder="NEUER CUP" required></div><div class="modal-footer"><button class="btn btn-ghost" type="button" data-action="close-modal">ABBRECHEN</button><button class="btn btn-red" type="submit">ALTEN CUP ERSETZEN</button></div></form>`,true,'ACHTUNG / WIRD GELÖSCHT')}
function managerModal(){const current=new Set(state.clubs.map(c=>c.id));return modalTemplate('Vereine verwalten',`<p class="modal-help">Accounts bleiben unabhängig vom einzelnen Cup bestehen. Vereine können während offener Anmeldung selbst beitreten.</p>${(allClubs||[]).map(c=>`<div class="admin-player"><div style="display:flex;align-items:center;gap:9px">${badge(c.id)}<div><strong>${h(c.name)}</strong><div><small>${current.has(c.id)?'IM CUP':'NICHT IM CUP'}</small></div></div></div>${current.has(c.id)?`<div style="display:flex;gap:5px;align-items:center"><button class="btn btn-sm btn-ghost" data-action="reset-pass" data-id="${c.id}">PASSWORT</button><button class="btn btn-sm btn-ghost" data-action="remove-club" data-id="${c.id}" ${state.generated?'disabled':''}>ENTFERNEN</button></div>`:`<div style="display:flex;gap:5px;align-items:center"><button class="btn btn-sm btn-ghost" data-action="reset-pass" data-id="${c.id}">PASSWORT</button><button class="btn btn-sm btn-outline" data-action="add-club" data-id="${c.id}" ${state.generated?'disabled':''}>HINZUFÜGEN</button></div>`}</div>`).join('')||'<p class="muted">Noch keine Vereinsaccounts.</p>'}`,true)}
function renderModal(){if(!modal){modalRoot.innerHTML='';document.body.style.overflow='';return}document.body.style.overflow='hidden';let content='';if(['login','register','admin-login'].includes(modal.kind))content=authForm(modal.kind);else if(modal.kind==='score')content=scoreForm(state.matches.find(m=>m.id===modal.id));else if(modal.kind==='club')content=clubModal(getClub(modal.id));else if(modal.kind==='profile')content=profileModal();else if(modal.kind==='kickoff')content=kickoffModal(state.matches.find(m=>m.id===modal.id));else if(modal.kind==='reset')content=resetModal();else if(modal.kind==='manage-clubs')content=managerModal();else if(modal.kind==='reset-pass')content=modalTemplate('Passwort zurücksetzen',`<p class="modal-help">Passwort für <strong>${h((allClubs||[]).find(x=>x.id===modal.id)?.name||'Verein')}</strong> ändern. Da keine E-Mail erforderlich ist, kann die Turnierleitung vergessene Passwörter zurücksetzen.</p><form data-form="reset-pass" data-id="${modal.id}"><div class="field"><label>Neues gemeinsames Passwort</label><input name="password" type="password" minlength="6" required placeholder="Mindestens 6 Zeichen"></div><button class="btn btn-yellow" type="submit">PASSWORT ÄNDERN</button></form>`);modalRoot.innerHTML=content}
let toastTimer;
function toast(message,error=false){const e=document.getElementById('toast-root');e.innerHTML=`<div class="toast ${error?'error':''}">${h(message)}</div>`;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.innerHTML='',4300)}
async function request(path,method='GET',body=null){const response=await fetch(API+path,{method,credentials:'same-origin',headers:{'Content-Type':'application/json'},...(body!==null?{body:JSON.stringify(body)}:{})});let data;try{data=await response.json()}catch{throw Error('Serverantwort konnte nicht gelesen werden.')}if(!response.ok)throw Error(typeof data.detail==='string'?data.detail:'Die Aktion konnte nicht ausgeführt werden.');return data}
async function refresh(keepModal=false){try{const fresh=await request('/state');state=fresh;if(!keepModal)modal=null;render()}catch(e){if(!state)root.innerHTML=`<div class="boot"><div class="boot-symbol">BU<span>.</span></div><h2>SERVER NICHT ERREICHBAR</h2><div style="max-width:390px;text-align:center;line-height:1.8">Starte die Website mit <code>uvicorn app:app</code>. Die Accounts und Resultate brauchen den gemeinsamen Server.</div></div>`;else toast(e.message,true)}}
async function mutation(path,method='POST',body=null,message='Gespeichert.'){if(busy)return;busy=true;try{await request(path,method,body);modal=null;await refresh();toast(message)}catch(e){toast(e.message,true)}finally{busy=false}}
function openModal(kind,id=null){modal={kind,id};renderModal()}
document.addEventListener('click',async e=>{const node=e.target.closest('[data-action]');if(!node)return;const a=node.dataset.action,id=Number(node.dataset.id);if(a==='close-shade'){if(e.target===node){modal=null;renderModal()}return}e.preventDefault();if(a==='close-modal'){modal=null;renderModal();return}
if(a==='nav'){page=node.dataset.page;filter='alle';modal=null;render();window.scrollTo({top:0,behavior:'smooth'});return}
if(a==='filter'){filter=node.dataset.id;render();return}
if(['login','register','admin-login'].includes(a)){openModal(a);return}
if(a==='profile'){openModal('profile');return}
if(a==='club'){openModal('club',id);return}
if(a==='score'){openModal('score',id);return}
if(a==='kickoff'){openModal('kickoff',id);return}
if(a==='new-cup'){openModal('reset');return}
if(a==='reset-pass'){openModal('reset-pass',id);return}
if(a==='logout'){await mutation('/logout','POST',null,'Abgemeldet.');page='overview';return}
if(a==='join'){await mutation('/join','POST',null,'Für den Cup angemeldet!');return}
if(a==='generate'){if(state.clubs.length!==8){toast('Für diesen Cup werden genau 8 Teams benötigt.',true);return;}if(!confirm('8er-K.-o.-Baum jetzt generieren? Danach sind die Teilnehmer fixiert.'))return;await mutation('/admin/generate','POST',null,'Spielplan wurde erstellt!');return}
if(a==='start-ko'){if(!confirm('K.-o.-Phase auf Basis der Gruppentabellen starten?'))return;await mutation('/admin/ko/start','POST',null,'K.-o.-Baum wurde erstellt!');page='bracket';render();return}
if(a==='registration'){await mutation('/admin/registration','POST',null,'Anmeldestatus aktualisiert.');return}
if(a==='clear-score'){if(!confirm('Resultat wirklich löschen?'))return;await mutation('/matches/'+id+'/score','POST',{home_score:null,away_score:null},'Resultat entfernt.');return}
if(a==='manage-clubs'){try{allClubs=(await request('/admin/clubs')).clubs;openModal('manage-clubs')}catch(e){toast(e.message,true)}return}
if(['add-club','remove-club'].includes(a)){try{await request(a==='add-club'?'/admin/join':'/admin/remove','POST',{club_id:id});allClubs=(await request('/admin/clubs')).clubs;await refresh(true);toast('Teilnehmerliste aktualisiert.')}catch(e){toast(e.message,true)}return}
});
document.addEventListener('submit',async e=>{const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();if(busy)return;const obj=Object.fromEntries(new FormData(f).entries()),type=f.dataset.form;let path='',body=null,method='POST',message='Gespeichert.';
if(type==='register'){path='/register';body={name:obj.name,password:obj.password};message='Vereinsaccount erstellt. Willkommen im Cup!'}
if(type==='login'){path='/login';body={name:obj.name,password:obj.password};message='Erfolgreich angemeldet.'}
if(type==='admin-login'){path='/admin/login';body={password:obj.password};message='Admin-Zugang geöffnet.'}
if(type==='profile'){path='/me';method='PATCH';body={tag:obj.tag,color:obj.color,players:obj.players.split('\n').map(x=>x.trim()).filter(Boolean)};message='Vereinsprofil gespeichert.'}
if(type==='cup'||type==='reset'){path=type==='cup'?'/admin/cup':'/admin/reset';body={name:obj.name,format:obj.format,group_count:+obj.group_count,qualifiers:+obj.qualifiers,double_round:!!f.querySelector('[name="double_round"]:checked')};if(type==='reset'){body.confirm=obj.confirm;message='Neuer Cup erstellt. Vereinskonto bleiben erhalten.'}else message='Cup-Einstellungen gespeichert.'}
if(type==='kickoff'){path='/admin/matches/'+f.dataset.id;method='PATCH';body={kickoff:obj.kickoff||null};message='Spieltermin gespeichert.'}
if(type==='reset-pass'){path='/admin/clubs/'+f.dataset.id+'/password';body={password:obj.password};message='Vereinspasswort geändert und alte Logins abgemeldet.'}
if(type==='score'){path='/matches/'+f.dataset.id+'/score';body={home_score:+obj.home_score,away_score:+obj.away_score,winner_id:obj.winner_id?+obj.winner_id:null};message='Resultat gespeichert! Tabellen aktualisiert.'}
if(path){await mutation(path,method,body,message);if(type==='admin-login')page='overview';render()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal){modal=null;renderModal()}});
refresh();setInterval(()=>{if(!modal&&!busy&&document.visibilityState==='visible')refresh()},12000);
/* Banana Cup Creator 2 — user interface upgrade, loaded after original app.js functions. */
let fixtureLimitV2 = 48;
const originalHeroV2 = hero;
const formatNamesV2 = {knockout:'Direktes K.-o.',league:'Liga',league_ko:'Liga + K.-o.'};
const modeNameV2 = () => formatNamesV2[state.cup.format] || 'Turnier';
const capV2 = () => Number(state.cup.team_limit || 8);
const isLeagueV2 = () => state.cup.format !== 'knockout';
const hasBracketV2 = () => state.cup.format !== 'league' && !!state.cup.show_bracket;

function settingsFieldsV2(cfg, locked=false) {
  const max = Number(cfg.team_limit || 8), mode = cfg.format || 'knockout', qual = Number(cfg.qualifiers || 2);
  const choices = [2,4,8,16,32,64].filter(n => n <= max);
  return `<div class="field"><label>Cup-Name</label><input name="name" required minlength="3" maxlength="90" value="${h(cfg.name||'BANANA CUP')}" ${locked?'disabled':''}></div>
  <div class="admin-options"><div class="field"><label>Wie viele Teams?</label><select name="team_limit" ${locked?'disabled':''}>${Array.from({length:63},(_,i)=>i+2).map(n=>`<option value="${n}" ${n===max?'selected':''}>${n} Teams</option>`).join('')}</select></div>
  <div class="field"><label>Turnierform</label><select name="format" ${locked?'disabled':''}><option value="knockout" ${mode==='knockout'?'selected':''}>Direktes K.-o.-System</option><option value="league" ${mode==='league'?'selected':''}>Liga (Jeder gegen jeden)</option><option value="league_ko" ${mode==='league_ko'?'selected':''}>Liga + K.-o.-Phase</option></select></div></div>
  <div class="field qualifier-field" ${mode!=='league_ko'?'hidden':''}><label>Qualifikation zur K.-o.-Phase</label><select name="qualifiers" ${locked?'disabled':''}>${choices.map(n=>`<option value="${n}" ${n===qual?'selected':''}>Top ${n} Teams</option>`).join('')}</select><small>Nach allen Ligaspielen ziehen die bestplatzierten Teams in die K.-o.-Runde ein.</small></div>
  <label class="check-row bracket-switch" ${mode==='league'?'hidden':''}><input type="checkbox" name="show_bracket" ${cfg.show_bracket!==0&&cfg.show_bracket!==false?'checked':''} ${locked?'disabled':''}><span>Turnierbaum für Besucher anzeigen</span></label>
  <label class="check-row return-switch" ${mode==='knockout'?'hidden':''}><input type="checkbox" name="double_round" ${cfg.double_round?'checked':''} ${locked?'disabled':''}><span>Hin- und Rückrunde</span></label>`;
}
function createTeamModalV2(){
  return modalTemplate('Team hinzufügen',`<p class="modal-help">Nur der Teamname und optional ein Logo sind nötig. Als Admin kannst du alle Resultate später direkt im Gruppenspielplan eintragen.</p><form data-form="new-team"><div class="field"><label>Teamname *</label><input name="name" minlength="2" maxlength="55" required autofocus placeholder="z. B. Banana United"></div><div class="field"><label>Teamlogo (optional)</label><input name="logo_file" type="file" accept="image/png,image/jpeg,image/webp"><small>PNG, JPG oder WebP; wird automatisch verkleinert.</small></div><div class="field"><label>Teamfarbe</label><input name="color" type="color" value="#FFD400" style="height:48px;padding:6px"></div><div class="modal-footer"><button class="btn btn-ghost" type="button" data-action="close-modal">ABBRECHEN</button><button class="btn btn-yellow" type="submit">TEAM HINZUFÜGEN ↗</button></div></form>`);
}
function editTeamModalV2(c){
  if(!c)return '';
  return modalTemplate('Team bearbeiten',`<div class="team-info-modal">${badge(c.id,true)}<b>${h(c.name)}</b></div><form data-form="edit-team" data-id="${c.id}"><div class="field"><label>Teamname</label><input name="name" required minlength="2" maxlength="55" value="${h(c.name)}"></div><div class="field"><label>Logo ändern</label><input name="logo_file" type="file" accept="image/png,image/jpeg,image/webp"></div><label class="check-row"><input type="checkbox" name="remove_logo"><span>Aktuelles Logo entfernen</span></label><div class="field"><label>Teamfarbe</label><input name="color" type="color" value="${h(c.color||'#FFD400')}" style="height:48px;padding:6px"></div><div class="modal-footer"><button class="btn btn-ghost" type="button" data-action="close-modal">ABBRECHEN</button><button class="btn btn-yellow" type="submit">SPEICHERN</button></div></form>`);
}
function resetTeamPasswordModalV2(c){
  if(!c)return '';
  return modalTemplate('Resultatpasswort vergeben',`<p class="modal-help">Neues Passwort für <strong>${h(c.name)}</strong>. Das bisherige Passwort und alle aktiven Team-Logins werden ungültig.</p><form data-form="reset-pass" data-id="${c.id}"><div class="field"><label>Passwort (optional)</label><input name="password" minlength="6" maxlength="128" placeholder="Leer lassen = sicheres Passwort generieren"><small>Wird nur direkt nach dem Erstellen angezeigt.</small></div><button class="btn btn-yellow" type="submit">NEUES PASSWORT ERSTELLEN ↗</button></form>`);
}
function teamCredentialsModalV2(){
  const name = modal?.teamName || 'Team', password = modal?.password || '';
  return modalTemplate('Team-Zugang bereit',`<p class="modal-help"><strong>${h(name)}</strong> kann mit diesen Daten ausschliesslich eigene offene Resultate melden. <strong>Das Passwort wird nur jetzt angezeigt!</strong></p><div class="field"><label>Teamname</label><input readonly value="${h(name)}"></div><div class="field"><label>Resultatpasswort</label><input readonly id="team-password-created" value="${h(password)}"></div><div class="modal-footer"><button class="btn btn-yellow" data-action="copy-team-password">ZUGANGSDATEN KOPIEREN ↗</button><button class="btn btn-outline" data-action="close-modal">FERTIG</button></div><div class="notice">Nicht mit dem allgemeinen Website-Passwort verwechseln. Die Team-Zugangsdaten sind nur für die Ergebnisübermittlung.</div>`);
}
function badgeTeamV2(id, large=false){
  const c=getClub(id);
  if(!c)return `<span class="team-badge${large?' large':''}" style="background:#273952;color:#92abc7">?</span>`;
  if(c.logo&&/^data:image\/(png|jpeg|webp);base64,/i.test(c.logo))return `<span class="team-badge has-logo${large?' large':''}"><img src="${h(c.logo)}" alt="" loading="lazy"></span>`;
  const letters=(c.tag||c.name.split(/\s+/).slice(0,2).map(w=>w[0]).join('')).slice(0,3).toUpperCase();
  return `<span class="team-badge${large?' large':''}" style="background:${h(c.color||'#FFD400')}">${h(letters)}</span>`;
}
nav=function(){
  const tabs=[['overview','HOME'],['fixtures','SPIELPLAN'],...(isLeagueV2()?[['tables','TABELLE']]:[]),...(hasBracketV2()?[['bracket','TURNIERBAUM']]:[]),['clubs','TEAMS']];
  if(state.me.admin)tabs.push(['admin','VERWALTUNG']);
  return `<header class="top"><div class="shell top-inner"><a class="brand" href="#" data-action="nav" data-page="overview"><img class="brand-logo" src="/static/banana-cup-crest-mini.webp" alt="Banana Cup Wappen"><div><div class="brand-name">BANANA <span>CUP</span></div><span class="brand-sub">BY BANANA UNITED <em>·</em> EA FC</span></div></a><nav class="nav">${tabs.map(([p,t])=>`<button class="nav-btn ${page===p?'active':''}" data-action="nav" data-page="${p}">${t}</button>`).join('')}</nav><div class="top-actions">${state.me.admin?`<button class="btn btn-yellow btn-sm" data-action="nav" data-page="admin">ADMIN</button><button class="btn btn-ghost btn-sm" data-action="logout">LOGOUT</button>`:state.me.club?`<span class="top-team">${h(state.me.club.name)}</span><button class="btn btn-ghost btn-sm" data-action="logout">LOGOUT</button>`:`<button class="btn btn-outline btn-sm" data-action="login">RESULTAT MELDEN</button><button class="btn btn-ghost btn-sm" data-action="admin-login">ADMIN</button>`}</div></div></header>`;
};
hero=function(){
  let out=originalHeroV2(),mode=modeNameV2(),cap=capV2();
  out=out.replace('Acht Teams. Ein K.-o.-System. Ein Sieger. Alle Begegnungen, Ergebnisse und der Weg ins Finale an einem Ort.',`${cap} Teams. ${mode}. Alle Begegnungen, Resultate und der aktuelle Stand auf einer einzigen Seite.`);
  out=out.replace(/08 TEAMS/g,cap+' TEAMS').replace(/8 TEAMS/g,cap+' TEAMS').replace('K.-O.-SYSTEM',mode.toUpperCase()).replace('VIERTEL · HALB · FINALE','FLEXIBLER TURNIERMODUS');
  if(!hasBracketV2())out=out.replace('data-page="bracket"','data-page="'+(isLeagueV2()?'tables':'fixtures')+'"').replace('TURNIERBAUM',''+(isLeagueV2()?'TABELLE':'SPIELPLAN'));
  return out;
};
summaryStats=function(){
  const games=state.matches;
  return `<div class="stats"><div class="stat"><span>Teams / Plätze</span><b>${state.clubs.length} <small>/ ${capV2()}</small></b></div><div class="stat"><span>Spiele</span><b>${games.length}</b></div><div class="stat"><span>Resultate</span><b>${games.filter(scored).length}</b></div><div class="stat"><span>Turniermodus</span><b class="stat-mode">${h(modeNameV2())}</b></div></div>`;
};
overview=function(){
  const next=state.matches.filter(m=>!scored(m)&&playable(m)).slice(0,4),last=state.matches.filter(scored).slice(-4).reverse();
  return `${hero()}${summaryStats()}${bracketBoard(true)}<section class="section">${sectionHead('02 / MATCHCENTER','SPIELPLAN & RESULTATE',`<button class="section-link" data-action="nav" data-page="fixtures">ALLE SPIELE ↗</button>`)}<div class="two-col"><div class="stack">${matchesPanel('NÄCHSTE SPIELE',next,true)}${last.length?matchesPanel('LETZTE ERGEBNISSE',last):''}</div><div class="stack"><div class="panel info-panel"><div class="panel-title"><h3>SO EINFACH GEHT ES</h3><span class="panel-tag">FAIR PLAY</span></div><div class="info-steps"><div><b>01</b><span>Admin legt bis zu ${capV2()} Teams mit Namen und Logo an.</span></div><div><b>02</b><span>Das gewünschte Turnierformat wird automatisch generiert.</span></div><div><b>03</b><span>Teams melden mit ihrem persönlichen Passwort eigene Resultate.</span></div><div><b>04</b><span>Die Ergebnisse und Tabellen aktualisieren sich automatisch.</span></div></div></div><div class="notice"><strong>TEAMS:</strong> Keine Spielerprofile, keine Registrierung, keine Bearbeitungsrechte. Nur Resultate eigener Spiele melden.</div></div></div></section>`;
};
fixture=function(){
  const games=state.matches,filters=[['alle','Alle'],['offen','Offen'],['gespielt','Gespielt'],...(games.some(x=>x.stage==='league')?[['league','Liga']]:[]),...(games.some(x=>x.stage==='ko')?[['ko','K.-o.']]:[])];
  const filtered=games.filter(m=>filter==='offen'?!scored(m):filter==='gespielt'?scored(m):filter==='league'||filter==='ko'?m.stage===filter:true),visible=filtered.slice(0,fixtureLimitV2),grouped={};
  for(const m of visible){const key=m.stage==='ko'?m.label+' · Runde '+m.round_no:'Spieltag '+m.round_no;(grouped[key]??=[]).push(m)}
  return `<section class="section">${sectionHead('02 / MATCHCENTER','SPIELPLAN & RESULTATE',`<span class="pill">${games.length} SPIELE</span>`)}<div class="notice"><strong>OFFIZIELLE RESULTATE:</strong> Teams können mit ihrem Passwort das eigene offene Resultat einreichen. Änderungen danach nur durch den Admin.</div><div class="filter-row">${filters.map(([id,t])=>`<button class="filter ${filter===id?'active':''}" data-action="filter" data-id="${id}">${t}</button>`).join('')}</div>${Object.keys(grouped).length?Object.entries(grouped).map(([label,rows])=>`<div class="group-header"><span>${h(label)}</span><span class="group-tag">${rows.length} SPIELE</span></div>${matchesPanel(label,rows)}`).join(''):`<div class="panel">${noData('Noch keine Spiele','Der Admin erstellt den Spielplan nach dem Hinzufügen aller Teams.')}</div>`}${filtered.length>visible.length?`<div class="more-wrap"><button class="btn btn-outline" data-action="more-matches">MEHR SPIELE ANZEIGEN (${visible.length}/${filtered.length}) ↗</button></div>`:''}</section>`;
};
tablesPage=function(){
  const entries=Object.entries(state.tables);
  return `<section class="section">${sectionHead('03 / DIE WERTUNG','LIGATABELLE')}<div class="notice"><strong>Wertung:</strong> Sieg 3 Punkte, Unentschieden 1 Punkt. Bei Gleichstand zählen Tordifferenz, Tore, dann der Teamname. ${state.cup.format==='league_ko'?`Die Top ${state.cup.qualifiers} erreichen die K.-o.-Phase.`:''}</div><div class="section">${entries.length?entries.map(([name,rows])=>standingsPanel(name,rows,state.cup.format==='league_ko'?state.cup.qualifiers:0)).join(''):`<div class="panel">${noData('Noch keine Tabelle','Wähle einen Ligamodus und generiere den Spielplan.')}</div>`}</div></section>`;
};
function koTitleV2(r,total){return ({0:'Finale',1:'Halbfinale',2:'Viertelfinale',3:'Achtelfinale',4:'Sechzehntelfinale',5:'Zweiunddreissigstelfinale'})[total-r]||'K.-o.-Runde'}
bracketBoard=function(compact=false){
  if(!hasBracketV2())return '';
  const count=Number(state.cup.format==='league_ko'&&state.matches.some(m=>m.stage==='ko')?state.cup.qualifiers:capV2()),size=2**Math.ceil(Math.log2(Math.max(2,count))),rounds=Math.log2(size),ko=state.matches.filter(m=>m.stage==='ko'),byRound=new Map();
  for(const m of ko){const a=byRound.get(m.round_no)||[];a.push(m);byRound.set(m.round_no,a)}
  for(const rows of byRound.values())rows.sort((a,b)=>a.slot-b.slot);
  if(compact&&size>16)return `<section class="bracket-section bracket-home">${sectionHead('ROAD TO THE FINAL','TURNIERBAUM')}<div class="big-bracket-preview"><span>🏆</span><div><strong>${size}ER K.-O.-BAUM</strong><p>${rounds} Runden · ${size-1} Partien · ein Sieger</p></div><button class="btn btn-yellow" data-action="nav" data-page="bracket">BAUM ANSEHEN ↗</button></div></section>`;
  const columns=Array.from({length:rounds},(_,index)=>{
    const r=index+1,num=size/2**r,ms=byRound.get(r)||[];
    return `<div class="bracket-stage"><div class="bracket-stage-heading"><span>${koTitleV2(r,rounds).toUpperCase()}</span><small>${num} SPIELE</small></div><div class="bracket-stage-matches">${Array.from({length:num},(_,i)=>{
      const m=ms[i],line=side=>{const id=m?.[side+'_id'],bye=m&&r===1&&m.winner_id&&((side==='home'&&!m.home_id)||(side==='away'&&!m.away_id));const name=id?clubName(id):bye?'FREILOS':r===1?'TEAM '+(i*2+(side==='away'?2:1)):'SIEGER RUNDE '+(r-1);return `<div class="bracket-team ${id&&m?.winner_id===id?'winner':''}">${id?badge(id):'<span class="bracket-shield">♢</span>'}<span class="bracket-team-name">${h(name)}</span><span class="bracket-score">${m&&scored(m)?m[side+'_score']:'–'}</span></div>`};
      return `<div class="bracket-match ${m&&scored(m)?'done':''}"><div class="bracket-match-label">SPIEL ${i+1}</div>${line('home')}${line('away')}${m&&canScore(m)?`<button class="bracket-edit" data-action="score" data-id="${m.id}">RESULTAT MELDEN ↗</button>`:''}</div>`;
    }).join('')}</div></div>`;
  }).join('');
  const final=byRound.get(rounds)?.[0],champion=final?.winner_id?clubName(final.winner_id):'BANANA CUP';
  return `<section class="bracket-section ${compact?'bracket-home':''}">${sectionHead('DER WEG ZUM TITEL','TURNIERBAUM',`<span class="pill">${h(miniStatus())}</span>`)}<div class="bracket-board"><div class="board-topline"><span>⚡ ROAD TO THE FINAL</span><span>${size} TEAMS · ${rounds} RUNDEN</span></div><div class="bracket-scroll"><div class="bracket-track" style="--rounds:${rounds};--first:${size/2}">${columns}</div></div><div class="bracket-champion"><span class="champion-icon">🏆</span><div><small>${final?.winner_id?'UNSER CHAMPION':'DAS GROSSE ZIEL'}</small><strong>${h(champion)}</strong></div></div></div>${!ko.length?`<div class="bracket-notice"><span class="notice-icon">★</span><span>${state.clubs.length}/${capV2()} Teams erfasst. ${state.cup.format==='league_ko'?'Nach allen Ligaspielen startet die K.-o.-Phase.':'Der Spielplan wird durch die Turnierleitung erstellt.'}</span></div>`:''}</section>`;
};
bracketPage=function(){return hasBracketV2()?bracketBoard(false)+`<section class="section"><div class="notice"><strong>RESULTATE:</strong> Sieger rücken automatisch in die nächste Runde vor. Nach einer Ergebnisübermittlung darf nur die Turnierleitung korrigieren.</div></section>`:fixture()};
clubsPage=function(){return `<section class="section">${sectionHead('DIE TEAMS','TEILNEHMER',`<span class="pill">${state.clubs.length}/${capV2()}</span>`)}<div class="clubs-grid">${state.clubs.map(c=>`<div class="club-card" style="--accent:${h(c.color||'#FFD400')}"><div class="club-top">${badge(c.id,true)}<div><h3>${h(c.name)}</h3><p>OFFIZIELLES CUP-TEAM</p></div></div><div class="club-bottom"><span>EA FC / PRO CLUBS</span>${state.me.admin?`<button class="section-link" data-action="edit-team" data-id="${c.id}">BEARBEITEN ↗</button>`:''}</div></div>`).join('')||`<div class="panel">${noData('Noch keine Teams','Die Turnierleitung fügt die Teams mit Name und Logo hinzu.')}</div>`}</div></section>`};
adminPage=function(){
  if(!state.me.admin)return overview();const cfg=state.cup,count=state.clubs.length,generated=state.generated;
  return `<section class="section">${sectionHead('TURNIERLEITUNG','TURNIER ERSTELLEN',`<span class="pill">${count}/${capV2()} TEAMS</span>`)}<div class="admin-grid">
  <div class="panel admin-control"><h3>01 · TURNIER EINSTELLEN</h3><p>Teamzahl, Modus, optionale K.-o.-Phase und sichtbaren Turnierbaum auswählen.</p><form data-form="cup">${settingsFieldsV2(cfg,generated)}<div class="modal-footer"><button class="btn btn-yellow" type="submit" ${generated?'disabled':''}>EINSTELLUNGEN SPEICHERN</button></div></form>${generated?'<div class="helper">Um den Modus zu ändern, starte einen neuen Cup.</div>':''}</div>
  <div class="panel admin-control"><h3>02 · TEAMS HINZUFÜGEN</h3><p>Teamname und Logo reichen. Resultatpasswort wird automatisch einmalig angezeigt.</p><div class="notice"><strong>${count}/${capV2()} TEAMS</strong> · ${capV2()-count} Plätze frei</div><div class="admin-quick-actions"><button class="btn btn-yellow" data-action="add-team" ${generated||count>=capV2()?'disabled':''}>+ TEAM HINZUFÜGEN</button><button class="btn btn-outline" data-action="manage-clubs">ALLE TEAMS ↗</button></div></div>
  <div class="panel admin-control wide"><h3>03 · SPIELPLAN STARTEN</h3><p>${h(modeNameV2())} · ${capV2()} Teams${cfg.format==='league_ko'?` · Top ${cfg.qualifiers} qualifizieren sich fürs K.-o.`:''}</p><div class="admin-quick-actions">${!generated?`<button class="btn btn-yellow" data-action="generate" ${count!==capV2()?'disabled':''}>SPIELPLAN GENERIEREN ↗</button>`:'<span class="success-msg">✓ Spielplan wurde erstellt.</span>'}${state.can_start_ko?`<button class="btn btn-yellow" data-action="start-ko">K.-O.-PHASE STARTEN ↗</button>`:''}</div>${count!==capV2()&&!generated?`<p class="helper">Noch ${capV2()-count} Teams hinzufügen, um starten zu können.</p>`:''}</div>
  <div class="panel admin-control wide"><h3>TEAMS & PASSWÖRTER</h3>${state.clubs.map(c=>`<div class="admin-player team-manage-row"><div class="team-row-name">${badge(c.id)}<b>${h(c.name)}</b></div><div class="team-row-actions"><button class="btn btn-sm btn-ghost" data-action="edit-team" data-id="${c.id}">NAME / LOGO</button><button class="btn btn-sm btn-outline" data-action="reset-pass" data-id="${c.id}">PASSWORT</button><button class="btn btn-sm btn-ghost" data-action="delete-team" data-id="${c.id}" ${generated?'disabled':''}>ENTFERNEN</button></div></div>`).join('')||'<p class="helper">Noch keine Teams erfasst.</p>'}</div>
  <div class="panel admin-control wide"><h3>SPIELTERMINE (OPTIONAL)</h3>${state.matches.slice(0,8).map(m=>`<div class="admin-player"><div><strong>${h(clubName(m.home_id))} – ${h(clubName(m.away_id))}</strong><small>${h(m.label)} · ${h(m.kickoff||'Termin offen')}</small></div><button class="btn btn-sm btn-ghost" data-action="kickoff" data-id="${m.id}">TERMIN</button></div>`).join('')||'<p class="helper">Noch kein Spielplan.</p>'}</div>
  <div class="panel admin-control wide danger"><h3>NEUEN CUP BEGINNEN</h3><p>Spiele und Resultate werden gelöscht. Teams und ihre Resultatpasswörter bleiben erhalten.</p><button class="btn btn-red" data-action="new-cup">NEUEN CUP STARTEN</button></div></div></section>`;
};
authForm=function(type){
  if(type==='login')return modalTemplate('Resultat melden',`<p class="modal-help">Melde dich mit deinem Teamnamen und dem von der Turnierleitung zugeteilten Passwort an. Du kannst nur eigene, noch offene Resultate melden.</p><form data-form="login"><div class="field"><label>Teamname</label><input name="name" required autocomplete="username" placeholder="Dein Team"></div><div class="field"><label>Resultatpasswort</label><input name="password" type="password" required autocomplete="current-password"></div><button class="btn btn-yellow" type="submit">ZUM MATCHCENTER ↗</button></form><p class="helper"><button class="section-link" data-action="admin-login">Admin-Zugang</button></p>`);
  return modalTemplate('Turnierleitung',`<p class="modal-help">Vollzugriff nur für den Admin. Teams haben keine Verwaltungsrechte.</p><form data-form="admin-login"><div class="field"><label>Admin-Passwort</label><input name="password" type="password" required autocomplete="current-password"></div><button class="btn btn-yellow" type="submit">ADMIN-BEREICH ÖFFNEN ↗</button></form><p class="helper"><button class="section-link" data-action="login">← Zum Team-Login</button></p>`);
};
scoreForm=function(m){
  if(!m)return '';
  const tied=scored(m)&&m.home_score===m.away_score,ko=m.stage==='ko',admin=state.me.admin;
  return modalTemplate('Resultat melden',`<p class="modal-help">${h(m.label||'Spiel')}. ${admin?'Gemeldete Resultate kannst du korrigieren.':'Deine Meldung ist verbindlich und kann nur durch die Turnierleitung korrigiert werden.'}</p><form data-form="score" data-id="${m.id}"><div class="modal-split"><div class="field"><label>${h(clubName(m.home_id))}</label><input type="number" min="0" max="99" inputmode="numeric" name="home_score" required value="${m.home_score??''}"></div><div class="modal-vs">:</div><div class="field"><label>${h(clubName(m.away_id))}</label><input type="number" min="0" max="99" inputmode="numeric" name="away_score" required value="${m.away_score??''}"></div></div>${ko?`<div class="field"><label>Sieger nach Penaltyschiessen (bei Remis)</label><select name="winner_id"><option value="">Kein Penaltyschiessen</option><option value="${m.home_id}" ${tied&&m.winner_id===m.home_id?'selected':''}>${h(clubName(m.home_id))}</option><option value="${m.away_id}" ${tied&&m.winner_id===m.away_id?'selected':''}>${h(clubName(m.away_id))}</option></select></div>`:''}<div class="modal-footer"><button class="btn btn-ghost" type="button" data-action="close-modal">ABBRECHEN</button>${admin&&scored(m)?`<button class="btn btn-red" data-action="clear-score" data-id="${m.id}" type="button">LÖSCHEN</button>`:''}<button class="btn btn-yellow" type="submit">RESULTAT BESTÄTIGEN</button></div></form>`);
};
clubModal=function(c){return c?modalTemplate(h(c.name),`<div class="team-info-modal">${badge(c.id,true)}<div><strong>OFFIZIELLES TEAM</strong><p>Kein Spielerkader erforderlich.</p></div></div>${state.me.admin?`<button class="btn btn-yellow" data-action="edit-team" data-id="${c.id}">BEARBEITEN ↗</button>`:''}`):''};
resetModal=function(){return modalTemplate('Neuen Cup starten',`<p class="modal-help">Alle bisherigen Matches, Resultate und Tabellen werden gelöscht. Die erfassten Teams und ihre Passwörter bleiben bestehen.</p><form data-form="reset">${settingsFieldsV2(state.cup)}<div class="field"><label>Zur Bestätigung genau NEUER CUP eintippen</label><input name="confirm" required placeholder="NEUER CUP" autocomplete="off"></div><div class="modal-footer"><button class="btn btn-ghost" type="button" data-action="close-modal">ABBRECHEN</button><button class="btn btn-red" type="submit">NEUEN CUP STARTEN</button></div></form>`,true,'ACHTUNG / WIRD GELÖSCHT')};
renderModal=function(){
  if(!modal){modalRoot.innerHTML='';document.body.style.overflow='';return}document.body.style.overflow='hidden';
  let content='';
  if(['login','admin-login'].includes(modal.kind))content=authForm(modal.kind);
  else if(modal.kind==='score')content=scoreForm(state.matches.find(m=>m.id===modal.id));
  else if(modal.kind==='club')content=clubModal(getClub(modal.id));
  else if(modal.kind==='kickoff')content=kickoffModal(state.matches.find(m=>m.id===modal.id));
  else if(modal.kind==='reset')content=resetModal();
  else if(modal.kind==='create-team')content=createTeamModalV2();
  else if(modal.kind==='edit-team')content=editTeamModalV2(getClub(modal.id));
  else if(modal.kind==='reset-pass')content=resetTeamPasswordModalV2(getClub(modal.id));
  else if(modal.kind==='credentials')content=teamCredentialsModalV2();
  else if(modal.kind==='manage-clubs')content=modalTemplate('Alle Teams',`<p class="modal-help">${state.clubs.length}/${capV2()} Teams erfasst.</p>${state.clubs.map(c=>`<div class="admin-player team-manage-row"><div class="team-row-name">${badge(c.id)}<b>${h(c.name)}</b></div><div class="team-row-actions"><button class="btn btn-sm btn-ghost" data-action="edit-team" data-id="${c.id}">BEARBEITEN</button><button class="btn btn-sm btn-outline" data-action="reset-pass" data-id="${c.id}">PASSWORT</button></div></div>`).join('')}<div class="modal-footer"><button class="btn btn-yellow" data-action="add-team" ${state.generated||state.clubs.length>=capV2()?'disabled':''}>+ TEAM</button></div>`,true);
  modalRoot.innerHTML=content;
};
render=function(){
  if(!state)return;
  if(page==='bracket'&&!hasBracketV2())page='fixtures';
  if(page==='tables'&&!isLeagueV2())page='overview';
  if(page==='admin'&&!state.me.admin)page='overview';
  const routes={overview,fixtures:fixture,tables:tablesPage,bracket:bracketPage,clubs:clubsPage,admin:adminPage};
  root.innerHTML=nav()+`<main class="shell">${(routes[page]||overview)()}${footer()}</main>`;renderModal();
};
async function logoDataV2(file){
  if(!file||!file.size)return undefined;
  if(file.size>4*1024*1024)throw Error('Bitte eine Logodatei unter 4 MB auswählen.');
  if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error('Nur PNG, JPG oder WebP erlaubt.');
  const picture=await createImageBitmap(file),scale=Math.min(1,160/Math.max(picture.width,picture.height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(picture.width*scale));canvas.height=Math.max(1,Math.round(picture.height*scale));
  canvas.getContext('2d').drawImage(picture,0,0,canvas.width,canvas.height);if(picture.close)picture.close();
  const data=canvas.toDataURL('image/webp',.76);if(data.length>95000)throw Error('Logo ist zu gross. Bitte kleineres Bild verwenden.');return data;
}
function readSettingsV2(f){
  const fd=new FormData(f),mode=String(fd.get('format'));
  return {name:String(fd.get('name')||'').trim(),team_limit:Number(fd.get('team_limit')),format:mode,qualifiers:Number(fd.get('qualifiers')||2),show_bracket:mode!=='league'&&fd.has('show_bracket'),double_round:mode!=='knockout'&&fd.has('double_round')};
}
document.addEventListener('click',async e=>{
  const node=e.target.closest('[data-action]');if(!node)return;
  const action=node.dataset.action,id=Number(node.dataset.id);
  if(!['add-team','edit-team','reset-pass','delete-team','copy-team-password','generate','start-ko','manage-clubs','more-matches'].includes(action))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(action==='add-team'){openModal('create-team');return}
  if(action==='edit-team'){openModal('edit-team',id);return}
  if(action==='reset-pass'){openModal('reset-pass',id);return}
  if(action==='manage-clubs'){openModal('manage-clubs');return}
  if(action==='more-matches'){fixtureLimitV2+=48;render();return}
  if(action==='copy-team-password'){
    const info=modal?.teamName+'\nResultatpasswort: '+modal?.password;
    try{await navigator.clipboard.writeText(info);toast('Zugangsdaten kopiert.')}catch{document.getElementById('team-password-created')?.select();toast('Passwort bitte kopieren.')}return;
  }
  if(action==='delete-team'){
    const c=getClub(id);if(state.generated){toast('Nach dem Turnierstart können keine Teams entfernt werden.',true);return}
    if(!confirm(`Team ${c?.name||id} wirklich entfernen?`))return;
    await mutation('/admin/teams/'+id,'DELETE',null,'Team entfernt.');return;
  }
  if(action==='generate'){
    if(state.clubs.length!==capV2()){toast(`Bitte zuerst ${capV2()} Teams erfassen.`,true);return}
    if(!confirm(`Spielplan für ${capV2()} Teams (${modeNameV2()}) generieren?`))return;
    await mutation('/admin/generate','POST',null,'Spielplan erstellt.');page=hasBracketV2()?'bracket':'fixtures';render();return;
  }
  if(action==='start-ko'){
    if(!confirm(`Top ${state.cup.qualifiers} Teams für den K.-o.-Baum übernehmen?`))return;
    await mutation('/admin/ko/start','POST',null,'K.-o.-Phase gestartet.');page=hasBracketV2()?'bracket':'fixtures';render();return;
  }
},true);
document.addEventListener('submit',async e=>{
  const f=e.target.closest('form[data-form]');if(!f)return;
  const type=f.dataset.form;
  if(!['cup','reset','new-team','edit-team','reset-pass'].includes(type))return;
  e.preventDefault();e.stopImmediatePropagation();if(busy)return;busy=true;
  try{
    if(type==='cup'||type==='reset'){
      const body=readSettingsV2(f);
      if(type==='reset'){body.confirm=new FormData(f).get('confirm');if(body.confirm!=='NEUER CUP')throw Error('Bestätigung NEUER CUP fehlt.');}
      await request(type==='cup'?'/admin/cup':'/admin/reset','POST',body);modal=null;await refresh();toast(type==='cup'?'Cup-Einstellungen gespeichert.':'Neuer Cup erstellt, Teams bleiben bestehen.');
    }else if(type==='new-team'){
      const data=new FormData(f),name=String(data.get('name')||'').trim(),color=String(data.get('color')||'#FFD400'),logo=await logoDataV2(data.get('logo_file'));
      const answer=await request('/admin/teams','POST',{name,color,logo:logo||''});await refresh();if(state.cup.format==='groups_final'){modal=null;renderModal();toast('Team hinzugefügt.');}else{modal={kind:'credentials',teamName:name,password:answer.result_password};renderModal();toast('Team hinzugefügt.');}
    }else if(type==='edit-team'){
      const data=new FormData(f),id=Number(f.dataset.id),name=String(data.get('name')||'').trim(),color=String(data.get('color')||'#FFD400');let logo=await logoDataV2(data.get('logo_file'));
      if(logo===undefined&&data.has('remove_logo'))logo='';await request('/admin/teams/'+id,'PATCH',{name,color,...(logo!==undefined?{logo}:{})});modal=null;await refresh();toast('Team gespeichert.');
    }else if(type==='reset-pass'){
      const id=Number(f.dataset.id),c=getClub(id),password=String(new FormData(f).get('password')||'');
      const answer=await request('/admin/clubs/'+id+'/password','POST',{password});await refresh();modal={kind:'credentials',teamName:c.name,password:answer.result_password};renderModal();toast('Passwort aktualisiert.');
    }
  }catch(ex){toast(ex.message||'Aktion fehlgeschlagen.',true)}finally{busy=false}
},true);
document.addEventListener('change',e=>{
  const el=e.target.closest('select[name="format"],select[name="team_limit"]');if(!el)return;
  const f=el.closest('form'),mode=f.querySelector('[name="format"]')?.value,limit=Number(f.querySelector('[name="team_limit"]')?.value||8),q=f.querySelector('[name="qualifiers"]');
  if(q){const before=Number(q.value),opts=[2,4,8,16,32,64].filter(n=>n<=limit);q.innerHTML=opts.map(n=>`<option value="${n}">Top ${n} Teams</option>`).join('');q.value=String(opts.includes(before)?before:opts[opts.length-1]);f.querySelector('.qualifier-field').hidden=mode!=='league_ko';}
  f.querySelector('.bracket-switch').hidden=mode==='league';f.querySelector('.return-switch').hidden=mode==='knockout';
});


/* PCM official media partner — deliberately understated to keep focus on the Cup. */
function pcmMediaPartnerSection(){
 return `<section class="pcm-partner" aria-label="Offizieller Medienpartner">
 <a class="pcm-partner-link" href="https://www.instagram.com/proclubsmagazine/" target="_blank" rel="noopener noreferrer" aria-label="PCM – Pro Clubs Magazine auf Instagram öffnen">
  <img class="pcm-partner-logo" src="/static/pcm-official-media-partner.png" alt="PCM – Pro Clubs Magazine" width="70" height="70" loading="lazy">
  <span class="pcm-partner-info"><span class="pcm-partner-overline">OFFIZIELLER MEDIENPARTNER</span><strong>PCM <span>– Pro Clubs Magazine</span></strong></span>
  <span class="pcm-partner-arrow" aria-hidden="true">↗</span>
 </a></section>`;
}
const originalOverviewWithPartner=overview;
overview=function(){return originalOverviewWithPartner()+pcmMediaPartnerSection()};
const originalFooterWithPartner=footer;
footer=function(){
 const base=originalFooterWithPartner();
 return base.replace('</footer>',`<a class="pcm-footer-link" href="https://www.instagram.com/proclubsmagazine/" target="_blank" rel="noopener noreferrer" aria-label="Offizieller Medienpartner: PCM – Pro Clubs Magazine">
 <img src="/static/pcm-official-media-partner.png" alt="" width="28" height="28" loading="lazy"><span>Offizieller Medienpartner: <b>PCM</b></span></a></footer>`);
};


// ===== BANANA CUP GROUPS + FINAL: public viewer / admin-only results =====
formatNamesV2.groups_final='2 Vierergruppen + Finale';
formatTypes.groups_final='2 Vierergruppen + Finale';
const storedOverviewBeforeGroups=overview;
const storedFixtureBeforeGroups=fixture;
const storedTablesBeforeGroups=tablesPage;
const storedBracketBeforeGroups=bracketPage;
const storedNavBeforeGroups=nav;
const storedAdminBeforeGroups=adminPage;
const storedSettingsBeforeGroups=settingsFieldsV2;

function groupsFinalReady(groupNo){
 const games=state.matches.filter(m=>m.stage==='group'&&m.group_no===groupNo);
 return games.length===6&&games.every(m=>m.home_score!==null&&m.away_score!==null);
}

function groupFinalTeam(which){
 const m=state.matches.find(x=>x.stage==='ko'&&x.label?.startsWith('FINALE'));
 const id=m?.[which+'_id'];
 if(id)return {name:clubName(id),logo:badge(id),id};
 const no=which==='home'?1:2;
 if(groupsFinalReady(no)){
   const top=state.tables['Gruppe '+(no===1?'A':'B')]?.[0];
   if(top)return {name:top.name,logo:badge(top.id),id:top.id};
 }
 return {name:'Sieger Gruppe '+(no===1?'A':'B'),logo:'<span class="bracket-shield">★</span>',id:null};
}

function groupsFinalHeadline(){
 const final=state.matches.find(x=>x.stage==='ko'&&x.label?.startsWith('FINALE'));
 const a=groupFinalTeam('home'),b=groupFinalTeam('away');
 const champion=final?.winner_id?clubName(final.winner_id):null;
 const title=(side,group)=>{
   const team=side==='home'?a:b;
   return `<div class="group-route-node"><span class="group-route-label">GRUPPENSIEGER ${group}</span><div class="group-route-team">${team.logo}<strong>${h(team.name)}</strong></div></div>`;
 };
 return `<section class="group-final-section" id="finale" aria-label="Finalweg">
 <div class="section-bar"><div><div class="section-kicker">BANANA CUP · ROAD TO THE FINAL</div><h2 class="section-title">DER WEG ZUM <span class="yellow">FINALE</span></h2></div><span class="pill">2 GRUPPENSIEGER · 1 ENDSPIEL</span></div>
 <div class="group-route-board"><div class="group-route-grid">
 <div class="group-route-start">${title('home','A')}<span class="route-link route-link-left" aria-hidden="true"></span></div>
 <div class="group-route-mid"><div class="group-trophy">🏆</div><small>GRAND FINAL</small><strong>FINALE</strong><div class="group-route-score">${final&&scored(final)?h(final.home_score)+' : '+h(final.away_score):'— : —'}</div>${champion?`<div class="group-champion">CHAMPION: ${h(champion)}</div>`:`<span class="route-mini">SIEGER A GEGEN SIEGER B</span>`}${state.me.admin&&final&&playable(final)?`<button class="btn btn-yellow btn-sm" data-action="score" data-id="${final.id}">${scored(final)?'FINALE BEARBEITEN':'FINALRESULTAT EINTRAGEN'} ↗</button>`:''}</div>
 <div class="group-route-end">${title('away','B')}<span class="route-link route-link-right" aria-hidden="true"></span></div>
 </div><p class="group-route-footnote">Nur die Erstplatzierten aus Gruppe A und B erreichen das Finale. Die Finalisten werden nach allen Gruppenspielen automatisch übernommen.</p></div>
 </section>`;
}

function groupMatchItem(m){
 const hs=scored(m),isAdmin=!!state.me.admin;
 const control=isAdmin?`<form class="group-direct-score" data-form="group-direct-score" data-id="${m.id}" aria-label="Resultat ${h(clubName(m.home_id))} gegen ${h(clubName(m.away_id))} bearbeiten">
 <input type="number" name="home_score" inputmode="numeric" min="0" max="99" required value="${m.home_score??''}" aria-label="Tore Heimteam" placeholder="–">
 <span aria-hidden="true">:</span>
 <input type="number" name="away_score" inputmode="numeric" min="0" max="99" required value="${m.away_score??''}" aria-label="Tore Auswärtsteam" placeholder="–">
 <button type="submit" title="Resultat speichern" aria-label="Resultat speichern">✓</button></form>`:`<div class="group-fixture-score">${hs?h(m.home_score)+' : '+h(m.away_score):'– : –'}</div>`;
 return `<div class="group-fixture-row ${hs?'is-scored':''}">
 <div class="group-fixture-teams"><div class="group-fixture-team">${badge(m.home_id)}<span>${h(clubName(m.home_id))}</span></div>${control}<div class="group-fixture-team away">${badge(m.away_id)}<span>${h(clubName(m.away_id))}</span></div></div>
 </div>`;
}
function groupSchedulePanel(groupNo){
 const letter=groupNo===1?'A':'B',members=state.clubs.slice((groupNo-1)*4,groupNo*4);
 const games=state.matches.filter(m=>m.stage==='group'&&m.group_no===groupNo);
 const rows=state.tables['Gruppe '+letter]||[];
 const played=games.filter(scored).length;
 const rounds=[1,2,3].map(round=>{
   const fixtures=games.filter(m=>m.round_no===round);
   return `<div class="group-round"><div class="group-round-heading"><span>SPIELTAG ${round}</span><span>${fixtures.length?fixtures.filter(scored).length+'/2 ERGEBNISSE':'2 BEGEGNUNGEN'}</span></div>
   ${fixtures.length?fixtures.map(groupMatchItem).join(''):`<div class="group-round-pending">Spielplan nach Turnierstart verfügbar</div>`}
   </div>${round<3?'<div class="round-down-arrow" aria-hidden="true">↓</div>':''}`;
 }).join('');
 const listing=members.length?members.map((t,i)=>`<span>${badge(t.id)} ${h(t.name)}</span>`).join(''):'<span>Noch keine Teams erfasst</span>';
 return `<article class="group-schedule-panel" id="gruppe-${letter.toLowerCase()}">
 <div class="group-schedule-header"><div><span class="section-kicker">4 TEAMS · 3 SPIELTAGE</span><h3>GRUPPE <em>${letter}</em></h3></div><div class="group-progress">${played}/6 <small>SPIELE</small></div></div>
 <div class="group-member-strip">${listing}</div>
 <div class="group-rounds">${rounds}</div>
 <div class="group-standings">
 <div class="group-standings-title"><strong>TABELLE · GRUPPE ${letter}</strong><span>S / U / N · TD · PKT</span></div>
 <div class="group-table-scroll"><table><thead><tr><th>#</th><th>TEAM</th><th>SP</th><th>S</th><th>U</th><th>N</th><th>TD</th><th>PKT</th></tr></thead><tbody>${rows.map(t=>`<tr class="${t.rank===1?'group-table-leader':''}"><td>${t.rank}</td><td>${h(t.name)}</td><td>${t.played}</td><td>${t.wins}</td><td>${t.draws}</td><td>${t.losses}</td><td>${t.gd>0?'+':''}${t.gd}</td><td><b>${t.points}</b></td></tr>`).join('')||'<tr><td colspan="8">Noch keine Teams</td></tr>'}</tbody></table></div></div>
 <div class="group-to-final"><span>↓</span><strong>${groupsFinalReady(groupNo)?'GRUPPENSIEGER: '+h(rows[0]?.name||'—'):'PLATZ 1 ERREICHT DAS FINALE'}</strong></div>
 </article>`;
}

function groupsScheduleLayout(){
 return `<section class="section group-schedule-section" id="gruppenspiele">${sectionHead('02 / GRUPPENPHASE','SPIELPLAN & <span class="yellow">RESULTATE</span>',`<span class="pill">${state.matches.filter(x=>x.stage==='group'&&scored(x)).length}/12 RESULTATE</span>`)}
 <p class="group-layout-intro">Links Gruppe A, rechts Gruppe B. Trage Resultate direkt bei der jeweiligen Begegnung ein. Besucher sehen alle Änderungen automatisch – <strong>ohne Anmeldung.</strong></p>
 <div class="group-schedule-columns">${groupSchedulePanel(1)}${groupSchedulePanel(2)}</div>
 </section>`;
}

function groupsCupOverview(){
 const mode=state.cup.format;
 if(mode!=='groups_final')return storedOverviewBeforeGroups();
 let newHero=hero().replace(/FLEXIBLER TURNIERMODUS/g,'2 GRUPPEN · FINALE');
 newHero=newHero.replace('Alle Begegnungen, Resultate und der aktuelle Stand auf einer einzigen Seite.','Zwei Vierergruppen. Drei Spieltage. Die beiden Gruppensieger treffen sich im Finale.');
 return `${newHero}${groupsFinalHeadline()}${groupsScheduleLayout()}${pcmMediaPartnerSection()}`;
}

function groupsCupFixtures(){
 return state.cup.format==='groups_final'?`${groupsFinalHeadline()}${groupsScheduleLayout()}`:storedFixtureBeforeGroups();
}

function groupsCupTables(){
 if(state.cup.format!=='groups_final')return storedTablesBeforeGroups();
 return `${groupsFinalHeadline()}<section class="section">${sectionHead('TABELLEN','GRUPPE A & GRUPPE B')}<div class="group-schedule-columns">${groupSchedulePanel(1)}${groupSchedulePanel(2)}</div></section>`;
}

function groupsCupBracket(){
 return state.cup.format==='groups_final'?groupsFinalHeadline()+groupsScheduleLayout():storedBracketBeforeGroups();
}

function groupsCupNav(){
 let out=storedNavBeforeGroups();
 if(state.cup.format!=='groups_final')return out;
 out=out.replace('<button class="btn btn-outline btn-sm" data-action="login">RESULTAT MELDEN</button>','<span class="group-public-access">● ÖFFENTLICH</span>');
 return out;
}

function groupsCupAdmin(){
 let out=storedAdminBeforeGroups();
 if(state.cup.format!=='groups_final')return out;
 out=out.replace('Teamzahl, Modus, optionale K.-o.-Phase und sichtbaren Turnierbaum auswählen.','Voreingestellt: zwei Vierergruppen, nur die beiden Gruppensieger bestreiten das Finale.');
 out=out.replace('Resultatpasswort wird automatisch einmalig angezeigt.','Nur du als Admin trägst die Resultate direkt im Gruppen-Spielplan ein.');
 out=out.replace('03 · SPIELPLAN STARTEN','03 · GRUPPEN-SPIELPLAN STARTEN');
 out=out.replace('TEAMS & PASSWÖRTER','TEAMS & LOGOS');
 out=out.replace('PASSWORT</button>','PASSWORT</button>');
 out=out.replace('SPIELPLAN GENERIEREN ↗','12 GRUPPENSPIELE + FINALE GENERIEREN ↗');
 const info=`<div class="group-admin-notice"><strong>GRUPPENEINTEILUNG</strong><span>Die ersten vier angelegten Teams bilden <b>Gruppe A</b>, die nächsten vier <b>Gruppe B</b>. Die Sieger werden automatisch ins Finale übernommen. Resultate kannst du im Spielplan bearbeiten.</span></div>`;
 return out.replace('<div class="admin-grid">',info+'<div class="admin-grid">');
}

function groupsSettingsFields(cfg,locked=false){
 let out=storedSettingsBeforeGroups(cfg,locked);
 out=out.replace('</select></div></div>',`<option value="groups_final" ${cfg.format==='groups_final'?'selected':''}>2 Vierergruppen → Gruppensieger-Finale (8 Teams)</option></select></div></div>`);
 return out+`<p class="group-settings-help" ${cfg.format!=='groups_final'?'hidden':''}><strong>Banana Cup Modus:</strong> genau 8 Teams. 6 Gruppenspiele pro Gruppe, die beiden Erstplatzierten (Platz 1 je Gruppe) spielen das Finale. Keine Halbfinals.</p>`;
}

overview=groupsCupOverview;
fixture=groupsCupFixtures;
tablesPage=groupsCupTables;
bracketPage=groupsCupBracket;
nav=groupsCupNav;
adminPage=groupsCupAdmin;
settingsFieldsV2=groupsSettingsFields;
document.addEventListener('change',e=>{
 const f=e.target.closest('form[data-form="cup"],form[data-form="reset"]');
 if(!f)return;
 const mode=f.querySelector('[name="format"]')?.value;
 if(mode==='groups_final'){
   const limit=f.querySelector('select[name="team_limit"]');
   if(limit)limit.value='8';
 }
 const info=f.querySelector('.group-settings-help');
 if(info)info.hidden=mode!=='groups_final';
},true);


/* Admin: save group result directly in its match row. Visitors see only the score. */
document.addEventListener('submit',async e=>{
 const form=e.target.closest('form[data-form="group-direct-score"]');
 if(!form)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!state?.me?.admin){toast('Nur die Turnierleitung darf Resultate bearbeiten.',true);return;}
 if(busy)return;
 const data=new FormData(form),hs=Number(data.get('home_score')),as=Number(data.get('away_score'));
 if(!Number.isInteger(hs)||!Number.isInteger(as)||hs<0||as<0||hs>99||as>99){toast('Bitte gültige Tore zwischen 0 und 99 eingeben.',true);return;}
 await mutation('/matches/'+Number(form.dataset.id)+'/score','POST',{home_score:hs,away_score:as},'Ergebnis gespeichert. Tabellen und Finale aktualisiert.');
},true);


/* 2026 public-facing Banana Cup redesign: identical viewer/editor layout. */
function cupHomeHero2026(){
 const count=state.clubs.length;
 return `<section class="cup2026-hero" aria-label="Banana Cup">
 <div class="cup2026-hero-copy">
  <div class="cup2026-eyebrow"><span class="cup2026-dot"></span> BANANA UNITED PRÄSENTIERT · EA FC PRO CLUBS</div>
  <h1>BANANA <span>CUP</span></h1>
  <p class="cup2026-lead">2 GRUPPEN. 8 TEAMS. <strong>1 FINALE.</strong></p>
  <p class="cup2026-desc">Alle Begegnungen, Tabellen und Resultate des nächsten Banana Cups – auf einen Blick und ohne Anmeldung.</p>
  <div class="cup2026-actions"><button class="btn btn-yellow" data-action="nav" data-page="fixtures">GRUPPENSPIELE <span aria-hidden="true">↓</span></button>
   <button class="btn btn-outline" data-action="nav" data-page="bracket">FINALE ANSEHEN <span aria-hidden="true">↗</span></button></div>
  <div class="cup2026-hero-progress"><span>${count}/8 Teams</span><span>12 Gruppenspiele</span><span>1 Finale</span></div>
 </div>
 <div class="cup2026-crest-wrap"><img src="/static/banana-cup-crest.webp" alt="Offizielles Banana Cup Wappen" width="290" height="326"></div>
 </section>`;
}
function cupPartners2026(){
 return `<section class="cup2026-partner-section" aria-label="Offizielle Partner des Banana Cup">
 <div class="cup2026-partner-title"><span>UNSERE PARTNER</span><i aria-hidden="true"></i></div>
 <div class="cup2026-partner-grid">
  <article class="cup2026-sponsor" aria-label="FK Gaming – offizieller Sponsor">
   <div class="cup2026-partner-meta"><span class="cup2026-sponsor-symbol">★</span> OFFIZIELLER SPONSOR</div>
   <div class="cup2026-sponsor-art"><img src="/static/fk-gaming-sponsor.png" alt="FK Gaming – Play Your Way" loading="eager" width="460" height="268"></div>
   <div class="cup2026-partner-bottom"><strong>FK GAMING</strong><span>PARTNER DES BANANA CUP</span></div>
  </article>
  <a class="cup2026-media" href="https://www.instagram.com/proclubsmagazine/" rel="noopener noreferrer" target="_blank" aria-label="Offizieller Medienpartner PCM – Pro Clubs Magazine auf Instagram">
   <div class="cup2026-partner-meta">OFFIZIELLER MEDIENPARTNER</div>
   <div class="cup2026-media-logo"><img src="/static/pcm-official-media-partner.png" alt="PCM – Pro Clubs Magazine" width="118" height="118" loading="eager"></div>
   <div class="cup2026-partner-bottom"><strong>PCM <span>· Pro Clubs Magazine</span></strong><span>INSTAGRAM ↗</span></div>
  </a>
 </div></section>`;
}
function cupEditorBar2026(){
 if(!state.me.admin)return '';
 const available=state.clubs.length<8&&!state.generated;
 return `<div class="cup2026-editor-wrap"><div class="cup2026-editor shell">
 <div class="cup2026-edit-info"><span class="cup2026-edit-dot"></span><b>BEARBEITUNG AKTIV</b><small>Du siehst dieselbe Seite wie alle Besucher.</small></div>
 <div class="cup2026-edit-actions">
  <button data-action="add-team" class="btn btn-yellow btn-sm" ${available?'':'disabled'}>+ TEAM HINZUFÜGEN</button>
  <button data-action="manage-clubs" class="btn btn-outline btn-sm">TEAMS BEARBEITEN</button>
  ${!state.generated?`<button data-action="generate" class="btn btn-outline btn-sm" ${state.clubs.length===8?'':'disabled'}>SPIELPLAN STARTEN</button>`:''}
  <button data-action="nav" data-page="admin" class="btn btn-ghost btn-sm">WEITERE EINSTELLUNGEN</button>
 </div></div></div>`;
}
function cupNav2026(){
 if(state.cup.format!=='groups_final')return previousNavForCup2026();
 const links=[['overview','STARTSEITE'],['fixtures','GRUPPEN & SPIELPLAN'],['bracket','FINALE'],['clubs','TEAMS']];
 return `<header class="top cup2026-header"><div class="shell cup2026-header-inner">
 <button class="cup2026-brand" data-action="nav" data-page="overview" aria-label="Banana Cup Startseite"><img src="/static/banana-cup-crest-mini.webp" width="54" height="64" alt=""><span>BANANA <b>CUP</b><small>EA FC · BANANA UNITED</small></span></button>
 <nav class="cup2026-nav" aria-label="Seitennavigation">${links.map(([id,name])=>`<button data-action="nav" data-page="${id}" class="${page===id?'is-current':''}">${name}</button>`).join('')}</nav>
 <div class="cup2026-auth">${state.me.admin?`<span class="cup2026-admin-label">ADMIN</span><button class="cup2026-login" data-action="logout">ABMELDEN</button>`:`<button class="cup2026-login" data-action="admin-login">ADMIN-LOGIN <span aria-hidden="true">↗</span></button>`}</div>
 </div></header>${cupEditorBar2026()}`;
}
function cupOverview2026(){
 if(state.cup.format!=='groups_final')return previousOverviewForCup2026();
 return cupHomeHero2026()+cupPartners2026()+groupsFinalHeadline()+groupsScheduleLayout();
}
function cupFooter2026(){
 let base=previousFooterForCup2026();
 if(state.cup.format!=='groups_final')return base;
 return base.replace('</footer>',`<div class="cup2026-footer-sponsor"><span>SPONSOR</span><img src="/static/fk-gaming-sponsor.png" alt="FK Gaming" width="90" height="52"></div></footer>`);
}
const previousNavForCup2026=nav;
const previousOverviewForCup2026=overview;
const previousFooterForCup2026=footer;
nav=cupNav2026;
overview=cupOverview2026;
footer=cupFooter2026;
