'use strict';
const assert=require('node:assert/strict');
const A=require('../assets/v3/activity-engine.js'),C=require('../assets/v3/tile-catalogue.js'),D=require('../assets/v3/deck-model.js');
const result=A.audit();assert.equal(result.identities,19);assert.equal(result.orientations,30);assert.equal(result.productionClaimable,7);
assert(result.unverified.some(f=>f.reason==='street-access-pending'));
assert(result.unverified.some(f=>f.reason==='not-enclosed'));
assert.deepEqual(A.production(),{eligible:[],completed:[],incomplete:[]});

// The production certificate is derived from actual certified scenery and a
// visibly painted walkway, not arbitrary keyword metadata or a test fixture.
const Tea=require('../assets/v3/tea-access.js');
const teaRotation=C.rotations('tea-street')[0];
const t=C.tile({id:'tea-production-1',identity:'tea-street',seed:41},0,0,teaRotation);
assert.equal(Tea.pathway(t).height,21);
assert.equal(Tea.pathway(t).width,12);
assert.equal(Tea.pathway(t).entranceAt[1],75);
assert.equal(Tea.pathway(t).roadAt[1],96);
const board={tiles:[t],history:[],deck:Array(72)};
const claim=A.production({base:{deck:board,lastPlacement:{x:0,y:0},claims:[]}});
assert.equal(claim.eligible.length,1);
assert.equal(claim.eligible[0].id,'tea:tea-production-1');
assert.equal(claim.eligible[0].facts.streetAccess,true);
assert.equal(claim.eligible[0].facts.fullRing,false);
assert.equal(A.evidence(claim.eligible[0],board).points,5);
assert.throws(()=>A.evidence({...claim.eligible[0],facts:{...claim.eligible[0].facts,streetAccess:false}},board),/Invalid teahouse geometry witness/);
assert.throws(()=>A.evidence({...claim.eligible[0],witness:{...claim.eligible[0].witness,path:[[100,75],[110,96]]}},board),/Invalid teahouse geometry witness/);
// Build a genuine connected 3x3 grid of correctly authored landscape and
// street tiles around the certified teahouse. Only the middle row has street
// ports; land adjacency never becomes a fabricated route or enclosure.
const streetRotation=C.rotations('quiet-street').find(r=>C.recipe('quiet-street',r).signature==='LSLS');
assert(Number.isInteger(streetRotation));
const ring=[t];let serial=0;
for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
 if(!x&&!y)continue;
 const horizontal=y===0,id=horizontal?'quiet-street':'willow-grove';
 ring.push(C.tile({id:'ring-'+(++serial),identity:id,seed:11+serial},x,y,horizontal?streetRotation:0));
}
const completeBoard={tiles:ring,history:[],deck:Array(72)};
assert.equal(A.graph(ring).components.filter(c=>c.type==='S').length,1);
const settled=A.production({base:{deck:completeBoard,lastPlacement:{x:1,y:1},claims:[]}});
const teaComplete=settled.completed.filter(a=>a.type==='morning-tea');
assert.equal(teaComplete.length,1);
assert.equal(teaComplete[0].facts.fullRing,true);
assert.equal(A.evidence(teaComplete[0],completeBoard).points,10);
// Two different certified teahouses connected by three genuinely walkable
// street tiles form one eligible (and complete) stroll; no canal mode transfer.
const t2=C.tile({id:'tea-production-2',identity:'tea-street',seed:43},2,0,teaRotation);
const middle=C.tile({id:'street-link',identity:'quiet-street',seed:53},1,0,streetRotation);
const walkBoard={tiles:[t,middle,t2],history:[],deck:Array(72)};
const walkGraph=A.graph(walkBoard.tiles);
assert.equal(A.shortest(walkGraph,'S','0,0','2,0').length,3);
const offered=A.production({base:{deck:walkBoard,lastPlacement:{x:2,y:0},claims:[]}});
const walk=offered.completed.find(a=>a.type==='leisurely-stroll');
assert(walk&&walk.touchedByPlacement);
assert.equal(walk.facts.distinctPathTiles,3);
assert.equal(A.evidence(walk,walkBoard).points,7);
assert.equal(offered.eligible.filter(a=>a.type==='leisurely-stroll').length,1);
assert.throws(()=>A.evidence({...walk,witness:{...walk.witness,route:['0,0','2,0']}},walkBoard),/Invalid walking route witness/);
const isolated=A.production({base:{deck:{...walkBoard,tiles:[t,t2]},lastPlacement:{x:2,y:0},claims:[]}});
assert.equal(isolated.completed.filter(a=>a.type==='leisurely-stroll').length,0);
// A genuine walled courtyard has a 30-unit moon-gate cut-out and a valid
// existing ground/threshold. Its 12-unit outside footpath must meet a real
// south-neighbouring 28-unit paved street via explicitly painted L/L access.
const Landmark=require('../assets/v3/landmark-access.js');
for(const [identity,activityType,score] of [
 ['courtyard-hall','courtyard-gathering',2],
 ['pavilion-garden','scenic-visit',8]
]){
 const land=C.tile({id:identity+'-proof',identity,seed:77},0,0,C.rotations(identity)[0]);
 const street=C.tile({id:identity+'-road',identity:'quiet-street',seed:78},0,1,streetRotation);
 const link=Landmark.verify(land,street);
 assert(link&&link.width===12,identity+' cannot reach real street');
 assert.equal(link.street.to,96);assert.equal(link.land.to,220);
 const validBoard={tiles:[land,street],history:[],deck:Array(72)};
 const response=A.production({base:{deck:validBoard,lastPlacement:{cardId:street.cardId,x:0,y:1},claims:[]}});
 const target=response.eligible.find(a=>a.type===activityType);
 assert(target&&target.touchedByPlacement,identity+' cannot be genuinely claimed');
 assert(response.completed.some(a=>a.id===target.id));
 assert.equal(A.evidence(target,validBoard).points,score);
 assert.throws(()=>A.evidence({...target,witness:{...target.witness,streetCardId:'forged'}},validBoard),/Invalid landmark access witness/);
 const withoutStreet=A.production({base:{deck:{...validBoard,tiles:[land]},lastPlacement:{cardId:land.cardId,x:0,y:0},claims:[]}});
 assert(!withoutStreet.completed.some(a=>a.type===activityType));
 const wrongStreet=C.tile({id:'shop-wrong',identity:'shop-street',seed:78},0,1,C.rotations('shop-street')[0]);
 assert.equal(Landmark.verify(land,wrongStreet),null);
}
const noFootpath={...t,identity:'shop-street'};
assert.equal(Tea.pathway(noFootpath),null);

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
console.log('PR64 activity proof PASS: 19 identities, 30 orientations, 7 formulas, typed transport networks; 4 certified painted-access activities');
