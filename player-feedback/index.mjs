import {randomBytes,randomUUID,createHash,scryptSync,timingSafeEqual,generateKeyPairSync,createPrivateKey,sign,createECDH,hkdfSync,createCipheriv} from 'node:crypto';
const BASE='https://br-shy-rain-bh2pw7mz-feedback.compute.c-10.eu-central-1.aws.neon.tech';
const LOGO='data:image/webp;base64,UklGRrYGAABXRUJQVlA4IKoGAADwHQCdASpuAEQAPyl+sVUuKKSjN74tUcAlCWwAwvCu/W3HH5vRrtquee9If+E34DeYf8/QO+fcMpvd2bywIbLIgVrjyPfa/ct94wHYxR/3we40o0t/I8iDMcZgGDig/Wj/Gb7MdXYzerWaQ7bRVi4H4a7fhjgQA8SthQolq5Yef6AdZTIBXotChJSEMsHzm6+OkOgtGPFp1RVu6pITIJM7sojLDnNIFeCctlxG01C0lCiqT9yKUb5gQpxfhJykft3hNVutiBlhRaHco6mwj9MhnEl/G+Ux4uel2TG1egGnMcZgWNOroxcpelLzh4PqC7fxeXeNmmKzAAD+9wFNsakU3ag9oHfN3pz7S2T0hL1hPnHei6OdbNZ6zoLRSc/hZ7wPS4QDU/rvGlG8bxZjdxnHFKd5TeL+b/Tah7mT9IWXZgRds33oC+R0dkI17jV7nHXQOiMqvju3Lu7U5Orv0aqq8olp8y3v8blesje67TFOaQsen/32elE6TuXCmw8F8LlX3qQCHXIQTJR3p3s+K5oOifLq0HQQMlUjwS2MtuIo/XUC+UsQn5NKLCuS30klP0vrPeNj17S9lujoNBKoopA5iF8otLXOQFmpp+EtTQSJx58qTd7lUtqY4g29HUYu/UFJEWkgkdSJSc+F6cUlb1UST24UihstEnveOkJIp6Nc/o4QV4hiT8zFGs9jDm8WmhsYZ4XazgnGtHGjghAOX58O9hXF8IwhM5xsOgVLX3rGCKSGjBeU6PkwufRQ2nrK6pGh+U3ig9PwdhOEXxSaknheV/zgVm39NUIRWzvT30x87JmlUEfTqbYQ6lJmB1J1+K/gQppm1IhdMR+WRJq5VaZ1gfkGSb93hfgwjd3h8YOWsnAdHyyHowZ+54KQeFi4vVLOrDO7PdxmTF5jjA5jhLWA9iVSOuzUpZQCX2CWJhVFdnC/GnrKZaLCj0Tq3XzyHVK+GxoXfOwVz9d1dzU29GnSLkNSA8QnJcW3MbwOrtpffe1W3/3DebenPvH+LtA3D84sxkDH3/IEz2OMwGwLZQx3tJ4uPIAb1YFGY5Lua7EiPu4oTNJlZoVRqe5rjsvhBfCKGZ7S2TK62/UvAQ8D0ujQtneL2UeSXjCa+qKDN/l41K9vc3xBUl2NC/Q0dZGWYlCrFTRSy6ExKApelm86HHU8lJTgZFj0QdRriYClYF6puYHhn85YTmwN2bRiLujQpV5AtLjACBoWIH8bz3Fc+ntX/cHnbzm5LkWcbToD+Hl2lW+/4DHIYeKMdHkPwloNX9IHgl6NmuQDns9y+966vD2TXTjp4jtwPkCZ7LfnofpjV0b2bK+Yh/P6fOD3o2Okim10nN3sDQ3WDZxaVRWsFnWCJ9xzcqGQLUtIfMFfqolfMRzDU00KT7KSpzJRlqOgFI+w0pgGawK87ILEC3/3k+BtJQ70GtpLZw1rbIE26fkWH5cDwdE2PmysOPZNQaQ3XP3YV58f8JaLFY3AIJEzfkJPShVbk6O1I4/+4FvB4TCS3wltHYYcNdhgqyyJBE/SJSMUVXda/tXdwGy493b1brdMo+B0yASF/X1RSJTTCx8UX3Cz8+mN7stvh6lliaz8LMgRunCBV3t0E8sXN9ffmDCqRVnhyB6zdCcmXkMo9qc/8SXP063KJJZPGZuwZFBJj+EuQIbHaZKnxf8mKEUjXauNXuDLRCTU5KAVsb+jkTnjOuesH+ijYfDtYkPcqwI7jt8Ia6ioOaWVIdacFHg3Teh+FESp6Yx3tFVxwEfLcRTZ+/EzU+TWY5ndtzgUpNFn7nZAnklXqGz7IZwjiyO+qnGkrYY71JxpW5jlxFNtBcVrUuYTJilSIqkxaavZAJSrGyGGVnFQ8Y5pKBaRuJ9kpT7ehYpqNLeFQme2mf0P6yGCGsUaBmNGsnZHHsBnV5mzeS/A9GdhdqqmQ7gUoCBOUbX2QszCB/ihKxBWyPoZhU1iuujx0g6loYr1ump9UyXqZnfUCvbKBdWl57xgA1UPEruIe93qMYyhPdbbZw66IiPb4R+Y5Ssntgy50A0bGu4sCv9vESi/iq/dZ6NDu0iyTCqr1waDG2olD6sD74y+kBEdgmi3DOTk2qEBStP5o5M6TjMZ8jy7l/rMZGt9/ZJsOu4d9lfxXGCo0tZB4HDOiD2gUmf3vwayUTBS5EE/1av/+CFYYspblce2qPqr9/vNkdTAL5gPVgnFRfhFn3HgSi8WgHrEIUraibtsqZTdJIcp4hHiPnYVRulCQmbbN3rACqLjszNjqQbZoqR+AA==';
const Q=[
['team','Zufriedenheit mit Banana United','r'],['climate','Wohlbefinden und Teamklima','r'],['fun','Spass an Pro Clubs im Team','r'],['respect','Wertschätzung als Spieler','r'],['role','Zufriedenheit mit deiner Rolle','r'],['position','Zufriedenheit mit deiner Position','r'],['minutes','Zufriedenheit mit deiner Einsatzzeit','r'],['performance','Bewertung deiner eigenen Leistung','r'],['development','Zufriedenheit mit deiner Entwicklung','r'],['training','Zufriedenheit mit dem Training','r'],['organization','Zufriedenheit mit der Organisation','r'],['tactics','Zufriedenheit mit der Taktik','r'],['communication','Kommunikation im Team','r'],['leadership','Zufriedenheit mit der Vereinsleitung','r'],['pressure','Wie empfindest du den Leistungsdruck?','p'],['activity','Findest du deine Onlinetage genügend?','y'],['strength','Wo siehst du deine persönlichen Stärken?','t'],['weakness','Wo siehst du deine persönlichen Schwächen?','t'],['preferred','Auf welcher Position würdest du gerne häufiger spielen?','t'],['likes','Was gefällt dir besonders gut?','t'],['dislikes','Was gefällt dir nicht?','t'],['favorite','Wer ist deine Lieblingsperson im Team und warum?','t'],['harmony','Mit wem harmonierst du spielerisch am besten?','t'],['wishes','Was wünschst du dir von der Vereinsleitung?','t'],['other','Gibt es sonst etwas, das du ansprechen möchtest?','t']];
const AGG=['team','climate','role','position','fun','training','organization','tactics','communication','leadership'];
const H=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rand=()=>randomBytes(32).toString('hex'),sha=x=>createHash('sha256').update(x).digest('hex'),eq=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b)),pw=(p,s)=>scryptSync(p,s,64).toString('hex'), B=v=>v===true||v==='t'||v==='true', J=v=>typeof v==='string'?JSON.parse(v):v, uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function sql(query,...params){const conn=process.env.DATABASE_URL;if(!conn)throw Error('DATABASE_URL fehlt');const u=new URL(conn);const r=await fetch('https://'+u.hostname+'/sql',{method:'POST',headers:{'Content-Type':'application/json','Neon-Connection-String':conn,'Neon-Raw-Text-Output':'false','Neon-Array-Mode':'false'},body:JSON.stringify({query,params})});if(!r.ok){console.error('SQL HTTP '+r.status);throw Error('Datenbank nicht erreichbar')}return (await r.json()).rows||[]}
const one=async(q,...p)=>(await sql(q,...p))[0];

