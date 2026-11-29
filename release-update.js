/* Lucion Release Update Banner Kit v1.0.0 — adapted vanilla watcher. */
(function attachLucionReleaseWatcher(global) {
  "use strict";
  const CURRENT_VERSION = document.documentElement.dataset.releaseVersion;
  const APP_NAME = "Arcadia";
  const pattern = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
  function parseVersion(raw) {
    if (typeof raw !== "string" || raw.length > 128) return null;
    const m = pattern.exec(raw);
    if (!m) return null;
    const pre = m[4] ? m[4].split(".") : [];
    if (pre.some(x => /^0\d+$/.test(x))) return null;
    return { core: m.slice(1,4), pre, label: raw.replace(/^v/,"") };
  }
  function numeric(a,b) {
    return a.length === b.length ? (a === b ? 0 : a > b ? 1 : -1) : a.length > b.length ? 1 : -1;
  }
  function compareVersions(a,b) {
    const l=parseVersion(a), r=parseVersion(b);
    if (!l || !r) return null;
    for (let i=0;i<3;i++) { const d=numeric(l.core[i],r.core[i]); if(d) return d; }
    if (!l.pre.length || !r.pre.length) return l.pre.length===r.pre.length?0:l.pre.length?-1:1;
    for (let i=0;i<Math.max(l.pre.length,r.pre.length);i++) {
      const x=l.pre[i], y=r.pre[i];
      if(x===undefined)return -1;
      if(y===undefined)return 1;
      if(x===y)continue;
      const xn=/^\d+$/.test(x), yn=/^\d+$/.test(y);
      if(xn&&yn)return numeric(x,y);
      if(xn!==yn)return xn?-1:1;
      return x>y?1:-1;
    }
    return 0;
  }
  let last=-Infinity, started=false, pending=false, banner=null, message=null, button=null;
  function renderBanner(version) {
    if (!banner) {
      banner=document.createElement("aside");
      banner.className="lucion-release-update-banner";
      banner.dataset.lucionReleaseUpdate="true";
      banner.setAttribute("role","status");
      banner.setAttribute("aria-live","polite");
      message=document.createElement("span");
      button=document.createElement("button");
      button.type="button";
      button.textContent="↻ Refresh";
      button.addEventListener("click",()=>{if(global.confirm("Refresh Arcadia?"))global.location.reload();});
      banner.append(message);
      if (/\/(?:index\.html|plus\.html|changelog\.html)?$/.test(global.location.pathname)) banner.append(button);
      document.body.appendChild(banner);
    }
    const copy=`A newer ${APP_NAME} release is live: v${version}.`;
    if(message.textContent!==copy)message.textContent=copy;
    button.setAttribute("aria-label",`Refresh ${APP_NAME} to load version ${version}`);
  }
  async function check() {
    if(pending||document.visibilityState==="hidden"||Date.now()-last<60000)return;
    last=Date.now();
    pending=true;
    let timer;
    try {
      const controller=new AbortController();
      timer=global.setTimeout(()=>controller.abort(),10000);
      const response=await fetch(new URL("release-manifest.json",document.baseURI),{cache:"no-store",credentials:"omit",signal:controller.signal});
      if(!response.ok)return;
      const manifest=await response.json();
      if(manifest?.product!==APP_NAME||manifest.channel!==document.documentElement.dataset.releaseChannel)return;
      const remote=parseVersion(manifest.version);
      if(!remote)return;
      if(compareVersions(manifest.version,CURRENT_VERSION)>0)renderBanner(remote.label);
      else if(banner){banner.remove();banner=message=button=null;}
    } catch { /* Release discovery must never block the application. */ }
    finally { if(timer!==undefined)global.clearTimeout(timer); pending=false; }
  }
  global.LucionReleaseWatcher=Object.freeze({
    currentVersion:CURRENT_VERSION,
    compareVersions,
    start() {
      if(started)return;
      started=true;
      global.setTimeout(check,1500);
      global.setInterval(check,60000);
      document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")check();});
    }
  });
  global.LucionReleaseWatcher.start();
})(window);
