'use strict';
/* Original-art-backed seven-rule contract checks; production does not accept
 * declarative access. Only vector objects that the scored renderer draws count.
 */
const assert=require('node:assert/strict');
const C=require('../assets/v3/tile-catalogue.js');
const A=require('../assets/v3/activity-engine.js');
const F=require('../assets/v3/final-access.js');
const rotate=(id,signature)=>{
 const r=C.rotations(id).find(x=>C.recipe(id,x).signature===signature);
 assert(Number.isInteger(r),'Missing original landscape orientation '+id+' '+signature);
 return r;
};
const tile=(id,cardId,x,y,signature,seed=3)=>C.tile({id:cardId,identity:id,seed},x,y,rotate(id,signature));
const board=tiles=>({tiles,history:[],deck:Array(72)});
const provider=(b,last)=>A.production({base:{deck:b,lastPlacement:last,claims:[]}});
const valid=(a,b,points)=>{assert(a&&a.verified&&a.witness.audited);assert.equal(A.evidence(a,b).points,points);};
const shop=tile('shop-street','shop-core',0,0,'LSLS');
const counter=F.shop(shop);
assert(counter,'The original shop artwork does not support a separate painted stall');
assert.deepEqual(counter.box,{left:91,right:129,top:74,bottom:96});
assert.equal(counter.food,'tea-and-pastries');
assert.equal(F.shop({...shop,identity:'quiet-street'}),null);
const looseBoard=board([shop]);
let found=provider(looseBoard,{x:0,y:0,cardId:shop.cardId});
const incomplete=found.eligible.find(a=>a.type==='tea-stall');
assert(incomplete);valid(incomplete,looseBoard,2);assert(!incomplete.facts.fourNeighbors);
assert(!found.completed.some(a=>a.type==='tea-stall'));
const northGarden=tile('willow-grove','north-grass',0,-1,'LLLL'),southGarden=tile('willow-grove','south-grass',0,1,'LLLL');
const eastShop=tile('shop-street','east-food',1,0,'LSLS');
const westShop=tile('shop-street','west-food',-1,0,'LSLS');
const completeStallBoard=board([shop,northGarden,eastShop,southGarden,westShop]);
found=provider(completeStallBoard,{x:0,y:1,cardId:southGarden.cardId});
const fullStall=found.completed.find(a=>a.type==='tea-stall'&&a.witness.cardId===shop.cardId);
assert(fullStall&&fullStall.facts.foodNeighbors===2);
valid(fullStall,completeStallBoard,8);
assert.throws(()=>A.evidence({...fullStall,witness:{...fullStall.witness,streetEdgeY:88}},completeStallBoard),/Invalid painted stall proof/);
const road=tile('quiet-street','garden-street',0,1,'LSLS');
const grove=tile('willow-grove','garden-original',0,0,'LLLL');
const fence=F.garden(grove,road);
assert(fence,'Original willow painting or quiet street blocks genuine fence');
assert.equal(fence.gateWidth,28);assert.deepEqual(fence.fence.gap,[96,124]);
assert.deepEqual(fence.landPath,[180,220]);assert.deepEqual(fence.roadPath,[0,96]);
let gBoard=board([grove,road]);found=provider(gBoard,{x:0,y:1,cardId:road.cardId});
const actualGarden=found.completed.find(a=>a.type==='garden-visit');
valid(actualGarden,gBoard,3);
assert.equal(actualGarden.facts.gardenTiles,1);
assert.equal(actualGarden.facts.pavilionsOrPonds,0);
assert(!provider(board([grove]),{x:0,y:0,cardId:grove.cardId}).completed.some(a=>a.type==='garden-visit'));
assert.throws(()=>A.evidence({...actualGarden,facts:{...actualGarden.facts,gardenTiles:4}},gBoard),/Invalid garden fence proof/);
const wrongRoad=tile('quiet-canal','wrong-road',0,1,'LWLW');
assert.equal(F.garden(grove,wrongRoad),null);
const pier=tile('north-landing','pier-north',0,0,'LWLW');
const canal=tile('quiet-canal','canal-route',1,0,'LWLW');
const dest=tile('south-landing','lake-south',2,0,'LWLW');
assert.equal(F.dock(pier)?.kind,'pier');
assert.equal(F.dock(dest)?.kind,'destination');
assert.deepEqual(F.dock(pier).waterCore,[66,154]);
assert.deepEqual(F.dock(dest).ramp,[146,161]);
assert.equal(F.dock(canal),null);
let boatBoard=board([pier,canal,dest]);found=provider(boatBoard,{x:2,y:0,cardId:dest.cardId});
const excursion=found.completed.find(a=>a.type==='canal-excursion');
assert(excursion);assert.equal(excursion.facts.distinctWaterTiles,3);
valid(excursion,boatBoard,8);
assert.deepEqual(excursion.witness.route,['0,0','1,0','2,0']);
const noMiddle=provider(board([pier,dest]),{x:2,y:0,cardId:dest.cardId});
assert(!noMiddle.completed.some(a=>a.type==='canal-excursion'));
assert.throws(()=>A.evidence({...excursion,witness:{...excursion.witness,pierRange:[75,999]}},boatBoard),/Invalid canal pier route proof/);
assert.throws(()=>A.evidence({...excursion,facts:{...excursion.facts,distinctWaterTiles:2}},boatBoard),/Invalid canal pier route proof/);
assert.deepEqual(new Set(A.TYPES).size,7);
assert.equal(A.audit().productionClaimable,7);

// Reproducible browser seeds: these are genuine unmodified 72-card shuffled
// decks, not injected activity fixtures or altered draw orders.
const D=require('../assets/v3/deck-model.js');
let stallSeed=-1,gardenSeed=-1,canalSeed=-1;
for(let seed=0;seed<250000&&(stallSeed<0||gardenSeed<0||canalSeed<0);seed++){
 const d=D.order(seed);
 if(stallSeed<0&&d[0].identity==='shop-street')stallSeed=seed;
 if(gardenSeed<0&&d[0].identity==='willow-grove'&&d[1].identity==='quiet-street')gardenSeed=seed;
 if(canalSeed<0&&d[0].identity==='north-landing'&&d[1].identity==='quiet-canal'&&d[2].identity==='south-landing')canalSeed=seed;
}
assert(stallSeed>=0&&gardenSeed>=0&&canalSeed>=0,'Missing deterministic original-deck visual journeys');
console.log('PR64 visual seed witnesses',JSON.stringify({stallSeed,gardenSeed,canalSeed}));

console.log('PR64 seven-rule geometry PASS: authored shop stall, fenced gate, distinct pier/landing and three-tile water navigation');
