import * as THREE from 'three';

export function makeThrower(scale) {
  const group=new THREE.Group();
  const white=new THREE.MeshStandardMaterial({color:'#c6daf2',roughness:.78});
  const navy=new THREE.MeshStandardMaterial({color:'#5486aa',roughness:.78});
  const orange=new THREE.MeshStandardMaterial({color:'#ffb578',roughness:.66});
  const dark=new THREE.MeshStandardMaterial({color:'#25445e',roughness:.8});
  const cylinder=new THREE.CylinderGeometry(1,1,1,12),sphere=new THREE.SphereGeometry(1,14,10);
  const up=new THREE.Vector3(0,1,0),a=new THREE.Vector3(),b=new THREE.Vector3(),direction=new THREE.Vector3();
  const mesh=(shape,material)=>{
    const m=new THREE.Mesh(shape,material);group.add(m);return m;
  };
  const torso=mesh(cylinder,navy), belt=mesh(cylinder,dark), neck=mesh(cylinder,white), head=mesh(sphere,white), visor=mesh(sphere,dark);
  const upper=mesh(cylinder,orange), lower=mesh(cylinder,white);
  const joints=[mesh(sphere,orange),mesh(sphere,white),mesh(sphere,orange)];
  const other=[mesh(cylinder,navy),mesh(cylinder,white),mesh(sphere,orange)];
  const legs=Array.from({length:2},()=>[mesh(cylinder,navy),mesh(cylinder,dark),mesh(sphere,white)]);
  function coordinates(v,point){v.set(point[0]/scale,point[1]/scale,point[2]/scale);}
  function orb(node,point,x,y=x,z=x){coordinates(node.position,point);node.scale.set(x/scale,y/scale,z/scale);}
  function limb(node,from,to,radius,width=radius){
    coordinates(a,from);coordinates(b,to);direction.subVectors(b,a);
    node.position.copy(a).addScaledVector(direction,.5);
    node.scale.set(radius/scale,direction.length(),width/scale);
    node.quaternion.setFromUnitVectors(up,direction.normalize());
  }
  return {group,draw({shoulder,elbow,wrist}){
    const [x,y]=shoulder;
    const trunk=[x-.07,y-.03,-.22],hip=[-.65,.86,-.22],nape=[x-.09,y+.11,-.22];
    limb(torso,hip,trunk,.20,.145);
    limb(belt,[hip[0],.81,hip[2]],hip,.19,.142);
    limb(neck,trunk,nape,.065);
    orb(head,[nape[0]+.018,nape[1]+.126,nape[2]],.124,.15,.115);
    orb(visor,[nape[0]+.104,nape[1]+.15,nape[2]],.051,.046,.087);
    limb(upper,shoulder,elbow,.060);limb(lower,elbow,wrist,.047);
    [shoulder,elbow,wrist].forEach((point,index)=>orb(joints[index],point,[.072,.055,.052][index]));
    const offShoulder=[x-.06,y,-.42],offElbow=[x-.21,1.14,-.43],offWrist=[x+.005,1.06,-.43];
    limb(other[0],offShoulder,offElbow,.054);limb(other[1],offElbow,offWrist,.044);orb(other[2],offWrist,.048);
    for(const [index,[thigh,shin,shoe]] of legs.entries()){
      const z=index===0?-.10:-.34, footX=index===0?-.36:-.92;
      const knee=[index===0?-.51:-.81,.44,z],ankle=[footX,.085,z];
      limb(thigh,[hip[0],.84,z],knee,.073);limb(shin,knee,ankle,.056);
      orb(shoe,[footX+.060,.052,z],.127,.052,.067);
    }
  }};
}
