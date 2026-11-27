import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {labRooms,roomFrame,roomInputs} from '../js/rooms.js';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PHYSICSIM_URL||'http://127.0.0.1:5189/';
const evidence=process.env.PHYSICSIM_EVIDENCE;
const keys=process.argv.slice(2);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const btn=(page,name)=>page.getByRole('button',{name,exact:true});
const stage=page=>page.getByTestId('room-stage');
const frame=async page=>JSON.parse(await stage(page).getAttribute('data-frame'));
const go=(page,path)=>page.goto(new URL(path,origin).href);
async function login(page,id){
 await go(page,'login.html');
 await page.locator('#demo-account').selectOption(id);
 await Promise.all([page.waitForURL('**/lesson-view.html'),btn(page,'Vào vai trò').click()]);
}
async function overflow(page,width){
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
}

try{
 for(const key of keys.length?keys:Object.keys(labRooms)){
  const room=labRooms[key], path='simulation.html?lab='+key;
  const context=await browser.newContext({viewport:{width:1366,height:950}});
  await context.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext;
   window.contexts=[];
   HTMLCanvasElement.prototype.getContext=function(type,...args){
    const context=get.call(this,type,...args);
    if(type==='webgl2'&&context&&!window.contexts.includes(context))window.contexts.push(context);
    return context;
   };
  });
  const page=await context.newPage(), errors=[], requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
  await go(page,path+'&demo=1');
  await page.getByRole('heading',{name:room.title,exact:true}).waitFor();
  assert.ok(requests.every(url=>!url.includes('/vendor/')&&!url.includes('rooms-3d.js')));
  const timeline=page.getByRole('slider',{name:room.stepLabel,exact:true});
  assert.deepEqual(await frame(page),roomFrame(room,roomInputs(room),room.startStep));
  await timeline.focus();
  await page.keyboard.press('Home');
  await btn(page,'Tiến một bước').focus();await page.keyboard.press('Enter');
  assert.equal(await timeline.inputValue(),'1');
  assert.deepEqual(await frame(page),roomFrame(room,roomInputs(room),1));
  await btn(page,'Lùi một bước').click();
  assert.equal(await timeline.inputValue(),'0');
  await timeline.press('End');
  const last=await frame(page);
  assert.deepEqual(last,roomFrame(room,roomInputs(room),room.steps));
  await btn(page,'3D').click();
  const canvas=stage(page).locator('canvas');
  await canvas.waitFor();
  assert.deepEqual(await frame(page),last);
  await btn(page,'Phóng to').click();await btn(page,'Đặt lại góc nhìn').click();
  assert.deepEqual(await frame(page),last);
  if(evidence)await page.screenshot({path:join(evidence,key+'-3d-1366.png')});
  if(key==='force'){
   await timeline.press('Home');
   await btn(page,'Phát chuyển động').click();
   await page.waitForFunction(()=>JSON.parse(document.querySelector('[data-testid=room-stage]').dataset.frame).time>=.25);
   await btn(page,'Tạm dừng chuyển động').click();
   const paused=await frame(page);
   await page.waitForTimeout(350);
   assert.deepEqual(await frame(page),paused);
  }
  await btn(page,'2D').click();
  await page.waitForFunction(()=>window.contexts.length>0&&window.contexts.every(gl=>gl.isContextLost()));
  await login(page,'u-s1');
  await go(page,'lesson-view.html?lesson='+room.sampleLesson);
  await page.getByRole('link',{name:'Mở phòng '+room.title,exact:true}).click();
  await stage(page).locator('svg').first().waitFor();
  if(key==='force'){
   const pull=page.getByLabel('Lực kéo sang phải (N)',{exact:true});
   await pull.fill('4');
   await btn(page,'Chạy thử').click();
   assert.equal((await frame(page)).state,'rest');
   assert.equal((await frame(page)).frictionMagnitude,4);
   await page.getByRole('link',{name:'Kiểm tra sơ đồ lực tại bước này'}).click();
   const target=page.getByText('Thả phải',{exact:true});
   await target.scrollIntoViewIfNeeded();
   await page.getByTestId('fbd-chip').filter({hasText:'Lực kéo'}).dragTo(target);
   assert.equal(await page.getByLabel('Lực kéo',{exact:true}).inputValue(),'phải');
   for(const [name,direction] of [['Trọng lực','xuống'],['Phản lực','lên'],['Ma sát nghỉ','trái']])
    await page.getByLabel(name,{exact:true}).selectOption(direction);
   await btn(page,'Kiểm tra vectơ').focus();await page.keyboard.press('Enter');
   await page.getByText('Đúng loại và hướng.',{exact:false}).waitFor();
   await page.goBack();
   await stage(page).locator('svg').first().waitFor();
  }
  if(key==='ohm'){
   await page.getByLabel('Đóng công tắc',{exact:true}).uncheck();
   assert.equal((await frame(page)).current,0);
   assert.equal((await frame(page)).resistorVoltage,0);
   await page.getByLabel('Đóng công tắc',{exact:true}).check();
   await page.getByLabel('Điện trở (Ω)',{exact:true}).fill('12');
   await btn(page,'Chạy thử').click();
   assert.equal((await frame(page)).current,1);
   await page.getByLabel('Trục đồ thị').selectOption('1');
   await page.getByRole('img',{name:'I (A) theo R (Ω)',exact:true}).waitFor();
   assert.equal((await frame(page)).resistorVoltage,12);
  }
  if(key==='optics'){
   await page.getByLabel('Chiết suất n₁',{exact:true}).fill('1.5');
   await page.getByLabel('Chiết suất n₂',{exact:true}).fill('1');
   await page.getByLabel('Góc tới từ pháp tuyến (°)',{exact:true}).fill('50');
   await btn(page,'Chạy thử').click();
   await timeline.press('End');
   assert.equal((await frame(page)).totalInternalReflection,true);
   assert.equal((await frame(page)).refractionDeg,null);
   await stage(page).getByText('Phản xạ toàn phần · không có tia khúc xạ',{exact:true}).waitFor();
   await btn(page,'Lùi một bước').click();
   assert.equal((await frame(page)).reflectedDeg,50);
  }
  if(key==='heat'){
   const mass=page.getByLabel('Khối lượng (kg)',{exact:true}), capacity=page.getByLabel('Nhiệt dung riêng (J/(kg·K))',{exact:true});
   await mass.fill('0.1');await capacity.fill('100');
   await btn(page,'Chạy thử').click();
   await page.getByText('Nhiệt độ vượt 95 °C.',{exact:false}).waitFor();
   assert.equal(await btn(page,'Lưu lượt').isDisabled(),true);
   await mass.fill('0.5');await capacity.fill('4180');
   await btn(page,'Chạy thử').click();
   await timeline.press('End');
   assert.equal((await frame(page)).heat,20900);
   assert.equal((await frame(page)).finalTemperature,30);
  }
  await page.getByLabel('Dự đoán',{exact:true}).fill('Dự đoán kiểm thử cho '+key);
  await page.getByLabel('Kết luận',{exact:true}).fill('Kết luận kiểm thử cho '+key);
  await btn(page,'Chạy thử').click();
  await page.getByRole('slider',{name:room.stepLabel,exact:true}).press('End');
  const saved=await frame(page);
  await btn(page,'Lưu lượt').click();
  await page.getByText('Đã lưu lượt vào Tiến độ.',{exact:false}).waitFor();
  await go(page,'my-progress.html');
  const list=page.getByRole('region').filter({has:page.getByRole('heading',{name:'Lượt phòng thí nghiệm'})});
  await (await list.count()?list:page.locator('.panel').filter({has:page.getByRole('heading',{name:'Lượt phòng thí nghiệm'})}))
   .getByRole('link',{name:'Phát lại · '+room.title,exact:true}).click();
  await stage(page).locator('svg').first().waitFor();
  const replay=page.url();
  assert.deepEqual(await frame(page),saved);
  await page.reload();
  await stage(page).locator('svg').first().waitFor();
  assert.deepEqual(await frame(page),saved);
  assert.equal(await page.getByLabel('Kết luận',{exact:true}).inputValue(),'Kết luận kiểm thử cho '+key);
  await login(page,'u-s2');
  await page.goto(replay);
  await page.waitForURL('**/404.html');
  assert.deepEqual(errors,[]);
  await context.close();

  const mobile=await browser.newContext({viewport:{width:375,height:900},reducedMotion:'reduce'});
  await mobile.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get.call(this,type,...args);};
  });
  const phone=await mobile.newPage();
  await go(phone,path+'&demo=1');
  await stage(phone).locator('svg').first().waitFor();
  await btn(phone,'3D').click();
  await phone.getByText('3D không khả dụng.',{exact:false}).waitFor();
  await overflow(phone,375);
  assert.equal(await stage(phone).locator('canvas').count(),0);
  assert.deepEqual(await frame(phone),roomFrame(room,roomInputs(room),room.startStep));
  if(evidence)await phone.screenshot({path:join(evidence,key+'-2d-375.png')});
  await mobile.close();
  console.log('PASS',key,'2D/3D, data, keyboard, WebGL disposal/fallback, save/reload and ownership, 375/1366px');
 }
}finally{await browser.close();}
