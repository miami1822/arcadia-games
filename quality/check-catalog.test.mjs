import {checkCatalog} from './check-catalog.mjs';
function qualityTests(checkCatalog){
  const legacy={id:"afterglow-arcade",type:"hosted",path:"games/afterglow-arcade/index.html",description:"Legacy preview of Afterglow"};
  const p={version:1,mode:"curated",legacyPreviewIds:["afterglow-arcade"],releases:{}};
  const fail=f=>{let rejected=false;try{f()}catch{rejected=true}if(!rejected)throw Error("Expected failure");};
  const tests=[["legacy labeled",()=>checkCatalog([legacy],p)],["unreviewed excluded",()=>fail(()=>checkCatalog([{id:"new-game"}],p))],["duplicate blocked",()=>fail(()=>checkCatalog([legacy,legacy],p))],["mislabel blocked",()=>fail(()=>checkCatalog([{...legacy,description:"Ready!"}],p))],["exception limited",()=>fail(()=>checkCatalog([{id:"other"}],{...p,legacyPreviewIds:["other"]}))],["missing evidence blocked",()=>fail(()=>checkCatalog([{id:"new-game"}],{...p,releases:{"new-game":{status:"approved",reviewer:"reviewer",evidence:{}}}}))]];
  return tests.map(([name,f])=>{f();return name;});
}
for(const name of qualityTests(checkCatalog))console.log('PASS '+name);
