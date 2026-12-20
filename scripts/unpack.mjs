import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
if (!fs.existsSync('src/journal.json')||!fs.existsSync('static/media/truffle-wide.mp4'))throw Error('Incomplete Calidry upload');
if(fs.existsSync('dist')) {
 if(!fs.existsSync('dist/catalog.js'))throw Error('Build in a clean copy of the project');
 fs.rmSync('dist',{recursive:true,force:true});
}
fs.cpSync('static','dist',{recursive:true});
// Local builds produce a deployable export. Keep hosted previews out of Search.
if (process.env.VERCEL_ENV) {
 process.env.CALIDRY_PRODUCTION=process.env.VERCEL_ENV==='production'?'1':'0';
} else {
 process.env.CALIDRY_PRODUCTION ??= process.env.VERCEL?'0':'1';
}
require('../src/build.cjs');
require('../src/check.cjs');
require('../src/check-seo.cjs');
