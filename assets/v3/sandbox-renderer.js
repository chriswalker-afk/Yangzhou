/* PR61: reusable world-space compositor; source paintings never rotate. */
(function(root){
'use strict';
const w=root, M=w.YangzhouV3Sandbox, G=w.YangzhouV3Geometry,E=w.YangzhouV3Edges,
 L=w.YangzhouV3AllLayer2Review,F=w.YangzhouV3FineDetails,W=w.YangzhouV3WallGeometry,
 materials=w.YangzhouV3Materials,roof=w.YangzhouV3WallRoofTexture,faces=w.YangzhouV3WallFaceMaterials,
 paving=w.YangzhouV3CourtyardPaving,walkway=w.YangzhouV3CourtyardWalkway,gate=w.YangzhouV3MoonGate,
 bank=w.YangzhouV3CanalBankArt,verge=w.YangzhouV3PathVergeArt;
async function json(path){const r=await fetch(path);if(!r.ok)throw Error(path+' HTTP '+r.status);return r.json();}
async function verified(p){
 const r=await fetch(p.path);if(!r.ok)throw Error(p.path+' HTTP '+r.status);
 const b=await r.blob();
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
 if(b.size!==p.bytes||sha!==p.sha256)throw Error('Artwork integrity: '+p.path);
 const img=await createImageBitmap(b),dims=p.pixelDimensions||[p.width,p.height];
 if(img.width!==dims[0]||img.height!==dims[1])throw Error('Artwork dimensions: '+p.path);
 return img;
}
async function load(){
 const [cert,seven,three,fine]=await Promise.all(['assets/v3/layer2-art-certification.json','assets/v3/large/seven-candidates-manifest.json','assets/v3/large/three-latest-candidates-manifest.json','assets/v3/fine/manifest.json'].map(json));
 const list=[...cert.assets.filter(a=>L.CERTIFIED_IDS.includes(a.id)).map(a=>({id:a.id,prepared:{path:a.image,bytes:a.bytes,sha256:a.sha256,pixelDimensions:a.pixelDimensions}})),...seven.newAssets,...three.newAssets,...fine.assets];
 if(list.length!==42||new Set(list.map(a=>a.id)).size!==42||![...L.ALL_IDS,...F.IDS].every(id=>list.some(a=>a.id===id)))throw Error('Artwork catalogue mismatch');
 const [pairs,base,roofImage,faceResult,pavingImage,walkwayImage,gateImage,bankImage,vergeImage]=await Promise.all([
 Promise.all(list.map(async a=>[a.id,await verified(a.prepared)])),materials.loadAll(),roof.loadFromGitHub(),faces.loadAll(),paving.load(),walkway.load(),gate.loadFromGitHub(),bank.load(),verge.load()]);
 if(Object.keys(base.images).length!==3||Object.keys(faceResult.images).length!==2)throw Error('Required materials missing');
 return {images:Object.fromEntries(pairs),base:base.images,roofImage,faceResult,pavingImage,walkwayImage,gateImage,bankImage,vergeImage};
}
function compositor(ctx,a,compose=M.compose){
 const patterns=Object.fromEntries(materials.ids.map(id=>[id,materials.makePattern(ctx,a.base[id],materials.periodById[id])]));
 const paint={stone:patterns.stone,water:patterns.water,pathVerge:'#b7a58b',pathContact:'#84947c',canalBank:'#b5a38a',canalContact:'#5e8075',bridgeEdge:'#b4a990',bridgeContact:'#6e8176'};
 const cache=new Map();
 function entry(t){const k=[t.x,t.y,t.id,t.rotation,t.variant,t.seed,t.identity||'',t.cardId||''].join(':');if(!cache.has(k)){if(cache.size>=400)cache.clear();cache.set(k,compose(t));}return cache.get(k);}
 function draw(t,{fine=true,paintedEdges=true}={}){
  const e=entry(t),ox=t.x*220,oy=t.y*220;
  ctx.save();ctx.beginPath();ctx.rect(ox,oy,220,220);ctx.clip();
  ctx.fillStyle=patterns.grass;ctx.fillRect(ox,oy,220,220);
  E.draw(ctx,E.compile(G.compile(t.edges)),paint,{x:ox,y:oy,edges:true,bridgeSpriteMode:t.edges.join('')==='WSWS',
    paintedBankOverlay:paintedEdges?(c,compiled,p)=>bank.draw(c,compiled,a.bankImage,p):undefined,
    paintedVergeOverlay:paintedEdges?(c,compiled,p)=>verge.draw(c,compiled,a.vergeImage,p):undefined});
  if(e.model&&e.audit.valid){
   if(e.model.id==='rectangle')paving.paint(ctx,e.tile,e.model,a.pavingImage,{valid:true});
   walkway.paint(ctx,e.tile,e.model,W.compile(e.model),a.walkwayImage,{valid:true});
  }
  L.draw(ctx,e,a.images);
  if(e.model){
   const result=W.draw(ctx,e.model,e.tile,{showGates:false,showJoints:false,profilePainter:w.YangzhouV3WallProfile,roofPainter:roof,roofImage:a.roofImage,materialPainter:faces,plasterImage:a.faceResult.images.plaster,stoneImage:a.faceResult.images.stone,moonGatePainter:gate,moonGateImage:a.gateImage,showMoonGateGround:true,moonGateGround:{model:e.model,walkwayPainter:walkway,walkwayImage:a.walkwayImage,pavingPainter:paving,pavingImage:a.pavingImage}});
   if(!result.drawn)throw Error('Wall rendering rejected: '+result.issues.join('; '));
  }
  if(fine)F.draw(ctx,{tiles:[{tile:e.tile,art:e.details}]},a.images);
  if(e.bridgeGap){ctx.fillStyle='#f4e8c8';ctx.fillRect(ox+9,oy+9,83,28);ctx.font='10px system-ui';ctx.fillStyle='#6a472a';ctx.textAlign='center';ctx.fillText('Bridge art',ox+50.5,oy+20);ctx.fillText('pending',ox+50.5,oy+32);}
  ctx.restore();return e;
 }
 return {draw,entry};
}
w.YangzhouV3SandboxRenderer={load,compositor};
})(window);