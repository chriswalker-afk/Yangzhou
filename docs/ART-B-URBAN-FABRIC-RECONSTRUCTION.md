# ART-B Urban Fabric — Dense Jiangnan tile reconstruction (PLAN ONLY)

**Status:** documentation-only design proposal. Not a tile implementation, new artwork, runtime change, approval certificate or release instruction.
**Exact source baseline:** merged main 809168dc49f90b5a6749342784ef0d4c9401da18 (ART-A and ART-B review prototypes merged; original scoring-v3 remains unchanged).
**Reference:** the user-supplied earlier Yangzhou 220-unit-style crossroads illustration (four densely developed garden/house quarters around a narrow stone-paved cross) compared directly with the user-supplied original-resolution ART-B 25-tile screenshot, especially the mostly empty grassy space between tiny shopfronts, isolated roofed halls, repeated rocks and sparse canal embankments.
**Key source documents and code checked:** docs/ART-A-V3-COMPOSITION-AUDIT.md; docs/ART-B-PAINTERLY-REVIEW.md; docs/V3-FINAL-TILE-ASSEMBLY-PLAN.md; assets/v3/tile-catalogue.js; assets/v3/art-b-scene-recipes.js; assets/v3/all-layer2-review.js; actual material, art certification, wall, edge, large-asset and fine-detail manifests; tile-topology.js; docs/PR64-IMPLEMENTATION.md.

## 1. Visual diagnosis — why the current city does not match the earlier standard

The reference is not just a crossroads covered in more decorative objects. It is **urban fabric**:
- Four complete, bounded plots touch the central street composition. Each plot has a principal tiled roof, lesser structures or walls, paving, vegetation and a recognisable frontage or internal court.
- Straight stone-paved lane mouths connect continuously. Openings, paving and gates are deliberate; walls stop at their physical entrances. The four built quarters frame the streets instead of sitting remotely from them.
- Dense, layered roof silhouettes and carefully massed blossom/bamboo/willow planting conceal the underlying repetitive ground texture. Positive and negative spaces are designed together.
- The painterly colour and detail density remain legible at tile scale, while the enlarged view rewards close inspection. Do not copy the reference's exact image, pixels or unverified historical claims; reproduce the **cohesion and composition** in the existing muted Chinese ink/watercolour V3 art direction.

By contrast, the actual ART-B 25-tile board has extensive uniform green space, two visually isolated full-wall compounds, very small teahouse/shopfront objects flanking a single road, a thin canal, and scattered rocks/trees/pots. Recent ART-B work brought the source-derived art additions up to **36 larger components and 88 fine elements beyond the original sparse atlas** on its 25-tile fixture, while preserving legal geometry. That improved the count, but did not automatically create coherent building massing, compounds, waterfront streets or district identity. Adding another handful of small props per field is the wrong next step.

**Design decision:** build complete street-facing property compositions, enclosed courtyards and layered planting as the primary unit of art direction. Fine props are the last pass. Aesthetic approval is by actual rendered scenes, not sprite-count, foliage-coverage or hash thresholds alone.

## 2. What exists — verified original asset audit, and what is missing

This audit describes **existing committed source assets and scoped certification**, not a claim that they are currently assembled into approved finished tiles.

