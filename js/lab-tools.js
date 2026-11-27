import { action, button, element, link, notice, number, status, table } from './ui.js';

export function disclosure(title,text) {
  const node=element('details','',{class:'lab-explain'});
  node.append(element('summary',title),element('p',text));
  return node;
}

export function labGuide(api, profile, signedIn) {
  const guide=element('details','',{class:'lab-guide'});
  const summary=element('summary','Hướng dẫn');
  const steps=element('ol');
  const message=notice();
  guide.open=Boolean(signedIn && profile && !profile.guideSeen);
  guide.append(summary,steps);
  for(const item of [
    'Chọn một preset. Nếu đang học một bài, ghi dự đoán trong Sổ tay.',
    'Bấm Chạy. Tua trên thanh thời gian hoặc dùng các mốc đỉnh, chạm đất để kiểm chứng.',
    'Dùng Đồ thị và Số liệu để giải thích kết quả. Báo cáo dùng số liệu của lượt đang mở.'
  ]) steps.append(element('li',item));
  if(!signedIn) {
    guide.append(link('Chọn vai trò sinh viên để lưu kết quả','./login.html'));
    return guide;
  }
  if(profile && !profile.guideSeen){
    const skip=button('Bỏ qua hướng dẫn');
    skip.onclick=()=>void action(skip,message,async()=>{
      await api.finishGuide();
      guide.open=false;
      summary.focus();
      skip.remove();
    });
    guide.append(skip,message);
  }
  return guide;
}

export function downloadReport({lab,chart,points,time,prediction,reflection}) {
  const doc=document.implementation.createHTMLDocument('Báo cáo thí nghiệm ném xiên · PhysicsSim');
  doc.documentElement.lang='vi';
  doc.head.prepend(element('meta','',{charset:'utf-8'}));
  doc.head.append(element('style',[
    ':root{color:#142c37;background:#fff;font:16px/1.55 system-ui,sans-serif;--trajectory-a:#08636b;--trajectory-b:#a54117}',
    'body{max-width:58rem;margin:3rem auto;padding:0 1.25rem}',
    'h1,h2{font-family:Georgia,serif}',
    'th,td{text-align:left;border-bottom:1px solid #ccd6d8;padding:.5rem}',
    'table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}',
    '.table-wrap{overflow:auto}svg{max-width:42rem;width:100%;height:auto;background:#f7f3e9}',
    'svg text{font:16px system-ui,sans-serif;fill:#142c37}.grid-line{stroke:#b4c4c7}',
    '.note{white-space:pre-wrap} @media print{body{margin:0}.table-wrap{overflow:visible}}'
  ].join('\n')));
  const print=element('p','Giả thiết: chuyển động trong mặt phẳng x–y, bỏ qua lực cản, mặt đất phẳng.');
  const inputs=table(['Lượt','Góc (°)','Vận tốc (m/s)','Độ cao thả (m)','g (m/s²)','Tầm xa (m)','Độ cao đỉnh (m)','Thời gian bay (s)'],
    lab.runs.map(({label,params,result})=>[label,...[params.angleDeg,params.speed,params.initialHeight,params.g,
      result.range,result.maxHeight,result.timeOfFlight].map(number)]));
  const values=time<0?element('p','Đang ở pha chuẩn bị. Chuyển động vật lý bắt đầu tại 0 s.'):
    table(['Lượt','x (m)','y (m)','vₓ (m/s)','vᵧ (m/s)','Trạng thái'],points.map((point,i)=>[
      lab.runs[i].label,number(point.x),number(point.y),point.landed?'—':number(point.vx),point.landed?'—':number(point.vy),
      point.landed?'Đã chạm đất':'Đang bay'
    ]));
  const figure=element('figure');
  figure.append(chart.cloneNode(true),element('figcaption','Hình kết quả · quỹ đạo trên trục x–y.'));
  doc.body.append(element('h1','Báo cáo thí nghiệm ném xiên'),print,
    element('h2','Dự đoán'),element('p',prediction.trim()||'Chưa ghi dự đoán.',{class:'note'}),
    element('h2','Tham số và kết quả'),inputs,element('h2','Số liệu tại '+number(time)+' s'),values,figure,
    element('h2','Kết luận'),element('p',reflection.trim()||'Chưa ghi kết luận.',{class:'note'}));
  const data=new Blob(['<!doctype html>\n',doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'});
  const source=URL.createObjectURL(data);
  const download=element('a','',{href:source,download:'physicssim-bao-cao-nem-xien.html'});
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(()=>URL.revokeObjectURL(source),10_000);
}
