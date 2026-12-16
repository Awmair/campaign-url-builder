import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const ids=fs.readdirSync('src').filter(f=>f.endsWith('.mjs')).map(f=>f.slice(0,-4));
const menu=[];
function page(title,content){
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><link rel="stylesheet" href="style.css"><main>${content}</main></html>`;
}
for (const id of ids) {
 const mod=await import('./src/'+id+'.mjs');
 const markup=mod.markup.replace(/(<form [^>]+>)([\s\S]*?)(<div class="widget-result")/, (m,form,fields,result)=>fields.includes('</form>')?m:form+'<div class="widget-fields">'+fields+'</div>'+result);
 const content=`${ids.length>1?'<a href="index.html">All tools</a>':''}
 <header><h1>${mod.heading}</h1><p>${mod.intro}</p></header>
 <noscript>Please enable JavaScript to use the form.</noscript>
 <div data-widget hidden>${markup}</div><article>${mod.body}</article>
 <script>const root=document.querySelector("[data-widget]");
 root.addEventListener("submit",e=>e.preventDefault());
 (${mod.mount.toString()})(root);root.hidden=false;</script>`;
 const file=ids.length>1?id+'.html':'index.html';
 fs.writeFileSync(file,page(mod.title,content.replace(/(["'])\/(articles\/|notes\/|ga4-leads-not-matching-crm\/|what-is-a-marketing-engineer\/|services\/|engineering\/|marketing\/)/g,'$1https://umairqudoos.com/$2')));
 menu.push(`<a href="${file}">${mod.heading}</a>`);
}
if(ids.length>1)fs.writeFileSync('index.html',page('Marketing workflow tools','<h1>Marketing workflow tools</h1><p>Try a calculator, review your CRM or plan how your marketing tools will connect. Your inputs stay in this browser.</p><nav>'+menu.join('')+'</nav>'));
