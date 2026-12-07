/* UF-00: immutable catalogue + isolated, non-scoring urban massing study.
 * A geometrically fitting candidate is NOT an approved contextual placement.
 * No changes to source sprite pixels, PR64 access, identities or scoring.
 */
(function(root,factory){
 const n=typeof module!=='undefined'&&module.exports;
 const api=factory(...(n?[require('../../tile-topology.js'),require('./base-geometry.js'),
 require('./tile-catalogue.js'),require('./all-layer2-review.js'),require('./layer3-fine-details.js'),
 require('./layer2-placements.js'),require('./wall-geometry.js'),require('./wall-profile.js')]:
 [root.YangzhouTileTopology,root.YangzhouV3Geometry,root.YangzhouV3Catalogue,
 root.YangzhouV3AllLayer2Review,root.YangzhouV3FineDetails,root.YangzhouV3Layer2,
 root.YangzhouV3WallGeometry,root.YangzhouV3WallProfile]));
 if(n)module.exports=api;else root.YangzhouUF00=api;
})(typeof window!=='undefined'?window:null,function(T,G,C,L,F,P,W,Profile){
'use strict';
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
const A=(id,x,y)=>({id,x,y});
const R=(x,y,w,h)=>({x,y,w,h});
const parcel=(id,name,box,paving,paths,strict,trial,reason,fine)=>({id,name,box,paving,
 beds: id==='NW'?[R(4,4,87,16),R(4,81,25,10),R(69,81,22,10)]:id==='NE'?[R(129,4,87,18),R(129,81,25,10),R(194,81,22,10)]:id==='SW'?[R(4,200,87,16),R(4,129,25,10),R(69,129,22,10)]:[R(129,198,87,18),R(129,129,25,10),R(194,129,22,10)],
 wall:{id:'uf00-'+id,hall:null,paths:paths.map((points,i)=>({id:id+'-'+i,points})),openings:[]},
 strict,trial,reason,fine});
const PLOTS=freeze([
 parcel('NW','Domestic lane compound',R(0,0,96,96),[R(4,4,87,87)],
 [[[18,64],[18,70],[33,70]],[[65,70],[77,70]]],
 A('garden-rockery-01',49,36),A('small-residence-01',49,32),
 '60×40 residence fits the parcel physically; its original LLLL-only placement contract has not been extended to SSSS. South-facing roof is plausible but the court is review-only.',
 [A('moss-clump-01',49,62),A('small-pebbles-01',49,60),A('wildflower-cluster-01',48,82)]),
 parcel('NE','Flowering garden court',R(124,0,96,96),[R(129,4,87,87)],
 [[[143,74],[159,74]],[[191,74],[202,74]]],
 A('garden-pavilion-01',171,36),A('garden-pavilion-01',171,36),
 'Existing 52×52 garden pavilion fits and passes the original land and street clearance. A smaller residence or garden wing would permit layered flowering planting instead of another large roof.',
 [A('moss-clump-02',175,70),A('small-pebbles-01',175,70),A('wildflower-cluster-02',175,83)]),
 parcel('SW','Shaded residential court',R(0,124,96,96),[R(4,129,87,87)],
 [[[18,151],[18,146],[33,146]],[[65,146],[77,146]]],
 A('garden-rockery-02',49,188),A('small-residence-01',49,188),
 'The same original south-facing residence physically fits, but its frontage points away from the street. This is a massing-only roof trial; a compact native north-facing facade is genuinely missing.',
 [A('moss-clump-03',49,158),A('small-pebbles-01',49,158),A('wildflower-cluster-02',49,137)]),
 parcel('SE','Commercial court / annex',R(124,124,96,96),[R(129,129,87,87)],
 [[[143,146],[159,146]],[[191,146],[202,146]]],
 A('bamboo-grove-01',172,186),A('street-shopfront-01',172,188),
 '72×43 original shopfront just fits the physical envelope, but its LSLS-only north-bank street contract and south-facing entrance are wrong here. This is NOT an extra tea stall or scored shop.',
 [A('moss-clump-02',175,160),A('small-pebbles-01',175,160),A('woven-basket-01',175,137)])
]);
const GRID=freeze([
 [['quiet-canal','WLWL'],['street-corner','LSSL'],['tea-street','LSLS']],
 [['stone-bridge','WSWS'],['crossroads','SSSS'],['shop-street','LSLS']],
 [['quiet-canal','WLWL'],['quiet-street','SLSL'],['courtyard-hall','LLLL']]
]);
function tile(id,sig,x=0,y=0){
 const r=C.rotations(id).find(i=>C.recipe(id,i).signature===sig);
 if(!Number.isInteger(r))throw Error('Unsupported authored '+id+' / '+sig);
 return C.tile({identity:id,id:'uf00-'+x+','+y+'-'+id,seed:337+(x+1)*19+(y+1)*31},x,y,r);
}
function district(){
 const result=GRID.flatMap((row,y)=>row.map(([id,sig],x)=>tile(id,sig,x-1,y-1)));
 const issues=T.validateBoard(result);
 if(issues.length)throw Error('UF-00 district topology: '+issues.join('; '));
 return result;
}
function bounds(p){
 const d=L.definition(p.id)||F.ASSETS[p.id];
 if(!d)throw Error('Unknown original component '+p.id);
 return R(p.x-d.width/2,p.y-d.height/2,d.width,d.height);
}
const inside=(a,b)=>a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h;
const overlap=(a,b,pad=0)=>a.x<b.x+b.w+pad&&a.x+a.w>b.x-pad&&a.y<b.y+b.h+pad&&a.y+a.h>b.y-pad;
function wallBoxes(model){
 const c=W.compile(model),out=[];
 for(const ribbon of c.ribbons){
  const [x,y]=ribbon.a,[u,v]=ribbon.b,r=W.WIDTHS.foundation/2;
  out.push(R(Math.min(x,u)-r,Math.min(y,v)-r,Math.abs(u-x)+2*r,Math.abs(v-y)+2*r));
 }
 // Include the actual perspective face, eaves and shadow, not just centerlines.
 for(const q of Profile.extentQuads(c,model.hall)){
  const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
  out.push(R(x,y,Math.max(...xs)-x,Math.max(...ys)-y));
 }
 return out;
}
function fits(t,p,plot){
 const b=bounds(p);
 if(!inside(b,plot.box)||!inside(b,R(10,10,200,200)))return false;
 const spec=L.definition(p.id)||F.ASSETS[p.id];
 if(!P.footprintSamples(p.x,p.y,spec.width,spec.height)
  .every(v=>G.compile(t.edges).paths.every(r=>P.minRouteDistance(v,r)>=r.width/2+(r.type==='W'?4:5)+6)))return false;
 return !wallBoxes(plot.wall).some(w=>overlap(b,w,1));
}
function scene(t,mode='strict'){
 if(t.identity!=='crossroads'||t.edges.join('')!=='SSSS'||!['strict','trial'].includes(mode))throw Error('UF-00 only re-composes the SSSS crossroads');
 const original=C.compose(t),plots=[];
 for(const plot of PLOTS){
  const a=W.audit(plot.wall,original.tile,{profilePainter:Profile});
  if(!a.valid)throw Error('Unsafe UF-00 '+plot.id+' wall: '+a.issues.join('; '));
  const p=mode==='trial'?plot.trial:plot.strict;
  if(!fits(t,p,plot))throw Error('Unsafe UF-00 '+plot.id+' '+p.id);
  const contextual=L.isSafe(original.tile,p);
  if(mode==='strict'&&!contextual)throw Error('Strict reuse is not source-eligible '+p.id);
  const details=[];
  for(const f of plot.fine){
   if(fits(t,f,plot)&&F.safe({tile:original.tile,art:[p],model:null},f,G,L,W)
    &&!details.some(q=>overlap(bounds(q),bounds(f),3)))details.push(f);
  }
  plots.push({...plot,art:p,contextual,details,
    status:contextual?'Original placement contract passes':'Physical massing only — context or facing unapproved',
    audit:a});
 }
 return {tile:original.tile,original,plots,art:plots.map(p=>p.art),
  details:plots.flatMap(p=>p.details),mode,features:original.features,routes:original.routes};
}
function audit(){
 const t=tile('crossroads','SSSS'),strict=scene(t,'strict'),trial=scene(t,'trial');
 const assets=L.ALL_IDS.map(id=>{
  const d=L.definition(id);
  return {id,width:d.width,height:d.height,boxFits75:d.width<=75&&d.height<=75,
   strictPlots:strict.plots.filter(p=>p.art.id===id).map(p=>p.id),
   trialPlots:trial.plots.filter(p=>p.art.id===id).map(p=>({plot:p.id,contextual:p.contextual})),
   originalContext:L.category(id)};
 });
 const land=4*96*96,grossPaving=PLOTS.flatMap(p=>p.paving).reduce((s,r)=>s+r.w*r.h,0),beds=PLOTS.flatMap(p=>p.beds).reduce((s,r)=>s+r.w*r.h,0),paving=grossPaving-beds;
 return {size:220,streetWidth:28,canalWidth:88,land,paving,grossPaving,beds,
  plannedPavingFraction:paving/land,strict:strict.plots.map(p=>({plot:p.id,art:p.art,contextual:p.contextual,details:p.details})),
  trial:trial.plots.map(p=>({plot:p.id,art:p.art,contextual:p.contextual,details:p.details,reason:p.reason})),
  assets,district:district().map(t=>({id:t.identity,x:t.x,y:t.y,rotation:t.rotation,signature:t.edges.join('')})),
  gaps:[
   ['U01','Native north-facing compact residence','Priority: SW roof trial faces away from the actual street.'],
   ['U02/U04','East/west-facing small residence','Conditional: required when side-facing courts are authored; not yet a proven need in this first cross.'],
   ['U03','Compact south-facing residence','Conditional: existing 60×40 roof physically fits NW; contextual reuse review needed before commissioning.'],
   ['U05','Small north-facing shop or market annex','Priority: SE original shop physically fits but has wrong source context/facing; 72×43 leaves little room for a meaningful court.'],
   ['U06/U07','Layered planted-bed masses','Conditional: reserve plot planting strips; current existing small decorations and large tree envelopes do not fill them coherently.'],
   ['U08/U09/U10','Quay and landing transitions','Deferred: inspect actual existing canal-bank art and bridge before deciding.']
  ]};
}
return freeze({PLOTS,GRID,tile,district,bounds,wallBoxes,fits,scene,audit});
});