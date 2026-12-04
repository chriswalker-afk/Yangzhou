'use strict';
const A=require('node:assert/strict'),M=require('../assets/v3/sandbox-model.js'),T=require('../tile-topology.js'),G=require('../assets/v3/base-geometry.js'),L=require('../assets/v3/all-layer2-review.js');
const choices=T.archetypes.flatMap(a=>[0,1,2,3].map(r=>M.selection(a.id,r)));
const sig=new Set(),large=new Set(),fine=new Set();let cases=0;
for(const c of choices)for(let v=0;v<24;v++){
 const t=M.tileAt(-2,3,M.selection(c.id,c.rotation,v),17),a=M.compose(t);
 A.deepEqual(a,M.compose(t));sig.add(t.edges.join(''));
 for(const p of a.art){A(L.isSafe(a.tile,p));large.add(p.id);}
 for(const p of a.details){A(M.fineSafe(a,p));fine.add(p.id);}
 A.equal(a.bridgeGap,t.edges.join('')==='SWSW');
 A.equal(G.portWidths.S,28);A.equal(G.portWidths.W,88);cases++;
}
A.equal(sig.size,20);A.equal(large.size,18);A.equal(fine.size,24);
let s=M.initial(55);A.equal(M.legalPositions(s,M.selection('garden-grove')).length,4);
A.throws(()=>M.place(s,0,0,choices[0]));A.throws(()=>M.place(s,10,10,choices[0]));
A.throws(()=>M.place(s,0,1,M.selection('street-straight')));
function expand(seed,count){
 let st=M.initial(seed);
 while(st.tiles.length<count){
  const n=st.tiles.length;let done=false;
  for(let k=0;k<choices.length&&!done;k++){
   const base=choices[(seed+n*13+k*7)%choices.length],c=M.selection(base.id,base.rotation,n%19);
   const ps=M.legalPositions(st,c);if(!ps.length)continue;
   const p=ps[(seed+n*17)%ps.length];st=M.place(st,p.x,p.y,c);done=true;
  }
  A(done);
 }
 return st;
}
for(let seed=1;seed<=8;seed++){
 const st=expand(seed,100);A.equal(T.validateBoard(st.tiles).length,0);
 A.deepEqual(M.restore(M.serialise(st)),st);
 A.equal(M.undo(st).tiles.length,99);
 A.equal(new Set(st.tiles.map(t=>t.seed)).size,100);
}
const malformed=JSON.parse(M.serialise(expand(1,10)));
malformed.tiles[1].x=999;malformed.tiles[1].y=999;A.throws(()=>M.restore(JSON.stringify(malformed)));
A.throws(()=>M.restore('{}'));A.throws(()=>M.restore('not json'));A.throws(()=>M.selection('fake'));
console.log('PR61: '+cases+' composition cases, '+sig.size+' signatures, '+large.size+' large / '+fine.size+' fine art types, 800 irregular board placements and save replay.');
