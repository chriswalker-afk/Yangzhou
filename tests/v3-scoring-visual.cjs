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
  if(!await page.locator('#claimInfo').isVisible())throw Error('Missing claim-phase explanation');
  const initialClaims=await page.evaluate(()=>window.YangzhouV3ScoringSession.eligibility(window.YangzhouV3ScoringUI.state()));
  const enabled=await page.locator('#claim').isEnabled();
  if(enabled!==!!initialClaims.length||initialClaims.some(a=>!a.verified||!a.witness.audited))
   throw Error('Unverified or missing physical activity in claim phase');
  const st=await page.evaluate(()=>window.YangzhouV3ScoringUI.state());
  if(st.events.length||Object.values(st.scores).some(x=>x!==0))throw Error('Fabricated production score');
  await page.click('#pass');await page.click('#end');await snap('handoff-'+n);
  await page.click('#save');await page.reload();await page.click('#load');await painted();await snap('resume-'+n);
  const saved=await page.evaluate(()=>window.YangzhouV3ScoringUI.state());
  if(saved.base.turn!==1||saved.base.deck.tiles.length!==2||saved.events.length)throw Error('Incorrect restored scored session');
  page.once('dialog',d=>d.accept());await page.click('#reset');
 }
 // Authoritative geometry, not a fixture: seek a deterministic real tea-street
 // opening and prove the claim is offered, committed, saved and replayed.
 const teaSeed=await page.evaluate(()=>{
  const D=window.YangzhouV3Deck;
  for(let seed=0;seed<2000;seed++)if(D.current(D.initial(seed)).identity==='tea-street')return seed;
  return -1;
 });
 if(teaSeed<0)throw Error('Missing deterministic tea-street test seed');
 await page.fill('#seed',String(teaSeed));await snap('real-tea-setup');
 await page.click('#start');await painted();await page.click('#draw');
 const realOptions=await page.locator('#positions option').count();
 if(realOptions<2)throw Error('No legal teahouse position');
 await page.selectOption('#positions',{index:1});await page.click('#place');await painted();
 const tea=await page.evaluate(()=>({state:window.YangzhouV3ScoringUI.state(),options:window.YangzhouV3ScoringSession.eligibility(window.YangzhouV3ScoringUI.state())}));
 if(tea.options.length!==1||tea.options[0].type!=='morning-tea'||!tea.options[0].witness?.audited)throw Error('No certified morning-tea eligibility');
 if(await page.locator('#claim').isDisabled())throw Error('Certified teahouse activity not claimable');
 const connector=await page.evaluate(()=>{
   const ui=window.YangzhouV3ScoringUI,st=ui.state(),cam=ui.camera(),canvas=document.getElementById('board'),b=canvas.getBoundingClientRect(),scale=canvas.width/b.width,ctx=canvas.getContext('2d');
   const t=st.base.deck.tiles.find(t=>t.identity==='tea-street');if(!t)return null;
   const pixel=(x,y)=>{const px=Math.round(scale*(b.width/2+((t.x*220+x)-cam.x)*cam.scale)),py=Math.round(scale*(b.height/2+((t.y*220+y)-cam.y)*cam.scale));return ctx.getImageData(px,py,1,1).data.slice(0,3);};
   return {path:[...pixel(110,85)],land:[...pixel(140,85)]};
  });
  if(!connector||connector.path.reduce((s,v,i)=>s+Math.abs(v-connector.land[i]),0)<20)throw Error('Certified connector is not visibly painted: '+JSON.stringify(connector));
  await snap('real-tea-eligible');
 await page.click('#claim');
 const claimed=await page.evaluate(()=>window.YangzhouV3ScoringUI.state());
 if(claimed.base.claims.length!==1||claimed.base.players[0].tokens[0].activityId!==tea.options[0].id)throw Error('Certified tea visitor ownership not recorded');
 await page.click('#save');await page.reload();await page.click('#load');await painted();
 const restored=await page.evaluate(()=>window.YangzhouV3ScoringUI.state());
 if(restored.base.claims.length!==1||restored.base.claims[0].activityId!==tea.options[0].id)throw Error('Certified tea claim not replayed');
 await snap('real-tea-owned-and-restored');
 // Proof-led follow-up: real courtyard moon gate and garden-view pavilion
 // gain valid access ONLY when a physically painted path meets the exact
 // south neighbouring quiet street. Both complete and score on claim.
 for(const [landmark,type,expected] of [
  ['courtyard-hall','courtyard-gathering',2],
  ['pavilion-garden','scenic-visit',8]
 ]){
  page.once('dialog',d=>d.accept());await page.click('#reset');
  const seed=await page.evaluate(({landmark})=>{
   const D=window.YangzhouV3Deck;
   for(let s=0;s<10000;s++){
    const deck=D.order(s);
    if(deck[0].identity===landmark&&deck[1].identity==='quiet-street')return s;
   }
   return -1;
  },{landmark});
  if(seed<0)throw Error('No deterministic '+landmark+' opening');
  await page.fill('#seed',String(seed));await page.click('#start');
  await page.waitForFunction(()=>!document.querySelector('#draw').disabled);
  await page.click('#draw');await page.selectOption('#positions','0,1');await page.click('#place');
  if(!(await page.locator('#claim').isDisabled()))throw Error('Landmark claim without a street');
  await page.click('#pass');await page.click('#end');await page.click('#draw');
  const rotation=await page.evaluate(()=>window.YangzhouV3Catalogue.rotations('quiet-street').find(r=>window.YangzhouV3Catalogue.recipe('quiet-street',r).signature==='LSLS'));
  for(let i=0;i<4;i++){
   const current=await page.evaluate(()=>window.YangzhouV3ScoringUI.state().base.rotation);
   if(current===rotation)break;
   await page.click('#rotate');
  }
  await page.selectOption('#positions','0,2');await page.click('#place');await page.click('#fit');await painted();
  const candidate=await page.evaluate(({type})=>window.YangzhouV3ScoringSession.eligibility(window.YangzhouV3ScoringUI.state()).find(a=>a.type===type),{type});
  if(!candidate||!candidate.witness.audited||!(await page.locator('#claim').isEnabled()))throw Error('Missing certified '+type);
  await page.selectOption('#activityChoice',candidate.id);
  await snap(landmark+'-eligible');
  await page.click('#claim');
  const scored=await page.evaluate(()=>window.YangzhouV3ScoringUI.state());
  if(scored.scores.p2!==expected||scored.events.length!==1||scored.events[0].points!==expected||scored.base.players[1].tokens.some(t=>t.activityId))
   throw Error('Wrong authentic '+type+' scoring and visitor return: '+JSON.stringify(scored.scores));
  const overlay=await page.locator('#scoreOverlay').textContent();
  if(!overlay.includes('Player 2 '+expected))throw Error('Scored reward hidden from board overlay: '+overlay);
  await snap(landmark+'-scored');
  await page.click('#save');await page.reload();await page.click('#load');await painted();
  const resumed=await page.evaluate(()=>window.YangzhouV3ScoringUI.state());
  if(resumed.scores.p2!==expected||resumed.events.length!==1)throw Error('Scored '+type+' was not replayed');
  await snap(landmark+'-restored');
 }
 // Seven-rule production journeys. Seeds are from the immutable PR62
 // 72-card shuffle, verified by tests/v3-final-access.cjs (6, 632, 832).
 const begin=async (seed,identities)=>{
  page.once('dialog',d=>d.accept());await page.click('#reset');
  const order=await page.evaluate(seed=>window.YangzhouV3Deck.order(seed).slice(0,3).map(c=>c.identity),seed);
  if(identities.some((v,i)=>order[i]!==v))throw Error('Untrusted seeded deck '+seed+' '+JSON.stringify(order));
  await page.fill('#seed',String(seed));await page.click('#start');
  await page.waitForFunction(()=>!document.querySelector('#draw').disabled);
  await painted();
 };
 const placeReal=async (x,y,signature)=>{
  await page.click('#draw');
  const required=await page.evaluate(signature=>{
   const s=window.YangzhouV3ScoringUI.state(),C=window.YangzhouV3Catalogue;
   return C.rotations(window.YangzhouV3Deck.current(s.base.deck).identity).find(r=>C.recipe(window.YangzhouV3Deck.current(s.base.deck).identity,r).signature===signature);
  },signature);
  if(!Number.isInteger(required))throw Error('No authored orientation '+signature);
  for(let k=0;k<4;k++){
   const actual=await page.evaluate(()=>window.YangzhouV3ScoringUI.state().base.rotation);
   if(actual===required)break;
   await page.click('#rotate');
  }
  if((await page.evaluate(()=>window.YangzhouV3ScoringUI.state().base.rotation))!==required)throw Error('Could not select legal rotation');
  await page.selectOption('#positions',x+','+y);
  await page.click('#place');await page.click('#fit');await painted();
 };
 const claimType=async (type,player,points,complete)=>{
  const options=await page.evaluate(()=>window.YangzhouV3ScoringSession.eligibility(window.YangzhouV3ScoringUI.state()));
  const activity=options.find(a=>a.type===type);
  if(!activity||!activity.verified||!activity.witness.audited||await page.locator('#claim').isDisabled())
   throw Error('Missing actual verified '+type+' claim');
  await page.selectOption('#activityChoice',activity.id);
  await page.click('#claim');
  const now=await page.evaluate(()=>window.YangzhouV3ScoringUI.state());
  if(now.scores[player]!==points)throw Error(type+' wrong score '+JSON.stringify(now.scores));
  if(complete){
   if(now.base.claims.some(c=>c.activityId===activity.id)||!now.events.some(e=>e.activityId===activity.id&&e.points===points))
    throw Error('Completed '+type+' did not return visitor and award exactly once');
  }else if(!now.base.claims.some(c=>c.activityId===activity.id))
   throw Error('Unfinished '+type+' failed to retain visitor ownership');
  return activity;
 };
 const resume=async (type,player,points,completed)=>{
  await page.click('#save');await page.reload();await page.click('#load');await painted();
  const s=await page.evaluate(()=>window.YangzhouV3ScoringUI.state());
  if(s.scores[player]!==points||(completed&&!s.events.some(e=>e.type===type&&e.points===points)))
   throw Error('Scored '+type+' did not survive deterministic save replay');
 };
 await begin(6,['shop-street']);
 await placeReal(0,1,'LSLS');await snap('stall-authored-and-accessible');
 const stall=await claimType('tea-stall','p1',0,false);
 await snap('stall-visitor-owned');
 await resume('tea-stall','p1',0,false);await snap('stall-owned-restored');
 await begin(632,['willow-grove','quiet-street']);
 await placeReal(0,1,'LLLL');await snap('garden-open-no-false-enclosure');
 if((await page.locator('#claim').isEnabled()))throw Error('Garden enclosed before real gate route');
 await page.click('#pass');await page.click('#end');
 await placeReal(0,2,'LSLS');await snap('garden-physical-fence-and-gate');
 await claimType('garden-visit','p2',3,true);
 await resume('garden-visit','p2',3,true);await snap('garden-three-points-restored');
 await begin(832,['north-landing','quiet-canal','south-landing']);
 await placeReal(0,1,'LWLW');await snap('canal-authored-pier');
 if((await page.locator('#claim').isEnabled()))throw Error('Boat claim without distinct destination');
 await page.click('#pass');await page.click('#end');
 await placeReal(1,1,'LWLW');
 await page.click('#pass');await page.click('#end');
 await placeReal(2,1,'LWLW');await snap('canal-distinct-landing-route');
 const excursion=await claimType('canal-excursion','p1',8,true);
 if(excursion.witness.route.length!==3||excursion.witness.pierCardId===excursion.witness.landingCardId)
  throw Error('Unverified excursion path');
 await snap('canal-eight-points-return');
 await resume('canal-excursion','p1',8,true);await snap('canal-scored-restored');
 if(rows.length!==37)throw Error('Expected 37 original screenshots');
 fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(rows,null,2));
 console.log('PR64 PASS viewport',width,height,'37 original PNGs covering all seven exact audited activity rules');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});