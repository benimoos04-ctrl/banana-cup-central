import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import vm from 'node:vm';
import handler from '../index.mjs';
const base='https://app.test',csrf='c'.repeat(64),admin='a'.repeat(64),player='b'.repeat(64),pid=randomUUID(),did=randomUUID(),viewer='e'.repeat(64);
const sha=s=>createHash('sha256').update(s).digest('hex');
const bytes=Buffer.from('%PDF-1.4\nQA synthetic\n%%EOF\n');
const doc={id:did,title:'Regression',category:'Training',file_name:'test.pdf',size_bytes:bytes.length,created_at:new Date().toISOString(),archived_at:null};
const sessions=new Map([[sha(admin),{role:'admin',player_id:null}],[sha(player),{role:'player',player_id:pid}]]);
const inserts=new Set();
let tracking=false;
process.env.DATABASE_URL='postgresql://demo:demo@db.example.test/db';
globalThis.fetch=async(url,options)=>{
 assert.equal(new URL(url).hostname,'db.example.test');
 const {query,params}=JSON.parse(options.body);
 let rows=[];
 if(query.startsWith('SELECT role,player_id FROM feedback_sessions')){const found=sessions.get(params[0]);if(found)rows=[found]}
 else if(query.startsWith('INSERT INTO feedback_documents')){inserts.add(params[0]);assert.equal(Buffer.from(params[4],'base64').toString(),bytes.toString());}
 else if(query.startsWith('SELECT id,title,category,file_name,size_bytes'))rows=params[0]===did?[doc]:[];
 else if(query.startsWith('SELECT encode(substring(pdf'))rows=[{data:bytes.subarray(params[2]-1,params[2]-1+params[3]).toString('base64')}];
 else if(query.startsWith('SELECT d.id,d.title,d.category,d.file_name'))rows=[];
 else if(query.startsWith('SELECT count(*)::int AS count FROM feedback_players'))rows=[{count:1}];
 else if(query.startsWith('SELECT id,name,token FROM feedback_players'))rows=[{id:pid,name:'Test only',token:'f'.repeat(64)}];
 else if(query.startsWith('SELECT token FROM feedback_invites'))rows=[{token:'d'.repeat(64)}];
 else if(query.startsWith('SELECT d.id,d.title,d.category,d.size_bytes'))rows=[doc];
 else if(query.startsWith('INSERT INTO feedback_document_reads')&&query.includes('viewer_id'))tracking=true;
 else if(query.startsWith('UPDATE feedback_document_reads')){rows=tracking?[{active_seconds:10}]:[];if(params[3]==='pause')tracking=false}
 else if(query.startsWith('INSERT INTO feedback_document_reads'))rows=[{opened_at:new Date().toISOString(),confirmed_at:null,active_seconds:0}];
 else if(query.startsWith('UPDATE feedback_documents SET archived_at'))doc.archived_at=params[1]?new Date().toISOString():null;
 else if(query.startsWith('UPDATE feedback_documents SET title'))doc.title=params[0];
 else if(query.startsWith('SELECT p.id,p.name,r.opened_at'))rows=[{name:'Test only',opened_at:null,active_seconds:0}];
 else if(query.startsWith('SELECT * FROM feedback_admin'))rows=[{password_hash:'existing'}];
 else if(query.startsWith('DELETE FROM feedback_sessions'))sessions.delete(params[0]);
 else if(query==='SELECT 1')rows=[{'?column?':1}];
 else throw Error('Unhandled test query '+query.slice(0,100));
 return Response.json({rows});
};
const legacy='bu_session='+admin+'; bu_csrf='+csrf;
const both='bu_admin_session='+admin+'; bu_player_session='+player+'; bu_csrf='+csrf;
const playerOnly='bu_player_session='+player+'; bu_csrf='+csrf;
function req(path,{method='GET',cookie=both,headers={},body}={}){
 return handler(new Request(base+path,{method,headers:{...(cookie?{cookie}:{}),...headers},...(body?{body}:{})}));
}
function multipart(id=did,token=csrf){const f=new FormData();f.set('csrf',token);f.set('title','Regression');f.set('category','Training');f.set('request_id',id);f.set('pdf',new Blob([bytes],{type:'application/pdf'}),'test.pdf');return f}
async function check(name,fn){await fn();console.log('PASS',name)}
await check('same browser form with Origin:null succeeds',async()=>{const r=await req('/admin/documents/upload',{method:'POST',cookie:legacy,headers:{origin:'null','sec-fetch-site':'same-origin'},body:multipart()});assert.equal(r.status,303);assert.equal(r.headers.get('location'),'/admin/documents/'+did+'?msg=uploaded')});
await check('internal backend URL differs from public origin',async()=>{const r=await req('/admin/documents/upload',{method:'POST',headers:{origin:'https://public.example.test','sec-fetch-site':'same-origin'},body:multipart()});assert.equal(r.status,303);assert.equal(inserts.size,1)});
await check('no session, player session, invalid CSRF and cross-site blocked',async()=>{for(const [cookie,token,headers] of [['',csrf,{}],[playerOnly,csrf,{}],[both,'d'.repeat(64),{}],[both,csrf,{'sec-fetch-site':'cross-site'}]])assert.equal((await req('/admin/documents/upload',{method:'POST',cookie,headers,body:multipart(randomUUID(),token)})).status,403);assert.equal(inserts.size,1)});
await check('admin upload form and progress UI',async()=>{const r=await req('/admin/documents');assert.equal(r.status,200);const h=await r.text();assert.match(h,/id="doc-upload"/);assert.match(h,/name="request_id"/);assert.match(h,/id="upload-status"/);assert.match(h,/src="\/documents.js"/);const js=await req('/documents.js',{cookie:''});new vm.Script(await js.text())});
await check('admin + player tabs coexist; unauthorized access denied',async()=>{assert.equal((await req('/admin/access')).status,200);assert.equal((await req('/player/documents')).status,200);assert.equal((await req('/admin/access',{cookie:playerOnly})).status,403);assert.equal((await req('/player/documents',{cookie:'bu_session='+admin+'; bu_csrf='+csrf})).status,403)});
await check('legacy admin cookie still works',async()=>{assert.equal((await req('/admin/access',{cookie:legacy})).status,200)});
await check('login return route and safe redirect',async()=>{let r=await req('/login?next=%2Fadmin%2Fdocuments');assert.equal(r.headers.get('location'),'/admin/documents');r=await req('/login?next=https%3A%2F%2Fevil.example');assert.ok(r.headers.get('location').startsWith('/admin'))});
await check('protected PDF full, HEAD, byte range, invalid range',async()=>{let p='/player/documents/'+did+'/file',r=await req(p);assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes);r=await req(p,{method:'HEAD'});assert.equal(r.status,200);assert.equal(Number(r.headers.get('content-length')),bytes.length);r=await req(p,{headers:{range:'bytes=0-4'}});assert.equal(r.status,206);assert.equal(await r.text(),'%PDF-');r=await req(p,{headers:{range:'bytes=-4'}});assert.equal(r.status,206);assert.equal(await r.text(),bytes.subarray(-4).toString());r=await req(p,{headers:{range:'bytes=99999-'}});assert.equal(r.status,416);assert.equal((await req(p,{cookie:''})).status,403)});
await check('document reading and confirmation',async()=>{let p='/player/documents/'+did;let r=await req(p);assert.equal(r.status,200);assert.match(await r.text(),/document-viewer/);const send=kind=>req(p+'/track',{method:'POST',headers:{origin:'null','sec-fetch-site':'same-origin'},body:new URLSearchParams({csrf,kind,viewer})});assert.equal((await (await send('start')).json()).tracking,true);assert.equal((await (await send('beat')).json()).tracking,true);assert.equal((await (await send('pause')).json()).tracking,false);assert.equal((await (await send('beat')).json()).tracking,false);assert.equal((await req(p+'/confirm',{method:'POST',body:new URLSearchParams({csrf})})).status,303)});
await check('archive is idempotent, hides files, restore works',async()=>{const ap='/admin/documents/'+did+'/archive',pp='/player/documents/'+did;for(let n=0;n<2;n++)assert.equal((await req(ap,{method:'POST',body:new URLSearchParams({csrf,state:'archive'})})).status,303);assert.equal((await req(pp)).status,404);assert.equal((await req(pp+'/file')).status,404);assert.equal((await req(ap,{method:'POST',body:new URLSearchParams({csrf,state:'restore'})})).status,303);assert.equal((await req(pp)).status,200)});
await check('logout revokes both sessions in this browser',async()=>{assert.equal((await req('/logout',{method:'POST',body:new URLSearchParams({csrf})})).status,303);assert.equal((await req('/admin/access')).status,403);assert.equal((await req('/player/documents')).status,403)});
console.log('All regression checks passed.');
