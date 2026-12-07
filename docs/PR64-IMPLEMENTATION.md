# PR64 implementation and acceptance checkpoint — 2026-12-07

## Seven-activity implementation and final premerge evidence — 2026-12-07

**Status:** all seven activities now have explicit original-art-compatible geometry and board-derived eligibility. Main and accepted PR61–PR63 remain untouched; GitHub PR #65 is still draft pending final exact-head acceptance and independent deployed verification.

### Newly completed three activities
- **Tea stall:** `assets/v3/final-access.js` physically paints a separate small tea-and-pastry stall (counter, awning, drinking vessels and food) against the original exact 72×43 shopfront at (110,52), with a real lip touching the existing V3 28-wide road at y96. No pre-existing shop is merely relabelled as food. Exact authored orientation, art bounds and fine-detail collision checks are required. Four genuine cardinal neighbours complete the stall; a food bonus requires another actually authored tea-and-pastry stall, not a decorative shop.
- **Enclosed garden:** the original 48×58 willow-tree painting is retained inside an explicitly painted, four-sided 140×140 low-stone fence; a real 28-world-unit gate opens at y180. A separate 12-wide textured pedestrian path reaches the *exact* neighbouring quiet-street road, continuing visibly across the landscape boundary. That physical fence makes exactly **one enclosed maximal garden cell**, not a fictitious L–L-connected multi-tile garden; the pavilion/pond bonus stays zero unless genuinely represented.
- **Canal excursion:** original north and south landing artworks are unchanged; each receives a painted boarding deck anchored in audited positions. The north visitor pier spans y75–94; the distinct south landing gangway spans y146–161, both meeting the actual 88-wide water core y66–154. The pure graph must prove a water-only shortest route through at least 3 distinct tiles between different card IDs. A bridge bonus is awarded only when the traversed route actually contains a compatible scenic bridge.
- These new artworks are original vector-level additions and use existing checksum-verified artwork where practical; **no old WebP/PNG/SVG/binary assets were edited**. The 19 tile identities, 30 orientations, 72-card mixes, 1,200 seed simulations, V2 and original PR61/62/63 saves/game modes are preserved.

### Verification
- `assets/v3/activity-engine.js` independently recomputes geometry witnesses and rejects forged route, ramp, fence, food and access facts.
- `assets/v3/scoring-session.js` resolves points once, handles cooperative owner tokens, returns visitors, allows an unclaimed completed feature to be claimed during the same placement turn, preserves legitimate half-score incompletes and validates every imported command by replay.
- `tests/v3-final-access.cjs` covers real original scene, 4-neighbour stall and two genuine food stalls, complete physical garden, separate piers and 3-water-tile route; negative missing-access, wrong terrain, broken route, tampered witnesses.
- Reproducible untouched deck opening seeds: **6 stall**, **632 garden**, **832 canal**. New browser journeys verify actual claim, owner, scoring, visitor return, and save/reload without test activity providers.
- Full PR64 exact-head implementation CI at `ce5de5ee0b1b565b1893961059c9a0d29e0afb3b`: focused `47729230683` **SUCCESS (6/6)**, inherited V2 full browser `47729236462` **SUCCESS**, inherited logic smoke `47729236372` **SUCCESS**.
- **330 actual original PNGs**, 66 at each of 1440×900, 1024×768, 768×1024, 844×390, and 390×844, were independently downloaded from those exact-head GitHub Actions ZIPs, rehashed against every manifest/byte count and confirmed for exact dimensions; original contact sheets and individual key activity images were inspected. Prior 280 accepted screenshots remain in the set.
- Main-to-branch compare has **zero existing original-art or inherited-engine modifications**: only additive PR64 source/tests/CI/notes and README changes.

**Premerge acceptance:** all seven rules have genuine playable geometry and all implementation checks above passed. Any documentation-only follow-up commit still needs exact-head CI; merge with the expected locked head only after all required gates succeed. After merge, independently verify public HTTPS 200 and exact deployed SHA-256 bytes, then plan PR65 *without implementing it*.

---



## Continuation: actual source geometry, four certified activity types (2026-12-07)

This section supersedes the original zero-eligibility audit below. At PR64 continuation the **original** 19-identity catalogue and 30 orientation recipes were retained unchanged. Four activity types can now have authentic game-board witnesses because scoring mode explicitly draws and audits their required access paths; the remaining three continue to return **no** live candidates.

