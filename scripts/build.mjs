import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist/vendor',{recursive:true});
await build({entryPoints:['src/engine/babylon-adapter.js'],outfile:'dist/vendor/babylon-renderer.js',bundle:true,minify:true,sourcemap:false,format:'esm',target:['es2022'],legalComments:'eof'});
await copyFile('node_modules/@babylonjs/core/license.md','dist/vendor/BABYLON-LICENSE.md');
