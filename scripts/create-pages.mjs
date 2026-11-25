import { mkdir, readFile, writeFile } from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const dest=new URL('pages/',root);
const source=await readFile(new URL('TaiLieu/02_ThietKe/screen-inventory.csv',root),'utf8');
await mkdir(dest,{recursive:true});
const modeOptions=[['normal','Bình thường'],['empty','Rỗng'],['error','Lỗi'],['slow','Chậm']]
  .map(([value,title])=>'<option value="'+value+'">'+title+'</option>').join('');
for(const line of source.trim().split(/\r?\n/).slice(1)) {
  const [id,,name,,file]=line.split(',');
  const page=file.replace(/\.html$/,'');
  const html=[
    '<!doctype html>','<html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>'+name+' · PhysicsSim</title><link rel="stylesheet" href="./css/style.css"></head>',
    '<body data-page="'+page+'"><a class="skip" href="#main">Bỏ qua điều hướng</a>',
    '<header class="header"><div class="top wrap"><a class="brand" href="./index.html"><span aria-hidden="true">∿</span> PhysicsSim</a>',
    '<span id="identity"></span><a class="switch" href="./login.html">Đổi vai trò</a></div>',
    '<nav id="nav" class="wrap" aria-label="Điều hướng theo vai trò"></nav></header>',
    '<main id="main" tabindex="-1" class="wrap"><p class="eyebrow">Phòng thí nghiệm vật lý · '+id+'</p><h1>'+name+'</h1>',
    '<p class="review-label">Nguyên mẫu rà soát nhóm · CHƯA DUYỆT</p>',
    '<details class="mock"><summary>Điều kiện mock</summary><div class="actions"><label>Chế độ dữ liệu <select id="mock-mode">'+modeOptions+'</select></label><button type="button" id="reload-data">Tải lại dữ liệu</button></div><p role="status" id="mode-status"></p></details>',
    '<p id="page-status" class="status" role="status"></p><div id="content" class="stack"></div></main>',
    '<footer class="wrap">PhysicsSim · CSE122 · Phiên vai trò và kho dữ liệu demo trong trình duyệt.</footer>',
    '<script type="module" src="./js/app.js"></script></body></html>'
  ].join('\n');
  await writeFile(new URL(file,dest),html+'\n',{flag:'wx'});
}

