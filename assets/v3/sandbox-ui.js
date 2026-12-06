(function(){
'use strict';
const $=id=>document.getElementById(id),M=window.YangzhouV3Sandbox,T=window.YangzhouTileTopology,R=window.YangzhouV3SandboxRenderer;
const canvas=$('board'),ctx=canvas.getContext('2d'),preview=$('preview'),pc=preview.getContext('2d');
let state=M.initial(),choice=M.selection('garden-grove'),target=null,legal=[],renderer=null,previewRenderer=null,ready=false;
let camera={x:110,y:110,scale:1},width=1,height=1,dpr=1,drag=null,scheduled=false;
const storage='yangzhou-v3-sandbox-v1';
function status(s,error=false){$('status').textContent=s;$('status').dataset.error=String(error);}
function message(s){$('hint').textContent=s;}
function report(){status('42 / 42 verified sprites · '+state.tiles.length+' / '+M.MAX+' tiles · review candidates');}
for(const a of T.archetypes){const o=document.createElement('option');o.value=a.id;o.textContent=a.name;$('selectTile').append(o);}
function resize(){
 const b=canvas.getBoundingClientRect();width=Math.max(1,b.width);height=Math.max(1,b.height);dpr=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);requestDraw();
}
function transform(){ctx.setTransform(dpr*camera.scale,0,0,dpr*camera.scale,dpr*(width/2-camera.x*camera.scale),dpr*(height/2-camera.y*camera.scale));}
// Snap each visible tile's four shared boundaries to physical device pixels.
// World coordinates and phase remain global; only raster placement changes by <1 px.
function paintTile(t){
 const screenX=x=>Math.round(dpr*(width/2+(x-camera.x)*camera.scale));
 const screenY=y=>Math.round(dpr*(height/2+(y-camera.y)*camera.scale));
 const ox=t.x*220,oy=t.y*220,x0=screenX(ox),x1=screenX(ox+220),y0=screenY(oy),y1=screenY(oy+220);
 const sx=(x1-x0)/220,sy=(y1-y0)/220;
 if(sx<=0||sy<=0)return;
 ctx.save();ctx.setTransform(sx,0,0,sy,x0-ox*sx,y0-oy*sy);renderer.draw(t);ctx.restore();
}
function visible(x,y){const s=camera.scale;return Math.abs((x+0.5)*220-camera.x)<width/(2*s)+110&&Math.abs((y+0.5)*220-camera.y)<height/(2*s)+110;}
function draw(){
 scheduled=false;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
 if(!ready)return;
 transform();
 for(const t of state.tiles)if(visible(t.x,t.y))paintTile(t);
 if($('guides').checked){
  ctx.lineWidth=2/camera.scale;ctx.setLineDash([6/camera.scale,4/camera.scale]);
  for(const p of legal){if(!visible(p.x,p.y))continue;ctx.fillStyle='#6f967b35';ctx.fillRect(p.x*220,p.y*220,220,220);ctx.strokeStyle='#4a7958';ctx.strokeRect(p.x*220+1,p.y*220+1,218,218);}
  ctx.setLineDash([]);
 }
 if(target&&visible(target.x,target.y)){
  ctx.save();ctx.globalAlpha=.64;paintTile(M.tileAt(target.x,target.y,choice,state.worldSeed));ctx.restore();
  ctx.lineWidth=3/camera.scale;ctx.strokeStyle='#426e4b';ctx.strokeRect(target.x*220+1,target.y*220+1,218,218);
 }
 pc.setTransform(1.2,0,0,1.2,0,0);pc.clearRect(0,0,220,220);
 // Preview uses the chosen coordinate's seed and texture phase, not a different random tile.
 const p=target||{x:0,y:0};pc.translate(-p.x*220,-p.y*220);
 previewRenderer.draw(M.tileAt(p.x,p.y,choice,state.worldSeed));
}
function requestDraw(){if(!scheduled){scheduled=true;requestAnimationFrame(()=>{try{draw();}catch(e){ready=false;status(e.message,true);$('place').disabled=true;}});}}
function refresh(){
 legal=M.legalPositions(state,choice);
 if(!target||!legal.some(p=>p.x===target.x&&p.y===target.y))target=null;
 const select=$('positions');select.replaceChildren();
 const blank=document.createElement('option');blank.value='';blank.textContent='Choose ('+legal.length+' available)';select.append(blank);
 for(const p of legal){const o=document.createElement('option');o.value=M.key(p.x,p.y);o.textContent='('+p.x+', '+p.y+')';select.append(o);}
 select.value=target?M.key(target.x,target.y):'';
 $('signature').textContent='N/E/S/W: '+T.rotateEdges(T.archetypes.find(a=>a.id===choice.id).edges,choice.rotation).join(' · ')+' | Variant '+choice.variant;
 $('place').disabled=!ready||!target;$('undo').disabled=state.tiles.length<=1;
 if(ready)report();requestDraw();
}
function choose(p){target=p;refresh();message(p?'Preview selected. Place tile to commit.':'Choose a highlighted square.');}
function fit(){const xs=state.tiles.map(t=>t.x),ys=state.tiles.map(t=>t.y);const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);camera.x=(a+b+1)*110;camera.y=(c+d+1)*110;camera.scale=Math.max(.002,Math.min(1.4,width/((b-a+3)*220),height/((d-c+3)*220)));requestDraw();}
function zoom(f,x=width/2,y=height/2){const old=camera.scale,next=Math.max(.002,Math.min(3,old*f));camera.x+=(x-width/2)*(1/old-1/next);camera.y+=(y-height/2)*(1/old-1/next);camera.scale=next;requestDraw();}
function screen(e){const b=canvas.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};}
function world(p){return {x:Math.floor((camera.x+(p.x-width/2)/camera.scale)/220),y:Math.floor((camera.y+(p.y-height/2)/camera.scale)/220)};}
function commit(){if(!ready||!target)return;try{state=M.place(state,target.x,target.y,choice);target=null;refresh();message('Tile placed. Choose another tile or position.');}catch(e){message(e.message);}}
function change(id,rotation,variant){choice=M.selection(id,rotation,variant);refresh();}
$('selectTile').onchange=e=>change(e.target.value,0,0);
$('rotate').onclick=()=>change(choice.id,(choice.rotation+1)%4,choice.variant);
$('variant').onclick=()=>change(choice.id,choice.rotation,(choice.variant+1)>>>0);
$('positions').onchange=e=>{const p=legal.find(p=>M.key(p.x,p.y)===e.target.value);choose(p||null);if(p&&!visible(p.x,p.y)){camera.x=(p.x+.5)*220;camera.y=(p.y+.5)*220;requestDraw();}};
$('place').onclick=commit;$('guides').onchange=requestDraw;
$('undo').onclick=()=>{state=M.undo(state);target=null;refresh();message('Last tile removed.');};
$('reset').onclick=()=>{if(state.tiles.length>1&&!confirm('Reset the current city?'))return;state=M.initial(state.worldSeed);target=null;refresh();fit();message('New city.');};
$('save').onclick=()=>{try{localStorage.setItem(storage,M.serialise(state));message('City saved on this device.');}catch(e){message('Save failed: '+e.message);}};
function apply(raw){const next=M.restore(raw);state=next;target=null;refresh();fit();message('City restored.');}
$('load').onclick=()=>{try{const raw=localStorage.getItem(storage);if(!raw)throw Error('No saved city');apply(raw);}catch(e){message('Load failed: '+e.message);}};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([M.serialise(state)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='yangzhou-v3-city.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{try{const file=e.target.files[0];if(file){if(file.size>100000)throw Error('Save too large');apply(await file.text());}}catch(err){message('Import failed: '+err.message);}finally{e.target.value='';}};
$('plus').onclick=()=>zoom(1.35);$('minus').onclick=()=>zoom(1/1.35);$('fit').onclick=fit;
canvas.addEventListener('wheel',e=>{e.preventDefault();const p=screen(e);zoom(Math.exp(-e.deltaY*.002),p.x,p.y);},{passive:false});
canvas.addEventListener('pointerdown',e=>{if(drag||e.button!==0)return;const p=screen(e);drag={id:e.pointerId,p,x:camera.x,y:camera.y,moved:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=screen(e);const dx=p.x-drag.p.x,dy=p.y-drag.p.y;if(Math.hypot(dx,dy)>5)drag.moved=true;if(drag.moved){camera.x=drag.x-dx/camera.scale;camera.y=drag.y-dy/camera.scale;requestDraw();}});
canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const was=drag;drag=null;if(was.moved||!ready)return;const p=world(screen(e));if(legal.some(q=>p.x===q.x&&p.y===q.y))choose(p);else{const t=M.index(state).get(M.key(p.x,p.y));if(t){const en=renderer.entry(t);$('inspect').textContent='Tile ('+t.x+', '+t.y+') · '+en.tile.role+(en.bridgeGap?' · bridge art pending':'');}else message('That square is not legal for this tile.');}});
canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('keydown',e=>{const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(delta){e.preventDefault();camera.x+=delta[0]*60/camera.scale;camera.y+=delta[1]*60/camera.scale;requestDraw();}else if(e.key==='+'||e.key==='=')zoom(1.35);else if(e.key==='-')zoom(1/1.35);else if(e.key.toLowerCase()==='r')$('rotate').click();});
new ResizeObserver(resize).observe(canvas);
window.YangzhouV3SandboxUI={state:()=>M.restore(M.serialise(state)),choice:()=>({...choice}),ready:()=>ready,camera:()=>({...camera}),legal:()=>legal.map(p=>({...p}))};
resize();refresh();R.load().then(a=>{renderer=R.compositor(ctx,a);previewRenderer=R.compositor(pc,a);ready=true;refresh();fit();}).catch(e=>status('Cannot load original artwork: '+e.message,true));
})();