'use strict';
const {render}=require('../src/edition.cjs');
const path=require('node:path');
const fs=require('node:fs');
let edition;
module.exports=(req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){
  res.setHeader('Allow','GET, HEAD');
  return res.status(405).end();
 }
 edition??=JSON.parse(fs.readFileSync(path.join(process.cwd(),'api/_publication/edition.json'),'utf8'));
 const route=req.query.editionPath;
 const key=route==='home'?'/':'/'+route;
 const html=typeof route==='string'?render(edition,key):null;
 if(!html){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Robots-Tag','noindex');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  return res.status(404).end(req.method==='HEAD'?undefined:edition.notFound);
 }
 res.setHeader('Content-Type',(key==='/sitemap.xml'?'application/xml':'text/html')+'; charset=utf-8');
 res.setHeader('Cache-Control','public, max-age=0, must-revalidate');
 // Avoid serving pages cached before a release after its 8 am cutoff.
 const upcoming=Object.values(edition.calendar).filter(t=>t>Date.now());
 const seconds=Math.max(0,Math.min(1800,Math.floor((Math.min(...upcoming)-Date.now())/1000)));
 res.setHeader('Vercel-CDN-Cache-Control','public, max-age='+seconds);
 return res.status(200).end(req.method==='HEAD'?undefined:html);
};
