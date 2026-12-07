'use strict';
const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto'),path=require('path');
const [width,height]=(process.env.PR63_VIEWPORT||'1440x900').split('x').map(Number);
const folder=path.join('artifacts/v3/pr63',width+'x'+height);fs.mkdirSync(folder,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});const rows=[];
 async function image(name){const file=path.join(folder,name+'.png');await page.screenshot({path:file});const bytes=fs.readFileSync(file);rows.push({path:file,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});}
 try{
 await page.goto('http://127.0.0.1:8765/session-v3.html');await page.waitForFunction(()=>window.YangzhouV3Session&&window.YangzhouV3SessionUI);await page.waitForTimeout(400);
 for(const n of [2,3,4]){
  await page.selectOption('#playerCount',String(n));await image('setup-'+n);
  await page.click('#start');await page.waitForFunction(()=>!document.querySelector('#draw').disabled);await image('start-'+n);
  await page.click('#draw');await image('draw-'+n);
  if(await page.locator('#positions option').count()<2)throw Error('No valid initial position');
  await page.selectOption('#positions',{index:1});await page.click('#place');await image('claim-'+n);
  if(!await page.locator('#claimInfo').isVisible())throw Error('No honest activity empty state');
  const samples=await page.evaluate(()=>{const ui=window.YangzhouV3SessionUI,st=ui.state(),cam=ui.camera(),cn=document.getElementById('board'),b=cn.getBoundingClientRect(),dpr=cn.width/b.width,ctx=cn.getContext('2d');return st.deck.tiles.map(t=>{const x=Math.round(dpr*(b.width/2+((t.x+.5)*220-cam.x)*cam.scale)),y=Math.round(dpr*(b.height/2+((t.y+.5)*220-cam.y)*cam.scale));return{x,y,alpha:x>=0&&y>=0&&x<cn.width&&y<cn.height?ctx.getImageData(x,y,1,1).data[3]:-1};});});
  if(samples.length!==2||samples.some(p=>p.alpha<230))throw Error('Placed tile artwork not painted at its physical adjacent world location: '+JSON.stringify(samples));
  await page.click('#pass');await page.click('#end');await image('handoff-'+n);
  await page.click('#save');await page.reload();await page.click('#load');
  await page.waitForFunction(()=>{
    const ui=window.YangzhouV3SessionUI;if(!ui)return false;
    const st=ui.state(),cam=ui.camera(),canvas=document.getElementById('board');if(!st||!st.deck.tiles.length)return false;
    const bounds=canvas.getBoundingClientRect(),dpr=canvas.width/bounds.width,t=st.deck.tiles[0];
    const x=Math.round(dpr*(bounds.width/2+((t.x+.5)*220-cam.x)*cam.scale)),y=Math.round(dpr*(bounds.height/2+((t.y+.5)*220-cam.y)*cam.scale));
    return x>=0&&y>=0&&x<canvas.width&&y<canvas.height&&canvas.getContext('2d').getImageData(x,y,1,1).data[3]>=230;
  },{timeout:12000});
  await image('resume-'+n);
  page.once('dialog',d=>d.accept());await page.click('#reset');
 }
 if(rows.length!==18)throw Error('Expected 18 original screenshots');
 fs.writeFileSync(path.join(folder,'manifest.json'),JSON.stringify(rows,null,2));
 console.log('PR63 PASS viewport',width,height,'original PNGs',rows.length);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});