| Source group | Actual reusable source inventory | Use in Urban Fabric | Caution |
| --- | --- | --- | --- |
| Base geography | Grass v2, stone paving, jade canal water, separate courtyard-paving and walkway materials | Large contiguous ground planes: public stone street, paved courts, garden soil and water | Painting a larger paved court is a material-mask/composition task, not a new whole-tile image. Material visual approval remains scoped/pending. |
| Road/canal boundaries | Existing path-verge edge and canal-bank edge; geometry-specific junction rendering | Continuous kerbs, shoreline edges and bank termination across cells | Existing edge candidates still require visible join/pigment acceptance. Never draw a bank across a tributary. |
| Walled compounds | Certified-for-V3-use wall roof tiles, plaster and stone base; continuous-wall renderer; reviewed painted moon gate | Real enclosed residences/garden partitions and defensible gate apertures | The older isolated straight/short/corner wall sprites are preview-only; do not promote them as production-ready by assumption. |
| Original major architecture — scoped V3 use | Courtyard hall 96×47, courtyard wing 33×87, garden pavilion 52×52, original waterside landing 95×47 | Landmark compounds, shaded courts and compatible garden/waterfront ensembles | Upright, real source art, verified footprints. Hall and wing are too large for many individual 80-ish-unit crossroads plots. |
| Other architectural candidates | Small residence 60×40, street shopfront 72×43, tea house 84×46, covered garden corridor 88×30, waterside pavilion 72×48 | Residential streets, market frontage, roof clusters, bridges between built plots | Candidate artwork; not all have approved geometry/approach from every compass side. The tea house/shopfront are too wide to squeeze into a small quarter plot without careful setbacks. |
| Crossing/waterfront | East–west stone bridge parapets 88×44, original and additional landings, south-bank landing 95×47 | Real bridge over water, correctly anchored docks and shore compounds | The bridge orientation is specific; no rotate/flip to invent north–south parapets. PR64 docks and navigation must stay true. |
| Planting/rock | Willow 48×58, bamboo 62×45, two rockeries 52×37 and 60×41, plum blossom tree 48×58 | Massed enclosure landscaping, shaded gardens and shoreline canopy | Existing canopy-vs-trunk collision handling is narrow; do not overlap solid roots or block actual paths. |
| Small details | 24 separate original source items: moss, petals, flowers, ceramic pots, jars, baskets, reeds, lotus, mooring point, etc. | Furniture, shop goods, bankside clusters and the final brush-detail pass | These cannot substitute for roofs, paved court surfaces and property boundaries. |

**Certification reality:** the ART-A manifest audit recorded 58 V3 artwork binaries, 12 certified for particular reviewed V3 uses, and **zero formally production-approved artwork packages**. Keep source PNG/WebP/SVG bytes, filenames, IDs and existing SHA-256s unchanged. Existing candidates remain candidates until a separate artwork review.

**Specific gap:** medium/small **compass-correct urban architecture** and compatible *plot-scale* garden/waterfront transitions. The existing large landmark sprites, one-off market objects and tiny details do not form four properly built quarters around a 28-unit crossroads. The current quiet street/corner/crossroads recipes are based on one small rockery or none. The shortage is primarily architectural mass, bounded property layouts and continuous paving — not more isolated pots.

## 3. New visual grammar — design the plot before choosing decorations

One semantic tile is a **220×220 world-unit square**; its picture is constructed from a small number of editable scene layers. The semantic identity, route ports, card seed and visitor scoring witnesses remain outside this visual grammar.

### Layer order and art-direction rules

1. **Authoritative ports and clearance:** compute the real V3 road/water/land mouths from existing geometry. V3 street width = **28 world units**, water width = **88 world units**. In a crossroads the two 28-wide street cores occupy x=96..124 and y=96..124; all four edge openings are S. The older V2/topology helper's 44-wide street is **not** a licence to alter V3 painted access. Stone bridge keeps separate water and street channels.
2. **Property parcel masks:** divide the land into deliberate plots or gardens. A quadrant may be a building-and-court, market frontage, walled garden or mixed compound; it should never default to undifferentiated grass with one free-floating sprite. Parcels must respect functional paths, future edges, building collisions and neighbouring tile join responsibilities.
3. **Material zoning:** apply existing world-aligned stone/courtyard paving to lanes and inhabited courts; use grass/soil only for deliberately planted areas. Draw property edging and drainage/stone thresholds continuously. Do not create a new whole-tile paving bitmap.
4. **Architectural massing:** choose a main roof, a complementary wing/annex and a real enclosing wall/corner where physically possible. All assets remain *compass upright* and their faces are deliberately suited to street direction. Invisible or false entrances are not permitted.
5. **Mature landscape composition:** tree canopy, bamboo, rockery and grouped flowering planting anchored behind walls and at garden beds. Trees may visually overlap roofs only under separately audited physical/perspective rules; never hide genuine gate clearance or make a walkable path look blocked.
6. **Fine and lived-in detail:** place the original 24 small props in spatially meaningful groups (market wares beside a front, pottery in a court, reeds beside actual water), not independent random scatter.
7. **Lighting/ink hierarchy and compositing:** shared pigment/line-weight/roof texture, retained alpha, locally consistent overlap and shadow, stable world-space material phase. Roof and foliage silhouettes define legibility at 1×; details reward 3×.
8. **Final semantic proof:** mark visual access clearly as (a) actually traversable/verified PR64 geometry, (b) cosmetic and unclaimable, or (c) undecided/not painted. Never award visitor eligibility because a new decorative house or gate seems nearby.

