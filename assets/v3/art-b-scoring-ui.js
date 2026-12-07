(function(){
'use strict';
const $=id=>document.getElementById(id),S=window.YangzhouV3ScoringSession,D=window.YangzhouV3Deck,C=window.YangzhouV3Catalogue,R=window.YangzhouV3SandboxRenderer;
const canvas=$('board'),ctx=canvas.getContext('2d'),preview=$('preview'),pc=preview.getContext('2d');
let s=null,ready=false,renderer,mini,walkwayTexture=null,drag=null,scheduled=false;
let w=1,h=1,dpr=1,camera={x:110,y:110,scale:1};
const marks=['●','◆','▲','■'],Tea=window.YangzhouV3TeaAccess,Landmark=window.YangzhouV3LandmarkAccess,Final=window.YangzhouV3FinalAccess;
function info(t,error=false){$('hint').textContent=t;$('hint').dataset.error=String(error);}
function resize(){const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);draw();}
function fit(){if(!s)return;const xs=s.base.deck.tiles.map(t=>t.x),ys=s.base.deck.tiles.map(t=>t.y);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);camera.x=(x0+x1+1)*110;camera.y=(y0+y1+1)*110;camera.scale=Math.max(.002,Math.min(1.4,w/((x1-x0+1.4)*220),h/((y1-y0+1.4)*220)));draw();}
function zoom(f){camera.scale=Math.max(.002,Math.min(3,camera.scale*f));draw();}
function visible(x,y){return Math.abs((x+.5)*220-camera.x)<w/(2*camera.scale)+110&&Math.abs((y+.5)*220-camera.y)<h/(2*camera.scale)+110;}
function paint(t){
 const sx=x=>Math.round(dpr*(w/2+(x-camera.x)*camera.scale)),sy=y=>Math.round(dpr*(h/2+(y-camera.y)*camera.scale));
 const x0=sx(t.x*220),y0=sy(t.y*220),x1=sx((t.x+1)*220),y1=sy((t.y+1)*220);
 const board=s.base.deck.tiles.some(p=>p.x===t.x&&p.y===t.y)?s.base.deck.tiles:[...s.base.deck.tiles,t];
 ctx.save();ctx.setTransform((x1-x0)/220,0,0,(y1-y0)/220,x0-t.x*(x1-x0),y0-t.y*(y1-y0));renderer.draw(t);Tea.draw(ctx,t,walkwayTexture);Landmark.paint(ctx,board,t,walkwayTexture);Final.paint(ctx,board,t,walkwayTexture);ctx.restore();
}
function draw(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);pc.setTransform(1,0,0,1,0,0);pc.clearRect(0,0,preview.width,preview.height);
 if(!s||!ready)return;
 for(const t of s.base.deck.tiles)if(visible(t.x,t.y))paint(t);
 if(s.base.phase==='place'){
 const options=D.positions(s.base.deck,s.base.rotation);
 ctx.save();ctx.setTransform(dpr*camera.scale,0,0,dpr*camera.scale,dpr*(w/2-camera.x*camera.scale),dpr*(h/2-camera.y*camera.scale));
 ctx.fillStyle='#6f967b35';ctx.strokeStyle='#4a7958';ctx.lineWidth=2/camera.scale;
 for(const p of options)if(visible(p.x,p.y)){ctx.fillRect(p.x*220,p.y*220,220,220);ctx.strokeRect(p.x*220+1,p.y*220+1,218,218);}ctx.restore();
 const card=S.card(s);
 if(s.base.selection){ctx.save();ctx.globalAlpha=.66;paint(C.tile(card,s.base.selection.x,s.base.selection.y,s.base.rotation));ctx.restore();}
 const p=s.base.selection||{x:0,y:0};pc.setTransform(1.2,0,0,1.2,-p.x*220*1.2,-p.y*220*1.2);const previewTile=C.tile(card,p.x,p.y,s.base.rotation);const previewBoard=s.base.deck.tiles.some(t=>t.x===previewTile.x&&t.y===previewTile.y)?s.base.deck.tiles:[...s.base.deck.tiles,previewTile];mini.draw(previewTile);Tea.draw(pc,previewTile,walkwayTexture);Landmark.paint(pc,previewBoard,previewTile,walkwayTexture);Final.paint(pc,previewBoard,previewTile,walkwayTexture);
 }
 });}
