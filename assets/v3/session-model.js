/* PR63 deterministic local 2–4 player hot-seat game. No real activity provider in PR63. */
(function(root,factory){
const api=factory(typeof module!=='undefined'&&module.exports?require('./deck-model.js'):root.YangzhouV3Deck,typeof module!=='undefined'&&module.exports?require('./tile-catalogue.js'):root.YangzhouV3Catalogue);
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.YangzhouV3Session=api;
})(typeof window!=='undefined'?window:null,function(D,C){
'use strict';
const VERSION=1,KEY='yangzhou-v3-session-v1';
const marks=['circle','diamond','triangle','square'];
const fail=s=>{throw Error(s);},ok=(c,s)=>{if(!c)fail(s);},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const validName=n=>typeof n==='string'&&n.length>0&&n.length<=24&&n.trim()===n&&!/[\u0000-\u001f<>]/.test(n);
const clone=s=>JSON.parse(JSON.stringify(s));
const makePlayer=(name,i)=>({id:'p'+(i+1),name,marker:marks[i],recallUsed:false,tokens:Array.from({length:6},(_,j)=>({id:'p'+(i+1)+'-v'+(j+1),activityId:null}))});
function setup({names=['Player 1','Player 2'],seed=D.DEFAULT_SEED,mix=D.DEFAULT_MIX}={}){
ok(Array.isArray(names)&&names.length>=2&&names.length<=4&&names.every(validName),'Invalid player names');
ok(Number.isInteger(seed)&&seed>=0&&seed<=4294967295,'Invalid seed');
return {version:VERSION,mode:'session',seed,mix,names:[...names],players:names.map(makePlayer),turn:0,phase:'draw',deck:D.initial(seed,mix),rotation:null,selection:null,lastPlacement:null,claims:[],commands:[],finished:false};
}
const actor=s=>s.players[s.turn%s.players.length],card=s=>D.current(s.deck);
const keys={draw:['type','playerId'],rotate:['type','playerId','rotation'],select:['type','playerId','x','y'],cancel:['type','playerId'],place:['type','playerId'],discard:['type','playerId'],claim:['type','playerId','activityId','tokenId'],pass:['type','playerId'],recall:['type','playerId','tokenId'],end:['type','playerId']};
function eligibility(provider,s,cmd){
if(!provider)return [];
ok(typeof provider==='function','Invalid provider');
const entries=provider(s,cmd);
ok(Array.isArray(entries)&&entries.length<=100,'Invalid activity list');
const ids=new Set();
for(const a of entries){ok(a&&typeof a.id==='string'&&/^[a-zA-Z0-9:_.,-]{1,96}$/.test(a.id)&&!ids.has(a.id)&&a.verified===true&&a.eligible===true&&a.touchedByPlacement===true&&a.claimed===false,'Unverified activity');ids.add(a.id);}
return entries;
}
function check(s){
const names=new Set(),assigned=new Set();
for(const p of s.players){ok(p.tokens.length===6,'Lost visitor token');for(const t of p.tokens){ok(!names.has(t.id),'Duplicate token');names.add(t.id);if(t.activityId){ok(!assigned.has(t.activityId),'Duplicate activity ownership');assigned.add(t.activityId);}}}
ok(assigned.size===s.claims.length,'Claim count mismatch');
for(const c of s.claims)ok(s.players.some(p=>p.id===c.playerId&&p.tokens.some(t=>t.id===c.tokenId&&t.activityId===c.activityId)),'Foreign claim');
return true;
}
function advance(old,cmd,provider){
const s=clone(old);
ok(cmd&&typeof cmd==='object'&&!Array.isArray(cmd)&&Object.hasOwn(keys,cmd.type)&&same(Object.keys(cmd).sort(),keys[cmd.type].slice().sort()),'Invalid action');
ok(!s.finished,'Game complete');
ok(cmd.playerId===actor(s).id,'Wrong player');
switch(cmd.type){
case 'draw':ok(s.phase==='draw'&&!!card(s),'Draw out of phase');s.phase='place';s.rotation=C.rotations(card(s).identity)[0];s.selection=null;break;
case 'rotate':ok(s.phase==='place'&&C.rotations(card(s).identity).includes(cmd.rotation),'Invalid rotation or phase');s.rotation=cmd.rotation;s.selection=null;break;
case 'select':ok(s.phase==='place'&&Number.isInteger(cmd.x)&&Number.isInteger(cmd.y)&&D.positions(s.deck,s.rotation).some(q=>q.x===cmd.x&&q.y===cmd.y),'Illegal position or phase');s.selection={x:cmd.x,y:cmd.y};break;
case 'cancel':ok(s.phase==='place','Cannot cancel committed tile');s.selection=null;s.rotation=C.rotations(card(s).identity)[0];break;
case 'place':ok(s.phase==='place'&&s.selection,'Cannot place out of phase');{const c=card(s),{x,y}=s.selection;s.deck=D.place(s.deck,x,y,s.rotation);s.lastPlacement={cardId:c.id,x,y,rotation:s.rotation};s.selection=null;s.rotation=null;s.phase='claim';}break;
case 'discard':ok(s.phase==='place'&&D.options(s.deck).length===0,'Cannot discard placeable tile');s.deck=D.discard(s.deck);s.selection=null;s.rotation=null;s.lastPlacement=null;s.phase=card(s)?'draw':'finished';s.finished=!card(s);break;
case 'claim':{
ok(s.phase==='claim'&&s.lastPlacement,'Claim out of phase');
const p=actor(s),t=p.tokens.find(t=>t.id===cmd.tokenId);
ok(t&&!t.activityId,'Token unavailable or foreign');
ok(typeof cmd.activityId==='string'&&!s.claims.some(c=>c.activityId===cmd.activityId),'Activity already claimed');
ok(eligibility(provider,s,cmd).some(a=>a.id===cmd.activityId),'No verified eligible activity');
t.activityId=cmd.activityId;s.claims.push({activityId:cmd.activityId,playerId:p.id,tokenId:t.id,turn:s.turn});s.phase='end';break;
}
case 'recall':{
ok(s.phase==='claim','Recall only during own claim phase');const p=actor(s),t=p.tokens.find(t=>t.id===cmd.tokenId);
ok(!p.recallUsed&&t&&t.activityId,'Recall already used or token unavailable');p.recallUsed=true;s.claims=s.claims.filter(c=>c.tokenId!==t.id);t.activityId=null;break;
}
case 'pass':ok(s.phase==='claim','Pass out of phase');s.phase='end';break;
case 'end':ok(s.phase==='end','End out of phase');if(!card(s)){s.phase='finished';s.finished=true;}else{s.turn++;s.phase='draw';s.lastPlacement=null;}break;
}
s.commands.push(clone(cmd));check(s);return s;
}
const serialise=s=>JSON.stringify({version:VERSION,mode:'session',seed:s.seed,mix:s.mix,names:s.names,commands:s.commands});
function restore(raw,provider){
ok(typeof raw==='string'&&raw.length<=120000,'Invalid or oversized save');
const v=JSON.parse(raw);
ok(v&&v.version===VERSION&&v.mode==='session'&&Array.isArray(v.commands)&&v.commands.length<=500&&same(Object.keys(v).sort(),['version','mode','seed','mix','names','commands'].sort()),'Invalid session schema');
let s=setup({names:v.names,seed:v.seed,mix:v.mix});
for(const c of v.commands)s=advance(s,c,provider);
return s;
}
const available=s=>actor(s).tokens.filter(t=>!t.activityId);
return Object.freeze({VERSION,KEY,setup,advance,restore,serialise,actor,card,available,check,eligibility});
});