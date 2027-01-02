import './assets/compile-character.mjs';
import './assets/compile-static-models.mjs';
import {build} from 'esbuild';
import {mkdir,copyFile,writeFile} from 'node:fs/promises';
await mkdir('dist/vendor',{recursive:true});
await build({entryPoints:['src/engine/babylon-adapter.js'],outfile:'dist/vendor/babylon-renderer.js',bundle:true,minify:true,sourcemap:false,format:'esm',target:['es2022'],legalComments:'eof'});
await copyFile('node_modules/@babylonjs/core/license.md','dist/vendor/BABYLON-LICENSE.md');
await copyFile('node_modules/@dimforge/rapier3d-compat/LICENSE','dist/vendor/RAPIER-LICENSE.txt');
await copyFile('node_modules/mistreevous/LICENSE','dist/vendor/MISTREEVOUS-LICENSE.txt');
await copyFile('node_modules/lotto-draw/LICENSE','dist/vendor/LOTTO-DRAW-LICENSE.txt');

const game=await build({entryPoints:['dist/src/main.js'],outdir:'dist/vendor',entryNames:'game-[hash]',chunkNames:'chunks/[name]-[hash]',bundle:true,splitting:true,minify:true,format:'esm',target:['es2022'],legalComments:'eof',metafile:true});
const entry=Object.entries(game.metafile.outputs).find(([,v])=>v.entryPoint==='dist/src/main.js')?.[0];
if(!entry)throw Error('Game entry missing');
await writeFile('dist/vendor/boot-v0.24.0-dev.js','import "./'+entry.split('/').pop()+'";\n');

