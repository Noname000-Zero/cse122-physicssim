import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const phase=process.argv[2];
if (!['before','after'].includes(phase)) throw new Error('Choose before or after.');
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const options=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const origin=process.env.PHYSICSIM_URL || 'http://127.0.0.1:5180/';
const out=new URL('../design/review/studio/'+phase+'/',import.meta.url);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...options});
try {
  for (const width of [375,768,1366]) {
    const context=await browser.newContext({viewport:{width,height:950},reducedMotion:'reduce'});
    const page=await context.newPage();
    const go=path=>page.goto(new URL(path,origin).href);
    const shot=async name=>{
      await page.evaluate(()=>document.fonts.ready);
      const scroll=await page.evaluate(()=>document.documentElement.scrollWidth);
      if (phase==='after' && scroll>width) throw new Error(name+' overflows at '+width+'px ('+scroll+'px)');
      await page.screenshot({path:fileURLToPath(new URL(name+'-'+width+'.png',out)),fullPage:true,animations:'disabled'});
      console.log(phase+' '+name+' '+width+'px (scroll width '+scroll+'px)');
    };
    await go('');
    await page.locator('#content .hero').waitFor();
    if(phase==='after')await page.getByRole('slider',{name:'Góc ném',exact:true}).waitFor();
    await shot('home');
    await go('login.html');
    await page.locator('#demo-account').selectOption('u-s1');
    await Promise.all([page.waitForURL('**/lesson-view.html'),page.locator('#content button.primary').click()]);
    await page.locator('#content a[href$="lesson=l1"],#content a[href$="id=l1"]').first().click();
    const simulationLink=page.locator('#content a[href*="simulation.html"]');
    await simulationLink.waitFor();
    await shot('lesson');
    await simulationLink.click();
    await page.getByRole('button',{name:'3D',exact:true}).waitFor();
    await shot('simulation');
    if (phase==='after' && width===1366) {
      const seek=seconds=>page.getByRole('slider',{name:'Thời gian mô phỏng',exact:true}).fill(String(seconds));
      await page.getByRole('button',{name:'3D',exact:true}).click();
      await page.locator('[data-testid=stage-3d] canvas').waitFor();
      await seek(1);
      await shot('simulation-3d');
      await page.getByRole('button',{name:'2D',exact:true}).click();
      await page.getByRole('button',{name:'Preset 30° / 60°',exact:true}).click();
      await seek(2.5);
      await shot('simulation-ab');
    }
    await context.close();
  }
} finally {
  await browser.close();
}