function refresh(){if(!s)return;const actor=S.actor(s),card=S.card(s),placing=s.base.phase==='place',opts=placing?D.positions(s.base.deck,s.base.rotation):[];
 $('phase').textContent='Turn '+(s.base.turn+1)+' · '+actor.name+' '+marks[s.base.turn%s.base.players.length]+' · '+s.base.phase;
 $('remaining').textContent=D.remaining(s.base.deck)+' tiles remaining · '+(s.base.deck.tiles.length-1)+' placed';
 $('identity').textContent=card?C.get(card.identity).name:'Deck exhausted';
 $('rotation').textContent=placing?(s.base.rotation*90)+'° · '+opts.length+' legal positions':'';
 $('players').replaceChildren(...s.base.players.map((p,i)=>{const el=document.createElement('div');el.className='player'+(p.id===actor.id?' active':'');el.textContent=marks[i]+' '+p.name+' · '+s.scores[p.id]+' points · '+p.tokens.filter(t=>!t.activityId).length+'/6 visitors'+(p.recallUsed?' · recall used':'');return el;}));
 const positions=$('positions');positions.replaceChildren();const blank=document.createElement('option');blank.value='';blank.textContent='Choose legal position ('+opts.length+')';positions.append(blank);
 for(const p of opts){const el=document.createElement('option');el.value=p.x+','+p.y;el.textContent='('+p.x+', '+p.y+')';positions.append(el);}
 positions.value=s.base.selection?s.base.selection.x+','+s.base.selection.y:'';positions.disabled=!ready||!placing||opts.length===0;
 const flags={draw:s.base.phase==='draw',rotate:placing&&C.rotations(card.identity).length>1,discard:placing&&D.options(s.base.deck).length===0,cancel:placing&&!!s.base.selection,place:placing&&!!s.base.selection,pass:s.base.phase==='claim',end:s.base.phase==='end',recall:s.base.phase==='claim'&&!actor.recallUsed&&actor.tokens.some(t=>t.activityId)};
 for(const id of Object.keys(flags))$(id).disabled=!ready||!flags[id];
 $('claimInfo').hidden=s.base.phase!=='claim';
 const claims=S.eligibility(s),choice=$('activityChoice');choice.replaceChildren();
 const empty=document.createElement('option');empty.value='';empty.textContent='No certified activities';choice.append(empty);
 for(const a of claims){const op=document.createElement('option');op.value=a.id;op.textContent=a.type+' · '+a.id;choice.append(op);}if(claims.length)choice.value=claims[0].id;
 choice.disabled=!claims.length;$('claim').disabled=!ready||s.base.phase!=='claim'||!claims.length||!S.available(s).length;
 $('scoreSummary').textContent='Verified score ledger · '+s.events.length+' resolutions · '+Object.values(s.scores).reduce((a,b)=>a+b,0)+' awarded points';
 $('scoreOverlay').textContent=s.base.players.map((p,i)=>marks[i]+' '+p.name+' '+s.scores[p.id]).join(' · ');
 $('token').replaceChildren(...actor.tokens.filter(t=>t.activityId).map(t=>{const o=document.createElement('option');o.value=t.id;o.textContent=t.id+' · '+t.activityId;return o;}));
 $('token').disabled=s.base.phase!=='claim'||!$('token').options.length;
 $('commands').textContent=s.base.commands.length+' validated commands · '+s.base.claims.length+' visitors committed · certified scores only';
 draw();
}
function command(type,extra={}){if(!s)return;try{s=S.advance(s,{type,playerId:S.actor(s).id,...extra});try{localStorage.setItem(S.KEY,S.serialise(s));}catch(_){}refresh();if(type==='place'&&s.base.deck.tiles.length<=3)fit();info(s.base.finished?'Deck exhausted. Only certified activities can earn points; see verified score ledger.':'Action recorded.');}catch(e){info(e.message,true);}}
$('playerCount').onchange=()=>{const n=Number($('playerCount').value);for(let i=2;i<4;i++)$('name'+i).parentElement.hidden=i>=n;};
$('start').onclick=()=>{try{const n=Number($('playerCount').value),names=Array.from({length:n},(_,i)=>$('name'+i).value.trim()),raw=$('seed').value;if(!/^\d{1,10}$/.test(raw))throw Error('Invalid seed');s=S.setup({names,seed:Number(raw)});try{localStorage.setItem(S.KEY,S.serialise(s));}catch(_){}$('setup').hidden=true;$('game').hidden=false;refresh();fit();info('Draw the first tile.');}catch(e){info(e.message,true);}};
$('draw').onclick=()=>command('draw');
$('claim').onclick=()=>{const a=$('activityChoice').value,t=S.available(s)[0];if(a&&t)command('claim',{activityId:a,tokenId:t.id});};
$('rotate').onclick=()=>{if(!s||s.base.phase!=='place')return;const rs=C.rotations(S.card(s).identity);command('rotate',{rotation:rs[(rs.indexOf(s.base.rotation)+1)%rs.length]});};
$('positions').onchange=()=>{if(!$('positions').value)return;const [x,y]=$('positions').value.split(',').map(Number);command('select',{x,y});};
$('cancel').onclick=()=>command('cancel');$('place').onclick=()=>command('place');$('discard').onclick=()=>command('discard');$('pass').onclick=()=>command('pass');$('end').onclick=()=>command('end');$('recall').onclick=()=>{if($('token').value)command('recall',{tokenId:$('token').value});};
function raw(){return S.serialise(s);}
function load(str){const verified=S.restore(str);s=verified;$('setup').hidden=true;$('game').hidden=false;refresh();fit();info('Validated and restored: '+s.base.phase+' phase.');}
$('save').onclick=()=>{if(!s)return info('Start a game before saving.');try{localStorage.setItem(S.KEY,raw());info('Multiplayer game saved separately.');}catch(e){info(e.message,true);}};
$('load').onclick=()=>{try{const value=localStorage.getItem(S.KEY);if(!value)throw Error('No multiplayer save');load(value);}catch(e){info('Load rejected: '+e.message,true);}};
$('export').onclick=()=>{if(!s)return info('Start a game first.');const url=URL.createObjectURL(new Blob([raw()],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='yangzhou-v3-local-game.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{try{const f=e.target.files[0];if(f){if(f.size>120000)throw Error('Oversized import');load(await f.text());}}catch(err){info('Import rejected: '+err.message,true);}finally{e.target.value='';}};
$('reset').onclick=()=>{if(!s||confirm('Start a new game? Your existing local save will not be deleted.')){s=null;$('setup').hidden=false;$('game').hidden=true;info('Set up your next game.');draw();}};
$('fit').onclick=fit;$('plus').onclick=()=>zoom(1.35);$('minus').onclick=()=>zoom(1/1.35);
const screen=e=>{const b=canvas.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top};};
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={id:e.pointerId,p:screen(e),x:camera.x,y:camera.y,moved:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=screen(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y;if(Math.hypot(dx,dy)>5)drag.moved=true;if(drag.moved){camera.x=drag.x-dx/camera.scale;camera.y=drag.y-dy/camera.scale;draw();}});
canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const was=drag;drag=null;if(was.moved||!s||s.base.phase!=='place')return;const p=screen(e),x=Math.floor((camera.x+(p.x-w/2)/camera.scale)/220),y=Math.floor((camera.y+(p.y-h/2)/camera.scale)/220);if(D.positions(s.base.deck,s.base.rotation).some(o=>o.x===x&&o.y===y))command('select',{x,y});});
canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002));},{passive:false});
canvas.addEventListener('keydown',e=>{const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(v){e.preventDefault();camera.x+=v[0]*60/camera.scale;camera.y+=v[1]*60/camera.scale;draw();}else if(e.key.toLowerCase()==='r'&&!$('rotate').disabled)$('rotate').click();else if(e.key==='+')zoom(1.35);else if(e.key==='-')zoom(1/1.35);});
new ResizeObserver(resize).observe(canvas);resize();
R.load().then(art=>{walkwayTexture=art.walkwayImage;renderer=R.compositor(ctx,art,C.compose);mini=R.compositor(pc,art,C.compose);ready=true;refresh();draw();}).catch(e=>info('Original artwork load failed: '+e.message,true));
window.YangzhouV3ScoringUI={state:()=>s?S.restore(raw()):null,camera:()=>({...camera}),ready:()=>ready};
})();