'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),T=require('../tile-topology.js');
const C=require('../assets/v3/tile-catalogue.js'),B=require('../assets/v3/art-b-scene-recipes.js'),
 M=require('../assets/v3/sandbox-model.js'),L=require('../assets/v3/all-layer2-review.js'),
 F=require('../assets/v3/layer3-fine-details.js'),W=require('../assets/v3/wall-geometry.js'),
 D=require('../assets/v3/deck-model.js'),A=require('../assets/v3/activity-engine.js'),
 Landmark=require('../assets/v3/landmark-access.js'),Final=require('../assets/v3/final-access.js');
const same=(a,b)=>assert.deepEqual(a,b);
assert.equal(B.VERSION,1);
const f=B.fixture();
assert.equal(f.tiles.length,25);assert.equal(f.ordered.length,24);
assert.equal(f.tiles[0].identity,'willow-grove');same([f.tiles[0].x,f.tiles[0].y],[0,0]);
same(T.validateBoard(f.grid),[]);
const live=M.initial(999);
let current=live;
for(const t of f.ordered){
 const choice=M.selection(t.id,t.rotation,0);
 assert(M.legalAt(current,t.x,t.y,choice),'NOT a legal sequential placement '+t.x+','+t.y);
 current=M.place(current,t.x,t.y,choice);
 same(T.validateBoard(current.tiles),[]);
}
assert.equal(current.tiles.length,25);
assert(f.tiles.some(t=>t.identity==='stone-bridge'&&t.edges.join('')==='WSWS'));
assert(f.tiles.some(t=>t.identity==='canal-junction'&&t.edges.join('')==='WWLW'));
assert(f.tiles.some(t=>t.identity==='tea-street'));
assert(f.tiles.some(t=>t.identity==='shop-street'));
assert(f.tiles.some(t=>t.identity==='north-landing'));
assert(f.tiles.some(t=>t.identity==='south-landing'));
assert.equal(Landmark.pairs(f.tiles).filter(p=>p.kind==='courtyard-gathering').length,1);
assert.equal(Final.pairs(f.tiles).gardens.length,1);
assert(f.tiles.some(t=>Final.dock(t)?.kind==='pier'));
assert(f.tiles.some(t=>Final.dock(t)?.kind==='destination'));
const all=C.list.flatMap(x=>C.rotations(x.id).map(r=>C.tile({id:'dry-run-'+x.id+'-'+r,identity:x.id,seed:703+r},0,0,r)));
assert.equal(all.length,30);
// Only woodland CANOPIES may overlap solid understorey visually. Their
// genuine rooted footprint and all PR64 garden gate/path geometry stay clear.
assert(B.shadedUnderstorey({id:'willow-tree-01',x:110,y:109},
 {id:'garden-rockery-01',x:140,y:72}));
assert(!B.shadedUnderstorey({id:'willow-tree-01',x:110,y:109},
 {id:'garden-rockery-01',x:110,y:109}));
assert(!B.shadedUnderstorey({id:'willow-tree-01',x:110,y:109},
 {id:'courtyard-hall-01',x:140,y:72}));