1. **Morning tea:** accepted `tea-house-01` candidate art is 84×46 at (110,52), with frontage y=75. The *actual V3* east–west street is 28 world units wide at y=110, beginning at y=96. `assets/v3/tea-access.js` draws an actual 12×21 stone walkway from y=75 to y=96 (not the obsolete 44-wide route). `activity-engine.production` rebuilds the 3×3 occupancy and distinct amenity facts from board tiles. A real claimed teahouse can score 10 plus qualifying amenities on completion, or the verified floor-half incomplete value at deck exhaustion.
2. **Leisurely stroll:** requires **two distinct real teahouse entrance anchors** with the above drawn pedestrian connection and a shortest **street-only** route of at least three distinct tiles between them, selected deterministically from the verified graph. No canal/bridge cross-mode shortcut. Each endpoint pair has its own stable ID, 4+path length + bridge bonus (if actually traversed), scored once.
3. **Courtyard gathering:** existing `courtyard-hall` wall audit confirms a closed vector rectangle, an actual 30-world-unit moon gate at (110,178) with 14-unit clearance, the existing paved hall threshold, and no gap in the perimeter. Only when an exact `quiet-street` tile lies immediately south (both facing edges L, but **not** inferred walkability) does `landmark-access.js` draw a 12-wide outside path from the genuine gate exterior y=186 to the tile edge and continue visibly from the neighbour's top edge to its actual 28-unit street at y=96. Full certified single-tile courtyard scores 2; internal garden bonus is **not assumed**.
4. **Scenic visit:** actual `garden-pavilion-01` (52×52, centred (110,103)) has an authored garden view and a matching open garden feature. Only an exact south-adjacent `quiet-street` with a collision-audited, visibly painted 12-wide path from the pavilion south frontage y=129 to that neighbour's actual road makes it accessible. One certified garden-view anchor scores 8. No presumed distant sightline or road accessibility.

**Still blocked:** tea-stall (no genuine named stall/food amenity access), canal excursion (no distinct verified visitor pier and landing/lake pair connected by water), garden visit (open garden art and L–L adjacency do not certify a complete physical garden perimeter). Their scoring formulas and synthetic fixture tests remain but their production eligibility is unconditionally absent. Claiming these would be fabrication.

`activity-engine.evidence` independently recomputes each original source-derived proof from the replayed board and rejects altered endpoint IDs, street routes, access paths, facts and score members. The UI uses that same deterministic production authority without importing fixture providers or trusting saved score state. Original WebP/PNG assets are entirely unchanged. Real hot-seat claims, cooperative score events, once-only event logging, visitor returns and replay are exercised by new five-viewport journeys for tea, courtyard and scenic routes. The compact layout has been improved with persistent on-board points and tighter city-fit framing.

Automated screenshot targets are now **PR61 4 + PR62 7 + PR63 18 + PR64 27 = 56 original PNGs per viewport**, **280 across five viewports**, compared to the original 235; all inherited evidence is preserved. The original PR64 implementation checkpoint below remains as historical evidence of why synthetic-only eligibility was rejected.

**Release decision remains conservative:** this is a playable **four-activity experimental subset**, not the seven-activity PR64 release specified in `docs/PR64.md`. PR #65 must remain **DRAFT, UNMERGED** until the other three genuinely supported visual/geometry contracts exist, the entire exact-head acceptance is reviewed and independent postmerge deployment verification can actually run. No next-PR plan has been created.

---



## Immutable baseline
- PR63 merged main: `6c2b5e8250a0486e922cfee10a1bab70d0e7bb02`, tree `69c4d6c981f81166c61eca8ebff2213793d93021`.
- Production verification inherited: GitHub Actions `47723381945` succeeded for 103 public HTTPS/SHA-256 matches.
- New GitHub PR #65 remains **DRAFT and unmerged** until true activity eligibility is available and all acceptance obligations are fulfilled. This is an implementation branch, not a finished production scoring release.
- PR61/62/63: 55+90=145 approved original PNG checks, 1,200 seed/policy-balanced PR62 deck simulations (86,400 draws), V2 and protected original paintings remain unchanged.

