/* PR64: explicit authored physical connector for the existing teahouse painting.
 * Derived from the accepted 84x46 sprite at (110,52), straight LSLS street and
 * 28-unit V3 street core centred on y=110. Never infer access from proximity alone.
 * The 12x21 access path is rendered in the scoring mode, with no changed assets.
 */
(function(root,factory){
const n=typeof module!=='undefined'&&module.exports;
const api=factory(n?require('./tile-catalogue.js'):root.YangzhouV3Catalogue,n?require('./seven-candidates.js'):root.YangzhouV3SevenCandidates,n?require('./base-geometry.js'):root.YangzhouV3Geometry);
if(n)module.exports=api;else root.YangzhouV3TeaAccess=api;
})(typeof window!=='undefined'?window:null,function(C,Seven,G){
'use strict';
const WIDTH=12;
function pathway(tile){
 if(!tile||tile.identity!=='tea-street'||tile.edges.join('')!=='LSLS')return null;
 const p=C.recipe(tile.identity,tile.rotation),art=p.art.filter(a=>a.id==='tea-house-01');
 const spec=Seven.ASSETS['tea-house-01'];
 if(art.length!==1||art[0].x!==110||art[0].y!==52||spec.width!==84||spec.height!==46||spec.mode!=='road-north')return null;
 const r=G.compile(tile.edges).paths;
 const road=r.find(a=>a.type==='S'&&a.kind==='line'&&a.width===28);
 if(r.length!==1||!road||road.start[1]!==110||road.end[1]!==110)return null;
 const entrance=art[0].y+spec.height/2,roadEdge=road.start[1]-road.width/2;
 if(entrance!==75||roadEdge!==96||entrance>=roadEdge)return null;
 // Author one actual 12-unit walkable threshold, no wall, no water, no other
 // large sprite in its 12x21 footprint. It physically meets both surfaces.
 const corridor={x:art[0].x-WIDTH/2,y:entrance,width:WIDTH,height:roadEdge-entrance};
 if(p.art.some(a=>a!==art[0]&&Math.abs(a.x-art[0].x)<WIDTH))return null;
 return Object.freeze({id:'tea-to-street-v1',tileId:tile.cardId,x:corridor.x,y:corridor.y,width:corridor.width,height:corridor.height,roadAt:[110,96],entranceAt:[110,75],rule:'morning-tea'});
}
function draw(ctx,tile,texture){
 const p=pathway(tile);if(!p)return false;
 const x=tile.x*220+p.x,y=tile.y*220+p.y;
 ctx.save();ctx.fillStyle='#a69a84';ctx.fillRect(x-1.5,y,p.width+3,p.height);
 ctx.fillStyle='#d3c6ad';ctx.fillRect(x,y,p.width,p.height);
 if(texture){
  const tw=texture.naturalWidth||texture.width,th=texture.naturalHeight||texture.height;
  if(tw!==480||th!==800)throw Error('Unexpected certified walkway texture');
  ctx.save();ctx.beginPath();ctx.rect(x,y,p.width,p.height);ctx.clip();
  for(let yy=y;yy<y+p.height;yy+=20)ctx.drawImage(texture,x,yy,p.width,20);
  ctx.restore();
 }
 ctx.strokeStyle='#8e8577';ctx.lineWidth=.8;
 ctx.beginPath();ctx.moveTo(x+2,y+4);ctx.lineTo(x+p.width-2,y+4);ctx.moveTo(x+2,y+9);ctx.lineTo(x+p.width-2,y+9);ctx.stroke();
 ctx.restore();return true;
}
return Object.freeze({WIDTH,pathway,draw});
});