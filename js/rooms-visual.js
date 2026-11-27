import { svg } from './projectile-plot.js';
import { number } from './ui.js';
import { forceStateNames, roomFrame } from './rooms.js';

export const palette={paper:'#dcecf0',muted:'#aac6ce',cyan:'#71eadc',amber:'#ffc27f',pink:'#f6a3b5',grid:'#365466',base:'#1e4554'};
export const line=(points,color=palette.paper,width=3)=>({shape:'line',points,color,width});
export const box=(x,y,w,h,color,depth=14)=>({shape:'box',x,y,w,h,color,depth});
export const dot=(x,y,r,color)=>({shape:'dot',x,y,r,color});
export const label=(x,y,text,color=palette.paper)=>({shape:'label',x,y,text,color});
export const arrow=(x,y,dx,dy,text,color)=>{
  const length=Math.hypot(dx,dy);
  if(length<1)return [];
  const ux=dx/length,uy=dy/length,tx=x+dx,ty=y+dy;
  return [
    line([[x,y],[tx,ty]],color,4),
    line([[tx-12*ux-6*uy,ty-12*uy+6*ux],[tx,ty],[tx-12*ux+6*uy,ty-12*uy-6*ux]],color,4),
    ...(text?[label(tx+12*uy+8,ty-12*ux-8,text,color)]:[])
  ];
};

function forceScene(room,params,frame){
  const extent=Math.max(1,roomFrame(room,params,room.steps).position);
  const x=110+380*frame.position/extent, y=197;
  const scale=Math.max(1,frame.normal,frame.pull,frame.frictionMagnitude);
  const a=value=>value===0?0:Math.max(18,92*value/scale);
  const units=Array.from({length:6},(_,i)=>{
    const u=110+380*i/5;
    return [line([[u,244],[u,253]],palette.muted,1),label(u,275,number(extent*i/5))];
  }).flat();
  return [
    box(320,232,530,18,palette.base,105),
    line([[54,244],[587,244]],palette.muted,1),...units,label(579,276,'x (m)',palette.muted),
    box(x,y,66,52,'#439ba4',43),
    ...arrow(x,y, a(frame.pull),0,'F',palette.cyan),
    ...arrow(x,y,-a(frame.frictionMagnitude),0,frame.kinetic?'fₖ':'fₛ',palette.amber),
    ...arrow(x,y,0,-a(frame.normal),'N',palette.paper),
    ...arrow(x,y,0,a(frame.weight),'P',palette.pink),
    label(320,36,forceStateNames[frame.state],palette.cyan)
  ];
}

function ring(x,y,r,color,width=3){
  return line(Array.from({length:37},(_,i)=>{
    const angle=2*Math.PI*i/36;
    return [x+r*Math.cos(angle),y+r*Math.sin(angle)];
  }),color,width);
}

function circuitScene(room,params,frame,step){
  const wire=palette.muted, live=frame.current>0?palette.cyan:wire;
  const meters=['#a9c4cd','#71eadc','#ffc27f'];
  const amps=step===1?meters[1]:meters[0];
  const volts=step===2?meters[2]:meters[0];
  return [
    box(320,166,561,219,'#12323d',14),
    box(179,87,99,38,palette.base,20),
    box(103,175,62,76,'#22424c',24),
    box(419,176,59,122,'#274650',24),
    line([[103,149],[103,88],[145,88]],wire,4),
    line([[209,88],[278,88]],live,4),
    line([[330,88],[419,88],[419,122]],live,4),
    line([[419,122],[419,138],[404,145],[434,157],[404,169],[434,181],[404,193],[434,205],[419,212],[419,245]],palette.amber,4),
    line([[419,245],[103,245],[103,188]],live,4),
    line([[419,122],[539,122],[539,150]],voltColor(step),3),
    line([[539,202],[539,245],[419,245]],voltColor(step),3),
    line([[78,152],[128,152]],palette.paper,5),line([[89,188],[117,188]],palette.paper,5),
    line([[145,88],frame.closed?[209,88]:[199,61]],palette.amber,5),
    dot(145,88,4,palette.paper),dot(209,88,4,palette.paper),
    dot(419,122,5,palette.paper),dot(419,245,5,palette.paper),
    ring(304,88,26,amps,4),ring(539,176,26,volts,4),
    label(304,94,'A',amps),label(539,182,'V',volts),
    label(304,137,number(frame.current)+' A',amps),label(539,225,number(frame.resistorVoltage)+' V',volts),
    label(103,232,number(frame.voltage)+' V'),label(70,154,'+'),label(72,191,'−'),
    label(459,177,'R',palette.amber),
    label(320,34,frame.closed?'Công tắc đóng':'Công tắc mở · I = 0 A',palette.cyan),
    ...(frame.current>0?arrow(338,88,53,0,'',palette.cyan):[]),
    label(320,315,room.stepText(step),palette.muted)
  ];
}
function voltColor(step){return step===2?palette.amber:palette.muted;}

