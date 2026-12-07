/* ART-A browser: never mutates game saves, source paintings or the live renderer. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const M=window.YangzhouV3ArtAtlas,C=window.YangzhouV3Catalogue,
 R=window.YangzhouV3SandboxRenderer,T=window.YangzhouTileTopology;
const Tea=window.YangzhouV3TeaAccess,Landmark=window.YangzhouV3LandmarkAccess,Final=window.YangzhouV3FinalAccess;
const all=M.entries();
let files=null,source=null,ready=false,selected=all[0],zoom=1,pan={x:0,y:0},gesture=null,filter='',family='all';
const ctxs=new Map();
const paintFiles=['large','fine','base-material','built-ground','edge-treatment','architecture-material'];
const $status=(message,error=false)=>{const e=$('loadStatus');e.textContent=message;e.dataset.error=String(error);};
const clean=txt=>String(txt==null?'':txt);
function makeRenderer(canvas){
 if(ctxs.has(canvas))return ctxs.get(canvas);
 const ctx=canvas.getContext('2d'),images=source;
 const full=R.compositor(ctx,images,C.compose);
 const empty=R.compositor(ctx,images,t=>{
  const e=C.compose(t);return {...e,art:[],model:null,audit:null,details:[]};
 });
 const result={ctx,full,empty};ctxs.set(canvas,result);return result;
}
function paintBoard(canvas,tiles,options={}){
 if(!ready&&!options.force)return;
 const r=makeRenderer(canvas),ctx=r.ctx,{width,height}=canvas;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,width,height);
 ctx.fillStyle='#dedace';ctx.fillRect(0,0,width,height);
 const showLarge=options.large!==false,showFine=options.fine!==false,
  paintedEdges=options.edges!==false,showAccess=options.access!==false,
  topology=options.topology===true,joined=options.joined===true;
 const view=options.view||{x:110,y:110},margin=joined?730:250;
 const scale=(Math.min(width,height)/margin)*(options.zoom||1);
 const sx=width/2-view.x*scale+(options.panX||0),sy=height/2-view.y*scale+(options.panY||0);
 const renderer=showLarge?r.full:r.empty;
 for(const tile of tiles){
  ctx.save();ctx.setTransform(scale,0,0,scale,sx,sy);
  ctx.beginPath();ctx.rect(tile.x*220,tile.y*220,220,220);ctx.clip();
  renderer.draw(tile,{fine:showFine,paintedEdges});
  if(showAccess){
   Tea.draw(ctx,tile,source.walkwayImage);
   Landmark.paint(ctx,tiles,tile,source.walkwayImage);
   Final.paint(ctx,tiles,tile,source.walkwayImage);
  }
  ctx.restore();
 }
 if(topology){
  ctx.save();ctx.setTransform(scale,0,0,scale,sx,sy);ctx.lineWidth=1.5/scale;
  for(const t of tiles){
   ctx.strokeStyle='#93634d';ctx.setLineDash([5/scale,4/scale]);
   ctx.strokeRect(t.x*220+.8,t.y*220+.8,218.4,218.4);ctx.setLineDash([]);
   ctx.font=(12/scale)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
   const portWidth={S:28,W:88};
   for(let i=0;i<4;i++){
    const type=t.edges[i];if(type==='L')continue;
    const w=portWidth[type];ctx.fillStyle=type==='S'?'#967c5b88':'#428c9280';
    if(i===0||i===2)ctx.fillRect(t.x*220+110-w/2,t.y*220+(i===0?0:217),w,3);
    else ctx.fillRect(t.x*220+(i===1?217:0),t.y*220+110-w/2,3,w);
   }
  }
  ctx.restore();
 }
}
function opts(){
 return {large:$('showLarge').checked,fine:$('showFine').checked,
  edges:$('showEdges').checked,access:$('showAccess').checked,
  topology:$('showTopology').checked};
}
function paintSelected(){
 if(!ready)return;
 const e=selected,t=M.makeTile(e.id,e.rotation);
 paintBoard($('hero'),[t],{...opts(),zoom,view:{x:110,y:110},panX:pan.x,panY:pan.y});
 const neighbours=M.neighbours(e.id,e.rotation);
 paintBoard($('neighbours'),neighbours.tiles,{...opts(),joined:true,view:{x:110,y:110},zoom:1});
 $('connections').replaceChildren(...neighbours.links.map(link=>{
  const el=document.createElement('div');el.className='connection';
  const strong=document.createElement('strong');strong.textContent=link.direction.toUpperCase()+' · '+link.type;
  el.append(strong,document.createTextNode(' — '+C.get(link.identity).name+' · '+(link.rotation*90)+'°'));
  return el;
 }));
}
function showEntry(e){
 selected=e;zoom=1;pan={x:0,y:0};
 $('pickedTitle').textContent=e.name;$('pickedFamily').textContent=e.category.toUpperCase()+' · '+e.role;
 $('pickedMeta').textContent=e.signature+' · '+(e.rotation*90)+'° · '+e.key+' · '+e.large.length+' large / '+e.fine.length+' fine';
 $('zoom1').setAttribute('aria-pressed','true');$('zoom3').setAttribute('aria-pressed','false');
 for(const btn of document.querySelectorAll('.tile-card'))btn.setAttribute('aria-current',String(btn.dataset.key===e.key));
 const chips=[...e.large.map(id=>({id,layer:'large'})),...e.fine.map(id=>({id,layer:'fine'}))];
 $('paintingAssets').replaceChildren();
 const summary=document.createElement('p');summary.textContent='Actual source components: '+e.large.length+' large, '+e.fine.length+' fine'+(e.model?' and an authored continuous wall':'')+'.';
 $('paintingAssets').append(summary);
 for(const obj of chips){
  const record=files?.byId[obj.id],chip=document.createElement('a');chip.className='asset-chip';
  chip.dataset.status=record?.certification==='v3-certified-use'?'certified':record?'candidate':'missing';
  chip.href=record?.path||'#audit';chip.textContent=obj.id+' · '+(record?.certification==='v3-certified-use'?'certified for V3 use':record?'review candidate':'missing manifest');
  chip.title=record?.sha256||'No checksum contract';$('paintingAssets').append(chip);
 }
 $('gaps').replaceChildren(...e.notes.map(n=>{const li=document.createElement('li');li.textContent=n;return li;}));
 if(e.large.some(id=>files?.byId[id]?.certification!=='v3-certified-use')){
  const li=document.createElement('li');li.textContent='Candidate painted assets require human composition and historical review, not just a passing hash check.';$('gaps').append(li);
 }
 paintSelected();
}
function filtered(){
 const query=filter.toLowerCase();
 return all.filter(e=>(family==='all'||e.category===family)&&
  (!query||[e.name,e.id,e.role,e.signature,...e.large,...e.fine].join(' ').toLowerCase().includes(query)));
}
async function renderCards(){
 const cards=$('cards');cards.replaceChildren();const list=filtered();
 $('galleryCount').textContent=list.length+' of 30 source-rendered orientations · 19 stable identities';
 if(!ready)return;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=356;
 const r=makeRenderer(canvas);
 // Use a SINGLE canvas/compositor for the entire gallery. It preserves the
 // exact phase of the live renderer without keeping 30 large texture caches.
 for(let i=0;i<list.length;i++){
  const e=list[i],t=M.makeTile(e.id,e.rotation);
  paintBoard(canvas,[t],{view:{x:110,y:110},zoom:1,force:true});
  const card=document.createElement('button');card.type='button';card.className='tile-card';card.dataset.key=e.key;
  card.setAttribute('aria-current',String(e.key===selected.key));
  const img=new Image();img.alt=e.name+', '+(e.rotation*90)+' degrees, genuine painted tile composition';img.src=canvas.toDataURL('image/png');
  const name=document.createElement('span');name.className='name';name.textContent=e.name;
  const meta=document.createElement('span');meta.className='meta';meta.textContent=e.signature+' · '+(e.rotation*90)+'° · '+e.large.length+' large / '+e.fine.length+' fine';
  const gap=document.createElement('span');gap.className='note';gap.textContent=e.large.length===0?'Missing large artwork':e.large.length===1?'Sparse composition':'Review composition';
  card.append(img,name,meta,gap);card.addEventListener('click',()=>showEntry(e));
  cards.append(card);
  if(i%4===3)await new Promise(resolve=>requestAnimationFrame(resolve));
 }
}
function showInventory(){
 const search=$('assetFilter').value.trim().toLowerCase(),status=$('assetStatus').value,rows=$('inventoryRows');rows.replaceChildren();
 const matched=files.records.filter(a=>{
  const category=a.active?(a.certification==='v3-certified-use'?'v3-certified-use':'candidate'):'archived';
  return (status==='all'||category===status)&&(!search||[a.id,a.path,a.sha256,a.layer,a.certification].join(' ').toLowerCase().includes(search));
 });
 $('assetFilteredCount').textContent=matched.length+' matching original binaries';
 const fragment=document.createDocumentFragment();
 for(const a of matched){
  const tr=document.createElement('tr');const td1=document.createElement('td'),td2=document.createElement('td'),td3=document.createElement('td'),td4=document.createElement('td');
  const title=document.createElement('b');title.textContent=a.id;td1.append(title,document.createElement('br'),document.createTextNode(a.layer));
  const link=document.createElement('a');link.href=a.path;link.textContent=a.path;td2.append(link,document.createElement('br'),document.createTextNode((a.pixels||[]).join(' × ')+' px'));
  const code=document.createElement('code');code.textContent=a.sha256;td3.append(code,document.createElement('br'),document.createTextNode(a.bytes.toLocaleString()+' bytes'));
  const badge=document.createElement('span');badge.className='state-flag '+(!a.active?'archived':a.certification==='v3-certified-use'?'':'pending');badge.textContent=a.certification;
  td4.append(badge,document.createElement('br'),document.createTextNode(a.productionApproved?'Production approved':'NOT production approved'),
   document.createElement('br'),document.createTextNode(a.sourceMasterInRepo?'PNG master recorded in repo':'Source PNG not committed / not verified'));
  tr.append(td1,td2,td3,td4);fragment.append(tr);
 }
 rows.append(fragment);
}
function bind(){
 $('search').addEventListener('input',e=>{filter=e.target.value;renderCards();});
 $('family').addEventListener('change',e=>{family=e.target.value;renderCards();});
 $('zoom1').onclick=()=>{zoom=1;pan={x:0,y:0};$('zoom1').setAttribute('aria-pressed','true');$('zoom3').setAttribute('aria-pressed','false');paintSelected();};
 $('zoom3').onclick=()=>{zoom=3;pan={x:0,y:0};$('zoom1').setAttribute('aria-pressed','false');$('zoom3').setAttribute('aria-pressed','true');paintSelected();};
 $('resetView').onclick=()=>{pan={x:0,y:0};paintSelected();};
 for(const id of ['showLarge','showFine','showEdges','showAccess','showTopology'])$(id).addEventListener('change',paintSelected);
 $('assetFilter').addEventListener('input',showInventory);$('assetStatus').addEventListener('change',showInventory);
 $('showInventory').onclick=()=>{$('audit').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});$('assetFilter').focus({preventScroll:true});};
 const c=$('hero');
 c.addEventListener('pointerdown',e=>{gesture={x:e.clientX,y:e.clientY,startX:pan.x,startY:pan.y};c.setPointerCapture(e.pointerId);});
 c.addEventListener('pointermove',e=>{if(!gesture||zoom===1)return;
  const rect=c.getBoundingClientRect(),scale=c.width/rect.width;
  pan={x:gesture.startX+(e.clientX-gesture.x)*scale,y:gesture.startY+(e.clientY-gesture.y)*scale};paintSelected();
 });
 c.addEventListener('pointerup',()=>gesture=null);c.addEventListener('pointercancel',()=>gesture=null);
 c.addEventListener('keydown',e=>{if(zoom===1)return;const d={ArrowUp:[0,45],ArrowDown:[0,-45],ArrowLeft:[45,0],ArrowRight:[-45,0]}[e.key];
  if(d){e.preventDefault();pan.x+=d[0];pan.y+=d[1];paintSelected();}
 });
}
async function boot(){
 bind();
 const manifestEntries=await Promise.all(Object.entries(M.MANIFESTS).map(async([name,url])=>{
  const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw Error('Cannot load original manifest '+url+' HTTP '+response.status);
  return [name,await response.json()];
 }));
 files=M.inventory(Object.fromEntries(manifestEntries));
 if(files.counts.productionApproved!==0)throw Error('Manifest changed review status without approval audit');
 $('assetCount').textContent=files.counts.total;$('certifiedCount').textContent=files.counts.v3Certified;
 $('statusLabel').textContent='Review only';
 $('identityCount').textContent=C.list.length;$('orientationCount').textContent=all.length;
 showInventory();
 $status('Source SHA-256 contracts loaded for '+files.counts.total+' original binaries; loading painted architecture and textures…');
 source=await R.load();
 // Check every referenced large/fine source belongs to the real manifest; do
 // not pretend missing images were loaded by substituting procedural art.
 for(const e of all)for(const id of [...e.large,...e.fine]){
  if(!files.byId[id]||!source.images[id])throw Error('Untracked or unavailable source '+id+' in '+e.key);
 }
 ready=true;showEntry(all[0]);await renderCards();
 $status('ART-A READY · 19 identities / 30 authored orientations · '+files.counts.total+' checksum-specified binaries · all artwork sourced from V3 manifests; no approvals inferred.');
}
window.YangzhouV3ArtAtlasUI={ready:()=>ready,all:()=>all,selected:()=>selected,inventory:()=>files,
 frame:(name)=>$(name),draw:paintSelected};
boot().catch(e=>{$status('Artwork atlas blocked: '+e.message,true);console.error(e);});
})();
