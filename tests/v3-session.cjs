'use strict';
const assert=require('node:assert/strict'),S=require('../assets/v3/session-model.js'),D=require('../assets/v3/deck-model.js');
const fixture=s=>s.lastPlacement?[{id:'fixture:'+s.lastPlacement.cardId,verified:true,eligible:true,touchedByPlacement:true,claimed:false}]:[];
function act(s,type,fields={},provider){return S.advance(s,{type,playerId:S.actor(s).id,...fields},provider);}
function rejected(fn){assert.throws(fn);}
let games=0,draws=0;
for(const n of [2,3,4])for(let seed=0;seed<4;seed++){
 let s=S.setup({names:Array.from({length:n},(_,i)=>'Player '+i),seed});assert.deepEqual(S.restore(S.serialise(s)),s);
 const seen=new Set();
 while(!s.finished){
  assert.equal(S.actor(s).id,'p'+(s.turn%n+1));
  if(s.phase==='draw'){rejected(()=>S.advance(s,{type:'draw',playerId:'not-the-player'}));s=act(s,'draw');assert.equal(s.phase,'place');}
  if(s.phase==='place'){
   const opts=D.options(s.deck);
   if(!opts.length){s=act(s,'discard');continue;}
   rejected(()=>act(s,'discard'));
   const o=opts[(seed+s.turn)%opts.length];if(o.rotation!==s.rotation)s=act(s,'rotate',{rotation:o.rotation});
   s=act(s,'select',{x:o.x,y:o.y});assert.deepEqual(S.restore(S.serialise(s),fixture),s);
   s=act(s,'place');assert(!seen.has(s.lastPlacement.cardId));seen.add(s.lastPlacement.cardId);
   rejected(()=>act(s,'place'));
  }
  if(s.phase==='claim'){
   rejected(()=>act(s,'claim',{activityId:'unverified',tokenId:S.actor(s).id+'-v1'}));
   if(!s.claims.length){
    const id='fixture:'+s.lastPlacement.cardId;
    s=act(s,'claim',{activityId:id,tokenId:S.actor(s).id+'-v1'},fixture);
    assert.equal(s.claims.length,1);assert.equal(S.actor(s).tokens.filter(t=>t.activityId).length,1);
    rejected(()=>act(s,'pass'));
   }else{
    if(s.turn>=n&&S.actor(s).tokens.some(t=>t.activityId)&&!S.actor(s).recallUsed){
     const t=S.actor(s).tokens.find(t=>t.activityId);
     s=act(s,'recall',{tokenId:t.id});assert(S.actor(s).recallUsed);
     rejected(()=>act(s,'recall',{tokenId:t.id}));
    }
    s=act(s,'pass');
   }
  }
  if(s.phase==='end')s=act(s,'end');
  if(s.commands.length<12||s.commands.length%71===0)assert.deepEqual(S.restore(S.serialise(s),fixture),s);
  S.check(s);
 }
 assert.equal(s.deck.history.length,72);assert.equal(s.phase,'finished');
 assert.deepEqual(S.restore(S.serialise(s),fixture),s);
 draws+=s.deck.history.length;games++;
 const bad=JSON.parse(S.serialise(s));bad.commands[0].playerId='p99';rejected(()=>S.restore(JSON.stringify(bad),fixture));
}
let s=S.setup();rejected(()=>act(s,'end'));s=act(s,'draw');rejected(()=>act(s,'rotate',{rotation:99}));
const o=D.options(s.deck)[0];if(o.rotation!==s.rotation)s=act(s,'rotate',{rotation:o.rotation});
s=act(s,'select',{x:o.x,y:o.y});s=act(s,'cancel');assert.equal(s.selection,null);
s=act(s,'select',{x:o.x,y:o.y});s=act(s,'place');
rejected(()=>act(s,'claim',{activityId:'fixture:'+s.lastPlacement.cardId,tokenId:'p2-v1'},fixture));
rejected(()=>act(s,'claim',{activityId:'fixture:'+s.lastPlacement.cardId,tokenId:'p1-v1'},()=>[{id:'fixture:'+s.lastPlacement.cardId,verified:false,eligible:true,touchedByPlacement:true,claimed:false}]));
s=act(s,'claim',{activityId:'fixture:'+s.lastPlacement.cardId,tokenId:'p1-v1'},fixture);
const malicious=JSON.parse(S.serialise(s));malicious.commands.at(-1).tokenId='p2-v1';rejected(()=>S.restore(JSON.stringify(malicious),fixture));
const extra=JSON.parse(S.serialise(s));extra.unexpected=true;rejected(()=>S.restore(JSON.stringify(extra),fixture));
// A fixture may advertise the same component again, but an existing owner's
// first claim makes a new competing token illegal even on a later turn.
let claimed=S.setup({seed:41});claimed=act(claimed,'draw');
let first=D.options(claimed.deck)[0];if(first.rotation!==claimed.rotation)claimed=act(claimed,'rotate',{rotation:first.rotation});
claimed=act(claimed,'select',{x:first.x,y:first.y});claimed=act(claimed,'place');
const shared=()=>[{id:'shared-component',verified:true,eligible:true,touchedByPlacement:true,claimed:false}];
claimed=act(claimed,'claim',{activityId:'shared-component',tokenId:'p1-v1'},shared);
claimed=act(claimed,'end');claimed=act(claimed,'draw');
const next=D.options(claimed.deck);
if(next.length){const q=next[0];if(q.rotation!==claimed.rotation)claimed=act(claimed,'rotate',{rotation:q.rotation});
claimed=act(claimed,'select',{x:q.x,y:q.y});claimed=act(claimed,'place');
rejected(()=>act(claimed,'claim',{activityId:'shared-component',tokenId:'p2-v1'},shared));}
else {claimed=act(claimed,'discard');}
console.log('PR63 PASS',games,'complete deterministic 2-4 player sessions',draws,'resolved draws, replay and token validation');