# UF-01B — U01 residence review (draft)

Base 649b87790f26d0ad7663c0b1fd98bd787991a2e3; PR #70 and checkpoints 7470496931, 7470737828, 7470895493. The user approved the standalone U01 sprite. Exact original 2,442,385-byte RGBA PNG and cleaned lossless WebP prepared locally; generation ID, paths, dimensions and SHA-256 in manifest. Alpha cleanup: largest connected alpha>=16 silhouette (62,138,1399,934), 18,545 nonzero pixels outside it suppressed; alpha>=240 normalized, 8px crop margin, aspect-preserving 768x461 resample, alpha<8 removed. Runtime perimeter alpha=0; 62,413 transparent and 285,446 opaque pixels. Master unchanged.

**Exact binary upload resolved:** the user's ZIP was extracted, both uncompressed binaries independently verified against the recorded SHA-256 and byte counts, and committed at the manifest paths. The redundant ZIP was removed. No placeholder or regeneration. The acceptance page and tests still reject absent or mismatched bytes. Contextual acceptance remains pending actual native screenshot inspection.

Standalone uf-01b-v3.html uses unchanged UF-00 strict geometry and original renderer. SW only: replace rockery with U01 centered (49,185), conservative 46x34 envelope x26..72 y168..202. Fit natural aspect without rotation/stretch. Reserve x43..55 y124..168 for north approach; check against original wall profiles and road buffer. No certified access or scoring claim. Remove overlapping SW fine details only. Original catalogue/activities untouched. Contextual art approval pending.

CI reruns all inherited 630 PNG gates and mathematical/asset checks; add six per viewport for 660 total. Assert pixel identity outside SW, runtime alpha/perimeter, no storage writes, native PNG hashes/dimensions. Review all new screenshots at 1440x900,1024x768,768x1024,844x390,390x844. No merge or new art until visual approval.

Independent artifact readback: the new verifier downloads each uploaded exact-head viewport archive, rechecks every native PNG byte count, SHA-256 and dimensions (132 per viewport), and emits only the six new original PNGs per viewport in lossless bounded log chunks for visual inspection. Automated acceptance is not artistic approval.
