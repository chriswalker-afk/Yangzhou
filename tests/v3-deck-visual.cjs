'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{chromium}=require('playwright');
const D=require('../assets/v3/deck-model.js'),C=require('../assets/v3/tile-catalogue.js'),M=require('../assets/v3/sandbox-model.js'),T=require('../tile-topology.js');
const dir='artifacts/v3/pr62';fs.mkdirSync(dir,{recursive:true});
const manifest=[];
function prefix(s,n){const d=JSON.parse(D.serialise(s));d.history=d.history.slice(0,n);return D.restore(JSON.stringify(d));}
let initial;
for(let seed=0;seed<1000;seed++){
 const s=D.initial(seed),rs=C.rotations(D.current(s).identity);
 if(rs.length>1&&D.positions(s,rs[0]).length&&D.positions(s,rs[1]).some(p=>p.x<0||p.y<0)){initial=s;break;}
}
A(initial,'Need a rotated negative-coordinate fixture');
let complete,discardAt;
for(let seed=0;seed<1000;seed++){
 const s=D.simulate(seed,D.DEFAULT_MIX,'frontier').state,i=s.history.findIndex(e=>e.type==='discard');
 if(i>=0){complete=s;discardAt=i;break;}
}
A(complete,'Need a genuine unplaceable fixture');
const progression=D.simulate(47,D.DEFAULT_MIX,'frontier',28).state,blocked=prefix(complete,discardAt);
A.equal(D.options(blocked).length,0);
async function shot(page,label){await page.waitForTimeout(200);const path=dir+'/'+label+'.png';await page.screenshot({path,animations:'disabled'});const b=fs.readFileSync(path);manifest.push({path,bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex')});}
async function importState(page,s,rotation){const raw=D.serialise(s,rotation);await page.locator('#file').setInputFiles({name:'deck.json',mimeType:'application/json',buffer:Buffer.from(raw)});await page.waitForFunction(v=>window.YangzhouV3DeckUI?.state().seed===v.seed&&window.YangzhouV3DeckUI.state().history.length===v.count,{seed:s.seed,count:s.history.length});}
async function dock(page,label){
 const result=await page.evaluate(()=>{const a=document.querySelector('aside').getBoundingClientRect(),ids=['status','identity','rotate','discard','positions','place','undo','reset','save','load','export','import','guides'];return {overflow:document.documentElement.scrollWidth>innerWidth,board:document.getElementById('board').getBoundingClientRect().height,controls:ids.map(id=>{const r=document.getElementById(id).getBoundingClientRect();return {id,visible:r.top>=a.top-1&&r.bottom<=a.bottom+1&&r.left>=a.left-1&&r.right<=a.right+1};})};});
 A(!result.overflow&&result.board>=150&&result.controls.every(x=>x.visible),label+' '+JSON.stringify(result));
}
async function main(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{for(const [width,height] of [[1440,900],[1024,768],[768,1024],[844,390],[390,844]].filter(([w,h])=>!process.env.PR62_VIEWPORT||process.env.PR62_VIEWPORT===w+'x'+h)){
  const label=width+'x'+height,page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,acceptDownloads:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/deck-v3.html');
  await page.waitForFunction(()=>window.YangzhouV3DeckUI?.ready(),null,{timeout:120000});
  const state=()=>page.evaluate(()=>window.YangzhouV3DeckUI.state()),rot=()=>page.evaluate(()=>window.YangzhouV3DeckUI.rotation());
  await importState(page,initial);
  A.equal(await page.locator('#identity').textContent(),C.get(D.current(initial).identity).name);
  A.equal(await page.locator('#discard').isDisabled(),true);
  await page.locator('#rotate').click();const r=await rot();A.equal(r,C.rotations(D.current(initial).identity)[1]);
  const p=D.positions(initial,r).find(p=>p.x<0||p.y<0);
  await page.locator('#positions').selectOption(M.key(p.x,p.y));
  await dock(page,label+' ghost');
  await shot(page,label+'-deck-ghost');
  // Preview and eventual placed card retain exactly the same fixed recipe
  // even if the selected coordinate or camera changes.
  const preview=C.compose(C.tile(D.current(initial),p.x,p.y,r));
  await page.locator('#place').click();const placed=await state();
  A.equal(placed.tiles.length,2);A.equal(placed.tiles[1].cardId,D.current(initial).id);A.equal(placed.tiles[1].identity,D.current(initial).identity);
  A.deepEqual(C.compose(placed.tiles[1]).art,preview.art);
  await page.locator('#undo').click();A.deepEqual(await state(),initial);A.equal(await rot(),r);
  await page.locator('#save').click();
  const dl=page.waitForEvent('download');await page.locator('#export').click();const downloaded=await dl;
  const raw=fs.readFileSync(await downloaded.path(),'utf8');A.deepEqual(D.restore(raw),initial);A.equal(JSON.parse(raw).selectedRotation,r);
  await page.reload();await page.waitForFunction(()=>window.YangzhouV3DeckUI?.ready(),null,{timeout:120000});
  await page.locator('#load').click();A.deepEqual(await state(),initial);A.equal(await rot(),r);
  // Reject another mode and tampered order atomically.
  for(const invalid of [M.serialise(M.initial()),JSON.stringify({...JSON.parse(raw),deck:[...initial.deck].reverse()})]){
   await page.locator('#file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(invalid)});
   await page.waitForFunction(()=>document.getElementById('hint').textContent.includes('Import failed'));
   A.deepEqual(await state(),initial);
  }
  await importState(page,progression);
  await dock(page,label+' progression');
  await shot(page,label+'-deck-progression');
  const cam=await page.evaluate(()=>window.YangzhouV3DeckUI.camera()),b=await page.locator('#board').boundingBox();
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2+30,b.y+b.height/2+20,{steps:4});await page.mouse.up();
  A.notDeepEqual(await page.evaluate(()=>window.YangzhouV3DeckUI.camera()),cam);
  await page.locator('#fit').click();await page.locator('#plus').click();
  A((await page.evaluate(()=>window.YangzhouV3DeckUI.camera())).scale>cam.scale);
  await page.locator('#fit').click();
  await page.locator('#catalogue').click();
  A.equal(await page.locator('.identity-card').count(),19);
  const catalogue=await page.locator('.identity-card').evaluateAll(cards=>cards.map(c=>({id:c.dataset.identity,orientations:c.querySelector('select').options.length,visible:c.querySelector('canvas').getContext('2d').getImageData(0,0,1,1).data[3]===255})));
  A(catalogue.every(x=>x.visible&&x.orientations===C.rotations(x.id).length));
  const allRendered=await page.locator('.identity-card').evaluateAll(cards=>cards.flatMap(c=>{
   const select=c.querySelector('select'),canvas=c.querySelector('canvas'),ctx=canvas.getContext('2d');
   const results=[];
   for(const opt of select.options){
    select.value=opt.value;select.dispatchEvent(new Event('change'));
    const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let transparent=0;for(let i=3;i<data.length;i+=4)if(data[i]!==255)transparent++;
    results.push({identity:c.dataset.identity,orientation:opt.value,transparent});
   }
   select.selectedIndex=0;select.dispatchEvent(new Event('change'));
   return results;
  }));
  A.equal(allRendered.length,30);A(allRendered.every(v=>v.transparent===0),JSON.stringify(allRendered));
  await shot(page,label+'-catalogue-gardens');
  const tea=page.locator('[data-identity="tea-street"]');await tea.scrollIntoViewIfNeeded();
  await shot(page,label+'-catalogue-commerce');
  const scrollBounds=await page.evaluate(()=>{const h=document.querySelector('.dialoghead').getBoundingClientRect(),c=document.getElementById('catalogueCards').getBoundingClientRect();return {headerBottom:h.bottom,cardsTop:c.top,scroll:document.getElementById('catalogueCards').scrollTop};});
  A(scrollBounds.headerBottom<=scrollBounds.cardsTop&&scrollBounds.scroll>0,JSON.stringify(scrollBounds));
  const bridge=page.locator('[data-identity="stone-bridge"]');await bridge.scrollIntoViewIfNeeded();A.equal(await bridge.locator('option').count(),1);
  await shot(page,label+'-catalogue-bridge');
  await page.locator('#closeCatalogue').click();
  await importState(page,blocked);await dock(page,label+' discard');
  A.equal(await page.locator('#discard').isEnabled(),true);A.equal(await page.locator('#place').isDisabled(),true);
  await shot(page,label+'-deck-discard');
  await page.locator('#discard').click();A.equal((await state()).history.at(-1).type,'discard');
  await page.locator('#undo').click();A.deepEqual(await state(),blocked);
  await importState(page,complete);await dock(page,label+' exhausted');
  A.equal(await page.locator('#identity').textContent(),'Deck complete');
  for(const id of ['rotate','discard','place','positions'])A.equal(await page.locator('#'+id).isDisabled(),true);
  await shot(page,label+'-deck-exhausted');
  // Separate storage and real mode navigation.
  await page.locator('#save').click();
  await page.getByRole('link',{name:'Free build'}).click();
  await page.waitForFunction(()=>window.YangzhouV3SandboxUI?.ready(),null,{timeout:120000});
  A.equal(await page.evaluate(()=>window.YangzhouV3SandboxUI.state().tiles.length),1);
  await page.locator('#positions').selectOption({index:1});await page.locator('#place').click();await page.locator('#save').click();
  await page.getByRole('link',{name:'Deck',exact:true}).click();await page.waitForFunction(()=>window.YangzhouV3DeckUI?.ready(),null,{timeout:120000});
  await page.locator('#load').click();A.deepEqual(await state(),complete);
  page.once('dialog',d=>d.accept('12345'));await page.locator('#reset').click();A.equal((await state()).seed,12345);A.equal((await state()).history.length,0);
  A.deepEqual(errors,[]);A(await page.evaluate(()=>window.YangzhouV3DeckUI.ready()));await page.close();
 }}finally{await browser.close();fs.writeFileSync(dir+'/manifest.json',JSON.stringify(manifest,null,2));}
 console.log('PR62 deck UI: catalogue, stable card, legal rotation/negative placement, undo, save/reload/export, invalid import, actual pan/zoom, progression, discard, exhaustion, mode isolation and seed reset.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