### Density without stuffing

For **urban** identity recipes, set an *art-direction target* that roughly **70–85% of available non-road plot space is intentionally paved, bounded, built or landscaped**. Open turf in an urban quarter should have a design reason; as a screening aid, flag more than approximately 25% featureless grass on a city-centre crossroads or commercial block. This is **not** an automated scoring pass/fail threshold, because deliberate quiet gardens, navigable canals, required access and negative space take priority. Garden and canal identities have different targets. Do not fill a canal or a real gate merely to raise a coverage metric.

### Reusability and composition versioning

A tile recipe should describe **plot type + material masks + original source asset IDs + local anchor bounds + physical footprint + natural canopy/occlusion + facing + intended neighbour seam + explicitly defined variation family**. Compose with the established V3 renderer. Cache scene result if needed, but keep these editable sources authoritative rather than baking an uneditable square image. Stable seed/card ID can select among a few **human-designed complete plot alternatives**; it must not spawn random buildings, change physical ownership, touch activity IDs or re-encode the original source image.

## 4. Gold-standard first design: one exact 220×220 crossroads

**Mechanical identity:** existing **crossroads** / market-cross, rotation 0, ports **SSSS**. It remains one deterministic deck tile, not four new logical tiles, and has no invented scoring activity.

**Geometry, world axes:** x increases east, y increases south, 0..220. Street cores x=96..124 for the north–south lane and y=96..124 for the east–west lane, with an authentic seamless stone-texture cross at their intersection. The four land quadrants lie NW x=0..96,y=0..96; NE x=124..220,y=0..96; SW x=0..96,y=124..220; SE x=124..220,y=124..220. After a modest safe outer/setback margin, each micro-plot is approximately **80×80 units**, so our 84-unit teahouse is not a generic four-quadrant building. Use smaller companion architecture rather than distorting the existing art.

| Quarter | Deliberate scene composition | Architectural/paved/landscape expectations | Street and scoring truth |
| --- | --- | --- | --- |
| **NW: domestic lane compound** | Compact tiled-roof home, short return wall, paved entrance court and planted side bed | A distinct roof silhouette, at least one enclosed/bounded edge, subdued potted planting | Facade faces south/east toward the actual paved lane. Only render an opening if the walking geometry and approach can be checked; no new visitor activity. |
| **NE: flowering walled garden and residence** | Compact residence/wing along a plot edge, low walls, plum/bamboo garden and curving stone walk | Designed courtyard rather than a willow floating in grass | Keep all original route mouths visible and reserve contiguous legal thresholds. No fictitious enclosed-garden score. |
| **SW: shaded residential courtyard** | Small tiled outbuilding, original willow canopy behind it, a proper paved court with pottery | House + wall + stone + tree mass overlap, not many isolated trinkets | Respect solid trunk/roof and property-corner clearance; no false moon-gate eligibility. |
| **SE: commercial courtyard frontage** | Street-facing small shop annex, awning/eaves, display baskets beside the lane and planted rear court | Visible market/urban identity that balances the other quadrants | Existing shop-stall reward still requires the original certified shop-street geometry on its own tile; **do not** turn a decorative crossroads shop into an extra scoring stall. |

