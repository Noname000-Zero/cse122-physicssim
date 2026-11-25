import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { experiment } from '../js/projectile-lab.js';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.PHYSICSIM_URL || 'http://127.0.0.1:5180/';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const out=new URL('../.test-results/',import.meta.url);
await mkdir(out,{recursive:true});
const checks=[],errors=[];
const checked=message=>{checks.push(message);console.log('PASS '+message);};
const launch='Vào phòng thí nghiệm';
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const navigate=(page,path)=>page.goto(new URL(path,origin).href);
const slider=page=>page.getByRole('slider',{name:'Thời gian mô phỏng',exact:true});
const angle=page=>page.getByRole('slider',{name:'Góc ném',exact:true});
const chartMarker=page=>page.getByTestId('studio-demo-plot').locator('circle[data-series=A]');
const live=page=>page.locator('tr[data-series=A]').evaluate(row=>Number(row.dataset.t));
async function pageFor(context) {
  const page=await context.newPage();
  page.setDefaultTimeout(9000);
  page.on('pageerror',error=>errors.push(error.message));
  return page;
}
async function seek(page,time) {
  await slider(page).evaluate((input,t)=>{
    input.value=String(t);
    input.dispatchEvent(new Event('input',{bubbles:true}));
  },time);
}
async function fit(page,width) {
  await page.setViewportSize({width,height:950});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
}

