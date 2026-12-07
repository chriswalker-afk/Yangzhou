# ART-A — Current playable V3 artwork and composition audit

**Status:** ART-A original-source audit and visual atlas implementation; **not** a production artwork certificate.  
**Baseline:** independently deployed PR64 `22def75652fb99d0316d71b92b499a98313032bc`.  
**Atlas:** [Open the branch's `v3-tile-atlas.html`](../v3-tile-atlas.html) after this isolated review PR is merged or when served from the implementation branch.  
**Original art lab comparisons:** [5×5 Layer 2](../layer2-all-assets-v3.html) · [24 Layer 3 details](../layer3-fine-details-v3.html) · [current scored game](../scoring-v3.html).

## Evidence-based finding

The current game really uses the V3 textures, edge paintings and original-derived sprites. It does **not** use old V2 complete-square paintings as its main tile material. However, its 19 semantic tile identities and 30 allowed orientations are assembled from sparse one-time roles in the 5×5 artwork review, not from a finished art-directed tile library.

The source audit checked **58 actual committed V3 WebP/SVG/PNG binaries** outside preview/source directories:
- **56** were in the main active/archived checksum ledgers; the superseded grass v1 is separately recorded in the material manifest's version history, giving **57 manifest-derived records** and one otherwise unmanifested retired sprite.
- **12** were certified for *specific reviewed V3 uses*: 8 large sprites, the painted moon gate and 3 continuous-wall materials.
- **41** were other active candidates, with **0 production artwork approvals**.
- **35** active binary records lack a committed/verified original PNG master in the current source inventory. This is a provenance issue, not proof that the derivative WebP is corrupt.
- **Two historical binaries need clear provenance labels:** the original grass v1 (`assets/v3/materials/grass-01-lossless.webp`, SHA-256 `6f2d66fe8de1091112609c65c6cb9a563dc0f8189d85b8e5a528c6b1273f5ebb`) and the retired side-facing moon gate (`assets/v3/large/side-facing-moon-gate-01.webp`, SHA-256 `c8426580ee3d0ac8cf14fc6837be754853007205f08c46b19f07f634e3fa72bb`). The grass v1 checksum is present under the material manifest's `previousVersion`; the retired side-facing moon gate has no dedicated current manifest and requires provenance reconciliation. Neither is promoted as active gameplay artwork.
- The current 30 tile recipes reference **36** of the 42 original large/fine sprite IDs, leaving six painted component IDs unused by the semantic catalogue.
- **6/30** supported orientations have **no large painted source component**; **23/30** have only one; **18/30** have no accepted fine-detail placements. **29/30 have at most one large sprite.**

These numbers were derived directly by `tests/v3-art-atlas.cjs` from the *real*, 19-entry `tile-catalogue.js` and all committed source manifests. Complete per-binary **SHA-256, byte size, dimensions, status, provenance and per-identity gaps** are exported in `artifacts/v3/art-a/source-audit.json` and `composition-audit.md` by ART-A CI, and all 58 audited records (including the two clearly marked historical files) are readable in the atlas.

## 19-identity visual triage

| Current tile identities | Authored orientations | Current visual issue / next design work |
| --- | ---: | --- |
| Willow grove | 1 | Single tree plus small details; develop layered garden planting and secondary rockery |
| Rock garden | 1 | One rockery; arrange coherent plants and built borders rather than unstructured terrain |
| Pavilion garden | 1 | Pavilion plus a few props; add context, garden paths and planting preserving genuine access |
| Plum blossom garden | 1 | Small single tree; improve seasonal garden structure and near/far legibility |
| Courtyard hall | 1 | Best developed, but still a hall/threshold with wall; review courtyard furniture, roof scale, planting and actual moon gate |
| Small residence | 1 | One house and few props; create a believable domestic compound around the certified footprint |
| Courtyard wing | 1 | Narrow isolated wing; design compatible wall, court and garden companions |
| Teahouse street | 1 | One north-facing teahouse with a 28-unit street and small details; complete believable neighbourhood without blocking its certified access |
| Shopfront street | 1 | One shop plus limited props; richer varied stalls and façades without fabricating extra scoring activities |
| Quiet paved street | 2 | One rockery per street tile, no fine detail; high-priority streetscape and paving composition |
| Paved street corner | 4 | One generic rockery per corner, no fine detail; all four compass-upright corner compositions need original solutions |
| Paved crossroads | 1 | One generic rockery, no fine detail; market crossroads need recognisable four-quarter context |
| North-bank landing | 1 | One landing and reeds; develop credible canal-edge context, stairs and vegetation |
| South-bank landing | 1 | One landing and reeds; keep correctly oriented southern shore, no mirroring |
| Waterside pavilion | 1 | Single pavilion and reeds; richer water frontage without obscuring real canal |
| Quiet canal | 2 | **No large or fine sprites**; water-only material with incomplete visual banks/neighbourhood |
| Canal bend | 4 | Generic rockery used as roadside decoration; four bend-specific compositions needed |
| Stone footbridge | 1 | One correct east–west parapet candidate but no fine details; review bridge approach, embankment and continuous water |
| Canal junction | 4 | **No large or fine sprites**; highest-priority waterways/shoreline artwork, especially junction-bank termination |

## What ART-A actually delivers

- New **standalone** page `v3-tile-atlas.html`, not replacing `scoring-v3.html`.
- Real source-rendered previews for all 30 permitted orientations, not synthetic thumbnails, with 1×/3× inspection and a draggable detailed view.
- Exact legal N/E/S/W connected neighbour fixtures rendered with the same grass/paving/water phase and original compositor; optionally show actual PR64 physical paths, fences, docks and certified scoring-access structures without changing the game.
- Show/hide large art, fine details, painted edges, access geometry and topology guides to expose composition deficiencies.
- Per-identity component lists with actual reviewed/candidate provenance and explicit gap notes.
- Searchable original file and SHA-256 ledger, including V3-use certification vs candidate vs archived and original-master presence.
- Direct, side-by-side **review workflow** referencing the current scoring screen and the 5×5 Layer-2/Layer-3 original-art proof pages.

## Production gates for ART-B

1. Review and approve one small *connected* art-directed slice: garden with enclosed court, teahouse/shop street, a canal reach, real landing and bridge.
2. Build a **versioned scene-recipe system** for 19 identities × 30 orientations instead of copying sparse one-time 5×5 reference roles. Use curated alternatives for repeated identities while keeping identical mechanical semantics.
3. Use only actual original/bespoke individually reviewed sprites; never rotate asymmetrical buildings, allow corridor/path collisions or change PR64 geometry semantics as an artistic shortcut.
4. Check at 1×/3× and in 3×3, 5×5 and full 72-card seeded builds; inspect pigment, period character, deliberate density, street/canal junctions, bank/kerb seams and mobile readability.
5. Keep the existing PR65 endgame plan deferred until a genuinely finished city is available for the proposed living-scroll tour.

**ART-A is an inspection and planning foundation, not ART-B tile construction.** The current published game remains unchanged; passing CI/texture hashes never automatically authorises a production-art certificate.
