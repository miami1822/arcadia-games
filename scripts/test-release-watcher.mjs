import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const cfg={"product":"Arcadia","version":"0.2.1","safe":"/arcadia-games/","work":"/arcadia-games/creator.html","newer":"0.2.2","older":"0.2.0","extra":["/arcadia-games/game.html","/arcadia-games/school.html"]};
const source=readFileSync(new URL("../release-update.js",import.meta.url),"utf8");
async function exercise(remote,path,confirm=false){
 let banners=[],scheduled=[],intervals=[],reload=0,requests=[];
 const el=tag=>({tag,children:[],dataset:{},attrs:{},textContent:"",setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this[k]=v},append(...nodes){this.children.push(...nodes)},remove(){banners=banners.filter(x=>x!==this)}});
 const document={documentElement:{dataset:{releaseVersion:cfg.version,releaseChannel:"production"}},baseURI:"https://example.test"+path,visibilityState:"visible",createElement:el,body:{appendChild(x){banners.push(x)}},addEventListener(){}};
 const window={setTimeout(fn){scheduled.push(fn);return scheduled.length},setInterval(fn){intervals.push(fn);return intervals.length},clearTimeout(){},location:{pathname:path,reload(){reload++}},confirm(){return confirm}};
 const fetch=async(url,options)=>{requests.push({url:String(url),...options});return {ok:true,json:async()=>remote}};
 class AbortController{signal={};abort(){}}
 vm.runInNewContext(source,{window,document,fetch,AbortController,URL});
 await scheduled[0]();
 const visible=banners.length,buttons=banners[0]?.children.filter(x=>x.tag==="button")??[];
 assert.equal(reload,0,"no automatic refresh");
 if(buttons.length)buttons[0].click();
 window.LucionReleaseWatcher.start();
 assert.equal(intervals.length,1);
 assert.equal(requests[0]?.cache,"no-store");
 assert.equal(requests[0]?.credentials,"omit");
 if(cfg.product==="Arcadia")assert.equal(requests[0]?.url,"https://example.test/arcadia-games/release-manifest.json");
 return {visible,buttons:buttons.length,reload};
}
const make=(version,product=cfg.product,channel="production")=>({product,channel,version});
const cases=[["newer",make(cfg.newer),cfg.safe,false,1,1,0],["equal",make(cfg.version),cfg.safe,false,0,0,0],["older",make(cfg.older),cfg.safe,false,0,0,0],["invalid",make("999.bad.1"),cfg.safe,false,0,0,0],["wrong product",make(cfg.newer,"Other"),cfg.safe,false,0,0,0],["wrong channel",make(cfg.newer,cfg.product,"preview"),cfg.safe,false,0,0,0],["confirmed refresh",make(cfg.newer),cfg.safe,true,1,1,1],...([cfg.work,...cfg.extra].map(path=>["protected "+path,make(cfg.newer),path,true,1,0,0]))];
for(const [name,remote,path,confirm,visible,buttons,reload] of cases){assert.deepEqual(await exercise(remote,path,confirm),{visible,buttons,reload},name);console.log("PASS "+name);}