function polar(cx,cy,r,degrees,horizontal,vertical){
  const radians=degrees*Math.PI/180;
  return [cx+horizontal*r*Math.sin(radians),cy+vertical*r*Math.cos(radians)];
}

function angleArc(cx,cy,r,degrees,horizontal,vertical,color){
  const points=Array.from({length:17},(_,i)=>polar(cx,cy,r,degrees*i/16,horizontal,vertical));
  return line(points,color,2);
}

function opticsScene(room,params,frame,step){
  const x=320,y=175;
  const incoming=polar(x,y,122,frame.incidenceDeg,-1,-1);
  const reflected=polar(x,y,122,frame.reflectedDeg,1,-1);
  const items=[
    box(320,108,604,134,'#143746',30),box(320,242,604,134,'#175065',30),
    line([[18,y],[622,y]],palette.paper,2),
    label(75,82,'n₁ = '+number(params.n1)),label(75,228,'n₂ = '+number(params.n2)),
    label(322,28,room.stepText(step),palette.paper),
    label(533,196,'Mặt phân cách',palette.muted),
    ...arrow(...incoming,x-incoming[0],y-incoming[1],'',palette.cyan),
    dot(x,y,3,palette.paper)
  ];
  if(step>=1){
    for(let u=47;u<305;u+=13)items.push(line([[x,u],[x,u+6]],palette.muted,2));
    items.push(label(365,288,'Pháp tuyến',palette.muted));
  }
  if(step>=2){
    items.push(...arrow(x,y,reflected[0]-x,reflected[1]-y,'',palette.amber),
      angleArc(x,y,40,frame.incidenceDeg,-1,-1,palette.cyan),
      angleArc(x,y,45,frame.reflectedDeg,1,-1,palette.amber),
      label(111,139,'i = '+number(frame.incidenceDeg)+'°',palette.cyan),
      label(526,138,'Phản xạ '+number(frame.reflectedDeg)+'°',palette.amber));
  }
  if(step>=3){
    if(frame.totalInternalReflection)items.push(label(320,233,'Phản xạ toàn phần · không có tia khúc xạ',palette.amber));
    else{
      const exit=polar(x,y,113,frame.refractionDeg,1,1);
      items.push(...arrow(x,y,exit[0]-x,exit[1]-y,'',palette.pink),
        angleArc(x,y,42,frame.refractionDeg,1,1,palette.pink),
        label(505,250,'r = '+number(frame.refractionDeg)+'°',palette.pink));
    }
  }
  return items;
}

