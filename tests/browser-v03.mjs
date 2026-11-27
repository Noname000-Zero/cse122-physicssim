import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import os from 'node:os';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PHYSICSIM_URL||'http://127.0.0.1:5180/';
const output=new URL('../.test-results/',import.meta.url);
await mkdir(output,{recursive:true});
const args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
const browser=await chromium.launch({headless:true,args,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const checks=[], metrics={}, errors=[];
const check=label=>{checks.push(label);console.log('PASS '+label);};
async function student(context){
  const page=await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(new URL('login.html',origin).href);
  await page.getByLabel('Tài khoản demo').selectOption('u-s1');
  await Promise.all([page.waitForURL('**/lesson-view.html'),page.getByRole('button',{name:'Vào vai trò'}).click()]);
  return page;
}
const sim=new URL('simulation.html?lesson=l1',origin).href;
function button(page,name){return page.getByRole('button',{name,exact:true});}
async function seek(page,time){
  await page.getByRole('slider',{name:'Thời gian mô phỏng',exact:true}).evaluate((node,n)=>{
    node.value=String(n);node.dispatchEvent(new Event('input',{bubbles:true}));
  },time);
}
function sample(page,label='A'){return page.locator('tr[data-series='+label+']').evaluate(e=>({...e.dataset,text:e.textContent}));}
async function assertSync(page,time){
  const point=await sample(page);
  assert.ok(Math.abs(Number(point.t)-time)<1e-9);
  assert.ok(Math.abs(Number(point.x)-20*Math.cos(Math.PI/4)*time)<1e-9);
  assert.ok(Math.abs(Number(point.y)-(20*Math.sin(Math.PI/4)*time-4.9*time*time))<1e-9);
  for(const id of ['stage-2d','plot-time']){
    const plotted=await page.getByTestId(id).locator('circle[data-series=A]').evaluate(e=>({...e.dataset,cx:Number(e.getAttribute('cx')),cy:Number(e.getAttribute('cy'))}));
    assert.equal(plotted.x,point.x);assert.equal(plotted.y,point.y);
    const actualX=id==='stage-2d'?58+450*Number(point.x)/(400/9.8):58+450*time/(40*Math.sin(Math.PI/4)/9.8);
    const actualY=222-171*Number(point.y)/(200/19.6);
    assert.ok(Math.abs(plotted.cx-actualX)<1e-8 && Math.abs(plotted.cy-actualY)<1e-8);
  }
  const scene=page.locator('[data-testid=stage-3d] canvas');
  if(await scene.count()){
    const ball=JSON.parse(await scene.getAttribute('data-positions'))[0];
    assert.deepEqual(ball,[Number(point.x),Number(point.y),0]);
  }
}
async function measure(page,kind){
  await button(page,'Đặt lại').click();
  const samples=await page.evaluate(async()=>{
    const row=document.querySelector('tr[data-series=A]');
    const run=[...document.querySelectorAll('button')].find(b=>b.textContent==='Chạy');
    const rafGaps=[];let updates=0;
    const observer=new MutationObserver(()=>updates++);
    observer.observe(row,{attributes:true,attributeFilter:['data-t']});
    const start=performance.now();run.click();
    await new Promise(resolve=>{
      let last;
      function tick(ts){
        if(last!==undefined)rafGaps.push(ts-last);
        last=ts;
        if(performance.now()-start>=1800)resolve();else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    observer.disconnect();
    return {seconds:(performance.now()-start)/1000,updates,rafGaps};
  });
  await button(page,'Tạm dừng').click();
  const sorted=samples.rafGaps.sort((a,b)=>a-b);
  metrics[kind]={durationMs:Math.round(samples.seconds*1000),updateBatches:samples.updates,
    observedUpdatesPerSecond:Math.round(samples.updates/samples.seconds*10)/10,
    rafMedianMs:sorted[Math.floor((sorted.length-1)*.5)],
    rafP95Ms:sorted[Math.floor((sorted.length-1)*.95)]};
}
try{
  const context=await browser.newContext({viewport:{width:1366,height:950},deviceScaleFactor:1});
  await context.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    window.physicsContexts=[];
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      const result=get.call(this,type,...args);
      if(type==='webgl2'&&result&&!window.physicsContexts.includes(result))window.physicsContexts.push(result);
      return result;
    };
  });
  const page=await student(context), requests=[];
  page.on('request',req=>requests.push(req.url()));
  await page.goto(sim);
  await button(page,'Chạy').waitFor();
  assert.ok(requests.every(url=>!url.includes('/vendor/')&&!url.includes('/projectile-3d.js')));
  await seek(page,.73);await assertSync(page,.73);
  const scrub=page.getByRole('slider',{name:'Thời gian mô phỏng',exact:true});
  await scrub.focus();await page.keyboard.press('Home');
  assert.equal(Number((await sample(page)).t),0);
  await page.keyboard.press('ArrowRight');
  assert.ok(Number((await sample(page)).t)>0);
  await seek(page,.73);
  const oldForecast=await page.locator('.lab-result-metrics').textContent();
  await page.getByLabel('Tốc độ phát',{exact:true}).selectOption('4');
  await assertSync(page,.73);
  assert.equal(await page.locator('.lab-result-metrics').textContent(),oldForecast);
  check('Lazy-load before 3D; SVG, graph and table match at t=0.73; keyboard scrub and speed preserve state');

  await button(page,'3D').click();
  const canvas=page.locator('[data-testid=stage-3d] canvas');
  await canvas.waitFor();
  assert.ok(requests.some(url=>url.endsWith('/vendor/three.module.js')));
  await assertSync(page,.73);
  await page.getByLabel('Góc nhìn 3D',{exact:true}).selectOption('side');
  await button(page,'Thu phóng +').click();
  await button(page,'Đặt lại camera').click();
  await page.getByLabel('Vectơ vₓ').check();
  await page.getByLabel('Vectơ vᵧ').check();
  await page.getByLabel('Vectơ gia tốc').uncheck();
  assert.equal(await page.locator('.lab-result-metrics').textContent(),oldForecast);
  await page.screenshot({path:fileURLToPath(new URL('v03-3d.png',output)),fullPage:true});

  metrics.environment=await page.evaluate(()=>{
    const gl=document.querySelector('.stage-3d canvas').getContext('webgl2');
    const info=gl.getExtension('WEBGL_debug_renderer_info');
    return {gpu:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
      width:innerWidth,height:innerHeight,dpr:devicePixelRatio,userAgent:navigator.userAgent};
  });
  Object.assign(metrics.environment,{cpu:os.cpus()[0]?.model,logicalCpus:os.cpus().length,os:os.release(),chrome:browser.version(),
    mode:'Headless Chrome with ANGLE SwiftShader, 0.25x playback; one sample of 1.8 s per mode'});
  await page.getByLabel('Tốc độ phát',{exact:true}).selectOption('0.25');
  await measure(page,'threeD');
  await button(page,'2D').click();await measure(page,'twoD');
  check('WebGL orbit modes, zoom, reset and vector controls; actual frame cadence measured in both modes');
  await seek(page,.73);
  for(let i=0;i<3;i++){
    await button(page,'3D').click();await canvas.waitFor();await assertSync(page,.73);
    await button(page,'2D').click();assert.equal(await canvas.count(),0);await assertSync(page,.73);
  }
  assert.equal(await page.evaluate(()=>window.physicsContexts.every(gl=>gl.isContextLost())),true);
  check('Repeated 2D/3D mode switches preserve position and release prior WebGL contexts');

  await button(page,'Preset 30° / 60°').click();
  const rows=page.locator('#content section').filter({has:page.getByRole('heading',{name:'Kết quả toàn lượt',exact:true})}).locator('tbody tr');
  assert.equal(await rows.count(),2);
  assert.equal(await rows.nth(0).locator('td').nth(1).innerText(),await rows.nth(1).locator('td').nth(1).innerText());
  await seek(page,2.5);
  const a=await sample(page,'A'),b=await sample(page,'B');
  assert.match(a.text,/Đã chạm đất/);assert.match(b.text,/Đang bay/);
  assert.ok(Number(a.t)<2.5&&Math.abs(Number(a.y))<1e-10);assert.equal(Number(b.t),2.5);
  await page.getByLabel('Dự đoán',{exact:true}).fill('Tầm xa giống nhau.');
  await page.getByLabel('Nhận xét',{exact:true}).fill('B bay lâu hơn.');
  await button(page,'Lưu phiên so sánh').click();
  await page.getByText('Đã lưu phiên so sánh',{exact:false}).waitFor();
  await page.goto(new URL('my-progress.html',origin).href);
  await page.getByRole('link',{name:/Phát lại A\/B/}).click();
  await page.getByLabel('Dự đoán',{exact:true}).waitFor();
  assert.equal(await page.getByLabel('Dự đoán',{exact:true}).inputValue(),'Tầm xa giống nhau.');
  await page.reload();assert.equal(await page.getByLabel('Nhận xét',{exact:true}).inputValue(),'B bay lâu hơn.');
  await seek(page,2.5);assert.match((await sample(page,'A')).text,/Đã chạm đất/);
  await page.screenshot({path:fileURLToPath(new URL('v03-ab.png',output)),fullPage:true});
  check('A/B equal range, shared time, earlier landing, notes saved and comparison replays after reload');

  await page.goto(new URL('my-progress.html',origin).href);
  await page.getByRole('link',{name:'Phát lại lượt mẫu',exact:true}).click();
  await scrub.waitFor();await seek(page,.73);await assertSync(page,.73);
  await page.goto(sim);await page.getByRole('button',{name:/Chạm đất/}).click();
  await button(page,'Lưu kết quả').click();await page.getByText('Đã lưu kết quả.',{exact:false}).waitFor();
  await page.goto(new URL('my-progress.html',origin).href);
  await page.getByRole('link',{name:'Phát lại lượt',exact:true}).click();
  await page.reload();await scrub.waitFor();await seek(page,.73);await assertSync(page,.73);
  check('Legacy seed and newly saved single-run snapshots replay after navigation/reload');

  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [375,768,1366]){
    await page.setViewportSize({width,height:900});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),true);
    await button(page,'3D').click();await canvas.waitFor();await assertSync(page,.73);
    await button(page,'2D').click();
  }
  check('375/768/1366 fit without page overflow, reduced motion and both renderers preserve state');
  await context.close();

  const fallbackContext=await browser.newContext({viewport:{width:375,height:850}});
  await fallbackContext.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get.call(this,type,...args);};
  });
  const fallback=await student(fallbackContext);await fallback.goto(sim);await button(fallback,'3D').waitFor();
  await seek(fallback,.73);await button(fallback,'3D').click();
  await fallback.getByText('3D không khả dụng.',{exact:false}).waitFor();
  assert.equal(await fallback.locator('.stage-3d canvas').count(),0);
  assert.equal(await fallback.getByTestId('stage-2d').isVisible(),true);await assertSync(fallback,.73);
  await fallbackContext.close();
  assert.deepEqual(errors,[]);
  check('Blocked WebGL falls back to 2D with current data and no page errors');
}finally{
  await writeFile(new URL('browser-v03.json',output),JSON.stringify({origin,checks,metrics,errors},null,2));
  console.log(JSON.stringify(metrics));
  await browser.close();
}

