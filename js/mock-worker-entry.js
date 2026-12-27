import {setupWorker} from 'msw/browser';
import {http,HttpResponse,delay} from 'msw';
import {STORE_KEY,validateDb} from './store.js';
const base=new URL('../',import.meta.url);
const root=new URL('api/',base).href;
let seed;
async function db() {
  if(!seed) {
    const r=await fetch(new URL('data/db.json',base));
    if(!r.ok)throw Error('Không tải được seed.');
    seed=await r.json();
  }
  const raw=localStorage.getItem(STORE_KEY);
  return validateDb(raw===null?structuredClone(seed):JSON.parse(raw));
}
const fail=(code,message,status)=>HttpResponse.json({code,message},{status});
const wrap=fn=>async info=>{
  const mode=info.request.headers.get('X-Mock-Mode');
  if(mode==='slow')await delay(1700);
  if(mode==='error')return fail('NETWORK_MOCK','Đang mô phỏng lỗi. Chọn Bình thường rồi thử lại.',503);
  try{return await fn(info);}
  catch(e){return fail(e.code||'STORAGE_ERROR',e.message||'Kho dữ liệu lỗi, dữ liệu cũ được giữ.',e.code?.startsWith('VALIDATION')?422:500);}
};
const resources={courses:'courses',lessons:'lessons',presets:'simulations',questions:'questions',flashcards:'flashcards',assignments:'assignments',exams:'exams',submissions:'submissions',results:'simulationRuns',comparisons:'comparisons'};
export const worker=setupWorker(
 http.get(root+'workspace',wrap(async()=>HttpResponse.json(await db()))),
 http.put(root+'workspace',wrap(async({request})=>{
   if(request.headers.get('X-Mock-Mode')==='empty')return fail('CONFLICT','Chế độ Rỗng chỉ dành cho đọc.',409);
   let input;
   try{input=await request.json();}catch{return fail('VALIDATION_JSON','JSON không hợp lệ.',400);}
   try{validateDb(input);}catch{return fail('VALIDATION_DB','Cấu trúc kho dữ liệu không hợp lệ.',422);}
   await db();
   localStorage.setItem(STORE_KEY,JSON.stringify(input));
   return HttpResponse.json({saved:true});
 })),
 ...Object.entries(resources).flatMap(([name,table])=>[
  http.get(root+name,wrap(async({request})=>HttpResponse.json(request.headers.get('X-Mock-Mode')==='empty'?[]:((await db())[table]||[])))),
  http.get(root+name+'/:id',wrap(async({params})=>{
   const row=((await db())[table]||[]).find(r=>r.id===params.id);
   return row?HttpResponse.json(row):fail('NOT_FOUND','Không tìm thấy dữ liệu.',404);
  }))
 ]),
 http.all(root+'*',()=>fail('NOT_FOUND','Endpoint hoặc phương thức chưa hỗ trợ.',404))
);
let started;
export function startMock(){
 return started??=worker.start({serviceWorker:{url:new URL('mockServiceWorker.js',base).href,options:{scope:base.pathname}},onUnhandledRequest:'bypass',quiet:true}).then(()=>true);
}
