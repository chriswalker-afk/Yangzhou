# UF-00 — Existing-art urban fabric study

**Status:** Review-only implementation. No production tile or art approval. No new artwork generated. Keep the implementation PR draft and unmerged until the user approves the geometry/massing direction.

**Source baseline:** merged main `809168dc49f90b5a6749342784ef0d4c9401da18`.
**Planning dependency:** documentation-only draft PR [#70](https://github.com/chriswalker-afk/Yangzhou/pull/70), head `f647c3f0f68b9925b715b92f4afc49611696768d`, [persistent checkpoint 7470496931](https://github.com/chriswalker-afk/Yangzhou/pull/70#issuecomment-7470496931). UF-00 is based directly on merged main, not the plan branch.

## Why this is a reuse study

The user's earlier dense crossroads reference has four architecturally developed quarters, courtyard and garden boundaries, roofs that relate to streets, clustered planting, and little arbitrary turf. The existing ART-B board still reads as individual objects in a field. This study translates the reference's *composition*, not its pixels or a new generated tile. The original reference can be selected as a local file in the browser for side-by-side inspection. It is not committed, uploaded, baked into a texture or substituted for source art.

Open `uf-00-v3.html` when serving this **implementation branch** (HTTPS or localhost, as required by original source hash checks). This is not a deployed URL and must not replace the published game. The page uses the same original renderer, world-aligned paving, grass, edge treatment, and original wall roof/plaster/stone materials. Only the four-parcel study geometry and review UI are new.

## Physical design and original eligibility are separate

- 220×220 crossroads; existing SSSS signature; street cores x=96..124 and y=96..124; unchanged 88-unit canal geometry.
- Four 96×96 land quarters. Their usable full-art envelopes, allowing the 10-unit inset and original route safety buffer, are approximately 75×75. Parcel paving is clipped to land, with deliberately reserved planted strips. Gross parcel material masks occupy 30,276 of 36,864 land square units; 7,796 of those are grass bed reserves, leaving 22,480 square units of courtyard paving (approximately 61% of land). These figures are design geometry, **not** a claim of finished visual density.
- Each parcel has two original-material wall segments/returns forming an open court. They pass the existing W.audit profile checks. They are not claimed as a closed or scoring enclosure and contain no synthetic gate witness.
- Strict mode renders four focal source objects which pass the original placement contract and the independent full-footprint, road and wall-profile clearance checks.
- The explicit **unapproved roof massing trial** tests three existing roofs in physical envelopes without promoting their original context/facing restrictions. They remain out of the catalogue, score evidence and all saved games. A visually plausible footprint is not an authorisation.
- The road cores are rendered unchanged from the original source compositor. New paved masks, reserved beds, physical wall bands and original painted objects remain off the road core.

| Quarter | Strict original source | Roof massing trial | What the experiment shows |
| --- | --- | --- | --- |
| NW domestic | garden-rockery-01 | small-residence-01, 60×40 | Physically fits. Original residence is LLLL-only, so contextual review is required even for a plausible south-facing roof. |
| NE garden | garden-pavilion-01, 52×52 | same pavilion | Passes original placement checks. Smaller garden architecture could allow better planting composition. |
| SW residence | garden-rockery-02 | small-residence-01, 60×40 | Physically fits but the facade faces away from the northward street; no new entrance or score. |
| SE commerce | bamboo-grove-01 | street-shopfront-01, 72×43 | Physically fits but its original LSLS placement/context and south-facing frontage are wrong here. No new tea-stall claim. |

A one-per-plot source-safe fallback is deliberately conservative. Fine details are independently checked against full painted footprint, wall geometry, route buffer and the existing fine-detail validator; rejected detail placements are not silently forced into the courts. The study exposes the lack of appropriate small houses and frontage, rather than hiding it with more scattered props.

## Actual 3×3 review fixture

North: quiet canal WLWL / street corner LSSL / teahouse LSLS.
Middle: stone bridge WSWS / central crossroads SSSS / shopfront LSLS.
South: quiet canal WLWL / quiet paved street SLSL / courtyard hall LLLL.

All twelve internal edges are checked using the original topology validator. The central cross alone changes visually between strict and trial modes; the eight neighbours use the accepted ART-B compositions and original PR64 physical access overlays. They are **not** claimed to be finished Urban Fabric district art. The fixture is not a fabricated legal deck draw or an injected scored session. The southern courtyard's south-facing gate has no required quiet-street tile to its south; the existing courtyard-gathering witness remains absent.

## Source reuse/gap decisions

The full 18 large-source envelope inventory, all 24 fine source IDs, 58 manifest/archived original hash records and source-fit decisions are exposed in the browser and `artifacts/v3/uf-00/reuse-gap-provenance.json`. The existing ART-A SHA-256 ledger is the provenance authority; no prior candidate is silently promoted.

**First proposed new source assets, only after this study is approved:**

1. U01 compact north-facing residence for the SW quarter. The existing south-facing roof cannot be rotated.
2. U05 a compact north-facing market/shop annex for SE. The existing 72×43 frontage occupies almost the entire small plot and faces the wrong way.

U03 south-facing compact residence: investigate reusing the actual existing 60×40 roof in NW with a separately approved source-context contract first. U02/U04 side-facing homes: conditional on actual side-street layouts. U06/U07 dense garden-bed artwork: assess after the urban masses are placed; do not commission more individual tiny props indiscriminately. U08–U10 quay/return/steps: deferred to UF-02. Existing bank, bridge and landing materials must be reviewed before proposing additions.

The above is a **recommendation**, not authorisation to create artwork now. After the user approves parcel density, massing and reference relationship, UF-01 should first use the smallest necessary individually reusable transparent sprite set. No full-tile painting.

## Acceptance and scope guard

- New unit suite `tests/v3-uf00.cjs` checks all 4 strict placements, all 3 explicitly context-rejected trial roofs, 12 district joins, all 58 original file hashes/byte counts, actual geometry, 19 identities / 30 orientations and 7 activity types. Checks unchanged catalogue/route/feature/activity evidence before and after rendering-mode preparation.
- New browser suite `tests/v3-uf00-visual.cjs` tests actual source image loading, both compositions, 1× and four 3× views, guides, source ledger, the 3×3 and local reference-file isolation. Compare pixels across the unchanged public road core, test horizontal fit and verify no saved-state writes. Original full-view PNGs and SHA-256/size/IHDR manifests, 14 each at 1440×900, 1024×768, 768×1024, 844×390, 390×844.
- Exact baseline diff must be only the 8 added UF-00 source/test/document/workflow files. All pre-existing artwork binaries, runtime, gameplay, scoring, deck, saves and prior tests are unchanged.
- Workflow `.github/workflows/uf-00-urban-fabric.yml` reruns the existing mathematical corpus (including all 1,200 seeded complete deck simulations), PR61–64/ART-A/ART-B 112-image-per-viewport gates, and adds 14 UF-00 images. Target **630 original PNGs**, 560 inherited +70 new; independent exact image inspection is required, not just counts.
- Technical success is not visual or contextual approval. The study has an explicit unresolved roof-frontage gap. Keep the PR draft/unmerged; do not generate artwork, expand to 19 completed identities or deploy the review page until separately requested.

See the implementation PR conversation for exact-head CI, artifact identifiers, native-resolution visual observations, limitations and next-step checkpoint.
