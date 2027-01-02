// Offline only. Preserve named joints/nodes; use conservative non-lossy geometry settings.
// Output is prepared for a future GLB loader, not automatically inserted in the world.
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {existsSync,statSync} from 'node:fs';
const [input,output]=process.argv.slice(2);
if(!input||!output||!input.match(/\.(glb|gltf)$/i)||!output.match(/\.glb$/i)||resolve(input)===resolve(output)||!existsSync(input)||existsSync(output)){
 console.error('Kullanım: npm run assets:optimize -- kaynak.glb yeni-model.glb (çıktı yeni dosya olmalı)');process.exit(1);
}
const cli=new URL('../../node_modules/@gltf-transform/cli/bin/cli.js',import.meta.url);
const run=spawnSync(process.execPath,[cli.pathname,'optimize',resolve(input),resolve(output),'--compress','false','--flatten','false','--instance','false','--join','false','--simplify','false','--palette','false','--texture-compress','false','--prune','false','--resample','false'],{stdio:'inherit'});
if(run.status!==0||!existsSync(output))process.exit(run.status||1);
console.log('GLB hazır:',statSync(output).size,'bayt');
