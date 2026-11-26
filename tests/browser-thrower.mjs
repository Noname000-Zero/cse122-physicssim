import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {experiment} from '../js/projectile-lab.js';
import {throwerPreset} from '../js/thrower.js';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.env.PHYSICSIM_URL||'http://127.0.0.1:5189/';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const run=experiment({...throwerPreset,g:9.8});
const checks=[],errors=[];
const result=new URL('../.test-results/',import.meta.url);
const check=value=>{checks.push(value);console.log('PASS '+value);};
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' != '+expected);
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const at=(page,path)=>page.goto(new URL(path,root).href);
const scene=page=>page.locator('[data-testid="stage-3d"] canvas');
const marker=page=>page.locator('[data-testid="stage-2d"] circle[data-series=A]');
const row=page=>page.locator('tr[data-series=A]');
const scrub=page=>page.locator('input[aria-label="Thời gian mô phỏng"]');
async function seek(page,value){
  await scrub(page).evaluate((track,n)=>{track.value=String(n);track.dispatchEvent(new Event('input',{bubbles:true}));},value);
}
async function point(page){return JSON.parse(await scene(page).getAttribute('data-positions'))[0];}
async function signIn(page){
  await at(page,'login.html');
  await page.locator('#demo-account').selectOption('u-s1');
  await Promise.all([page.waitForURL('**/lesson-view.html'),button(page,'Vào vai trò').click()]);
}
try{
  const context=await browser.newContext({viewport:{width:1366,height:950}});
  await context.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    window.throwContexts=[];
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      const context=original.call(this,type,...args);
      if(type==='webgl2'&&context&&!window.throwContexts.includes(context))window.throwContexts.push(context);
      return context;
    };
  });
  const page=await context.newPage();
  page.on('pageerror',error=>errors.push(error.message));
  await at(page,'simulation.html?demo=1&view=thrower');
  await scene(page).waitFor();
  assert.equal(await scene(page).getAttribute('data-throw-phase'),'Chuẩn bị');
  assert.equal(await scrub(page).inputValue(),'-1.1');
  assert.match(await row(page).innerText(),/Chưa thả/);
  await seek(page,-.4);
  assert.equal(await scene(page).getAttribute('data-throw-phase'),'Đưa tay');
  assert.ok((await point(page))[0]<0);
  await button(page,'Đến lúc thả · 0 s').click();
  assert.deepEqual(await point(page),[0,1.65,0]);
  assert.equal(await scene(page).getAttribute('data-throw-phase'),'Thả bóng');
  const t=.37;
  await seek(page,t);
  const expected=run.at(t),actual=await point(page);
  close(actual[0],expected.x);close(actual[1],expected.y);
  close(Number(await row(page).getAttribute('data-y')),expected.y);
  close(Number(await marker(page).getAttribute('data-y')),expected.y);
  assert.equal(await scene(page).getAttribute('data-throw-phase'),'Kết thúc động tác');
  await page.getByLabel('Hiện nhân vật',{exact:true}).uncheck();
  assert.equal(await scene(page).getAttribute('data-thrower-visible'),'false');
  assert.deepEqual(await point(page),actual);
  await page.getByLabel('Hiện nhân vật',{exact:true}).check();
  await page.getByLabel('Góc nhìn 3D',{exact:true}).selectOption('side');
  await button(page,'Đặt lại camera').click();
  assert.deepEqual(await point(page),actual);
  check('The four rig phases, exact release, visibility, camera and real engine output are synchronized.');

  await button(page,'Đặt lại').click();
  await page.getByLabel('Tốc độ phát',{exact:true}).selectOption('0.5');
  const sample=await page.evaluate(async()=>{
    const canvas=document.querySelector('[data-testid="stage-3d"] canvas');
    const clicks=[...document.querySelectorAll('button')];
    const intervals=[];
    let renders=0;
    const observer=new MutationObserver(()=>renders++);
    observer.observe(canvas,{attributes:true,attributeFilter:['data-positions']});
    clicks.find(b=>b.textContent==='Chạy').click();
    const start=performance.now();
    await new Promise(resolve=>{
      let previous;
      function frame(now) {
        if(previous!==undefined)intervals.push(now-previous);
        previous=now;
        if(performance.now()-start>=3600)resolve();else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    clicks.find(b=>b.textContent==='Tạm dừng').click();
    observer.disconnect();
    return {durationMs:performance.now()-start,renders,intervals,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio};
  });
  const stopped=await scrub(page).inputValue();
  await page.waitForTimeout(120);
  assert.equal(await scrub(page).inputValue(),stopped);
  assert.ok(sample.renders>0);
  const deltas=sample.intervals.sort((a,b)=>a-b);
  const metrics={...sample,intervals:undefined,updatesPerSecond:sample.renders*1000/sample.durationMs,
    medianMs:deltas[Math.floor(deltas.length*.5)],p95Ms:deltas[Math.floor(deltas.length*.95)],
    renderer:'Chrome headless with ANGLE SwiftShader',chrome:browser.version(),speed:.5};
  check('Playback and pause across release at 0.5x; animation update cadence measured with the visible thrower.');

  for(let i=0;i<2;i++){
    await button(page,'2D').click();
    assert.equal(await scene(page).count(),0);
    await button(page,'3D').click();
    await scene(page).waitFor();
  }
  await button(page,'2D').click();
  assert.ok(await page.evaluate(()=>window.throwContexts.every(gl=>gl.isContextLost())));
  await page.getByRole('checkbox',{name:'So sánh A/B',exact:true}).check();
  assert.equal(await scrub(page).getAttribute('min'),'0');
  assert.match(await page.locator('.lab-key').innerText(),/1,65 m/);
  await button(page,'Preset 30° / 60°').click();
  assert.equal((await page.locator('.lab-key').innerText()).match(/y₀ 0 m/g).length,2);
  check('Switching modes releases contexts. Manual A/B preserves A’s height; preset 30°/60° restores its documented equal heights.');

  await signIn(page);
  for(const [id,title] of [['l1','Galileo Galilei'],['l2','Isaac Newton'],['l4','James Prescott Joule'],['l5','Georg Simon Ohm'],['l7','Ibn Sahl và Willebrord Snell']]){
    await at(page,'lesson-view.html?lesson='+id);
    await page.getByRole('heading',{name:title,exact:true}).waitFor();
    assert.ok(await page.locator('.history-sources a').count()>=2);
    await page.locator('.history-portrait img').evaluate(image=>image.decode());
    if(['l4','l5','l7'].includes(id)){
      await button(page,'Tính và đối chiếu').click();
      await page.locator('.lesson-trial .status').waitFor({state:'visible'});
      assert.equal(await page.locator('.lesson-trial .status.error').count(),0);
    }
    if(id==='l2')assert.match(await page.getByRole('link',{name:'Thực hành vẽ lực'}).getAttribute('href'),/practice/);
  }
  await at(page,'simulation.html?lesson=l1&view=thrower');
  await scene(page).waitFor();
  await page.getByLabel('Dự đoán',{exact:true}).fill('Độ cao thả là 1,65 m.');
  await page.getByLabel('Nhận xét',{exact:true}).fill('Bóng rời tay tại mốc 0 s.');
  await page.getByRole('button',{name:/A · Chạm đất/}).click();
  await button(page,'Lưu kết quả').click();
  await page.getByText('Đã lưu kết quả.',{exact:false}).waitFor();
  await at(page,'my-progress.html');
  await page.getByRole('link',{name:'Phát lại lượt',exact:true}).first().click();
  await scene(page).waitFor();
  assert.equal(await page.getByLabel('Nhận xét',{exact:true}).inputValue(),'Bóng rời tay tại mốc 0 s.');
  await page.reload();
  await scene(page).waitFor();
  await button(page,'Đến lúc thả · 0 s').click();
  assert.deepEqual(await point(page),[0,1.65,0]);
  check('Five sourced lessons connect to activities. Saved rig and notes reload and replay through the existing store.');

  const mobile=await browser.newContext({viewport:{width:375,height:850},reducedMotion:'reduce'});
  await mobile.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==='webgl2'?null:original.call(this,type,...args);
    };
  });
  const phone=await mobile.newPage();
  await at(phone,'simulation.html?demo=1&view=thrower');
  await phone.getByText('3D không khả dụng.',{exact:false}).waitFor();
  assert.equal(await scene(phone).count(),0);
  await scrub(phone).focus();
  await phone.keyboard.press('Home');
  assert.equal(await scrub(phone).inputValue(),'-1.1');
  assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),375);
  await button(phone,'Đến lúc thả · 0 s').focus();
  await phone.keyboard.press('Enter');
  close(Number(await marker(phone).getAttribute('data-y')),1.65);
  assert.deepEqual(errors,[]);
  check('375px, keyboard, reduced motion and forced 2D fallback preserve the signed clock and release.');
  await mkdir(result,{recursive:true});
  await writeFile(new URL('browser-thrower.json',result),JSON.stringify({root,checks,errors,metrics},null,2));
  console.log(JSON.stringify(metrics));
}finally{await browser.close();}
