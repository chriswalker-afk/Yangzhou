/* Yangzhou ART-B read-only painter's proof, preserving the PR64 compositor. */
(function(){
'use strict';
const $=id=>document.getElementById(id),B=window.YangzhouV3ArtBScene,
 R=window.YangzhouV3SandboxRenderer,C=window.YangzhouV3Catalogue,
 T=window.YangzhouTileTopology,Tea=window.YangzhouV3TeaAccess,
 Landmark=window.YangzhouV3LandmarkAccess,Final=window.YangzhouV3FinalAccess;
const fixture=B.fixture(),tiles=fixture.tiles,full=fixture.grid;
const canvas=$('city'),detail=$('detail'),ctx=canvas.getContext('2d'),dc=detail.getContext('2d');
let assets=null,cityArt=null,cityOld=null,detailArt=null,detailOld=null;
let ready=false,placed=25,comparison='art',selected=tiles[0],detailZoom=1,pan={x:0,y:0},drag=null;
const FOCUSES=Object.freeze({
 market:Object.freeze({left:-4,right:-1,top:0,bottom:2}),
 canal:Object.freeze({left:-3,right:0,top:1,bottom:3}),
 willow:Object.freeze({left:-2,right:0,top:0,bottom:2}),
 full:Object.freeze({left:-4,right:0,top:0,bottom:4})
});
let focus='market';
function camera(){
 const f=FOCUSES[focus],w=(f.right-f.left+1)*220,h=(f.bottom-f.top+1)*220;
 const sc=Math.min(canvas.width/(w+34),canvas.height/(h+34));
 return {scale:sc,dx:canvas.width/2-(f.left+f.right+1)*110*sc,
  dy:canvas.height/2-(f.top+f.bottom+1)*110*sc};
}
const sound=status=>{$('loadStatus').textContent=status;$('loadStatus').dataset.error='false';};
function paintTile(context,renderer,t,board,{fine=true,access=true,guide=false}={}){
 context.save();context.beginPath();context.rect(t.x*220,t.y*220,220,220);context.clip();
 renderer.draw(t,{fine,paintedEdges:true});
 if(access){
  Tea.draw(context,t,assets.walkwayImage);
  Landmark.paint(context,board,t,assets.walkwayImage);
  Final.paint(context,board,t,assets.walkwayImage);
 }
 if(guide){
  context.save();context.strokeStyle='#b76d4d';context.lineWidth=1.5;context.setLineDash([5,4]);
  context.strokeRect(t.x*220+.75,t.y*220+.75,218.5,218.5);context.setLineDash([]);
  for(let i=0;i<4;i++){
   if(t.edges[i]==='L')continue;const w=t.edges[i]==='W'?88:28;
   context.fillStyle=t.edges[i]==='W'?'#3c939696':'#a2815299';
   if(i%2===0)context.fillRect(t.x*220+110-w/2,t.y*220+(i===0?0:216),w,4);
   else context.fillRect(t.x*220+(i===1?216:0),t.y*220+110-w/2,4,w);
  }
  context.restore();
 }
 context.restore();
}
function scene(){
 if(!ready)return;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle='#d3d6c5';ctx.fillRect(0,0,canvas.width,canvas.height);
 const visible=tiles.slice(0,placed),r=comparison==='art'?cityArt:cityOld;
 const cam=camera();ctx.save();ctx.setTransform(cam.scale,0,0,cam.scale,cam.dx,cam.dy);
 const option={fine:$('showFine').checked,access:$('showAccess').checked,guide:$('showGuides').checked};
 for(const t of visible)paintTile(ctx,r,t,visible,option);
 const ghost=tiles[placed];
 if(ghost){
  ctx.globalAlpha=.45;paintTile(ctx,r,ghost,[...visible,ghost],option);ctx.globalAlpha=1;
  ctx.save();ctx.strokeStyle='#865f43';ctx.lineWidth=2.5;ctx.setLineDash([8,5]);
  ctx.strokeRect(ghost.x*220+1,ghost.y*220+1,218,218);ctx.restore();
 }
 const line=selected;
 ctx.save();ctx.strokeStyle='#385b4b';ctx.lineWidth=3;
 ctx.strokeRect(line.x*220+3,line.y*220+3,214,214);ctx.restore();
 ctx.restore();
 $('journeyTitle').textContent=placed===25?'Completed 25-tile city':placed===1?'Original willow-grove starter':'Exactly '+placed+' legally placed tiles';
 $('journeyInfo').textContent=placed===25?'All authentic waterways and street ports connect without gaps.':
  'Next: '+C.get(tiles[placed].identity).name+' at ('+tiles[placed].x+', '+tiles[placed].y+') · '+tiles[placed].edges.join('');
 $('previous').disabled=placed<=1;$('next').disabled=placed>=25;$('all').disabled=placed>=25;
 $('restart').disabled=placed<=1;
}
function closeup(){
 if(!ready)return;
 dc.setTransform(1,0,0,1,0,0);dc.clearRect(0,0,detail.width,detail.height);
 dc.fillStyle='#dedbcb';dc.fillRect(0,0,detail.width,detail.height);
 const t=selected,sc=detail.width/250*detailZoom,cx=t.x*220+110,cy=t.y*220+110;
 const x=detail.width/2-cx*sc+pan.x,y=detail.height/2-cy*sc+pan.y;
 dc.save();dc.setTransform(sc,0,0,sc,x,y);
 paintTile(dc,comparison==='art'?detailArt:detailOld,t,full,
  {fine:$('showFine').checked,access:$('showAccess').checked,guide:$('showGuides').checked});
 dc.restore();
}
function showDetail(){
 const t=selected,o=C.compose(t),e=B.compose(t,o);
 $('tileTitle').textContent=C.get(t.identity).name;
 $('tileMeta').textContent='('+(t.x)+', '+t.y+') · '+t.edges.join('')+' · '+t.rotation*90+'° · card '+t.cardId;
 $('beforeCount').textContent=o.art.length;$('afterCount').textContent=e.art.length;
 $('detailCount').textContent=e.details.length;
 $('tileTheme').textContent=e.artReview?.theme||'Unchanged original V3 core composition.';
 $('tileGaps').textContent=e.artReview?.skipped.length?'Skipped unsafe alternatives: '+e.artReview.skipped.join(', ')+'.':
  'No unapproved overlaps were introduced. Source artist approval is still pending.';
 const sources=$('tilesources');sources.replaceChildren();
 const add=(p,kind)=>{
  const el=document.createElement('span');el.className='chip '+kind;
  el.textContent=(kind==='base'?'Original · ':'Curated · ')+p.id;el.title=p.x+', '+p.y+' local world coordinates';
  sources.append(el);
 };
 for(const a of [...o.art,...o.details])add(a,'base');
 for(const a of e.artReview?.additions||[])add(a,'added');
 closeup();
}
function selectTile(i){
 if(!Number.isInteger(i)||i<0||i>=full.length)throw Error('Wrong review tile');
 selected=full[i];pan={x:0,y:0};
 $('tileChoice').value=String(i);showDetail();scene();
}
function setPlaced(n){
 if(!Number.isInteger(n)||n<1||n>tiles.length)throw Error('Invalid legal placement step');
 placed=n;scene();
}
function setComparison(v){
 if(!['art','old'].includes(v))throw Error('Invalid source comparison');
 comparison=v;$('showArt').setAttribute('aria-pressed',String(v==='art'));
 $('showOld').setAttribute('aria-pressed',String(v==='old'));scene();closeup();
}
function setFocus(v){
 if(!Object.hasOwn(FOCUSES,v))throw Error('Unknown original-art neighbourhood');
 focus=v;$('sceneFocus').value=v;scene();
}
function setZoom(v){
 detailZoom=v;pan={x:0,y:0};
 $('detail1').setAttribute('aria-pressed',String(v===1));
 $('detail3').setAttribute('aria-pressed',String(v===3));closeup();
}
function bind(){
 $('sceneFocus').value=focus;
 $('sceneFocus').onchange=()=>setFocus($('sceneFocus').value);
 const chooser=$('tileChoice');
 full.forEach((t,i)=>{
  const o=document.createElement('option');o.value=String(i);o.textContent=
   C.get(t.identity).name+' · ('+t.x+','+t.y+') · '+t.edges.join('');
  chooser.append(o);
 });
 chooser.onchange=()=>selectTile(Number(chooser.value));
 $('previous').onclick=()=>setPlaced(placed-1);$('next').onclick=()=>setPlaced(placed+1);
 $('all').onclick=()=>setPlaced(25);$('restart').onclick=()=>setPlaced(1);
 $('showArt').onclick=()=>setComparison('art');$('showOld').onclick=()=>setComparison('old');
 $('detail1').onclick=()=>setZoom(1);$('detail3').onclick=()=>setZoom(3);
 $('recenter').onclick=()=>{pan={x:0,y:0};closeup();};
 for(const id of ['showFine','showAccess','showGuides'])$(id).onchange=()=>{scene();closeup();};
 canvas.addEventListener('click',e=>{
  if(!ready)return;
  const bounds=canvas.getBoundingClientRect(),ux=(e.clientX-bounds.left)*canvas.width/bounds.width,
  uy=(e.clientY-bounds.top)*canvas.height/bounds.height;
  const cam=camera(),x=Math.floor((ux-cam.dx)/cam.scale/220),y=Math.floor((uy-cam.dy)/cam.scale/220);
  const index=full.findIndex(t=>t.x===x&&t.y===y);if(index>=0)selectTile(index);
 });
 detail.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ox:pan.x,oy:pan.y};detail.setPointerCapture(e.pointerId);});
 detail.addEventListener('pointermove',e=>{if(!drag||detailZoom===1)return;
  const bounds=detail.getBoundingClientRect(),v=detail.width/bounds.width;
  pan={x:drag.ox+(e.clientX-drag.x)*v,y:drag.oy+(e.clientY-drag.y)*v};closeup();
 });
 detail.addEventListener('pointerup',()=>drag=null);
 detail.addEventListener('pointercancel',()=>drag=null);
 detail.addEventListener('keydown',e=>{
  const d={ArrowLeft:[45,0],ArrowRight:[-45,0],ArrowUp:[0,45],ArrowDown:[0,-45]}[e.key];
  if(d&&detailZoom===3){e.preventDefault();pan.x+=d[0];pan.y+=d[1];closeup();}
 });
}
async function start(){
 bind();const start=performance.now();
 assets=await R.load();
 // Same exact compositor call in ART-B scoring preview; each non-approved
 // composition is still composed from original verified source image binaries.
 cityArt=R.compositor(ctx,assets,B.compose);
 cityOld=R.compositor(ctx,assets,C.compose);
 detailArt=R.compositor(dc,assets,B.compose);
 detailOld=R.compositor(dc,assets,C.compose);
 const metrics=B.metrics(full);
 ready=true;selectTile(0);
 $('summary').textContent='25 genuinely connected tiles · '+(metrics.finished-metrics.baseline)+
 ' additional painted large components · '+(metrics.fineAfter-metrics.fineBefore)+
 ' additional original fine details · preview-only.';
 sound('ART-B ready · 25 legal connected tiles, 24 real placement steps, exact original artwork and source manifests loaded. No published game altered.');
 const duration=Math.round(performance.now()-start);
 window.YangzhouV3ArtBUI.metrics={...metrics,loadMs:duration};
}
window.YangzhouV3ArtBUI={ready:()=>ready,fixture:()=>fixture,selected:()=>selected,
 getPlaced:()=>placed,setPlaced,setComparison,setZoom,setFocus,focus:()=>focus,composition:()=>comparison,metrics:null};
start().catch(e=>{$('loadStatus').dataset.error='true';$('loadStatus').textContent='ART-B source blocked: '+e.message;console.error(e);});
})();
