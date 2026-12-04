/* PR61: deterministic sandbox state and tile-owned composition. No V2 changes. */
(function(root,factory){
 const n=typeof module!=='undefined'&&module.exports;
 const api=factory(n?require('../../tile-topology.js'):root.YangzhouTileTopology,
 n?require('./base-geometry.js'):root.YangzhouV3Geometry,
 n?require('./all-layer2-review.js'):root.YangzhouV3AllLayer2Review,
 n?require('./layer3-fine-details.js'):root.YangzhouV3FineDetails,
 n?require('./wall-geometry.js'):root.YangzhouV3WallGeometry,
 n?require('./layer2-placements.js'):root.YangzhouV3Layer2);
 if(n)module.exports=api;if(root)root.YangzhouV3Sandbox=api;
})(typeof window!=='undefined'?window:null,function(top,geo,large,fine,walls,placement){
 'use strict';
 const SIZE=220,MAX=250,LIMIT=1000,VERSION=1;
 const byId=new Map(top.archetypes.map(a=>[a.id,a]));
 const key=(x,y)=>x+','+y;
 const uint=v=>Number.isInteger(v)&&v>=0&&v<=4294967295;
 const coord=v=>Number.isInteger(v)&&Math.abs(v)<=LIMIT;
 const hash=fine.hash;
 function selection(id,rotation=0,variant=0){
  if(!byId.has(id)||!Number.isInteger(rotation)||rotation<0||rotation>3||!uint(variant))throw Error('Invalid tile selection');
  return {id,rotation,variant};
 }
 function tileAt(x,y,choice,worldSeed){
  if(!coord(x)||!coord(y)||!uint(worldSeed))throw Error('Invalid tile position or seed');
  const s=selection(choice.id,choice.rotation,choice.variant);
  const edges=top.rotateEdges(byId.get(s.id).edges,s.rotation);
  return Object.freeze({x,y,...s,edges:Object.freeze(edges),
    seed:hash(worldSeed,[x,y,s.id,s.rotation,s.variant].join(':'))});
 }
 function initial(worldSeed=20261118){
  if(!uint(worldSeed))throw Error('Invalid world seed');
  return {worldSeed,tiles:[tileAt(0,0,selection('garden-grove'),worldSeed)]};
 }
 function index(state){return new Map(state.tiles.map(t=>[key(t.x,t.y),t]));}
 function legalAt(state,x,y,choice,lookup=index(state)){
  if(!coord(x)||!coord(y)||lookup.has(key(x,y))||state.tiles.length>=MAX)return false;
  const t=tileAt(x,y,choice,state.worldSeed);
  let adjacent=false;
  for(let i=0;i<4;i++){
   const [dx,dy]=top.directions[i],n=lookup.get(key(x+dx,y+dy));
   if(!n)continue;
   adjacent=true;if(t.edges[i]!==n.edges[(i+2)%4])return false;
  }
  return adjacent;
 }
 function frontier(state){
  const lookup=index(state),out=new Map();
  for(const t of state.tiles)for(const [dx,dy] of top.directions){
   const x=t.x+dx,y=t.y+dy,k=key(x,y);
   if(coord(x)&&coord(y)&&!lookup.has(k))out.set(k,{x,y});
  }
  return [...out.values()].sort((a,b)=>a.y-b.y||a.x-b.x);
 }
 function legalPositions(state,choice){const lookup=index(state);return frontier(state).filter(p=>legalAt(state,p.x,p.y,choice,lookup));}
 function place(state,x,y,choice){
  if(!legalAt(state,x,y,choice))throw Error('Illegal tile placement');
  return {worldSeed:state.worldSeed,tiles:[...state.tiles,tileAt(x,y,choice,state.worldSeed)]};
 }
 function undo(state){return state.tiles.length>1?{worldSeed:state.worldSeed,tiles:state.tiles.slice(0,-1)}:state;}
 function serialise(state){return JSON.stringify({version:VERSION,worldSeed:state.worldSeed,tiles:state.tiles.map(({x,y,id,rotation,variant})=>({x,y,id,rotation,variant}))});}
 function restore(raw){
  if(typeof raw!=='string'||raw.length>100000)throw Error('Invalid or oversized save');
  const s=JSON.parse(raw);
  if(!s||s.version!==VERSION||!uint(s.worldSeed)||!Array.isArray(s.tiles)||!s.tiles.length||s.tiles.length>MAX)throw Error('Unsupported save');
  // Replay from the exact starter, checking every join, occupancy and adjacency.
  const first=s.tiles[0];
  if(!first||first.x!==0||first.y!==0||first.id!=='garden-grove'||first.rotation!==0||first.variant!==0)throw Error('Invalid starter');
  let state=initial(s.worldSeed);
  for(const t of s.tiles.slice(1)){
   if(!t||!coord(t.x)||!coord(t.y)||!uint(t.variant)||!Number.isInteger(t.rotation))throw Error('Malformed tile');
   state=place(state,t.x,t.y,selection(t.id,t.rotation,t.variant));
  }
  return state;
 }
 // Reuse the verified authored compositions as tile-local recipes, not a board
 // image or a fixed layout. Never rotate a painted asset to manufacture art.
 const review=large.plan(),detailReview=fine.plan(review,geo,large,walls);
 const recipes=new Map();
 for(let i=0;i<review.tiles.length;i++){
  const entry=review.tiles[i],sig=entry.tile.edges.join('');
  if(!recipes.has(sig))recipes.set(sig,[]);
  const options=recipes.get(sig);
  if(!options.some(v=>v.role===entry.tile.role))
   options.push({role:entry.tile.role,art:entry.art,model:entry.model,fine:detailReview.tiles[i].art});
 }
 const genericIds=['garden-rockery-01','garden-rockery-02','bamboo-grove-01','willow-tree-01','garden-pavilion-01'];
 const overlap=(a,b,da,db,pad=6)=>Math.abs(a.x-b.x)<(da.width+db.width)/2+pad&&Math.abs(a.y-b.y)<(da.height+db.height)/2+pad;
 const shuffle=(xs,seed,tag)=>xs.map((v,i)=>({v,i,h:hash(seed,tag+':'+i)})).sort((a,b)=>a.h-b.h||a.i-b.i).map(a=>a.v);
 const anchors=[];
 for(const y of [35,52,76,110,144,168,185])for(const x of [35,52,76,110,144,168,185])anchors.push({x,y});
 function generic(tile,art,limit){
  for(const id of shuffle(genericIds,tile.seed,'objects')){
   if(art.length>=limit)break;
   if(art.some(p=>p.id===id))continue;
   const d=large.definition(id);
   for(const a of shuffle(anchors,tile.seed,id)){
    const p={id,...a};
    // Stricter than the tree trunk exception: protect the full sprite from
    // dynamic route masks; authored exceptions stay in the reviewed recipes.
    if(!large.isSafe(tile,p)||geo.compile(tile.edges).paths.some(r=>
       placement.minRouteDistance([p.x,p.y],r)<r.width/2+Math.hypot(d.width,d.height)/2+6))continue;
    if(art.some(q=>overlap(p,q,d,large.definition(q.id))))continue;
    art.push(p);break;
   }
  }
 }
 function bankSafe(tile,p){
  const spec=fine.ASSETS[p.id],paths=geo.compile(tile.edges).paths;
  if(spec.family==='waterfront')return paths.some(r=>r.type==='W'&&fine.distRoute(p,r)<=r.width/2+Math.hypot(spec.width,spec.height)/2+23);
  return true;
 }
 function fineSafe(entry,p){return fine.safe(entry,p,geo,large,walls)&&bankSafe(entry.tile,p);}
 function compose(t){
  const sig=t.edges.join(''),options=recipes.get(sig)||[];
  const recipe=options.length?options[t.seed%options.length]:null;
  const bridge=geo.compile(t.edges).bridge;
  const role=bridge?'bridge':recipe?.role||(t.edges.includes('W')?'canal-garden':t.edges.includes('S')?'street-garden':'open-garden');
  const tile={...t,role};
  const art=recipe?[...recipe.art]:[],model=recipe?.model||null;
  const audit=model?walls.audit(model,tile):null;
  if(audit&&!audit.valid)throw Error('Invalid sandbox enclosure');
  // A matching recipe is exact; fallback landscape only in unoccupied land.
  // On an unpainted crossing use explicit diagnostic geometry, not fake art.
  if(!model&&!bridge&&(!art.length||!recipe))generic(tile,art,1+(tile.seed%2));
  if(art.some(p=>!large.isSafe(tile,p)))throw Error('Unsafe large asset');
  const entry={tile,art,model,audit};
  const details=[];
  if(!bridge){
   const add=p=>{
    const d=fine.ASSETS[p.id];
    if(details.some(q=>overlap(p,q,d,fine.ASSETS[q.id],3))||!fineSafe(entry,p))return false;
    details.push(p);return true;
   };
   for(const p of recipe?.fine||[])add({...p});
   if(!model&&details.length<2){
    const pool=fine.IDS.filter(id=>{
     const family=fine.ASSETS[id].family;
     return family==='garden'||(family==='willow'&&art.some(p=>p.id==='willow-tree-01'))||
      (family==='plum'&&art.some(p=>p.id==='plum-blossom-tree-01'))||
      ((family==='water'||family==='waterfront')&&tile.edges.includes('W'));
    });
    for(const id of shuffle(pool,tile.seed,'details')){
     if(details.length>=2)break;
     if(details.some(p=>p.id===id))continue;
     for(const a of shuffle(anchors,tile.seed,id))if(add({id,...a}))break;
    }
   }
  }
  return {...entry,details,bridgeGap:bridge&&!art.some(p=>p.id==='stone-bridge-parapets-01')};
 }
 return Object.freeze({SIZE,MAX,LIMIT,VERSION,selection,tileAt,initial,index,frontier,legalAt,legalPositions,place,undo,serialise,restore,compose,fineSafe,key});
});