const as64=b=>Buffer.from(b).toString('base64url');
const from64=s=>Buffer.from(s,'base64url');
function allowedEndpoint(endpoint){try{const u=new URL(endpoint);return endpoint.length<=2048&&u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&(u.hostname==='fcm.googleapis.com'||u.hostname==='updates.push.services.mozilla.com'||u.hostname==='web.push.apple.com'||u.hostname.endsWith('.push.apple.com')||u.hostname==='wns.windows.com'||u.hostname.endsWith('.notify.windows.com'))}catch{return false}}
async function pushKeys(){
 let k=await one('SELECT * FROM feedback_push_keys WHERE id=1');
 if(!k){const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});const pub=publicKey.export({format:'jwk'}),priv=privateKey.export({format:'jwk'}),raw=Buffer.concat([Buffer.from([4]),from64(pub.x),from64(pub.y)]);await sql('INSERT INTO feedback_push_keys(id,private_jwk,public_key) VALUES(1,$1::jsonb,$2) ON CONFLICT DO NOTHING',JSON.stringify(priv),as64(raw));k=await one('SELECT * FROM feedback_push_keys WHERE id=1')}
 return k;
}
async function sendPushDevice(d,k){
 if(!allowedEndpoint(d.endpoint))return false;
 const endpoint=new URL(d.endpoint),jwk=J(k.private_jwk);
 const token=as64(JSON.stringify({typ:'JWT',alg:'ES256'}))+'.'+as64(JSON.stringify({aud:endpoint.origin,exp:Math.floor(Date.now()/1000)+3600,sub:BASE}));
 const jwt=token+'.'+as64(sign('sha256',Buffer.from(token),{key:createPrivateKey({key:jwk,format:'jwk'}),dsaEncoding:'ieee-p1363'}));
 const ua=from64(d.p256dh),auth=from64(d.auth),ecdh=createECDH('prime256v1'),pub=ecdh.generateKeys(),salt=randomBytes(16);
 const secret=ecdh.computeSecret(ua),info=Buffer.concat([Buffer.from('WebPush: info\0'),ua,pub]);
 const ikm=Buffer.from(hkdfSync('sha256',secret,auth,info,32));
 const cek=Buffer.from(hkdfSync('sha256',ikm,salt,Buffer.from('Content-Encoding: aes128gcm\0'),16));
 const nonce=Buffer.from(hkdfSync('sha256',ikm,salt,Buffer.from('Content-Encoding: nonce\0'),12));
 const cipher=createCipheriv('aes-128-gcm',cek,nonce);
 const plaintext=Buffer.concat([Buffer.from(JSON.stringify({title:'Banana United',body:'Du hast neues persönliches Feedback. Jetzt ansehen!'})),Buffer.from([2])]);
 const record=Buffer.concat([cipher.update(plaintext),cipher.final(),cipher.getAuthTag()]);
 const rs=Buffer.alloc(4);rs.writeUInt32BE(4096);
 const body=Buffer.concat([salt,rs,Buffer.from([pub.length]),pub,record]);
 const r=await fetch(d.endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),headers:{Authorization:'vapid t='+jwt+', k='+k.public_key,TTL:'86400',Urgency:'normal','Content-Type':'application/octet-stream','Content-Encoding':'aes128gcm'},body});
 if(r.status===404||r.status===410)await sql('UPDATE feedback_push_devices SET enabled=false WHERE endpoint=$1 AND player_id=$2',d.endpoint,d.player_id);
 return r.ok;
}
async function notifyFeedback(pid){try{const ds=await sql('SELECT * FROM feedback_push_devices WHERE player_id=$1 AND enabled LIMIT 10',pid);if(!ds.length)return {sent:0,total:0};const k=await pushKeys();const results=await Promise.allSettled(ds.map(d=>sendPushDevice(d,k)));return {sent:results.filter(r=>r.status==='fulfilled'&&r.value).length,total:ds.length}}catch(e){console.error('Push delivery unavailable');return {sent:0,total:-1}}}
const SW="self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('push',e=>{e.waitUntil(self.registration.showNotification('Banana United',{body:'Du hast neues persönliches Feedback. Jetzt ansehen!',tag:'bu-feedback',icon:'/app-icon.svg',data:{url:'/player'}}))});self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of cs){if(new URL(c.url).origin===self.location.origin){await c.navigate('/player');return c.focus()}}return self.clients.openWindow('/player')})())});";
const PUSH_JS=String.raw`
(function(){
 const panel=document.getElementById('push-panel');if(!panel)return;
 const status=document.getElementById('push-status'),enable=document.getElementById('push-enable'),disable=document.getElementById('push-disable'),notice=document.getElementById('feedback-live');
 const csrf=panel.dataset.csrf,api=async(url,values)=>{let r=await fetch(url,values?{method:'POST',body:new URLSearchParams({csrf,...values})}:{cache:'no-store'});if(!r.ok)throw Error('Nicht verfügbar');return r.json()};
 const supported='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
 if(!supported){status.textContent='Auf diesem Browser sind Handy-Pushs nicht verfügbar. Neue Feedbacks werden weiterhin hier angezeigt. Auf dem iPhone: Website zum Home-Bildschirm hinzufügen.';enable.hidden=true;disable.hidden=true}
 else{
 let regPromise=navigator.serviceWorker.register('/sw.js',{scope:'/'});regPromise.catch(()=>{status.textContent='Pushs konnten nicht eingerichtet werden.'});
 async function state(){try{let reg=await regPromise,sub=await reg.pushManager.getSubscription();let x=await api('/api/push/status',{endpoint:sub?.endpoint||''});enable.hidden=x.active;disable.hidden=!x.active;status.textContent=x.active?'Handy-Benachrichtigungen sind auf diesem Gerät aktiv.':'Aktiviere Benachrichtigungen einmalig, um neues Feedback sofort zu erhalten.'}catch{status.textContent='Push-Status konnte nicht geladen werden.'}}
 enable.addEventListener('click',async()=>{enable.disabled=true;try{let permission=await Notification.requestPermission();if(permission!=='granted'){status.textContent='Benachrichtigungen wurden nicht erlaubt. Du kannst sie in den Browser-Einstellungen freigeben.';return}const reg=await regPromise,k=await api('/api/push/key');const str=k.key.replace(/-/g,'+').replace(/_/g,'/');const key=Uint8Array.from(atob(str+'='.repeat((4-str.length%4)%4)),c=>c.charCodeAt(0));let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});await api('/api/push/subscribe',{subscription:JSON.stringify(sub.toJSON())});await state()}catch{status.textContent='Aktivierung nicht möglich. Prüfe Browser-Einstellungen und versuche es erneut.'}finally{enable.disabled=false}});
 disable.addEventListener('click',async()=>{try{const reg=await regPromise,sub=await reg.pushManager.getSubscription();if(sub){await api('/api/push/unsubscribe',{endpoint:sub.endpoint});await sub.unsubscribe()}await state()}catch{status.textContent='Deaktivierung fehlgeschlagen.'}});
 state();
 }
 let previous=panel.dataset.latest||'';
 async function poll(){try{const x=await api('/api/feedback/status');notice.hidden=!x.count;notice.textContent=x.count?'🔔 '+x.count+' neue(s) Feedback – jetzt ansehen.':'';if(x.latest&&x.latest!==previous){previous=x.latest;notice.hidden=false;notice.textContent='🔔 Neues Feedback ist eingetroffen. Tippe hier, um es anzusehen.'}}catch{}}
 setInterval(poll,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
})();
`;

