/* UF-00 isolated review UI. No storage, mutations, scoring or replacement art. */
(function(){
'use strict';
const $=id=>document.getElementById(id),U=window.YangzhouUF00,
 C=window.YangzhouV3Catalogue,B=window.YangzhouV3ArtBScene,
 R=window.YangzhouV3SandboxRenderer,L=window.YangzhouV3AllLayer2Review,
 F=window.YangzhouV3FineDetails,W=window.YangzhouV3WallGeometry,
 A=window.YangzhouV3ArtAtlas,Tea=window.YangzhouV3TeaAccess,
 Landmark=window.YangzhouV3LandmarkAccess,Final=window.YangzhouV3FinalAccess;
const cross=U.tile('crossroads','SSSS'),district=U.district(),report=U.audit();
let assets=null,ledger=null,mode='strict',zoom=1,quarter='NW',referenceURL=null,ready=false;
const renderers=new Map();
function renderer(c){
 if(renderers.has(c))return renderers.get(c);
 const ctx=c.getContext('2d'),plain=R.compositor(ctx,assets,C.compose);
 const base=R.compositor(ctx,assets,t=>({...C.compose(t),art:[],details:[],model:null,audit:null}));
 const old=R.compositor(ctx,assets,B.compose);
 const r={ctx,plain,base,old};renderers.set(c,r);return r;
}
function reset(c,world,x,y){
 const {ctx}=renderer(c),s=c.width/world;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);
 ctx.fillStyle='#dedbce';ctx.fillRect(0,0,c.width,c.height);
 ctx.setTransform(s,0,0,s,c.width/2-x*s,c.height/2-y*s);return ctx;
}
function repeat(ctx,img,period,box,ox,oy){
 const x=box.x+ox,y=box.y+oy,r=x+box.w,b=y+box.h;
 ctx.save();ctx.beginPath();ctx.rect(x,y,box.w,box.h);ctx.clip();
 for(let a=Math.floor(x/period)*period;a<r;a+=period)
  for(let z=Math.floor(y/period)*period;z<b;z+=period)
   ctx.drawImage(img,a,z,period,period);
 ctx.restore();
}
function guide(ctx,t,scene){
 const ox=t.x*220,oy=t.y*220;
 ctx.save();ctx.lineWidth=.9;ctx.strokeStyle='#91603d';
 ctx.setLineDash([3,2]);
 for(const p of scene.plots){
  ctx.strokeRect(ox+p.box.x+.6,oy+p.box.y+.6,p.box.w-1.2,p.box.h-1.2);
  const b=U.bounds(p.art);ctx.strokeStyle=p.contextual?'#477b58':'#a45432';
  ctx.strokeRect(ox+b.x,oy+b.y,b.w,b.h);
  ctx.fillStyle='#fcf8e9e8';ctx.fillRect(ox+p.box.x+3,oy+p.box.y+3,19,8);
  ctx.fillStyle='#31483b';ctx.font='bold 5px system-ui';ctx.fillText(p.id,ox+p.box.x+5,oy+p.box.y+9);
 }
 ctx.setLineDash([]);ctx.strokeStyle='#795b37';ctx.strokeRect(ox+96,oy,28,220);ctx.strokeRect(ox,oy+96,220,28);
 ctx.restore();
}
function paintCross(c,t){
 const {ctx,base}=renderer(c),s=U.scene(t,mode),ox=t.x*220,oy=t.y*220;
 ctx.save();ctx.beginPath();ctx.rect(ox,oy,220,220);ctx.clip();
 base.draw(t,{fine:false,paintedEdges:true});
 for(const p of s.plots){
  for(const r of p.paving)repeat(ctx,assets.pavingImage,96,r,ox,oy);
  for(const r of p.beds)repeat(ctx,assets.base.grass,440,r,ox,oy);
 }
 // Only original decoded images; trial objects are never returned by catalogue.compose.
 L.draw(ctx,{tile:s.tile,art:s.art},assets.images);
 for(const p of s.plots){
  const w=W.draw(ctx,p.wall,s.tile,{showGates:false,showJoints:false,
   profilePainter:window.YangzhouV3WallProfile,
   roofPainter:window.YangzhouV3WallRoofTexture,roofImage:assets.roofImage,
   materialPainter:window.YangzhouV3WallFaceMaterials,
   plasterImage:assets.faceResult.images.plaster,stoneImage:assets.faceResult.images.stone});
  if(!w.drawn)throw Error('Original wall renderer rejected '+p.id+': '+w.issues.join('; '));
 }
 F.draw(ctx,{tiles:[{tile:s.tile,art:s.details}]},assets.images);
 if($('guides').checked)guide(ctx,t,s);
 ctx.restore();return s;
}
function paintOriginal(c,t,board){
 const {ctx,old}=renderer(c);
 ctx.save();ctx.beginPath();ctx.rect(t.x*220,t.y*220,220,220);ctx.clip();
 old.draw(t,{fine:true,paintedEdges:true});
 Tea.draw(ctx,t,assets.walkwayImage);Landmark.paint(ctx,board,t,assets.walkwayImage);Final.paint(ctx,board,t,assets.walkwayImage);
 ctx.restore();
}
function redraw(){
 if(!ready)return;
 reset($('old'),220,110,110);renderer($('old')).plain.draw(cross,{fine:true,paintedEdges:true});
 reset($('proposed'),220,110,110);const s=paintCross($('proposed'),cross);
 const plot=s.plots.find(p=>p.id===quarter);
 reset($('detail'),220/zoom,zoom===1?110:plot.box.x+plot.box.w/2,zoom===1?110:plot.box.y+plot.box.h/2);paintCross($('detail'),cross);
 reset($('district'),660,110,110);
 for(const t of district){if(t.identity==='crossroads')paintCross($('district'),t);else paintOriginal($('district'),t,district);}
 const count=s.plots.filter(p=>p.contextual).length;
 $('proposalTitle').textContent=mode==='strict'?'02 · Strict four-parcel study':'02 · Unapproved roof massing';
 $('modeNote').textContent=mode==='strict'?'Four source-safe placements':'Three contextual failures — not gameplay';
 $('compositionSummary').textContent=mode==='strict'?
  'Four real paved parcels, existing wall textures and source-eligible focal pieces. The missing built frontage is visible.':
  'Three original roof placements fit the physical envelope but fail original context/facing approval. Visual trial only; no new activity.';
 $('plotName').textContent=plot.name;$('plotStatus').textContent=plot.status;
 $('plotReason').textContent=plot.reason;$('plotAsset').textContent=plot.art.id+' · '+U.bounds(plot.art).w+' × '+U.bounds(plot.art).h;
 $('quarterStats').textContent=count+'/4 placements pass source context in this view. '+s.details.length+' fine details passed the independent clearance checks.';
 $('strict').setAttribute('aria-pressed',String(mode==='strict'));$('trial').setAttribute('aria-pressed',String(mode==='trial'));
 $('zoom1').setAttribute('aria-pressed',String(zoom===1));$('zoom3').setAttribute('aria-pressed',String(zoom===3));
}
function el(tag,txt){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;}
function row(target,values){const tr=el('tr');for(const value of values){const td=el('td');if(value instanceof Node)td.append(value);else td.textContent=value;tr.append(td);}target.append(tr);}
function tables(){
 $('districtTable').replaceChildren();
 for(const line of U.GRID){const tr=el('tr');for(const [id,sig] of line){const td=el('td',C.get(id).name);td.dataset.cross=String(id==='crossroads');td.append(el('small',sig));tr.append(td);} $('districtTable').append(tr);}
 $('fitRows').replaceChildren();
 for(const a of report.assets)row($('fitRows'),[a.id,a.width+' × '+a.height,a.boxFits75?'Fits envelope':'Too large',
  a.strictPlots.join(', ')||'Not placed',a.trialPlots.map(p=>p.plot+' · '+(p.contextual?'passes':'unapproved')).join('; ')||'Not placed']);
 $('counts').textContent=report.assets.length+' original large sources';
 $('gapRows').replaceChildren();
 for(const [code,title,reason] of report.gaps){const div=el('div');div.className='gap-card';div.append(el('strong',code+' · '+title),el('p',reason));$('gapRows').append(div);}
}
function showLedger(){
 const q=$('ledgerFilter').value.trim().toLowerCase(),all=ledger.records;
 const records=all.filter(r=>[r.id,r.path,r.sha256,r.certification].join(' ').toLowerCase().includes(q));
 $('ledgerRows').replaceChildren();
 const used=new Set([...report.strict,...report.trial].flatMap(p=>[p.art.id,...p.details.map(f=>f.id)]));
 for(const r of records){
  const file=el('a',r.path);file.href=r.path;file.target='_blank';file.rel='noopener';
  const hash=el('code',r.sha256+' · '+r.bytes+' bytes');
  row($('ledgerRows'),[r.id+(used.has(r.id)?' · Cross study':''),file,hash,r.certification+' · '+(r.active?'active source':'archived')]);
 }
 $('ledgerCount').textContent=records.length+' / '+all.length+' records';
}
async function init(){
 try{
  tables();
  const manifests=await Promise.all(Object.entries(A.MANIFESTS).map(async ([key,path])=>{
   const r=await fetch(path,{cache:'no-store'});if(!r.ok)throw Error(path+' HTTP '+r.status);return [key,await r.json()];
  }));
  ledger=A.inventory(Object.fromEntries(manifests));
  assets=await R.load();
  ready=true;redraw();showLedger();
  $('loadStatus').textContent='Original artwork loaded · '+ledger.records.length+' source records · 19 identities / 30 orientations unchanged · 12 legal district joins · review only';
  $('loadStatus').dataset.error='false';$('loadStatus').dataset.ready='true';
 }catch(e){ready=false;$('loadStatus').textContent='UF-00 review blocked: '+e.message;$('loadStatus').dataset.error='true';console.error(e);}
}
$('strict').onclick=()=>{mode='strict';redraw();};
$('trial').onclick=()=>{mode='trial';redraw();};
$('guides').onchange=redraw;
$('quarter').onchange=()=>{quarter=$('quarter').value;redraw();};
$('zoom1').onclick=()=>{zoom=1;redraw();};
$('zoom3').onclick=()=>{zoom=3;redraw();};
$('ledgerFilter').oninput=()=>{if(ledger)showLedger();};
$('referenceFile').onchange=()=>{
 const f=$('referenceFile').files[0];if(!f)return;
 if(referenceURL)URL.revokeObjectURL(referenceURL);
 referenceURL=URL.createObjectURL(f);
 $('referenceImage').onload=()=>{$('referenceImage').hidden=false;$('referencePlaceholder').hidden=true;};
 $('referenceImage').onerror=()=>{$('referenceImage').hidden=true;$('referencePlaceholder').hidden=false;};
 $('referenceImage').src=referenceURL;
};
window.addEventListener('pagehide',()=>{if(referenceURL)URL.revokeObjectURL(referenceURL);});
window.YangzhouUF00UI={ready:()=>ready,mode:()=>mode,zoom:()=>zoom,quarter:()=>quarter,
 report:()=>report,ledger:()=>ledger,scene:()=>U.scene(cross,mode)};
init();
})();