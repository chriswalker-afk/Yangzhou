/* PR64: scored local-session adapter. PR63 solo/legacy saves stay untouched. */
(function(root,factory){
const n=typeof module!=='undefined'&&module.exports;
const api=factory(n?require('./session-model.js'):root.YangzhouV3Session,n?require('./activity-engine.js'):root.YangzhouV3Activities);
if(n)module.exports=api;else root.YangzhouV3ScoringSession=api;
})(typeof window!=='undefined'?window:null,function(S,A){
'use strict';
const VERSION=1,KEY='yangzhou-v3-scored-session-v1',LIMIT=130000;
const assert=(p,m)=>{if(!p)throw Error(m);};
const copy=s=>JSON.parse(JSON.stringify(s));
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const id=a=>typeof a==='string'&&/^[a-zA-Z0-9:_,.-]{1,96}$/.test(a);
const defaults=(s,action)=>A.production(s,action);
function setup(opts){
 const base=S.setup(opts);
 return {version:VERSION,mode:'scored-session',base,scores:Object.fromEntries(base.players.map(p=>[p.id,0])),events:[],scoredMembers:[]};
}
const actor=s=>S.actor(s.base),card=s=>S.card(s.base),available=s=>S.available(s.base);
function checkedSource(source,s,action){
 assert(source===undefined||typeof source==='function','Invalid scoring authority');
 const v=source?source(s,action):defaults(s,action);
 assert(v&&typeof v==='object'&&['eligible','completed','incomplete'].every(k=>Array.isArray(v[k])&&v[k].length<=150),'Invalid activity provider response');
 for(const k of ['eligible','completed','incomplete'])for(const a of v[k]){A.evidence(a,s.base.deck);assert(a.members.includes(a.id)||k!=='eligible','Missing activity anchor');}
 return v;
}
function eligibility(s,source){
 if(s.base.phase!=='claim'||!s.base.lastPlacement)return [];
 const v=checkedSource(source,s,'eligible'),already=new Set(s.base.claims.map(c=>c.activityId)),scored=new Set(s.scoredMembers);
 return v.eligible.filter(a=>a.touchedByPlacement===true&&a.members.every(m=>!already.has(m)&&!scored.has(m))&&a.verified===true).map(a=>({...a,eligible:true,claimed:false}));
}
function removeClaims(s,matched){
 const retained=[];
 for(const c of s.base.claims){
  if(!matched.has(c.activityId)){retained.push(c);continue;}
  const p=s.base.players.find(p=>p.id===c.playerId),token=p?.tokens.find(t=>t.id===c.tokenId);
  assert(token&&token.activityId===c.activityId,'Invalid visitor ledger');
  token.activityId=null;
 }
 s.base.claims=retained;
}
function scoreEvent(s,a,kind){
 const {base,points,complete,minimum}=A.evidence(a,s.base.deck);
 assert(kind==='complete'?complete:!complete,'Invalid completion status');
 const members=[...a.members].sort(),known=new Set(s.scoredMembers);
 // A previously scored member must not be awarded by a later merged component.
 assert(members.every(m=>!known.has(m)),'Already scored component');
 const matched=new Set(members),claims=s.base.claims.filter(c=>matched.has(c.activityId));
 const owners=[...new Set(claims.map(c=>c.playerId))].sort();
 const award=kind==='complete'?base:points;
 for(const owner of owners){assert(Object.hasOwn(s.scores,owner),'Invalid owner');s.scores[owner]+=award;assert(Number.isSafeInteger(s.scores[owner]),'Score overflow');}
 removeClaims(s,matched);
 s.events.push({id:kind+':'+a.id,kind,activityId:a.id,type:a.type,members,points:award,owners,tokens:claims.map(c=>c.tokenId).sort(),turn:s.base.turn});
 s.scoredMembers.push(...members);
}
function resolveCompleted(s,source){
 const v=checkedSource(source,s,'complete');
 const ordered=[...v.completed].sort((a,b)=>a.id.localeCompare(b.id));
 for(const a of ordered){
  if(a.members.some(m=>s.scoredMembers.includes(m)))continue;
  // Never consume an unclaimed finished activity; the placing player still
  // has the right to claim it during their real claim phase.
  if(!s.base.claims.some(c=>a.members.includes(c.activityId)))continue;
  scoreEvent(s,a,'complete');
 }
}
function finalise(s,source){
 const v=checkedSource(source,s,'final');
 for(const a of [...v.incomplete].sort((a,b)=>a.id.localeCompare(b.id))){
  if(a.members.some(m=>s.scoredMembers.includes(m)))continue;
  const scored=A.evidence(a,s.base.deck);
  assert(!scored.complete,'Completed activity incorrectly left unfinished');
  scoreEvent(s,a,'incomplete');
 }
 // Unsupported or unreported claims can earn NO points. Return all tokens
 // and preserve the zero-score event for auditable conservation.
 for(const c of [...s.base.claims]){
  if(s.scoredMembers.includes(c.activityId))continue;
  removeClaims(s,new Set([c.activityId]));
  s.scoredMembers.push(c.activityId);
  s.events.push({id:'unsupported:'+c.activityId,kind:'unverified',activityId:c.activityId,members:[c.activityId],type:null,points:0,owners:[c.playerId],tokens:[c.tokenId],turn:s.base.turn});
 }
}
function assertState(s){
 S.check(s.base);
 assert(s.events.length===new Set(s.events.map(e=>e.id)).size,'Duplicate scoring event');
 assert(s.scoredMembers.length===new Set(s.scoredMembers).size,'Duplicate scored component');
 for(const p of s.base.players){
  const expected=s.events.reduce((sum,e)=>sum+(e.owners.includes(p.id)?e.points:0),0);
  assert(s.scores[p.id]===expected,'Score ledger mismatch');
 }
 return true;
}
function advance(prior,cmd,source){
 const s=copy(prior),last=s.base.phase;
 let provider;
 if(cmd?.type==='claim'){
  const choices=eligibility(s,source);
  provider=()=>choices;
  const requested=choices.find(a=>a.id===cmd.activityId);
  assert(requested&&requested.members.every(m=>!s.base.claims.some(c=>c.activityId===m)),'Claimed or unverified component');
 }
 s.base=S.advance(s.base,cmd,provider);
 if(cmd.type==='place'){
  // An already owned activity may complete as the tile is placed.
  // An unclaimed activity remains claimable this turn, before resolution.
  const v=checkedSource(source,s,'complete');
  for(const a of [...v.completed].sort((a,b)=>a.id.localeCompare(b.id))){
   if(!a.members.some(m=>s.base.claims.some(c=>c.activityId===m))||
      a.members.some(m=>s.scoredMembers.includes(m)))continue;
   scoreEvent(s,a,'complete');
  }
 }
 if(cmd.type==='claim'||cmd.type==='pass')resolveCompleted(s,source);
 if(s.base.finished)finalise(s,source);
 assertState(s);return s;
}
const serialise=s=>{assertState(s);return JSON.stringify({version:VERSION,mode:'scored-session',seed:s.base.seed,mix:s.base.mix,names:s.base.names,commands:s.base.commands});};
function restore(raw,source){
 assert(typeof raw==='string'&&raw.length<=LIMIT,'Invalid or oversized scoring save');
 const obj=JSON.parse(raw);
 assert(obj&&obj.version===VERSION&&obj.mode==='scored-session'&&Array.isArray(obj.commands)&&obj.commands.length<=600&&equal(Object.keys(obj).sort(),['version','mode','seed','mix','names','commands'].sort()),'Invalid scored-session save schema');
 let s=setup({seed:obj.seed,mix:obj.mix,names:obj.names});
 for(const c of obj.commands)s=advance(s,c,source);
 assertState(s);return s;
}
return Object.freeze({VERSION,KEY,setup,advance,restore,serialise,actor,card,available,eligibility,assertState});
});
