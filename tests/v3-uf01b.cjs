'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const U=require('../assets/v3/uf00-model.js'),N=require('../assets/v3/uf01b-model.js'),C=require('../assets/v3/tile-catalogue.js'),T=require('../tile-topology.js'),A=require('../assets/v3/activity-engine.js');
const t=U.tile('crossroads','SSSS'),old=JSON.stringify(C.compose(t)),b=N.scene(t),a=N.scene(t,true),proof=N.audit(t);
assert(proof.fits&&proof.routeSafe&&proof.approachClear);assert.equal(proof.claimable,false);assert.equal(proof.facing,'N');
assert.deepEqual(N.box,{x:26,y:168,w:46,h:34});assert.deepEqual(a.plots.filter(x=>x.id!=='SW'),b.plots.filter(x=>x.id!=='SW'));
assert.equal(a.plots.find(x=>x.id==='SW').art.id,'U01');assert.equal(a.plots.find(x=>x.id==='SW').contextual,false);
assert.deepEqual(a.features,b.features);assert.deepEqual(a.routes,b.routes);assert.equal(JSON.stringify(C.compose(t)),old);assert.deepEqual(C.audit(),{identities:19,orientations:30});assert.equal(A.TYPES.length,7);assert.deepEqual(T.validateBoard(U.district()),[]);
assert.throws(()=>N.audit(U.tile('quiet-canal','WLWL')));
console.log('UF-01B geometry PASS: SW 46x34, N, no wall/road collision, unclaimed north reserve, original rules unchanged');
if(process.argv.includes('--geometry-only'))process.exit(0);
const m=require('../assets/v3/urban-fabric/u01-provenance.json');assert.equal(m.facing,'N');assert.equal(m.master.sha256,'1a83c33dc76d25284ea9060b74545a7aadc1f6781edcc4a61ac23b290762f24b');assert.equal(m.runtime.sha256,'fe4006bf93b62b88458e65d10599df69f543439dbda9afdf0540024b8bf0ec81');
for(const r of [m.master,m.runtime]){assert(fs.existsSync(r.path),'Required binary not committed: '+r.path);const b=fs.readFileSync(r.path);assert.equal(b.length,r.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);}
console.log('UF-01B approved master and derivative hashes PASS');