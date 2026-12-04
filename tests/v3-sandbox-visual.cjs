'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{chromium}=require('playwright');
const dir='artifacts/v3/pr61';fs.mkdirSync(dir,{recursive:true});
const M=require('../assets/v3/sandbox-model.js'),T=require('../tile-topology.js');
let s=M.initial(71);const cs=T.archetypes.flatMap(a=>[0,1,2,3].map(r=>M.selection(a.id,r)));
while(s.tiles.length<80){let n=s.tiles.length;for(let i=0;i<cs.length;i++){const c=cs[(n*13+i*7)%cs.length],p=M.legalPositions(s,c);if(p.length){const q=p[n*17%p.length];s=M.place(s,q.x,q.y,c);break;}}}
const raw=M.serialise(s),manifest=[];
async function snap(page,label){const path=dir+'/'+label+'.png';await page.screenshot({path,animations:'disabled'});const b=fs.readFileSync(path);manifest.push({path,sha256:crypto.createHash('sha256').update(b).digest('hex'),bytes:b.length});}
async function run(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{for(const [width,height] of [[1440,900],[1024,768],[768,1024],[844,390],[390,844]]){
 const label=width+'x'+height,page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/playable-v3.html');
 await page.waitForFunction(()=>window.YangzhouV3SandboxUI?.ready(),null,{timeout:120000});
 await page.waitForTimeout(300);
 A.match(await page.locator('#status').textContent(),/42 \/ 42/);
 A.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 const count=()=>page.evaluate(()=>window.YangzhouV3SandboxUI.state().tiles.length);
 A.equal(await count(),1);
 await page.locator('#positions').selectOption({index:1});await page.waitForTimeout(150);await snap(page,label+'-ghost');
 await page.locator('#place').click();A.equal(await count(),2);
 await page.locator('#save').click();await page.locator('#undo').click();A.equal(await count(),1);
 await page.locator('#load').click();A.equal(await count(),2);
 await page.locator('#rotate').click();A.equal(await page.evaluate(()=>window.YangzhouV3SandboxUI.choice().rotation),1);
 await page.locator('#variant').click();A.equal(await page.evaluate(()=>window.YangzhouV3SandboxUI.choice().variant),1);
 await page.locator('#plus').click();await page.waitForTimeout(150);await snap(page,label+'-detail');
 await page.locator('#file').setInputFiles({name:'city.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 await page.waitForFunction(()=>window.YangzhouV3SandboxUI.state().tiles.length===80);
 await page.waitForTimeout(350);await snap(page,label+'-irregular');
 A.match(await page.locator('#status').textContent(),/80 \/ 250/);
 await page.locator('#save').click();await page.reload();
 await page.waitForFunction(()=>window.YangzhouV3SandboxUI?.ready(),null,{timeout:120000});
 await page.locator('#load').click();A.equal(await count(),80);
 await page.locator('#file').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await page.waitForFunction(()=>document.querySelector('#hint').textContent.includes('Import failed'));A.equal(await count(),80);
 page.once('dialog',d=>d.accept());await page.locator('#reset').click();A.equal(await count(),1);
 A.deepEqual(errors,[]);A.equal(await page.evaluate(()=>window.YangzhouV3SandboxUI.ready()),true);await page.close();
 }}finally{await browser.close();fs.writeFileSync(dir+'/manifest.json',JSON.stringify(manifest,null,2));}
 console.log('PR61: five viewports, 15 screenshots, placement, rotation, variant, save/reload, import rejection and 80-tile board.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
