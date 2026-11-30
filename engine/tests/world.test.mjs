import { createWorld } from '../core/world.mjs';
function runTests(createWorld) {
 const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error("Mismatch: "+JSON.stringify(a));};
 const throws=f=>{let rejected=false;try{f();}catch{rejected=true;}if(!rejected)throw Error("Expected rejection");};
 const make=(d,delta)=>({version:1,dimension:d,entities:[{id:"player",position:Array(d).fill(0),behaviors:[{event:"start",actions:[{op:"translate",delta}]},{event:"step",actions:[{op:"translate",delta}]}]}]});
 const tests=[
 ["2D event contract",()=>{const w=createWorld(make(2,[2,3]));w.start();w.step();eq(w.snapshot().entities[0].position,[4,6]);}],
 ["3D event contract",()=>{const w=createWorld(make(3,[2,3,4]));w.start();w.step();eq(w.snapshot().entities[0].position,[4,6,8]);}],
 ["dimension validation",()=>throws(()=>createWorld(make(3,[1,2])))],
 ["unsupported action",()=>{const p=make(2,[1,2]);p.entities[0].behaviors[0].actions[0].op="eval";throws(()=>createWorld(p));}],
 ["nonfinite values",()=>throws(()=>createWorld(make(2,[Infinity,0])))],
 ["duplicate IDs",()=>{const p=make(2,[1,2]);p.entities.push(p.entities[0]);throws(()=>createWorld(p));}],
 ["lifecycle",()=>{const w=createWorld(make(2,[1,2]));throws(()=>w.step());w.start();throws(()=>w.start());}],
 ["snapshot isolation",()=>{const w=createWorld(make(2,[1,2]));w.start();w.snapshot().entities[0].position[0]=999;eq(w.snapshot().entities[0].position,[1,2]);}],
 ["input isolation",()=>{const p=make(2,[1,2]);const w=createWorld(p);p.entities[0].behaviors[0].actions[0].delta[0]=999;w.start();eq(w.snapshot().entities[0].position,[1,2]);}],
 ["atomic bounded update",()=>{const p=make(2,[5001,0]);const w=createWorld(p);w.start();throws(()=>w.step());eq(w.snapshot().entities[0].position,[5001,0]);}],
 ["unknown version",()=>{const p=make(2,[1,2]);p.version=2;throws(()=>createWorld(p));}],
 ["entity limit",()=>{const p=make(2,[1,2]);p.entities=Array.from({length:129},(_,i)=>({...p.entities[0],id:"e"+i}));throws(()=>createWorld(p));}]
 ];return tests.map(([name,test])=>{test();return name;});
}
for (const name of runTests(createWorld)) console.log('PASS '+name);
