# ART-B — Connected painted city: implementation and art-direction review

**Status:** Draft visual prototype, awaiting original-resolution human painterly approval. **Do not merge ART-B or switch the live game yet.**  
**Dependency:** original ART-A draft PR #68, source head `7faaf402667e07fe3edb29b9d2b4db8e11ff986d`; main PR64 remains independently verified at `22def75652fb99d0316d71b92b499a98313032bc`.  
**Live game:** `scoring-v3.html` unchanged.  
**Review-only URLs (when the branch is served):** `art-b-v3.html` (connected city / source comparison), `scoring-v3-art-preview.html` (real, isolated scored-game mode).

## Why this is a genuine tile-composition step, not another game prototype

ART-A proved the original tiles are sparse: 6/30 orientations contain no large sprite, 23/30 only one, and 18/30 lack fine details. ART-B makes a **new data-driven layer** of tile composition recipes without changing any of the original source paintings, manifest bytes, topology, save rules or scoring. Original WebP architecture, trees, rockeries and small details retain original compass orientation and world footprints.

The authored `assets/v3/art-b-scene-recipes.js` is an editable source of deliberate `assetId + tile-local [x,y]` anchor choices. Its placement process:
1. Calls original immutable `C.compose(tile)`; never edits its routes, semantic features, compound walls, author-certified hall/roof/door/teahouse/shopfront/landing positions, or card identity.
2. Chooses from a short ordered list of **artist-selected** alternative anchors for each accessory, not random X/Y scattering. At most one per recipe entry.
3. Tests original large/fine safe-placement masks, bounding boxes versus source art, route and wall occupancy, and explicit reserved corridors for original PR64 teahouses, gates, willow-fence cut-outs and docks. Unsafe optional accents are **skipped**, never forced.
4. Derives any of two allowed variations of repeated quiet-street / quiet-canal recipes from immutable card seed and identity. Art remains unchanged when a tile moves, rotates into another permitted original composition, saves or reloads. No illegal orientation is created.
5. Passes its resulting original sprites into the **same `YangzhouV3SandboxRenderer.compositor`** that paints the live PR64 game. The ART-B scored preview and the independent city lab use the same function. All active painted gate/landing/walkway overlays still come from PR64 geometry witnesses, not decorative assumptions.

## Connected city assembly

The arrangement is a **new** curated 5 × 5 scene, not the earlier 5×5 Layer-2 asset showcase. Its original starter is a willow grove at (0,0). All other coordinates are x=-4…0 and y=0…4, with 24 subsequent tiles added one by one through the *actual existing* `M.legalAt` / `M.place` algorithm. Every N/E/S/W port is checked after each real placement.

| Row | West to east: original, upright tile identities | Geographic purpose |
|---|---|---|
| 0 | Courtyard hall · Plum garden · Vertical canal · Small residence · Willow garden | Real southern moon gate and real fenced grove anchored to row-1 quiet streets |
| 1 | Quiet street · Teahouse street · East–west footbridge · Shopfront street · Quiet street | Continuous exact 28-unit stone street through a correct 88-unit canal crossing |
| 2 | Rock garden · Pavilion garden · Vertical canal · Willow grove · Rock garden | Independent garden/rockery compositions and uncompromised water corridor |
| 3 | North landing · Horizontal canal · Water junction · South landing · Waterside pavilion | Actual 88-unit canal T, continuous water route and separate piers/docks |
| 4 | Willow garden · Courtyard wing · Rock garden · Plum garden · Pavilion garden | Gardens and river-edge neighbourhood without invented score eligibility |

## What was physically added

On the accepted 25-tile fixture, the original renderer displays **18 additional original large-source sprites and 64 additional fine-detail sprite instances**, beyond the source ART-A catalogue. These are actual checked painted instances, not "planned" positions. The page makes original vs curated additions inspectable by ID and tile-local coordinate. Other original certified objects and PR64-only physically painted path/fence/landing art are kept exactly as before.

