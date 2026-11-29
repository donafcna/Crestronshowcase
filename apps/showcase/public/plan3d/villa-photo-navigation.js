// Photo navigation: every destination has its own framing and travel duration.
// Positions refer to the overview photograph; hidden rooms are approximate.
export const PHOTO_SHOTS={
 1:{point:[.41,.55],zoom:2.46,seconds:2.35}, // Salon, central ground floor
 2:{point:[.30,.55],zoom:2.62,seconds:2.46}, // Cuisine, left
 3:{point:[.55,.55],zoom:2.54,seconds:2.35}, // Dining, right
 4:{point:[.395,.28],zoom:2.95,seconds:2.69}, // Master suite, upper floor
 5:{point:[.30,.41],zoom:2.71,seconds:2.52},
 6:{point:[.57,.41],zoom:2.71,seconds:2.52},
 7:{point:[.43,.41],zoom:2.79,seconds:2.41},
 8:{point:[.50,.75],zoom:2.46,seconds:2.63}, // Cinema, lower centre
 9:{point:[.48,.28],zoom:2.95,seconds:2.69},
 10:{point:[.52,.41],zoom:2.79,seconds:2.46},
 11:{point:[.77,.48],zoom:2.46,seconds:2.58},
 12:{point:[.84,.61],zoom:2.3,seconds:2.63}, // Pool, far right
 13:{point:[.82,.48],zoom:2.54,seconds:2.58},
 14:{point:[.62,.55],zoom:2.62,seconds:2.41},
 15:{point:[.44,.76],zoom:2.46,seconds:2.58},
 16:{point:[.58,.73],zoom:2.62,seconds:2.58},
 17:{point:[.60,.76],zoom:2.71,seconds:2.52}
};
export const PHOTO_DESTINATIONS=Object.fromEntries(Object.entries(PHOTO_SHOTS).map(([id,s])=>[id,s.point]));
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{const q=clamp(v);return q*q*(3-2*q);};
export function navigationDuration(from,to){return PHOTO_SHOTS[to||from]?.seconds||4.4;}
export function navigationOpacity(from,to,q,enabled=true){
 if(!enabled)return ease(q);
 if(from===0)return ease((q-.78)/.22);
 if(to===0)return 1-ease(((1-q)-.78)/.22);
 return ease((q-.35)/.65);
}
export function navigationFrame(rect,id,from,to,progress,enabled=true,targetOverride=null){
 const q=clamp(progress);
 if(id!==0||!enabled||from==null||from===to||q>=1)return {...rect,zoom:1,moving:false};
 const entering=to!==0,u=entering?q:1-q,shot=PHOTO_SHOTS[entering?to:from],target=targetOverride||shot.point;
 const k=ease(u/.75);
 // Enough overscan to centre the actual target, without clamping it away.
 const required=Math.max(.5/target[0],.5/(1-target[0]),.5/target[1],.5/(1-target[1]));
 const zoom=1+(Math.max(shot.zoom,required)-1)*k;
 const dx=(.5-target[0])*rect.w*zoom*k,dy=(.5-target[1])*rect.h*zoom*k;
 return {x:rect.x+(rect.w-rect.w*zoom)/2+dx,y:rect.y+(rect.h-rect.h*zoom)/2+dy,w:rect.w*zoom,h:rect.h*zoom,zoom,moving:true};
}

// Convert the actual pointer to coordinates in the cover-fitted photograph.
export function photoHit(x,y,width,height){
 const w=Math.max(width,height*1672/941),h=w*941/1672;
 const point=[(x-(width-w)/2)/w,(y-(height-h)/2)/h];
 if(point[0]<.15||point[0]>.98||point[1]<.20||point[1]>.84)return null;
 const glazing=photoWindow(x,y,width,height);if(glazing)return {id:glazing.id,point};
 let id=null,distance=Infinity;
 for(const [key,shot] of Object.entries(PHOTO_SHOTS)){
  const d=Math.hypot((point[0]-shot.point[0])*1672,(point[1]-shot.point[1])*941);
  if(d<distance){distance=d;id=Number(key);}
 }
 return distance<200?{id,point}:null;
}

// Visible glazing only; hover and click share the same room assignment.
// Measured outer window-frame edges in the approved 1672 × 941 overview.
// Keep the measurement in pixels so timber cladding is never part of the outline.
export const PHOTO_WINDOWS=[
 {id:4,px:[519,219,714,318]}, {id:9,px:[789,219,880,318]},
 {id:5,px:[430,350,565,435]}, {id:7,px:[641,350,737,435]},
 {id:10,px:[737,350,834,435]}, {id:6,px:[900,350,1019,435]},
 {id:2,px:[333,478,481,575]}, {id:1,px:[546,478,831,575]},
 {id:3,px:[899,478,983,575]}, {id:14,px:[983,478,1064,575]},
 {id:11,px:[1221,417,1357,491]}
].map(({id,px:[left,top,right,bottom]})=>({id,r:[left/1672,top/941,(right-left)/1672,(bottom-top)/941]}));

export function photoWindow(x,y,width,height){
 const w=Math.max(width,height*1672/941),h=w*941/1672,left=(width-w)/2,top=(height-h)/2;
 const px=(x-left)/w,py=(y-top)/h;
 const hit=PHOTO_WINDOWS.find(({r})=>px>=r[0]&&px<=r[0]+r[2]&&py>=r[1]&&py<=r[1]+r[3]);
 return hit?{id:hit.id,x:left+hit.r[0]*w,y:top+hit.r[1]*h,w:hit.r[2]*w,h:hit.r[3]*h}:null;
}
