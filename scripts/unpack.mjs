import AdmZip from 'adm-zip';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const archive=resolve('calidry-static-site.zip');
const output=resolve('dist');
if(!existsSync(archive))throw new Error('calidry-static-site.zip is missing. Keep the inner ZIP compressed.');
const zip=new AdmZip(archive);
for(const entry of zip.getEntries()){
  const destination=resolve(output,entry.entryName);
  if(entry.entryName.includes('\\')||entry.entryName.startsWith('/')||!destination.startsWith(output+sep))throw new Error('Unsafe archive path: '+entry.entryName);
}
if(!zip.getEntry('index.html')||!zip.getEntry('404.html')||!zip.getEntry('sitemap.xml'))throw new Error('Incomplete static-site archive.');
// Only this project's generated dist folder is replaced; no source files are removed.
rmSync(output,{recursive:true,force:true});
mkdirSync(output,{recursive:true});
zip.extractAllTo(output,true);
console.log('Calidry website extracted and ready in dist/.');
