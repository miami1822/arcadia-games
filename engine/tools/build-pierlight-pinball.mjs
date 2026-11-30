import {writeFileSync} from 'node:fs';
function buildPinball(){
 const groups=new Map(), materials=[
 ["Midnight enamel",[0.035,0.075,0.105],0.25,0.38],["Sea glass teal",[0.035,0.35,0.32],0.18,0.42],["Warm cream",[0.92,0.78,0.51],0.08,0.48],["Coral enamel",[0.78,0.19,0.12],0.15,0.4],["Brushed metal",[0.48,0.52,0.54],0.82,0.32],["Rubber",[0.025,0.026,0.03],0.0,0.86],["Playfield amber",[0.88,0.53,0.17],0.1,0.52],["Backglass navy",[0.018,0.11,0.16],0.1,0.34],["Lamp lens",[1,0.62,0.17],0.05,0.28]
 ];
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const n=Math.hypot(...a);if(n<1e-9)throw Error("Degenerate face");return a.map(x=>x/n)};
 function tri(m,a,b,c){let g=groups.get(m);if(!g){g={p:[],n:[]};groups.set(m,g)}const normal=unit(cross(sub(b,a),sub(c,a)));for(const v of [a,b,c]){g.p.push(...v);g.n.push(...normal)}}
 function face(m,vs){for(let i=1;i<vs.length-1;i++)tri(m,vs[0],vs[i],vs[i+1])}
 function prism(m,cx,cz,w,d,low,front,back,bevel=.015){
  const x=w/2,z=d/2,b=Math.min(bevel,x*.45,z*.45);
  const ring=[[-x+b,-z],[x-b,-z],[x,-z+b],[x,z-b],[x-b,z],[-x+b,z],[-x,z-b],[-x,-z+b]];
  const bot=ring.map(([a,q])=>[cx+a,low,cz+q]);
  const top=ring.map(([a,q])=>[cx+a,back+(front-back)*(q+z)/d,cz+q]);
  face(m,bot);face(m,[...top].reverse());
  for(let i=0;i<8;i++){const j=(i+1)%8;face(m,[bot[i],top[i],top[j],bot[j]])}
 }
 function box(m,x,y,z,w,h,d,b=.008){prism(m,x,z,w,d,y-h/2,y+h/2,y+h/2,b)}
 function cylinder(m,a,b,r1,r2=r1,segments=16){const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);const ring=(p,r)=>Array.from({length:segments},(_,i)=>{const t=2*Math.PI*i/segments;return p.map((x,j)=>x+r*(Math.cos(t)*u[j]+Math.sin(t)*v[j]))});const s=ring(a,r1),t=ring(b,r2);face(m,[...s].reverse());face(m,t);for(let i=0;i<segments;i++){let j=(i+1)%segments;face(m,[s[i],s[j],t[j],t[i]])}}
 // Structural cabinet: sloped, chamfered shell; recessed playfield; metal side rails.
 prism(1,0,0,.76,1.42,.79,1.04,1.24,.035);
 prism(0,0,0,.65,1.29,1.00,1.055,1.255,.025);
 prism(6,0,0,.60,1.22,1.015,1.066,1.244,.018);
 const slope=z=>1.155-z*.146;
 for(const side of [-1,1]){
  prism(4,side*.342,0,.045,1.37,1.02,1.075,1.275,.012);
  box(2,side*.375,.94,0,.012,.045,1.28,.004);
  for(const z of [-.49,.49]){
   cylinder(4,[side*.32,.82,z],[side*.39,.08,z+Math.sign(z)*.07],.035,.025,12);
   cylinder(5,[side*.39,.06,z+Math.sign(z)*.07],[side*.39,.09,z+Math.sign(z)*.07],.05,.047,16);
  }
  cylinder(3,[side*.373,1.015,.49],[side*.392,1.015,.49],.035,.035);
  box(3,side*.38,.885,-.21,.014,.043,.43,.003);
  box(2,side*.381,.845,-.14,.014,.014,.26,.003);
 }
 box(4,0,1.04,.70,.74,.055,.045);
 // Front apron, coin door and plunger.
 box(0,0,.905,.714,.27,.19,.028,.018);
 box(4,0,.905,.732,.21,.135,.012,.01);
 for(const x of [-.058,.058]){box(0,x,.927,.742,.026,.045,.009,.002);box(3,x,.882,.742,.035,.026,.009,.003)}
 cylinder(4,[.255,.96,.707],[.255,.96,.765],.017,.017);
 cylinder(5,[.255,.96,.765],[.255,.96,.797],.029,.029);
 // Backbox and recessed backglass.
 box(0,0,1.56,-.64,.82,.65,.28,.034);
 box(1,0,1.56,-.484,.76,.57,.045,.024);
 box(2,0,1.68,-.455,.69,.28,.018,.012);
 box(7,0,1.68,-.441,.63,.23,.012,.009);
 box(3,0,1.68,-.432,.51,.038,.009,.003);
 box(2,0,1.535,-.431,.50,.018,.009,.002);
 for(const x of [-.235,-.155,-.075,.005,.085,.165,.245])box(8,x,1.40,-.45,.035,.052,.02,.004);
 // Playfield posts, rubber rings, guide rails, bumpers, targets and flippers.
 for(const x of [-.255,.255]){
  for(const z of [-.48,-.29,.03,.25])cylinder(4,[x,slope(z),z],[x,slope(z)+.055,z],.012,.012,12);
  cylinder(5,[x,slope(-.48)+.04,-.48],[x,slope(.25)+.04,.25],.015,.015,12);
 }
 for(const [x,z] of [[-.12,-.34],[.12,-.34],[0,-.12]]){
  let y=slope(z);cylinder(4,[x,y,z],[x,y+.027,z],.067,.067);
  cylinder(3,[x,y+.027,z],[x,y+.055,z],.062,.052);
  cylinder(2,[x,y+.055,z],[x,y+.072,z],.043,.035);
  cylinder(8,[x,y+.072,z],[x,y+.080,z],.022,.022);
 }
 for(let i=0;i<5;i++){const x=(i-2)*.09,z=-.53;box(2,x,slope(z)+.045,z,.064,.08,.019,.005);box(3,x,slope(z)+.06,z+.013,.040,.027,.005,.002)}
 for(const side of [-1,1]){
  const a=[side*.19,slope(.43)+.026,.43],b=[side*.055,slope(.37)+.026,.37];cylinder(3,a,b,.028,.019,16);cylinder(4,[a[0],a[1]-.025,a[2]],[a[0],a[1]+.015,a[2]],.035,.035);
 }
 for(let i=0;i<7;i++){const z=-.05+i*.058;const x=Math.sin(i*.55)*.12;box(i%2?2:8,x,slope(z)+.004,z,.044,.009,.035,.005)}
 cylinder(4,[.15,slope(.12)+.035,.12],[.15,slope(.12)+.068,.12],.021,.007,12);
 // Grouped flat-shaded actual 3D mesh with embedded glTF buffer.
 const bytes=[],views=[],accessors=[],primitives=[];
 const addFloats=(arr,kind)=>{const start=bytes.length;const buf=new ArrayBuffer(4);const dv=new DataView(buf);for(const n of arr){if(!Number.isFinite(n))throw Error("Nonfinite vertex");dv.setFloat32(0,n,true);for(let j=0;j<4;j++)bytes.push(dv.getUint8(j))}const view=views.length;views.push({buffer:0,byteOffset:start,byteLength:arr.length*4,target:34962});const a={bufferView:view,componentType:5126,count:arr.length/3,type:"VEC3"};if(kind==="POSITION"){a.min=[0,1,2].map(i=>arr.filter((_,k)=>k%3===i).reduce((x,y)=>Math.min(x,y),Infinity));a.max=[0,1,2].map(i=>arr.filter((_,k)=>k%3===i).reduce((x,y)=>Math.max(x,y),-Infinity))}accessors.push(a);return accessors.length-1};
 let triangles=0;
 for(const [m,g] of groups){triangles+=g.p.length/9;primitives.push({attributes:{POSITION:addFloats(g.p,"POSITION"),NORMAL:addFloats(g.n,"NORMAL")},material:m,mode:4})}
 const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";let encoded="";
 for(let i=0;i<bytes.length;i+=3){const a=bytes[i],b=bytes[i+1]||0,c=bytes[i+2]||0,n=(a<<16)|(b<<8)|c;encoded+=chars[(n>>18)&63]+chars[(n>>12)&63]+(i+1<bytes.length?chars[(n>>6)&63]:"=")+(i+2<bytes.length?chars[n&63]:"=")}
 const gltf={asset:{version:"2.0",generator:"Arcadia original mesh prototype"},scene:0,scenes:[{nodes:[0]}],nodes:[{name:"Afterglow_Pinball_Cabinet",mesh:0}],meshes:[{name:"Pierlight cabinet",primitives}],materials:materials.map(([name,rgb,metallicFactor,roughnessFactor],i)=>({name,pbrMetallicRoughness:{baseColorFactor:[...rgb,1],metallicFactor,roughnessFactor},...(i===8?{emissiveFactor:[.45,.16,.015]}:{})})),buffers:[{byteLength:bytes.length,uri:"data:application/octet-stream;base64,"+encoded}],bufferViews:views,accessors};
 for(const a of accessors)if(a.count%3!==0||views[a.bufferView].byteLength!==a.count*12)throw Error("Invalid accessor");
 return {gltf,triangles,bytes:bytes.length};
}
const asset=buildPinball();
writeFileSync(new URL('../native/assets/afterglow/pierlight-pinball.gltf',import.meta.url),JSON.stringify(asset.gltf)+'\n');
console.log(asset.triangles+' triangles; '+asset.bytes+' geometry bytes');
