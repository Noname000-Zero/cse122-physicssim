import {number} from './ui.js';
export function svg(tag, attrs = {}, text = '') {
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  if(text)node.textContent=text;
  return node;
}
export function plot(lab, byTime = false) {
  const horizontal=byTime?Math.max(lab.extent.time,0.1):lab.extent.x;
  const chart=svg('svg',{viewBox:'0 0 560 272',role:'img','aria-label':byTime?'Đồ thị độ cao theo thời gian':'Quỹ đạo ném xiên trong mặt phẳng x–y'});
  const project=p=>[58+450*(byTime?p.t:p.x)/horizontal,222-171*p.y/lab.extent.y];
  for(let i=0;i<=4;i++) {
    const y=222-i*171/4, x=58+i*450/4;
    chart.append(svg('line',{x1:58,x2:508,y1:y,y2:y,class:'grid-line'}),
      svg('text',{x:50,y:y+5,'text-anchor':'end'},number(i*lab.extent.y/4)),
      svg('line',{x1:x,x2:x,y1:51,y2:222,class:'grid-line'}),
      svg('text',{x,y:246,'text-anchor':'middle'},number(i*horizontal/4)));
  }
  chart.append(svg('text',{x:14,y:27},'y (m)'),svg('text',{x:496,y:266},byTime?'t (s)':'x (m)'));
  const timeLine=svg('line',{y1:45,y2:222,class:'time-cursor',stroke:'#436371','stroke-dasharray':'3 4'});
  if(byTime)chart.append(timeLine);
  const markers=[];
  for(const run of lab.runs) {
    const color='var(--trajectory-'+run.label.toLowerCase()+', '+run.color+')';
    const coords=run.path.map(project).map(p=>p.join(',')).join(' ');
    chart.append(svg('polyline',{points:coords,fill:'none',stroke:color,'stroke-width':3,'stroke-dasharray':run.dash}));
    if(byTime && run.result.timeOfFlight<lab.extent.time){
      const [x,y]=project(run.milestones[1].point);
      chart.append(svg('line',{x1:x,y1:y,x2:508,y2:y,stroke:color,opacity:.55,'stroke-dasharray':'2 5'}));
    }
    for(const [index,mark] of run.milestones.entries()){
      const [cx,cy]=project(mark.point);
      const node=index===0?svg('rect',{x:cx-3,y:cy-3,width:6,height:6,fill:color,transform:'rotate(45 '+cx+' '+cy+')'}):
        svg('circle',{cx,cy,r:4,fill:'#fff',stroke:color,'stroke-width':2});
      node.append(svg('title',{},run.label+' · '+mark.name+' · '+number(mark.time)+' s'));
      chart.append(node);
    }
  }
  for(const run of lab.runs){
    const color='var(--trajectory-'+run.label.toLowerCase()+', '+run.color+')';
    const marker=svg('circle',{r:run.label==='A'?7:5,fill:color,stroke:'#fff','stroke-width':2,'data-series':run.label});
    markers.push(marker);chart.append(marker);
  }
  return {chart,update(points,time) {
    if(byTime){timeLine.style.visibility=time<0?'hidden':'';const x=58+450*time/horizontal;timeLine.setAttribute('x1',x);timeLine.setAttribute('x2',x);}
    points.forEach((point,index)=>{
      const [x,y]=project(byTime?{...point,t:time}:point);
      const marker=markers[index];
      marker.style.visibility=time<0?'hidden':'';
      marker.setAttribute('cx',x);marker.setAttribute('cy',y);
      marker.dataset.x=String(point.x);marker.dataset.y=String(point.y);
    });
  }};
}