**Illustrative composition diagram, not finished artwork or a new game tile:**

    0                      96 124                    220
    ┌──────────────────────┬─────┬───────────────────────┐
    │ NW domestic compound │  S  │ NE flowering residence │
    │ roof · return wall   │  T  │ roof · court · planting │
    │ paving · shrubs      │  R  │ wall · side path        │
 96 ├──────────────────────┤  E  ├───────────────────────┤
    │      EAST–WEST       │  E  │     EAST–WEST          │
    │      PAVED STREET   crossroads     PAVED STREET   │
124 ├──────────────────────┤  T  ├───────────────────────┤
    │ SW shaded courtyard  │  S  │ SE commercial quarter  │
    │ tiled roof · willow  │  T  │ shop annex · baskets    │
    │ stone court · walls  │  R  │ paved display · planting│
    └──────────────────────┴─────┴───────────────────────┘

**Art-review acceptance for the standalone crossroads:**
- At 1×, four recognisable *urban quarters* with complete roofs, walls and developed courtyards; no giant unexplained fields. At 3×, coherent pigment and individually drawn reusable assets, no stretched/blurry roofs or repeated cloned props.
- A sharp, uninterrupted **28-unit** road cross and four **S** mouths; physical building/roof/wall clearance maintained at all entrances and seams. Correct alpha/occlusion so walls and garden plants have believable depth.
- Side-by-side acceptance against **the actual uploaded earlier crossroads** for composition, urban density, plot legibility and garden layering, while retaining the original V3 muted ink-and-watercolour art style.
- Source/provenance panel: every original file hash and every new candidate filename/dimension/painted-facing exposed. Explicit visual failure states (missing façade, incorrect roof orientation, decorative false gate, overly bare quadrants) must block approval.
- Crossroads is visually complete but **still one original non-scoring cross identity**. Never invent extra shop or courtyard activity proof.

## 5. Gold-standard connected 3×3 district

Use **only existing real semantic identities and permitted upright orientations**. This proposed grid uses exact **N/E/S/W** signatures from tile-topology.js and tile-catalogue.js; it is a **review fixture**, not a replacement production starter or a synthetic test-deck hand.

| | West (x=-1) | Centre (x=0) | East (x=1) |
| --- | --- | --- | --- |
| **North (y=-1)** | **Quiet canal** — WLWL, vertically continuous river | **Street corner** — LSSL, south + east street | **Teahouse street** — LSLS, west/east street and true teahouse frontage |
| **Middle (y=0)** | **Stone footbridge** — WSWS, north/south canal under west/east pedestrian street | **Gold crossroads** — SSSS, four orthogonal streets | **Shopfront street** — LSLS, genuine original shop/food-access rules |
| **South (y=1)** | **Quiet canal** — WLWL, continuing river | **Quiet paved street** — SLSL, north/south street | **Courtyard hall** — LLLL, original walled domestic compound |

**Why this works geometrically:** all twelve shared tile sides match their neighbour ports. The canal goes N→S through the **existing correct east–west bridge**, while the pedestrian street passes W→E above it and the cross connects the north/east/south/west roads. The north-east teahouse sits along an east–west street reached through the north-centre **LSSL** corner. The shopfront lies east of the crossroads. The south-east hall is a real land-only bounded compound, but its **south-facing gate has no verified southern quiet-street neighbour inside this 3×3**, so **courtyard-gathering eligibility must stay absent** until supported by a later genuine board expansion. A decorative street or plot approach is not proof of that activity.

**Important qualification:** this is a valid edge-join **art review configuration**, not an assertion that a live 72-card hand is drawn in that sequence or that all nine tiles are mutually traversable by a player. The existing real game begins from its immutable willow-grove starter. A browser acceptance journey must either construct this neighbourhood around a separately validated genuine starting board or keep it a clearly labelled non-production connected visual fixture. Do not inject cards or change the deterministic deck to create a showcase.

**Expected visible experience at 3×3 scale:** continuous rooflines and plot boundaries around the crossroads and along the east-facing commercial street; tiled domestic courtyard adjacent to planted plots; real water with finished banks and bridge embankments on the west; a connected variation of enclosed/paved and planted spaces, not nine isolated objects in meadow grass. Show which tile-edge seams are **authored continuous fabric** vs intentionally closed property boundaries.

