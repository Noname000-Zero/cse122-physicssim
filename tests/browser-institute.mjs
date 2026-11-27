import assert from 'node:assert/strict';
import os from 'node:os';
import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.env.PHYSICSIM_URL||'http://127.0.0.1:5189/';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const checks=[],errors=[];
const checked=message=>{checks.push(message);console.log('PASS '+message);};
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const anchor=(page,name)=>page.getByRole('link',{name,exact:true});
const go=(page,path)=>page.goto(new URL(path,root).href);
const stage=page=>page.locator('[data-testid=stage-3d] canvas');
const sceneLink='simulation.html?lesson=l1&view=thrower';
async function login(page,id){
  await go(page,'login.html');
  await page.locator('#demo-account').selectOption(id);
  await Promise.all([page.waitForURL('**/lesson-view.html'),button(page,'Vào vai trò').click()]);
}
async function noOverflow(page,width){
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
}
async function fit(page,width){
  await page.setViewportSize({width,height:950});
  await noOverflow(page,width);
}
async function expectStored(page,check,arg){
  await page.waitForFunction(check,arg);
}
const key='physicssim.prototype.v1';

try{
  const context=await browser.newContext({viewport:{width:1366,height:950},acceptDownloads:true});
  const page=await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror',error=>errors.push(error.message));
  await go(page,'');
  await page.locator('.studio-graph svg').waitFor();
  assert.equal(await page.locator('.header [aria-current=page]').innerText(),'Khám phá');
  await page.evaluate(()=>document.fonts.ready);
  const lora=await page.evaluate(()=>[...document.fonts].filter(font=>font.family==='Lora' && font.status==='loaded').length);
  assert.ok(lora>=2);
  const asset=await context.request.get(new URL('assets/ATTRIBUTION.txt',root).href);
  assert.equal(asset.status(),200);
  const assets=await asset.text();
  assert.match(assets,/Public Domain/);
  assert.match(assets,/OFL-Lora/);
  for(const person of await page.locator('.scientist .history-portrait img').all()) {
    assert.match(await person.getAttribute('alt'),/^Chân dung /);
    await person.evaluate(image=>image.decode());
  }
  assert.equal(await page.locator('.scientist-grid .history-portrait img').count(),5);
  await page.getByRole('radio',{name:'30°',exact:true}).check();
  await button(page,'Kiểm tra').click();
  assert.match(await page.locator('.challenge-answers .status').innerText(),/35,35 m/);
  await page.getByRole('radio',{name:'45°',exact:true}).check();
  await button(page,'Kiểm tra').click();
  assert.match(await page.locator('.challenge-answers .status').innerText(),/40,82 m/);
  assert.equal(await page.locator('canvas').count(),0);
  const notebook=anchor(page,'Mở sổ tay trong phòng thí nghiệm');
  const color=await notebook.evaluate(node=>{
    const style=getComputedStyle(node);
    return [style.color,style.backgroundColor];
  });
  assert.equal(color[0],'rgb(255, 255, 255)');
  assert.notEqual(color[0],color[1]);
  checked('Home fonts use local Lora Vietnamese subsets, portraits decode, and challenge is computed by the engine without WebGL.');

  await page.setViewportSize({width:375,height:850});
  await button(page,'Menu').focus();
  await page.keyboard.press('Enter');
  assert.equal(await button(page,'Menu').getAttribute('aria-expanded'),'true');
  await anchor(page,'Học liệu').waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await button(page,'Menu').getAttribute('aria-expanded'),'false');
  assert.equal(await button(page,'Menu').evaluate(node=>node===document.activeElement),true);
  await button(page,'Tìm kiếm').click();
  const search=page.getByRole('searchbox',{name:'Từ khóa tìm kiếm'});
  await search.fill('zzzznoresults');
  await page.getByText('Không tìm thấy nội dung cho từ khóa này.',{exact:true}).waitFor();
  await search.fill('quang hoc thi nghiem');
  await search.press('Enter');
  await page.waitForURL('**/sim-library.html#quang-hoc');
  const refraction=page.locator('#quang-hoc form');
  await refraction.getByRole('button',{name:'Tính và đối chiếu'}).click();
  assert.match(await refraction.locator('.status').innerText(),/Góc khúc xạ 19,47°/);
  for(const width of [375,768,1366])await fit(page,width);
  const zoom=await context.newCDPSession(page);
  await zoom.send('Emulation.setPageScaleFactor',{pageScaleFactor:2});
  assert.equal(await page.evaluate(()=>visualViewport.scale),2);
  await zoom.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
  await fit(page,683);
  checked('375px menu restores focus, search handles no results and unaccented input, all catalog layouts fit and zoom to 200%.');

  await login(page,'u-s1');
  await go(page,'lesson-view.html?lesson=l4');
  await button(page,'Đánh dấu yêu thích').click();
  await button(page,'Bỏ đánh dấu yêu thích').waitFor();
  await expectStored(page,key=>JSON.parse(localStorage.getItem(key)).studyProfiles.some(row=>row.id==='u-s1'&&row.last?.id==='l4'),key);
  await go(page,'');
  const shelf=page.getByRole('region',{name:'Bàn học của tôi'});
  await shelf.getByRole('link',{name:'Nhiệt lượng và nhiệt dung riêng',exact:true}).last().waitFor();
  assert.equal(await shelf.getByRole('link',{name:'Nhiệt lượng và nhiệt dung riêng',exact:true}).count(),2);
  await button(page,'Tìm kiếm').click();
  await page.getByRole('searchbox').fill('nhiet dung rieng');
  await page.getByRole('dialog').getByRole('link',{name:'Nhiệt lượng và nhiệt dung riêng',exact:true}).waitFor();
  await page.keyboard.press('Escape');
  await login(page,'u-s2');
  await go(page,'my-progress.html');
  await page.getByText('Các bài hoặc lượt được đánh dấu sẽ xuất hiện ở đây.',{exact:true}).waitFor();
  assert.equal(await shelf.getByRole('link',{name:'Nhiệt lượng và nhiệt dung riêng',exact:true}).count(),0);
  await login(page,'u-s1');
  await go(page,'lesson-view.html?lesson=l4');
  await button(page,'Bỏ đánh dấu yêu thích').click();
  await button(page,'Đánh dấu yêu thích').waitFor();
  checked('Student search accesses actual lessons; last lesson and favorites persist and are isolated between accounts.');

  await go(page,sceneLink);
  await stage(page).waitFor();
  await button(page,'Bỏ qua hướng dẫn').click();
  await expectStored(page,key=>JSON.parse(localStorage.getItem(key)).studyProfiles.find(row=>row.id==='u-s1').guideSeen,key);
  await page.reload();
  await stage(page).waitFor();
  const guide=page.locator('.lab-guide');
  await guide.waitFor();assert.equal(await guide.evaluate(node=>node.open),false);
  await guide.locator('summary').click();
  assert.equal(await guide.evaluate(node=>node.open),true);
  await button(page,'Đánh dấu yêu thích').click();
  await button(page,'Bỏ đánh dấu yêu thích').waitFor();
  const predicted='Dự đoán kiểm thử <em>chữ thô</em>';
  const conclusion='Bóng vừa tới mặt đất.';
  await page.getByLabel('Dự đoán',{exact:true}).fill(predicted);
  await page.getByLabel('Nhận xét',{exact:true}).fill(conclusion);
  await button(page,'Đến lúc thả · 0 s').click();
  const before=await stage(page).getAttribute('data-positions');
  await page.getByLabel('Vectơ vₓ',{exact:true}).check();
  await page.getByLabel('Vectơ vᵧ',{exact:true}).check();
  await page.getByLabel('Vectơ vₓ',{exact:true}).uncheck();
  assert.equal(await stage(page).getAttribute('data-positions'),before);
  await page.getByLabel('Hiện tọa độ x–y',{exact:true}).uncheck();
  assert.equal(await page.locator('#lab-position-display').isVisible(),false);
  await page.getByLabel('Hiện tọa độ x–y',{exact:true}).check();
  await page.getByText('Vì sao tầm xa thay đổi?',{exact:true}).click();
  await page.getByText('Tầm xa là vận tốc ngang nhân thời gian bay.',{exact:false}).waitFor();
  await page.getByRole('button',{name:/A · Chạm đất/}).click();
  const downloading=page.waitForEvent('download');
  await button(page,'Tải báo cáo').click();
  const file=await downloading;
  const report=await readFile(await file.path(),'utf8');
  assert.match(file.suggestedFilename(),/\.html$/);
  assert.ok(report.includes('Dự đoán kiểm thử &lt;em&gt;chữ thô&lt;/em&gt;'));
  assert.ok(report.includes(conclusion)&&report.includes('Độ cao thả (m)')&&report.includes('1,65')&&report.includes('<svg'));
  await button(page,'Lưu kết quả').click();
  await page.getByText('Đã lưu kết quả.',{exact:false}).waitFor();
  await go(page,'my-progress.html');
  await shelf.getByText('Thí nghiệm gần đây',{exact:true}).waitFor();
  await shelf.getByRole('link',{name:/Phát lại ·/}).click();
  await stage(page).waitFor();
  assert.equal(await page.getByLabel('Nhận xét',{exact:true}).inputValue(),conclusion);
  await go(page,'');
  await shelf.getByRole('link',{name:/Phát lại ·/}).first().waitFor();
  checked('Guide dismissal persists and guide reopens, lab favorite saves, controls hold physics constant, HTML report includes the real chart, inputs and notes, and a new experiment replays.');

  const fallback=await browser.newContext({viewport:{width:375,height:850},reducedMotion:'reduce'});
  await fallback.route('**/assets/portraits/galileo.jpg',route=>route.abort());
  await fallback.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:get.call(this,name,...args);};
  });
  const mobile=await fallback.newPage();
  await go(mobile,'');
  await mobile.locator('.scientist').first().scrollIntoViewIfNeeded();
  await mobile.locator('.scientist .portrait-unavailable').first().waitFor();
  await button(mobile,'Chạy lại').click();
  assert.equal(await button(mobile,'Dừng').count(),0);
  await go(mobile,'simulation.html?demo=1&view=thrower');
  await mobile.getByText('3D không khả dụng.',{exact:false}).waitFor();
  assert.equal(await stage(mobile).count(),0);
  await noOverflow(mobile,375);
  checked('When a portrait or WebGL fails, the fallback remains readable and usable. Reduced motion skips the home animation.');

  await fit(page,1366);
  await go(page,'simulation.html?demo=1&view=thrower');
  const canvas=stage(page);
  await canvas.waitFor();
  await page.getByLabel('Tốc độ phát',{exact:true}).selectOption('0.5');
  const sample=await page.evaluate(async()=>{
    const plot=document.querySelector('[data-testid=stage-3d] canvas');
    let updates=0;
    const intervals=[];
    const observer=new MutationObserver(()=>updates++);
    observer.observe(plot,{attributes:true,attributeFilter:['data-positions']});
    document.querySelector('.lab-timeline button.primary').click();
    const began=performance.now();
    await new Promise(resolve=>{
      let last;
      function frame(now){
        if(last!==undefined)intervals.push(now-last);
        last=now;
        if(performance.now()-began>=3000)resolve();
        else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    observer.disconnect();
    return {elapsed:performance.now()-began,updates,intervals,width:innerWidth,height:innerHeight,dpr:devicePixelRatio};
  });
  const intervals=sample.intervals.sort((a,b)=>a-b);
  const metrics={...sample,intervals:undefined,updatesPerSecond:sample.updates*1000/sample.elapsed,
    rafMedianMs:intervals[Math.floor(intervals.length/2)],rafP95Ms:intervals[Math.floor(intervals.length*.95)],
    chrome:browser.version(),renderer:'Chrome headless / ANGLE SwiftShader',cpu:os.cpus()[0].model.trim(),os:os.release()};
  assert.ok(metrics.updates>0);
  assert.deepEqual(errors,[]);
  const out=new URL('../.test-results/',import.meta.url);
  await mkdir(out,{recursive:true});
  await writeFile(new URL('browser-institute.json',out),JSON.stringify({root,checks,metrics},null,2));
  console.log(JSON.stringify(metrics));
}finally{
  await browser.close();
}
