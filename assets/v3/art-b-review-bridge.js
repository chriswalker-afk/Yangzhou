/* ART-B review-only bridge: exact same compositing path for the legal
 * scoring game, current tile preview, ghost and after-place rendering.
 * Never changes PR64 graph, identities, token logic or canonical saves.
 */
(function(root){
 'use strict';
 const R=root.YangzhouV3SandboxRenderer,B=root.YangzhouV3ArtBScene,
  C=root.YangzhouV3Catalogue,S=root.YangzhouV3ScoringSession;
 if(!R||!B||!C||!S)throw Error('ART-B source renderer and scoring dependencies must be loaded first');
 const original=R.compositor;
 R.compositor=function(ctx,images,sourceCompose){
  const source=typeof sourceCompose==='function'?sourceCompose:C.compose;
  return original(ctx,images,t=>B.compose(t,source(t)));
 };
 // Preview uses a separate key; opening this review can NEVER erase, import
 // into, or silently resume a real saved production local game.
 const previewKey='yangzhou-v3-art-b-review-v1';
 if(!S.KEY||S.KEY===previewKey)throw Error('Unexpected scored session storage contract');
 root.YangzhouV3ScoringSession=Object.freeze({...S,KEY:previewKey});
 root.YangzhouV3ArtBPreview=Object.freeze({ready:true,storageKey:previewKey});
})(window);
