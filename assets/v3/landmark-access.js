/* PR64: visible, explicitly audited two-tile landmark street approaches.
 * NO land/land automatic traversal. Paths exist only for an exact matching,
 * collision-free courtyard/pavilion plus quiet-street SOUTH neighbour.
 */
(function(root,factory){
const n=typeof module!=='undefined'&&module.exports;
const api=factory(n?require('./tile-catalogue.js'):root.YangzhouV3Catalogue,n?require('./wall-geometry.js'):root.YangzhouV3WallGeometry,n?require('./all-layer2-review.js'):root.YangzhouV3AllLayer2Review,n?require('./base-geometry.js'):root.YangzhouV3Geometry);
if(n)module.exports=api;else root.YangzhouV3LandmarkAccess=api;
})(typeof window!=='undefined'?window:null,function(C,W,L,G){
'use strict';
const WIDTH=12;
const key=t=>t.x+','+t.y;
const point=(t,x,y)=>[t.x*220+x,t.y*220+y];
function verify(land,street){
 if(!land||!street||!['courtyard-hall','pavilion-garden'].includes(land.identity))return null;
 if(street.identity!=='quiet-street'||street.x!==land.x||street.y!==land.y+1)return null;
 if(land.edges.join('')!=='LLLL'||street.edges.join('')!=='LSLS')return null;
 const route=G.compile(street.edges).paths;
 if(route.length!==1||route[0].type!=='S'||route[0].kind!=='line'||route[0].width!==28||
 route[0].start[1]!==110||route[0].end[1]!==110)return null;
 const st=C.compose(street);
 // A non-rotated original rockery/landscape object may appear only outside
 // the 12-unit central approach footprint.
 for(const p of [...st.art,...st.details]){
  const def=L.definition(p.id);if(!def)return null;
  if(Math.abs(p.x-110)<(WIDTH+def.width)/2+4&&p.y-def.height/2<96)return null;
 }
 const painted=C.compose(land);
 const courtyard=land.identity==='courtyard-hall';
 let start,proof;
 if(courtyard){
  if(!painted.model||!painted.audit?.valid||painted.model.id!=='rectangle')return null;
  const model=painted.model;
  const border=model.paths.find(p=>p.id==='perimeter')?.points;
  if(!border||border.length!==5||JSON.stringify(border[0])!==JSON.stringify(border[4]))return null;
  const gates=W.compile(model).gates;
  const gate=gates.find(g=>g.id==='moon-gate'&&g.center[0]===110&&g.center[1]===178&&g.width===30&&g.walkThroughWidth>=WIDTH);
  if(!gate)return null;
  const walkway=painted.art.some(p=>p.id==='courtyard-entrance-step-01'&&p.x===110&&p.y===137);
  if(!walkway)return null;
  start=186;proof='courtyard-gate-to-street-v1';
 }else{
  const pavilion=painted.art.find(p=>p.id==='garden-pavilion-01'&&p.x===110&&p.y===103);
  const dimensions=pavilion?L.definition(pavilion.id):null;
  if(!dimensions||dimensions.width!==52||dimensions.height!==52)return null;
  const f=painted.features||[];
  if(!f.some(a=>a.type==='pavilion'&&a.views?.includes('garden'))||
     !f.some(a=>a.type==='garden'&&a.boundary==='open'))return null;
  start=103+dimensions.height/2;proof='pavilion-garden-to-street-v1';
 }
 const claimKind=courtyard?'courtyard-gathering':'scenic-visit';
 return Object.freeze({kind:claimKind,proof,landCardId:land.cardId,streetCardId:street.cardId,
  land:{x:land.x,y:land.y,from:start,to:220},
  street:{x:street.x,y:street.y,from:0,to:96},width:WIDTH,
  gate:courtyard?[110,178]:null,
  routeEndpoints:[point(land,110,start),point(street,110,96)]});
}
function pairs(tiles){
 const map=new Map(tiles.map(t=>[key(t),t])),out=[];
 for(const tile of tiles){
  if(!['courtyard-hall','pavilion-garden'].includes(tile.identity))continue;
  const neighbour=map.get(tile.x+','+(tile.y+1)),pair=verify(tile,neighbour);
  if(pair)out.push(pair);
 }
 return out.sort((a,b)=>a.landCardId.localeCompare(b.landCardId));
}
function paint(ctx,tiles,tile,texture){
 for(const p of pairs(tiles)){
  const isLand=tile.cardId===p.landCardId,isStreet=tile.cardId===p.streetCardId;
  if(!isLand&&!isStreet)continue;
  const portion=isLand?p.land:p.street;
  const x=tile.x*220+110-p.width/2,y=tile.y*220+portion.from,h=portion.to-portion.from;
  ctx.save();
  ctx.fillStyle='#938b7c';ctx.fillRect(x-1,y,p.width+2,h);
  ctx.fillStyle='#d0c3ab';ctx.fillRect(x,y,p.width,h);
  if(texture){
   const tw=texture.naturalWidth||texture.width,th=texture.naturalHeight||texture.height;
   if(tw!==480||th!==800)throw Error('Unexpected certified walkway texture');
   ctx.save();ctx.beginPath();ctx.rect(x,y,p.width,h);ctx.clip();
   for(let yy=y;yy<y+h;yy+=20)ctx.drawImage(texture,x,yy,p.width,20);
   ctx.restore();
  }
  ctx.strokeStyle='#a29a8b';ctx.lineWidth=.65;
  ctx.beginPath();
  for(let yy=portion.from+8;yy<portion.to;yy+=10){ctx.moveTo(x+2,tile.y*220+yy);ctx.lineTo(x+p.width-2,tile.y*220+yy);}
  ctx.stroke();ctx.restore();
 }
}
return Object.freeze({WIDTH,verify,pairs,paint});
});