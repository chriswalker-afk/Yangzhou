'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{chromium}=require('playwright');
const dir='artifacts/v3/pr61';fs.mkdirSync(dir,{recursive:true});
const M=require('../assets/v3/sandbox-model.js'),T=require('../tile-topology.js');
let s=M.initial(71);const cs=T.archetypes.flatMap(a=>[0,1,2,3].map(r=>M.selection(a.id,r)));
while(s.tiles.length<80){let n=s.tiles.length;for(let i=0;i<cs.length;i++){const c=cs[(n*13+i*7)%cs.length],p=M.legalPositions(s,c);if(p.length){const q=p[n*17%p.length];s=M.place(s,q.x,q.y,c);break;}}}
const raw=M.serialise(s),manifest=[];

// An explicitly authored legal route fixture with both bridge orientations.
const pick=(sig)=>{const c=cs.find(c=>T.rotateEdges(T.archetypes.find(a=>a.id===c.id).edges,c.rotation).join('')===sig);if(!c)throw Error(sig);return c;};
let fixture=M.initial(71);
for(const [x,y,sig] of [[1,0,'SLSL'],[1,1,'SWSW'],[0,1,'LWLW'],[2,1,'LLWW'],[1,2,'SSLL'],[2,2,'WSWS'],[3,2,'LSLS'],[2,3,'WLWL'],[2,4,'WWLW']])fixture=M.place(fixture,x,y,pick(sig));
const fixtureRaw=M.serialise(fixture);
async function pixelProof(page){
 const result=await page.evaluate(async()=>{
  const M=window.YangzhouV3Sandbox,R=window.YangzhouV3SandboxRenderer,T=window.YangzhouTileTopology,
    material=window.YangzhouV3Materials;
  const a=await R.load();
  const surface=()=>{const c=document.createElement('canvas');c.width=880;c.height=440;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.setTransform(2,0,0,2,440,0);return ctx;};
  const tile=(id,r,x=0)=>M.tileAt(x,0,M.selection(id,r),71);
  const pair=(id,r,paintedEdges)=>{const c=surface(),renderer=R.compositor(c,a);renderer.draw(tile(id,r,-1),{fine:false,paintedEdges});renderer.draw(tile(id,r,0),{fine:false,paintedEdges});return c;};
  const reference=id=>{const c=surface();c.fillStyle=material.makePattern(c,a.base[id],material.periodById[id]);c.fillRect(-220,0,440,220);return c;};
  const diff=(a,b,x,y,w,h)=>{const aa=a.getImageData(x,y,w,h).data,bb=b.getImageData(x,y,w,h).data;let delta=0;for(let i=0;i<aa.length;i++)delta+=Math.abs(aa[i]-bb[i]);return delta;};
  const street=pair('street-straight',1,true),flatStreet=pair('street-straight',1,false);
  const canal=pair('canal-straight',1,true),flatCanal=pair('canal-straight',1,false);
  const stone=reference('stone'),water=reference('water'),grass=reference('grass');
  const diagnostic=surface(),diag=R.compositor(diagnostic,a).draw(tile('stone-bridge',1),{fine:false});
  const painted=surface(),paint=R.compositor(painted,a).draw(tile('stone-bridge',0),{fine:false});
  return {streetSeam:diff(street,stone,432,212,16,16),canalSeam:diff(canal,water,432,212,16,16),
   grassSeam:diff(street,grass,432,4,16,8),
   vergeDelta:diff(street,flatStreet,400,182,80,10),bankDelta:diff(canal,flatCanal,400,124,80,8),
   diagnosticRoad:diff(diagnostic,stone,652,22,16,24),diagnosticWater:diff(diagnostic,water,788,212,16,16),
   paintedRoad:diff(painted,stone,460,212,20,16),paintedWater:diff(painted,water,652,106,16,16),
   diagnostic:diag.bridgeGap,painted:!paint.bridgeGap&&paint.art.some(p=>p.id==='stone-bridge-parapets-01')};
 });
 // Exact integer-scale reference pixels on route cores, across seams, and outside the artwork envelope.
 for(const name of ['streetSeam','canalSeam','grassSeam','diagnosticRoad','diagnosticWater','paintedRoad','paintedWater'])A.equal(result[name],0,name+': '+JSON.stringify(result));
 A(result.vergeDelta>100&&result.bankDelta>100,JSON.stringify(result));
 A(result.diagnostic&&result.painted,JSON.stringify(result));
 console.log('PR61 real compositor pixel proof '+JSON.stringify(result));
}

