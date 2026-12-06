'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),D=require('../assets/v3/deck-model.js'),T=require('../tile-topology.js');
const report={version:1,mixes:{},games:0,policies:['first','random','frontier']},N=200;
const quantile=(a,p)=>[...a].sort((x,y)=>x-y)[Math.floor((a.length-1)*p)];
for(const mix of Object.keys(D.mixes)){
 const byPolicy={};report.mixes[mix]={counts:D.mixes[mix],byPolicy};
 for(const policy of report.policies){
  const rows=[];
  for(let seed=0;seed<N;seed++){
   const result=D.simulate(seed,mix,policy),s=result.state;
   A.equal(D.remaining(s),0);A.equal(s.history.length,72);A.equal(new Set(s.history.map(e=>e.cardId)).size,72);
   A.equal(result.placed+result.discarded,72);A.equal(T.validateBoard(s.tiles).length,0);
   A.equal(s.tiles.length,result.placed+1);
   if(seed%20===0){A.deepEqual(D.restore(D.serialise(s)),s);A.deepEqual(D.simulate(seed,mix,policy).state,s);}
   const {state,...row}=result;rows.push(row);report.games++;
  }
  const avg=f=>rows.reduce((n,r)=>n+f(r),0)/rows.length;
  const discards=rows.map(r=>r.discarded);
  byPolicy[policy]={games:rows.length,meanPlaced:avg(r=>r.placed),medianDiscard:quantile(discards,.5),p95Discard:quantile(discards,.95),maxDiscard:Math.max(...discards),meanAvailable:avg(r=>r.available),meanSignatures:avg(r=>r.signatures),meanOpen:{L:avg(r=>r.open.L),S:avg(r=>r.open.S),W:avg(r=>r.open.W)},meanLargest:{S:avg(r=>r.largest.S),W:avg(r=>r.largest.W)},meanComponents:{S:avg(r=>r.components.S),W:avg(r=>r.components.W)}};
  const m=byPolicy[policy];
  // Chosen after the pilot: preserve low discard tails and usable route networks.
  if(mix===D.DEFAULT_MIX){
   A(m.meanPlaced>=70&&m.p95Discard<=3&&m.maxDiscard<=5,JSON.stringify(m));
   A(m.meanLargest.S>=3&&m.meanLargest.W>=3);
   if(policy==='random'||policy==='frontier')A(m.meanSignatures>=16);
   if(policy==='frontier')A(m.meanLargest.S>=15&&m.meanLargest.W>=15);
  }
  console.log('PR62 BALANCE '+mix+' '+policy+' '+JSON.stringify(byPolicy[policy]));
 }
}
A.equal(report.games,1200);fs.mkdirSync('artifacts/v3/pr62',{recursive:true});fs.writeFileSync('artifacts/v3/pr62/balance.json',JSON.stringify(report,null,2));
console.log('PR62 simulations: '+report.games+' complete seeded 72-card games; 86400 draws, zero illegal joins, duplicate card actions or deadlocks.');