## 6. Smallest provisional NEW individual-asset pack

**Reuse test first:** no new sprite is commissioned if an existing certified/candidate original can fill its intended plot *without stretching, mirror/rotate hacks, collision violations or visual repetition*. The following is a **proposed maximum first pack of ten individually reviewed transparent artwork files**, not ten instantly approved game assets. Reduce it if the crossover art proves adequate.

| Order | New individual sprite / original orientation | Suggested footprint (world units) | Unfilled need addressed | Production/use gate |
| --- | --- | --- | --- | --- |
| U01 | Compact Jiangnan residence, **north-facing** frontage | ~46×34 | Street frontage on south city quarters | Must be natively illustrated north-facing, never rotate a south-facing bitmap |
| U02 | Compact residence, **east-facing** frontage | ~34×46 | Houses against the west crossroads lane | Same roof perspective and explicit approach bounds |
| U03 | Compact residence, **south-facing** frontage | ~46×34 | Houses against north/road-facing blocks | Only commission if original 60×40 residence cannot be reused at scale |
| U04 | Compact residence, **west-facing** frontage | ~34×46 | East crossroads plot frontage | Native compass art; no false pedestrian or scoring entrance |
| U05 | Narrow market/shop annex with proper attached eaves | ~42×24 | Connect existing 72×43 shopfront and 84×46 teahouse to nearby built plots | A **decorative** annex until a real separate activity/access contract is authored |
| U06 | Continuous plum/blossom planted-bed mass | ~52×24 | Cover courtyard perimeter with *designed landscaping*, not repeated tiny flowers | Trunks/stone borders must have a real non-blocking footprint |
| U07 | Continuous willow/bamboo understorey mass | ~54×26 | Frame roofs, wall returns and garden edges | Tree-root clearance and canopy draw-order acceptance |
| U08 | Low stone quay **straight bank** unit | ~72×14 | Finish inhabited canal edges and street-to-water stone frontage | Must not alter 88-unit W mouth or cover a legal dock; seam-audited |
| U09 | Matching quay end/corner or junction return | ~28×28 | Stop the quay correctly where another water branch joins | One actual painted form with geometry-dependent orientation-specific variants as needed |
| U10 | Stone waterfront steps/threshold unit | ~26×22 | Give a believable pedestrian link at a **real** landing | Must touch an authentic PR64 pier/landing path, not fabricate a route |

**Pack implementation order:** U01–U05 only after testing the existing 60×40 house, 33×87 wing and 72×43 shop against the 80-ish-unit plots; U06–U07 only after reusing existing trees/rockery and courtyard material masks; U08–U10 only after the existing canal-bank material and original dock art are rendered at 1×/3× with correct joins. The likely true minimum will be **fewer than ten** if the first scene succeeds using existing assets. Original asset creation is a separate reviewed deliverable: exactly one independent sprite per brief, transparent source/master plus signed manifest, no generated composite full tiles, no overwriting source binaries.

No new generic grass, baskets, rocks or standalone flower pots should be commissioned in this wave. We already have those.

## 7. Recommended implementation sequence — future PRs only

**UF-00 — Inventory/reuse proof (first implementation; no new images):**
- Create an annotated, side-by-side original-size viewport showing the user's visual-standard reference, current 220-cross tile and the proposed four-plot mask.
- Draw editable *geometry-only* plot/roof rectangles and paving/planting zoning using existing materials and source IDs in a separate review route. Identify exactly which existing 18 large + 24 small pieces can be reused.
- Show occupancy/continuous-roof silhouette and path constraints before any new art is made. Output an asset-gaps ledger with a specific reason for each remaining U-number.
- **Stop for the user's approval of the density/plot grammar** before commissioning sprites.

**UF-01 — Minimum crossroads asset wave:**
- If required, author U01–U05 **one independently reusable original sprite at a time** with style/scale/alpha and actual orientation review. Recompose the entire 220×220 crossroads from real source layers. Preserve 28-unit streets and all four ports.
- Verify contact of property edges/lanes and aesthetic acceptability at 1×/3×. Require genuine native-sized comparisons against reference, not a screenshot count alone.

