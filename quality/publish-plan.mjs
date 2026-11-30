export const platformPages=["index.html","game.html","school.html","creator.html","admin.html","plus.html"];
export function publishPlan(catalog){
 const packages=[],scripts=[];
 for(const g of catalog){
  if(!g||typeof g.id!=="string"||!/^[a-z0-9-]+$/.test(g.id))throw Error("Invalid game ID");
  if(g.type==="hosted"&&g.path==="games/"+g.id+"/index.html")packages.push("games/"+g.id);
  else if(g.type==="built-in")scripts.push(g.id+".js");
  else throw Error("Unsupported curated game source: "+g.id);
 }
 return {packages,scripts};
}
