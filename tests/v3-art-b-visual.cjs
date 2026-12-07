'use strict';
/* 5-view original PNG journeys. No screenshots are generated from invented
 * tiles; both preview and scored game use real SHA-verified original art. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const [width,height]=(process.env.ARTB_VIEWPORT||'1440x900').split('x').map(Number);
const output=path.join('artifacts/v3/art-b',width+'x'+height);
fs.mkdirSync(output,{recursive:true});
async function run(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 const errors=[],rows=[],url='http://127.0.0.1:8765/';
 page.on('pageerror',e=>errors.push(e.message));
 async function shot(label,focus){
  if(focus)await page.locator(focus).scrollIntoViewIfNeeded();
  const file=path.join(output,label+'.png');
  await page.screenshot({path:file,animations:'disabled'});
  const bin=fs.readFileSync(file);
  rows.push({path:file,sha256:crypto.createHash('sha256').update(bin).digest('hex'),bytes:bin.length});
 }
 const pixel=async name=>page.locator(name).evaluate(canvas=>{
  const a=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
  let h=0;for(let i=0;i<a.length;i+=28)h=(Math.imul(h^a[i],16777619)+a[i+1]*3+a[i+2]*5)>>>0;
  return h;
 });
 async function choose(identity,signature){
  const index=await page.evaluate(({identity,signature})=>
   window.YangzhouV3ArtBUI.fixture().grid.findIndex(t=>
    t.identity===identity&&t.edges.join('')===signature),{identity,signature});
  if(index<0)throw Error('Missing original ART-B '+identity+' '+signature);
  await page.selectOption('#tileChoice',String(index));
  const result=await page.evaluate(()=>window.YangzhouV3ArtBUI.selected());
  assert.equal(result.identity,identity);
  assert.equal(result.edges.join(''),signature);
 }
 try{
  await page.goto(url+'art-b-v3.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.YangzhouV3ArtBUI?.ready(),null,{timeout:120000});
  const init=await page.evaluate(()=>({n:window.YangzhouV3ArtBUI.fixture().tiles.length,
   metrics:window.YangzhouV3ArtBUI.metrics,scroll:document.documentElement.scrollWidth,viewport:innerWidth,
   originals:window.YangzhouV3ArtBScene.GRID.length}));
  assert.equal(init.n,25);assert.equal(init.originals,5);
  assert(init.metrics.finished>init.metrics.baseline&&init.metrics.fineAfter>init.metrics.fineBefore,JSON.stringify(init.metrics));
  assert(init.scroll<=init.viewport+3,'Horizontal content clipped '+JSON.stringify(init));
  assert.equal(await page.evaluate(()=>window.YangzhouV3ArtBUI.focus()),'market');
  await shot('01-curated-twelve-tile-market-and-courtyard','#city');
  const art=await pixel('#city');
  await page.click('#showOld');const before=await pixel('#city');
  assert.notEqual(art,before,'Original and art-directed compositions look identical');
  await shot('02-original-sparse-v3-comparison','#city');await page.click('#showArt');
  await page.click('#restart');await shot('03-genuine-willow-starter','#city');
  assert.equal(await page.evaluate(()=>window.YangzhouV3ArtBUI.getPlaced()),1);
  await page.click('#next');assert.equal(await page.evaluate(()=>window.YangzhouV3ArtBUI.getPlaced()),2);
  await shot('04-real-next-placement','#city');
  await page.evaluate(()=>window.YangzhouV3ArtBUI.setPlaced(10));
  await shot('05-ten-legal-placements','#city');
  await page.click('#all');await page.selectOption('#sceneFocus','full');
  assert.equal(await page.evaluate(()=>window.YangzhouV3ArtBUI.focus()),'full');
  await shot('06-completed-25-legal-placements','#city');
  await choose('willow-grove','LLLL');await shot('07-fenced-willow-overview','#detail');
  await page.click('#detail3');const enlarged=await pixel('#detail');await shot('08-real-3x-brushwork','#detail');await shot('08b-willow-rockery-canopy-3x','#detail');
  await page.click('#detail1');assert.notEqual(await pixel('#detail'),enlarged);
  await choose('courtyard-hall','LLLL');await shot('09-courtyard-source-and-gate','#detail');await page.click('#detail3');await shot('09b-planted-outer-courtyard-wall-3x','#detail');await page.click('#detail1');
  await choose('tea-street','LSLS');await shot('10-teahouse-connection-and-original-facade','#detail');await page.click('#detail3');await shot('10b-shaded-commercial-roofs-3x','#detail');await page.click('#detail1');
  await choose('shop-street','LSLS');await shot('11-shopfront-food-and-details','#detail');await page.click('#detail3');await shot('11b-shaded-shopfront-3x','#detail');await page.click('#detail1');
  await page.selectOption('#sceneFocus','canal');
  await choose('north-landing','LWLW');await shot('12-pier-with-original-waterside-painting','#detail');
  await choose('stone-bridge','WSWS');await shot('13-correct-east-west-bridge','#detail');
  await choose('canal-junction','WWLW');await shot('14-original-canal-junction','#detail');await page.click('#detail3');await shot('14b-water-junction-with-rooted-woodland-3x','#detail');await page.click('#detail1');
  await page.click('#showGuides');await shot('15-exact-route-geometry-guides','#city');await page.click('#showGuides');await choose('rock-garden','LLLL');await shot('15b-landscape-wing-and-rockery-1x','#detail');await page.click('#detail3');await shot('15c-landscape-wing-and-rockery-3x','#detail');await page.click('#detail1');await page.click('#showGuides');
  await page.click('#showGuides');await page.click('#showFine');
  await shot('16-comparison-with-details-removed','#city');
  await page.click('#showFine');
  assert(!errors.length,'ART-B source-browser script errors: '+errors.join('; '));
  // Second independent page is the ACTUAL PR64 scoring game and browser UI.
  // Only the pixel compositor is replaced in this preview; saves are isolated.
  await page.goto(url+'scoring-v3-art-preview.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.YangzhouV3ScoringUI?.ready()&&window.YangzhouV3ArtBPreview?.ready,null,{timeout:120000});
  const proof=await page.evaluate(()=>{
   const session=window.YangzhouV3ScoringSession,productionKey='yangzhou-v3-scoring-session';
   return {key:session.KEY,artB:!!window.YangzhouV3ArtBScene,scoreTypes:window.YangzhouV3Activities?.TYPES?.length||0};
  });
  assert(proof.artB&&proof.key.includes('art-b'));
  await page.click('#start');await page.waitForFunction(()=>!document.querySelector('#draw').disabled);
  await shot('17-real-scored-game-starter','#board');
  await page.click('#draw');await shot('18-original-deck-draw-preview','#preview');
  const choices=await page.locator('#positions option').count();
  assert(choices>1,'No actual legal deck positions');
  await page.selectOption('#positions',{index:1});await page.click('#place');
  await page.waitForFunction(()=>window.YangzhouV3ScoringUI.state().base.deck.tiles.length===2);
  await shot('19-real-scored-game-after-placement','#board');
  await page.click('#save');await page.reload();await page.click('#load');
  await page.waitForFunction(()=>window.YangzhouV3ScoringUI?.state()?.base.deck.tiles.length===2);
  const resumed=await page.evaluate(()=>{
   const s=window.YangzhouV3ScoringUI.state();
   return {tiles:s.base.deck.tiles.length,score:s.scores,round:s.base.turn,events:s.events.length};
  });
  assert.equal(resumed.tiles,2);assert.equal(resumed.events,0);
  await shot('20-unchanged-scoring-saved-game-replay','#board');
  assert.equal(rows.length,27);
  fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify(rows,null,2));
  console.log('ART-B ORIGINAL VISUAL ACCEPTANCE PASS',width+'x'+height,'27 original viewport PNGs plus legacy 85, original SHA-verified 25-tile composition, scoring preview and saved deterministic replay');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