**UF-02 — Landscape and waterfront wave:**
- Reuse planted masses first; commission only needed U06–U10. Validate canal-bank elbows/junctions, the real bridge, actual quay/dock/stair clearance and transparent overlays. No new pretend canal activities.
- Complete the 3×3 review district exactly as mechanically specified. Check continuous architecture, garden rhythm, pitched roof orientation, visible roads and meaningful water access.

**UF-03 — Real gameplay preview and release decision:**
- Use the same V3 painted composition path for tile tray, ghost, after-placement city, camera and replay. Keep it behind a separate review page/feature switch initially; production scoring-v3 remains unchanged until explicit final release approval.
- Only after both visual design and full PR61–64 mathematical acceptance, 19 identity/30 orientation inheritance, original asset checksum coverage, deterministic 72-card 1,200 seed simulations and all seven activity witnesses pass should a future PR propose controlled production promotion.

## 8. Exact acceptance gates — code, gameplay and art review

**Immutable tests (all must pass):** real 220×220 topology; existing 19 identities, 30 supported compass-upright orientations and seeded 72-card finite deck; original maths and 1,200 seeded complete deck-game corpus; seven PR64 exact geometry eligibility proofs (including actual 28-wide paths, real fenced garden, canal pier vs distinct destination); validated once-only claims, visitor ownership/returns and replay; no V2 mode leakage; SHA-256 exact hash and binary-byte preservation for all previously accepted artwork and existing screenshot evidence. Do not silently change PR64 court size, physically painted gate path or teahouse frontage. The 3×3 fixture must be accepted by original board/topology validation for every internal adjacency.

**Required image evidence:** screenshots of (i) original sparse cross, (ii) finished cross at 1×, (iii) 3× roof/court/wall/plant closeups, (iv) 3× all four lane mouths, (v) complete original tile 3×3 with neighbour seams, (vi) canal junction/bridge/waterproof land mask and (vii) actual legal placement ghost and scored game replay if integrated. Collect original PNG files and byte/hash/dimension manifests at **1440×900, 1024×768, 768×1024, 844×390, 390×844**. Retain the inherited **560 original screenshot** gates from the preceding full ART-B acceptance and ADD new ones; inspect real full-resolution native images and small contact-sheet batches. Test integer/fractional zoom, negative coordinates, seams, alpha blending, no mask overlap, expected occlusion, and mobile fit.

**Human approval is separately mandatory:** side-by-side assess the user's uploaded reference and the new cross for four genuinely bounded developed quarters, cohesive historic roof shapes, consistent roof perspective, usable paving, no enormous featureless green areas, believable wall height/stone joins and a repeatable city-block art direction. At full 3×3 scale, ensure distinct residential/commercial/garden/waterfront identities form one city rather than nine duplicated plots. Mark each scene **approve / revise / reject**; an automated density percentage or passing CI is **not** an art or historical approval.

**Release exclusions:** this document creates no actual ART-B image, code, assets, gameplay logic, scores, new identities or extra cards. Do not automatically implement ART-C or the PR65 endgame scorecard/tour. Keep the published game and existing original art unchanged.

## 9. Explicit review decisions needed before the first implementation PR

1. Does the developed four-parcel crossroads capture the **density and built-continuity** of the earlier reference while retaining the muted ink-and-watercolour V3 style?
2. Which existing original house/shop/corridor pieces can genuinely substitute for U01–U05, avoiding unnecessary new art?
3. Should the first visual-standard approval favour the urban residential/commercial cross (recommended), or the canal waterfront, as the scene others must emulate?
4. Do any cosmetic openings need to be closed/labelled until a real PR64-authorised walkable/scoring path exists?
5. Are U08–U10 really needed, or can the existing canal-bank, paving and landing originals be assembled convincingly with geometry-dependent masking?

**Next action when asked:** implement UF-00 as a standalone inspection/visual-massing PR, record exact originals and a persistent checkpoint, and present the crossroads reference comparison for approval **before generating any of the proposed new individual art sprites**.
