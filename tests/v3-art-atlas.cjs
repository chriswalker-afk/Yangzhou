'use strict';
/* ART-A checks the actual shipped files and all 30 V3 authored tile slots.
 * JSON and Markdown generated here are CI evidence, not art approval.
 */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const M=require('../assets/v3/art-atlas-model.js'),C=require('../assets/v3/tile-catalogue.js');
const T=require('../tile-topology.js'),L=require('../assets/v3/all-layer2-review.js'),F=require('../assets/v3/layer3-fine-details.js');
const input=Object.fromEntries(Object.entries(M.MANIFESTS).map(([key,file])=>[key,JSON.parse(fs.readFileSync(file,'utf8'))]));
const audit=M.inventory(input),entries=M.entries(),known=new Set(entries.map(e=>e.key));
assert.equal(C.list.length,19);assert.equal(entries.length,30);assert.equal(known.size,30);
assert.equal(M.neighbours(entries[0].id,entries[0].rotation).tiles.length,5);
assert.equal(audit.counts.v3Certified,12);
assert.equal(audit.counts.productionApproved,0,'No art was formally production-certified; do not mislabel it');
assert(audit.counts.active>=50,'Missing major original layers in audit inventory');
assert(audit.records.length>audit.counts.active,'Archived independent wall materials should be visible in ledger');
const sourceIds=new Set([...L.ALL_IDS,...F.IDS]);
assert.equal(sourceIds.size,42,'Original 18 large / 24 fine components changed unexpectedly');
const structural=[],grouped=new Map();
for(const e of entries){
 const s=C.compose(M.makeTile(e.id,e.rotation));
 assert.equal(e.large.length,s.art.length);
 assert.equal(e.fine.length,s.details.length);
 assert.equal(e.signature,s.tile.edges.join(''));
 assert.equal(e.large.length+e.fine.length,new Set([...e.large,...e.fine]).size);
 for(const id of [...e.large,...e.fine]){assert(sourceIds.has(id),'Undocumented painted element '+id);assert(audit.byId[id],'No source checksum for '+id);}
 for(const rotated of C.rotations(e.id))assert(Number.isInteger(rotated)&&rotated>=0&&rotated<=3);
 const local=M.neighbours(e.id,e.rotation);
 assert.deepEqual(T.validateBoard(local.tiles),[],'Legal neighbour render illegally joined');
 assert.deepEqual(M.neighbours(e.id,e.rotation),local,'Unstable comparison scene');
 assert(local.links.every(x=>'LSW'.includes(x.type)));
 if(!grouped.has(e.id))grouped.set(e.id,[]);grouped.get(e.id).push(e);
 structural.push({key:e.key,large:e.large.length,fine:e.fine.length,model:e.model,missingLarge:e.large.length===0,sparse:e.large.length<=1,notes:e.notes});
}
assert.equal(grouped.size,19);
const used=new Set(entries.flatMap(e=>[...e.large,...e.fine]));
const nonV3=[...used].filter(id=>audit.byId[id].certification!=='v3-certified-use');
const set=new Set(audit.records.map(r=>r.path));
const actual=[];
function recurse(base){
 for(const entry of fs.readdirSync(base,{withFileTypes:true})){
  const file=path.join(base,entry.name).split(path.sep).join('/');
  if(entry.isDirectory()){if(['sources','previews'].includes(entry.name))continue;recurse(file);}
  else if(/\.(webp|png|svg)$/i.test(entry.name))actual.push(file);
 }
}
recurse('assets/v3');
const hash=filename=>crypto.createHash('sha256').update(fs.readFileSync(filename)).digest('hex');
const ledger=actual.map(file=>{
 const entry=audit.records.find(a=>a.path===file),data=fs.readFileSync(file);
 const actualHash=crypto.createHash('sha256').update(data).digest('hex');
 if(entry){assert.equal(entry.sha256,actualHash,'Manifest-art mismatch '+file);assert.equal(entry.bytes,data.length,'Manifest byte mismatch '+file);}
 return {file,sha256:actualHash,bytes:data.length,source:entry?.manifest||null,
  status:entry?.certification||'unmanifested / retired / standalone preview',productionApproved:entry?.productionApproved===true};
}).sort((a,b)=>a.file.localeCompare(b.file));
for(const record of audit.records)assert(fs.existsSync(record.path),'Manifest points to missing original '+record.path);
const unmanifested=ledger.filter(x=>!x.source);
assert(unmanifested.every(x=>x.status.includes('unmanifested')));
const gap=M.joinedGaps(entries,audit);
const report={sourceMain:'22def75652fb99d0316d71b92b499a98313032bc',identities:C.list.length,orientations:entries.length,
  tileWorldUnits:220,streetWorldUnits:28,canalWorldUnits:88,sourceComponents:42,
  manifestRecords:audit.counts,actualBinaries:ledger.length,unmanifested,
  usedSourceSprites:used.size,candidateSpritesUsed:nonV3,structural,gaps:gap,ledger};
