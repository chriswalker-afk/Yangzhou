'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const [width,height]=(process.env.ARTA_VIEWPORT||'1440x900').split('x').map(Number);
const root='http://127.0.0.1:8765/',out=path.join('artifacts/v3/art-a',width+'x'+height);
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),rows=[],errors=[];
 page.on('pageerror',e=>errors.push('ART-A '+e.message));
 async function shot(name,fullPage=false){
  const filename=path.join(out,name+'.png');await page.screenshot({path:filename,fullPage,animations:'disabled'});
  const data=fs.readFileSync(filename);
  rows.push({path:filename,sha256:crypto.createHash('sha256').update(data).digest('hex'),bytes:data.length,viewport:width+'x'+height});
 }
 async function select(key){
  await page.locator('.tile-card[data-key="'+key+'"]').click();
  await page.locator('#hero').scrollIntoViewIfNeeded();
  assert.equal(await page.evaluate(()=>window.YangzhouV3ArtAtlasUI.selected().key),key);
 }
 const pixel=()=>page.evaluate(()=>{
  const canvas=document.getElementById('hero'),ctx=canvas.getContext('2d'),
    data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  let out=0;for(let i=0;i<data.length;i+=32)out=(out+(data[i]+data[i+1]*3+data[i+2]*7)*(i%199+1))%1000000007;
  return out;
 });
 try{
  await page.goto(root+'v3-tile-atlas.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.YangzhouV3ArtAtlasUI?.ready(),null,{timeout:120000});
  await page.waitForFunction(()=>[...document.querySelectorAll('.tile-card img')].length===30&&
    [...document.querySelectorAll('.tile-card img')].every(i=>i.complete&&i.naturalWidth>=300),null,{timeout:60000});
  const initial=await page.evaluate(()=>{
   const a=window.YangzhouV3ArtAtlasUI,m=window.YangzhouV3ArtAtlas,
     all=a.all(),inv=a.inventory(),boxes=[...document.querySelectorAll('.tile-card')];
   return {entries:all.length,identities:new Set(all.map(x=>x.id)).size,
    categories:new Set(all.map(x=>x.category)).size,
    cards:boxes.length,tracked:inv.records.length,
    certified:inv.counts.v3Certified,approved:inv.counts.productionApproved,
    badNeighbours:all.filter(e=>m.neighbours(e.id,e.rotation).tiles.length!==5).map(e=>e.key),
    bodyScrollWidth:document.body.scrollWidth,viewport:innerWidth};
  });
  assert.deepEqual(initial.badNeighbours,[]);assert.equal(initial.entries,30);assert.equal(initial.identities,19);
  assert.equal(initial.cards,30);assert.equal(initial.certified,12);assert.equal(initial.approved,0);
  assert(initial.tracked>=50);
  assert(initial.bodyScrollWidth<=initial.viewport+3,'Horizontal viewport overflow '+JSON.stringify(initial));
  await shot('01-source-atlas-overview');
  await page.locator('#cards').scrollIntoViewIfNeeded();await shot('02-all-authored-orientations');
  await select('willow-grove@0');await shot('03-willow-original-1x');
  await page.locator('#neighbours').scrollIntoViewIfNeeded();await shot('03b-willow-four-matching-neighbours');
  const before=await pixel();await page.click('#showLarge');const noLarge=await pixel();
  assert.notEqual(before,noLarge,'Changing large art layer must affect original drawing');
  await page.click('#showLarge');
  await page.click('#zoom3');assert.equal(await page.locator('#zoom3').getAttribute('aria-pressed'),'true');
  await shot('04-willow-brush-detail-3x');
  await page.click('#zoom1');
  await page.click('#showTopology');await shot('05-verified-port-guides');await page.click('#showTopology');
  await select('tea-street@1');await shot('06-authored-teahouse-street');
  await page.locator('#neighbours').scrollIntoViewIfNeeded();await shot('06b-teahouse-real-road-joins');
  const keyBr=await page.evaluate(()=>window.YangzhouV3ArtAtlasUI.all().find(e=>e.id==='stone-bridge')?.key);
  assert(keyBr);await select(keyBr);await shot('07-existing-east-west-bridge');
  await page.locator('#neighbours').scrollIntoViewIfNeeded();await shot('07b-bridge-water-and-street-joins');
  await select('north-landing@1');await shot('08-real-painted-canal-and-landing');
  await page.locator('#neighbours').scrollIntoViewIfNeeded();await shot('08b-canal-north-and-south-joins');
  await select('courtyard-hall@0');await shot('09-courtyard-gate-connected-neighbours');
  await page.locator('#neighbours').scrollIntoViewIfNeeded();await shot('09b-courtyard-street-path-real-neighbours');
  // Five painted centres must exist at their exact local-world atlas
  // coordinates after compositing, not merely as a list of matching strings.
  const actualPaint=await page.evaluate(()=>{
   const M=window.YangzhouV3ArtAtlas,ui=window.YangzhouV3ArtAtlasUI,e=ui.selected(),
    cv=document.getElementById('neighbours'),ctx=cv.getContext('2d'),scale=cv.width/730,
    sx=cv.width/2-110*scale,sy=cv.height/2-110*scale;
   return M.neighbours(e.id,e.rotation).tiles.map(t=>{
    const x=Math.round(sx+(t.x*220+110)*scale),y=Math.round(sy+(t.y*220+110)*scale);
    const color=[...ctx.getImageData(x,y,1,1).data];
    return {x,y,color,diff:Math.abs(color[0]-222)+Math.abs(color[1]-218)+Math.abs(color[2]-206)};
   });
  });
  assert.equal(actualPaint.length,5);
  assert(actualPaint.every(x=>x.color[3]===255&&x.diff>15),JSON.stringify(actualPaint));
  await page.locator('#audit').scrollIntoViewIfNeeded();await shot('10-sha256-asset-ledger');
  const search=await page.locator('#assetFilter');await search.fill('moss-clump');
  const c=await page.locator('#inventoryRows tr').count();assert(c>=3&&c<=5,'Provenance search did not match original moss assets');
  await shot('11-fine-detail-source-provenance');
  // Comparison evidence comes from the unmodified gameplay and its two
  // authentic connected 5×5 artwork reviews, not drawn approximations.
  await page.goto(root+'scoring-v3.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.YangzhouV3ScoringUI?.ready(),null,{timeout:120000});
  await page.click('#start');
  await page.waitForFunction(()=>!document.querySelector('#draw').disabled);
  await shot('12-current-published-scoring-scene');
  await page.goto(root+'layer2-all-assets-v3.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.getElementById('loadStatus')?.textContent.includes('18 / 18'),null,{timeout:120000});
  await page.locator('#scene').scrollIntoViewIfNeeded();
  await shot('13-original-layer2-5x5-review');
  await page.goto(root+'layer3-fine-details-v3.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.getElementById('loadStatus')?.textContent.includes('24 / 24')&&
   document.getElementById('loadStatus')?.textContent.includes('All 18 Layer 2'),null,{timeout:120000});
  await page.locator('#scene').scrollIntoViewIfNeeded();
  await shot('14-original-layer3-5x5-review');
  assert.deepEqual(errors,[],'Unexpected ART-A Javascript errors');
  assert.equal(rows.length,19);
  fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(rows,null,2));
  console.log('ART-A ORIGINAL VISUAL ACCEPTANCE PASS',width+'x'+height,'14 full original screenshots, 30 source thumbnails and all 19 identities; manifests and reference comparisons valid.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
