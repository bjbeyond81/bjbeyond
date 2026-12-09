/* Inject a shared, consent-gated loader into standalone HTML copied by Next. */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
const src=join(process.cwd(),'public'), out=join(process.cwd(),'out');
const tag='<script src="/x-pixel-consent.js" defer></script>';
const domains='https://ads-twitter.com https://*.ads-twitter.com https://ads-api.twitter.com https://analytics.twitter.com https://t.co';
function csp(html){return html.replace(/(<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*content=")(.*?)(")/gis,(_,prefix,value,suffix)=>{
  const directives=new Map(value.split(';').map(s=>s.trim().split(/\s+/)).filter(x=>x[0]).map(([k,...v])=>[k,v]));
  for(const name of ['script-src','script-src-elem','img-src','connect-src']){
    if(name==='script-src-elem'&&!directives.has(name))continue;
    const extra=name.startsWith('script-src')?"'self' https://static.ads-twitter.com":domains;
    directives.set(name,[...new Set([...(directives.get(name)??directives.get('default-src')??[]).filter(v=>v!=="'none'"),...extra.split(' ')])]);
  }
  return prefix+[...directives].map(([k,v])=>[k,...v].join(' ')).join('; ')+suffix;
});}
let count=0;
async function walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){
  const p=join(dir,e.name);if(e.isDirectory()){await walk(p);continue;}
  if(!e.name.endsWith('.html'))continue;
  const html=await readFile(p,'utf8');
  if(!/<html\b/i.test(html)||!/<body\b/i.test(html)||!/<\/head\s*>/i.test(html)||/http-equiv\s*=\s*["']refresh["']/i.test(html))continue;
  if(/uwt\.js|\bGTM-[A-Z0-9]+|\btwq\s*\(/.test(html))throw new Error('Existing X pixel or GTM in '+p+'; review manually');
  const dest=join(out,relative(src,p));const built=await readFile(dest,'utf8');
  if(built.includes(tag))continue;
  await writeFile(dest,csp(built).replace(/<\/head\s*>/i,tag+'\n</head>')); count++;
}}
await walk(src);console.log('X pixel: '+count+' standalone HTML page(s) prepared.');