function heatScene(room,params,frame,step) {
  const ramp=161*frame.finalTemperature/95;
  const waterHeight=58+57*(params.mass-.1)/4.9;
  const energy=275*step/room.steps;
  return [
    box(228,231,278,23,'#334e58',79),
    box(229,148,234,150,'#244c55',46),
    box(229,216-waterHeight/2,206,waterHeight,'#26808e',52),
    line([[112,76],[112,221],[346,221],[346,76]],palette.muted,4),
    line([[126,216-waterHeight],[332,216-waterHeight]],palette.cyan,3),
    box(444,144,50,175,'#36606d',25),
    box(433,224-ramp/2,15,ramp,palette.amber,27),
    dot(433,225,17,palette.amber),
    ...[0,20,40,60,80,95].flatMap(t=>{
      const y=224-161*t/95;
      return [line([[456,y],[470,y]],palette.muted,1),label(493,y+4,String(t))];
    }),
    label(444,38,'Nhiệt kế · °C',palette.cyan),
    label(226,41,'Bình cách nhiệt',palette.paper),
    ...(frame.heat>0?[...arrow(192,266,0,-27,'',palette.amber),...arrow(262,266,0,-27,'',palette.amber)]:[]),
    box(256,299,275,13,'#275361',13),
    ...(energy>0?[box(118.5+energy/2,299,energy,13,palette.amber,15)]:[]),
    label(256,326,'Nhiệt đã cấp: '+number(frame.heat)+' J',palette.amber),
    label(478,278,number(frame.finalTemperature)+' °C',palette.cyan)
  ];
}

export const scenes={force:forceScene,ohm:circuitScene,optics:opticsScene,heat:heatScene};

export function diagram(items,title) {
  const chart=svg('svg',{viewBox:'0 0 640 340',role:'img','aria-label':title});
  for(const item of items){
    const {shape,x,y,color}=item;
    if(shape==='line'){
      chart.append(svg('polyline',{points:item.points.map(p=>p.join(',')).join(' '),fill:'none',stroke:color,
        'stroke-width':item.width,'stroke-linecap':'round','stroke-linejoin':'round'}));
    }else if(shape==='box'){
      chart.append(svg('rect',{x:x-item.w/2,y:y-item.h/2,width:item.w,height:item.h,rx:3,fill:color}));
    }else if(shape==='dot'){
      chart.append(svg('circle',{cx:x,cy:y,r:item.r,fill:color}));
    }else if(shape==='label'){
      chart.append(svg('text',{x,y,style:'fill:'+color,'text-anchor':'middle'},item.text));
    }
  }
  return chart;
}

export function measurePlot(points,selected,axes) {
  const chart=svg('svg',{viewBox:'0 0 460 240',role:'img','aria-label':axes.y+' theo '+axes.x});
  const [minX,maxX,minY,maxY]=[
    Math.min(...points.map(p=>p.x)),Math.max(...points.map(p=>p.x)),
    Math.min(0,...points.map(p=>p.y)),Math.max(0,...points.map(p=>p.y))
  ];
  const px=value=>82+340*(value-minX)/(maxX-minX||1);
  const py=value=>181-135*(value-minY)/(maxY-minY||1);
  for(let i=0;i<=4;i++){
    const unit=i/4;
    const xv=minX+(maxX-minX||1)*unit,yv=minY+(maxY-minY||1)*unit;
    chart.append(svg('line',{x1:82,x2:422,y1:py(yv),y2:py(yv),class:'grid-line'}),
      svg('text',{x:74,y:py(yv)+4,'text-anchor':'end'},number(yv)),
      svg('line',{x1:px(xv),x2:px(xv),y1:46,y2:181,class:'grid-line'}),
      svg('text',{x:px(xv),y:203,'text-anchor':'middle'},number(xv)));
  }
  for(const item of points.filter(p=>Number.isFinite(p.y))){
    chart.append(svg('circle',{cx:px(item.x),cy:py(item.y),r:3,fill:'#08636d'}));
  }
  const groups=[];
  for(const item of points){
    if(Number.isFinite(item.y)){
      if(!groups.length || groups.at(-1).end)groups.push({points:[]});
      groups.at(-1).points.push(px(item.x)+','+py(item.y));
    }else if(groups.length)groups.at(-1).end=true;
  }
  for(const group of groups)chart.append(svg('polyline',{points:group.points.join(' '),fill:'none',stroke:'#08636d','stroke-width':2}));
  if(Number.isFinite(selected?.y))chart.append(svg('circle',{cx:px(selected.x),cy:py(selected.y),r:6,fill:'#ab4516',stroke:'#fff','stroke-width':2}));
  chart.append(svg('text',{x:12,y:24},axes.y),svg('text',{x:442,y:229,'text-anchor':'end'},axes.x));
  return chart;
}
