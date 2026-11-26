import { mkdir, readFile, writeFile, cp } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { isAbsolute, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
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
await cp(from('TaiLieu/03_DuLieu/db.json'), to('data/db.json'));
for (const filename of filenames) {
  const html = await readFile(to(filename), 'utf8');
  assert.match(html, /<main id="main"/, filename);
  assert.match(html, /js\/app\.js/, filename);
}
await writeFile(to('build-info.json'), JSON.stringify({ project: 'PhysicsSim', version: JSON.parse(await readFile(from('package.json'),'utf8')).version, pages: filenames }, null, 2));
console.log('PhysicsSim build: '+filenames.length+' HTML entries validated.');

