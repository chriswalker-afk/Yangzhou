/* PR62: stable semantic catalogue, compass-upright recipes, no scoring. */
(function(root,factory){
 const n=typeof module!=='undefined'&&module.exports;
 const api=factory(...(n?[require('../../tile-topology.js'),require('./base-geometry.js'),require('./all-layer2-review.js'),require('./layer3-fine-details.js'),require('./wall-geometry.js'),require('./layer2-placements.js'),require('./sandbox-model.js')]:[root.YangzhouTileTopology,root.YangzhouV3Geometry,root.YangzhouV3AllLayer2Review,root.YangzhouV3FineDetails,root.YangzhouV3WallGeometry,root.YangzhouV3Layer2,root.YangzhouV3Sandbox]));
 if(n)module.exports=api;if(root)root.YangzhouV3Catalogue=api;
})(typeof window!=='undefined'?window:null,function(T,G,L,F,W,P,M){
'use strict';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const archetypes=new Map(T.archetypes.map(a=>[a.id,a]));
const review=L.plan(),fine=F.plan(review,G,L,W);
const byRole=new Map();
review.tiles.forEach((e,i)=>{if(!byRole.has(e.tile.role))byRole.set(e.tile.role,{role:e.tile.role,signature:e.tile.edges.join(''),art:e.art,model:e.model,details:fine.tiles[i].art});});
const Ftr=(id,type,x,y,extra={})=>({id,type,x,y,access:null,...extra});
const object=(id,x,y)=>({id,x,y});
const authored=(id,name,category,archetype,role,features,notes)=>{
 const r=byRole.get(role);if(!r)throw Error('Missing authored recipe '+role);
 const rotation=[0,1,2,3].find(i=>T.rotateEdges(archetypes.get(archetype).edges,i).join('')===r.signature);
 if(rotation===undefined)throw Error('Incompatible authored recipe '+role);
 return {id,name,category,archetype,notes,orientations:{[rotation]:{...r,features}}};
};
const routeOnly=(id,name,category,archetype,asset)=>{
 const orientations={},seen=new Set();
 for(let r=0;r<4;r++){
  const edges=T.rotateEdges(archetypes.get(archetype).edges,r),signature=edges.join('');
  if(seen.has(signature))continue;seen.add(signature);
  const tile={x:0,y:0,edges,role:id,seed:1};
  const d=L.definition(asset),paths=G.compile(edges).paths;
  // Fixed compass-upright anchor per orientation. No coordinate/seed-based
  // substitution and no rotation of art; conservative full sprite clearance.
  let p=null;
  for(const y of [38,182,70,150,110])for(const x of [38,182,70,150,110]){
   const q=object(asset,x,y);
   if(!p&&L.isSafe(tile,q)&&paths.every(v=>P.minRouteDistance([x,y],v)>=v.width/2+Math.hypot(d.width,d.height)/2+6))p=q;
  }
  // Some junction geometries are too crowded; a route-only identity makes
  // no claim about optional landscaping, but its exact recipe is fixed.
  orientations[r]={role:id,signature,art:p?[p]:[],model:null,details:[],features:[]};
 }
 return {id,name,category,archetype,notes:'Connected route; decorative landscape only, no destination or enclosure claim.',orientations};
};
const list=[
 authored('willow-grove','Willow grove','garden','garden-grove','willow-garden',[Ftr('grove','garden',110,109,{boundary:'open',eligibility:'not-enclosed'})],'Open willow garden; not a closed scoring garden.'),
 authored('rock-garden','Rock garden','garden','garden-grove','rockery-two',[Ftr('garden','garden',110,110,{boundary:'open',eligibility:'not-enclosed'})],'Open rockery, no perimeter claim.'),
 authored('pavilion-garden','Pavilion garden','garden','garden-grove','pavilion-garden',[Ftr('pavilion','pavilion',110,103,{views:['garden'],eligibility:'street-access-pending'}),Ftr('garden','garden',110,150,{boundary:'open'})],'Pavilion present; no connected street on this tile.'),
 authored('plum-garden','Plum blossom garden','garden','garden-grove','plum-garden',[Ftr('garden','garden',110,112,{boundary:'open'})],'Open garden with plum blossom.'),
 authored('courtyard-hall','Courtyard hall','residential','garden-grove','hall-step',[Ftr('hall','hall',110,109),Ftr('compound','courtyard',110,110,{boundary:'walled-local',eligibility:'street-access-pending'}),Ftr('gate','gate',110,174,{eligibility:'street-access-pending'})],'Real local enclosure and threshold, not street-connected.'),
 authored('small-residence','Small residence','residential','garden-grove','small-residence',[Ftr('house','residence',110,107),Ftr('compound','courtyard',110,110,{boundary:'walled-local',eligibility:'street-access-pending'})],'Local enclosure; future access link required.'),
 authored('courtyard-wing','Courtyard wing','residential','garden-grove','courtyard-wing',[Ftr('wing','residence',110,110,{eligibility:'not-enclosed'})],'Standalone wing; no complete compound claim.'),
 authored('tea-street','Teahouse street','commercial','street-straight','tea-house',[Ftr('tea','teahouse',110,52,{amenities:['tea'],eligibility:'street-access-pending'})],'Teahouse fronts an east–west street. No drawn connector yet; access not certified.'),
 authored('shop-street','Shopfront street','commercial','street-straight','shopfront',[Ftr('shop','shop',110,52,{eligibility:'street-access-pending'})],'Shopfront facing east–west street; no food amenity assumed.'),
 routeOnly('quiet-street','Quiet paved street','street','street-straight','garden-rockery-01'),
 routeOnly('street-corner','Paved street corner','street','street-bend','garden-rockery-01'),
 routeOnly('crossroads','Paved crossroads','street','market-cross','garden-rockery-01'),
 authored('north-landing','North-bank landing','waterside','canal-straight','landing-original',[Ftr('landing','landing',110,70,{access:{route:'water',anchor:[110,70]},eligibility:'water-landing-candidate'})],'Original landing reaches the north canal edge; no pier or street access claim.'),
 authored('south-landing','South-bank landing','waterside','canal-straight','south-bank-landing',[Ftr('landing','landing',110,183.5,{eligibility:'water-access-pending'})],'South-bank structure stops on dry land; no navigable access certified.'),
 authored('waterside-pavilion','Waterside pavilion','waterside','canal-straight','waterside-pavilion',[Ftr('pavilion','pavilion',110,35,{views:['water'],eligibility:'street-access-pending'})],'Water view; no street access.'),
 routeOnly('quiet-canal','Quiet canal','waterside','canal-straight','garden-rockery-01'),
 routeOnly('canal-bend','Willow-bank canal bend','waterside','canal-bend','garden-rockery-01'),
 authored('stone-bridge','Stone footbridge','bridge','stone-bridge','bridge',[Ftr('bridge','scenic-bridge',110,110,{access:{route:'street',anchor:[110,110]},waterPassage:true})],'Painted east–west bridge only. Street and water remain distinct.'),
 routeOnly('canal-junction','Canal junction','waterside','canal-junction','garden-rockery-01')
];
const map=new Map(list.map(c=>[c.id,freeze(c)]));
if(map.size!==list.length)throw Error('Duplicate identity');
function get(id){const c=map.get(id);if(!c)throw Error('Unknown catalogue identity '+id);return c;}
function rotations(id){return Object.keys(get(id).orientations).map(Number);}
function recipe(id,r){const c=get(id),v=c.orientations[r];if(!Number.isInteger(r)||!v)throw Error('Unsupported artwork orientation');return v;}
function routes(id,r){const v=recipe(id,r),edges=v.signature.split('');return ['S','W'].map(type=>({id:type==='S'?'street':'water',type,ports:edges.flatMap((e,i)=>e===type?[i]:[])})).filter(g=>g.ports.length);}
function tile(card,x,y,r){
 const c=get(card.identity),v=recipe(c.id,r),t=M.tileAt(x,y,M.selection(c.archetype,r,card.seed),0);
 if(t.edges.join('')!==v.signature)throw Error('Recipe signature mismatch');
 return freeze({...t,seed:card.seed,identity:c.id,cardId:card.id});
}
function compose(t){
 const c=get(t.identity),r=recipe(c.id,t.rotation);
 if(t.edges.join('')!==r.signature||t.id!==c.archetype)throw Error('Wrong identity geometry');
 const local={...t,role:r.role},art=r.art,model=r.model,audit=model?W.audit(model,local):null;
 if(audit&&!audit.valid||art.some(p=>!L.isSafe(local,p)))throw Error('Catalogue unsafe art '+c.id);
 const e={tile:local,art,model,audit};
 const details=r.details.filter(p=>M.fineSafe(e,p));
 return {...e,details,bridgeGap:false,features:r.features,routes:routes(c.id,t.rotation)};
}
function audit(){
 let orientations=0;
 for(const c of list)for(const r of rotations(c.id)){
  const a=tile({id:'audit',identity:c.id,seed:1},0,0,r),e=compose(a);
  if(e.bridgeGap||e.art.some(p=>!L.definition(p.id)))throw Error('Unsupported asset');
  const ids=new Set();
  for(const f of e.features){
   if(ids.has(f.id)||!Number.isFinite(f.x)||!Number.isFinite(f.y)||f.x<0||f.y<0||f.x>220||f.y>220)throw Error('Invalid feature '+c.id);
   ids.add(f.id);
   if(f.access){
    const rt=e.routes.find(q=>q.id===f.access.route),paths=G.compile(a.edges).paths;
    if(!rt||!paths.some(p=>p.type===rt.type&&P.minRouteDistance(f.access.anchor,p)<=p.width/2))throw Error('Invalid access '+c.id);
   }
  }
  const ports=e.routes.flatMap(g=>g.ports);if(new Set(ports).size!==ports.length||a.edges.some((v,i)=>v!=='L'&&!ports.includes(i)))throw Error('Route partition');
  orientations++;
 }
 return {identities:list.length,orientations};
}
return freeze({list,get,rotations,recipe,routes,tile,compose,audit});
});