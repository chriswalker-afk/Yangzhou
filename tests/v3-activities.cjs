'use strict';
const assert=require('node:assert/strict');
const A=require('../assets/v3/activity-engine.js'),C=require('../assets/v3/tile-catalogue.js'),D=require('../assets/v3/deck-model.js');
const result=A.audit();assert.equal(result.identities,19);assert.equal(result.orientations,30);assert.equal(result.productionClaimable,0);
assert(result.unverified.some(f=>f.reason==='street-access-pending'));
assert(result.unverified.some(f=>f.reason==='not-enclosed'));
assert.deepEqual(A.production(),{eligible:[],completed:[],incomplete:[]});
const check=(type,f,complete,points,min)=>{const r=A.strictFacts(type,f);assert.equal(r.complete,complete);assert.equal(r.points,points);if(min!==undefined)assert.equal(r.minimum,min);};
check('morning-tea',{distinctAmenities:7,streetAccess:true,fullRing:true},true,14);
check('morning-tea',{distinctAmenities:0,streetAccess:false,fullRing:true},false,0,false);
check('tea-stall',{foodNeighbors:4,streetAccess:true,fourNeighbors:true},true,12);
check('tea-stall',{foodNeighbors:2,streetAccess:true,fourNeighbors:false},false,4,true);
check('canal-excursion',{distinctWaterTiles:4,scenicBridges:2,certifiedPier:true,distinctLanding:true,navigableRoute:true},true,13);
check('canal-excursion',{distinctWaterTiles:2,scenicBridges:1,certifiedPier:true,distinctLanding:true,navigableRoute:true},false,0,false);
check('garden-visit',{gardenTiles:3,pavilionsOrPonds:1,connectedGarden:true,closedPerimeter:true},true,11);
check('garden-visit',{gardenTiles:3,pavilionsOrPonds:1,connectedGarden:true,closedPerimeter:false},false,5,true);
check('courtyard-gathering',{compoundTiles:4,internalGarden:true,closedWall:true,streetLinkedGate:true},true,11);
check('courtyard-gathering',{compoundTiles:4,internalGarden:true,closedWall:true,streetLinkedGate:false},false,0,false);
check('leisurely-stroll',{distinctPathTiles:3,scenicBridge:true,distinctDestinations:true,continuousStreetRoute:true},true,9);
check('leisurely-stroll',{distinctPathTiles:3,scenicBridge:true,distinctDestinations:false,continuousStreetRoute:true},false,0,false);
check('scenic-visit',{distinctViews:7,streetAccess:true,designatedView:true},true,12);
check('scenic-visit',{distinctViews:1,streetAccess:false,designatedView:true},false,0,false);
assert.throws(()=>A.strictFacts('garden-visit',{gardenTiles:1,pavilionsOrPonds:1,connectedGarden:true,closedPerimeter:'probably'}));
assert.throws(()=>A.strictFacts('canal-excursion',{distinctWaterTiles:2,scenicBridges:3,certifiedPier:true,distinctLanding:true,navigableRoute:true}));
assert.throws(()=>A.strictFacts('leisurely-stroll',{distinctPathTiles:2,scenicBridge:false,distinctDestinations:true,continuousStreetRoute:'unknown'}),/continuousStreetRoute/);
let s=D.initial(5512);
let g=A.graph(s.tiles);assert.equal(g.components.length,0);
for(let i=0;i<20;i++){
 const opts=D.options(s);if(!opts.length){s=D.discard(s);continue;}
 const p=opts[(i*7)%opts.length];const previous=s.tiles;s=D.place(s,p.x,p.y,p.rotation);g=A.graph(s.tiles);const tr=A.transitions(previous,s.tiles);for(const item of tr){assert(item.previous.length<=item.merged+1||item.merged);assert(item.previous.every(k=>k.startsWith('component:'+item.type+':')));}
 assert(g.components.every(x=>x.nodes.every(n=>n.startsWith(x.type+':'))));
 for(const [u,vs] of g.edges)for(const v of vs){assert(g.edges.get(v).has(u));assert.equal(u[0],v[0]);}
 for(const component of g.components)for(const n of component.nodes)assert.equal(g.belong.get(n),component.id);
}
for(const a of g.components.filter(x=>x.nodes.length>1)){
 const one=a.nodes[0].slice(2),two=a.nodes.at(-1).slice(2);
 const route=A.shortest(g,a.type,one,two);assert(route&&route.length>=2);assert.equal(new Set(route).size,route.length);
}
assert.equal(A.shortest(g,'S','0,0','0,0'),null);
const bridge=C.tile({id:'bridge-test',identity:'stone-bridge',seed:1},8,8,C.rotations('stone-bridge')[0]);
const gb=A.graph([bridge]);assert.equal(gb.components.length,2);
assert.deepEqual(new Set(gb.components.map(x=>x.type)),new Set(['S','W']));
assert.equal(A.shortest(gb,'S','8,8','8,8'),null);
assert.throws(()=>A.graph([bridge,bridge]),/Duplicate/);
const facts={gardenTiles:1,pavilionsOrPonds:0,connectedGarden:true,closedPerimeter:false};
const witness={id:'garden:a',type:'garden-visit',members:['garden:a'],facts,verified:true,witness:{audited:true,boardSize:s.tiles.length}};
assert.equal(A.evidence(witness,s).points,1);
assert.throws(()=>A.evidence({...witness,witness:{audited:false,boardSize:s.tiles.length}},s));
assert.throws(()=>A.evidence({...witness,witness:{audited:true,boardSize:1}},s));
console.log('PR64 activity proof PASS: 19 identities, 30 orientations, 7 formulas, typed transport networks; production eligibility 0');
