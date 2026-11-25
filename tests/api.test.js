import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createApi} from '../js/api.js';
import {STORE_KEY} from '../js/store.js';
const seed=JSON.parse(readFileSync(new URL('../TaiLieu/03_DuLieu/db.json',import.meta.url)));
function memory(){
  const map=new Map();
  return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
const fixture=(storage=memory(),session=memory())=>{
  const config={storage,session,loadSeed:()=>seed,wait:async()=>{}};
  return {storage, session, api:createApi(config), reload:()=>createApi(config)};
};
test('new lesson stays private until publish; a single student snapshot persists and teacher sees it',async()=>{
  const {api,reload}=fixture();
  await api.selectUser('u-t1');
  await assert.rejects(api.createLesson({title:'   ',body:'Dòng nội dung hợp lệ',chapterId:'ch-1'}),{code:'VALIDATION'});
  const lesson=await api.createLesson({title:'Bài vừa tạo',body:'Ném xiên bỏ qua lực cản không khí.',chapterId:'ch-1'});
  await api.selectUser('u-s1');
  await assert.rejects(api.studentLesson(lesson.id),{code:'NOT_FOUND'});
  await assert.rejects(api.publishLesson(lesson.id),{code:'FORBIDDEN_DEMO'});
  await api.selectUser('u-t1');await api.publishLesson(lesson.id);
  await api.selectUser('u-s1');assert.equal((await reload().studentLesson(lesson.id)).title,lesson.title);
  const input={speed:18,angleDeg:30,initialHeight:0,g:9.8};
  const id='new-run-id';
  const first=await api.saveRun(lesson.id,id,input), second=await api.saveRun(lesson.id,id,input);
  assert.deepEqual(first,second);
  assert.equal((await reload().myRuns()).filter(run=>run.id===id).length,1);
  await api.selectUser('u-s2');assert.ok(!(await api.myRuns()).some(run=>run.id===id));
  await assert.rejects(api.classRuns(),{code:'FORBIDDEN_DEMO'});
  await api.selectUser('u-t1');const found=(await api.classRuns()).find(run=>run.id===id);
  assert.equal(found.lessonTitle,lesson.title);
  assert.equal(found.paramsSnapshot.angleDeg,30);
  assert.deepEqual(found.result,first.result);
});
test('mock empty, errors, recovery and reset preserve unrelated local keys',async()=>{
  const {api,storage}=fixture();
  storage.setItem('unrelated','keep');
  await api.selectUser('u-t1');
  const data={title:'Bài mock lỗi',body:'Mô tả hợp lệ cho dữ liệu mô phỏng.',chapterId:'ch-1'};
  api.setMode('error');
  await assert.rejects(api.createLesson(data),{code:'NETWORK_MOCK'});
  assert.equal(storage.getItem(STORE_KEY),null);
  api.setMode('empty');
  assert.deepEqual((await api.publisher()).lessons,[]);
  api.setMode('normal');
  await api.createLesson(data);
  const before=storage.getItem(STORE_KEY);
  assert.equal(await api.reset(false),false);
  assert.equal(storage.getItem(STORE_KEY),before);
  storage.setItem(STORE_KEY,'{bad-json');
  assert.equal((await api.currentUser()).role,'guest');
  await assert.rejects(api.publicCourses(),{code:'STORAGE_ERROR'});
  assert.equal(storage.getItem(STORE_KEY),'{bad-json');
  await api.reset(true);
  assert.equal(storage.getItem('unrelated'),'keep');
  assert.equal(JSON.parse(storage.getItem(STORE_KEY)).lessons.length,seed.lessons.length);
});


test('legacy missing engineVersion/lessonId replay resolves known preset and writes no migration',async()=>{
  const {api,storage}=fixture();
  const old=structuredClone(seed);
  delete old.simulationRuns[0].engineVersion;
  delete old.simulationRuns[0].lessonId;
  storage.setItem(STORE_KEY,JSON.stringify(old));
  await api.selectUser(old.simulationRuns[0].studentId);
  const loaded=await api.runForReplay(old.simulationRuns[0].id);
  assert.equal(loaded.engineVersion,'projectile-v1');
  assert.equal(loaded.lessonId,'l1');
  assert.deepEqual(JSON.parse(storage.getItem(STORE_KEY)),old);
  old.simulationRuns[0].engineVersion='not-installed';
  storage.setItem(STORE_KEY,JSON.stringify(old));
  await assert.rejects(api.runForReplay(old.simulationRuns[0].id),{code:'REPLAY_UNAVAILABLE'});
  assert.deepEqual(JSON.parse(storage.getItem(STORE_KEY)),old);
});
test('comparison appends snapshots without modifying legacy runs, survives reload and stays private to owner',async()=>{
  const {api,reload,storage}=fixture();
  await api.selectUser('u-s1');
  const a={speed:20,angleDeg:30,g:9.8,initialHeight:0};
  const pair=await api.saveComparison('l1','pair',[a,{...a,angleDeg:60}],'  dự đoán  ','quan sát');
  assert.equal(pair.prediction,'dự đoán');
  assert.deepEqual((await reload().comparisonForReplay('pair')).experiments.map(x=>x.paramsSnapshot.angleDeg),[30,60]);
  assert.deepEqual(JSON.parse(storage.getItem(STORE_KEY)).simulationRuns,seed.simulationRuns);
  await api.selectUser('u-s2');
  assert.deepEqual(await api.myComparisons(),[]);
  await assert.rejects(api.comparisonForReplay('pair'),{code:'NOT_FOUND'});
});