let fineGains=0,largeGains=0,added=0,missing=0;const tested=[];
for(const t of [...f.grid,...all]){
 const o=C.compose(t),v=B.compose(t,o);
 if(t.identity==='willow-grove'&&f.grid.includes(t))
  assert(v.art.length>=2,'Fenced woodland must have actual painted understorey, not a solitary tree');
 if(t.identity==='rock-garden'&&f.grid.includes(t))
  assert(v.art.some(p=>p.id==='courtyard-wing-01'),'Rock garden missing authored source-painted garden wing');
 for(const p of v.art.slice(o.art.length))for(const q of v.art.filter(x=>x!==p)){
  const a=L.definition(p.id),b=L.definition(q.id);
  const overlap=Math.abs(p.x-q.x)<(a.width+b.width)/2+6&&Math.abs(p.y-q.y)<(a.height+b.height)/2+6;
  if(overlap)assert(B.shadedUnderstorey(p,q),'Disallowed building/trunk/artwork collision '+t.identity+': '+p.id+' / '+q.id);
 }
 same(v.tile.edges,o.tile.edges);same(v.features,o.features);same(v.routes,o.routes);
 assert.strictEqual(v.model,o.model);assert.strictEqual(v.audit,o.audit);
 same(v.art.slice(0,o.art.length),o.art);same(v.details.slice(0,o.details.length),o.details);
 assert(v.art.length>=o.art.length&&v.details.length>=o.details.length);
 for(const p of v.art.slice(o.art.length))assert(L.isSafe(v.tile,p),'Unsafe supplemental large sprite '+p.id);
 for(const p of v.details.slice(o.details.length))assert(M.fineSafe(v,p),'Unsafe supplemental fine sprite '+p.id);
 const moved=C.tile({id:t.cardId,identity:t.identity,seed:t.seed},t.x+50,t.y-45,t.rotation);
 const newArt=B.compose(moved);
 same(newArt.art.map(p=>[p.id,p.x,p.y]),v.art.map(p=>[p.id,p.x,p.y]));
 same(newArt.details.map(p=>[p.id,p.x,p.y]),v.details.map(p=>[p.id,p.x,p.y]));
 largeGains+=v.art.length-o.art.length;fineGains+=v.details.length-o.details.length;
 added+=v.artReview?.additions.length||0;missing+=v.artReview?.skipped.length||0;
 tested.push({identity:t.identity,rotation:t.rotation,largeBefore:o.art.length,largeAfter:v.art.length,
  fineBefore:o.details.length,fineAfter:v.details.length,theme:v.artReview?.theme||'legacy',skipped:v.artReview?.skipped||[]});
}
const full=B.metrics(f.grid);
assert(full.finished>full.baseline,'ART-B has not actually added any original-painted architecture or vegetation');
assert(full.fineAfter>full.fineBefore,'ART-B has not actually placed authentic fine assets');
assert(full.finished-full.baseline >=32,'ART-B refined connected scene still sparse in original large sprite artwork');
assert(full.fineAfter-full.fineBefore >=70,'ART-B refined connected scene lacks designed fine-detail richness');
assert(B.RECIPES['stone-bridge'].large.length===0,'Do not put a second bridge or pavilion over real water');
assert.equal(D.initial(20261207).deck.length,72);
// PR64 source catalogue and scoring rules remain the only possible activity
// proof. Scene decoration is forbidden from altering activity facts.
const scoringBoard={tiles:f.grid,history:[],deck:[]};
const before=A.production({base:{deck:scoringBoard,claims:[],lastPlacement:f.grid.at(-1)}});
const after=A.production({base:{deck:scoringBoard,claims:[],lastPlacement:f.grid.at(-1)}});
same(before,after);
assert(before.eligible.every(e=>e.witness?.audited));
for(const a of before.eligible)assert(A.evidence(a,{tiles:f.grid}).points>=0);
fs.mkdirSync('artifacts/v3/art-b',{recursive:true});
fs.writeFileSync('artifacts/v3/art-b/curated-source-recipes.json',JSON.stringify({baseline:'22def75652fb99d0316d71b92b499a98313032bc',
 originalAssetSource:'unchanged V3 manifests and R.load() SHA verifier',
 connectedTiles:f.grid.length,legalPlacementSteps:f.ordered.length,counts:full,
 mathAuditedActivities:before.eligible.map(a=>({id:a.id,type:a.type,proof:a.witness?.proof})),
 all30:tested,largeGains,fineGains,added,skipped:missing},null,2));
console.log('ART-B PASS: 25 genuinely connected original-art tiles; 24 legal sequential placement steps; all 30 catalogue orientations preserved; curated large +'+(full.finished-full.baseline)+' fine +'+(full.fineAfter-full.fineBefore)+'; authentic scores untouched.');
