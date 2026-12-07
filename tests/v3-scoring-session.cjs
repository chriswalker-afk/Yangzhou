'use strict';
const assert=require('node:assert/strict');
const X=require('../assets/v3/scoring-session.js'),D=require('../assets/v3/deck-model.js');
const garden=(id,members,boardSize,closed=false,tiles=1)=>({id,type:'garden-visit',members,facts:{gardenTiles:tiles,pavilionsOrPonds:closed?1:0,connectedGarden:true,closedPerimeter:closed},verified:true,witness:{audited:true,boardSize},touchedByPlacement:true});
function fixture(s,action){
 const count=s.base.deck.tiles.length;
 const eligible=[];
 if(count===2)eligible.push(garden('garden:a',['garden:a'],count));
 if(count===3)eligible.push(garden('garden:b',['garden:b'],count));
 const completed=count>=4?[garden('garden:merged',['garden:a','garden:b','garden:merged'],count,true,3)]:[];
 return {eligible,completed,incomplete:[]};
}
const act=(s,type,fields={},source)=>X.advance(s,{type,playerId:X.actor(s).id,...fields},source);
function place(s,source){
 s=act(s,'draw',{},source);
 const p=D.options(s.base.deck)[0];
 if(!p)return act(s,'discard',{},source);
 if(p.rotation!==s.base.rotation)s=act(s,'rotate',{rotation:p.rotation},source);
 s=act(s,'select',{x:p.x,y:p.y},source);
 return act(s,'place',{},source);
}
let s=X.setup({names:['Jade','Willow'],seed:27});
assert.equal(s.base.mode,'session');
assert.equal(s.events.length,0);assert.deepEqual(X.eligibility(s),[]);
s=place(s,fixture);assert.equal(s.base.phase,'claim');
assert.equal(X.eligibility(s,fixture).length,1);
s=act(s,'claim',{activityId:'garden:a',tokenId:'p1-v1'},fixture);assert.equal(s.base.phase,'end');
assert.equal(s.base.players[0].tokens[0].activityId,'garden:a');
s=act(s,'end',{},fixture);s=place(s,fixture);
assert.throws(()=>act(s,'claim',{activityId:'garden:a',tokenId:'p2-v1'},fixture));
s=act(s,'claim',{activityId:'garden:b',tokenId:'p2-v1'},fixture);
s=act(s,'end',{},fixture);
s=place(s,fixture);
assert.deepEqual(s.scores,{p1:11,p2:11});
assert.deepEqual(s.events.map(e=>e.id),['complete:garden:merged']);
assert.deepEqual(s.events[0].owners,['p1','p2']);
assert.deepEqual(s.events[0].tokens,['p1-v1','p2-v1']);
assert.equal(s.base.claims.length,0);
assert(s.base.players.every(p=>p.tokens.every(t=>!t.activityId)));
assert.equal(s.scoredMembers.length,3);
assert.throws(()=>act(s,'claim',{activityId:'garden:a',tokenId:'p1-v1'},fixture));
s=act(s,'pass',{},fixture);s=act(s,'end',{},fixture);
s=place(s,fixture);assert.deepEqual(s.scores,{p1:11,p2:11});s=act(s,'pass',{},fixture);
assert.deepEqual(X.restore(X.serialise(s),fixture),s);
const forged=JSON.parse(X.serialise(s));forged.commands[0].playerId='p2';
assert.throws(()=>X.restore(JSON.stringify(forged),fixture));
assert.throws(()=>X.restore(JSON.stringify({...JSON.parse(X.serialise(s)),scores:{p1:100000}}),fixture));
assert.throws(()=>X.restore(X.serialise(s)),/No verified eligible activity|Claimed or unverified/);
const unsafe=()=>({eligible:[{...garden('garden:a',['garden:a'],2),witness:{audited:false,boardSize:2}}],completed:[],incomplete:[]});
let invalid=X.setup();invalid=place(invalid);
assert.throws(()=>X.eligibility(invalid,unsafe));
assert(X.eligibility(invalid).every(a=>a.verified&&a.witness?.audited===true));
// A real game never gains points or fictitious visitors when no access is certified.
let games=0;
for(const n of [2,3,4])for(let seed=10;seed<12;seed++){
 let t=X.setup({names:Array.from({length:n},(_,i)=>'Guest '+i),seed});
 assert.deepEqual(X.restore(X.serialise(t)),t);
 while(!t.base.finished){
  if(t.base.phase==='draw')t=act(t,'draw');
  if(t.base.phase==='place'){
   const opts=D.options(t.base.deck);if(!opts.length){t=act(t,'discard');continue;}
   const p=opts[(seed+t.base.turn)%opts.length];
   if(p.rotation!==t.base.rotation)t=act(t,'rotate',{rotation:p.rotation});
   t=act(t,'select',{x:p.x,y:p.y});t=act(t,'place');
  }
  if(t.base.phase==='claim'){
   assert(X.eligibility(t).every(a=>X.actor(t)&&a.witness.audited===true));

   assert.throws(()=>act(t,'claim',{activityId:'fake',tokenId:X.actor(t).id+'-v1'}));
   t=act(t,'pass');
  }
  if(t.base.phase==='end')t=act(t,'end');
  X.assertState(t);
 }
 assert.equal(t.base.deck.history.length,72);
 assert(t.base.players.every(p=>p.tokens.length===6&&p.tokens.every(token=>token.activityId===null)));
 assert(t.base.players.every(p=>t.scores[p.id]===0));
 assert.deepEqual(X.restore(X.serialise(t)),t);
 games++;
}
// A genuinely unresolved synthetic claim scores only floor(half) when
// its minimum proof survives to deck exhaustion; the owner receives the token.
function incompleteFixture(st,action){
 const size=st.base.deck.tiles.length;
 const eligible=size===2?[garden('garden:incomplete',['garden:incomplete'],size,false,3)]:[];
 const incomplete=st.base.finished?[{...garden('garden:incomplete',['garden:incomplete'],size,false,3),facts:{gardenTiles:3,pavilionsOrPonds:1,connectedGarden:true,closedPerimeter:false}}]:[];
 return {eligible,completed:[],incomplete};
}
let inc=X.setup({names:['Jade','Willow'],seed:77});
inc=place(inc,incompleteFixture);
inc=act(inc,'claim',{activityId:'garden:incomplete',tokenId:'p1-v1'},incompleteFixture);
inc=act(inc,'end',{},incompleteFixture);
while(!inc.base.finished){
 if(inc.base.phase==='draw')inc=act(inc,'draw',{},incompleteFixture);
 if(inc.base.phase==='place'){
  const choices=D.options(inc.base.deck);
  if(!choices.length){inc=act(inc,'discard',{},incompleteFixture);continue;}
  const q=choices[0];if(q.rotation!==inc.base.rotation)inc=act(inc,'rotate',{rotation:q.rotation},incompleteFixture);
  inc=act(inc,'select',{x:q.x,y:q.y},incompleteFixture);inc=act(inc,'place',{},incompleteFixture);
 }
 if(inc.base.phase==='claim')inc=act(inc,'pass',{},incompleteFixture);
 if(inc.base.phase==='end')inc=act(inc,'end',{},incompleteFixture);
}
assert.equal(inc.scores.p1,5);assert.equal(inc.scores.p2,0);
assert.equal(inc.base.claims.length,0);assert.equal(inc.base.players[0].tokens[0].activityId,null);
assert.equal(inc.events.length,1);assert.equal(inc.events[0].kind,'incomplete');
assert.deepEqual(X.restore(X.serialise(inc),incompleteFixture),inc);

