/* ART-A — Audited V3 artwork atlas model. No production gameplay changes.
 * All imagery is sourced from existing manifests and unchanged V3 compositor.
 */
(function(root,factory){
 const node=typeof module!=='undefined'&&!!module.exports;
 const api=factory(node?require('../../tile-topology.js'):root.YangzhouTileTopology,
   node?require('./tile-catalogue.js'):root.YangzhouV3Catalogue);
 if(node)module.exports=api;else root.YangzhouV3ArtAtlas=api;
})(typeof window!=='undefined'?window:null,function(T,C){
'use strict';
const size=220,roles=['north','east','south','west'];
const MANIFESTS=Object.freeze({
 certification:'assets/v3/layer2-art-certification.json',
 newer:'assets/v3/large/seven-candidates-manifest.json',
 latest:'assets/v3/large/three-latest-candidates-manifest.json',
 fine:'assets/v3/fine/manifest.json',
 materials:'assets/v3/materials/manifest.json',
 bank:'assets/v3/edges/manifest.json',
 verge:'assets/v3/edges/path-verge-manifest.json',
 enclosures:'assets/v3/enclosures/manifest.json'
});
const assert=(test,message)=>{if(!test)throw Error(message);};
const key=(id,rotation)=>id+'@'+rotation;
function makeTile(id,rotation,x=0,y=0,instance='center'){
 assert(typeof id==='string'&&Number.isInteger(rotation),'Invalid tile request');
 return C.tile({id:'atlas-'+instance,identity:id,seed:77+instance.length},x,y,rotation);
}
function outline(id,rotation){
 const tile=makeTile(id,rotation),entry=C.compose(tile),rec=C.recipe(id,rotation);
 const larger=rec.art.map(v=>v.id),fine=entry.details.map(v=>v.id);
 const notes=[];
 if(!larger.length&&!entry.model)notes.push('No large painted focal component; route/terrain only');
 else if(larger.length===1&&!entry.model)notes.push('Only one large painted element; composition remains sparse');
 if(!fine.length)notes.push('No fine painted details accepted at this orientation');
 if(rec.features.some(f=>f.eligibility&&f.eligibility.includes('pending')))notes.push('Catalogue semantic access is pending; only PR64 recomputed physical witnesses permit scoring');
 if(id==='stone-bridge')notes.push('Only the authored east-west bridge is supported; north-south bridge requires original artwork');
 if(!notes.length)notes.push('Composition still needs whole-board visual, repetition and historical review');
 const score=larger.length*3+fine.length+(entry.model?4:0);
 return Object.freeze({key:key(id,rotation),id,rotation,name:C.get(id).name,category:C.get(id).category,
  role:rec.role,signature:rec.signature,large:larger,fine,model:!!entry.model,
  features:rec.features.map(f=>({id:f.id,type:f.type,access:f.access||null,eligibility:f.eligibility||null})),
  notes,score});
}
function entries(){
 const all=C.list.flatMap(c=>C.rotations(c.id).map(r=>outline(c.id,r)));
 const seen=new Set(all.map(v=>v.key));
 assert(C.list.length===19&&all.length===30&&seen.size===30,'Unexpected V3 catalogue or allowed artwork orientations');
 return all;
}
function neighbours(id,rotation){
 const center=makeTile(id,rotation,0,0,'focus'),tiles=[center],links=[];
 for(let i=0;i<4;i++){
  const type=center.edges[i],opposite=(i+2)%4;
  const preferred=type==='S'?['quiet-street','tea-street','shop-street','street-corner','crossroads']:
    type==='W'?['quiet-canal','north-landing','south-landing','canal-bend','canal-junction']:
    (i===2?['quiet-street','willow-grove','pavilion-garden','courtyard-wing']:
      ['willow-grove','rock-garden','pavilion-garden','courtyard-wing','quiet-street']);
  const candidates=preferred.flatMap(name=>C.rotations(name).map(r=>({id:name,rotation:r,signature:C.recipe(name,r).signature})))
   .filter(e=>e.signature[opposite]===type);
  assert(candidates.length>0,'No authored matching neighbour for '+id+'/'+rotation+' '+roles[i]);
  const entry=candidates[0],[dx,dy]=T.directions[i];
  tiles.push(makeTile(entry.id,entry.rotation,dx,dy,'neighbour-'+i));
  links.push({direction:roles[i],type,identity:entry.id,rotation:entry.rotation});
 }
 const issues=T.validateBoard(tiles);
 assert(!issues.length,'Illegal connected comparison: '+issues.join('; '));
 return {tiles,links,center,signature:center.edges.join('')};
}
function inventory(manifests){
 for(const [k] of Object.entries(MANIFESTS))assert(manifests&&manifests[k],'Missing original artwork manifest '+k);
 const records=[],used=new Set();
 const add=(spec)=>{
  if(!spec.path||!/^[a-f0-9]{64}$/.test(spec.sha256||'')||!Number.isSafeInteger(spec.bytes)||spec.bytes<1)
   throw Error('Incomplete original-art checksum contract '+spec.id+' '+spec.path);
  if(used.has(spec.path))throw Error('Duplicate original-art manifest file '+spec.path);
  used.add(spec.path);
  records.push(Object.freeze({...spec,productionApproved:spec.productionApproved===true}));
 };
 for(const a of manifests.certification.assets)add({id:a.id,path:a.image,sha256:a.sha256,bytes:a.bytes,
  pixels:a.pixelDimensions,layer:a.family==='large-sprite'?'large':'architecture-material',
  certification:a.artworkCertifiedForV3?'v3-certified-use':'candidate',
  productionApproved:a.productionApproved,sourceMasterInRepo:a.sourceMasterInRepo===true,
  manifest:MANIFESTS.certification,active:true});
 for(const kind of ['newer','latest'])for(const a of manifests[kind].newAssets){
  const v=a.prepared;
  add({id:a.id,path:v.path,sha256:v.sha256,bytes:v.bytes,
    pixels:v.pixelDimensions||[v.width,v.height],layer:'large',
    certification:'candidate-review',productionApproved:a.productionApproved,
    sourceMasterInRepo:!!a.sourceOriginal?.path,manifest:MANIFESTS[kind],active:true});
 }
 for(const a of manifests.fine.assets)add({id:a.id,path:a.prepared.path,sha256:a.prepared.sha256,
  bytes:a.prepared.bytes,pixels:a.prepared.pixelDimensions,layer:'fine',
  certification:'candidate-review',productionApproved:a.productionApproved,
  sourceMasterInRepo:a.sourceOriginal?.committedToGitHub===true,
  manifest:MANIFESTS.fine,active:true});
 for(const a of manifests.materials.materials)add({id:a.id,path:'assets/v3/materials/'+a.file,
  sha256:a.sha256,bytes:a.bytes,pixels:[a.width,a.height],layer:'base-material',
  certification:a.reviewStatus||'candidate',productionApproved:a.productionApproved,
  sourceMasterInRepo:!!a.sourcePngPath,manifest:MANIFESTS.materials,active:true});
 for(const kind of ['layer1BCourtyardPaving','layer1BWalkway']){
  const a=manifests.materials[kind];
  add({id:a.id,path:a.path,sha256:a.sha256,bytes:a.bytes,pixels:[a.width,a.height],
   layer:'built-ground',certification:a.reviewStatus||'candidate',
   productionApproved:a.productionApproved,sourceMasterInRepo:false,manifest:MANIFESTS.materials,active:true});
 }
 for(const [kind,id] of [['bank','canal-bank-edge-01'],['verge','path-verge-edge-01']]){
  const m=manifests[kind],a=m.preparedBinary;
  add({id,path:a.path||'assets/v3/edges/'+a.filename,sha256:a.sha256,bytes:a.bytes,
   pixels:[a.width,a.height],layer:'edge-treatment',certification:m.status,
   productionApproved:a.productionApproved,sourceMasterInRepo:!!m.source?.path,
   manifest:MANIFESTS[kind],active:true});
 }
 // The old independent enclosure strips are deliberately archived. The active
 // renderer uses the separately certified continuous-wall roof/face materials.
 for(const a of manifests.enclosures.artifacts.filter(a=>a.id!=='moon-gate-01'))
  add({id:a.id,path:'assets/v3/enclosures/'+a.filename,sha256:a.sha256,bytes:a.bytes,
   pixels:[a.width,a.height],layer:'archived-enclosure',certification:'retired-from-active-renderer',
   productionApproved:false,sourceMasterInRepo:false,manifest:MANIFESTS.enclosures,active:false});
 // Manifested previous grass edition is kept for provenance, never the
 // current world-aligned gameplay texture.
 const grassV1=manifests.materials.materials.find(a=>a.id==='grass')?.previousVersion;
 if(grassV1)add({id:'grass-01-archived',path:'assets/v3/materials/grass-01-lossless.webp',
  sha256:grassV1.sha256,bytes:grassV1.bytes,pixels:[1254,1254],
  layer:'archived-material',certification:'superseded-material',
  productionApproved:false,sourceMasterInRepo:false,
  manifest:MANIFESTS.materials,active:false});
 // Exact committed checksum comes from the full ART-A source-tree audit.
 // The retired side-facing gateway has NO current original-art certificate.
 add({id:'side-facing-moon-gate-retired',path:'assets/v3/large/side-facing-moon-gate-01.webp',
  sha256:'c8426580ee3d0ac8cf14fc6837be754853007205f08c46b19f07f634e3fa72bb',
  bytes:872318,pixels:null,layer:'retired-large',
  certification:'unmanifested-retired',productionApproved:false,
  sourceMasterInRepo:false,manifest:null,active:false});
 const byId=Object.fromEntries(records.map(a=>[a.id,a]));
 return {records,byId,counts:{
  total:records.length,manifestRecords:records.filter(r=>r.manifest).length,active:records.filter(r=>r.active).length,
  v3Certified:records.filter(r=>r.certification==='v3-certified-use').length,
  candidates:records.filter(r=>r.active&&r.certification!=='v3-certified-use').length,
  productionApproved:records.filter(r=>r.productionApproved).length,
  missingSources:records.filter(r=>r.active&&!r.sourceMasterInRepo).length
 }};
}
function joinedGaps(list,files){
 const grouped=Object.fromEntries(C.list.map(c=>[c.id,list.filter(o=>o.id===c.id)]));
 const result=C.list.map(c=>{
  const rows=grouped[c.id],notes=[...new Set(rows.flatMap(x=>x.notes))];
  const used=[...new Set(rows.flatMap(x=>[...x.large,...x.fine]))];
  const candidate=used.filter(id=>files.byId[id]?.certification!=='v3-certified-use');
  if(candidate.length)notes.push('Unapproved candidate sprites: '+candidate.join(', '));
  if(rows.some(x=>x.large.length===0))notes.push('Orientation with no large source painting');
  if(rows.length===1&&c.category==='street')notes.push('Repeated 72-card street composition needs curated variants');
  return {id:c.id,name:c.name,category:c.category,orientations:rows.length,
    used,candidates:candidate,notes,score:Math.min(...rows.map(x=>x.score))};
 });
 return result;
}
return Object.freeze({MANIFESTS,size,entries,outline,makeTile,neighbours,inventory,joinedGaps});
});
