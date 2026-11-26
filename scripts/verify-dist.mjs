import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';

const dist=new URL('../dist/',import.meta.url);
const manifest=JSON.parse(await readFile(new URL('build-info.json',dist),'utf8'));
assert.equal(manifest.project,'PhysicsSim');
assert.equal(new Set(manifest.pages).size,23);
const paths=new Set([...['galileo','newton','ohm','joule','snell'].map(name=>'assets/portraits/'+name+'.jpg'),'js/thrower.js','js/thrower-mesh.js','css/studio.css','data/db.json','js/projectile-3d.js','vendor/three.module.js',
  'vendor/three.core.js','vendor/OrbitControls.js','vendor/LICENSE-three.txt',...manifest.pages]);
for(const file of manifest.pages){
  const html=await readFile(new URL(file,dist),'utf8');
  assert.ok(html.includes('CHƯA DUYỆT'),file);
  for(const [,asset] of html.matchAll(/(?:src|href)="(\.\/[^"#?]+)"/g))paths.add(asset);
}
const seed=JSON.parse(await readFile(new URL('data/db.json',dist),'utf8'));
assert.ok(seed.users.length>0 && seed.users.every(user=>!user.email || /@example\.invalid$/.test(user.email)));
for(const path of paths)assert.ok((await stat(new URL(path,dist))).size>0,path);
console.log('23 HTML and '+paths.size+' files checked, including fixtures and Three.js.');