async function snap(page,label){const path=dir+'/'+label+'.png';await page.screenshot({path,animations:'disabled'});const b=fs.readFileSync(path);manifest.push({path,sha256:crypto.createHash('sha256').update(b).digest('hex'),bytes:b.length});}
async function run(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{for(const [width,height] of [[1440,900],[1024,768],[768,1024],[844,390],[390,844]].filter(([w,h])=>!process.env.PR61_VIEWPORT||process.env.PR61_VIEWPORT===w+'x'+h)){
 const label=width+'x'+height,page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/playable-v3.html');
 await page.waitForFunction(()=>window.YangzhouV3SandboxUI?.ready(),null,{timeout:120000});
 await page.waitForTimeout(300);
 // Core controls must be visible without scrolling the compact dock.
 const dock=await page.evaluate(()=>{
  const a=document.querySelector('aside').getBoundingClientRect();
  const ids=['status','selectTile','rotate','variant','positions','place','undo','reset','save','load','export','import','guides'];
  return ids.map(id=>{const r=document.getElementById(id).getBoundingClientRect();return {id,visible:r.top>=a.top-1&&r.bottom<=a.bottom+1&&r.right<=a.right+1&&r.left>=a.left-1};});
 });
 A(dock.every(x=>x.visible),label+' dock: '+JSON.stringify(dock));
 A.match(await page.locator('#status').textContent(),/42 \/ 42/);
 A.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 A(await page.locator('#board').evaluate(c=>c.getBoundingClientRect().height>=150));
 if(width===1440&&height===900)await pixelProof(page);
 const count=()=>page.evaluate(()=>window.YangzhouV3SandboxUI.state().tiles.length);
 A.equal(await count(),1);
 await page.locator('#positions').selectOption({index:1});await page.waitForTimeout(150);await snap(page,label+'-ghost');
 await page.locator('#place').click();A.equal(await count(),2);
 await page.locator('#save').click();await page.locator('#undo').click();A.equal(await count(),1);
 await page.locator('#load').click();A.equal(await count(),2);
 await page.locator('#rotate').click();A.equal(await page.evaluate(()=>window.YangzhouV3SandboxUI.choice().rotation),1);
 await page.locator('#variant').click();A.equal(await page.evaluate(()=>window.YangzhouV3SandboxUI.choice().variant),1);
 await page.locator('#plus').click();await page.waitForTimeout(150);await snap(page,label+'-detail');
 // Transparent raster gaps at fractional zoom were visible in the old PNGs.
 // Across the committed shared edge, all interior pixels must now be opaque.
 await page.locator('#guides').uncheck();
 for(let i=0;i<3;i++){
  await page.waitForTimeout(120);
  const proof=await page.evaluate(()=>{
   const ui=window.YangzhouV3SandboxUI,c=document.getElementById('board'),b=c.getBoundingClientRect(),cam=ui.camera(),tiles=ui.state().tiles;
   const dpr=c.width/b.width,dy=c.height/b.height;
   const t=tiles[0],n=tiles[1],px=x=>Math.round(dpr*(b.width/2+(x-cam.x)*cam.scale)),py=y=>Math.round(dy*(b.height/2+(y-cam.y)*cam.scale));
   const horizontal=t.x===n.x;
   const wx=horizontal?(t.x+.5)*220:Math.max(t.x,n.x)*220,wy=horizontal?Math.max(t.y,n.y)*220:(t.y+.5)*220;
   const x=px(wx),y=py(wy),ctx=c.getContext('2d'),data=ctx.getImageData(x-3,y-3,6,6).data;
   return {minAlpha:Math.min(...Array.from(data).filter((_,i)=>i%4===3)),scale:cam.scale};
  });
  A.equal(proof.minAlpha,255,label+' raster join '+JSON.stringify(proof));
  await page.locator('#minus').click();
 }
 await page.locator('#guides').check();
 await page.locator('#file').setInputFiles({name:'city.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 await page.waitForFunction(()=>window.YangzhouV3SandboxUI.state().tiles.length===80);
 await page.waitForTimeout(350);await snap(page,label+'-irregular');
 A.match(await page.locator('#status').textContent(),/80 \/ 250/);
 await page.locator('#save').click();
 await page.locator('#file').setInputFiles({name:'bridges.json',mimeType:'application/json',buffer:Buffer.from(fixtureRaw)});
 await page.waitForFunction(n=>window.YangzhouV3SandboxUI.state().tiles.length===n,fixture.tiles.length);
 await page.waitForTimeout(250);await snap(page,label+'-bridges');
 await page.reload();
 await page.waitForFunction(()=>window.YangzhouV3SandboxUI?.ready(),null,{timeout:120000});
 await page.locator('#load').click();A.equal(await count(),80);
 await page.locator('#file').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await page.waitForFunction(()=>document.querySelector('#hint').textContent.includes('Import failed'));A.equal(await count(),80);
 page.once('dialog',d=>d.accept());await page.locator('#reset').click();A.equal(await count(),1);
 A.deepEqual(errors,[]);A.equal(await page.evaluate(()=>window.YangzhouV3SandboxUI.ready()),true);await page.close();
 }}finally{await browser.close();fs.writeFileSync(dir+'/manifest.json',JSON.stringify(manifest,null,2));}
 console.log('PR61: viewport run(s): placement, rotation, variant, save/reload, import rejection, 80-tile board and connected bridge fixture.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
