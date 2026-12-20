import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
if (!fs.existsSync('src/journal.json')||!fs.existsSync('media-packs/index.json'))throw Error('Incomplete Calidry upload');
if(fs.existsSync('dist')) {
 if(!fs.existsSync('dist/catalog.js'))throw Error('Build in a clean copy of the project');
 fs.rmSync('dist',{recursive:true,force:true});
}
fs.cpSync('static','dist',{recursive:true});
// Restore original binary media during the build. No browser-side unpacking.
const index=JSON.parse(fs.readFileSync('media-packs/index.json','utf8'));
for(const [pack,entries] of Object.entries(index)){
 if(!/^part-[0-9]+[.]bin$/.test(pack))throw Error('Invalid media pack');
 const bytes=fs.readFileSync('media-packs/'+pack);
 let offset=0;
 for(const [name,size] of entries){
  if(!/^(?:blog\/(?:small\/)?)?[a-zA-Z0-9_-]+[.](?:mp4|jpg|webp|png)$/.test(name) ||
     !Number.isSafeInteger(size)||size<=0||offset+size>bytes.length)throw Error('Invalid media entry '+name);
  const target='dist/media/'+name;
  fs.mkdirSync(target.slice(0,target.lastIndexOf('/')),{recursive:true});
  if(!fs.existsSync(target))fs.writeFileSync(target,bytes.subarray(offset,offset+size));
  offset+=size;
 }
 if(offset!==bytes.length)throw Error('Unexpected media pack size');
}
// Local builds produce a deployable export. Keep hosted previews out of Search.
if (process.env.VERCEL_ENV) {
 process.env.CALIDRY_PRODUCTION=process.env.VERCEL_ENV==='production'?'1':'0';
} else {
 process.env.CALIDRY_PRODUCTION ??= process.env.VERCEL?'0':'1';
}
require('../src/build.cjs');
require('../src/check.cjs');
require('../src/check-seo.cjs');

// Keep local and private previews complete. Production uses scheduled server-side pages.
if(process.env.VERCEL_ENV || process.env.VERCEL) require('../scripts/publication.cjs').prepare();
