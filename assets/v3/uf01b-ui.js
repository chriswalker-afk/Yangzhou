(function(){
'use strict';
const $=id=>document.getElementById(id),U=window.YangzhouUF00,N=window.YangzhouUF01B,C=window.YangzhouV3Catalogue,R=window.YangzhouV3SandboxRenderer,L=window.YangzhouV3AllLayer2Review,F=window.YangzhouV3FineDetails,W=window.YangzhouV3WallGeometry;
const t=U.tile('crossroads','SSSS');let assets,img,ready=false,zoom=1,after=true,manifest;const renderers=new Map();
function renderer(c){if(renderers.has(c))return renderers.get(c);const ctx=c.getContext('2d'),base=R.compositor(ctx,assets,t=>({...C.compose(t),art:[],details:[],model:null,audit:null}));const r={ctx,base};renderers.set(c,r);return r;}
function repeat(ctx,img,period,b){ctx.save();ctx.beginPath();ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();for(let x=Math.floor(b.x/period)*period;x<b.x+b.w;x+=period)for(let y=Math.floor(b.y/period)*period;y<b.y+b.h;y+=period)ctx.drawImage(img,x,y,period,period);ctx.restore();}
function draw(c,useNew,z=1){
 const {ctx,base}=renderer(c),s=N.scene(t,useNew),scale=c.width/(220/z),x=z===1?110:48,y=z===1?110:172;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#dedbce';ctx.fillRect(0,0,c.width,c.height);ctx.setTransform(scale,0,0,scale,c.width/2-x*scale,c.height/2-y*scale);ctx.save();ctx.beginPath();ctx.rect(0,0,220,220);ctx.clip();
 base.draw(t,{fine:false,paintedEdges:true});
 for(const p of s.plots){for(const b of p.paving)repeat(ctx,assets.pavingImage,96,b);for(const b of p.beds)repeat(ctx,assets.base.grass,440,b);}
 L.draw(ctx,{tile:s.tile,art:s.art.filter(a=>a.id!=='U01')},assets.images);if(useNew)N.paint(ctx,img,t);
 for(const p of s.plots){const w=W.draw(ctx,p.wall,s.tile,{showGates:false,showJoints:false,profilePainter:window.YangzhouV3WallProfile,roofPainter:window.YangzhouV3WallRoofTexture,roofImage:assets.roofImage,materialPainter:window.YangzhouV3WallFaceMaterials,plasterImage:assets.faceResult.images.plaster,stoneImage:assets.faceResult.images.stone});if(!w.drawn)throw Error('Wall renderer rejected '+p.id);}
 F.draw(ctx,{tiles:[{tile:s.tile,art:s.details}]},assets.images);
 if(useNew&&$('guides').checked){ctx.strokeStyle='#477b58';ctx.lineWidth=1;ctx.setLineDash([3,2]);for(const b of [N.box,N.approach])ctx.strokeRect(b.x,b.y,b.w,b.h);ctx.setLineDash([]);ctx.fillStyle='#477b58';ctx.font='bold 5px system-ui';ctx.fillText('N ↑',N.box.x+1,N.box.y-2);}
 ctx.restore();
}
function redraw(){if(!ready)return;draw($('before'),false);draw($('after'),true);draw($('detail'),after,zoom);for(const [id,on] of [['detailBefore',!after],['detailAfter',after],['zoom1',zoom===1],['zoom3',zoom===3]])$(id).setAttribute('aria-pressed',String(on));}
async function exact(r){const response=await fetch(r.path,{cache:'no-store'});if(!response.ok)throw Error('Missing required artwork '+r.path);const bytes=await response.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');if(bytes.byteLength!==r.bytes||hash!==r.sha256)throw Error('Artwork hash/size mismatch: '+r.path);return bytes;}
async function init(){try{
 assets=await R.load();draw($('before'),false);const response=await fetch('assets/v3/urban-fabric/u01-provenance.json',{cache:'no-store'});if(!response.ok)throw Error('Missing U01 provenance');manifest=await response.json();
 if(manifest.master.sha256!=='1a83c33dc76d25284ea9060b74545a7aadc1f6781edcc4a61ac23b290762f24b'||manifest.runtime.sha256!=='fe4006bf93b62b88458e65d10599df69f543439dbda9afdf0540024b8bf0ec81')throw Error('Unexpected approved provenance');
 const [,raw]=await Promise.all([exact(manifest.master),exact(manifest.runtime)]);const url=URL.createObjectURL(new Blob([raw],{type:'image/webp'}));img=new Image();img.src=url;await img.decode();if(img.naturalWidth!==768||img.naturalHeight!==461)throw Error('Unexpected U01 runtime dimensions');
 $('sprite').src=url;$('sprite').hidden=false;window.addEventListener('pagehide',()=>URL.revokeObjectURL(url),{once:true});
 N.audit(t);$('geometry').textContent='Physical envelope, road buffer and unclaimed north approach reserve clear. No scoring access asserted.';$('sha').textContent=manifest.runtime.sha256;
 ready=true;redraw();$('loadStatus').textContent='Exact approved master and runtime verified · review only';$('loadStatus').dataset.ready='true';$('loadStatus').dataset.error='false';
 }catch(e){ready=false;$('loadStatus').textContent='UF-01B review blocked: '+e.message;$('loadStatus').dataset.error='true';console.error(e);}}
$('guides').onchange=redraw;$('detailBefore').onclick=()=>{after=false;redraw();};$('detailAfter').onclick=()=>{after=true;redraw();};$('zoom1').onclick=()=>{zoom=1;redraw();};$('zoom3').onclick=()=>{zoom=3;redraw();};
window.YangzhouUF01BUI={ready:()=>ready,manifest:()=>manifest,audit:()=>N.audit(t),zoom:()=>zoom,after:()=>after};init();
})();