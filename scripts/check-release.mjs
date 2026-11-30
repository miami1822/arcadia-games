import {execFileSync} from "node:child_process";
import {cpSync,readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync,rmSync} from "node:fs";
import {createHash} from "node:crypto";
import {join} from "node:path";
import {publishPlan,platformPages} from "../quality/publish-plan.mjs";
for(const args of [["scripts/test-release-watcher.mjs"],["quality/check-catalog.test.mjs"],["quality/check-catalog.mjs","--check"],["quality/publish-plan.test.mjs"],["engine/tests/world.test.mjs"]])execFileSync(process.execPath,args,{stdio:"inherit"});
const read=p=>readFileSync(p,"utf8"),ensure=(ok,msg)=>{if(!ok)throw Error("Release gate: "+msg);};
const m=JSON.parse(read("release-manifest.json")),history=JSON.parse(read("release-history.json"));
const valid=v=>typeof v==="string"&&/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v);
const cmp=(a,b)=>{const x=a.split(".").map(BigInt),y=b.split(".").map(BigInt);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i]?1:-1;return 0;};
ensure(m.product==="Arcadia"&&valid(m.version),"invalid manifest");
ensure(Array.isArray(history)&&history.length&&history[0].version===m.version&&history[0].title===m.release&&history[0].date===m.date,"latest release mismatch");
for(const [i,r] of history.entries()){ensure(valid(r.version)&&typeof r.title==="string"&&r.title.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Array.isArray(r.changes)&&r.changes.length&&r.changes.every(x=>typeof x==="string"&&x.trim()),"invalid/empty release "+r.version);if(i)ensure(cmp(history[i-1].version,r.version)>0,"duplicate/unordered version "+r.version);}
rmSync("dist",{recursive:true,force:true});mkdirSync("dist");
const plan=publishPlan(JSON.parse(read("catalog.json")));
for(const file of [...platformPages,"catalog.json",".nojekyll",...plan.scripts])cpSync(file,join("dist",file));
for(const dir of ["assets","sdk"])cpSync(dir,join("dist",dir),{recursive:true});
for(const dir of plan.packages)cpSync(dir,join("dist",dir),{recursive:true});
ensure(!existsSync("dist/maggar")&&!existsSync("dist/hollow-frontier-play.html"),"retired standalone routes leaked");
const expected=new Set(plan.packages.map(p=>p.split("/")[1]));
if(existsSync("dist/games"))for(const entry of readdirSync("dist/games"))ensure(expected.has(entry),"retired game package leaked: "+entry);
writeFileSync("dist/release-manifest.json",JSON.stringify(m,null,2)+"\n");
const hash=s=>createHash("sha256").update(s).digest("hex").slice(0,16);
const js=read("release-update.js"),css=read("release-banner.css"),watcher="assets/release-update."+m.version+"."+hash(js)+".js",style="assets/release-banner."+m.version+"."+hash(css)+".css";
writeFileSync("dist/"+watcher,js);writeFileSync("dist/"+style,css);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const changelog='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Arcadia Changelog</title><link rel="stylesheet" href="assets/style.css"></head><body><main class="wrap"><a href="index.html">Arcadia</a><h1>Changelog</h1>'+history.map(r=>'<article><h2>v'+esc(r.version)+' · '+esc(r.title)+'</h2><p>'+esc(r.date)+'</p><ul>'+r.changes.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></article>').join("")+'</main></body></html>';
writeFileSync("dist/changelog.html",changelog);
const release='<span class="arcadia-release-footer">Arcadia · v'+m.version+' · <a href="changelog.html">Changelog</a></span>';
// The platform shells are first-party UI. Standalone game packages and SDK examples
// retain their own release metadata, licenses and runtime; do not modify vendor code.
const pages=readdirSync("dist").filter(x=>x.endsWith(".html"));
for(const name of pages){const file=join("dist",name);let html=read(file);
ensure(!/href=["'](?:\.\/)?changelog(?:\.html)?["']/i.test(html),"non-footer changelog: "+name);
html=html.replace(/<html\b/i,'<html data-release-version="'+m.version+'" data-release-channel="'+m.channel+'"').replace(/<\/head>/i,'<link rel="stylesheet" href="'+style+'"><script src="'+watcher+'" defer></script></head>');
const footers=(html.match(/<footer\b/g)||[]).length;ensure(footers<=1,"multiple footers: "+name);
html=footers?html.replace(/<\/footer>/i,release+"</footer>"):html.replace(/<\/body>/i,"<footer>"+release+"</footer></body>");
html=html.replace(/((?:src|href)=["'])((?:\.\/)?[A-Za-z0-9_/-]+\.(?:js|css))(?:\?[^"'#]*)?(["'])/gi,(all,pre,url,q)=>{ensure(existsSync("dist/"+url),"missing asset "+url);return pre+url+"?v="+m.version+"."+hash(readFileSync("dist/"+url))+q;});
ensure(html.split(release).length===2&&html.split(watcher).length===2&&html.split(style).length===2,"missing/duplicate footer/banner: "+name);
writeFileSync(file,html);}
ensure(read("dist/"+watcher)===js&&read("dist/"+style)===css,"stale watcher assets");
console.log("Arcadia release gate passed: "+m.version+" across "+pages.length+" platform pages");
