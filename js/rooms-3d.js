import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';

function coordinate(x,y,z=0){return new THREE.Vector3((x-320)/64,(170-y)/64,z);}
function release(root) {
  root.traverse(node=>{
    node.geometry?.dispose();
    if(node.material) {
      node.material.map?.dispose();
      node.material.dispose();
    }
  });
  root.clear();
}

function labelMesh({text,color,x,y}){
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  ctx.font='600 36px system-ui';
  canvas.width=Math.ceil(ctx.measureText(text).width)+12;
  canvas.height=52;
  ctx.font='600 36px system-ui';
  ctx.textBaseline='middle';
  ctx.fillStyle=color;
  ctx.fillText(text,6,26);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  const node=new THREE.Sprite(new THREE.SpriteMaterial({map,depthTest:false}));
  node.position.copy(coordinate(x,y-5,.50));
  node.scale.set(canvas.width/145,canvas.height/145,1);
  return node;
}

function shapeMesh(item){
  const material=new THREE.MeshStandardMaterial({color:item.color,roughness:.64});
  const {x,y}=item;
  const node=item.shape==='box'
    ?new THREE.Mesh(new THREE.BoxGeometry(item.w/64,item.h/64,item.depth/64),material)
    :new THREE.Mesh(new THREE.SphereGeometry(item.r/64,14,10),material);
  node.position.copy(coordinate(x,y,.02));
  return node;
}

function tube(start,end,color,radius){
  const a=coordinate(...start,.37), b=coordinate(...end,.37);
  const length=a.distanceTo(b);
  const node=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,7),new THREE.MeshBasicMaterial({color}));
  node.position.copy(a).lerp(b,.5);
  node.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());
  return node;
}

export function mountRoomScene(host,onFallback){
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
  if(!gl)throw Error('WebGL 2 unavailable');
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,context:gl});}
  catch(error){gl.getExtension('WEBGL_lose_context')?.loseContext();throw error;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Mô hình 3D. Số đo và chú giải ở bên dưới.');
  host.replaceChildren(canvas);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#0b202a');
  scene.add(new THREE.HemisphereLight(0xe0f6ff,0x2a5169,2.1));
  const light=new THREE.DirectionalLight(0xffefd5,2);
  light.position.set(-2,4,8);scene.add(light);
  const camera=new THREE.OrthographicCamera(-5,5,2.7,-2.7,.01,100);
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=false;controls.minZoom=.7;controls.maxZoom=3;
  const content=new THREE.Group();
  scene.add(content);
  let disposed=false;
  const render=()=>{if(!disposed)renderer.render(scene,camera);};
  function reset(){
    camera.position.set(3.0,2.3,12);
    camera.zoom=1;camera.updateProjectionMatrix();
    controls.target.set(0,0,0);controls.update();render();
  }
  const resize=new ResizeObserver(()=>{
    const {width,height}=host.getBoundingClientRect();
    if(disposed||!width||!height)return;
    renderer.setSize(width,height,false);
    const aspect=width/height, cameraHeight=Math.max(2.85,5.2/aspect);
    camera.left=-cameraHeight*aspect;camera.right=-camera.left;
    camera.top=cameraHeight;camera.bottom=-cameraHeight;
    camera.updateProjectionMatrix();render();
  });
  resize.observe(host);
  controls.addEventListener('change',render);
  const loss=event=>{event.preventDefault();if(!disposed)onFallback();};
  canvas.addEventListener('webglcontextlost',loss);
  reset();
  return {
    draw(items){
      release(content);
      for(const item of items){
        if(item.shape==='line'){
          for(let i=1;i<item.points.length;i++){
            const a=item.points[i-1],b=item.points[i];
            if(a[0]!==b[0]||a[1]!==b[1])content.add(tube(a,b,item.color,item.width/125));
          }
        }else content.add(item.shape==='label'?labelMesh(item):shapeMesh(item));
      }
      render();
    },
    reset,
    zoom(multiplier){
      camera.zoom=THREE.MathUtils.clamp(camera.zoom*multiplier,.7,3);
      camera.updateProjectionMatrix();render();
    },
    dispose(){
      if(disposed)return;
      disposed=true;
      resize.disconnect();controls.dispose();
      canvas.removeEventListener('webglcontextlost',loss);
      release(content);renderer.dispose();renderer.forceContextLoss();canvas.remove();
    }
  };
}
