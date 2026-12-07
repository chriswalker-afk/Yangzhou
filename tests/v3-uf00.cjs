'use strict';
/* UF-00 is a read-only geometric study. Strictly distinguish source-safe
 * scenery from the explicitly unapproved roof-massing experiment. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const U=require('../assets/v3/uf00-model.js'),C=require('../assets/v3/tile-catalogue.js'),
 T=require('../tile-topology.js'),G=require('../assets/v3/base-geometry.js'),
 L=require('../assets/v3/all-layer2-review.js'),F=require('../assets/v3/layer3-fine-details.js'),
 A=require('../assets/v3/art-atlas-model.js'),Activities=require('../assets/v3/activity-engine.js'),
 Landmark=require('../assets/v3/landmark-access.js'),W=require('../assets/v3/wall-geometry.js');
const same=(a,b)=>assert.deepEqual(a,b),r=U.audit(),t=U.tile('crossroads','SSSS');
same(C.audit(),{identities:19,orientations:30});
assert.equal(Activities.TYPES.length,7);
assert.equal(r.size,220);assert.equal(r.streetWidth,28);assert.equal(r.canalWidth,88);
same(G.portWidths,{L:0,S:28,W:88});assert.equal(r.land,4*96*96);
assert.equal(r.paving+r.beds,r.grossPaving);assert(r.plannedPavingFraction>.6&&r.plannedPavingFraction<.7);
assert.equal(r.assets.length,18);assert.equal(F.IDS.length,24);
const original=JSON.stringify(C.compose(t)),oldRecipe=JSON.stringify(C.recipe(t.identity,t.rotation));
const before=U.district(),beforeJSON=JSON.stringify(before);
assert.equal(before.length,9);same(T.validateBoard(before),[]);
let joins=0;
for(const p of before)for(const [dx,dy,side,opposite] of [[1,0,1,3],[0,1,2,0]]){
 const q=before.find(n=>n.x===p.x+dx&&n.y===p.y+dy);
 if(q){assert.equal(p.edges[side],q.edges[opposite]);joins++;}
}
assert.equal(joins,12);
assert.equal(before.find(p=>p.x===-1&&p.y===0).edges.join(''),'WSWS');
assert.equal(Landmark.pairs(before).filter(p=>p.kind==='courtyard-gathering').length,0);
const session={base:{deck:{tiles:before,history:[],deck:[{}]},lastPlacement:before[4],claims:[]}};
const originalActivity=JSON.stringify(Activities.production(session));
const ledger=A.inventory(Object.fromEntries(Object.entries(A.MANIFESTS).map(([k,p])=>[k,JSON.parse(fs.readFileSync(p,'utf8'))])));
assert.equal(ledger.records.length,58);assert.equal(ledger.counts.productionApproved,0);
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const inside=(a,b)=>a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h;
for(const row of ledger.records){
 const b=fs.readFileSync(row.path);assert.equal(b.length,row.bytes,row.path);assert.equal(hash(b),row.sha256,row.path);
}
for(const mode of ['strict','trial']){
 const scene=U.scene(t,mode);assert.equal(scene.plots.length,4);assert.equal(scene.art.length,4);
 same(scene.features,C.compose(t).features);same(scene.routes,C.compose(t).routes);
 for(const p of scene.plots){
  assert(p.audit.valid);assert.equal(W.compile(p.wall).gates.length,0);
  assert(U.fits(t,p.art,p));assert.equal(L.isSafe(scene.tile,p.art),p.contextual);
  assert(ledger.byId[p.art.id]?.active);assert(inside(U.bounds(p.art),p.box));
  for(const q of p.paving){assert(inside(q,p.box));assert(q.x+q.w<=96||q.x>=124);assert(q.y+q.h<=96||q.y>=124);}
  for(const q of p.beds)assert(p.paving.some(a=>inside(q,a)));
  for(const q of p.details){assert(ledger.byId[q.id]?.active);assert(U.fits(t,q,p));assert(F.safe({tile:scene.tile,art:[p.art],model:null},q,G,L,W));}
  assert(!U.fits(t,{...p.art,x:110,y:110},p),'Route intrusion must be rejected');
 }
 assert.equal(scene.plots.filter(p=>p.contextual).length,mode==='strict'?4:1);
 if(mode==='trial')same(scene.plots.filter(p=>!p.contextual).map(p=>p.id),['NW','SW','SE']);
 // The real catalogue and actual activity witness calculations never see
 // proposed wall segments or context-rejected roof sprites.
 assert.equal(JSON.stringify(C.compose(t)),original);
 assert.equal(JSON.stringify(C.recipe(t.identity,t.rotation)),oldRecipe);
 assert.equal(JSON.stringify(before),beforeJSON);
 assert.equal(JSON.stringify(Activities.production(session)),originalActivity);
}
assert.throws(()=>U.scene(U.tile('quiet-canal','WLWL'),'strict'));
assert.throws(()=>U.scene(t,'approved'));
const out={...r,joins,sourceLedger:ledger.records,
 originalActivity:JSON.parse(originalActivity),approval:'REVIEW ONLY — no production eligibility changes'};
fs.mkdirSync('artifacts/v3/uf-00',{recursive:true});
fs.writeFileSync('artifacts/v3/uf-00/reuse-gap-provenance.json',JSON.stringify(out,null,2));
console.log('UF-00 PASS: exact 220×220 SSSS; 4 original-source strict parcels / 3 unapproved trial roofs; 12 joins; 18 large and 24 fine asset inventory; 58 original bytes and hashes; unchanged PR64 evidence');
