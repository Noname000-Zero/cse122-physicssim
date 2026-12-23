import { api } from './api.js';
import { catalogTargets } from './institute.js';
import { button, element, link, notice, status } from './ui.js';
import { svg } from './projectile-plot.js';

const common=[['Khám phá','index'],['Học liệu','courses'],['Phòng thí nghiệm','sim-library']];
const roleLinks={
  student:[['Học bài','lesson-view'],['Luyện tập','practice'],['Làm đề','exam-taking'],['Tiến độ','my-progress']],
  teacher:[['Soạn bài','lesson-editor'],['Thiết kế thí nghiệm','sim-editor'],['Giao bài và chấm','assignment-manager'],['Kết quả lớp','class-stats']],
  admin:[['Tổng quan','admin-dashboard'],['Tài khoản','admin-users'],['Chương','admin-topics']]
};

const normalize=text=>text.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d');

function searchControl(entries, role) {
  const trigger=button('Tìm');
  trigger.setAttribute('aria-label','Tìm kiếm');
  trigger.className='header-search';
  trigger.setAttribute('aria-haspopup','dialog');
  const title=element('h2','Tìm trong PhysicsSim',{id:'search-title'});
  const input=element('input','',{type:'search','aria-label':'Từ khóa tìm kiếm',placeholder:'Ví dụ: ném xiên, điện trở, tiến độ'});
  const close=button('Đóng');
  const results=element('ul','',{class:'search-results'});
  const message=notice();
  const dialog=element('dialog','',{class:'search-dialog','aria-labelledby':'search-title'});
  const bar=element('div','',{class:'search-dialog-head'});
  bar.append(title,close);
  dialog.append(bar,input,message,results);
  document.body.append(dialog);
  let records=[], error='', searchSequence=0;
  function render() {
    const words=normalize(input.value.trim()).split(/\s+/).filter(Boolean);
    const found=records.filter(row=>words.every(word=>normalize(row.label+' '+(row.tags??'')).includes(word))).slice(0,12);
    results.replaceChildren();
    for(const item of found) {
      const row=element('li');
      row.append(link(item.label,item.url));
      results.append(row);
    }
    const label=!found.length?'Không tìm thấy nội dung cho từ khóa này.':words.length?found.length+' kết quả.':'Gợi ý';
    status(message,error?label+' '+error:label,error?'error':!found.length?'empty':'');
  }
  trigger.onclick=async()=>{
    const request=++searchSequence;
    records=entries.map(([label,slug])=>({label,url:'./'+slug+'.html'})).concat(catalogTargets);
    error='';
    input.value='';
    dialog.showModal();input.focus();
    render();
    if(role==='student'){
      try {
        const library=await api.studentDirectory();
        if (request!==searchSequence) return;
        records.push(...library.lessons.map(row=>({label:row.title,url:'./lesson-view.html?lesson='+encodeURIComponent(row.id)})));
      } catch(e) { if(request!==searchSequence) return;error='Chưa tải được bài của tài khoản. '+e.message; }
      if(dialog.open)render();
    }
  };
  close.onclick=()=>dialog.close();
  dialog.onclose=()=>trigger.focus();
  input.oninput=render;
  input.onkeydown=event=>{
    if(event.key==='Enter' && results.firstElementChild) results.firstElementChild.firstElementChild.click();
  };
  return trigger;
}

export function mountShell(page,identity) {
  const nav=document.querySelector('#nav'),header=nav.closest('.header');
  const top=header.querySelector('.top');
  const brand=top.querySelector('.brand');
  const icon=svg('svg',{viewBox:'0 0 36 36','aria-hidden':'true',fill:'none'});
  icon.append(svg('path',{d:'M6 26H30M8 28V7M9 24Q18 4 29 24','stroke-width':'1.8','stroke-linecap':'round',stroke:'currentColor'}),
    svg('circle',{cx:19,cy:14,r:2.5,class:'brand-point'}));
  brand.replaceChildren(icon,document.createTextNode('PhysicsSim'));
  const role=document.querySelector('#identity');
  role.textContent=identity.name;
  role.title=identity.name+' · Vai trò demo';
  const entries=[...common,...(roleLinks[identity.role] ?? []),
    ...(identity.id?[['Hồ sơ','profile'],['Cài đặt','settings'],['Thông báo','notifications']]:[])];
  for(const [label,name] of entries) {
    const item=link(label,'./'+name+'.html');
    if(page===name || (page==='simulation' && name==='sim-library')) item.setAttribute('aria-current','page');
    nav.append(item);
  }

  const toggle=button('Menu');
  toggle.className='header-menu';
  toggle.setAttribute('aria-controls','nav');
  function openMenu(open) {
    toggle.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('is-open',open);
  }
  openMenu(false);
  toggle.onclick=()=>openMenu(toggle.getAttribute('aria-expanded')!=='true');
  header.addEventListener('keydown',event=>{
    if(event.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){
      openMenu(false);toggle.focus();
    }
  });
  nav.addEventListener('click',()=>openMenu(false));
  top.insertBefore(nav,role);
  top.append(searchControl(entries,identity.role),toggle);
  const footer=document.querySelector('footer');
  const mock=document.querySelector('.mock');
  footer.replaceChildren(element('p','PhysicsSim · Viện khám phá vật lý',{class:'footer-name'}),
    element('p','Dự án CSE122 · Tài khoản demo và dữ liệu lưu theo trình duyệt.'));
  const useful=element('div','',{class:'footer-links'});
  useful.append(link('Kho mã nguồn','https://github.com/Noname000-Zero/cse122-physicssim'),
    link('Nguồn ảnh và font','./assets/ATTRIBUTION.txt'),link('Thư viện thí nghiệm','./sim-library.html'));
  footer.append(useful,mock);
  return footer;
}
