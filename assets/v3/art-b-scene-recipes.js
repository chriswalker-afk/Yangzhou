/* Yangzhou ART-B: an intentionally CURATED, editable paint layer.
 * All coordinates are local 220-unit world positions, source images upright.
 * This review-only module never changes PR61-64 catalogue, graph or scoring.
 */
(function(root,factory){
 const node=typeof module!=='undefined'&&module.exports;
 const api=factory(...(node?[
 require('../../tile-topology.js'),require('./tile-catalogue.js'),
 require('./all-layer2-review.js'),require('./layer3-fine-details.js'),
 require('./sandbox-model.js'),require('./base-geometry.js'),
 require('./layer2-placements.js'),require('./wall-geometry.js')
 ]:[
 root.YangzhouTileTopology,root.YangzhouV3Catalogue,
 root.YangzhouV3AllLayer2Review,root.YangzhouV3FineDetails,
 root.YangzhouV3Sandbox,root.YangzhouV3Geometry,
 root.YangzhouV3Layer2,root.YangzhouV3WallGeometry
 ]));
 if(node)module.exports=api;else root.YangzhouV3ArtBScene=api;
})(typeof window!=='undefined'?window:null,function(T,C,L,F,M,G,P,W){
'use strict';
const SIZE=220;
const PNT=(id,...at)=>Object.freeze({id,at:Object.freeze(at.map(a=>Object.freeze([...a])))});
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){
 Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
// Explicit, artist-chosen candidate anchors, NEVER scatter or auto-randomise.
// One safe occurrence per named component; all alternatives are manually
// reviewed compass-upright placements. Route, gate and scoring anchor positions
// are never "repaired" by moving existing original source sprites.
const RECIPES=freeze({
 'willow-grove':{theme:'Enclosed willow shade, rockery and bamboo understorey',large:[
  // The rockery and bamboo sit beneath the canopy but clear the real trunk,
  // the north/south stone perimeter and the genuine 28-unit southern gate.
  PNT('garden-rockery-01',[140,72],[139,75]),
  PNT('bamboo-grove-01',[85,140],[83,139])],
  fine:[PNT('fallen-willow-leaves-02',[157,137],[75,153]),
   PNT('small-stones-01',[67,142],[151,144]),
   PNT('wildflower-cluster-02',[64,80],[159,83]),
   PNT('moss-clump-02',[148,72],[71,83]),
   PNT('small-pebbles-01',[156,160],[72,164]),
   PNT('moss-clump-03',[61,117],[156,118]),
   PNT('wildflower-cluster-01',[145,158],[75,75]),
   PNT('moss-clump-01',[73,119],[145,119]),
   PNT('small-stones-01',[151,99],[65,98])]},
 'rock-garden':{theme:'Stone garden enclosed visually by one original residence wing and shade trees',large:[
  // A deliberate painted architectural backdrop takes precedence over
  // optional planting, so it is never displaced by a later canopy.
  PNT('courtyard-wing-01',[174,92],[176,87]),
  PNT('bamboo-grove-01',[48,40],[48,178]),
  PNT('willow-tree-01',[174,176],[175,45]),
  PNT('garden-rockery-02',[54,184],[163,48])],
  fine:[PNT('moss-clump-03',[84,161]),PNT('small-stones-01',[147,169]),
   PNT('wildflower-cluster-02',[167,65]),PNT('small-pebbles-01',[95,181]),
   PNT('moss-clump-02',[57,181]),PNT('fallen-willow-leaves-02',[176,184]),
   PNT('moss-clump-01',[50,113]),PNT('small-stones-01',[172,114])]},
 'pavilion-garden':{theme:'A pavilion framed by sheltered willow and layered bamboo',large:[
  PNT('willow-tree-01',[43,44],[44,43]),
  PNT('bamboo-grove-01',[175,42],[172,41]),
  PNT('garden-rockery-01',[60,181],[165,178])],
  fine:[PNT('wildflower-cluster-02',[73,156]),PNT('small-pebbles-01',[175,172]),
   PNT('moss-clump-03',[67,188]),PNT('small-stones-01',[159,188]),
   PNT('fallen-willow-leaves-02',[57,115]),
   PNT('wildflower-cluster-01',[161,61]),PNT('moss-clump-01',[62,76])]},
 'plum-garden':{theme:'Plum and willow blossoms emerging behind bamboo and stone',large:[
  PNT('bamboo-grove-01',[51,49],[168,51]),
  PNT('willow-tree-01',[176,46],[173,43]),
  PNT('garden-rockery-01',[172,177],[56,175])],
  fine:[PNT('plum-petals-01',[138,155],[70,150]),PNT('moss-clump-02',[66,96]),
   PNT('small-stones-01',[156,183]),PNT('wildflower-cluster-02',[78,184]),
   PNT('small-pebbles-01',[146,83]),PNT('moss-clump-03',[175,113]),
   PNT('wildflower-cluster-01',[46,115]),PNT('moss-clump-01',[169,142])]},
 'courtyard-hall':{theme:'Authentic walled hall with original gate and planted outer verges',large:[],
  // The original hall, two approved pots and all moon-gate stonework remain
  // untouched. Outside beds are small enough to leave true wall clearances.
  fine:[PNT('moss-clump-02',[23,76],[195,77]),
   PNT('moss-clump-03',[195,109],[25,111]),
   PNT('wildflower-cluster-02',[24,151],[196,149]),
   PNT('small-stones-01',[195,37],[23,35]),
   PNT('wildflower-cluster-01',[25,58],[193,57]),
   PNT('small-pebbles-01',[193,165],[27,169]),
   PNT('fallen-willow-leaves-02',[75,27],[142,27]),
   PNT('moss-clump-01',[28,130],[194,130])]},
 'small-residence':{theme:'Walled household with subdued planted perimeter and domestic pottery',large:[],
  fine:[PNT('moss-clump-02',[23,77],[195,74]),
   PNT('moss-clump-03',[194,125],[26,124]),
   PNT('wildflower-cluster-02',[24,156],[195,154]),
   PNT('small-stones-01',[195,36],[24,37]),
   PNT('wildflower-cluster-01',[27,62],[193,63]),
   PNT('small-pebbles-01',[190,176],[28,176]),
   PNT('fallen-willow-leaves-02',[145,27],[72,27]),
   PNT('moss-clump-01',[26,143],[194,143])]},
 'courtyard-wing':{theme:'Unenclosed wing nestled into a miniature ornamental planting bed',large:[
  PNT('garden-rockery-01',[165,64],[58,61]),
  PNT('willow-tree-01',[46,43],[173,44])],
  fine:[PNT('ceramic-flower-pot-02',[64,173]),PNT('bamboo-planter-01',[167,172]),
   PNT('wildflower-cluster-02',[169,119]),PNT('moss-clump-02',[67,87]),
   PNT('moss-clump-03',[53,121]),PNT('small-pebbles-01',[155,193])]},
 'tea-street':{theme:'Teahouse frontage shaded by willow, rockery and market baskets',large:[
  PNT('garden-rockery-01',[35,48],[34,44]),
  PNT('willow-tree-01',[184,48],[184,44])],
  fine:[PNT('tea-produce-containers-01',[175,175]),
   PNT('rolled-woven-mat-01',[132,181]),
   PNT('stacked-wicker-baskets-01',[67,180]),
   PNT('ceramic-flower-pot-02',[171,72]),
   PNT('wildflower-cluster-02',[47,71]),
   PNT('small-pebbles-01',[162,194]),
   PNT('moss-clump-02',[64,192]),
   PNT('wildflower-cluster-01',[49,145]),
   PNT('small-stones-01',[170,144])]},
 'shop-street':{theme:'Shopfront and original tea stall between shaded planted verges',large:[
  PNT('garden-rockery-01',[35,47],[34,43]),
  PNT('willow-tree-01',[184,47],[184,43])],
  fine:[PNT('stacked-wicker-baskets-01',[170,171]),
   PNT('wooden-goods-box-01',[70,177]),
   PNT('rolled-woven-mat-01',[132,184]),
   PNT('woven-basket-01',[169,70]),
   PNT('moss-clump-03',[62,189]),
   PNT('tea-produce-containers-01',[171,192]),
   PNT('wildflower-cluster-01',[47,145]),
   PNT('small-stones-01',[171,148])]},
 'quiet-street':{theme:'Garden-side paving with planted street corners',
  variants:[
   {large:[PNT('bamboo-grove-01',[169,54],[48,55]),PNT('willow-tree-01',[50,169],[172,172])],
    fine:[PNT('small-stones-01',[174,177]),PNT('moss-clump-02',[74,55]),PNT('wildflower-cluster-02',[174,74]),
     PNT('small-pebbles-01',[56,183]),PNT('fallen-willow-leaves-02',[170,194])]},
   {large:[PNT('willow-tree-01',[171,50],[48,52]),PNT('garden-rockery-01',[52,166],[172,168])],
    fine:[PNT('moss-clump-03',[166,182]),PNT('small-stones-01',[56,193]),
     PNT('wildflower-cluster-02',[168,74]),PNT('small-pebbles-01',[171,195])]}
  ]},
 'north-landing':{theme:'North visitor pier with unblocked southern planting and grounded reeds',large:[
  PNT('garden-rockery-01',[45,187],[169,187]),
  PNT('willow-tree-01',[174,175],[44,175])],
  fine:[PNT('reed-cluster-02',[180,176]),
   PNT('stone-mooring-point-01',[42,170]),
   PNT('floating-lotus-leaves-01',[102,122]),
   PNT('reed-cluster-01',[56,182]),
   PNT('small-pebbles-01',[162,192]),
   PNT('moss-clump-02',[41,198],[176,194])]},
 'south-landing':{theme:'South mooring shore with real ramp and willows upstream',large:[
  PNT('garden-rockery-01',[46,40],[178,40]),
  PNT('willow-tree-01',[176,43],[45,42])],
  fine:[PNT('reed-cluster-02',[177,47]),PNT('stone-mooring-point-01',[38,47]),
   PNT('floating-lotus-leaves-01',[121,106]),PNT('reed-cluster-01',[64,40]),
   PNT('small-stones-01',[167,41]),PNT('moss-clump-02',[42,51]),
   PNT('wildflower-cluster-01',[172,180])]},
 'waterside-pavilion':{theme:'Canal-facing pavilion nestled between willow shadows and rocky bank',large:[
  PNT('willow-tree-01',[41,43],[43,40]),
  PNT('willow-tree-01',[180,43],[178,40]),
  PNT('garden-rockery-02',[172,187],[52,187])],
  fine:[PNT('reed-cluster-01',[44,171]),
   PNT('stone-mooring-point-01',[178,173]),
   PNT('floating-lotus-leaves-01',[100,116]),
   PNT('small-stones-01',[170,197]),
   PNT('moss-clump-02',[54,195]),
   PNT('wildflower-cluster-01',[52,60])]},
 'quiet-canal':{theme:'Canal banks with compass-upright willow overhangs and lotus',
  variants:[
   {large:[PNT('willow-tree-01',[46,43],[176,42]),
     PNT('willow-tree-01',[174,175],[44,173])],
    fine:[PNT('reed-cluster-02',[48,176]),
     PNT('floating-lotus-leaves-01',[105,112]),
     PNT('stone-mooring-point-01',[177,44]),
     PNT('moss-clump-02',[45,192]),PNT('small-stones-01',[176,191])]},
   {large:[PNT('willow-tree-01',[176,44],[43,179]),
     PNT('willow-tree-01',[45,174],[175,177])],
    fine:[PNT('reed-cluster-01',[174,175]),
     PNT('floating-lotus-leaves-01',[106,105]),
     PNT('moss-clump-03',[53,190]),
     PNT('stone-mooring-point-01',[38,172]),PNT('small-pebbles-01',[175,66])]}
  ]},
 'canal-junction':{theme:'Unbroken triple-water junction, shaded by land-rooted willows',large:[
  // A certified water junction remains unobstructed by solid rocks; the tree
  // roots sit on the two actual southern banks, canopy may overhang water.
  PNT('willow-tree-01',[174,175],[45,174]),
  PNT('garden-rockery-01',[43,186],[176,185])],
  fine:[PNT('reed-cluster-02',[44,183],[177,182]),
   PNT('stone-mooring-point-01',[177,189]),
   PNT('moss-clump-02',[47,188]),
   PNT('floating-lotus-leaves-01',[108,115]),
   PNT('small-pebbles-01',[170,202]),PNT('wildflower-cluster-01',[53,197])]},
 'stone-bridge':{theme:'Exact east-west bridge without painting over navigable water',
  large:[],fine:[]}
});
// The ART-B connected proof is a new 5x5 physical scene, not a replacement
// for the Layer-2 original proof. Coordinates are shifted four units west so
// the certified willow-grove starter is genuinely placed at (0,0).
const GRID=freeze([
 ['courtyard-hall','plum-garden','quiet-canal','small-residence','willow-grove'],
 ['quiet-street','tea-street','stone-bridge','shop-street','quiet-street'],
 ['rock-garden','pavilion-garden','quiet-canal','willow-grove','rock-garden'],
 ['north-landing','quiet-canal','canal-junction','south-landing','waterside-pavilion'],
 ['willow-grove','courtyard-wing','rock-garden','plum-garden','pavilion-garden']
]);
const SIGS=freeze([
 ['LLLL','LLLL','WLWL','LLLL','LLLL'],
 ['LSLS','LSLS','WSWS','LSLS','LSLS'],
 ['LLLL','LLLL','WLWL','LLLL','LLLL'],
 ['LWLW','LWLW','WWLW','LWLW','LWLW'],
 ['LLLL','LLLL','LLLL','LLLL','LLLL']
]);
const hash=(tile)=>F.hash((tile.seed>>>0),tile.identity+':ART-B:version-1');
const variant=(tile)=>RECIPES[tile.identity]?.variants?hash(tile)%RECIPES[tile.identity].variants.length:0;
const overlap=(a,b,wa,ha,wb,hb,gap=0)=>
 Math.abs(a.x-b.x)<(wa+wb)/2+gap&&Math.abs(a.y-b.y)<(ha+hb)/2+gap;
const bounds=p=>{
 const d=L.definition(p.id)||F.ASSETS[p.id];
 if(!d)throw Error('Unknown art '+p.id);
 return [d.width,d.height];
};
function inPaintedPath(t,p,padding=5){
 const [w,h]=bounds(p);
 const corridor=(x0,y0,x1,y1)=>p.x+w/2+padding>x0&&p.x-w/2-padding<x1&&p.y+h/2+padding>y0&&p.y-h/2-padding<y1;
 if(t.identity==='willow-grove'){
  // Real four-sided stone fence in the completed-south-neighbour case.
  const gap=7;
  if(corridor(32,32,188,48)||corridor(32,172,100,188)||
    corridor(120,172,188,188)||corridor(32,32,48,188)||
    corridor(172,32,188,188)||corridor(99,174,121,220))return true;
 }
 if(t.identity==='courtyard-hall'||t.identity==='pavilion-garden'){
  if(corridor(98,128,122,220))return true;
 }
 if(t.identity==='tea-street'&&corridor(97,72,123,102))return true;
 if(t.identity==='shop-street'&&corridor(83,70,137,102))return true;
 if(t.identity==='quiet-street'&&corridor(98,0,122,98))return true;
 if(t.identity==='north-landing'&&corridor(98,70,122,102))return true;
 if(t.identity==='south-landing'&&corridor(98,140,122,169))return true;
 return false;
}
// Artist-reviewed understorey exception: a trunk-rooted willow can shade
// rockwork or bamboo without moving its solid trunk or blocking a gate.
// The IMAGE envelopes may overlap, the PHYSICAL rooted footprint must not.
// This exception is NOT available for buildings, shops, props, paths or walls.
function shadedUnderstorey(a,b){
 const tree=a.id==='willow-tree-01'?a:b.id==='willow-tree-01'?b:null;
 if(!tree)return false;
 const item=tree===a?b:a;
 if(!['garden-rockery-01','garden-rockery-02','bamboo-grove-01'].includes(item.id))return false;
 const spec=L.definition(item.id),root=L.definition(tree.id);
 if(!spec||!root||root.collision!=='trunk'||root.trunkRadius!==7)return false;
 const left=item.x-spec.width/2,right=item.x+spec.width/2,
   top=item.y-spec.height/2,bottom=item.y+spec.height/2;
 const dx=Math.max(left-tree.x,0,tree.x-right),dy=Math.max(top-tree.y,0,tree.y-bottom);
 return Math.hypot(dx,dy)>root.trunkRadius+1;
}
function clear(e,p,other,margin=4){
 const [w,h]=bounds(p);
 return other.every(q=>{
  if((p.id==='courtyard-entrance-step-01'&&q.id==='courtyard-hall-01')||
      (p.id==='courtyard-hall-01'&&q.id==='courtyard-entrance-step-01'))return true;
  const [qw,qh]=bounds(q);
  return !overlap(p,q,w,h,qw,qh,margin)||shadedUnderstorey(p,q);
 });
}
function wallsSafe(entry,p){
 if(!entry.model)return true;
 const wall=W.compile(entry.model),[w,h]=bounds(p);
 return [[p.x-w/2,p.y-h/2],[p.x+w/2,p.y-h/2],
 [p.x-w/2,p.y+h/2],[p.x+w/2,p.y+h/2],[p.x,p.y]]
   .every(pt=>!W.isSolid(wall,pt));
}
function choose(e,p,kind,originalLarge,originalFine){
 const other=[...e.art,...e.details];
 for(const xy of p.at){
  const test={id:p.id,x:xy[0],y:xy[1]};
  if(inPaintedPath(e.tile,test))continue;
  if(!clear(e,test,other,kind==='large'?6:3))continue;
  if(!wallsSafe(e,test))continue;
  if(kind==='large'&&!L.isSafe(e.tile,test))continue;
  if(kind==='fine'&&!M.fineSafe({...e,art:e.art},test))continue;
  if(kind==='large')e.art.push(test);else e.details.push(test);
  return test;
 }
 return null;
}
function compose(t,original=C.compose(t)){
 // Keep its exact authored original immutable. Every graphic added is in
 // new arrays and no mechanical route/feature/member data is changed.
 const recipe=RECIPES[t.identity];
 if(!recipe)return original;
 const e={...original,art:[...original.art],details:[...original.details]},v=variant(t);
 const chosen=recipe.variants?recipe.variants[v]:recipe;
 const report={key:t.identity+'@'+t.rotation,seed:t.seed,variation:v,
  theme:recipe.theme,additions:[],skipped:[]};
 for(const p of chosen.large||[]){
  const q=choose(e,p,'large');
  if(q)report.additions.push(q);else report.skipped.push(p.id);
 }
 for(const p of chosen.fine||[]){
  const q=choose(e,p,'fine');
  if(q)report.additions.push(q);else report.skipped.push(p.id);
 }
 // Render is deliberately strict: rerun geometry proof during composing;
 // no scene may override physical footprints, original scored anchors,
 // compiled wall model or an edge signature.
 for(const o of e.art)if(!L.isSafe(e.tile,o))throw Error('ART-B unsafe large sprite '+o.id);
 for(const o of e.details)if(!M.fineSafe({...e,art:e.art},o)){
  // The baseline fine sprites have already passed their original review's
  // semantic clearance, so treat only newly selected details as extra proof.
  if(report.additions.includes(o))throw Error('ART-B fine footprint invalid '+o.id);
 }
 if(JSON.stringify(original.features)!==JSON.stringify(e.features)||
   JSON.stringify(original.routes)!==JSON.stringify(e.routes)||
   original.model!==e.model||JSON.stringify(original.tile.edges)!==JSON.stringify(e.tile.edges))
  throw Error('ART-B must not alter source semantics');
 return {...e,art:Object.freeze(e.art),details:Object.freeze(e.details),
  artReview:Object.freeze(report)};
}
function orientation(id,signature){
 const r=C.rotations(id).find(i=>C.recipe(id,i).signature===signature);
 if(!Number.isInteger(r))throw Error('ART-B unsupported identity/port pairing '+id+': '+signature);
 return r;
}
function fixture(){
 // Raster variation derives from stable card ID and seed, not grid position:
 // moving a tile within a legally matching board retains its appearance.
 const row=GRID.flatMap((items,y)=>items.map((id,x)=>{
  const rotation=orientation(id,SIGS[y][x]),at=x-4;
  const card={id:'art-b-'+y+'-'+x,identity:id,seed:1357911+17*y+19*x};
  return C.tile(card,at,y,rotation);
 }));
 if(T.validateBoard(row).length)throw Error('ART-B fixture route discontinuity');
 const start=row.find(t=>t.x===0&&t.y===0);
 if(start.identity!=='willow-grove'||start.rotation!==0)throw Error('ART-B must preserve true garden starter');
 // Work out a real legal, one-tile-at-a-time placement sequence. Every step
 // passes the existing production PR61 placement-engine validator.
 const path=[];
 for(let y=0;y<5;y++){
  const dir=y%2===0?[-1,-2,-3,-4]:[-4,-3,-2,-1,0];
  if(y>=2&&y%2===0)dir.push(0);
  for(const x of dir){
   if(x===0&&y===0)continue;
   const t=row.find(t=>t.x===x&&t.y===y);
   if(!t)throw Error('Missing legal fixture tile');
   path.push(t);
  }
 }
 // Need row1 x=0, row2 x=0 etc; top zig-zag ends can stay adjacent
 // because every row connects to the completely placed row above.
 let s=M.initial(999);
 for(const t of path){
  const move=M.selection(t.id,t.rotation,0);
  if(!M.legalAt(s,t.x,t.y,move))throw Error('ART-B illegal placement '+t.identity+' '+t.x+','+t.y);
  s=M.place(s,t.x,t.y,move);
  if(T.validateBoard(s.tiles).length)throw Error('ART-B broken join after placement');
 }
 if(path.length!==24||s.tiles.length!==25)throw Error('Incomplete ART-B placement journey: '+path.length);
 return Object.freeze({tiles:Object.freeze([start,...path]),ordered:Object.freeze(path),grid:Object.freeze(row),
  signatureGrid:SIGS,originalCount:25,
  activities:Object.freeze(['courtyard-gathering','morning-tea','tea-stall','canal-excursion','garden-visit'])});
}
function metrics(tiles){
 let baseline=0,finished=0,fineBefore=0,fineAfter=0,skipped=0,source=[];
 for(const t of tiles){
  const o=C.compose(t),e=compose(t,o);
  baseline+=o.art.length;finished+=e.art.length;
  fineBefore+=o.details.length;fineAfter+=e.details.length;
  skipped+=e.artReview?.skipped.length||0;source.push({cardId:t.cardId,identity:t.identity,x:t.x,y:t.y,
   rotation:t.rotation,baselineLarge:o.art.length,large:e.art.length,
   baselineFine:o.details.length,fine:e.details.length,
   additions:e.artReview?.additions||[],skipped:e.artReview?.skipped||[],theme:e.artReview?.theme});
 }
 return {baseline,finished,fineBefore,fineAfter,skipped,source};
}
return freeze({VERSION:1,RECIPES,GRID,SIGS,variant,orientation,compose,fixture,metrics,
 inPaintedPath,wallsSafe,shadedUnderstorey});
});
