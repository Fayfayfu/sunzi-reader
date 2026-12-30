import fs from 'node:fs/promises';
import {build} from 'esbuild';
const home = await fs.readFile('public/index.html', 'utf8');
if (home.split('闽公网安备35020302038056号').length !== 2 || !home.includes('闽ICP备2026051453号-1')) {
  throw new Error('Check the huaxialu.com filing links on the reader home page');
}
await fs.access('public/hx-gongan.png');
await fs.cp('public','dist/client',{recursive:true});
await build({entryPoints:['client/email.mjs'],bundle:true,platform:'browser',
  format:'esm',minify:true,target:'es2022',outfile:'dist/client/email-auth.js'});
