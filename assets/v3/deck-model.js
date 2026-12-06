/* PR62: finite deterministic single-builder deck. Pure, replayable state. */
(function(root,factory){
 const n=typeof module!=='undefined'&&module.exports;
 const api=factory(n?require('../../tile-topology.js'):root.YangzhouTileTopology,n?require('./sandbox-model.js'):root.YangzhouV3Sandbox,n?require('./tile-catalogue.js'):root.YangzhouV3Catalogue);
 if(n)module.exports=api;if(root)root.YangzhouV3Deck=api;
})(typeof window!=='undefined'?window:null,function(T,M,C){
'use strict';
const VERSION=2,DEFAULT_SEED=20261207,DEFAULT_MIX='landscape';
const mixes=Object.freeze({
 balanced:Object.freeze({'willow-grove':2,'rock-garden':2,'pavilion-garden':2,'plum-garden':1,'courtyard-hall':2,'small-residence':2,'courtyard-wing':1,'tea-street':3,'shop-street':3,'quiet-street':6,'street-corner':10,'crossroads':4,'north-landing':2,'south-landing':2,'waterside-pavilion':2,'quiet-canal':6,'canal-bend':10,'stone-bridge':6,'canal-junction':6}),
 landscape:Object.freeze({'willow-grove':3,'rock-garden':3,'pavilion-garden':3,'plum-garden':2,'courtyard-hall':3,'small-residence':2,'courtyard-wing':2,'tea-street':3,'shop-street':3,'quiet-street':6,'street-corner':8,'crossroads':3,'north-landing':2,'south-landing':2,'waterside-pavilion':2,'quiet-canal':6,'canal-bend':8,'stone-bridge':5,'canal-junction':6})
});
const uint=x=>Number.isInteger(x)&&x>=0&&x<=4294967295;
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
function rng(seed){if(!uint(seed))throw Error('Invalid seed');let a=seed;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function order(seed,mix=DEFAULT_MIX){
 if(!Object.hasOwn(mixes,mix))throw Error('Unknown deck mix');
 const random=rng(seed),cards=[];
 for(const [identity,count] of Object.entries(mixes[mix])){
  C.get(identity);
  for(let i=0;i<count;i++)cards.push({id:identity+'-'+(i+1),identity,seed:Math.floor(random()*4294967296)});
 }
 for(let i=cards.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}
 return freeze(cards);
}
function initial(seed=DEFAULT_SEED,mix=DEFAULT_MIX){
 const deck=order(seed,mix),starter=C.tile({id:'starter',identity:'willow-grove',seed},0,0,0);
 return freeze({version:VERSION,mode:'deck',seed,mix,deck,history:[],tiles:[starter]});
}
const current=s=>s.deck[s.history.length]||null;
const remaining=s=>s.deck.length-s.history.length;
function candidates(s){
 const lookup=M.index(s),front=new Map();
 for(const t of s.tiles)for(let i=0;i<4;i++){
  const [dx,dy]=T.directions[i],x=t.x+dx,y=t.y+dy,k=M.key(x,y);
  if(Math.abs(x)>M.LIMIT||Math.abs(y)>M.LIMIT||lookup.has(k))continue;
  if(!front.has(k))front.set(k,{x,y,required:[null,null,null,null]});
  front.get(k).required[(i+2)%4]=t.edges[i];
 }
 return [...front.values()].sort((a,b)=>a.y-b.y||a.x-b.x);
}
function options(s){
 const card=current(s);if(!card)return [];
 const front=candidates(s),out=[];
 for(const rotation of C.rotations(card.identity)){
  const sig=C.recipe(card.identity,rotation).signature;
  for(const p of front)if(p.required.every((v,i)=>v===null||v===sig[i]))out.push({x:p.x,y:p.y,rotation});
 }
 return out;
}
function positions(s,r){return options(s).filter(p=>p.rotation===r);}
function place(s,x,y,rotation){
 const card=current(s);
 if(!card||!Number.isInteger(x)||!Number.isInteger(y)||!positions(s,rotation).some(p=>p.x===x&&p.y===y))throw Error('Illegal deck placement');
 const t=C.tile(card,x,y,rotation);
 return freeze({...s,history:[...s.history,{type:'place',cardId:card.id,x,y,rotation}],tiles:[...s.tiles,t]});
}
function discard(s){
 const card=current(s);if(!card||options(s).length)throw Error('Discard only when no permitted orientation can be placed');
 return freeze({...s,history:[...s.history,{type:'discard',cardId:card.id}]});
}
function serialise(s,selectedRotation){
 if(selectedRotation!==undefined&&(!current(s)?selectedRotation!==0:!C.rotations(current(s).identity).includes(selectedRotation)))throw Error('Invalid selected orientation');
 return JSON.stringify({version:VERSION,mode:'deck',seed:s.seed,mix:s.mix,deck:s.deck,history:s.history,...(selectedRotation===undefined?{}:{selectedRotation})});
}
function restore(raw){
 if(typeof raw!=='string'||raw.length>100000)throw Error('Invalid or oversized deck save');
 const d=JSON.parse(raw);
 if(!d||d.version!==VERSION||d.mode!=='deck'||!uint(d.seed)||!Object.hasOwn(mixes,d.mix)||!Array.isArray(d.deck)||!Array.isArray(d.history))throw Error('Unsupported deck save');
 let s=initial(d.seed,d.mix);
 if(JSON.stringify(d.deck)!==JSON.stringify(s.deck)||d.history.length>s.deck.length)throw Error('Deck order or instance mismatch');
 for(const event of d.history){
  if(!event||event.cardId!==current(s)?.id)throw Error('Replay card mismatch');
  if(event.type==='place')s=place(s,event.x,event.y,event.rotation);
  else if(event.type==='discard')s=discard(s);
  else throw Error('Unknown deck action');
 }
 if(d.selectedRotation!==undefined&&(!current(s)?d.selectedRotation!==0:!C.rotations(current(s).identity).includes(d.selectedRotation)))throw Error('Invalid selected orientation');
 return s;
}
function undo(s){if(!s.history.length)return s;const d=JSON.parse(serialise(s));d.history.pop();return restore(JSON.stringify(d));}
function metrics(s){
 const lookup=M.index(s),open={L:0,S:0,W:0},largest={S:0,W:0},components={S:0,W:0};
 for(const t of s.tiles)for(let i=0;i<4;i++){const [dx,dy]=T.directions[i];if(!lookup.has(M.key(t.x+dx,t.y+dy)))open[t.edges[i]]++;}
 for(const type of ['S','W']){
  const visited=new Set();
  for(const t of s.tiles){
   const k=M.key(t.x,t.y);if(!t.edges.includes(type)||visited.has(k))continue;
   const queue=[t];visited.add(k);components[type]++;
   for(let i=0;i<queue.length;i++){const q=queue[i];for(let j=0;j<4;j++)if(q.edges[j]===type){
    const [dx,dy]=T.directions[j],key=M.key(q.x+dx,q.y+dy),n=lookup.get(key);
    if(n&&n.edges[(j+2)%4]===type&&!visited.has(key)){visited.add(key);queue.push(n);}
   }}
   largest[type]=Math.max(largest[type],queue.length);
  }
 }
 return {placed:s.tiles.length-1,discarded:s.history.filter(e=>e.type==='discard').length,open,largest,components,signatures:new Set(s.tiles.map(t=>t.edges.join(''))).size};
}
function simulate(seed,mix,policy,limit=Infinity){
 let s=initial(seed,mix),random=rng((seed^0x12345678)>>>0),available=0;
 while(current(s)&&s.history.length<limit){
  const opts=options(s);if(!opts.length){s=discard(s);continue;}
  available++;
  let p=opts[0];
  if(policy==='random')p=opts[Math.floor(random()*opts.length)];
  if(policy==='frontier'){
   const lookup=M.index(s),sig=r=>C.recipe(current(s).identity,r).signature;
   let best=-Infinity;
   for(const o of opts){
    let score=0;
    for(let i=0;i<4;i++){
     const [dx,dy]=T.directions[i],adjacent=lookup.has(M.key(o.x+dx,o.y+dy));
     score+=adjacent?(sig(o.rotation)[i]==='L'?1:4):0;
    }
    // Prefer joining real routes, then compactness; seeded tie jitter.
    score-=0.01*(Math.abs(o.x)+Math.abs(o.y));score+=random()*0.001;
    if(score>best){best=score;p=o;}
   }
  }
  s=place(s,p.x,p.y,p.rotation);
 }
 return {state:s,available,...metrics(s)};
}
return Object.freeze({VERSION,DEFAULT_SEED,DEFAULT_MIX,mixes,rng,order,initial,current,remaining,options,positions,place,discard,serialise,restore,undo,metrics,simulate});
});