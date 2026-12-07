'use strict';
/* Original full-viewport PNGs of the actual UF-00 browser page. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const [width,height]=(process.env.UF00_VIEWPORT||'1440x900').split('x').map(Number);
const dir=path.join('artifacts/v3/uf-00',width+'x'+height);
fs.mkdirSync(dir,{recursive:true});
async function run(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),rows=[],errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const pixel=async selector=>page.locator(selector).evaluate(c=>{
  const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;
  for(let i=0;i<a.length;i+=16)h=(Math.imul(h^a[i],16777619)+a[i+1]*3+a[i+2]*5)>>>0;
  return h;
 });
 async function shot(name,selector){
  if(selector)await page.locator(selector).evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
  const filename=path.join(dir,name+'.png');
  await page.screenshot({path:filename,animations:'disabled'});
  const b=fs.readFileSync(filename);
  rows.push({path:filename,bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex')});
 }
 async function cores(){
  const result=await page.evaluate(()=>{
   const a=document.getElementById('old'),b=document.getElementById('proposed'),p=a.getContext('2d').getImageData(0,0,a.width,a.height).data,
    q=b.getContext('2d').getImageData(0,0,b.width,b.height).data;
   let changed=0,checked=0;
   // Pixel-perfect comparison of the existing 28-unit public road interior.
   // Outer anti-alias/edge treatment is intentionally excluded by one unit.
   for(let y=0;y<220;y+=2)for(let x=0;x<220;x+=2){
    if(!((x>=97&&x<123)||(y>=97&&y<123)))continue;
    const i=(Math.floor(y*4+2)*a.width+Math.floor(x*4+2))*4;checked++;
    for(let k=0;k<4;k++)if(p[i+k]!==q[i+k]){changed++;break;}
   }
   return {changed,checked};
  });
  assert(result.checked>2500);assert.equal(result.changed,0,'UF-00 changed original road-core pixels');
 }
 try{
  await page.addInitScript(()=>{localStorage.setItem('uf00-test-sentinel','preserved');sessionStorage.setItem('uf00-test-sentinel','preserved');});
  await page.goto('http://127.0.0.1:8765/uf-00-v3.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.getElementById('loadStatus')?.dataset.ready==='true'||document.getElementById('loadStatus')?.dataset.error==='true',null,{timeout:120000});
  assert.equal(await page.locator('#loadStatus').getAttribute('data-error'),'false',await page.locator('#loadStatus').textContent());
  const init=await page.evaluate(()=>({report:window.YangzhouUF00UI.report(),records:window.YangzhouUF00UI.ledger().records.length,
   width:document.documentElement.scrollWidth,viewport:innerWidth}));
  assert.equal(init.records,58);assert.equal(init.report.district.length,9);assert.equal(init.report.assets.length,18);
  assert(init.width<=init.viewport+3,'Horizontal viewport clipping '+JSON.stringify({width:init.width,viewport:init.viewport}));
  assert.equal(await page.locator('#ledgerRows tr').count(),58);
  assert.equal(await page.locator('#fitRows tr').count(),18);
  assert.notEqual(await pixel('#old'),await pixel('#proposed'));
  await cores();
  await shot('01-strict-comparison-overview');
  await shot('02-original-sparse-crossroads','#old');
  await shot('03-strict-four-parcel-originals','#proposed');
  const strict=await pixel('#proposed');
  await page.click('#trial');assert.equal(await page.evaluate(()=>window.YangzhouUF00UI.mode()),'trial');
  assert.equal(await page.evaluate(()=>window.YangzhouUF00UI.scene().plots.filter(p=>p.contextual).length),1);
  assert.notEqual(strict,await pixel('#proposed'));await cores();
  await shot('04-unapproved-roof-massing','#proposed');
  await page.click('#guides');await shot('05-original-road-and-plot-masks','#proposed');await page.click('#guides');
  await page.click('#zoom1');await shot('06-detail-one-times','#detail');
  const one=await pixel('#detail');await page.click('#zoom3');assert.notEqual(one,await pixel('#detail'));
  for(const [i,q] of ['NW','NE','SW','SE'].entries()){
   await page.selectOption('#quarter',q);assert.equal(await page.evaluate(()=>window.YangzhouUF00UI.quarter()),q);
   await shot('0'+(7+i)+'-'+q.toLowerCase()+'-three-times-source-art','#detail');
  }
  await page.click('#strict');await shot('11-strict-connected-nine-tile-district','#district');
  const district=await pixel('#district');await page.click('#trial');assert.notEqual(district,await pixel('#district'));
  await shot('12-trial-connected-nine-tile-district','#district');
  await shot('13-existing-art-fit-and-gaps','#gapTitle');
  await page.fill('#ledgerFilter','small-residence-01');
  assert.equal(await page.locator('#ledgerRows tr').count(),1);
  assert((await page.locator('#ledgerRows').textContent()).includes('candidate-review'));
  await shot('14-filtered-original-sha-provenance','#ledgerTitle');
  // Exercise local file input with a real committed source image solely to
  // verify decoding. Do not depict that test fixture as the user's reference.
  const original=await pixel('#proposed');
  const imagePath=await page.evaluate(()=>window.YangzhouUF00UI.ledger().byId['small-residence-01'].path);
  await page.setInputFiles('#referenceFile',imagePath);
  await page.waitForFunction(()=>document.getElementById('referenceImage').complete&&!document.getElementById('referenceImage').hidden);
  assert((await page.locator('#referenceImage').getAttribute('src')).startsWith('blob:'));
  assert.equal(await pixel('#proposed'),original,'Reference must never be used as a tile texture');
  const storage=await page.evaluate(()=>({l:Object.entries(localStorage),s:Object.entries(sessionStorage)}));
  assert.deepEqual(storage,{l:[['uf00-test-sentinel','preserved']],s:[['uf00-test-sentinel','preserved']]});
  assert.deepEqual(errors,[]);assert.equal(rows.length,14);
  fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(rows,null,2));
  console.log('UF-00 ORIGINAL VISUAL PASS',width+'x'+height,'14 original PNGs, pixel-identical road cores, 1x/3x, actual 3x3, source ledger, no saved-state effects');
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
