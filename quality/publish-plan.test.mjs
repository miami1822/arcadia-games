import assert from 'node:assert/strict';
import {publishPlan,platformPages} from './publish-plan.mjs';
assert.deepEqual(publishPlan([{id:'afterglow-arcade',type:'hosted',path:'games/afterglow-arcade/index.html'}]).packages,['games/afterglow-arcade']);
assert.deepEqual(publishPlan([{id:'hello',type:'built-in'}]).scripts,['hello.js']);
assert.throws(()=>publishPlan([{id:'a',type:'hosted',path:'games/../index.html'}]));
assert.throws(()=>publishPlan([{id:'a',type:'external'}]));
assert(!platformPages.includes('hollow-frontier-play.html'));
console.log('PASS curated publication allowlist');
