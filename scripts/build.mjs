import {build} from 'esbuild';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, cp, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { isAbsolute, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const source = new URL('../', import.meta.url);
const buildDirectory = process.env.PHYSICSIM_BUILD_DIR;
if (buildDirectory) assert.ok(isAbsolute(buildDirectory), 'PHYSICSIM_BUILD_DIR must be absolute');
const output = buildDirectory ? pathToFileURL(buildDirectory + sep) : new URL('../dist/', import.meta.url);
const from = path => new URL(path, source);
const to = path => new URL(path, output);
const inventory = (await readFile(from('TaiLieu/02_ThietKe/screen-inventory.csv'), 'utf8')).trim().split(/\r?\n/).slice(1);
const filenames = inventory.map(row => row.split(',')[4]);
assert.equal(new Set(filenames).size, 23);
assert.ok(filenames.every(file => /^[a-z0-9-]+\.html$/.test(file)));
await mkdir(to('data/'), { recursive: true });
await cp(from('pages/'), output, { recursive: true });
await cp(from('js/'), to('js/'), { recursive: true });
await cp(from('css/'), to('css/'), { recursive: true });
await cp(from('assets/'), to('assets/'), { recursive: true });
await mkdir(to('vendor/'), { recursive: true });
for (const name of ['three.module.js','three.core.js']) await cp(from('node_modules/three/build/'+name),to('vendor/'+name));
await cp(from('node_modules/three/examples/jsm/controls/OrbitControls.js'),to('vendor/OrbitControls.js'));
await cp(from('node_modules/three/LICENSE'),to('vendor/LICENSE-three.txt'));
await build({entryPoints:[fileURLToPath(from('js/mock-worker-entry.js'))],outfile:fileURLToPath(to('vendor/mock-worker.js')),bundle:true,format:'esm',platform:'browser',target:'es2022'});
await cp(from('node_modules/msw/lib/mockServiceWorker.js'),to('mockServiceWorker.js'));
const workerBundle = to('vendor/mock-worker.js');
const bundledWorker = await readFile(workerBundle,'utf8');
// MSW 2.12.7 updates an already-active registration without catching rejection.
// An update failure does not invalidate that worker. Retain it and report the failure.
assert.ok(bundledWorker.includes('existingRegistration.update();'),'Review MSW update recovery after dependency changes');
await writeFile(workerBundle,bundledWorker.replace('existingRegistration.update();',
  'await existingRegistration.update().catch(error => console.warn("[MSW] Worker update failed; retaining the registered worker.", error));'));
await cp(from('TaiLieu/03_DuLieu/db.json'), to('data/db.json'));
for (const filename of filenames) {
  const html = await readFile(to(filename), 'utf8');
  assert.match(html, /<main id="main"/, filename);
  assert.match(html, /js\/app\.js/, filename);
}
const version=JSON.parse(await readFile(from('package.json'),'utf8')).version;
const digest=createHash('sha256');
async function hashAsset(path){
  const bytes=await readFile(to(path));
  const normalized=/\.(js|json|css|html|txt)$/.test(path)?bytes.toString('utf8').replace(/\r\n/g,'\n'):bytes;
  digest.update(path+'\0').update(normalized).update('\0');
}
async function hashDirectory(path){
  const entries=await readdir(to(path),{withFileTypes:true});
  for(const entry of entries.sort((a,b)=>a.name.localeCompare(b.name,'en'))){
    if(entry.isDirectory())await hashDirectory(path+entry.name+'/');
    else await hashAsset(path+entry.name);
  }
}
for(const file of [...filenames].sort())await hashAsset(file);
for(const dir of ['assets/','css/','data/','js/','vendor/'])await hashDirectory(dir);
const buildId=version+'-'+digest.digest('hex').slice(0,12);
await writeFile(to('build-info.json'),JSON.stringify({project:'PhysicsSim',version,buildId,pages:filenames},null,2));
console.log('Build '+buildId);
console.log('PhysicsSim build: '+filenames.length+' HTML entries validated.');

