# Yangzhou V3 — Artwork-first production tile assembly (PLAN ONLY)

**Status:** plan only; no game-code, artwork-binary, tile-catalogue or scoring changes.  
**Baseline:** PR64 merged main `22def75652fb99d0316d71b92b499a98313032bc`.  
**Priority:** complete the V3 tile visual system **before** implementing the existing PR65 endgame scorecard draft (GitHub PR #66). That draft is deferred, not discarded or silently renumbered.

## 1. Problem and desired result

The live [scored-game prototype](../scoring-v3.html) is not the finished art-led tile game. It already loads authentic world-aligned grass/stone/water materials, painted verge and canal-bank assets, continuous wall artwork, 18 large component candidates and 24 fine details via `assets/v3/sandbox-renderer.js`; so it is not literally using the old V2 full-square paintings. **But** `assets/v3/tile-catalogue.js` currently obtains named tile artwork from one-time roles in the fixed 5×5 asset review and uses those sparse recipes unchanged for the entire deck. Many route-only orientations deliberately contain only a rockery or no large painted component. The game is mechanically progressed but artistically still a composition prototype.

We want tiles that, when joined, read like a coherent, richly painted late-Qianlong-era Jiangnan city from far view and reward close inspection. **Make tiles by combining the individual accepted components and shared textures, not by reverting to old V2 full-square paintings or generating unrelated full-tile images.** Preserve the original source binaries and exact mathematical topology.

Success: a recognisable, art-directed, varied city across the full 72-card game that is still built from individually authored reusable assets, with accepted tile atlas, connected-scene previews and all five-viewport gameplay evidence.

## 2. Immutable engineering/art contracts

- **220×220** world-unit square; centred **28-unit S street** and **88-unit W canal** mouths; edges in N/E/S/W order; 8 archetypes and 20 unique topology signatures. The V2 44-unit mouth is an unrelated legacy prototype, and the bridge's 88×44 artwork envelope is not a street width.
- The **19 stable semantic identities**, **30 permitted upright composition orientations** and the **72-card deterministic deck** remain logically identical unless a separate, explicit design proposal and seeded balancing review approves changes.
- `assetId`, `tileIdentity`, `tileInstance`, `visualVariant`, `activityId` and `scoringWitness` stay separate. Art variants may change appearance, **never** scoring identity, topology, route access, opening, claimed geometry or save semantics.
- World-aligned textures and mathematically precise road, water, bank and verge shapes continue across tile edges, including bends, junctions, bridges and negative board coordinates. Banks and kerbs end cleanly at junctions. Routes through bridges remain separate street and water graphs.
- Original transparent assets remain **compass upright**: do not physically rotate roofs, asymmetrical façades, trees with shadows, text or characters to fill another orientation.
- Do not overwrite/re-encode approved V3 originals, old V2 assets or 330 PR61–PR64 accepted original PNGs. Maintain exact asset manifests, hashes and provenance. Runtime artwork status **never** automatically changes to `productionApproved:true` because unit tests passed.
- PR64's seven geometry-audited score rules, physical entrances/fences/docks, visitor ownership, point ledger and deterministic replay stay intact; no decorative overpainting may block a legal path or fabricate a new one.

## 3. Audit the actual art, not just the code

Produce a **live 19-identity × 30-supported-orientation visual atlas** (single-card preview plus connected-neighbour comparison). Each atlas entry shows:
- topology signature, identity/name, allowed orientation, semantic anchors and sprite list;
- underlying grass/paving/water surface, bridge, walls, courtyard ground, shoreline and path treatments;
- large and fine sprites with local bounding boxes, depth/z-order and collision reservations;
- visual approval per *asset* and per *finished scene* with reviewer notes; explicitly identify placeholders, repeated layouts, undersized paintings, visible routes under buildings, missing assets and unmatched perspective.

Compare against existing provenance pages:
`layer2-all-assets-v3.html` (all 18 original large sprites in a 5×5 connected study),
`layer3-fine-details-v3.html` (24 fine candidates),
`layer-lab-v3.html` (world-aligned materials and geometry),
`scoring-v3.html` (actual current gameplay).

Certifications are scoped: **8 large drawings + moon gate and 3 wall paints** are certified for the previously reviewed V3 use; **7 newer large + 3 latest large assets** and the 24 fine assets remain candidate/review status. Some original PNG masters are missing from the repository even where lossless gameplay WebPs are present. Reconcile these before calling an artwork production-certified. Identify the outstanding north–south bridge sprite gap rather than rotating an east–west bridge.

## 4. Author a real composition system (no random sprite scattering)

Introduce a data-driven, versioned `tile-scene-recipes` layer and renderer that uses the existing asset library. The current `tile-catalogue` remains the *mechanical* source of identity, legal orientation and feature coordinates; scene recipes are *visual* descriptions bound to those semantic identities.

A scene recipe specifies:
1. **Base terrain:** world-space grass, paving and canal material phase plus geometry masks, join-specific painted edging and bank/shore treatment;
2. **Built footprint:** plaza/courtyard/compound shapes, walls, gate apertures, street thresholds, dock/landing surfaces, traversable clearance and explicit collision geometry;
3. **Large components:** vetted original upright hall, side wing, residence, shop, teahouse, bridge, corridor, pavilion, bamboo, willow, rockery, landing etc., with art-directed placement and depth order;
4. **Fine detail:** a curated group of 24 original-painted candidate accents, near- and far-zoom visibility rules and no collisions or floating items;
5. **Semantic proof:** consistent with PR64's real rendered access geometry, so a visible gate is a real gate and an activity cannot score against a different picture;
6. **Variation constraints:** multiple curated versions for commonly recurring identities, selected deterministically by stable tile instance/seed; theme, geometry and landmarks remain fixed. Never repeat the same complete garden/shop layout all over a 72-card city.

Use the renderer already developed in `assets/v3/sandbox-renderer.js` (verified material, artwork and wall loaders) rather than replacing it with an unrelated graphics engine. Assemble/copy a cached static composition per tile/seed/zoom tier; layer motion, if any, separately. Precomposition for performance is allowed; a baked square image must **not** be the only editable source.

## 5. Work in reviewable, artistic vertical slices

### Art pass A — proofs, atlas and gaps
- Generate the 19×30 tile atlas and clear inventory of source assets, statuses and missing composition pieces. Show live current vs target visual examples side-by-side and record a written gap per identity.
- Expose a browser lab `v3-tile-atlas.html` with toggleable materials, large sprites, fine detail, fences/paths and exact route outlines. Provide a readable tile/card ID, zoom 1×/3× and source-asset inspection.
- **Acceptance:** every current identity and supported orientation has a real inspectable entry; no scene is falsely marked finished. Pause and agree the target visual density and style using the original individual assets before mass composition work.

### Art pass B — first finished connected slice
Build a curated connected fixture (using the existing verified legal topology, not guessed joins) containing:
- a convincing willow/rockery garden and enclosed courtyard with genuine gate;
- a teahouse/shop street with continuous narrow stone paving and distinct roofs/props;
- a water tile with authentic banks and landing/boat access;
- a correctly oriented bridge and a junction, with banks stopping before crossing water.
- Show the same tile in the inspection atlas, an actual legal placement preview, and after placing it in a real scoring game. Test 3× zoom for rich details and whole-board zoom for legibility.
- **Acceptance:** human approval of individual assembled tiles **and** their joins and variation; no washed-out blanks, repetitive prototype look, fake passages, scale mismatches, stretched sprites or seams. Do not call a strict pixel checksum an aesthetic approval.

### Art pass C — complete playable catalogue
- Art-direct all **19 tile identities and 30 supported orientations**, adding only individually approved/certified new sprites when a genuine gap makes a correct scene impossible. Particularly review the landscape-only corner/junction recipes currently empty or sparsely decorated.
- Build a small curated variation family for the often-repeated 72-card identities. Keep recognisable anchors stable across all seeds and variation. Preserve the north–south bridge orientation gap honestly: no mirrored sideways bridge allowed.
- Assemble 3×3, 5×5, and representative seeded 72-card game scenes at all camera scales. Validate repetition, art density, view hierarchy and tile-to-tile continuity.
- Decide separately whether the historically themed **six-tile Slender West Lake starter** (White Pagoda/Five-Pavilion Bridge) has the bespoke art and chronology review needed; it is a different milestone, not a stealth replacement of the currently verified one-garden starter.

### Art pass D — integrate with scoring gameplay
- Use exactly the **same compositing path** for tile preview/ghost, legal placement, placed city, save/load/replay, score/visitor interaction and eventual full-board tour.
- Create a separate `scoring-v3-art-preview.html` route during development. Keep current `scoring-v3.html` stable and available until the replacement meets approval.
- Do not change PR61–64 scoring/deck/game-state rules to compensate for an artwork deficiency. Score/route proofs should reflect the actual visible physical paths and boundaries.
- After all visual and mathematical acceptance gates, promote the art renderer to the live scoring page with a non-destructive rollback path.

## 6. Automated AND human visual acceptance

**Automated/regression:**
- Existing exact-head PR61–64 gates still pass: legal adjacency, 20 topology signatures, 19 identities/30 upright orientations, 72 cards, 1,200 complete seeded deck games, replay, seven activity eligibility proofs and visitor/score invariants.
- All current original **330 screenshots** retained; add a new original-resolution atlas/placement/preview/junction/full-board/zoom/saved-game matrix at **1440×900, 1024×768, 768×1024, 844×390 and 390×844**.
- Check committed binary SHA-256/bytes/dimensions; exact road/canal/bridge openings and actual water/land material; raster seam pixel comparisons at integer/fractional zoom; alpha/no clipped buildings; stable artistically authored asset orientation; collision-free gates/waterfront access; texture UV phase across negative coordinates; preview identical to placed version.
- Check rendering performance and memory with seeded large boards and caching under repeated pan/zoom; no repeated asset fetches or visible blank frames.

**Human approval (required before promoting):**
- Inspect native-size real screenshot files, not compressed contact sheets alone, at full-city and 3× crop views across varied scenes.
- Judge colour/pigment/line weight, perspective, scale, recognisability, historic Jiangnan style, purposeful detail density, passage readability, large-board repetition and quiet-vs-busy spaces. Use a clear per-tile approve/revise/reject ledger.
- Keep *historical* authenticity approval separate from artist's colour/style acceptance; avoid claiming later landmarks are definitely accurate for 1785–1795.
- Merge each implementation PR **only after** exact-head CI + actual art review, then independently verify deployed HTTPS, asset checksums and production screenshots.

## 7. Delivery sequence and priorities

1. **ART-A (next):** source/manifest audit + 19×30 atlas and visual gap report. **No live-game changes**. The present document is plan-only and does not implement ART-A.
2. **ART-B:** six-or-more-tile connected finished slice, scene-recipe implementation and interactive comparison; preserve geometry/score.
3. **ART-C:** all 19 named identities/30 orientations + curated variants for repeated cards and component-level approvals; fill indispensable missing original sprites one at a time.
4. **ART-D:** staged preview integration, gameplay and production art acceptance; preserve 330 old screenshot gates and add new ones.
5. **Then** resume PR65 endgame scorecard/tour (currently only drafted in GitHub PR #66) using a visually credible completed city, rather than optimising the current sparse placeholder presentation.

**Not in this plan:** generating new pictures now, altering V2, changing the seven scoring formulas, modifying the original source PNGs/WebPs, claiming all 30 orientations share one generic building, or silently switching the published site to a work-in-progress prototype.

## 8. First implementation checklist for ART-A

- [ ] Read ARTWORK-V3, V3 layer-2 and layer-3 reviews, current manifest hashes and the 19 identity catalogue.
- [ ] Inventory every actual original asset, detect accepted vs candidate vs missing, and list assets not currently used by the live renderer.
- [ ] Render all 30 allowed visual compositions at 1× and 3× (with real source art), including representative connected neighbours and a live-game side-by-side.
- [ ] Add on-screen art provenance and clearly labelled placeholder/candidate warnings in the atlas.
- [ ] Record tile-by-tile deficiencies and draft 3–5 exemplar finished compositions with no invented picture assets.
- [ ] Capture and inspect original PNGs across five viewports with direct QA and preserved SHA manifests.
- [ ] Open a reviewed implementation PR for the atlas only, keep site/PR65 unchanged, checkpoint exact head and acceptance evidence.
