'use strict';
const A=require('node:assert/strict'),C=require('../assets/v3/tile-catalogue.js'),D=require('../assets/v3/deck-model.js'),T=require('../tile-topology.js'),L=require('../assets/v3/all-layer2-review.js'),M=require('../assets/v3/sandbox-model.js');
A.equal(D.DEFAULT_MIX,'landscape');
const audit=C.audit();A.equal(audit.identities,19);
const sigs=new Set(),families=new Set();
for(const c of C.list){
 families.add(c.archetype);
 for(const r of C.rotations(c.id)){
  const recipe=C.recipe(c.id,r);sigs.add(recipe.signature);
  const card={id:'test',identity:c.id,seed:123},a=C.tile(card,-2,3,r),b=C.tile({...card,seed:999},4,-7,r),ea=C.compose(a),eb=C.compose(b);
  A.deepEqual(ea.art,eb.art);A.deepEqual(ea.features,eb.features);A.deepEqual(ea.details,eb.details);
  A.equal(a.identity,b.identity);A.equal(a.seed,123);A.equal(a.cardId,b.cardId);
  A(ea.art.every(p=>L.isSafe(ea.tile,p)));A(ea.details.every(p=>M.fineSafe(ea,p)));A.equal(ea.bridgeGap,false);
  A.equal(T.validateBoard([a]).length,0);
 }
}
A.equal(families.size,8);A.equal(sigs.size,19,'Only the explicitly missing SWSW painted bridge orientation is excluded');
A.deepEqual(C.rotations('stone-bridge'),[0]);A.throws(()=>C.tile({id:'a',identity:'stone-bridge',seed:1},0,0,1));
const bridge=C.routes('stone-bridge',0);A.deepEqual(bridge,[{id:'street',type:'S',ports:[1,3]},{id:'water',type:'W',ports:[0,2]}]);
for(const mix of Object.keys(D.mixes)){
 for(let seed=0;seed<32;seed++){
  const order=D.order(seed,mix);A.equal(order.length,72);A.equal(new Set(order.map(c=>c.id)).size,72);A.deepEqual(order,D.order(seed,mix));
  for(const [id,n] of Object.entries(D.mixes[mix]))A.equal(order.filter(c=>c.identity===id).length,n);
 }
}
let s=D.initial(42);A.throws(()=>D.place(s,999,999,0));A.throws(()=>D.place(s,0,0,0));
A(D.options(s).length);A.throws(()=>D.discard(s));const first=D.options(s)[0],s1=D.place(s,first.x,first.y,first.rotation);
A.deepEqual(D.undo(s1),s);A.deepEqual(D.restore(D.serialise(s1)),s1);A.equal(D.remaining(s1),71);
const rr=C.rotations(D.current(s1).identity).at(-1);A.deepEqual(D.restore(D.serialise(s1,rr)),s1);A.equal(JSON.parse(D.serialise(s1,rr)).selectedRotation,rr);A.throws(()=>D.serialise(s1,8));
for(const mutate of [d=>d.deck.reverse(),d=>d.history[0].cardId='wrong',d=>d.history[0].x=999,d=>d.history[0].rotation=8,d=>d.history.push(d.history[0]),d=>d.version=1,d=>d.mode='free',d=>d.selectedRotation=99]){
 const d=JSON.parse(D.serialise(s1));mutate(d);A.throws(()=>D.restore(JSON.stringify(d)));
}
for(const bad of ['{}','null','not json','x'.repeat(100001)])A.throws(()=>D.restore(bad));
let full=D.simulate(42,'balanced','frontier').state;A.equal(D.remaining(full),0);A.equal(D.current(full),null);A.equal(D.options(full).length,0);A.throws(()=>D.discard(full));A.deepEqual(D.restore(D.serialise(full)),full);A.equal(T.validateBoard(full.tiles).length,0);
console.log('PR62 catalogue:',JSON.stringify(audit),'19 supported deck signatures; 20 free-build signatures preserved; stable art, semantic identity, bridge isolation, 72-card multiset, replay, invalid save rejection.');
