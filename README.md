> **PR64 audited scoring-study branch (not yet merged):** [Explore the scored local session](scoring-v3.html) · [Implementation limits and acceptance](docs/PR64.md). Seven formulas, graph components, replay-derived scoring ledger and synthetic-fixture merge tests are implemented. **All seven activity types now use board-derived, painted and geometry-audited real access, including the actual tea-and-pastry stall, gated enclosed willow garden, and distinct pier-to-landing water excursion. Original artwork binaries, prior modes and saves remain unchanged.** This remains a review build until exact-head merge/deployment acceptance; the PR63 local game and earlier modes remain available unchanged.

> **PR63 local 2–4-player hot-seat mode (merged):** [Local game](session-v3.html) · [PR63 scope](docs/PR63.md). Separate versioned replay-validated session save, individual visitor ownership and explicit turn phases. **No verified activity claims or scoring yet; do not mistake this for PR64 gameplay.**

# Yangzhou · A Living Scroll

> **PR62 experimental deck mode:** [Draw and build](deck-v3.html) · [Free-build sandbox](playable-v3.html) · [PR62 scope](docs/PR62.md). Separate saves, finite seeded draws and curated upright tile identities; no scoring or multiplayer yet.

> **PR61 experimental playable V3 sandbox:** [Build a city](playable-v3.html) · [Scope and acceptance](docs/PR61.md). Uses the existing layered art library and all 20 topology signatures. V3 roads 28, canals 88, tiles 220 world units; V2 remains unchanged. Missing bridge orientation is explicitly diagnostic. No production art/scoring approval implied.

> **Layer 2 tile-owned large details (V3, experimental):** [Inspect the new standalone tile-composition lab](layer2-lab-v3.html). A single transparent `Courtyard Hall 01` **artwork candidate** is stored as an original PNG and an exact lossless WebP. Per-tile local anchors, repeatable seeds, physical footprint exclusion zones, a portable tile JSON model, and tests across all 20 topology signatures prepare the artwork for future tile placement. This does **not** activate V3 in the playable V2 game or imply that the candidate building is historically/artfully approved. The V3 layering continues to use the existing material and painted edge library.


