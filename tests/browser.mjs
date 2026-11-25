import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
const originalRequire=createRequire(import.meta.url);
const {chromium}=originalRequire(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.PHYSICSIM_URL||'http://127.0.0.1:5180/';
const output=new URL('../.test-results/',import.meta.url);
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const page=await browser.newPage({viewport:{width:1366,height:950}});
page.setDefaultTimeout(7000);
const errors=[], checks=[];
page.on('pageerror',error=>errors.push(error.message));
const button=name=>page.getByRole('button',{name,exact:true});
const visit=path=>page.goto(new URL(path,origin).href);
const checked=message=>{checks.push(message);console.log('PASS '+message);};
async function login(user){
  await visit('login.html');
  await page.getByLabel('Tài khoản demo').selectOption(user);
  await Promise.all([page.waitForURL(/\/(lesson-editor|lesson-view|admin-dashboard)\.html$/),button('Vào vai trò').click()]);
}
async function mode(value){
  await page.getByText('Điều kiện mock',{exact:true}).click();
  await page.getByLabel('Chế độ dữ liệu').selectOption(value);
}
try{
  const meta=await (await fetch(new URL('build-info.json',origin))).json();
  assert.equal(meta.project,'PhysicsSim');
  for(const file of meta.pages) assert.equal((await page.request.get(new URL(file,origin).href)).status(),200,file);
  assert.equal((await page.request.get(new URL('khong-co.html',origin).href)).status(),404);
  checked('23 production HTML entries and custom HTTP 404');
  await visit('lesson-editor.html');await page.waitForURL('**/403.html');
  checked('Guest blocked from teacher route');
  const title='Lượt kiểm thử ném xiên '+Date.now();
  await login('u-t1');
  await page.getByLabel('Tiêu đề bài').fill('   ');
  await page.getByLabel('Nội dung và giả thiết').fill('Bỏ qua lực cản của không khí trong phép thử này.');
  await button('Tạo bài nháp').click();
  await page.getByText('Tiêu đề từ 3 đến 100 ký tự',{exact:false}).waitFor();
  await page.getByLabel('Tiêu đề bài').fill(title);
  await mode('error');
  await button('Tạo bài nháp').click();
  await page.getByText('Đang mô phỏng lỗi.',{exact:false}).waitFor();
  assert.equal(await page.getByLabel('Tiêu đề bài').inputValue(),title);
  await page.getByLabel('Chế độ dữ liệu').selectOption('normal');
  await Promise.all([page.waitForURL('**/lesson-editor.html?notice=created'),button('Tạo bài nháp').click()]);
  await page.getByRole('heading',{name:title,exact:true}).waitFor();
  await login('u-s1');assert.equal(await page.getByRole('link',{name:title,exact:true}).count(),0);
  await login('u-t1');
  await Promise.all([page.waitForURL('**/lesson-editor.html?notice=published'),button('Xuất bản '+title).click()]);
  await login('u-s1');
  await page.getByRole('link',{name:title,exact:true}).click();
  await page.getByRole('heading',{name:title,exact:true}).waitFor();
  await page.reload();await page.getByRole('heading',{name:title,exact:true}).waitFor();
  checked('New lesson validation, failed save preserves input, draft isolation, publish and student reload');
  await page.getByRole('link',{name:'Mở mô phỏng',exact:true}).click();
  const simulationUrl=page.url();
  const speed=page.getByLabel('Vận tốc ban đầu (m/s)',{exact:true});
  const angle=page.getByLabel('Góc ném (°)',{exact:true});
  await speed.fill('51');await page.getByText('Nhập vận tốc từ 0 đến 50',{exact:false}).waitFor();assert.equal(await button('Chạy').isEnabled(),false);
  await speed.fill('18');await angle.fill('30');
  await button('Chạy').focus();await page.keyboard.press('Enter');
  await page.getByText('Đang chạy',{exact:true}).waitFor();
  await button('Tạm dừng').click();await page.getByText('Đã tạm dừng',{exact:true}).waitFor();
  const times=page.locator('#content tr[data-series=A] td').nth(1),paused=await times.innerText();
  await page.waitForTimeout(200);assert.equal(await times.innerText(),paused);
  await button('Bước +0,1 s').click();assert.ok(await times.innerText()!==paused);
  await button('Đặt lại').click();assert.equal(await times.innerText(),'0');
  await button('Chạy').click();await page.getByText('Đã hoàn thành',{exact:true}).waitFor();
  await button('Lưu kết quả').evaluate(el=>{el.click();el.click();});
  await page.getByText('Đã lưu kết quả.',{exact:false}).waitFor();
  await visit('my-progress.html');await page.getByRole('cell',{name:title,exact:true}).waitFor();
  await page.reload();await page.getByRole('cell',{name:title,exact:true}).waitFor();
  assert.equal(await page.getByRole('cell',{name:title,exact:true}).count(),1);
  await login('u-t1');await visit('class-stats.html');
  const row=page.getByRole('row').filter({hasText:title});await row.waitFor();
  assert.match(await row.innerText(),/30\s+18\s+28,63/);
  await page.reload();await row.waitFor();
  checked('Validation, run/pause/step/reset, keyboard Run, one saved record and teacher reload');
  await mode('empty');await Promise.all([page.waitForEvent('load'),button('Tải lại dữ liệu').click()]);
  await page.getByText('Chưa có dữ liệu phù hợp.',{exact:true}).waitFor();
  await mode('error');await Promise.all([page.waitForEvent('load'),button('Tải lại dữ liệu').click()]);
  await page.getByText('Đang mô phỏng lỗi.',{exact:false}).waitFor();
  await mode('slow');await button('Thử lại').click();
  await page.getByText('Đang tải…',{exact:true}).waitFor();await row.waitFor();
  checked('Mock empty/error/slow loading and successful retry');
  await mode('normal');
  await login('u-s1');
  await visit('practice.html');
  const choices={'Trọng lực':'xuống','Phản lực':'lên','Lực kéo':'phải','Ma sát trượt':'trái'};
  await button('Kiểm tra vectơ').click();
  await page.getByText('Thiếu trọng lực.',{exact:false}).waitFor();
  await page.getByLabel('Trọng lực',{exact:true}).selectOption('lên');
  await page.getByLabel('Lực chuyển động',{exact:true}).selectOption('phải');
  await button('Kiểm tra vectơ').click();
  await page.getByText('Trọng lực sai hướng.',{exact:false}).waitFor();
  await page.getByText('Lực chuyển động là lực thừa.',{exact:false}).waitFor();
  await page.getByLabel('Lực chuyển động',{exact:true}).selectOption('Không vẽ');
  for(const [name,direction] of Object.entries(choices))await page.getByLabel(name,{exact:true}).selectOption(direction);
  await button('Kiểm tra vectơ').focus();await page.keyboard.press('Enter');
  await page.getByText('Đúng loại và hướng.',{exact:false}).waitFor();
  assert.equal(await page.locator('.graph svg path').count(),4);
  checked('FBD missing, wrong, excess and all-correct vectors with keyboard check');
  await page.goto(simulationUrl);
  await button('Chạy').waitFor();
  for(const width of [375,768,1366]){
    await page.setViewportSize({width,height:950});
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    const range=await page.locator('.lab-result-metrics dd').first().innerText();
    assert.match(range,/40,82 m/);
  }
  await page.screenshot({path:new URL('simulation.png',output).pathname.replace(/^\/(?=[A-Z]:)/i,'')});
  await page.evaluate(()=>localStorage.setItem('prototype-unrelated','keep'));
  await visit('login.html');
  page.once('dialog',dialog=>dialog.dismiss());
  await button('Đặt lại dữ liệu demo').click();
  await page.getByText('Đã hủy đặt lại.').waitFor();
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('physicssim.prototype.v1')).simulationRuns.length>1));
  page.once('dialog',dialog=>dialog.accept());
  await Promise.all([page.waitForURL('**/index.html'),button('Đặt lại dữ liệu demo').click()]);
  assert.deepEqual(await page.evaluate(()=>[
    localStorage.getItem('prototype-unrelated'),
    JSON.parse(localStorage.getItem('physicssim.prototype.v1')).simulationRuns.length,
    sessionStorage.getItem('physicssim.demo-user.v1')
  ]),['keep',1,null]);
  checked('Reset cancel preserves new run; confirmation restores seed and leaves unrelated keys');
  assert.deepEqual(errors,[]);
  checked('375/768/1366 responsive, expected SVG prediction stable, Chrome no pageerror');
}finally{
  await writeFile(new URL('browser.json',output),JSON.stringify({origin,checks,errors},null,2));
  await browser.close();
}

