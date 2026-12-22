import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PHYSICSIM_URL||'http://127.0.0.1:5180/';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
const result={checks:[],errors:[],overflows:[]};
const out=new URL('../.test-results/',import.meta.url);
await mkdir(out,{recursive:true});
const page=await browser.newPage({viewport:{width:1366,height:900}});
page.setDefaultTimeout(8000);
page.on('pageerror',err=>result.errors.push(err.message));
page.on('response',res=>{if(res.status()>=400&&res.url().startsWith(origin))result.errors.push(res.status()+' '+res.url());});
const visit=async(path)=>{await page.goto(new URL(path,origin).href);await page.waitForFunction(()=>document.querySelector('#content')?.childElementCount>0 && document.querySelector('#page-status')?.textContent!=='Đang tải…');};
const btn=name=>page.getByRole('button',{name,exact:true});
const log=check=>{result.checks.push(check);console.log('PASS '+check);};
async function login(id){
  await visit('login.html');
  await page.getByLabel('Tài khoản demo').selectOption(id);
  await Promise.all([page.waitForURL(/\/(lesson-editor|lesson-view|admin-dashboard)\.html$/),btn('Vào vai trò').click()]);
  await page.waitForFunction(()=>document.querySelector('#content')?.childElementCount>0 && document.querySelector('#page-status')?.textContent!=='Đang tải…');
}
try{
  await visit('index.html');
  const meta=await (await page.request.get(new URL('build-info.json',origin).href)).json();
  result.build=meta.buildId;
  for(const file of meta.pages)assert.equal((await page.request.get(new URL(file,origin).href)).status(),200);
  log('23 trang HTTP 200');
  await login('u-t1');await visit('sim-editor.html');
  await page.getByLabel('Mô hình',{exact:true}).selectOption('dc-single-v1');
  await page.getByLabel('Tên preset').fill('Mạch thử trình duyệt');
  await page.getByLabel('Mô tả',{exact:true}).fill('Mạch đo điện một điện trở');
  await page.getByLabel('Mục tiêu',{exact:true}).fill('Kiểm nghiệm định luật Ohm');
  await page.getByLabel('Giả thiết',{exact:true}).fill('Nguồn và dây dẫn lý tưởng');
  await page.getByLabel('Điện áp nguồn (V) tối đa',{exact:true}).fill('18');
  await btn('Xem trước').click();await page.getByText('Đã tính kết quả bằng engine.').waitFor();
  await btn('Lưu preset').click();await btn('Kích hoạt Mạch thử trình duyệt').waitFor();
  await btn('Kích hoạt Mạch thử trình duyệt').click();await btn('Đóng Mạch thử trình duyệt').waitFor();
  await visit('lesson-editor.html');
  await page.getByLabel('Tiêu đề bài').fill('Bài Ohm thử trình duyệt');
  await page.getByLabel('Nội dung và giả thiết').fill('Đo cường độ dòng điện qua điện trở lý tưởng.');
  await page.getByLabel('Mạch thử trình duyệt',{exact:true}).check();
  await page.getByLabel('Ném xiên không lực cản',{exact:true}).uncheck().catch(()=>{});
  await btn('Tạo bài nháp').click();
  await Promise.all([page.waitForURL('**/lesson-editor.html?notice=published'),btn('Xuất bản Bài Ohm thử trình duyệt').click()]);
  await login('u-s1');await page.getByRole('link',{name:'Bài Ohm thử trình duyệt',exact:true}).click();
  await page.getByRole('link',{name:'Mở Mạch thử trình duyệt',exact:true}).click();
  await page.getByRole('heading',{name:'Mạch thử trình duyệt',exact:true}).waitFor();
  assert.equal(await page.getByLabel('Điện áp nguồn (V)',{exact:true}).getAttribute('max'),'18');
  await btn('2D').click();await page.getByTestId('room-metrics').waitFor();
  await page.getByLabel('Điện áp nguồn (V)',{exact:true}).fill('15');
  await btn('Chạy thử').click();
  await btn('Lưu lượt').click();
  await page.getByText('Đã lưu lượt vào Tiến độ.',{exact:false}).waitFor();
  await visit('my-progress.html');await page.getByRole('link',{name:/Phát lại ·/}).first().waitFor();
  log('Preset Ohm mới, xuất bản, sinh viên mở, bounds, lưu và lịch sử');
  await visit('simulation.html?lesson=l1');
  const height=page.getByLabel('Độ cao ban đầu (m)',{exact:true});
  await height.fill('21');
  await page.getByText('Nhập độ cao ban đầu từ 0 đến 20 m.',{exact:true}).waitFor();
  assert.equal(await btn('Chạy').isDisabled(),true);
  await height.fill('1.65');
  await page.waitForFunction(()=>Math.abs(Number(document.querySelector('tr[data-series=A]')?.dataset.y)-1.65)<1e-9);
  await page.getByLabel('Gia tốc trọng trường (m/s²)',{exact:true}).fill('0');
  await page.getByText('Nhập gia tốc trọng trường từ 1 đến 20 m/s².',{exact:true}).waitFor();
  await page.getByLabel('Gia tốc trọng trường (m/s²)',{exact:true}).fill('9.8');
  assert.equal(await btn('Chạy').isEnabled(),true);
  log('Kiểm tra độ cao/g trực tiếp và vị trí thả y₀');
  await login('u-t1');await visit('assignment-manager.html?tab=questions');
  await page.getByLabel('Câu hỏi',{exact:true}).fill('Câu mới trình duyệt?');
  await page.getByLabel('Lời giải',{exact:true}).fill('Chọn phương án thứ nhất.');
  await page.getByLabel('Lựa chọn (mỗi dòng một phương án)').fill('Một\nHai');
  await page.getByLabel('Số thứ tự đáp án đúng (bắt đầu từ 1)').fill('1');
  await btn('Lưu câu hỏi').click();await page.getByRole('heading',{name:'Câu mới trình duyệt?',exact:true}).waitFor();
  await page.getByLabel('Mặt trước').fill('Thẻ mới trình duyệt');
  await page.getByLabel('Mặt sau').fill('Đáp án thẻ mới');
  await btn('Lưu flashcard').click();await page.getByRole('heading',{name:'Thẻ mới trình duyệt',exact:true}).waitFor();
  await login('u-s1');await visit('practice.html');
  const flash=page.locator('section.panel').filter({has:page.getByRole('heading',{name:'Thẻ mới trình duyệt',exact:true})}).last();
  await flash.getByRole('button',{name:'Lật thẻ'}).focus();
  await page.keyboard.press('Enter');await flash.getByText('Đáp án thẻ mới',{exact:true}).waitFor();
  const quiz=page.locator('section.panel').filter({has:page.getByRole('heading',{name:'Câu mới trình duyệt?',exact:true})}).last();
  await quiz.getByLabel('Đáp án',{exact:true}).selectOption('o0');
  await quiz.getByRole('button',{name:'Kiểm tra đáp án'}).click();await quiz.getByText('Chính xác. Chọn phương án thứ nhất.').waitFor();
  log('Câu mới, thẻ mới, reload, ôn và lật thẻ bằng bàn phím');
  for(const width of [375,768,1366]){
    await page.setViewportSize({width,height:900});
    for(const [id,paths] of [['u-s1',['index.html','courses.html','sim-library.html','lesson-view.html','simulation.html?lesson=l1','practice.html','exam-taking.html','my-progress.html','profile.html','settings.html','notifications.html']],['u-t1',['lesson-editor.html','sim-editor.html','assignment-manager.html','assignment-manager.html?tab=questions','class-stats.html']],['u-admin',['admin-users.html','admin-topics.html','admin-dashboard.html']]]){
      await login(id);
      for(const path of paths){
        await visit(path);await page.waitForTimeout(100);
        const status=await page.locator('#page-status').getAttribute('class');
        assert.ok(!status?.includes('error'),path+' '+await page.locator('#page-status').innerText());
        if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2))result.overflows.push(width+' '+path);
      }
    }
  }
  log('Routes cho sinh viên, giảng viên, admin ở 375/768/1366 px');
  assert.deepEqual(result.errors,[]);assert.deepEqual(result.overflows,[]);
}finally{
  await page.screenshot({path:new URL('final-last.png',out).pathname.replace(/^\/(?=[A-Z]:)/,'')}).catch(()=>{});
  await writeFile(new URL('final-browser.json',out),JSON.stringify(result,null,2));await browser.close();
}