## Implemented files
- `assets/v3/activity-engine.js`: pure topology audit, validated N/E/S/W joins, distinct street and water graph nodes (never a bridge mode transfer), deterministic components with oldest-placed anchor IDs, stable extension/merge mapping, coordinate-ordered shortest routes, numeric contracts for the seven scoring activities.
- `assets/v3/scoring-session.js`: replay-only new scored-session key `yangzhou-v3-scored-session-v1`, separate from the prior PR63, PR62 and PR61 keys. Contains per-player point ledgers and unique score-event IDs, cooperative awards for previously claimed members merged into a verified completed activity, token return, incomplete half-score with zero when minimum route/access fails, duplicate score/member rejection, safe exhaustion, deterministic replay/restore and foreign-token defenses.
- `scoring-v3.html` + `assets/v3/scoring-ui.js`: isolated scoring-study page with 2–4-player hot-seat, visible score ledger, truthful 'No certified activities' empty state and safe pass, accurate new/legacy mode links, all pre-existing map/camera/tile artwork behavior retained. The older `session-v3.html` is not replaced.
- New `tests/v3-activities.cjs`, `tests/v3-scoring-session.cjs`, `tests/v3-scoring-visual.cjs`; workflow `.github/workflows/pr64-scoring.yml` runs inherited PR61/62/63 browser evidence and mathematical corpora alongside new PR64 verification.

## Rule-by-rule production-eligibility audit
The PR62 19-identity, 30-orientation catalogue is deliberately honest about what its painted candidate structures do **not** establish. Exact route ports are certified for topology joins; they do not alone establish playable activity access.

| Proposed activity | Current absence preventing a genuine live claim |
| --- | --- |
| Morning tea | Teahouse fronts street but lacks a certified drawn street connector; no validated neighbourhood-access anchor |
| Small tea stall | No certified stall-with-street-access activity identity and access witness |
| Canal excursion | A north bank has a candidate water landing; no verified **visitor pier plus distinct landing/lake pair** and navigable route anchors |
| Garden visit | Open green/garden compositions do not carry complete garden-fence/wall boundary semantics; L–L does not establish closure |
| Courtyard gathering | Locally walled hall exists, but street-linked gate and external compound perimeter connectivity are incomplete |
| Leisurely stroll | Route edges can connect, but at least two distinct certified route destinations and endpoint anchors are missing |
| Scenic visit | Candidate pavilions/views lack genuine accessible street links; scenic bridge alone is only a bonus anchor |

Therefore the production `activity-engine.production()` intentionally exposes **zero eligible, zero completed and zero incomplete** activities. Neither visual proximity nor a generic `verified:true` flag in a test fixture is authority to enable a real feature. Fixture providers are supplied only by Node tests; browser calls never accept arbitrary saved activity metadata. The scoring engine is mathematically implemented but live gameplay cannot legitimately score until the actual geometry is certified.

## Rule implementation and deliberately synthetic proof tests
The seven exact point formulas and minimum requirements follow `SCORING-RULES-V1.md`. Complete events award once and return tokens. If two previously claimed fixture components merge into one completed activity, each owning player gets the full value; no majority vote. Incomplete claims pay floor(half of earned score) only if the minimum route/access conditions are proven, else zero. Prior visitors are not borrowed, duplicated or silently moved. Test-injected synthetic eligibility uses explicit test-authority facts and a board-size witness **only to exercise deterministic state and math**, not as a production access certificate.

A full production release will require the metadata/geometry remediation above and a new audit-backed candidate provider before merge; the existing implementation is a safe foundation and should not be represented as seven playable activities.

## Automated acceptance evidence
- Focused early run `47724024904`: **SUCCESS**, 6 jobs (pure math and five Playwright viewports), each viewport regenerating PR61 4 + PR62 7 + PR63 18 + PR64 18 = **47 original PNGs**; 235 across five viewports. Every PNG has SHA-256 and byte-length manifest verification. Original-resolution PR64 contact sheets and physical inspected images at 1440×900, 1024×768, 768×1024, 844×390 and 390×844 show connected painted tiles, compact scrollable controls and accurate reload. Older art/V2/solo modes untouched.
- Exact-head reruns after component identity and test-strengthening commits passed; see workflow list in PR #65. Inherited main-branch smoke and full browser QA are separate required gates.
- **Unfinished release gate:** no genuine production scoring eligible under existing geometry; therefore keep PR #65 DRAFT and DO NOT MERGE. Postmerge deployment and exact public byte hash verification are intentionally not claimed.

## Next checkpoint actions
1. Reconcile exact-head CI after documentation changes and inspect all current original PNGs (including affected inherited output).
2. Treat the geometry-eligibility gap as a hard blocker, rather than invent a pier, footpath, garden closure or wall opening.
3. Obtain specifically reviewed geometry/metadata art and access contracts for at least one genuinely playable activity; only then enable production provider and rerun scoring acceptance. The seven-activity release requires all supported rules or explicitly approved deferral.
4. Merge only after full acceptance, verify Pages HTTPS and hashes independently, and only then plan the next milestone.