// First real teahouse turn: PR64 certifies the rendered frontage-to-street
// connector from the original sprite geometry, without a fixture authority.
const teaSeed=Array.from({length:2000},(_,i)=>i).find(seed=>D.current(D.initial(seed)).identity==='tea-street');
assert(Number.isInteger(teaSeed),'Cannot find deterministic teahouse opening seed');
let actual=X.setup({names:['Jade','Willow'],seed:teaSeed});
actual=act(actual,'draw');
const option=D.options(actual.base.deck)[0];
assert(option,'Teahouse tile is placeable');
if(option.rotation!==actual.base.rotation)actual=act(actual,'rotate',{rotation:option.rotation});
actual=act(actual,'select',{x:option.x,y:option.y});
actual=act(actual,'place');
const available=X.eligibility(actual);
assert.equal(available.length,1);assert.equal(available[0].type,'morning-tea');
actual=act(actual,'claim',{activityId:available[0].id,tokenId:'p1-v1'});
assert.equal(actual.base.players[0].tokens[0].activityId,available[0].id);
assert.equal(actual.scores.p1,0);
assert.deepEqual(X.restore(X.serialise(actual)),actual);
assert.throws(()=>act(actual,'claim',{activityId:available[0].id,tokenId:'p2-v1'}));

console.log('PR64 scored replay PASS',games,'full 2-4 player games, cooperative merge, 22 points awarded in audited synthetic fixture only');
