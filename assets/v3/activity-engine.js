/* PR64: auditable graph and scoring-rule mathematics. No fabricated live activities. */
(function(root,factory){
 const n=typeof module!=='undefined'&&module.exports;
 const api=factory(n?require('../../tile-topology.js'):root.YangzhouTileTopology,n?require('./tile-catalogue.js'):root.YangzhouV3Catalogue,n?require('./tea-access.js'):root.YangzhouV3TeaAccess,n?require('./landmark-access.js'):root.YangzhouV3LandmarkAccess,n?require('./final-access.js'):root.YangzhouV3FinalAccess);
 if(n)module.exports=api;else root.YangzhouV3Activities=api;
})(typeof window!=='undefined'?window:null,function(T,C,Tea,Landmark,Final){
'use strict';
const DIR=T.directions;
const TYPES=Object.freeze(['morning-tea','tea-stall','canal-excursion','garden-visit','courtyard-gathering','leisurely-stroll','scenic-visit']);
function requireThat(value,message){if(!value)throw Error(message);}
const coord=t=>t.x+','+t.y;
const node=(type,t)=>type+':'+coord(t);
const cmp=(a,b)=>a.localeCompare(b);
const integer=(x,min=0)=>Number.isSafeInteger(x)&&x>=min;
function graph(tiles){
 requireThat(Array.isArray(tiles)&&tiles.length>0&&tiles.length<=250,'Invalid board');
 const byPos=new Map(),nodes=new Map(),edges=new Map(),routes=new Map(),placementOrder=new Map();
 for(const tile of tiles){
  requireThat(tile&&Number.isInteger(tile.x)&&Number.isInteger(tile.y)&&Math.abs(tile.x)<=1000&&Math.abs(tile.y)<=1000,'Invalid coordinates');
  const k=coord(tile);requireThat(!byPos.has(k),'Duplicate tile');
  const expected=C.tile({id:tile.cardId,identity:tile.identity,seed:tile.seed},tile.x,tile.y,tile.rotation);
  requireThat(expected.edges.join('')===tile.edges.join(''),'Unverified tile topology');
  placementOrder.set(k,placementOrder.size);byPos.set(k,tile);
  const r=C.routes(tile.identity,tile.rotation);
  routes.set(k,r);
  for(const route of r){
   const id=node(route.type,tile);requireThat(!nodes.has(id),'Duplicate transport node');
   nodes.set(id,{id,type:route.type,x:tile.x,y:tile.y,ports:route.ports.slice().sort()});
   edges.set(id,new Set());
  }
 }
 for(const [k,tile] of byPos)for(let i=0;i<4;i++){
  const [dx,dy]=DIR[i],neighbor=byPos.get((tile.x+dx)+','+(tile.y+dy));
  if(!neighbor)continue;
  requireThat(tile.edges[i]===neighbor.edges[(i+2)%4],'Unmatched edge');
  const type=tile.edges[i];if(type==='L')continue;
  requireThat(type==='S'||type==='W','Unknown route');
  const a=node(type,tile),b=node(type,neighbor);
  requireThat(nodes.get(a)?.ports.includes(i)&&nodes.get(b)?.ports.includes((i+2)%4),'Uncertified internal route');
  edges.get(a).add(b);edges.get(b).add(a);
 }
 const components=[],belong=new Map(),visited=new Set();
 for(const id of [...nodes.keys()].sort(cmp)){
  if(visited.has(id))continue;
  const queue=[id];visited.add(id);
  for(let i=0;i<queue.length;i++)for(const adjacent of [...edges.get(queue[i])].sort(cmp)){
   if(!visited.has(adjacent)){visited.add(adjacent);queue.push(adjacent);}
  }
  const members=queue.sort(cmp),type=nodes.get(id).type;
  // Oldest persistent port-bearing tile determines component ID; growing
  // toward negative map coordinates never silently renames an owner.
  const anchor=[...members].sort((a,b)=>placementOrder.get(a.slice(2))-placementOrder.get(b.slice(2))||cmp(a,b))[0];
  const component={id:'component:'+anchor,type,nodes:members};
  components.push(component);for(const member of members)belong.set(member,component.id);
 }
 return {nodes,edges,byPos,routes,components,belong};
}
function transitions(beforeTiles,afterTiles){
 const before=graph(beforeTiles),after=graph(afterTiles);
 const changes=[];
 for(const component of after.components){
  const parents=[...new Set(component.nodes.map(n=>before.belong.get(n)).filter(Boolean))].sort(cmp);
  changes.push({id:component.id,type:component.type,previous:parents,merged:parents.length>1,extended:component.nodes.some(n=>!before.nodes.has(n))});
 }
 return changes.sort((a,b)=>cmp(a.id,b.id));
}
function shortest(g,type,from,to){
 requireThat(type==='S'||type==='W','Invalid route kind');
 const start=type+':'+from,end=type+':'+to;
 if(!g.nodes.has(start)||!g.nodes.has(end)||start===end)return null;
 const seen=new Set([start]),pending=[[start]];
 while(pending.length){
  const path=pending.shift(),last=path[path.length-1];
  if(last===end)return path.map(p=>p.slice(2));
  for(const next of [...g.edges.get(last)].sort(cmp))if(!seen.has(next)){seen.add(next);pending.push([...path,next]);}
 }
 return null;
}
function audit(){
 const catalogue=C.audit(),unverified=[],possibleTransport=[];
 for(const entry of C.list)for(const rotation of C.rotations(entry.id)){
  const recipe=C.recipe(entry.id,rotation);
  for(const f of recipe.features){
   const reason=f.eligibility||(f.type==='scenic-bridge'?'scenic-bonus-only':f.access?'endpoint-or-rule-proof-incomplete':'no-certified-access-or-perimeter');
   unverified.push({identity:entry.id,rotation,feature:f.id,reason});
  }
  possibleTransport.push({identity:entry.id,rotation,ports:C.routes(entry.id,rotation).map(x=>({type:x.type,ports:x.ports}))});
 }
 const teahouse=C.tile({id:'tea-access-audit',identity:'tea-street',seed:1},0,0,C.rotations('tea-street')[0]);
 return {identities:catalogue.identities,orientations:catalogue.orientations,featureAnchors:unverified.length,unverified,possibleTransport,
 productionClaimable:Tea.pathway(teahouse)?7:0,certifiedAccess:['tea-to-street-v1','teahouse-stroll-v1','courtyard-gate-to-street-v1','pavilion-garden-to-street-v1','painted-tea-stall-v1','real-fenced-garden-v1','pier-to-landing-v1']};
}
// A visible, geometry-audited 12x13 passage from the existing teahouse
// frontage to the 44-unit street is painted ONLY in the scoring study.
// No other incomplete route, wall or decorative object is promoted to access.
function morningTea(board,center){
 const access=Tea.pathway(center);
 if(!access)return null;
 const byPos=new Map(board.tiles.map(t=>[coord(t),t])),ring=[];
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
  if(!dx&&!dy)continue;
  const t=byPos.get((center.x+dx)+','+(center.y+dy));if(t)ring.push(t);
 }
 const amenities=new Set();
 for(const tile of ring)for(const f of C.recipe(tile.identity,tile.rotation).features)
  for(const amenity of (f.amenities||[]))amenities.add(amenity);
 const boardSize=board.tiles.length,id='tea:'+center.cardId;
 return {
  id,type:'morning-tea',members:[id],facts:{distinctAmenities:amenities.size,streetAccess:true,fullRing:ring.length===8},
  witness:{audited:true,boardSize,proof:'tea-to-street-v1',cardId:center.cardId,coords:[center.x,center.y],
   path:[access.entranceAt,access.roadAt]},
  verified:true,touchedByPlacement:false,eligible:true,claimed:false
 };
}
function teahouseStroll(board,a,b,g){
 if(!Tea.pathway(a)||!Tea.pathway(b)||a.cardId===b.cardId)return null;
 const [first,last]=[a,b].sort((x,y)=>cmp(x.cardId,y.cardId));
 const walk=shortest(g,'S',coord(first),coord(last));
 if(!walk||walk.length<3||new Set(walk).size!==walk.length)return null;
 const scenic=walk.some(p=>g.byPos.get(p)?.identity==='stone-bridge');
 const id='stroll:'+first.cardId+':'+last.cardId;
 return {
  id,type:'leisurely-stroll',members:[id],
  facts:{distinctPathTiles:walk.length,scenicBridge:scenic,distinctDestinations:true,continuousStreetRoute:true},
  witness:{audited:true,boardSize:board.tiles.length,proof:'teahouse-stroll-v1',endpointIds:[first.cardId,last.cardId],route:walk},
  verified:true,touchedByPlacement:false,eligible:true,claimed:false
 };
}
function certifiedLandmark(board,p){
 const id=(p.kind==='courtyard-gathering'?'courtyard:':'scenic:')+p.landCardId;
 return {id,type:p.kind,members:[id],
  facts:p.kind==='courtyard-gathering'?{compoundTiles:1,internalGarden:false,closedWall:true,streetLinkedGate:true}:
   {distinctViews:1,streetAccess:true,designatedView:true},
  witness:{audited:true,boardSize:board.tiles.length,proof:p.proof,landCardId:p.landCardId,
   streetCardId:p.streetCardId,routeEndpoints:p.routeEndpoints,gate:p.gate},
  verified:true,touchedByPlacement:false,eligible:true,claimed:false};
}
function certifiedStall(board,t){
 const art=Final.shop(t);if(!art)return null;
 const byPos=new Map(board.tiles.map(v=>[coord(v),v]));
 const neighbours=[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>byPos.get((t.x+dx)+','+(t.y+dy)));
 const foods=neighbours.filter(v=>v&&Final.shop(v)).length;
 const id='stall:'+t.cardId;
 return {id,type:'tea-stall',members:[id],
  facts:{foodNeighbors:foods,streetAccess:true,fourNeighbors:neighbours.every(Boolean)},
  witness:{audited:true,boardSize:board.tiles.length,proof:'painted-tea-stall-v1',
   cardId:t.cardId,booth:art.box,streetEdgeY:art.roadY,foodNeighborIds:neighbours.filter(v=>v&&Final.shop(v)).map(v=>v.cardId).sort()},
  verified:true,touchedByPlacement:false,eligible:true,claimed:false};
}
function certifiedGarden(board,pair){
 const id='garden:'+pair.landCardId;
 return {id,type:'garden-visit',members:[id],
  // This fence encloses exactly one isolated garden plot. No L-L transfer
  // is used to enlarge the component or silently award a pavilion bonus.
  facts:{gardenTiles:1,pavilionsOrPonds:0,connectedGarden:true,closedPerimeter:true},
  witness:{audited:true,boardSize:board.tiles.length,proof:'real-fenced-garden-v1',
   landCardId:pair.landCardId,streetCardId:pair.roadCardId,
   fence:pair.fence,gate:pair.gate,gateWidth:pair.gateWidth},
  verified:true,touchedByPlacement:false,eligible:true,claimed:false};
}
function certifiedBoat(board,pier,landing,network){
 if(!pier||!landing||pier.cardId===landing.cardId)return null;
 const route=shortest(network,'W',coord(pier),coord(landing));
 if(!route||route.length<3||new Set(route).size!==route.length)return null;
 const north=Final.dock(pier),south=Final.dock(landing);
 if(!north||!south||north.kind!=='pier'||south.kind!=='destination')return null;
 const bridges=route.filter(k=>network.byPos.get(k)?.identity==='stone-bridge');
 const id='excursion:'+pier.cardId+':'+landing.cardId;
 return {id,type:'canal-excursion',members:[id],
  facts:{distinctWaterTiles:route.length,scenicBridges:bridges.length,certifiedPier:true,
   distinctLanding:true,navigableRoute:true},
  witness:{audited:true,boardSize:board.tiles.length,proof:'pier-to-landing-v1',
   pierCardId:pier.cardId,landingCardId:landing.cardId,route,
   scenicBridgeIds:bridges.map(k=>network.byPos.get(k).cardId),
   pierRange:north.ramp,landingRange:south.ramp},
  verified:true,touchedByPlacement:false,eligible:true,claimed:false};
}
function production(session,action){
 if(!session||!session.base?.deck)return {eligible:[],completed:[],incomplete:[]};
 const board=session.base.deck,centers=board.tiles.filter(t=>t.identity==='tea-street'),last=session.base.lastPlacement;
 const list=centers.map(t=>morningTea(board,t)).filter(Boolean),network=graph(board.tiles);
 for(const t of board.tiles)if(t.identity==='shop-street'){
  const stall=certifiedStall(board,t);if(stall)list.push(stall);
 }
 for(const garden of Final.pairs(board.tiles).gardens)list.push(certifiedGarden(board,garden));
 const piers=board.tiles.filter(t=>t.identity==='north-landing');
 const landings=board.tiles.filter(t=>t.identity==='south-landing');
 for(const pier of piers)for(const landing of landings){
  const boat=certifiedBoat(board,pier,landing,network);if(boat)list.push(boat);
 }
 for(let i=0;i<centers.length;i++)for(let j=i+1;j<centers.length;j++){
  const stroll=teahouseStroll(board,centers[i],centers[j],network);if(stroll)list.push(stroll);
 }
 for(const pair of Landmark.pairs(board.tiles))list.push(certifiedLandmark(board,pair));
 const placed=t=>last&&Math.abs(t.x-last.x)<=1&&Math.abs(t.y-last.y)<=1;
 for(const a of list){
  if(a.type==='morning-tea'){
   const tile=centers.find(t=>t.cardId===a.witness.cardId);
   a.touchedByPlacement=!!placed(tile);
  }else if(a.type==='leisurely-stroll'){
   a.touchedByPlacement=!!last&&a.witness.route.includes(last.x+','+last.y);
  }else if(a.type==='tea-stall'){
   const t=board.tiles.find(t=>t.cardId===a.witness.cardId);
   a.touchedByPlacement=!!t&&!!last&&Math.abs(t.x-last.x)+Math.abs(t.y-last.y)<=1;
  }else if(a.type==='garden-visit'){
   a.touchedByPlacement=!!last&&[a.witness.landCardId,a.witness.streetCardId].includes(last.cardId);
  }else if(a.type==='canal-excursion'){
   a.touchedByPlacement=!!last&&a.witness.route.includes(last.x+','+last.y);
  }else{
   a.touchedByPlacement=!!last&&[a.witness.landCardId,a.witness.streetCardId].includes(last.cardId);
  }
 }
 return {
  eligible:list.filter(a=>a.touchedByPlacement),
  completed:list.filter(a=>a.type==='morning-tea'?a.facts.fullRing:a.type==='tea-stall'?a.facts.fourNeighbors:true),
  incomplete:board.history.length===board.deck.length?list.filter(a=>
    (a.type==='morning-tea'&&!a.facts.fullRing||a.type==='tea-stall'&&!a.facts.fourNeighbors)&&
    session.base.claims.some(c=>c.activityId===a.id)):[]
 };
}
function strictFacts(type,f){
 requireThat(TYPES.includes(type)&&f&&typeof f==='object'&&!Array.isArray(f),'Unsupported activity');
 const number=(name,min=0)=>{requireThat(integer(f[name],min),name+' must be an integer >= '+min);return f[name];};
 const bool=name=>{requireThat(typeof f[name]==='boolean',name+' must be verified');return f[name];};
 const valid=(...names)=>names.every(bool);
 let complete=false,base=0,minimum=false;
 switch(type){
 case 'morning-tea':{
  const amenities=number('distinctAmenities');
  requireThat(amenities<=8,'Invalid amenities');
  const access=bool('streetAccess'),ring=bool('fullRing');
  minimum=access;complete=access&&ring;base=10+Math.min(4,amenities);break;}
 case 'tea-stall':{
  const food=number('foodNeighbors');requireThat(food<=4,'Invalid food neighbors');
  const access=bool('streetAccess'),ring=bool('fourNeighbors');
  minimum=access;complete=access&&ring;base=4+2*Math.min(4,food);break;}
 case 'canal-excursion':{
  const tiles=number('distinctWaterTiles'),bridges=number('scenicBridges');
  requireThat(bridges<=tiles,'Impossible bridge count');
  const pier=bool('certifiedPier'),destination=bool('distinctLanding'),route=bool('navigableRoute');
  minimum=pier&&destination&&route&&tiles>=3;complete=minimum;
  base=5+tiles+2*bridges;break;}
 case 'garden-visit':{
  const tiles=number('gardenTiles',1),views=number('pavilionsOrPonds');
  const connected=bool('connectedGarden'),enclosure=bool('closedPerimeter');
  requireThat(views<=tiles*4,'Impossible garden anchors');
  minimum=connected;complete=connected&&enclosure;base=3*tiles+2*views;break;}
 case 'courtyard-gathering':{
  const tiles=number('compoundTiles',1),garden=bool('internalGarden'),wall=bool('closedWall'),gate=bool('streetLinkedGate');
  minimum=gate;complete=wall&&gate;base=2*tiles+(garden?3:0);break;}
 case 'leisurely-stroll':{
  const tiles=number('distinctPathTiles'),bridge=bool('scenicBridge'),dest=bool('distinctDestinations'),route=bool('continuousStreetRoute');
  minimum=dest&&route&&tiles>=3;complete=minimum;base=4+tiles+(bridge?2:0);break;}
 case 'scenic-visit':{
  const views=number('distinctViews'),accessible=bool('streetAccess'),view=bool('designatedView');
  minimum=accessible&&view&&views>0;complete=minimum;base=Math.min(12,6+2*views);break;}
 }
 requireThat(Number.isSafeInteger(base),'Score overflow');
 return {type,complete,minimum,base,points:complete?base:minimum?Math.floor(base/2):0};
}
function evidence(activity,board){
 requireThat(activity&&typeof activity.id==='string'&&/^[a-zA-Z0-9:_,.-]{1,96}$/.test(activity.id),'Invalid activity ID');
 requireThat(TYPES.includes(activity.type),'Invalid activity type');
 requireThat(Array.isArray(activity.members)&&activity.members.length>0&&activity.members.length<=20&&new Set(activity.members).size===activity.members.length,'Invalid activity members');
 requireThat(activity.members.every(id=>typeof id==='string'&&/^[a-zA-Z0-9:_,.-]{1,96}$/.test(id)),'Invalid member ID');
 const result=strictFacts(activity.type,activity.facts);
 // Source must explicitly certify geometry; production generates no such proofs.
 requireThat(activity.verified===true&&activity.witness&&activity.witness.audited===true&&activity.witness.boardSize===board.tiles.length,'Unverified geometry witness');
 if(activity.witness.proof==='painted-tea-stall-v1'){
  const t=board.tiles.find(t=>t.cardId===activity.witness.cardId);
  const expected=t?certifiedStall(board,t):null;
  requireThat(expected&&activity.type===expected.type&&
   JSON.stringify(expected.facts)===JSON.stringify(activity.facts)&&
   JSON.stringify(expected.witness)===JSON.stringify(activity.witness)&&
   JSON.stringify(expected.members)===JSON.stringify(activity.members),'Invalid painted stall proof');
 }
 if(activity.witness.proof==='real-fenced-garden-v1'){
  const land=board.tiles.find(t=>t.cardId===activity.witness.landCardId);
  const road=board.tiles.find(t=>t.cardId===activity.witness.streetCardId);
  const p=Final.garden(land,road),expected=p?certifiedGarden(board,p):null;
  requireThat(expected&&activity.type===expected.type&&
   JSON.stringify(expected.facts)===JSON.stringify(activity.facts)&&
   JSON.stringify(expected.witness)===JSON.stringify(activity.witness)&&
   JSON.stringify(expected.members)===JSON.stringify(activity.members),'Invalid garden fence proof');
 }
 if(activity.witness.proof==='pier-to-landing-v1'){
  const pier=board.tiles.find(t=>t.cardId===activity.witness.pierCardId);
  const land=board.tiles.find(t=>t.cardId===activity.witness.landingCardId);
  const expected=pier&&land?certifiedBoat(board,pier,land,graph(board.tiles)):null;
  requireThat(expected&&activity.type===expected.type&&
   JSON.stringify(expected.facts)===JSON.stringify(activity.facts)&&
   JSON.stringify(expected.witness)===JSON.stringify(activity.witness)&&
   JSON.stringify(expected.members)===JSON.stringify(activity.members),'Invalid canal pier route proof');
 }
 if(['courtyard-gate-to-street-v1','pavilion-garden-to-street-v1'].includes(activity.witness.proof)){
  const land=board.tiles.find(t=>t.cardId===activity.witness.landCardId);
  const street=board.tiles.find(t=>t.cardId===activity.witness.streetCardId);
  const pair=Landmark.verify(land,street),expected=pair?certifiedLandmark(board,pair):null;
  requireThat(expected&&activity.type===expected.type&&
    JSON.stringify(expected.facts)===JSON.stringify(activity.facts)&&
    JSON.stringify(expected.witness)===JSON.stringify(activity.witness)&&
    JSON.stringify(expected.members)===JSON.stringify(activity.members),'Invalid landmark access witness');
 }
 if(activity.witness.proof==='teahouse-stroll-v1'){
  requireThat(activity.type==='leisurely-stroll'&&Array.isArray(activity.witness.endpointIds)&&activity.witness.endpointIds.length===2,'Invalid walking endpoint proof');
  const [a,b]=activity.witness.endpointIds.map(id=>board.tiles.find(t=>t.cardId===id));
  const expected=a&&b?teahouseStroll(board,a,b,graph(board.tiles)):null;
  requireThat(expected&&JSON.stringify(expected.facts)===JSON.stringify(activity.facts)&&
    JSON.stringify(expected.witness)===JSON.stringify(activity.witness)&&
    JSON.stringify(expected.members)===JSON.stringify(activity.members),'Invalid walking route witness');
 }
 if(activity.witness.proof==='tea-to-street-v1'){
  requireThat(activity.type==='morning-tea','Wrong geometry certificate');
  const actual=board.tiles.find(t=>t.cardId===activity.witness.cardId);
  const expected=actual?morningTea(board,actual):null;
  requireThat(expected&&JSON.stringify(expected.facts)===JSON.stringify(activity.facts)&&
    JSON.stringify(expected.witness)===JSON.stringify(activity.witness)&&
    JSON.stringify(expected.members)===JSON.stringify(activity.members),'Invalid teahouse geometry witness');
 }
 return result;
}
return Object.freeze({TYPES,graph,transitions,shortest,audit,production,strictFacts,evidence});
});
