/* PR64: entirely new, visible activity structures; original art untouched.
 * Each certificate comes from exact original footprint, route geometry, and
 * explicit DRAWN structures. Painting and proof share these immutable plans.
 */
(function(root,factory){
 const n=typeof module!=='undefined'&&module.exports;
 const api=factory(n?require('./tile-catalogue.js'):root.YangzhouV3Catalogue,
   n?require('./base-geometry.js'):root.YangzhouV3Geometry,
   n?require('./all-layer2-review.js'):root.YangzhouV3AllLayer2Review,
   n?require('./seven-candidates.js'):root.YangzhouV3SevenCandidates,
   n?require('./wall-geometry.js'):root.YangzhouV3WallGeometry);
 if(n)module.exports=api;else root.YangzhouV3FinalAccess=api;
})(typeof window!=='undefined'?window:null,function(C,G,L,Seven,W){
'use strict';
const SIZE=220,PATH=12;
const card=(t)=>t&&typeof t.cardId==='string'&&t.cardId.length>0;
const signature=t=>t?.edges?.join('');
const street=t=>signature(t)==='LSLS'&&G.compile(t.edges).paths.length===1&&
 G.compile(t.edges).paths[0].type==='S'&&G.compile(t.edges).paths[0].width===28;
const water=t=>signature(t)==='LWLW'&&G.compile(t.edges).paths.length===1&&
 G.compile(t.edges).paths[0].type==='W'&&G.compile(t.edges).paths[0].width===88;
function shop(t){
 if(!card(t)||t.identity!=='shop-street'||!street(t))return null;
 const r=C.compose(t),art=r.art.filter(a=>a.id==='street-shopfront-01');
 const model=Seven.ASSETS['street-shopfront-01'];
 if(art.length!==1||art[0].x!==110||art[0].y!==52||model.width!==72||
 model.height!==43||model.mode!=='road-north')return null;
 // Painterly counter, tea vessel, pastry tray, fabric awning and counter lip
 // occupy x=91..129, y=74..96; they meet the authentic 28-unit street at y=96.
 // The existing shop ends y=73.5, so the stall explicitly meets the facade.
 const box={left:91,right:129,top:74,bottom:96};
 if(r.details.some(d=>d.x>=box.left-8&&d.x<=box.right+8&&
   d.y>=box.top-8&&d.y<=box.bottom+8))return null;
 return Object.freeze({id:'tea-stall-paint-v1',cardId:t.cardId,box,
   original:'street-shopfront-01',food:'tea-and-pastries',roadY:96});
}
function garden(land,neighbour){
 if(!card(land)||!card(neighbour)||land.identity!=='willow-grove'||signature(land)!=='LLLL'||
 neighbour.identity!=='quiet-street'||neighbour.x!==land.x||neighbour.y!==land.y+1||
 !street(neighbour))return null;
 const e=C.compose(land),objects=e.art;
 if(objects.length!==1||objects[0].id!=='willow-tree-01'||objects[0].x!==110||
 objects[0].y!==109)return null;
 const tree=L.definition('willow-tree-01');
 if(!tree||tree.width!==48||tree.height!==58)return null;
 // An authored fenced *single-cell* garden, not a fictitious shared land
 // component: four physical sides, 28-world-unit south gate, no open edges.
 const fence={left:40,top:40,right:180,bottom:180,gap:[96,124]};
 const frameClear=objects.every(a=>{
  const d=L.definition(a.id);
  return d&&a.x-d.width/2>fence.left+4&&a.x+d.width/2<fence.right-4&&
    a.y-d.height/2>fence.top+4&&a.y+d.height/2<fence.bottom-4;
 });
 if(!frameClear)return null;
 // A 12-wide textured path starts at the real opening, passes over land
 // edge and joins the 28-unit street at y=96 of the next tile.
 const proof={id:'fenced-willow-garden-v1',landCardId:land.cardId,
   roadCardId:neighbour.cardId,fence,gate:[110,180],gateWidth:28,
   landPath:[180,220],roadPath:[0,96],pathWidth:PATH};
 return Object.freeze(proof);
}
function dock(t){
 if(!card(t)||!water(t)||!['north-landing','south-landing'].includes(t.identity))return null;
 const r=C.compose(t),north=t.identity==='north-landing';
 const item=r.art.find(a=>a.id===(north?'waterside-landing-01':'south-bank-landing-01'));
 const def=item?L.definition(item.id):null;
 if(!item||item.x!==110||!def||def.width!==95||def.height!==47||
   item.y!==(north?53:183.5))return null;
 // North original quay itself crosses y66 bank; painted pier extends
 // continuously from original stone lip y75 into navigable water to y92.
 // South original structure begins y160 on dry land; a newly painted
 // mooring ramp spans y146..161 across the y154 water boundary.
 const ramp=north?[75,94]:[146,161];
 return Object.freeze({id:north?'north-visitor-pier-v1':'south-lake-landing-v1',
   cardId:t.cardId,kind:north?'pier':'destination',ramp,width:16,
   waterCore:[66,154],original:item.id,centerX:110});
}
function pairs(tiles){
 const at=new Map(tiles.map(t=>[t.x+','+t.y,t])),gardens=[];
 for(const t of tiles)if(t.identity==='willow-grove'){
  const p=garden(t,at.get(t.x+','+(t.y+1)));if(p)gardens.push(p);
 }
 return {gardens};
}
function strokeGarden(ctx,f,ox,oy){
 const p=f.fence;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 const segment=(a,b,c,d)=>{ctx.beginPath();ctx.moveTo(ox+a,oy+b);ctx.lineTo(ox+c,oy+d);ctx.stroke();};
 // Four real painted low-stone fence sides; south has an actual gate cut.
 ctx.lineWidth=9;ctx.strokeStyle='#727969';
 segment(p.left,p.bottom,p.left,p.top);segment(p.left,p.top,p.right,p.top);
 segment(p.right,p.top,p.right,p.bottom);
 segment(p.right,p.bottom,p.gap[1],p.bottom);segment(p.gap[0],p.bottom,p.left,p.bottom);
 ctx.lineWidth=5;ctx.strokeStyle='#c4bcaa';
 segment(p.left,p.bottom,p.left,p.top);segment(p.left,p.top,p.right,p.top);
 segment(p.right,p.top,p.right,p.bottom);
 segment(p.right,p.bottom,p.gap[1],p.bottom);segment(p.gap[0],p.bottom,p.left,p.bottom);
 ctx.fillStyle='#5a7265';
 for(let i=0;i<=12;i++){const x=ox+p.left+i*(p.right-p.left)/12;
  ctx.beginPath();ctx.arc(x,oy+p.top,3.8,0,Math.PI*2);ctx.fill();}
 // Two visible gate pillars deliberately terminate the enclosure.
 for(const x of p.gap){ctx.fillStyle='#847d6c';ctx.fillRect(ox+x-5,oy+p.bottom-6,10,12);
  ctx.fillStyle='#d9cbb0';ctx.fillRect(ox+x-3,oy+p.bottom-7,6,4);}
 ctx.restore();
}
function walkway(ctx,x,y,w,h,texture){
 ctx.save();ctx.fillStyle='#a79b86';ctx.fillRect(x-1,y,w+2,h);
 ctx.fillStyle='#d6c7ae';ctx.fillRect(x,y,w,h);
 if(texture){
  const tw=texture.naturalWidth||texture.width,th=texture.naturalHeight||texture.height;
  if(tw!==480||th!==800)throw Error('Unexpected original courtyard walkway dimensions');
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  for(let yy=y;yy<y+h;yy+=20)ctx.drawImage(texture,x,yy,w,20);
 }
 ctx.restore();
}
function drawStall(ctx,t){
 const q=shop(t);if(!q)return;
 const ox=t.x*SIZE,oy=t.y*SIZE;
 ctx.save();ctx.translate(ox,oy);
 // Original original-painted facade remains visible behind the new counter.
 ctx.fillStyle='#675445';ctx.fillRect(91,83,38,13);
 ctx.fillStyle='#c6ad82';ctx.fillRect(93,85,34,8);
 ctx.fillStyle='#8c5042';ctx.beginPath();ctx.moveTo(89,74);ctx.lineTo(131,74);
 ctx.lineTo(127,81);ctx.lineTo(93,81);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#e9ddbd';ctx.lineWidth=2;ctx.beginPath();
 for(let x=95;x<130;x+=9){ctx.moveTo(x,74);ctx.lineTo(x-2,80);}ctx.stroke();
 ctx.fillStyle='#d2bd93';ctx.fillRect(96,82,7,8);ctx.fillRect(117,82,7,8);
 ctx.fillStyle='#826b54';ctx.fillRect(99,79,13,9);
 ctx.fillStyle='#ead6af';ctx.beginPath();ctx.arc(105,78,5,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#806b4b';
 for(let x=117;x<=124;x+=5){ctx.beginPath();ctx.ellipse(x,85,3,2,0,0,Math.PI*2);ctx.fill();}
 ctx.strokeStyle='#8e7961';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(91,96);ctx.lineTo(129,96);ctx.stroke();
 ctx.restore();
}
function drawDock(ctx,t){
 const p=dock(t);if(!p)return;
 const ox=t.x*SIZE,oy=t.y*SIZE,x=ox+110-p.width/2,y=oy+p.ramp[0],h=p.ramp[1]-p.ramp[0];
 ctx.save();
 // Deck crosses true water-bank edge and physically meets original landing.
 ctx.fillStyle='#6e5745';ctx.fillRect(x-2,y,p.width+4,h);
 ctx.fillStyle='#b69a73';ctx.fillRect(x,y,p.width,h);
 ctx.strokeStyle='#5d5145';ctx.lineWidth=1;
 for(let yy=y+3;yy<y+h;yy+=5){ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+p.width,yy);ctx.stroke();}
 for(const xx of [x-3,x+p.width+1]){ctx.fillStyle='#64513e';ctx.fillRect(xx,y+2,3,Math.max(7,h-3));}
 ctx.restore();
}
function paint(ctx,tiles,t,texture){
 const map=new Map(tiles.map(a=>[a.cardId,a]));
 const q=pairs(tiles).gardens.find(g=>g.landCardId===t.cardId||g.roadCardId===t.cardId);
 if(q){
  const land=t.cardId===q.landCardId,oy=t.y*SIZE,ox=t.x*SIZE;
  if(land){strokeGarden(ctx,q,ox,oy);walkway(ctx,ox+104,oy+180,12,40,texture);}
  else walkway(ctx,ox+104,oy,12,96,texture);
 }
 drawStall(ctx,t);drawDock(ctx,t);
}
return Object.freeze({shop,garden,dock,pairs,paint});
});