**Separate scoring preview:** `scoring-v3-art-preview.html` uses unmodified local PR64 2–4 player turns, 72-card draw, validated placement, activity eligibility, scores and replay. Its only bootstrap difference is an additive paint compositor and a **separate storage key**, to prevent accidental erasure or import into the user's production session. The new review-specific scoring UI uses the same ART-B compositor for ghost, tile drawer and placed board and includes verified PR64 access geometry in the placement preview.

## Visual inspection surfaces

The ART-B lab permits:
- **Curated 12-tile courtyard/market focus** for recognising the main street and overlaid gardens, **12-tile bridge/waterfront focus**, **nine-tile willow/shop focus**, and the full **25-tile** city.
- Before/after switch that paints the actual sparse ART-A composition with identical underlying original textures, vs the new ART-B recipe, without changing the board.
- Tile-level **1× and 3×** original brushwork and drag/keyboard panning, plus source-ID provenance chips and skipped-invalid-art notes.
- A stepwise **starter → 24 validated original placements → full city** sequence, including visual ghost and undo/restore.
- Real scored-game draw/claim/save/replay test on its separate preview; source geometry still handles score eligibility.

All original PNGs required for release remain intact: 330 inherited PR61–64 and 95 ART-A accepted images. ART-B adds 20 original screenshots at each of five viewports (1440×900, 1024×768, 768×1024, 844×390, 390×844), targeting **525 full native-viewport originals** after exact-head CI, with actual SHA-256/size/dimension verification. New original visual crops and full-size city/3× images should also be reviewed before art approval; screenshot counters cannot substitute for aesthetic judgment.

## Human art-direction ledger (technical candidate ≠ finished tile approval)

| Scene family | Technical scene status | Visual acceptance gates still needed |
| --- | --- | --- |
| Courtyard hall & wing | Real walls/gate/threshold preserved; original pottery retained | Pavement scale, painterly roof treatment, richer believable interior without blocking threshold; no fictitious garden bonus |
| Willow grove & fenced garden | Real planted grove and four-sided fence/gate; 1×/3× inspected | Fence rendering is still graphically plainer than source paintings; approve pigment/edge alignment before publishing |
| Plum/rock/pavilion gardens | Real extra bamboo/trees/rockeries and 24 details reused | Large-board visual repetition, purposefully varied planting, shadows/opacity and clear traversable routes |
| Teahouse and shop street | Roofs remain upright; real continuous paving and small stalls | Add individually accepted authentic street façades/signage only where genuinely compatible; confirm roofs at 1× |
| Quiet street | Two seeded curated original variants; original 28-unit paving unchanged | More coherent buildings, verges and relationship to street; do not create decorative false entrances |
| Quiet canal and junction | Exact 88-unit material, bank termination at T, reeds/lotus and original trees | Shoreline composition still comparatively bare; banks/junction should feel natural and continuous |
| North/south landings | Original north and south bank artworks + independent genuine pier/landing ramps | Confirm orientation and meaningful pedestrian/boat access; improve timber/pigment consistency |
| Stone bridge | Original east–west parapet, separate water/street passage kept | Not an excuse to rotate the same sprite into missing north–south bridge; review built embankments |
| 25-tile overall | Genuine legal 25-card grid, before/after and score-preview shared compositor | City remains visibly open in places; **do not call all 19 identities/30 orientations finished** until ART-C |

**All rows:** *technical candidate, pending user artistic approval; historical suitability not certified*.

## Release gate and next handover

1. Preserve all ART-A and PR61–64 source/math/screenshot gates, 1,200 seeded deck simulations and every original artwork SHA-256.
2. Inspect all ART-B actual native images at five viewports, particularly portrait 390×844, landscape 844×390, fully assembled city and 3× tile close-ups.
3. Leave PR #69 as a **draft**, dependent on ART-A #68; publish no new main game until the user approves the painted scenes and a separate controlled staged integration is tested.
4. Record exact-head CI and source compare, then plan any follow-up art-direction corrections or ART-C. **Do not implement ART-C automatically.**

