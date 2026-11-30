import {readFileSync} from 'node:fs';
export function checkCatalog(catalog,policy){
  const required=["artDirection","assetRights","animation","lightingCamera","controlsGameplay","audio","performance","playtest","gameplayCapture","releaseReview"];
  if(!Array.isArray(catalog)||policy?.version!==1||policy.mode!=="curated"||!Array.isArray(policy.legacyPreviewIds)||!policy.releases||typeof policy.releases!=="object")throw Error("Invalid catalog policy");
  if(policy.legacyPreviewIds.some(x=>x!=="afterglow-arcade")||new Set(policy.legacyPreviewIds).size!==policy.legacyPreviewIds.length)throw Error("Unexpected legacy exception");
  const seen=new Set();
  for(const g of catalog){
    if(!g||typeof g.id!=="string"||!/^[a-z0-9-]+$/.test(g.id)||seen.has(g.id))throw Error("Invalid or duplicate catalog ID");
    seen.add(g.id);
    if(policy.legacyPreviewIds.includes(g.id)){
      if(g.type!=="hosted"||g.path!=="games/afterglow-arcade/index.html"||!/^Legacy preview\b/.test(g.description))throw Error("Legacy exception must be explicitly labeled");
      continue;
    }
    const release=Object.hasOwn(policy.releases,g.id)?policy.releases[g.id]:null;
    if(!release||release.status!=="approved"||typeof release.reviewer!=="string"||!release.reviewer.trim()||!release.evidence||required.some(k=>typeof release.evidence[k]!=="string"||!release.evidence[k].trim()))throw Error("Missing quality approval: "+g.id);
  }
  return true;
}
if(process.argv.includes('--check')){checkCatalog(JSON.parse(readFileSync(new URL('../catalog.json',import.meta.url),'utf8')),JSON.parse(readFileSync(new URL('./game-release-policy.json',import.meta.url),'utf8')));console.log('Catalog quality policy passed');}
