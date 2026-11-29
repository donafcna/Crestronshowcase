/* Small photographic effects, all Canvas 2D. No geometry or remote media. */
(() => {
  'use strict';
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  function water(scene,w,h,mask){
    if(!scene?.water||!mask)return null;
    const ys=scene.water.flat().map(p=>p[1]*h/100);
    const min=Math.max(0,Math.floor(Math.min(...ys))),max=Math.min(h,Math.ceil(Math.max(...ys)));
    const surface=canvas(w,Math.max(1,max-min)),g=surface.getContext('2d');
    let previous=-Infinity,revision=-1,frames=0;
    return {surface,top:min,fullHeight:h,get frames(){return frames;},render(source,time,rev){
      if(time-previous<1/30-.001&&revision===rev)return;previous=time;revision=rev;
      g.clearRect(0,0,w,surface.height);g.globalCompositeOperation='source-over';
      // Perspective attenuates the flow at the horizon. Coherent subpixel bands
      // move only the photographed water/reflections, never the protected edges.
      const horizon=(scene.horizon||40)*h/100;
      for(let y=min;y<max;y+=2){
        const depth=Math.max(0,Math.min(1,(y-horizon)/(h*.3))),fade=Math.min(1,Math.max(0,(y-horizon)/12));
        const dx=(Math.sin(y*.032-time*.63)*.7+Math.sin(y*.071+time*.41)*.3)*(1.1+1.5*depth)*fade;
        const dy=(Math.sin(y*.026+time*.39)*.55+Math.sin(y*.062-time*.47)*.18)*fade;
        const sy=Math.max(0,Math.min(h-2,y+dy));g.drawImage(source,0,sy,w,Math.min(2,h-sy),dx,y-min,w,2);
      }
      g.globalCompositeOperation='destination-in';g.drawImage(mask,0,-min,w,h);g.globalCompositeOperation='source-over';frames++;
    },dispose(){surface.width=surface.height=1;}};
  }
  // Affine patches project one flat image into the photographed screen/glass.
  // This is image mapping, not a 3D model. All points are clipped to the photo.
  function triangle(g,img,s,d){
    const [a,b,c]=s,[p,q,r]=d,det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(det)<1e-8)return;
    const A=((q[0]-p[0])*(c[1]-a[1])-(r[0]-p[0])*(b[1]-a[1]))/det;
    const C=((r[0]-p[0])*(b[0]-a[0])-(q[0]-p[0])*(c[0]-a[0]))/det;
    const B=((q[1]-p[1])*(c[1]-a[1])-(r[1]-p[1])*(b[1]-a[1]))/det;
    const D=((r[1]-p[1])*(b[0]-a[0])-(q[1]-p[1])*(c[0]-a[0]))/det;
    g.save();g.beginPath();g.moveTo(...p);g.lineTo(...q);g.lineTo(...r);g.closePath();g.clip();g.transform(A,B,C,D,p[0]-A*a[0]-C*a[1],p[1]-B*a[0]-D*a[1]);g.drawImage(img,0,0);g.restore();
  }
  function project(g,img,quad,w,h,columns=8){
    const iw=img.videoWidth||img.naturalWidth||img.width,ih=img.videoHeight||img.naturalHeight||img.height;if(!iw||!ih)return false;
    const p=quad.map(([x,y])=>[x*w/100,y*h/100]);
    // A small grid also preserves perspective on very oblique cabin screens.
    for(let x=0;x<columns;x++){
      const u=x/columns,v=(x+1)/columns,tl=mix(p[0],p[1],u),tr=mix(p[0],p[1],v),bl=mix(p[3],p[2],u),br=mix(p[3],p[2],v);
      triangle(g,img,[[u*iw,0],[v*iw,0],[u*iw,ih]],[tl,tr,bl]);triangle(g,img,[[v*iw,0],[v*iw,ih],[u*iw,ih]],[tr,br,bl]);
    }return true;
  }
  const fabric=canvas(384,384),fg=fabric.getContext('2d');
  fg.fillStyle='#c1b8a7';fg.fillRect(0,0,384,384);
  let seed=173;for(let y=0;y<384;y+=2){seed=(seed*1664525+1013904223)>>>0;fg.fillStyle=`rgba(70,61,49,${.018+(seed%20)/1000})`;fg.fillRect(0,y,384,1);}
  for(let x=0;x<384;x+=3){fg.fillStyle='rgba(59,50,38,.025)';fg.fillRect(x,0,1,384);}
  function shades(g,scene,amount,w,h){
    if(amount<.001||!scene)return;
    g.save();
    if(scene.glassPath){scene.cachedGlassPath||=new Path2D(scene.glassPath);g.scale(w/1440,h/960);g.clip(scene.cachedGlassPath);g.scale(1440/w,960/h);}
    if(scene.shadeProtect?.length||scene.shadeProtectLines?.length){
      const append=p=>{p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*w/100,y*h/100));g.closePath();};
      const subtract=p=>{g.beginPath();g.rect(0,0,w,h);append(p);g.clip('evenodd');};
      for(const p of scene.shadeProtect||[])subtract(p);
      for(const line of scene.shadeProtectLines||[]){const left=[],right=[],p=line.points.map(([x,y])=>[x*w/100,y*h/100]),r=line.width*w/200;for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],length=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/length*r,ny=(b[0]-a[0])/length*r;left.push([(p[i][0]+nx)/w*100,(p[i][1]+ny)/h*100]);right.unshift([(p[i][0]-nx)/w*100,(p[i][1]-ny)/h*100]);}subtract([...left,...right]);}
    }
    const quads=scene.windows||[];
    for(const quad of quads){const [a,b,c,d]=quad;const end=amount;project(g,fabric,[a,b,mix(b,c,end),mix(a,d,end)],w,h,4);}
    for(const [x,y,rx,ry] of scene.portholes||[]){g.save();g.beginPath();g.ellipse(x*w/100,y*h/100,rx*w/100,ry*h/100,0,0,Math.PI*2);g.clip();const top=(y-ry)*h/100;g.drawImage(fabric,(x-rx)*w/100,top,rx*w/50,ry*h/50*amount);g.restore();}
    g.restore();
  }
  window.FTV_YACHT_PHOTO_MOTION=Object.freeze({water,project,shades});
})();
