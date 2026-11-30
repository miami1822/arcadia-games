import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publishPlan,platformPages} from './publish-plan.mjs';
assert.deepEqual(publishPlan(JSON.parse(readFileSync(new URL('../catalog.json',import.meta.url),'utf8'))).packages,['games/afterglow-arcade']);
assert.deepEqual(publishPlan([{id:'hello',type:'built-in'}]).scripts,['hello.js']);
assert.throws(()=>publishPlan([{id:'a',type:'hosted',path:'games/../index.html'}]));
assert.throws(()=>publishPlan([{id:'a',type:'external'}]));
assert(!platformPages.includes('hollow-frontier-play.html'));
console.log('PASS curated publication allowlist');
