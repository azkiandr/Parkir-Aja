const { createRequire } = require('module');
const r = createRequire(process.cwd() + '/package.json');
const esbuild = r('esbuild');
const fs = require('fs');
const path = require('path');
function walk(d) {
  let o = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) o.push(...walk(p));
    else if (/\.(jsx?|css)$/.test(e.name)) o.push(p);
  }
  return o;
}
let bad = 0;
for (const f of walk('frontend/src')) {
  try {
    esbuild.transformSync(fs.readFileSync(f, 'utf8'), { loader: f.endsWith('css') ? 'css' : f.endsWith('js') ? 'js' : 'jsx' });
  } catch (e) {
    console.log('ERR ' + f + ' :: ' + ((e.errors && e.errors[0] && e.errors[0].text) || e.message).slice(0, 100));
    bad++;
  }
}
console.log('bad:', bad);
