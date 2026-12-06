(function(){
'use strict';
const $=id=>document.getElementById(id),M=window.YangzhouV3Sandbox,T=window.YangzhouTileTopology,R=window.YangzhouV3SandboxRenderer,C=window.YangzhouV3Catalogue,D=window.YangzhouV3Deck;
const canvas=$('board'),ctx=canvas.getContext('2d'),preview=$('preview'),pc=preview.getContext('2d');
let state=D.initial(),rotation=0,target=null,legal=[],renderer=null,previewRenderer=null,ready=false,artwork=null,catalogueBuilt=false;
let camera={x:110,y:110,scale:1},width=1,height=1,dpr=1,drag=null,scheduled=false;
const storage='yangzhou-v3-deck-v2';
const card=()=>D.current(state);
function resetRotation(){rotation=card()?C.rotations(card().identity)[0]:0;target=null;}
resetRotation();
function status(s,error=false){$('status').textContent=s;$('status').dataset.error=String(error);}
function message(s){$('hint').textContent=s;}
function report(){$('status').title='Seed '+state.seed+' · '+state.mix;status('42 / 42 verified · '+D.remaining(state)+' left · '+(state.tiles.length-1)+' placed · '+(state.history.length-state.tiles.length+1)+' discarded');}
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
  ctx.save();ctx.globalAlpha=.64;paintTile(C.tile(card(),target.x,target.y,rotation));ctx.restore();
  ctx.lineWidth=3/camera.scale;ctx.strokeStyle='#426e4b';ctx.strokeRect(target.x*220+1,target.y*220+1,218,218);
 }
 pc.setTransform(1.2,0,0,1.2,0,0);pc.clearRect(0,0,220,220);
 // Preview uses the chosen coordinate's seed and texture phase, not a different random tile.
 const p=target||{x:0,y:0};pc.translate(-p.x*220,-p.y*220);
 if(card())previewRenderer.draw(C.tile(card(),p.x,p.y,rotation));
}
function requestDraw(){if(!scheduled){scheduled=true;requestAnimationFrame(()=>{try{draw();}catch(e){ready=false;status(e.message,true);$('place').disabled=true;}});}}
function refresh(){
 const c=card(),all=D.options(state);legal=all.filter(p=>p.rotation===rotation);
 if(!target||!legal.some(p=>p.x===target.x&&p.y===target.y))target=null;
 const select=$('positions');select.replaceChildren();
 const blank=document.createElement('option');blank.value='';blank.textContent='Choose ('+legal.length+' available)';select.append(blank);
 for(const p of legal){const o=document.createElement('option');o.value=M.key(p.x,p.y);o.textContent='('+p.x+', '+p.y+')';select.append(o);}
 select.value=target?M.key(target.x,target.y):'';select.disabled=!ready||!c||!legal.length;
 $('identity').textContent=c?C.get(c.identity).name:'Deck complete';
 $('signature').textContent=c?'N/E/S/W: '+C.recipe(c.identity,rotation).signature.split('').join(' · ')+' | '+new Set(all.map(p=>p.rotation)).size+'/'+C.rotations(c.identity).length+' legal orientations':'All '+state.deck.length+' cards resolved.';
 $('place').disabled=!ready||!target;$('undo').disabled=!state.history.length;
 $('rotate').disabled=!ready||!c||C.rotations(c.identity).length===1;
 $('discard').disabled=!ready||!c||all.length!==0;
 $('discard').title=all.length?'At least one permitted orientation can be placed':'No legal position in any permitted orientation';
 $('catalogue').disabled=!ready;
 if(ready)report();requestDraw();
}
function cardMessage(){
 if(!card())return 'Deck exhausted. Save or start a new city.';
 const opts=D.options(state);
 if(!opts.length)return 'No legal orientation. Discard this card to continue.';
 if(!legal.length)return 'This orientation is blocked. Rotate to another.';
 return 'Choose a legal position, then place.';
}
function choose(p){target=p;refresh();message(p?'Preview selected. Place tile to commit.':cardMessage());}
function fit(){const xs=state.tiles.map(t=>t.x),ys=state.tiles.map(t=>t.y);const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);camera.x=(a+b+1)*110;camera.y=(c+d+1)*110;camera.scale=Math.max(.002,Math.min(1.4,width/((b-a+3)*220),height/((d-c+3)*220)));requestDraw();}
function zoom(f,x=width/2,y=height/2){const old=camera.scale,next=Math.max(.002,Math.min(3,old*f));camera.x+=(x-width/2)*(1/old-1/next);camera.y+=(y-height/2)*(1/old-1/next);camera.scale=next;requestDraw();}
function screen(e){const b=canvas.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};}
function world(p){return {x:Math.floor((camera.x+(p.x-width/2)/camera.scale)/220),y:Math.floor((camera.y+(p.y-height/2)/camera.scale)/220)};}
function commit(){if(!ready||!target||!card())return;try{state=D.place(state,target.x,target.y,rotation);resetRotation();refresh();message('Placed. '+cardMessage());}catch(e){message(e.message);}}
$('rotate').onclick=()=>{if(!card())return;const rs=C.rotations(card().identity);rotation=rs[(rs.indexOf(rotation)+1)%rs.length];refresh();message(cardMessage());};
$('discard').onclick=()=>{try{state=D.discard(state);resetRotation();refresh();message('Discarded. '+cardMessage());}catch(e){message(e.message);}};
$('positions').onchange=e=>{const p=legal.find(p=>M.key(p.x,p.y)===e.target.value);choose(p||null);if(p&&!visible(p.x,p.y)){camera.x=(p.x+.5)*220;camera.y=(p.y+.5)*220;requestDraw();}};
$('place').onclick=commit;$('guides').onchange=requestDraw;
$('undo').onclick=()=>{const last=state.history.at(-1);state=D.undo(state);resetRotation();if(last?.type==='place')rotation=last.rotation;refresh();message('Undone. '+cardMessage());};
$('reset').onclick=()=>{const raw=prompt('Start a new deck. Enter a whole-number seed (0–4294967295).',String(state.seed));if(raw===null)return;if(!/^[0-9]{1,10}$/.test(raw)||Number(raw)>4294967295){message('Invalid seed. City unchanged.');return;}state=D.initial(Number(raw),state.mix);resetRotation();refresh();fit();message('New deck. '+cardMessage());};
$('save').onclick=()=>{try{localStorage.setItem(storage,D.serialise(state,rotation));message('City saved on this device.');}catch(e){message('Save failed: '+e.message);}};
function apply(raw){const next=D.restore(raw);state=next;resetRotation();const saved=JSON.parse(raw).selectedRotation;if(saved!==undefined)rotation=saved;refresh();fit();message('Deck restored. '+cardMessage());}
$('load').onclick=()=>{try{const raw=localStorage.getItem(storage);if(!raw)throw Error('No saved city');apply(raw);}catch(e){message('Load failed: '+e.message);}};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([D.serialise(state,rotation)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='yangzhou-v3-deck.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{try{const file=e.target.files[0];if(file){if(file.size>100000)throw Error('Save too large');apply(await file.text());}}catch(err){message('Import failed: '+err.message);}finally{e.target.value='';}};
$('plus').onclick=()=>zoom(1.35);$('minus').onclick=()=>zoom(1/1.35);$('fit').onclick=fit;
canvas.addEventListener('wheel',e=>{e.preventDefault();const p=screen(e);zoom(Math.exp(-e.deltaY*.002),p.x,p.y);},{passive:false});
canvas.addEventListener('pointerdown',e=>{if(drag||e.button!==0)return;const p=screen(e);drag={id:e.pointerId,p,x:camera.x,y:camera.y,moved:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=screen(e);const dx=p.x-drag.p.x,dy=p.y-drag.p.y;if(Math.hypot(dx,dy)>5)drag.moved=true;if(drag.moved){camera.x=drag.x-dx/camera.scale;camera.y=drag.y-dy/camera.scale;requestDraw();}});
canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const was=drag;drag=null;if(was.moved||!ready)return;const p=world(screen(e));if(legal.some(q=>p.x===q.x&&p.y===q.y))choose(p);else{const t=M.index(state).get(M.key(p.x,p.y));if(t){const en=renderer.entry(t);$('inspect').textContent='Tile ('+t.x+', '+t.y+') · '+C.get(t.identity).name;}else message('That square is not legal for this card.');}});
canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('keydown',e=>{const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(delta){e.preventDefault();camera.x+=delta[0]*60/camera.scale;camera.y+=delta[1]*60/camera.scale;requestDraw();}else if(e.key==='+'||e.key==='=')zoom(1.35);else if(e.key==='-')zoom(1/1.35);else if(e.key.toLowerCase()==='r')$('rotate').click();});
new ResizeObserver(resize).observe(canvas);
window.YangzhouV3DeckUI={state:()=>D.restore(D.serialise(state)),rotation:()=>rotation,ready:()=>ready,camera:()=>({...camera}),legal:()=>legal.map(p=>({...p}))};
function buildCatalogue(){
 if(catalogueBuilt)return;
 for(const c of C.list){
  const a=document.createElement('article');a.className='identity-card';a.dataset.identity=c.id;
  const title=document.createElement('h3');title.textContent=c.name;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=220;canvas.setAttribute('aria-label',c.name+' artwork');
  const ctx=canvas.getContext('2d'),r=R.compositor(ctx,artwork,C.compose);
  const sel=document.createElement('select');sel.setAttribute('aria-label','Orientation for '+c.name);
  for(const rotation of C.rotations(c.id)){const opt=document.createElement('option');opt.value=rotation;opt.textContent=C.recipe(c.id,rotation).signature;sel.append(opt);}
  const notes=document.createElement('p');notes.textContent=c.notes;
  const draw=()=>{ctx.clearRect(0,0,220,220);r.draw(C.tile({id:'catalogue',identity:c.id,seed:0},0,0,Number(sel.value)));};
  sel.onchange=draw;a.append(title,canvas,sel,notes);$('catalogueCards').append(a);draw();
 }
 catalogueBuilt=true;
}
$('catalogue').onclick=()=>{if(ready){buildCatalogue();$('catalogueDialog').showModal();}};
$('closeCatalogue').onclick=()=>$('catalogueDialog').close();
resize();refresh();R.load().then(a=>{artwork=a;renderer=R.compositor(ctx,a,C.compose);previewRenderer=R.compositor(pc,a,C.compose);ready=true;refresh();fit();message(cardMessage());}).catch(e=>status('Cannot load original artwork: '+e.message,true));
})();