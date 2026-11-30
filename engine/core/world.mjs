// Experimental engine-neutral behavior contract; no rendering or arbitrary script execution.
export function createWorld(project) {
  if (!project || project.version !== 1 || ![2,3].includes(project.dimension) || !Array.isArray(project.entities) || project.entities.length>128) throw Error("Invalid project");
  const d=project.dimension, entities=new Map();
  const vector=v=>{if(!Array.isArray(v)||v.length!==d||v.some(n=>!Number.isFinite(n)||Math.abs(n)>10000))throw Error("Invalid vector");return [...v];};
  const validId=v=>typeof v==="string"&&/^[a-z][a-z0-9_-]{0,63}$/.test(v);
  for(const e of project.entities){if(!e||!validId(e.id)||entities.has(e.id)||!Array.isArray(e.behaviors)||e.behaviors.length>32)throw Error("Invalid entity");entities.set(e.id,{id:e.id,position:vector(e.position),behaviors:e.behaviors.map(b=>{if(!b||!["start","step"].includes(b.event)||!Array.isArray(b.actions)||b.actions.length>32)throw Error("Invalid behavior");return {event:b.event,actions:b.actions.map(a=>{if(!a||a.op!=="translate")throw Error("Unsupported action");return {op:a.op,delta:vector(a.delta)};})};})});}
  let started=false;
  function dispatch(event){const pending=[];for(const e of entities.values()){let p=[...e.position];for(const b of e.behaviors)if(b.event===event)for(const a of b.actions)p=vector(p.map((n,i)=>n+a.delta[i]));pending.push([e,p]);}for(const [e,p] of pending)e.position=p;}
  return Object.freeze({start(){if(started)throw Error("Already started");dispatch("start");started=true;},step(){if(!started)throw Error("Start first");dispatch("step");},snapshot(){return {version:1,dimension:d,entities:[...entities.values()].map(e=>({id:e.id,position:[...e.position]}))};}});
}