fs.mkdirSync('artifacts/v3/art-a',{recursive:true});
fs.writeFileSync('artifacts/v3/art-a/source-audit.json',JSON.stringify(report,null,2));
const b=(s)=>String(s).replace(/\|/g,'\\|').replace(/\n/g,' ');
const md=[
'# ART-A — V3 source artwork and tile composition audit',
'',
'> Automated exact-byte and local-geometry audit only. **No individual tile composition is production-approved** by these tests.',
'',
'## Baseline and counts',
'',
'- Main reference: `22def75652fb99d0316d71b92b499a98313032bc` (PR64 merged).',
'- **19 tile identities**, **30 supported authored orientations**, **8 archetypes** and **20 legal topology signatures**.',
'- 220-world-unit squares, 28-unit roads, 88-unit canal mouths. Existing 72-card deck and gameplay unchanged.',
'- 18 original large sprites + 24 fine details = 42 assets loaded by the current V3 compositor.',
'- '+audit.counts.manifestRecords+' declared manifest binary contracts plus '+unmanifested.length+' retired/unmanifested ledger record;  '+audit.counts.v3Certified+' V3-use-certified, '+audit.counts.candidates+' active candidates, '+audit.counts.productionApproved+' production approved, '+audit.counts.missingSources+' without committed original PNG masters.',
'- '+ledger.length+' actual V3 WebP/SVG/PNG binaries enumerated, SHA-256 hashed and cross-checked against all available contracts; '+unmanifested.length+' retired file lacks a dedicated original manifest certificate and is explicitly identified below.',
'',
'## Existing composition gaps by identity',
'',
'| Identity | Authored orientations | Large/fine minimum | Composition review gaps |',
'| --- | ---: | --- | --- |',
...gap.map(g=>'| '+b(g.name)+' (`'+g.id+'`) | '+g.orientations+' | '+Math.min(...grouped.get(g.id).map(x=>x.large.length))+' large / '+Math.min(...grouped.get(g.id).map(x=>x.fine.length))+' fine | '+b(g.notes.join('; '))+' |'),
'',
'## Full committed-binary checksum ledger',
'',
'| Asset file | SHA-256 | Bytes | Manifest / review status |',
'| --- | --- | ---: | --- |',
...ledger.map(a=>'| `'+a.file+'` | `'+a.sha256+'` | '+a.bytes+' | '+b(a.status)+' |'),
'',
'## Original asset / playable tile comparison',
'',
'- Live `scoring-v3.html`: it uses true source-derived V3 materials and components, but the **compositions** are still copied from sparse one-time roles in the fixed Layer 2 5×5 review.',
'- `layer2-all-assets-v3.html`: shows all 18 large original artworks in a connected 25-tile proof, not 25 finished production tile designs.',
'- `layer3-fine-details-v3.html`: shows 24 original-painted details, many of which do not yet appear in each sparse current catalogue recipe.',
'- Many route-only tiles contain no building or just one decorative rockery. The art atlas makes these missing compositions explicit.',
'- Bridge north–south crossing still lacks a separately reviewed upright art sprite; do not rotate the east–west parapets.',
'- Current asset certificates are limited: eight original Layer 2 drawings plus moon gate and three wall materials are V3-use-certified, while newer large and fine art still requires visual review. No historical dating certification follows automatically.',
'',
'## First ART-B recommendations',
'',
'1. Approve a six-or-more-tile connected garden/courtyard, teahouse/shop, canal-bank and bridge composition at 1× and 3×.',
'2. Refine empty and one-sprite route compositions first; add **curated** city blocks, gardens and waterfronts, not arbitrary random decorations.',
'3. Do not edit or replace original binaries; use versioned per-identity visual scene recipes and unchanged physical access/scoring witnesses.',
'4. Check seams at bends, water junctions, bridges, fractional zoom and negative coordinates; inspect actual screenshots across all five target viewports.',
'5. Request human art-direction review before calling any composition or material production-approved.',
'',
'## Unmanifested/retired binaries requiring provenance reconciliation',
'',
...(unmanifested.length?unmanifested.map(a=>'- `'+a.file+'` — SHA-256 `'+a.sha256+'`, '+a.bytes+' bytes; NOT art-certified by this audit.'):['- None in the current V3 binary subtree.']),
'',
'Generated by `node tests/v3-art-atlas.cjs`. The authoritative full JSON report is `artifacts/v3/art-a/source-audit.json` in the ART-A CI artifact.'
].join('\n');
fs.writeFileSync('artifacts/v3/art-a/composition-audit.md',md);
console.log('ART-A PASS: '+entries.length+' authored tile previews; '+ledger.length+' original binaries hashed; '+audit.counts.manifestRecords+' manifest contracts; '+unmanifested.length+' unmanifested files; '+gap.length+' identity reviews. No art approvals inferred.');