const CSS='[hidden]{display:none!important}*{box-sizing:border-box}body{margin:0;background:#f5f5f1;color:#20201e;font:16px/1.55 system-ui,sans-serif}header{background:#151515;color:white;padding:15px max(4%,16px);display:flex;align-items:center;gap:14px;justify-content:space-between}header .brand{display:flex;gap:14px;align-items:center}header img{width:110px;border-radius:10px;background:#fff}header small{color:#ffd426;letter-spacing:.13em;font-weight:800}header strong{font-size:18px}header form{margin:0}header .header-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}header .header-actions .btn,header .header-actions button{white-space:nowrap}main{max-width:1160px;margin:auto;padding:28px 16px 55px}h1{font-size:clamp(29px,5vw,43px);line-height:1.12;letter-spacing:-1.3px;margin:10px 0 14px}h2{font-size:23px;letter-spacing:-.4px;margin:0 0 10px}h3{font-size:18px;margin:12px 0}p{margin:8px 0 16px}.muted{color:#62625b;font-size:14px}.eyebrow{font-size:12px;text-transform:uppercase;letter-spacing:2px;font-weight:850;color:#6d5700}.panel{background:white;border:1px solid #e0e0d7;border-radius:17px;padding:22px;margin:16px 0;box-shadow:0 3px 12px #00000006}.hero{background:#ffda22;border:0;padding:24px;color:#171717}.hero .muted{color:#514300}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.kpi{background:#fff;padding:18px;border:1px solid #e0e0d7;border-radius:13px}.kpi strong{display:block;font-size:34px;line-height:1.2}.split{display:grid;grid-template-columns:minmax(240px,310px) minmax(0,1fr);gap:16px}.nav{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0}.btn,button{display:inline-block;min-height:44px;border:0;border-radius:9px;background:#f9ce16;color:#171717;padding:11px 16px;font:inherit;font-weight:750;text-decoration:none;cursor:pointer}.alt{background:#efefe9;color:#222}.active{background:#181818;color:#fff}.dark{background:#171717;color:white}button:disabled{opacity:.5;cursor:not-allowed}label{display:block;font-weight:680;margin:13px 0 7px}input,select,textarea{display:block;width:100%;font:inherit;border:1px solid #c9c9c1;border-radius:9px;padding:11px;background:#fff;color:#171717}textarea{min-height:130px;resize:vertical}input[type=radio],input[type=checkbox]{width:auto;display:inline-block;accent-color:#181818}.scale{display:flex;flex-wrap:wrap;gap:6px}.scale label{background:#f1f1ec;border-radius:8px;padding:8px 10px;margin:0;font-weight:550}.scale label:has(:checked){background:#ffda22}.question{padding:15px 0;border-bottom:1px solid #eee}.answer{white-space:pre-wrap;overflow-wrap:anywhere}.list{display:flex;flex-direction:column;gap:6px;margin-top:12px}.player{padding:12px;border:1px solid #e1e1d8;border-radius:9px;text-decoration:none;color:#171717;display:flex;gap:8px;justify-content:space-between;align-items:center}.player.active{background:#181818;color:white}.pill{font-size:12px;border-radius:20px;padding:4px 8px;background:#e8eee5;color:#365c28;white-space:nowrap}.pending{background:#f3efdc;color:#66551b}.notice{background:#fff3c1;border-radius:9px;padding:12px}.ok{background:#e5f0e2;color:#234b22;border-radius:9px;padding:12px}.error{background:#fce6e0;color:#851f14;border-radius:9px;padding:12px}.stat{display:grid;grid-template-columns:1fr auto;gap:7px;margin:15px 0}.track{grid-column:1/-1;background:#eeeee8;height:10px;border-radius:10px;overflow:hidden}.fill{height:100%;background:#e8b900;border-radius:10px}.row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}.row input{flex:1;min-width:160px}.row form{margin:0}.round{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:end}.round label{margin-top:0}a{color:#574600}summary{cursor:pointer;font-weight:750}.foot{font-size:13px;color:#666;margin-top:35px}button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #827000;outline-offset:2px}@media(max-width:720px){header img{width:85px}header strong{font-size:15px}header small{font-size:10px}header{flex-wrap:wrap}header .header-actions .btn,header .header-actions button{padding:8px 10px;font-size:13px;min-height:40px}header .header-actions{margin-left:auto}.split{grid-template-columns:1fr}.grid{gap:7px}.kpi{padding:11px}.kpi strong{font-size:26px}.kpi .muted{font-size:12px}.panel{padding:16px}.round{grid-template-columns:1fr}main{padding:20px 12px 40px}.list{max-height:320px;overflow:auto}}';
const JS="document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(b){const i=document.getElementById(b.dataset.copy);try{await navigator.clipboard.writeText(i.value);b.textContent='Kopiert!'}catch{i.focus();i.select();b.textContent='Link markiert'}return}const p=e.target.closest('[data-png]');if(p){p.disabled=true;try{const r=await fetch(p.dataset.png);if(!r.ok)throw Error();const im=new Image(),u=URL.createObjectURL(await r.blob());im.onload=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1350;c.getContext('2d').drawImage(im,0,0);c.toBlob(blob=>{if(!blob){p.disabled=false;return}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='BU-Teamzufriedenheit.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);p.disabled=false});URL.revokeObjectURL(u)};im.onerror=()=>{p.disabled=false;URL.revokeObjectURL(u);alert('Grafik konnte nicht geladen werden.')};im.src=u}catch{p.disabled=false;alert('Grafik konnte nicht geladen werden.')}}});document.addEventListener('input',e=>{if(e.target.id==='search')document.querySelectorAll('[data-player]').forEach(a=>a.hidden=!a.dataset.player.toLowerCase().includes(e.target.value.toLowerCase()))});";
const DOC_MAX=8*1024*1024, DOC_CATEGORIES=['Trainingsfeedback','Regelwerk','Taktik','Allgemein'];
const DOC_CSS=' .doc-nav{margin:0 0 18px}.doc-table{overflow-x:auto}.doc-table table{border-collapse:collapse;width:100%;min-width:570px}.doc-table th,.doc-table td{text-align:left;padding:12px 8px;border-bottom:1px solid #eee;vertical-align:middle}.doc-table th{font-size:14px;color:#62625b}.doc-status{display:inline-block;border-radius:16px;padding:4px 9px;font-size:13px;font-weight:700;background:#f3efdc;color:#66551b}.doc-status.opened{background:#e9eef8;color:#25427c}.doc-status.confirmed{background:#e5f0e2;color:#234b22}.doc-card{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}.doc-card h2{margin:0 0 4px}.doc-meta{color:#62625b;font-size:14px}.doc-viewer{display:block;width:100%;height:75vh;min-height:360px;background:#e9e9e4;border:1px solid #deded7;border-radius:10px}.doc-list{display:grid;gap:10px}.doc-list .panel{margin:0} .doc-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.doc-actions form{margin:0}.doc-count{font-weight:750;color:#514300}.doc-access{display:grid;gap:10px}.doc-access .panel{margin:0}@media(max-width:720px){.doc-viewer{height:68vh;min-height:320px}.doc-actions .btn,.doc-actions button{flex:1;text-align:center}.doc-table td,.doc-table th{padding:9px 6px}}';
const DOC_JS=String.raw`
(()=>{
 const upload=document.getElementById('doc-upload');
 if(upload){
  const input=document.getElementById('pdf'),status=document.getElementById('upload-status'),button=document.getElementById('upload-submit');
  function validate(){const file=input.files&&input.files[0];const bad=file&&(file.size>8*1024*1024||file.size<8);input.setCustomValidity(bad?'Bitte wähle eine PDF-Datei bis 8 MB.':'');status.textContent=bad?'Die gewählte Datei ist zu gross oder leer.':file?'Ausgewählt: '+file.name+' ('+(file.size/1048576).toFixed(2)+' MB)':'';return !bad}
  input.addEventListener('change',validate);
  upload.addEventListener('submit',e=>{if(!validate()){e.preventDefault();input.reportValidity();return}button.disabled=true;button.textContent='PDF wird hochgeladen …';status.textContent='Bitte warte bis der Upload abgeschlossen ist.'});
  window.addEventListener('pageshow',()=>{button.disabled=false;button.textContent='PDF hochladen & veröffentlichen';validate()});
 }
 const el=document.getElementById('document-viewer');if(!el)return;
 const path='/player/documents/'+el.dataset.id+'/track',csrf=el.dataset.csrf,viewer=el.dataset.viewer;
 let active=false,loaded=false,tracked=false,pending=Promise.resolve();
 const payload=kind=>new URLSearchParams({csrf,viewer,kind});
 const send=kind=>{pending=pending.catch(()=>{}).then(async()=>{
  if((kind==='start'||kind==='beat')&&!active)return;
  const action=kind==='beat'&&!tracked?'start':kind;
  try{const r=await fetch(path,{method:'POST',body:payload(action),credentials:'same-origin',keepalive:true});if(!r.ok)throw Error();const data=await r.json();tracked=action!=='pause'&&data.tracking!==false}
  catch{tracked=false}
 });return pending};
 const visible=()=>document.visibilityState==='visible';
 function sync(){const ok=loaded&&visible();if(ok&&!active){active=true;tracked=false;send('start')}else if(!ok&&active){active=false;send('pause')}}
 el.addEventListener('load',()=>{loaded=true;sync()});
 setTimeout(()=>{if(!loaded&&el.contentWindow){loaded=true;sync()}},1500);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',sync);
 setInterval(()=>{sync();if(active)send('beat')},10000);
 window.addEventListener('pagehide',()=>{if(active){active=false;tracked=false;try{navigator.sendBeacon(path,payload('pause'))}catch{}}});
})();
`;
const formatDocTime=v=>{const s=Math.max(0,Number(v)||0);return Math.floor(s/60)+' min '+Math.floor(s%60)+' s'};
const formatDocDate=v=>v?new Date(v).toLocaleString('de-CH',{timeZone:'Europe/Zurich',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'–';
const formatDocSize=v=>Number(v)>=1048576?(Number(v)/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(Number(v)/1024))+' KB';
const docBadge=r=>r.confirmed_at?'<span class="doc-status confirmed">Gelesen bestätigt</span>':r.opened_at?'<span class="doc-status opened">Geöffnet</span>':'<span class="doc-status">Nicht geöffnet</span>';
const cleanDocName=s=>String(s||'Dokument.pdf').normalize('NFKC').replace(/[\p{C}]/gu,'').replace(/[\\/]/g,'_').trim().slice(0,190)||'Dokument.pdf';
const cleanDocCategory=s=>String(s||'Allgemein').normalize('NFKC').trim().replace(/\s+/gu,' ').slice(0,80)||'Allgemein';
const cleanDocTitle=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/gu,' ');
function adminNext(value){
 if(typeof value!=='string'||value.length>400)return '/admin';
 const [path,query]=value.split('?');
 if(path==='/admin')return query?'/admin?'+new URLSearchParams(query).toString():'/admin';
 if(path==='/admin/access'||path==='/admin/documents')return path;
 if(/^\/admin\/documents\/[a-f0-9-]+$/.test(path)&&uuid.test(path.split('/').at(-1)))return path;
 return '/admin/documents';
}
const PLAYER_SESSION_AGE=90*24*60*60;
function playerNext(value){
 if(value==='/player'||value==='/player/documents')return value;
 if(typeof value==='string'&&value.startsWith('/player/documents/')&&uuid.test(value.slice('/player/documents/'.length)))return value;
 return '/player';
}
function personalToken(value){
 if(typeof value!=='string'||value.length>500)return null;
 const v=value.trim();
 if(/^[a-f0-9]{64}$/.test(v))return v;
 try{const u=new URL(v);if(u.origin!==BASE||u.username||u.password)return null;return u.pathname.match(/^\/p\/([a-f0-9]{64})\/?$/)?.[1]||null}catch{return null}
}
function docSharePath(id){return '/player/documents/'+id}
function pdfRange(raw,size){
 if(!raw||!raw.startsWith('bytes=')||raw.includes(','))return null;
 const m=raw.match(/^bytes=(\d*)-(\d*)$/);
 if(!m||(!m[1]&&!m[2])||size<=0)return false;
 if(!m[1]){const tail=Number(m[2]);if(!Number.isSafeInteger(tail)||tail<=0)return false;return [Math.max(0,size-tail),size-1]}
 const start=Number(m[1]),end=m[2]?Number(m[2]):size-1;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start)return false;
 return [start,Math.min(end,size-1)];
}
async function boundedMultipart(req,max){
 const ct=req.headers.get('content-type')||'';
 if(!/^multipart\/form-data\s*;/i.test(ct))throw Error('Ungültiger Upload');
 if(Number(req.headers.get('content-length')||0)>max)throw Error('Zu gross');
 const reader=req.body?.getReader();if(!reader)throw Error('Keine Datei');
 let size=0,chunks=[];try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error('Zu gross')}chunks.push(value)}}finally{reader.releaseLock()}
 return new Request(req.url,{method:'POST',headers:{'content-type':ct},body:Buffer.concat(chunks,size)}).formData();
}

