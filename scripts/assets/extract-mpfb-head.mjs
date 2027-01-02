// Optional rebuild from the pinned CC0 source. The full anatomical mesh is
// never included in the game or this repository; only the non-sensitive head subset.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const input=process.argv[2];if(!input)throw Error('Usage: node scripts/assets/extract-mpfb-head.mjs /path/to/pinned/base.obj');
const bytes=await readFile(input);
const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
if(sha!=='d26635e9326e3cca30778fd7b9c00062b03cce09')throw Error('Source differs from pinned MPFB2 base.obj');
const lines=bytes.toString('utf8').split(/\r?\n/),v=lines.filter(l=>l.startsWith('v ')).map(l=>l.trim().split(/\s+/).slice(1).map(Number));let group='',fs=[];
for(const l of lines){
 if(l.startsWith('g '))group=l.slice(2);
 if(group==='body'&&l.startsWith('f ')){const f=l.split(' ').slice(1).map(x=>Number(x.split('/')[0])-1);if(f.every(i=>v[i]&&v[i][1]>=6&&Math.abs(v[i][0])<2))fs.push(f)}
}
const ids=[...new Set(fs.flat())],ix=new Map(ids.map((id,i)=>[id,i+1]));
const out='# MPFB2 base.obj head subset CC0 1.0; MakeHuman Team upstream 3527e72fdb70c4f2669ba8456e906bcc01eea982\n'+ids.map(i=>'v '+v[i].join(' ')).join('\n')+'\n'+fs.map(f=>'f '+f.map(i=>ix.get(i)).join(' ')).join('\n')+'\n';
await writeFile(new URL('../../assets-src/characters/mpfb-head.obj',import.meta.url),out);
