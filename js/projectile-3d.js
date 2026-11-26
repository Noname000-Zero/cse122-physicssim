import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { makeThrower } from './thrower-mesh.js';

function disposeTree(object) {
  const geometries=new Set(), materials=new Set();
  object.traverse(node=>{
    if(node.geometry)geometries.add(node.geometry);
    if(node.material)for(const material of [].concat(node.material))materials.add(material);
  });
  geometries.forEach(resource=>resource.dispose());
  materials.forEach(resource=>resource.dispose());
}

export function mountScene(host, lab, onFallback, withThrower = false) {
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true});
  if(!context)throw Error('Trình duyệt không có WebGL 2.');
  let renderer;
  try { renderer=new THREE.WebGLRenderer({canvas,context}); }
  catch(error){context.getExtension('WEBGL_lose_context')?.loseContext();throw error;}
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Mô phỏng 3D của quỹ đạo phẳng, có số liệu bằng văn bản bên dưới');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.5));
  host.replaceChildren(canvas);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#0b1d2e');
  scene.add(new THREE.HemisphereLight(0xe1f1ff,0x485972,2.1));
  const key=new THREE.DirectionalLight(0xffe5cc,2.4);
  key.position.set(2,4,3);scene.add(key);
  const camera=new THREE.OrthographicCamera(-2,2,2,-2,.01,50);
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=false;
  controls.enablePan=false;
  controls.minZoom=.5;
  controls.maxZoom=4;
  const scale=Math.max(lab.extent.x,lab.extent.y,withThrower?5:1)/3;
  const x=lab.extent.x/scale,y=lab.extent.y/scale;
  const target=new THREE.Vector3(x/2,y/2,0);
  const xyz=p=>new THREE.Vector3(p.x/scale,p.y/scale,0);
  const ground=new THREE.GridHelper(4,12,0x718da6,0x36516b);
  ground.position.set(x/2,-.015,0);scene.add(ground);
  const axis=(a,b,color)=>{
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color}));
    scene.add(line);
  };
  axis(new THREE.Vector3(),new THREE.Vector3(Math.max(.45,x*1.07),0,0),0xffb375);
  axis(new THREE.Vector3(),new THREE.Vector3(0,Math.max(.45,y*1.12),0),0x73b4ff);
  const extent=lab.extent.x;
  const step=Math.pow(10,Math.floor(Math.log10(extent/5)));
  const ratio=extent/(5*step);
  const tick=step*(ratio<=1?1:ratio<=2?2:ratio<=5?5:10);
  const ticks=[];
  for(let metre=0;metre<=extent+1e-9;metre+=tick)
    ticks.push(new THREE.Vector3(metre/scale,.005,-.065),new THREE.Vector3(metre/scale,.005,.065));
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ticks),new THREE.LineBasicMaterial({color:0xffb375})));
  const rig=withThrower?makeThrower(scale):null;
  if(rig)scene.add(rig.group);
  const palette=getComputedStyle(host);
  const tracks=lab.runs.map(run=>{
    const color=palette.getPropertyValue('--trajectory-'+run.label.toLowerCase()).trim()||run.color;
    const points=run.path.map(xyz);
    let material;
    if(run.label==='B')material=new THREE.LineDashedMaterial({color,dashSize:.065,gapSize:.045});
    else material=new THREE.LineBasicMaterial({color});
    const trace=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),material);
    if(run.label==='B')trace.computeLineDistances();
    const radius=withThrower ? .075/scale : (run.label==='B' ? .062 : .081);
    const ball=new THREE.Mesh(new THREE.SphereGeometry(radius,16,12),new THREE.MeshStandardMaterial({color,roughness:.35}));
    const landing=new THREE.Mesh(new THREE.RingGeometry(.055,.073,24),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
    landing.rotation.x=-Math.PI/2;
    landing.position.set(run.result.range/scale,.007,0);
    scene.add(landing);
    scene.add(trace,ball);
    const vectors=[0xdb9efa,0x73b4ff,0x73b4ff,0xff8a71].map(color=>{
      const arrow=new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(),.2,color);
      scene.add(arrow);return arrow;
    });
    return {ball,vectors};
  });
  let disposed=false;
  const render=()=>{if(!disposed)renderer.render(scene,camera);};
  const views={diagonal:[3,2.5,5],side:[0,0,6],top:[0,6,.001],close:[.75,.35,6]};
  function view(preset){
    const offset=views[preset]||views.diagonal;
    const close=preset==='close' && withThrower;
    controls.target.copy(close?new THREE.Vector3(-.15/scale,.97/scale,0):target);
    camera.position.copy(controls.target).add(new THREE.Vector3(...offset));
    camera.zoom=close?Math.min(8,scale*1.45):1;
    controls.maxZoom=close?Math.max(4,camera.zoom):4;
    camera.updateProjectionMatrix();
    controls.update();render();
  }
  function resize(){
    if(disposed)return;
    const width=host.clientWidth||1,height=host.clientHeight||1,aspect=width/height;
    const halfHeight=2.1/Math.min(1,aspect);
    camera.left=-halfHeight*aspect;camera.right=halfHeight*aspect;
    camera.top=halfHeight;camera.bottom=-halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);render();
  }
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(host);
  controls.addEventListener('change',render);
  const lost=event=>{event.preventDefault();if(!disposed)onFallback();};
  canvas.addEventListener('webglcontextlost',lost);
  view('diagonal');resize();
  return {
    view,
    zoom(multiplier){
      camera.zoom=THREE.MathUtils.clamp(camera.zoom*multiplier,controls.minZoom,controls.maxZoom);
      camera.updateProjectionMatrix();render();
    },
    draw(points,toggles,pose,showThrower){
      if(rig && pose){
        rig.group.visible=showThrower;
        if(showThrower)rig.draw(pose);
      }
      points.forEach((point,i)=>{
        const {ball,vectors}=tracks[i];
        const origin=xyz(point);
        ball.position.copy(pose?.held?xyz({x:pose.held[0],y:pose.held[1]}):origin);
        const data=[[point.vx,point.vy,toggles.velocity,.012],[point.vx,0,toggles.components,.012],
          [0,point.vy,toggles.components,.012],[0,point.acceleration.y,toggles.acceleration,.036]];
        data.forEach(([dx,dy,visible,factor],index)=>{
          const arrow=vectors[index], length=Math.hypot(dx,dy);
          arrow.visible=visible && !pose?.held && !point.landed && length>1e-9;
          if(arrow.visible){
            arrow.position.copy(origin);
            arrow.setDirection(new THREE.Vector3(dx/length,dy/length,0));
            const displayLength=length*factor;
            arrow.setLength(displayLength,Math.min(.095,displayLength*.35),Math.min(.06,displayLength*.23));
          }
        });
      });
      canvas.dataset.positions=JSON.stringify(pose?.held?[pose.held]:points.map(point=>[point.x,point.y,point.z]));
      if(pose){
        canvas.dataset.throwPhase=pose.phase;
        canvas.dataset.throwerVisible=String(rig.group.visible);
      }
      render();
    },
    dispose(){
      if(disposed)return;
      disposed=true;resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost',lost);
      controls.removeEventListener('change',render);
      controls.dispose();disposeTree(scene);
      renderer.dispose();renderer.forceContextLoss();canvas.remove();
    }
  };
}

