/* U01 review-only candidate; no production catalogue registration. */
(function(root,factory){
 const n=typeof module!=='undefined'&&module.exports;
 const a=factory(...(n?[require('./uf00-model.js'),require('./base-geometry.js'),require('./layer2-placements.js')]:[root.YangzhouUF00,root.YangzhouV3Geometry,root.YangzhouV3Layer2]));
 if(n)module.exports=a;else root.YangzhouUF01B=a;
})(typeof window!=='undefined'?window:null,function(U,G,P){
'use strict';
const ART=Object.freeze({id:'U01',x:49,y:185,width:46,height:34,facing:'N',reviewOnly:true});
const box=Object.freeze({x:26,y:168,w:46,h:34}),approach=Object.freeze({x:43,y:124,w:12,h:44});
const inside=(a,b)=>a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h;
const overlap=(a,b,p=0)=>a.x<b.x+b.w+p&&a.x+a.w>b.x-p&&a.y<b.y+b.h+p&&a.y+a.h>b.y-p;
function audit(t){
 if(t.identity!=='crossroads'||t.edges.join('')!=='SSSS')throw Error('U01 review requires original SSSS crossroads');
 const p=U.scene(t,'strict').plots.find(x=>x.id==='SW'),walls=U.wallBoxes(p.wall);
 const routeSafe=P.footprintSamples(ART.x,ART.y,ART.width,ART.height).every(v=>G.compile(t.edges).paths.every(r=>P.minRouteDistance(v,r)>=r.width/2+(r.type==='W'?4:5)+6));
 const fits=inside(box,p.box)&&inside(box,{x:10,y:10,w:200,h:200})&&routeSafe&&!walls.some(w=>overlap(box,w,1));
 const approachClear=inside(approach,p.box)&&!walls.some(w=>overlap(approach,w,1))&&!overlap(box,approach);
 if(!fits||!approachClear)throw Error('U01 geometry unsafe: '+JSON.stringify({fits,approachClear}));
 return {fits,routeSafe,approachClear,box,approach,wallCount:walls.length,roadWidth:28,facing:'N',claimable:false};
}
function scene(t,after=false){
 const before=U.scene(t,'strict');if(!after)return before;
 audit(t);
 const plots=before.plots.map(p=>p.id!=='SW'?p:{...p,art:ART,contextual:false,status:'Standalone art approved; review placement only',details:p.details.filter(f=>!overlap(U.bounds(f),box,1)&&!overlap(U.bounds(f),approach,1))});
 return {...before,plots,art:plots.map(p=>p.art),details:plots.flatMap(p=>p.details),mode:'u01-review',candidate:ART};
}
function paint(ctx,img,t){
 const s=Math.min(box.w/img.naturalWidth,box.h/img.naturalHeight),w=img.naturalWidth*s,h=img.naturalHeight*s;
 ctx.drawImage(img,t.x*220+ART.x-w/2,t.y*220+ART.y-h/2,w,h);
}
return Object.freeze({ART,box,approach,audit,scene,paint});
});