'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const [width,height]=(process.env.PR64_VIEWPORT||'1440x900').split('x').map(Number);
const dir=path.join('artifacts/v3/pr64',width+'x'+height);fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),rows=[];
 const snap=async name=>{const file=path.join(dir,name+'.png');await page.screenshot({path:file});const data=fs.readFileSync(file);rows.push({path:file,bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex')});};
 const painted=async()=>page.waitForFunction(()=>{
  const ui=window.YangzhouV3ScoringUI;if(!ui||!ui.ready())return false;
  const s=ui.state();if(!s)return false;
  const canvas=document.querySelector('#board'),b=canvas.getBoundingClientRect(),cam=ui.camera(),scale=canvas.width/b.width;
  return s.base.deck.tiles.every(t=>{const x=Math.round(scale*(b.width/2+((t.x+.5)*220-cam.x)*cam.scale)),y=Math.round(scale*(b.height/2+((t.y+.5)*220-cam.y)*cam.scale));return x>=0&&y>=0&&x<canvas.width&&y<canvas.height&&canvas.getContext('2d').getImageData(x,y,1,1).data[3]>=230;});
 },{timeout:15000});
 try{
 await page.goto('http://127.0.0.1:8765/scoring-v3.html');await page.waitForFunction(()=>window.YangzhouV3ScoringSession&&window.YangzhouV3ScoringUI);
 for(const n of [2,3,4]){
  await page.selectOption('#playerCount',String(n));await snap('setup-'+n);
  await page.click('#start');await page.waitForFunction(()=>!document.querySelector('#draw').disabled);await painted();await snap('start-'+n);
  await page.click('#draw');await snap('draw-'+n);
  if(await page.locator('#positions option').count()<2)throw Error('No legal position');
  await page.selectOption('#positions',{index:1});await page.click('#place');await painted();await snap('claim-'+n);
  if(!await page.locator('#claimInfo').isVisible()||!await page.locator('#claim').isDisabled())throw Error('Invalid unsupported activity claim state');
  const st=await page.evaluate(()=>window.YangzhouV3ScoringUI.state());
  if(st.events.length||Object.values(st.scores).some(x=>x!==0))throw Error('Fabricated production score');
  await page.click('#pass');await page.click('#end');await snap('handoff-'+n);
  await page.click('#save');await page.reload();await page.click('#load');await painted();await snap('resume-'+n);
  const saved=await page.evaluate(()=>window.YangzhouV3ScoringUI.state());
  if(saved.base.turn!==1||saved.base.deck.tiles.length!==2||saved.events.length)throw Error('Incorrect restored scored session');
  page.once('dialog',d=>d.accept());await page.click('#reset');
 }
 if(rows.length!==18)throw Error('Expected 18 original screenshots');
 fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(rows,null,2));
 console.log('PR64 PASS viewport',width,height,'18 original PNGs with painted board and empty scoring eligibility');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});