> **Artwork V3 layered landscape pilot (12 November 2026):** A layered, reusable material-and-sprite rendering pipeline is being tested **separately from the unchanged V2 game**. The original accepted grass, stone and canal-water lossless WebPs are now committed under [`assets/v3/materials/`](assets/v3/materials/) (merged in PR #20). PR #21 added geometry-following provisional path verges, canal banks and bridge-deck edges. Two transparent edge paintings — **Canal Bank Edge 01** and **Path Verge Edge 01** — are now committed as verified, lossless WebP candidates and load automatically in the isolated V3 lab; local image selectors allow side-by-side trial revisions without modifying the repository. The edge-visibility correction (rev 22) strengthens temporary canal contrast and explicitly reports whether edging is on; no new artwork is claimed. Open the [six-tile V3 edge laboratory](layer-lab-v3.html) to compare both painted edges against temporary borders, exact road/canal mouths, six geometry studies and 3× zoom. Rev 25 removes false bank strips across T-junction water mouths by clipping all canal banks to the land outside the combined channel area. All three binaries are mandatory and SHA-256/dimension-checked in CI; browser file selectors are optional for comparing local alternatives. These are **accepted candidates, not production-approved artwork**. See the [V3 specifications and review gates](docs/ARTWORK-V3.md). Existing V2 artwork, manifests, gameplay and tests are unchanged.

A peaceful tile-laying game inspired by historic Yangzhou and Carcassonne. The aim is a connected **top-down city painting** that looks beautiful at overview and close zoom, with authentic Jiangnan garden and waterside details.

## Artwork reset — 10 November 2026

The earlier tile-art generators, sliced panorama fallback, texture overlays and reconstructed clean-plate/actor demonstrations were retired on the **artwork V2 feature branch**. They remain recoverable through Git history; they are not loaded into the new prototype. We are keeping the camera, legal N/E/S/W placement rules, and the scoring *design*.

**[Open the playable tile-layout study](index.html)** · **[Inspect all eight compositions and the 16-square ring](tile-lab-v2.html)**

This is deliberately **not a finished painterly tileset**. The eight new layouts are original *composition studies*, drawn specifically for their own street/canal connection signatures. They contain no crop of the previous painting and do not claim to be watercolour originals. The six detailed existing Slender West Lake tiles remain an **art-direction benchmark and provisional starter scene** while their external water mouths and other artistic issues are reviewed. We will not silently swap the game to a low-quality art fallback again.

### Two original painted street tiles — PR #16

The two distinct full-resolution 1254 × 1254 PNG paintings have been integrated into the game: [repainted east–west street](assets/v2/street-east-west-repaint.png) and [independently painted neighbouring street](assets/v2/street-east-west-neighbour.png). The [first pilot painting](assets/v2/street-straight-east-west.png) is preserved **unchanged** as an archival reference.

The repaint displays at `street-straight` **rotation 1** (90°); the neighbour displays at **rotation 3** (270°). Both have the same **LSLS** topology (land north/south, paved street east/west). Each is a separate compass-upright illustration; buildings are never rotated.

The [playable board](index.html) and [tile lab](tile-lab-v2.html) load both new masters automatically. [Pair review](street-pair-review.html) shows full original painted squares together at 1× and 3×. [Independent joining laboratory](painted-neighbour-lab.html) measures border discontinuity and offers an optional local test painting. [Street width review](street-pilot-review.html) displays required 20%-wide road port overlays.

The files and their exact SHA-256 hashes are validated in `scripts/validate_street_pair.cjs`. **Both are review assets, not artistically approved**. Actual 44/220 mouth width, natural seam transitions, six-category 16/18 human artwork review and historical plausibility all remain quality gates. Exactly **30 other orientation slots** still show labelled layout studies.

### Expanding the painterly deck — Batch 01

The two east–west streets are the accepted-for-play art baseline. Our next original is a **north–south stone-paved street** (1254px). The same batch also defines a genuine **turning street**, **enclosed garden**, and **north–south canal**, each with its own N/E/S/W connection contract. Their unpainted slots remain clearly marked; there is no cropped panorama or accidental infographic in the game.

The original north–south painting has now been uploaded, verified and added to the live game as the third painted variant. Open the [interactive artwork expansion preview](tile-art-expansion.html) or read the [specific tile painting briefs](docs/ARTWORK-BATCH-01.md). The **street corner** is next; garden and canal remain honest unpainted studies.

### What is in this proof of concept

- Eight deliberately small tile archetypes, each with four distinct compass orientations: garden, straight street, turning street, market crossroads, straight canal, canal bend, bridge, canal junction.
- Exact edge contracts: `L` landscape, `S` 44/220-wide street, `W` 88/220-wide navigable water; routes join at edge midpoints. Bridges have separate road and water graphs.
- Six fixed Slender West Lake **reference paintings** with eight land-only exterior edges and north/south navigable outlets. The ring inspector assembles all ten immediate neighbours without inventing streets through the lake.
- A live preview and gallery that distinguish **layout study** from independently painted production artwork.
- An explicit manifest for **32 independently painted square masters**: three independent 1254px street paintings are imported for review; the other 29 slots need paintings.

### Controls

Drag or arrow keys to pan. Wheel/pinch to zoom, Fit to show the city, 1/2/3 for overview/street/detail views. Select a tile with Previous/Next, rotate it with R, select a dotted matching space, and click **Place tile**. Explore city hides placement hints. [Tile studies](tile-lab-v2.html) opens the new composition QA studio.

### Developer verification

```bash
node tests/smoke.cjs
node tests/v2-contract.cjs
node tests/v3-geometry.cjs
node tests/v3-materials.cjs
node tests/v3-edges.cjs
```

Browser QA runs with the Playwright workflow `.github/workflows/visual-qa.yml`. A successful test run checks *mechanics and geometry only*, never art quality. See [artwork V2 and acceptance criteria](docs/ARTWORK-V2.md) and [game design](docs/DESIGN.md).

**No production-art approval has been given.** No scoring engine, multiplayer, final actors or finished expansion painting set exists yet. Make a human-reviewed painting for one tile at four orientations, prove it joins beautifully in several real layouts, and only then extend the deck.

## Historical and art direction

The setting is late eighteenth-century Yangzhou. The White Pagoda has the silhouette of a bottle-form stupa; Five-Pavilion Bridge crosses navigable water with a separate elevated pedestrian route. Avoid generic fantasy architectural elements and later-period anachronisms. The six lake paintings are a visual target, not permission to reproduce their fragments. Before release, the result requires art and local historical review. The painted references and the project's original research notes are preserved in Git history.