Automated source-density improvements are necessary, but **not sufficient** for aesthetic approval. The compositional work here deliberately exposes the outstanding gaps rather than hiding them behind hypothetical generated images.

## ART-B refinement 2 — deliberate composition, not sprite-count inflation (2026-12-07)

This revision responds to the actual native-size ART-B acceptance screenshots from run `47736500881`, especially the almost-empty commercial sidewalks, exposed courtyard perimeter, open willow garden, unplanted vertical canal banks and under-detailed T-junction. The **original 525 screenshot acceptance gates remain in place**; an additional seven close-inspection screenshots at all five requested viewports make the new visual decisions inspectable. **Target: 560 original PNGs and the same unchanged artwork hashes.** Never infer that more sprites alone proves aesthetic acceptability.

**Compositional choices now documented in source recipes:**

- **Tea and shop streets:** an original painted willow and rockery frame the genuine north-facing shop/teahouse roofs, while the 28-unit paving and authored stall counters, pedestrian links and south-side wicker props stay unobstructed. Buildings are *not* copied or turned around to counterfeit a continuous façade.
- **Courtyard hall / residence:** tiny moss/flower/stone beds are placed **outside** the actual perimeter wall where material and wall-clearance tests permit. Original hall, courtyard paving, approved hall pots, 30-unit moon gate, 12-unit true path and facade artwork remain fixed; the genuine enclosed interior remains tight rather than being filled with false buildings.
- **Willow garden:** the once isolated willow gains a **genuinely rooted, art-author-selected rockery beneath its painted canopy**. The added sprite may visually overlap leaf canopy only when the willow trunk's 7-unit solid radius is outside the full boulder/bamboo obstacle footprint by at least one world unit. This exception never applies to buildings, landmarks, props, roads or tile walls and is separately regression-tested.
- **Rock, pavilion and plum gardens:** architectural context and background planting from original artist-authored willow, bamboo and **original vertical courtyard wing** create layered garden scenes. The wing is decorative, not a new residence/compound score witness; all actual garden eligibility remains PR64-only.
- **Canal banks, pier/dock and pavilion:** use true canal-access-compatible original rooted willows, reeds, floating lotus material and shoreline detail. Original dock ramps, the single east–west bridge and water-connected 88-unit bank geometry remain untouched; no invented north–south bridge or recreational route.
- **Canal junction:** plant the two real dry southern corners, leaving N/E/W 88-unit water through-flow unobstructed; paint actual original reeds/stone and lotus only when existing footprint safety proves it.
- **Visual variation:** all scene anchors are explicit ordered, readable local-world coordinates; any optional art that cannot be placed is **skipped with a visible audit note**. Existing ART-B two-variant seed system for repeated quiet streets/canals remains stable. No guessed algorithmic scatter, new gameplay activity or production art certificate.

**Strengthened tests:** for every original 30 catalogue orientation and each of 25 new connected tile instances verify true geometry, original art prefix, scored features and immutable wall reference, rooted canopy-only physical intersection exception, deterministic tile-owned appearance on relocation, legal one-at-a-time 24-step placement, seven PR64 activity evidence rules and all 1,200 seeded finite-deck games. An explicit visual-densification minimum now guards against accidentally reverting to the earlier sparse prototype. Screenshot study adds true 3× courtyard perimeter, willow understorey, commercial façade, canal T and garden-wing comparisons at all five viewports; source-art files are verified by exact SHA.

**Remaining genuine artwork limitations (not waived):** even a more densely planted 25-tile board may not read like a complete historic town. The reusable source library has too few tiny *compass-correct* small houses, side-roof variants, proper low garden walls, market awnings and water-bank foliage to make every street visually continuous at current 220-unit scale. Do not fake those with incorrectly rotated roofs, scaled whole-tile bitmaps or new activity claims. ART-C should only proceed after specific individual additional asset designs are reviewed and the user has approved the present ART-B source-layer style in original native-resolution evidence. Historical period review remains separate.
