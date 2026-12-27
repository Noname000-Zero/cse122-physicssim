import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const prefix='/cse122-physicssim/';
const server=createServer(async(req,res)=>{try{
 const path=new URL(req.url,'http://localhost').pathname;
 if(!path.startsWith(prefix)||!['GET','HEAD'].includes(req.method)){res.writeHead(404).end();return;}
 const file=path.slice(prefix.length)||'index.html';
 if(file.includes('..')){res.writeHead(400).end();return;}
 const type=file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.json')?'application/json':'text/html';
 res.setHeader('Content-Type',type);res.end(await readFile(new URL('../dist/'+file,import.meta.url)));
 }catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=process.env.PHYSICSIM_URL||('http://127.0.0.1:'+server.address().port+prefix);
const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 for(const width of [1366,375]){
 await p.setViewportSize({width,height:900});await p.goto(origin+'courses.html');
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 const result=await p.evaluate(async()=>{
  const {mockRequest}=await import('./js/mock-http.js');
  const db=await mockRequest('workspace');
  const get=(path,options)=>fetch(new URL('api/'+path,location.href),options).then(async r=>({status:r.status,body:await r.json()}));
  const list=await get('courses'),missing=await get('lessons/missing-record');
  const bad=await get('workspace',{method:'PUT',body:'{}'});
  const invalid=await get('workspace',{method:'PUT',body:'{'});
  const failure=await get('courses',{headers:{'X-Mock-Mode':'error'}});
  const empty=await get('courses',{headers:{'X-Mock-Mode':'empty'}});
  const before=structuredClone(db);db.notifications.push({id:'http-test',title:'saved'});
  const saved=await get('workspace',{method:'PUT',body:JSON.stringify(db)});
  return {list,missing,bad,invalid,failure,empty,saved,scope:(await navigator.serviceWorker.ready).scope,before};
 });
 assert.equal(result.list.status,200);assert.ok(Array.isArray(result.list.body));
 assert.equal(result.missing.status,404);assert.equal(result.bad.status,422);assert.equal(result.invalid.status,400);
 assert.equal(result.failure.status,503);assert.deepEqual(result.empty.body,[]);assert.equal(result.saved.status,200);
 assert.equal(result.scope,origin);
 await p.addInitScript(()=>{ServiceWorkerRegistration.prototype.update=function(){return Promise.reject(new Error('Simulated worker update failure'));};});
 await p.reload();
 await p.waitForFunction(async()=>{const m=await import('./js/mock-http.js');return (await m.mockRequest('workspace')).notifications.some(x=>x.id==='http-test');});
 await p.evaluate(async db=>{const m=await import('./js/mock-http.js');await m.mockRequest('workspace',{method:'PUT',body:JSON.stringify(db)});},result.before);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 console.log('PASS real MSW, subpath, scope, 200/400/404/422/503, empty, write/reload '+width);
 }
 assert.deepEqual(errors,[]);
}finally{await b.close();await new Promise(r=>server.close(r));}