const SEC={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data: blob:; script-src 'self'; worker-src 'self'; manifest-src 'self'; frame-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
function response(body,status=200,extra={},cookies=[]){let h=new Headers({...SEC,'Content-Type':'text/html; charset=utf-8',...extra});for(const c of cookies)h.append('Set-Cookie',c);return new Response(body,{status,headers:h})}
const cook=(k,v,age=604800)=>k+'='+v+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
const red=(url,cookies=[])=>response('',303,{Location:url},cookies);
const btn=(url,text,cls='')=>'<a class="btn '+cls+'" href="'+H(url)+'">'+H(text)+'</a>';
const button=(text,cls='')=>'<button class="'+cls+'">'+H(text)+'</button>';
const field=(k,label,attrs='')=>'<label for="'+k+'">'+H(label)+'</label><input id="'+k+'" name="'+k+'" '+attrs+'>';
const ta=(k,label,v='',limit=2000)=>'<label for="'+k+'">'+H(label)+'</label><textarea id="'+k+'" name="'+k+'" maxlength="'+limit+'">'+H(v)+'</textarea>';
const linkbox=(id,url)=>'<div class="row"><input id="'+id+'" readonly aria-label="Link" value="'+H(url)+'"><button type="button" data-copy="'+id+'">Link kopieren</button></div>';
const opts=(k,q,t)=>{let a=t==='r'?Array.from({length:10},(_,i)=>String(i+1)):t==='y'?['Ja','Nein','Teilweise']:['Zu niedrig','Genau richtig','Zu hoch'];return '<label>'+H(q)+'</label><div class="scale">'+a.map(v=>'<label><input type="radio" name="'+k+'" value="'+H(v)+'" required> '+H(v)+'</label>').join('')+'</div>'};
function means(rows){if(rows.length<5)return [];return Q.filter(x=>AGG.includes(x[0])).map(([k,l])=>{const a=rows.map(r=>Number(J(r.answers)?.[k])).filter(v=>v>=1&&v<=10);return [l,a.length>=5?Math.round(a.reduce((s,v)=>s+v,0)/a.length*10)/10:null]}).filter(x=>x[1]!==null)}
const bars=a=>a.map(([l,v])=>'<div class="stat"><strong>'+H(l)+'</strong><span>'+v.toFixed(1).replace('.',',')+' / 10</span><div class="track"><div class="fill" style="width:'+v*10+'%"></div></div></div>').join('');
function graphic(rows,rid){let a=means(rows);if(!a.length)return null;return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="#f7f7f2"/><rect width="1080" height="240" fill="#151515"/><rect x="45" y="38" width="150" height="100" rx="12" fill="white"/><image href="'+LOGO+'" x="50" y="45" width="140" height="86"/><g font-family="Arial,sans-serif"><text x="220" y="80" fill="white" font-size="35" font-weight="bold">BANANA UNITED</text><text x="220" y="123" fill="#ffd426" font-size="25">PLAYER CHECK-IN</text><text x="45" y="202" fill="white" font-size="40" font-weight="bold">TEAMZUFRIEDENHEIT</text><text x="45" y="282" fill="#555" font-size="25">Anonymisierte Teamauswertung · Skala 1–10</text>'+a.map(([l,v],i)=>{let y=350+i*87;return '<text x="45" y="'+y+'" font-size="27" font-weight="bold">'+H(l)+'</text><text x="1035" y="'+y+'" text-anchor="end" font-size="28" font-weight="bold">'+v.toFixed(1).replace('.',',')+' / 10</text><rect x="45" y="'+(y+20)+'" width="990" height="16" rx="8" fill="#deded8"/><rect x="45" y="'+(y+20)+'" width="'+Math.round(v*99)+'" height="16" rx="8" fill="#e9b900"/>'}).join('')+'<text x="45" y="1265" fill="#555" font-size="23">Nur Teamdurchschnitte · Keine Einzelantworten</text><text x="45" y="1303" fill="#555" font-size="22">Umfragerunde '+H(rid)+'</text></g></svg>'}
export default async function handler(req){
 const u=new URL(req.url),path=u.pathname.replace(/\/$/,'')||'/',m=req.method;
 const cookie=k=>(req.headers.get('cookie')||'').match(new RegExp('(?:^|;\\s*)'+k+'=([a-f0-9]{64})(?:;|$)'))?.[1];
 const oldcsrf=cookie('bu_csrf'),csrf=oldcsrf||rand(),fresh=oldcsrf?[]:[cook('bu_csrf',csrf)];
 let sess=null,token=null;
 const form=(action,body)=>'<form method="post" action="'+H(action)+'"><input type="hidden" name="csrf" value="'+csrf+'">'+body+'</form>';
 const page=(body,status=200)=>response('<!doctype html><html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BU Player Feedback Center</title><style>'+CSS+DOC_CSS+'</style><link rel="manifest" href="/manifest.webmanifest"><script src="/assets.js" defer></script><script src="/push.js" defer></script></head><body><header><div class="brand"><img src="'+LOGO+'" alt="Banana United Wappen"><div><strong>BANANA UNITED</strong><br><small>PLAYER FEEDBACK</small></div></div><nav class="header-actions" aria-label="Kontozugang">'+btn(sess?.role==='admin'?'/admin':'/login',sess?.role==='admin'?'Admin-Übersicht':'Admin-Login','alt')+(sess?form('/logout',button('Abmelden','alt')):'')+'</nav></header><main>'+body+'<p class="foot">BU Player Feedback Center · Vertrauliche Einzelantworten</p></main></body></html>',status,{},fresh);
 const error=(title,msg,status=400,back=null)=>page('<div class="panel"><h1>'+H(title)+'</h1><p>'+H(msg)+'</p>'+btn(back||'/','Zurück','alt')+'</div>',status);
 const next=adminNext(u.searchParams.get('next')||'/admin');
 const adminLogin=()=>'/login?next='+encodeURIComponent(adminNext(path+u.search));
 const playerLoginPage=(target,note='',status=403)=>page('<div class="panel" style="max-width:560px;margin:30px auto"><span class="eyebrow">Spielerzugang</span><h1>'+ (target.startsWith('/player/documents/')?'Dokument öffnen':'Willkommen zurück')+'</h1><p>Füge deinen persönlichen Spielerzugangslink ein. Danach gelangst du direkt zur gewünschten Seite und bleibst auf diesem Browser bis zu 90 Tage angemeldet.</p>'+(note?'<p class="error" role="alert">'+H(note)+'</p>':'')+form('/player/login','<input type="hidden" name="next" value="'+H(target)+'">'+field('access','Dein persönlicher Spielerzugangslink','type="password" required maxlength="500" autocomplete="off" placeholder="Hier deinen Zugangslink einfügen"')+'<p>'+button('Anmelden & weiter','dark')+'</p>')+'<p class="muted">Du hast deinen Zugangslink nicht mehr? Frage die Vereinsleitung. Teile den persönlichen Link nicht mit anderen.</p></div>',status);
 const denied=()=>path.startsWith('/admin')?page('<div class="panel"><h1>Admin-Anmeldung erforderlich</h1><p>Bitte melde dich als Vereinsleitung an. Falls dein Login abgelaufen ist, wähle die PDF nach dem Anmelden erneut aus.</p>'+btn(adminLogin(),'Jetzt anmelden','dark')+'</div>',403):error('Kein Zugriff','Bitte öffne deinen persönlichen Spielerzugangslink.',403);
 const session=async(role,pid=null,target='/player')=>{
  const t=rand();
  if(role==='player'){
   await sql("INSERT INTO feedback_sessions(token_hash,player_id,role,expires) VALUES($1,$2,$3,now()+interval '90 days')",sha(t),pid,role);
   return red(playerNext(target),[...fresh,cook('bu_player_session',t,PLAYER_SESSION_AGE)]);
  }
  await sql('INSERT INTO feedback_sessions(token_hash,player_id,role) VALUES($1,$2,$3)',sha(t),pid,role);
  return red(next,[...fresh,cook('bu_admin_session',t)]);
 };
 try{
 if(path==='/documents.js'&&m==='GET')return response(DOC_JS,200,{'Content-Type':'application/javascript; charset=utf-8'});
 if(path==='/assets.js')return response(JS,200,{'Content-Type':'application/javascript; charset=utf-8'});
 if(path==='/push.js')return response(PUSH_JS,200,{'Content-Type':'application/javascript; charset=utf-8'});
 if(path==='/sw.js')return response(SW,200,{'Content-Type':'application/javascript; charset=utf-8','Service-Worker-Allowed':'/'});
 if(path==='/manifest.webmanifest')return response(JSON.stringify({id:'/',name:'Banana United Player Feedback',short_name:'BU Feedback',start_url:'/player',scope:'/',display:'standalone',background_color:'#f5f5f1',theme_color:'#171717',icons:[{src:'/app-icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any'}]}),200,{'Content-Type':'application/manifest+json'});
 if(path==='/app-icon.svg')return response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="32" fill="#ffd31b"/><text x="96" y="116" font-size="70" text-anchor="middle" font-family="Arial" font-weight="bold" fill="#171717">BU</text></svg>',200,{'Content-Type':'image/svg+xml'});
 if(path==='/healthz'){await sql('SELECT 1');return response('ok',200,{'Content-Type':'text/plain'})}
 if(!['GET','POST'].includes(m)&&!(m==='HEAD'&&/^\/(admin|player)\/documents\/[a-f0-9-]+\/file$/.test(path)))return error('Methode nicht erlaubt','',405);
 const wanted=path.startsWith('/admin')||path==='/login'||path==='/setup'?'admin':path.startsWith('/player')||path.startsWith('/api/')||path.startsWith('/survey/')||path.startsWith('/p/')||path.startsWith('/join/')?'player':null;
 const legacy=cookie('bu_session'),adminToken=cookie('bu_admin_session'),playerToken=cookie('bu_player_session');
 const candidates=wanted==='admin'?[adminToken,legacy]:wanted==='player'?[playerToken,legacy]:[adminToken,playerToken,legacy];
 for(const candidate of [...new Set(candidates.filter(Boolean))]){
  const result=await one('SELECT role,player_id,expires FROM feedback_sessions WHERE token_hash=$1 AND expires>now()',sha(candidate));
  if(result&&(!wanted||result.role===wanted)){sess=result;token=candidate;break}
 }
 const admin=sess?.role==='admin',player=sess?.role==='player';
 if(player&&m==='GET'&&(path==='/player'||path==='/player/documents'||(path.startsWith('/player/documents/')&&uuid.test(path.slice('/player/documents/'.length))))&&(token!==playerToken||new Date(sess.expires).getTime()<Date.now()+60*86400*1000)){
  // Refresh only real page navigations, never PDF chunks, tracking or API calls.
  const refreshed=await one("UPDATE feedback_sessions SET expires=now()+interval '90 days' WHERE token_hash=$1 AND role='player' AND expires>now() RETURNING expires",sha(token));
  if(refreshed)fresh.push(cook('bu_player_session',token,PLAYER_SESSION_AGE));
 }
 let f;if(m==='POST'){
  // Browsers can legitimately send Origin: null on normal form navigations
  // (Referrer-Policy: no-referrer). The role-aware session and random
  // double-submit CSRF token are authoritative; Fetch Metadata is extra defence.
  if(path.startsWith('/admin')&&!admin)return denied();
  if(req.headers.get('sec-fetch-site')==='cross-site')return error('Anfrage blockiert','Bitte öffne die Seite direkt und wiederhole den Vorgang.',403,path.startsWith('/admin/documents')?'/admin/documents':'/');
  if(path==='/admin/documents/upload'){
   if(!oldcsrf)return error('Formular abgelaufen','Du bist angemeldet. Öffne Dokumente erneut und wähle die PDF nochmals aus.',403,'/admin/documents');
   try{f=await boundedMultipart(req,DOC_MAX+65536)}catch{return error('Upload fehlgeschlagen','Bitte wähle eine gültige PDF-Datei bis 8 MB.',400,'/admin/documents')}
  }else{if(Number(req.headers.get('content-length')||0)>400000)return error('Zu grosse Anfrage','',413);let raw=await req.text();if(raw.length>400000)return error('Zu grosse Anfrage','',413);f=new URLSearchParams(raw)}
  if(!oldcsrf||!eq(oldcsrf,f.get('csrf')))return error('Formular abgelaufen','Bitte öffne die Seite erneut. Wenn du angemeldet bist, musst du dich nicht erneut anmelden.',403,path.startsWith('/admin/documents')?'/admin/documents':path.startsWith('/admin')?'/admin':path==='/login'?'/login':null);
 }
 const json=(x,status=200)=>response(JSON.stringify(x),status,{'Content-Type':'application/json'},fresh);
 if(path==='/admin/access'&&m==='GET'){
  if(!admin)return denied();
  const players=await sql('SELECT id,name,token FROM feedback_players ORDER BY lower(name)');
  const invite=await one('SELECT token FROM feedback_invites WHERE id=1');
  return page(btn('/admin','Admin-Übersicht','alt')+'<h1>Spielerzugänge</h1><p>Alle bestehenden persönlichen Zugangslinks. Jeder Link erlaubt den Zugriff auf die privaten Inhalte des jeweiligen Spielers. Bitte nur einzeln an die richtige Person senden.</p><div class="panel"><h2>Registrierungslink</h2>'+linkbox('access-invite',BASE+'/join/'+(invite?.token||''))+'</div><div class="doc-access">'+players.map((p,i)=>'<div class="panel"><h2>'+H(p.name)+'</h2>'+linkbox('access-'+i,BASE+'/p/'+p.token)+'</div>').join('')+'</div>');
 }
 if(path==='/admin/documents/upload'&&m==='POST'){
  if(!admin)return denied();
  const title=cleanDocTitle(f.get('title')),category=cleanDocCategory(f.get('category')),file=f.get('pdf');
  if(!title||title.length>160||/[\p{C}]/u.test(title)||/[\p{C}]/u.test(category))return error('Titel ungültig','Bitte gib einen Titel mit maximal 160 Zeichen ein.',400,'/admin/documents');
  if(!file||typeof file.arrayBuffer!=='function'||file.size<8||file.size>DOC_MAX)return error('PDF ungültig','Wähle eine PDF-Datei bis 8 MB.',400,'/admin/documents');
  const buf=Buffer.from(await file.arrayBuffer());
  if(buf.subarray(0,5).toString('ascii')!=='%PDF-')return error('PDF ungültig','Es können nur echte PDF-Dateien hochgeladen werden.',400,'/admin/documents');
  const name=cleanDocName(file.name);
  const uploadId=uuid.test(String(f.get('request_id')||''))?String(f.get('request_id')):randomUUID();
  await sql("INSERT INTO feedback_documents(id,title,category,file_name,pdf,size_bytes) VALUES($1,$2,$3,$4,decode($5,'base64'),$6) ON CONFLICT(id) DO NOTHING",uploadId,title,category,name,buf.toString('base64'),buf.length);
  return red('/admin/documents/'+uploadId+'?msg=uploaded',fresh);
 }
 if(path==='/player/login'){
  const target=playerNext(m==='POST'?f.get('next'):u.searchParams.get('next'));
  if(player)return red(target,fresh);
  if(m==='GET')return playerLoginPage(target,'',200);
  if(m==='POST'){
   const access=personalToken(f.get('access'));
   const p=access?await one('SELECT id FROM feedback_players WHERE token=$1',access):null;
   if(!p)return playerLoginPage(target,'Der Zugangslink ist ungültig. Bitte kopiere deinen eigenen Link vollständig.',403);
   return session('player',p.id,target);
  }
 }
 const docRoute=path.match(/^\/(admin|player)\/documents(?:\/([a-f0-9-]+))?(?:\/(file|track|confirm|edit|archive))?$/);
 if(docRoute){
  const [,role,id,action]=docRoute;
  if(role==='player'&&!player&&m==='GET'&&!action)return playerLoginPage(playerNext(path));
  if((role==='admin'&&!admin)||(role==='player'&&!player))return denied();
  if(id&&!uuid.test(id))return error('Dokument nicht gefunden','',404);
  if(!id&&action)return error('Seite nicht gefunden','',404);
  if(!id&&m==='GET'){
   if(admin){
    const [docs,players]=await Promise.all([sql('SELECT d.id,d.title,d.category,d.file_name,d.size_bytes,d.created_at,d.archived_at,count(r.player_id)::int AS opened,count(r.confirmed_at)::int AS confirmed FROM feedback_documents d LEFT JOIN feedback_document_reads r ON r.document_id=d.id GROUP BY d.id ORDER BY d.archived_at IS NOT NULL,d.created_at DESC'),one('SELECT count(*)::int AS count FROM feedback_players')]);
    const total=Number(players.count), archived=docs.filter(d=>d.archived_at), active=docs.filter(d=>!d.archived_at);
    const cards=arr=>arr.map(d=>'<div class="panel doc-card"><div><h2>'+H(d.title)+'</h2><div class="doc-meta">'+H(d.category)+' · '+formatDocSize(d.size_bytes)+' · '+formatDocDate(d.created_at)+'</div><p class="doc-meta">'+d.opened+' / '+total+' geöffnet · '+d.confirmed+' / '+total+' bestätigt</p></div>'+btn('/admin/documents/'+d.id,d.archived_at?'Auswertung & Details':'Teilen & Auswertung','dark')+(d.archived_at?'':'<div style="width:100%"><label>Direktlink für Spieler</label>'+linkbox('doc-'+d.id,BASE+docSharePath(d.id))+'</div>')+'</div>').join('');
    return page('<div class="nav doc-nav">'+btn('/admin','Admin-Übersicht','alt')+btn('/admin/access','Spielerzugänge','alt')+'</div><h1>Dokumente</h1><p>Trainingsfeedbacks, Regelwerke und weitere PDFs für alle registrierten Spieler. Lade neue Dokumente hoch und kontrolliere Öffnungen, ungefähre Ansichtszeit und Lesebestätigungen.</p><div class="panel"><h2>PDF veröffentlichen</h2><form id="doc-upload" method="post" action="/admin/documents/upload" enctype="multipart/form-data"><input type="hidden" name="csrf" value="'+csrf+'"><input type="hidden" name="request_id" value="'+randomUUID()+'">'+field('title','Dokumentname','required maxlength="160" placeholder="Training 30.12.2026 – Feedback"')+'<label for="category">Kategorie</label><input id="category" name="category" list="doc-categories" maxlength="80" value="Trainingsfeedback"><datalist id="doc-categories">'+DOC_CATEGORIES.map(c=>'<option value="'+H(c)+'">').join('')+'</datalist><label for="pdf">PDF-Datei (max. 8 MB)</label><input id="pdf" name="pdf" type="file" accept="application/pdf,.pdf" required><p class="muted">Das Dokument wird nach dem Upload sofort für alle Spieler sichtbar.</p><p id="upload-status" class="muted" role="status" aria-live="polite"></p><button id="upload-submit" class="dark" type="submit">PDF hochladen &amp; veröffentlichen</button></form><script src="/documents.js" defer></script></div><h2>Veröffentlichte Dokumente ('+active.length+')</h2><div class="doc-list">'+(cards(active)||'<div class="panel">Noch keine Dokumente hochgeladen.</div>')+'</div>'+(archived.length?'<details class="panel"><summary>Archivierte Dokumente ('+archived.length+')</summary><div class="doc-list" style="margin-top:15px">'+cards(archived)+'</div></details>':''));
   }
   const docs=await sql('SELECT d.id,d.title,d.category,d.size_bytes,d.created_at,r.opened_at,r.confirmed_at,r.active_seconds FROM feedback_documents d LEFT JOIN feedback_document_reads r ON r.document_id=d.id AND r.player_id=$1 WHERE d.archived_at IS NULL ORDER BY d.created_at DESC',sess.player_id);
   return page(btn('/player','Meine Übersicht','alt')+'<h1>Dokumente</h1><p class="notice">Die Vereinsleitung sieht, ob du Dokumente geöffnet bzw. als gelesen bestätigt hast, und die ungefähre Zeit, in der der Dokumentenviewer sichtbar war.</p><div class="doc-list">'+(docs.length?docs.map(d=>'<div class="panel doc-card"><div><h2>'+H(d.title)+'</h2><div class="doc-meta">'+H(d.category)+' · '+formatDocSize(d.size_bytes)+' · '+formatDocDate(d.created_at)+'</div><p>'+docBadge(d)+'</p></div>'+btn('/player/documents/'+d.id,'PDF ansehen','dark')+'</div>').join(''):'<div class="panel">Noch keine Dokumente verfügbar.</div>')+'</div>');
  }
  if(!id)return error('Methode nicht erlaubt','',405);
  const d=await one('SELECT id,title,category,file_name,size_bytes,created_at,archived_at FROM feedback_documents WHERE id=$1',id);
  if(!d||(player&&d.archived_at))return error('Dokument nicht verfügbar','',404);
  if(action==='file'&&(m==='GET'||m==='HEAD')){
   const size=Number(d.size_bytes),range=m==='HEAD'?null:pdfRange(req.headers.get('range'),size);
   const headers={...SEC,'Content-Type':'application/pdf','Accept-Ranges':'bytes','Content-Disposition':"inline; filename=\"document.pdf\"; filename*=UTF-8''"+encodeURIComponent(d.file_name).replace(/['()*]/g,c=>'%'+c.charCodeAt(0).toString(16)),'X-Frame-Options':'SAMEORIGIN','Content-Security-Policy':"default-src 'none'; frame-ancestors 'self'"};
   if(range===false)return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size,'Content-Length':'0'}});
   const [begin,end]=range||[0,size-1],length=end-begin+1;
   headers['Content-Length']=String(length);
   if(range)headers['Content-Range']='bytes '+begin+'-'+end+'/'+size;
   if(m==='HEAD')return new Response(null,{status:200,headers});
   const file=await one("SELECT encode(substring(pdf from $3::int for $4::int),'base64') AS data FROM feedback_documents WHERE id=$1 AND ($2::boolean OR archived_at IS NULL)",id,admin,begin+1,length);
   if(!file)return error('Dokument nicht verfügbar','',404);
   const buf=Buffer.from(file.data,'base64');
   return new Response(buf,{status:range?206:200,headers});
  }
  if(admin&&action==='edit'&&m==='POST'){
   const title=cleanDocTitle(f.get('title')),category=cleanDocCategory(f.get('category'));
   if(!title||title.length>160||/[\p{C}]/u.test(title)||/[\p{C}]/u.test(category))return error('Titel ungültig','Bitte gib einen Titel mit maximal 160 Zeichen ein.');
   await sql('UPDATE feedback_documents SET title=$1,category=$2 WHERE id=$3',title,category,id);return red('/admin/documents/'+id+'?msg=saved',fresh);
  }
  if(admin&&action==='archive'&&m==='POST'){
   const archive=f.get('state')==='archive'?true:f.get('state')==='restore'?false:!d.archived_at;await sql('UPDATE feedback_documents SET archived_at=CASE WHEN $2::boolean THEN COALESCE(archived_at,now()) ELSE NULL END WHERE id=$1',id,archive);return red('/admin/documents/'+id+'?msg=visibility',fresh);
  }
  if(admin&&!action&&m==='GET'){
   const rows=await sql('SELECT p.id,p.name,p.token,r.opened_at,r.last_opened_at,r.active_seconds,r.confirmed_at FROM feedback_players p LEFT JOIN feedback_document_reads r ON r.player_id=p.id AND r.document_id=$1 ORDER BY lower(p.name)',id);
   const opened=rows.filter(r=>r.opened_at).length,confirmed=rows.filter(r=>r.confirmed_at).length;
   const share=d.archived_at?'':'<div class="panel"><h2>PDF teilen</h2><p>Dieser Direktlink ist für den Teamchat gedacht. Angemeldete Spieler gelangen sofort zur PDF. Andere melden sich mit ihrem eigenen Zugangslink an.</p>'+linkbox('doc-share',BASE+docSharePath(id))+'<details style="margin-top:16px"><summary>Persönliche Direktlinks mit automatischer Anmeldung</summary><p class="notice">Diese Links öffnen zugleich das private Spielerkonto. Nur einzeln an die jeweilige Person senden – niemals in den Gruppenchat.</p>'+rows.map(r=>'<div style="margin-top:12px"><label>'+H(r.name)+'</label>'+linkbox('doc-person-'+r.id,BASE+'/p/'+r.token+'?next='+encodeURIComponent(docSharePath(id)))+'</div>').join('')+'</details></div>';
   const note={uploaded:'PDF veröffentlicht.',saved:'Dokumentname und Kategorie gespeichert.',visibility:'Sichtbarkeit aktualisiert.'}[u.searchParams.get('msg')];
   return page(btn('/admin/documents','Alle Dokumente','alt')+'<h1>'+H(d.title)+'</h1><div class="doc-meta">'+H(d.category)+' · '+formatDocSize(d.size_bytes)+' · '+formatDocDate(d.created_at)+'</div>'+(note?'<p class="ok">'+H(note)+'</p>':'')+(d.archived_at?'<p class="notice">Archiviert – Spieler können das Dokument nicht mehr öffnen.</p>':'')+share+'<div class="grid" style="margin:20px 0"><div class="kpi"><strong>'+opened+' / '+rows.length+'</strong><span class="muted">Geöffnet</span></div><div class="kpi"><strong>'+confirmed+' / '+rows.length+'</strong><span class="muted">Gelesen bestätigt</span></div><div class="kpi"><strong>'+(rows.length-opened)+'</strong><span class="muted">Noch nicht geöffnet</span></div></div><div class="panel"><h2>Lesestatus je Spieler</h2><p class="muted">Die Ansichtszeit ist eine Schätzung: sichtbarer PDF-Viewer, keine Garantie für tatsächliches Lesen. Die Spieler bestätigen selbst, dass sie gelesen haben.</p><div class="doc-table"><table><thead><tr><th>Spieler</th><th>Status</th><th>Ansichtszeit</th><th>Erstmals geöffnet</th><th>Bestätigt am</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><strong>'+H(r.name)+'</strong></td><td>'+docBadge(r)+'</td><td>'+formatDocTime(r.active_seconds)+'</td><td>'+formatDocDate(r.opened_at)+'</td><td>'+formatDocDate(r.confirmed_at)+'</td></tr>').join('')+'</tbody></table></div><p>'+btn('/admin/documents/'+id,'Status aktualisieren','alt')+'</p></div><div class="panel"><h2>Dokument verwalten</h2>'+form('/admin/documents/'+id+'/edit',field('title','Dokumentname','required maxlength="160" value="'+H(d.title)+'"')+field('category','Kategorie','required maxlength="80" value="'+H(d.category)+'"')+'<p>'+button('Änderungen speichern','dark')+'</p>')+'<div class="doc-actions"><a class="btn alt" href="/admin/documents/'+id+'/file" target="_blank" rel="noopener">PDF öffnen</a>'+form('/admin/documents/'+id+'/archive','<input type="hidden" name="state" value="'+(d.archived_at?'restore':'archive')+'">'+button(d.archived_at?'Wieder veröffentlichen':'Archivieren','alt'))+'</div><p class="muted">Beim Archivieren bleiben PDF und Lesestatistiken erhalten.</p></div>');
  }
  if(player&&action==='track'&&m==='POST'){
   const kind=f.get('kind'),viewer=f.get('viewer')||'';
   if(!/^[a-f0-9]{64}$/.test(viewer)||!['start','beat','pause'].includes(kind))return json({error:'invalid'},400);
   if(kind==='start'){
    await sql("INSERT INTO feedback_document_reads(document_id,player_id,viewer_id,last_tick) VALUES($1,$2,$3,now()) ON CONFLICT(document_id,player_id) DO UPDATE SET viewer_id=EXCLUDED.viewer_id,last_tick=now(),last_opened_at=now()",id,sess.player_id,viewer);
   }else{
    const changed=await sql("UPDATE feedback_document_reads SET active_seconds=active_seconds+CASE WHEN last_tick IS NOT NULL AND now()-last_tick<=interval '25 seconds' THEN LEAST(12,GREATEST(0,floor(extract(epoch FROM now()-last_tick))::int)) ELSE 0 END,last_tick=CASE WHEN $4='pause' THEN NULL ELSE now() END,viewer_id=CASE WHEN $4='pause' THEN NULL ELSE viewer_id END WHERE document_id=$1 AND player_id=$2 AND viewer_id=$3 RETURNING active_seconds",id,sess.player_id,viewer,kind);
    return json({ok:true,tracking:kind!=='pause'&&!!changed.length});
   }
   return json({ok:true,tracking:true});
  }
  if(player&&action==='confirm'&&m==='POST'){
   await sql('INSERT INTO feedback_document_reads(document_id,player_id,confirmed_at) VALUES($1,$2,now()) ON CONFLICT(document_id,player_id) DO UPDATE SET confirmed_at=COALESCE(feedback_document_reads.confirmed_at,now())',id,sess.player_id);
   return red('/player/documents/'+id+'?confirmed=1',fresh);
  }
  if(player&&!action&&m==='GET'){
   const r=await one('INSERT INTO feedback_document_reads(document_id,player_id) VALUES($1,$2) ON CONFLICT(document_id,player_id) DO UPDATE SET last_opened_at=now() RETURNING opened_at,confirmed_at,active_seconds',id,sess.player_id);
   return page(btn('/player/documents','Alle Dokumente','alt')+'<h1>'+H(d.title)+'</h1><p class="doc-meta">'+H(d.category)+' · '+formatDocSize(d.size_bytes)+'</p><p>'+docBadge(r)+'</p><p class="notice">Deine Öffnung und die ungefähre sichtbare Ansichtszeit dieses Viewers werden für die Vereinsleitung erfasst. Bitte bestätige erst nach dem Lesen.</p><iframe class="doc-viewer" title="'+H(d.title)+'" id="document-viewer" data-id="'+id+'" data-csrf="'+csrf+'" data-viewer="'+rand()+'" src="/player/documents/'+id+'/file"></iframe><script src="/documents.js" defer></script><div class="panel"><div class="doc-actions"><a class="btn alt" href="/player/documents/'+id+'/file" target="_blank" rel="noopener">PDF separat öffnen</a>'+(r.confirmed_at?'<span class="ok">Gelesen bestätigt – vielen Dank!</span>':form('/player/documents/'+id+'/confirm',button('Ich habe das Dokument gelesen','dark')) )+'</div><p class="muted">Falls das PDF auf deinem Gerät nicht im Viewer dargestellt wird, öffne es separat. Die Zeit ausserhalb des Viewers wird nicht gemessen.</p></div>');
  }
  return error('Aktion nicht gefunden','',404);
 }

 if(path.startsWith('/api/')){
 if(!player)return json({error:'unauthorized'},403);
 if(path==='/api/feedback/status'&&m==='GET'){const x=await one("SELECT count(*)::int AS count,max(feedback_updated_at)::text AS latest FROM feedback_answers WHERE player_id=$1 AND feedback_updated_at IS NOT NULL AND (feedback_read_at IS NULL OR feedback_read_at<feedback_updated_at) AND btrim(feedback)<>''",sess.player_id);return json(x)}
 if(path==='/api/push/key'&&m==='GET'){const k=await pushKeys();return json({key:k.public_key})}
 if(path==='/api/push/status'&&m==='POST'){const d=await one('SELECT enabled FROM feedback_push_devices WHERE player_id=$1 AND endpoint=$2',sess.player_id,f.get('endpoint')||'');return json({active:B(d?.enabled)})}
 if(path==='/api/push/subscribe'&&m==='POST'){let d;try{d=JSON.parse(f.get('subscription')||'')}catch{return json({error:'invalid'},400)}const endpoint=d?.endpoint,pk=d?.keys?.p256dh,auth=d?.keys?.auth;if(typeof endpoint!=='string'||!allowedEndpoint(endpoint)||typeof pk!=='string'||typeof auth!=='string'||!/^[a-zA-Z0-9_-]{87}$/.test(pk)||!/^[a-zA-Z0-9_-]{22}$/.test(auth)||from64(pk)[0]!==4)return json({error:'invalid'},400);try{const e=createECDH('prime256v1');e.generateKeys();e.computeSecret(from64(pk))}catch{return json({error:'invalid'},400)}
 const x=await sql('INSERT INTO feedback_push_devices(endpoint,player_id,p256dh,auth) VALUES($1,$2,$3,$4) ON CONFLICT(endpoint) DO UPDATE SET p256dh=EXCLUDED.p256dh,auth=EXCLUDED.auth,enabled=true,updated_at=now() WHERE feedback_push_devices.player_id=EXCLUDED.player_id RETURNING endpoint',endpoint,sess.player_id,pk,auth);return json({active:!!x.length},x.length?200:409)}
 if(path==='/api/push/unsubscribe'&&m==='POST'){await sql('UPDATE feedback_push_devices SET enabled=false WHERE endpoint=$1 AND player_id=$2',f.get('endpoint')||'',sess.player_id);return json({active:false})}
 return json({error:'not found'},404)}
 if(path==='/player/read-feedback'&&m==='POST'){if(!player)return denied();await sql('UPDATE feedback_answers SET feedback_read_at=now() WHERE player_id=$1 AND feedback_updated_at IS NOT NULL',sess.player_id);return red('/player',fresh)}

 if(path==='/logout'&&m==='POST'){for(const t of [...new Set([adminToken,playerToken,legacy].filter(Boolean))])await sql('DELETE FROM feedback_sessions WHERE token_hash=$1',sha(t));return red('/',[...fresh,cook('bu_session','',0),cook('bu_admin_session','',0),cook('bu_player_session','',0)])}
 if(path==='/')return sess?red(admin?'/admin':'/player',fresh):page('<div class="panel hero"><span class="eyebrow">Deine Meinung zählt</span><h1>Player Feedback Center</h1><p>Gemeinsam besser werden. Spieler nutzen ihren persönlichen Zugangslink.</p>'+btn('/player/login','Spieler – anmelden','dark')+' '+btn('/login','Vereinsleitung – anmelden','dark')+'</div>');
 if(path==='/setup'||path==='/login'){
 const a=await one('SELECT * FROM feedback_admin WHERE id=1');if(!a)return error('Einrichtung fehlt','Bitte kontaktiere die Vereinsleitung.',503);const setup=path==='/setup';
 if(setup&&a.password_hash)return red('/login',fresh);
 if(!setup&&!a.password_hash)return red('/setup',fresh);
 if(admin)return red(next,fresh);
 let note='';
 if(m==='POST'){
 const p=f.get('password')||'', code=f.get('code')||'';
 const key='admin';let count=await one("INSERT INTO feedback_attempts(key,count) VALUES($1,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN feedback_attempts.started<now()-interval '15 minutes' THEN 1 ELSE feedback_attempts.count+1 END,started=CASE WHEN feedback_attempts.started<now()-interval '15 minutes' THEN now() ELSE feedback_attempts.started END RETURNING count",key);
 if(Number(count.count)>12)return error('Zu viele Anmeldeversuche','Bitte versuche es in 15 Minuten erneut.',429);
 if(setup){if(p.length>=12&&p.length<=128&&p===f.get('repeat')&&code.length<=128&&eq(sha(code.trim()),a.setup_hash)){const salt=rand(),r=await sql('UPDATE feedback_admin SET password_hash=$1,salt=$2,setup_hash=NULL WHERE id=1 AND password_hash IS NULL AND setup_hash=$3 RETURNING id',pw(p,salt),salt,a.setup_hash);if(r.length){await sql('DELETE FROM feedback_attempts WHERE key=$1',key);return session('admin')}}note='Einrichtungscode oder Passwörter stimmen nicht. Das Passwort braucht mindestens 12 Zeichen.'}
 else{if(p.length<=128&&a.salt&&eq(pw(p,a.salt),a.password_hash)){await sql('DELETE FROM feedback_attempts WHERE key=$1',key);return session('admin')}note='Das Passwort ist nicht korrekt.'}
 }
 return page('<div class="panel" style="max-width:560px;margin:30px auto"><span class="eyebrow">Nur Vereinsleitung</span><h1>'+(setup?'Adminzugang einrichten':'Willkommen zurück')+'</h1><p class="muted">'+(setup?'Einmalig Einrichtungscode eingeben und ein eigenes Passwort festlegen.':'Melde dich an, um Antworten und Feedback zu verwalten.')+'</p>'+(note?'<p class="error">'+H(note)+'</p>':'')+form(path+(next!=='/admin'?'?next='+encodeURIComponent(next):''),(setup?field('code','1. Einrichtungscode','required autocomplete="off" maxlength="128"'):'')+field('password',setup?'2. Eigenes Passwort (mind. 12 Zeichen)':'Passwort','required type="password" maxlength="128" '+(setup?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"'))+(setup?field('repeat','3. Passwort wiederholen','required type="password" minlength="12" maxlength="128" autocomplete="new-password"'):'')+'<p style="margin-top:20px">'+button(setup?'Adminzugang erstellen':'Anmelden','dark')+'</p>')+'</div>');
 }
 const join=path.match(/^\/join\/([a-f0-9]{64})$/);
 if(join){const invite=await one('SELECT token FROM feedback_invites WHERE id=1');if(!invite||!eq(invite.token,join[1]))return error('Einladung ungültig','Bitte frage die Vereinsleitung nach einem neuen Link.',404);let note='',name='';
 if(m==='POST'){name=(f.get('name')||'').normalize('NFKC').trim().replace(/\s+/gu,' ');if(name.length<2||name.length>80||/[\p{C}]/u.test(name)||f.get('confirm')!=='yes')note='Bitte gib deinen eigenen Spielernamen ein.';else{const p=await one('INSERT INTO feedback_players(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING token',name);if(p){return page('<div class="panel hero"><h1>Willkommen, '+H(name)+'!</h1><p>Dein Zugang wurde erstellt. Du kannst jetzt direkt die Umfrage ausfüllen.</p>'+btn('/p/'+p.token,'Jetzt zur Umfrage','dark')+'</div><div class="panel"><h2>Dein persönlicher Link</h2><p>Speichere ihn. Gib ihn nicht weiter – damit kannst du deine Antworten und das Feedback lesen.</p>'+linkbox('private',BASE+'/p/'+p.token)+'</div>')}note='Dieser Name ist schon registriert. Bitte nutze deinen persönlichen Link oder frage die Vereinsleitung.'}}
 return page('<div class="panel" style="max-width:650px;margin:auto"><span class="eyebrow">Spielerregistrierung</span><h1>Dein Feedback zählt.</h1><p>Die Vereinsleitung kann deine Antworten sehen. Andere Spieler haben keinen Zugriff darauf.</p>'+(note?'<p class="error">'+H(note)+'</p>':'')+form(path,field('name','Dein Spielername','required maxlength="80" autocomplete="nickname" value="'+H(name)+'"')+'<label><input type="checkbox" name="confirm" value="yes" required> Ich verwende meinen eigenen Namen.</label><p>'+button('Zugang erstellen','dark')+'</p>')+'</div>')}
 const pl=path.match(/^\/p\/([a-f0-9]{64})$/);if(pl&&m==='GET'){const p=await one('SELECT id FROM feedback_players WHERE token=$1',pl[1]);if(!p)return error('Link ungültig','Bitte frage die Vereinsleitung.',404);return session('player',p.id,playerNext(u.searchParams.get('next')))}
 if(path==='/player'&&m==='GET'){
 if(!player)return playerLoginPage('/player');const p=await one('SELECT * FROM feedback_players WHERE id=$1',sess.player_id);if(!p)return denied();const rs=await sql('SELECT r.*,a.answers,a.feedback,a.feedback_updated_at,a.feedback_read_at FROM feedback_rounds r LEFT JOIN feedback_answers a ON a.round_id=r.id AND a.player_id=$1 WHERE r.opened OR a.player_id IS NOT NULL ORDER BY r.id DESC',p.id);
 const unread=rs.filter(r=>r.feedback&&r.feedback_updated_at&&(!r.feedback_read_at||new Date(r.feedback_updated_at)>new Date(r.feedback_read_at)));
 const latest=unread.map(r=>String(r.feedback_updated_at)).sort().at(-1)||'';
 const docCount=await one('SELECT count(*)::int AS total,count(*) FILTER (WHERE r.opened_at IS NULL)::int AS unread FROM feedback_documents d LEFT JOIN feedback_document_reads r ON r.document_id=d.id AND r.player_id=$1 WHERE d.archived_at IS NULL',p.id);
 return page('<div class="panel hero"><h1>Hallo '+H(p.name)+'!</h1><p>Hier findest du deine Umfragen und das persönliche Feedback der Vereinsleitung.</p></div><div class="panel doc-card"><div><h2>Dokumente &amp; Trainingsfeedback</h2><p class="doc-meta">'+Number(docCount.total)+' Dokument(e) · '+Number(docCount.unread)+' noch nicht geöffnet</p></div>'+btn('/player/documents','Dokumente ansehen','dark')+'</div><div class="panel" id="push-panel" data-csrf="'+csrf+'" data-latest="'+H(latest)+'"><h2>🔔 Benachrichtigungen</h2><p id="push-status" class="muted">Benachrichtigungen auf deinem Gerät aktivieren.</p><button id="push-enable" type="button">Handy-Benachrichtigungen aktivieren</button> <button id="push-disable" type="button" class="alt" hidden>Deaktivieren</button><p class="muted">Auf dem iPhone funktioniert Hintergrund-Push nur nach Hinzufügen zum Home-Bildschirm.</p><a id="feedback-live" class="btn dark" href="/player#feedback" '+(unread.length?'':'hidden')+'>🔔 '+unread.length+' neue(s) Feedback – jetzt ansehen</a></div><div id="feedback"></div>'+(unread.length?'<div class="panel ok"><strong>Neues persönliches Feedback</strong><p>Deine Vereinsleitung hat dir Feedback zurückgegeben.</p>'+form('/player/read-feedback',button('Als gelesen markieren','alt'))+'</div>':'')+rs.map(r=>'<div class="panel"><h2>'+H(r.title)+'</h2>'+(r.answers?'<span class="pill">Ausgefüllt</span><h3>Dein Feedback</h3><p class="answer">'+H(r.feedback||'Noch kein Feedback vorhanden.')+'</p><details><summary>Meine Antworten ansehen</summary>'+Q.map(([k,q])=>'<p><strong>'+H(q)+'</strong><br><span class="answer">'+H(J(r.answers)[k]??'–')+'</span></p>').join('')+'</details>':btn('/survey/'+r.id,'Umfrage ausfüllen','dark'))+'</div>').join('')+'<details class="panel"><summary>Meinen Zugangslink sichern</summary><p>Nur für dich bestimmt.</p>'+linkbox('own',BASE+'/p/'+p.token)+'</details>')
 }
 const sv=path.match(/^\/survey\/(\d+)$/);if(sv){if(!player)return denied();const rid=sv[1],r=await one('SELECT * FROM feedback_rounds WHERE id=$1 AND opened',rid);if(!r)return error('Umfrage geschlossen','Diese Runde ist nicht mehr offen.',404);if(await one('SELECT 1 FROM feedback_answers WHERE round_id=$1 AND player_id=$2',rid,sess.player_id))return red('/player',fresh);
 if(m==='POST'){let a={};for(const [k,q,t] of Q){let v=(f.get(k)||'').trim();if(t==='r'){if(!/^(10|[1-9])$/.test(v))return error('Antwort fehlt','Bitte fülle alle Bewertungsfragen aus.');v=Number(v)}else if(t==='y'&&!['Ja','Nein','Teilweise'].includes(v))return error('Antwort fehlt',q);else if(t==='p'&&!['Zu niedrig','Genau richtig','Zu hoch'].includes(v))return error('Antwort fehlt',q);else if(v.length>2000)return error('Antwort zu lang',q);a[k]=v}await sql('INSERT INTO feedback_answers(round_id,player_id,answers) SELECT id,$2,$3::jsonb FROM feedback_rounds WHERE id=$1 AND opened ON CONFLICT DO NOTHING',rid,sess.player_id,JSON.stringify(a));return red('/player',fresh)}
 return page(btn('/player','← Meine Übersicht','alt')+'<h1>'+H(r.title)+'</h1><p>1 = sehr unzufrieden / niedrig, 10 = sehr zufrieden / hoch. Freitext ist freiwillig.</p><div class="panel">'+form(path,Q.map(([k,q,t],i)=>'<div class="question">'+(t==='t'?ta(k,(i+1)+'. '+q):opts(k,(i+1)+'. '+q,t))+'</div>').join('')+'<p style="margin-top:20px">'+button('Antworten absenden','dark')+'</p><p class="muted">Nach dem Absenden können die Antworten nicht mehr verändert werden.</p>')+'</div>')}
 if(!path.startsWith('/admin'))return error('Seite nicht gefunden','',404);if(!admin)return denied();
 if(m==='POST'){
 if(path==='/admin/player'){let n=(f.get('name')||'').normalize('NFKC').trim().replace(/\s+/gu,' ');if(n.length<2||n.length>80||/[\p{C}]/u.test(n))return error('Name ungültig','Bitte gib einen Spielernamen ein.');const p=await one('INSERT INTO feedback_players(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING id',n);return p?red('/admin?view=players&player='+p.id,fresh):red('/admin?view=players&msg=duplicate',fresh)}
 if(path==='/admin/round'){let title=(f.get('title')||'').trim();if(!title||title.length>120)return error('Titel ungültig','Bitte gib einen Titel ein.');const r=await one('INSERT INTO feedback_rounds(title) VALUES($1) RETURNING id',title);return red('/admin?round='+r.id+'&msg=round',fresh)}
 let z=path.match(/^\/admin\/round\/(\d+)\/toggle$/);if(z){await sql('UPDATE feedback_rounds SET opened=NOT opened WHERE id=$1',z[1]);return red('/admin?round='+z[1]+'&view=rounds',fresh)}
 z=path.match(/^\/admin\/feedback\/(\d+)\/([a-f0-9-]+)$/);if(z&&uuid.test(z[2])){let v=(f.get('feedback')||'').trim();if(v.length>10000)return error('Feedback zu lang','Maximal 10’000 Zeichen.');const r=await sql("UPDATE feedback_answers SET feedback_updated_at=CASE WHEN feedback IS DISTINCT FROM $1 AND btrim($1)<>'' THEN now() ELSE feedback_updated_at END,feedback_read_at=CASE WHEN feedback IS DISTINCT FROM $1 AND btrim($1)<>'' THEN NULL ELSE feedback_read_at END,feedback=$1 WHERE round_id=$2 AND player_id=$3 RETURNING player_id, (feedback_updated_at=now() AND btrim(feedback)<>'') AS changed",v,z[1],z[2]);let msg=r.length?'saved':'missing';if(r.length&&B(r[0].changed)){const result=await notifyFeedback(z[2]);msg=result.sent?'pushsent':result.total===0?'pushnone':'pushfailed'}return red('/admin?view=players&round='+z[1]+'&player='+z[2]+'&msg='+msg,fresh)}
 z=path.match(/^\/admin\/rotate\/([a-f0-9-]+)$/);if(z&&uuid.test(z[1])){await sql('UPDATE feedback_players SET token=$1 WHERE id=$2',rand(),z[1]);await sql('UPDATE feedback_push_devices SET enabled=false WHERE player_id=$1',z[1]);await sql('DELETE FROM feedback_sessions WHERE player_id=$1',z[1]);return red('/admin?view=players&player='+z[1]+'&msg=rotated',fresh)}
 return error('Aktion nicht gefunden','',404)}
 const gr=path.match(/^\/admin\/graphic\/(\d+)$/);if(gr){const r=await one('SELECT opened FROM feedback_rounds WHERE id=$1',gr[1]);if(!r||B(r.opened))return denied();let img=graphic(await sql('SELECT answers FROM feedback_answers WHERE round_id=$1',gr[1]),gr[1]);return img?response(img,200,{'Content-Type':'image/svg+xml; charset=utf-8'}):error('Zu wenige Antworten','Mindestens fünf Antworten sind nötig.',404)}
 if(path!=='/admin')return error('Seite nicht gefunden','',404);
 const [players,rounds,invites]=await Promise.all([sql('SELECT * FROM feedback_players ORDER BY lower(name)'),sql('SELECT * FROM feedback_rounds ORDER BY id DESC'),sql('SELECT token FROM feedback_invites WHERE id=1')]);let r=rounds.find(x=>String(x.id)===u.searchParams.get('round'))||rounds[0];if(!r)return page('<h1>Dein Team auf einen Blick.</h1><div class="nav">'+btn('/admin/documents','Dokumente','alt')+btn('/admin/access','Alle Zugänge','alt')+'</div><div class="panel"><h2>Erste Umfragerunde erstellen</h2>'+form('/admin/round',field('title','Titel der Runde','required maxlength="120"')+'<p>'+button('Umfragerunde erstellen','dark')+'</p>')+'</div>');
 const rid=r.id,rows=await sql('SELECT * FROM feedback_answers WHERE round_id=$1',rid),map=new Map(rows.map(a=>[String(a.player_id),a])),view=['overview','players','rounds','invite'].includes(u.searchParams.get('view'))?u.searchParams.get('view'):'overview',selected=players.find(p=>String(p.id)===u.searchParams.get('player'))||players[0],a=selected&&map.get(String(selected.id)),av=means(rows),done=rows.filter(x=>String(x.feedback||'').trim()).length,waiting=rows.length-done,base='/admin?round='+rid;
 const msg={saved:'Feedback wurde gespeichert und ist für diesen Spieler sichtbar.',pushsent:'Feedback gespeichert. Push-Dienst hat die Benachrichtigung angenommen.',pushnone:'Feedback gespeichert. Der Spieler sieht die neue Meldung auf der Website; kein Gerät für Push aktiviert.',pushfailed:'Feedback gespeichert. Die Push-Zustellung konnte nicht bestätigt werden; die Website-Meldung bleibt verfügbar.',round:'Neue Umfragerunde erstellt.',duplicate:'Dieser Spielername ist bereits vorhanden.',rotated:'Zugangslink erneuert. Der alte Link ist ungültig.',missing:'Für diesen Spieler liegt noch keine Antwort vor.'}[u.searchParams.get('msg')];
 let body='<span class="eyebrow">Vereinsleitung / Admin</span><h1>Dein Team auf einen Blick.</h1><div class="panel"><form method="get" class="round"><input type="hidden" name="view" value="'+view+'"><div><label for="round">Aktuelle Ansicht – Umfragerunde</label><select id="round" name="round">'+rounds.map(x=>'<option value="'+x.id+'" '+(String(x.id)===String(rid)?'selected':'')+'>'+H(x.title)+' · '+(B(x.opened)?'Offen':'Geschlossen')+'</option>').join('')+'</select></div>'+button('Anzeigen','alt')+'</form></div><div class="nav">'+[['overview','Übersicht'],['players','Spieler & Feedback'],['invite','Spieler einladen'],['rounds','Umfragen verwalten']].map(([k,l])=>btn(base+'&view='+k,l,view===k?'active':'alt')).join('')+btn('/admin/documents','Dokumente','alt')+btn('/admin/access','Alle Zugänge','alt')+'</div>'+(msg?'<div class="'+(['duplicate','missing'].includes(u.searchParams.get('msg'))?'error':'ok')+'" role="status">'+H(msg)+'</div>':'');
 if(view==='overview'){
 body+='<div class="grid"><div class="kpi"><strong>'+players.length+'</strong><span class="muted">Registrierte Spieler</span></div><div class="kpi"><strong>'+rows.length+'</strong><span class="muted">Antworten eingegangen</span></div><div class="kpi"><strong>'+waiting+'</strong><span class="muted">Feedback noch offen</span></div></div><div class="panel hero"><h2>Was steht als Nächstes an?</h2><p>'+(!players.length?'Teile den Registrierungslink mit deinem Team. Spieler erscheinen automatisch in der Übersicht.':waiting?'Du hast '+waiting+' beantwortete Umfrage(n) ohne persönliches Feedback.':'Sobald neue Antworten eintreffen, findest du sie unter Spieler & Feedback.')+'</p>'+btn(base+'&view='+(!players.length?'invite':'players'),!players.length?'Spieler einladen':'Zu den Spielern','dark')+'</div><div class="panel"><h2>Teamzufriedenheit</h2><p class="muted">Nur gemeinsame Durchschnittswerte. Keine Namen, keine Freitexte. Ab fünf Antworten verfügbar.</p>'+(av.length?bars(av)+(B(r.opened)?'<p class="notice">Schliesse die Runde, bevor du die Grafik mit dem Team teilst.</p>'+btn(base+'&view=rounds','Runde verwalten','alt'):'<div class="row"><button type="button" data-png="/admin/graphic/'+rid+'">Teamgrafik als PNG</button><a class="btn alt" download="BU-Teamzufriedenheit.svg" href="/admin/graphic/'+rid+'">SVG herunterladen</a></div>'):'<p>Noch '+Math.max(0,5-rows.length)+' Antwort(en) bis zur anonymisierten Auswertung.</p>')+'</div>';
 }else if(view==='invite'){
 body+='<div class="panel hero"><h2>1. Link kopieren. 2. Im Teamchat teilen.</h2><p>Die Spieler registrieren sich selbst und erhalten einen privaten Zugang.</p>'+linkbox('invite',BASE+'/join/'+(invites[0]?.token||''))+'</div><div class="panel"><h2>Spieler manuell hinzufügen (optional)</h2>'+form('/admin/player',field('name','Spielername','required maxlength="80"')+'<p>'+button('Spieler hinzufügen')+'</p>')+'</div>';
 }else if(view==='rounds'){
 body+='<div class="panel"><h2>'+H(r.title)+'</h2><p>Status: '+(B(r.opened)?'Offen – Spieler können antworten.':'Geschlossen – keine neuen Antworten.')+'</p>'+form('/admin/round/'+rid+'/toggle',button(B(r.opened)?'Runde schliessen':'Runde erneut öffnen','dark'))+'<p class="muted">Bereits gespeicherte Antworten bleiben erhalten. Teile Teamgrafiken nur nach endgültigem Abschluss.</p></div><div class="panel"><h2>Neue Umfragerunde erstellen</h2><p>Die 25 Fragen stehen in jeder Runde bereit.</p>'+form('/admin/round',field('title','Titel der neuen Runde','required maxlength="120" placeholder="Player Check-in Januar"')+'<p>'+button('Neue Runde erstellen')+'</p>')+'</div>';
 }else{
 body+='<div class="split"><div class="panel"><h2>Spieler ('+players.length+')</h2><input id="search" placeholder="Spieler suchen" aria-label="Spieler suchen"><div class="list">'+players.map(p=>{let x=map.get(String(p.id));return '<a data-player="'+H(p.name)+'" class="player '+(selected?.id===p.id?'active':'')+'" href="'+base+'&view=players&player='+p.id+'"><strong>'+H(p.name)+'</strong><span class="pill '+(!x?'pending':'')+'">'+(!x?'Offen':x.feedback?'Feedback ✓':'Antwort ✓')+'</span></a>'}).join('')+'</div>'+(!players.length?'<p>Keine Spieler vorhanden.</p>':'')+'</div><div>';
 if(!selected)body+='<div class="panel"><h2>Noch keine Spieler</h2><p>Teile den Einladungslink, um loszulegen.</p>'+btn(base+'&view=invite','Spieler einladen')+'</div>';
 else body+='<div class="panel"><span class="eyebrow">Privates Spielerprofil</span><h2>'+H(selected.name)+'</h2>'+(a?'<span class="pill">Umfrage ausgefüllt</span>':'<span class="pill pending">Wartet auf Antwort</span>')+'<details style="margin-top:16px"><summary>Persönlichen Spielerlink anzeigen</summary><p class="muted">Nur diesem Spieler senden.</p>'+linkbox('personal',BASE+'/p/'+selected.token)+'<details style="margin-top:12px"><summary>Link verloren? Zugang erneuern</summary><p>Der bisherige Link und vorhandene Sitzungen werden ungültig.</p>'+form('/admin/rotate/'+selected.id,button('Link erneuern','alt'))+'</details></details></div>'+(a?'<div class="panel"><h2>Persönliches Feedback schreiben</h2><p class="muted">Nur dieser Spieler kann dein Feedback lesen. Neues Feedback löst automatisch eine Benachrichtigung aus.</p>'+form('/admin/feedback/'+rid+'/'+selected.id,ta('feedback','Dein Feedback',a.feedback,10000)+'<p>'+button('Feedback speichern','dark')+'</p>')+'</div><div class="panel"><h2>Antworten von '+H(selected.name)+'</h2>'+Q.map(([k,q,t])=>'<div class="question"><strong>'+H(q)+'</strong><p class="answer">'+H(J(a.answers)[k]||'–')+(t==='r'?' / 10':'')+'</p></div>').join('')+'</div>':'<div class="panel"><p>Dieser Spieler hat die ausgewählte Umfrage noch nicht ausgefüllt. Sobald die Antwort vorliegt, kannst du direkt Feedback schreiben.</p></div>');
 body+='</div></div>';
 }
 return page(body);
 }catch(e){console.error('BU feedback v2: '+String(e?.message||'unknown').slice(0,180));return error('Technischer Fehler','Die Anfrage konnte nicht verarbeitet werden. Bitte versuche es erneut.',500,path.startsWith('/admin/documents')?'/admin/documents':path.startsWith('/player/documents')?'/player/documents':null)}
}