try {
  const context=await browser.newContext({viewport:{width:1366,height:950}});
  const page=await pageFor(context), requests=[];
  page.on('request',request=>requests.push(request.url()));
  await navigate(page,'');
  await angle(page).waitFor();
  assert.equal(await page.locator('canvas').count(),0);
  assert.ok(requests.every(url=>!url.includes('/vendor/')&&!url.includes('projectile-3d.js')));
  assert.equal(Number(await chartMarker(page).getAttribute('data-x')),0);
  await angle(page).focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  assert.equal(await angle(page).inputValue(),'1');
  await angle(page).fill('30');
  await button(page,'Chạy lại').focus();
  await page.keyboard.press('Enter');
  await button(page,'Dừng').waitFor();
  await button(page,'Chạy lại').waitFor();
  const range=experiment({speed:20,angleDeg:30,initialHeight:0,g:9.8}).result.range;
  assert.ok(Math.abs(Number(await chartMarker(page).getAttribute('data-x'))-range)<1e-9);
  assert.match(await page.getByRole('link',{name:launch,exact:true}).getAttribute('href'),/demo=1&angle=30/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('physicssim.prototype.v1')),null);
  checked('Home uses real projectile/keyboard controls, matches engine range and never loads WebGL or writes study data');

  await page.getByRole('link',{name:launch,exact:true}).click();
  await slider(page).waitFor();
  assert.equal(await page.getByRole('spinbutton',{name:'Góc ném (°)',exact:true}).inputValue(),'30');
  assert.equal(await button(page,'Lưu kết quả').count(),0);
  await navigate(page,'');
  await page.getByRole('link',{name:/Tua thời gian/}).click();
  await slider(page).waitFor();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Thời gian mô phỏng');
  await seek(page,.73);
  assert.equal(await live(page),.73);
  const scene=page.getByTestId('stage-2d');
  for(const width of [375,768,1366]) {
    await fit(page,width);
    const box=await scene.boundingBox();
    assert.ok(box.y<480 && box.height>130,JSON.stringify({width,box}));
  }
  checked('Public CTA carries angle; timeline shortcut focuses real slider; lab starts with visible stage at 375/768/1366px');

  await button(page,'Toàn màn hình').focus();
  await page.keyboard.press('Enter');
  await button(page,'Thoát toàn màn hình').waitFor();
  assert.equal(await page.evaluate(()=>document.fullscreenElement?.classList.contains('lab-console')||Boolean(document.querySelector('dialog[open]'))),true);
  await seek(page,1);
  await button(page,'Thoát toàn màn hình').click();
  await button(page,'Toàn màn hình').waitFor();
  assert.equal(await live(page),1);
  await navigate(page,'');
  await page.getByRole('link',{name:/Góc nhìn 3D/}).click();
  await page.locator('[data-testid=stage-3d] canvas').waitFor();
  assert.equal(await button(page,'3D').getAttribute('aria-pressed'),'true');
  await navigate(page,'');
  await page.getByRole('link',{name:/So sánh A\/B/}).click();
  await page.locator('tr[data-series=B]').waitFor();
  assert.equal(await page.getByRole('checkbox',{name:'So sánh A/B'}).isChecked(),true);
  assert.equal(await page.getByRole('spinbutton',{name:'Góc ném (°)',exact:true}).inputValue(),'30');
  assert.equal(await page.getByRole('spinbutton',{name:'B · Góc ném (°)',exact:true}).inputValue(),'60');
  await navigate(page,'simulation.html?demo=1&lesson=l1');
  await page.waitForURL('**/403.html');
  checked('Fullscreen keeps timeline state; 3D and A/B shortcuts open real modes; demo query cannot open a protected lesson');

  const reducedContext=await browser.newContext({viewport:{width:375,height:950},reducedMotion:'reduce'});
  await reducedContext.addInitScript(()=>Object.defineProperty(document,'fullscreenEnabled',{value:false}));
  const reduced=await pageFor(reducedContext);
  await navigate(reduced,'');
  await angle(reduced).waitFor();
  const motion=await reduced.evaluate(async()=>{
    const marker=document.querySelector('[data-testid=studio-demo-plot] circle[data-series=A]');
    const before=marker.dataset.x;
    await new Promise(resolve=>setTimeout(resolve,80));
    const launch=[...document.querySelectorAll('button')].find(b=>b.textContent==='Chạy lại');
    const unloaded=marker.dataset.x===before;
    launch.click();
    return {pre:before,unloaded,post:Number(marker.dataset.x),label:launch.textContent};
  });
  assert.equal(motion.unloaded,true);
  assert.equal(motion.label,'Chạy lại');
  assert.ok(Math.abs(motion.post-experiment({speed:20,angleDeg:45,initialHeight:0,g:9.8}).result.range)<1e-9);
  await reduced.getByRole('link',{name:launch,exact:true}).click();
  await slider(reduced).waitFor();
  await button(reduced,'Toàn màn hình').click();
  await reduced.getByRole('dialog',{name:'Mô phỏng toàn màn hình'}).waitFor();
  await reduced.keyboard.press('Escape');
  await button(reduced,'Toàn màn hình').waitFor();
  assert.equal(await reduced.getByRole('dialog').count(),0);
  assert.equal(await button(reduced,'Toàn màn hình').evaluate(node=>node===document.activeElement),true);
  checked('Reduced motion shows projected landing without playing frames; dialog fullscreen exits on Escape and restores focus');

  const ratios=await reduced.evaluate(()=>{
    const css=selector=>getComputedStyle(document.querySelector(selector));
    const luminance=value=>{
      const channels=value.match(/[\d.]+/g).slice(0,3).map(Number).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
      return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
    };
    const contrast=(fg,bg)=>{
      const [dark,light]=[luminance(fg),luminance(bg)].sort((a,b)=>a-b);
      return (light+.05)/(dark+.05);
    };
    return [
      contrast(css('.brand').color,css('.header').backgroundColor),
      contrast(css('.switch').color,css('.switch').backgroundColor),
      contrast(css('.lab-toolbar h2').color,css('.lab-console').backgroundColor),
      contrast(css('.lab-time label').color,css('.lab-console').backgroundColor),
      contrast(css('.lab-timeline button.primary').color,css('.lab-timeline button.primary').backgroundColor),
      contrast(css('.lab-analysis th').color,css('.lab-analysis th').backgroundColor)
    ];
  });
  assert.ok(ratios.every(ratio=>ratio>=4.5),JSON.stringify(ratios));
  assert.deepEqual(errors,[]);
  checked('Selected header, instrument, timeline, action and table text meets 4.5:1 minimum in computed CSS');
  await writeFile(new URL('browser-studio.json',out),JSON.stringify({origin,browser:browser.version(),checks,ratios,errors},null,2));
} finally {
  await browser.close();
}
