// Coordinates use the native replay orientation. Signed heights in metres.
// Each row defines raised decks / depressions and cover anchors around sites and mid.
const Relief=(()=>{
 const plans={
  Ascent:[[[7,5,2.6],[8,28,1.8],[20,18,-1]],[[9,6],[13,3],[13,7],[8,32],[12,30],[11,34],[18,17],[22,20]]],
  Bind:[[[27,10,2.7],[10,15,1.7],[5,19,-1]],[[24,13],[28,14],[26,16],[6,11],[10,10],[9,13],[15,19],[22,20]]],
  Haven:[[[11,4,2.8],[12,28,1.5],[23,19,-1]],[[12,5],[16,3],[14,16],[18,18],[14,19],[12,30],[16,32],[15,29],[23,15]]],
  Split:[[[9,7,3],[10,28,3],[21,22,-1.4]],[[10,4],[14,4],[12,7],[9,32],[13,31],[12,34],[19,19],[22,23]]],
  Lotus:[[[33,7,2.4],[19,13,-1.6],[6,12,2]],[[34,9],[37,11],[33,12],[17,13],[21,14],[4,13],[2,17],[6,16],[21,19]]],
  Sunset:[[[27,12,1.6],[5,14,1.4],[17,22,-1]],[[28,15],[32,14],[31,18],[4,17],[2,15],[5,20],[15,19],[18,23]]],
  Icebox:[[[25,29,3.4],[25,8,3],[18,20,1.8]],[[25,30],[29,29],[27,33],[24,27],[20,6],[24,6],[22,9],[19,11],[18,18],[22,21]]],
  Breeze:[[[31,14,2.3],[7,8,2],[20,21,-1.5]],[[33,16],[37,18],[33,19],[4,8],[7,11],[5,13],[18,19],[22,18],[23,24]]],
  Abyss:[[[13,7,2.8],[13,32,2.5],[21,18,-2]],[[13,4],[17,5],[15,7],[13,35],[17,34],[15,32],[18,17],[22,20]]],
  Pearl:[[[31,9,2],[9,13,2.4],[19,21,-1.6]],[[31,11],[35,12],[33,14],[5,15],[9,15],[7,18],[17,20],[21,22]]],
  Fracture:[[[35,18,3],[6,18,2],[21,28,-1]],[[34,19],[37,17],[36,22],[2,20],[6,21],[4,17],[19,21],[22,18]]]
 };
 // Wall openings in navigation subcells: first cell, sight axis, wall thickness.
 const openings={
  Ascent:[[37,24,'y',4],[43,90,'x',1]],
  Bind:[[19,36,'y',3],[71,41,'x',1]],
  Haven:[[34,15,'y',2],[54,43,'y',1]],
  Split:[[53,18,'y',3],[40,99,'x',4]],
  Lotus:[[108,20,'y',2],[16,43,'x',2]],
  Sunset:[[90,53,'y',4],[13,40,'y',2]],
  Icebox:[[68,100,'x',3],[53,47,'y',3]],
  Breeze:[[98,71,'y',2],[15,26,'y',1]],
  Abyss:[[34,9,'x',3],[76,103,'x',1]],
  Pearl:[[100,25,'y',2],[21,34,'y',4]],
  Fracture:[[103,52,'x',2],[12,52,'y',2]]
 };
 function read(name){
   try{const a=JSON.parse(localStorage.getItem('terrain24-'+name)||'[]');return Array.isArray(a)?a.slice(0,120):[]}catch{return []}
 }
 function build(m,walk,w,edits=read(m.name)){
  const [decks,anchors]=plans[m.name]||[[[7,6,2],[27,11,2],[18,19,1.5]],[[4,7],[25,8],[15,15],[20,20],[17,30],[30,11]]],z=new Float32Array(walk.length),boxes=[],cover=new Float32Array(walk.length);
  const safe=new Set([...m.spawnA.cells,...m.spawnD.cells,[m.mid.x,m.mid.y],...Object.values(m.sites).map(s=>[s.cx,s.cy]),...m.links.flatMap(l=>[[l.x,l.y],[l.u,l.v]])].map(p=>p.join()));
  for(const g of m.gates)for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)safe.add([x,y].join());
  for(let i=0;i<walk.length;i++)if(walk[i]){
   const x=(i%w-1)/3,y=(Math.floor(i/w)-1)/3;
   for(const [a,b,h] of decks)z[i]+=h*Math.min(1,Math.max(0,(5-Math.max(Math.abs(x-a),Math.abs(y-b)))/3));
  }
  // Keep a continuous walkable ring so a crate never cuts a corridor in two.
  function fits(x,y){
   if(safe.has([x,y].join())||x<1||y<1||x>=m.w-1||y>=m.h-1)return false;
   for(let b=-1;b<=3;b++)for(let a=-1;a<=3;a++)if(!walk[(3*y+b)*w+3*x+a]&&!(edits.some(t=>t?.x===x&&t.y===y&&t.h===12)&&cover[(3*y+b)*w+3*x+a]===12))return false;
   return true
  }
  anchors.forEach(([a,b],k)=>{
   const candidates=[];
   for(let y=b-3;y<=b+3;y++)for(let x=a-3;x<=a+3;x++)if(fits(x,y))candidates.push({x,y,d:Math.hypot(x-a,y-b)});
   const pick=candidates.sort((p,q)=>p.d-q.d)[0];
   if(!pick)return;
   const {x,y}=pick,h=[2.6,1.1,1.95][k%3];
   boxes.push({x,y,h});
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const n=(3*y+j)*w+3*x+i;walk[n]=0;cover[n]=h;
   }
  });
  const windows=[],aperture=[],applied=[];
  for(const item of edits){
    if(!item)continue;
    const {x,y,h,u,v}=item;
    const valid=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<m.w&&b<m.h&&walk[(3*b+1)*w+3*a+1]
    if(typeof h==='string'){
      if(!valid(x,y)||safe.has([x,y].join()))continue
      if(h==='tp'||h==='rope'){
        if(!valid(u,v)||safe.has([u,v].join())||x===u&&y===v)continue
        safe.add([u,v].join())
      }else if(h!=='door'&&!m.siteIds.includes(h))continue
      safe.add([x,y].join());applied.push({x,y,h,u,v});continue
    }
    if(!Number.isInteger(x)||!Number.isInteger(y)||!(Number.isFinite(h)&&((h>=.2&&h<=6)||[0,-1,12].includes(h)))||!fits(x,y))continue;
    if(plantCells[m.name]&&Object.values(plantCells[m.name]).some(a=>a.some(i=>Math.floor(i%w/3)===x&&Math.floor(i/w/3)===y)))continue;
    applied.push({x,y,h});
    if(h===1||h===-1){
      for(let i=0;i<walk.length;i++){
        const d=Math.hypot((i%w-1)/3-x,(Math.floor(i/w)-1)/3-y);
        if(d<2.5)z[i]=Math.max(-4,Math.min(5,z[i]+h*(2.5-d)*.65))
      }
      continue
    }
    boxes.push({x,y,h});
    const frame={low:z[(3*y+1)*w+3*x+1]+1,high:z[(3*y+1)*w+3*x+1]+2.3}
    for(let a=0;a<3;a++)for(let b=0;b<3;b++){
       const i=(3*y+b)*w+3*x+a;
       walk[i]=0;cover[i]=h;
       if(!h)aperture[i]=frame
    }
  }
  for(const [x,y,axis,len] of openings[m.name]||[]){
   const n=y*w+x,d=axis==='x'?1:w,p=d===1?w:1;
   const base=Math.max(z[n-d],z[n+d*len]);
   const frame={x,y,axis,len,low:Math.min(base+1.02,Math.min(z[n-d],z[n+d*len])+1.42),high:base+2.28};
   for(let j=-1;j<=1;j++)for(let k=0;k<len;k++){
    const i=n+j*p+k*d;
    if(walk[i]||cover[i])throw Error(m.name+' window intersects floor');
    aperture[i]=frame
   }
   windows.push(frame)
  }
  return {boxes,z,cover,windows,aperture,applied}
 }
 function draw(g,m,C){
  const {z,boxes}=m.relief,{walk,w}=m.nav;
  g.save();g.scale(C,C);
  for(let i=0;i<z.length;i++)if(walk[i]&&z[i]){
   const x=i%w/3,y=Math.floor(i/w)/3;
   g.fillStyle=z[i]>0?'#fff1b5':'#123558';g.globalAlpha=Math.abs(z[i])*.105;g.fillRect(x,y,.34,.34);
   g.globalAlpha=.52;g.fillStyle='#465260';
   if(walk[i-1]&&Math.floor(z[i]*1.6)!==Math.floor(z[i-1]*1.6))g.fillRect(x,y,.044,.34);
   if(walk[i-w]&&Math.floor(z[i]*1.6)!==Math.floor(z[i-w]*1.6))g.fillRect(x,y,.34,.044)
  }
  g.globalAlpha=1;g.lineWidth=.067;
  for(const {x,y,axis,len} of m.relief.windows){
   g.save();g.translate(x/3,y/3);
   if(axis==='y'){g.translate(1/3,0);g.rotate(Math.PI/2)}
   g.translate(0,-1/3);
   g.fillStyle='#122838';g.fillRect(0,0,len/3,1);
   g.fillStyle='#76dded';g.fillRect(0,.15,len/3,.7);
   g.fillStyle='#216280';g.fillRect(0,.28,len/3,.44);
   g.strokeStyle='#d9ffff';g.lineWidth=.07;
   g.beginPath();g.moveTo(0,.5);g.lineTo(len/3,.5);g.stroke();g.restore()
  }
  for(const {x,y,h} of boxes){
   g.save();g.translate(x,y);
   const lift=Math.min(h,2.6)*.102;
   g.fillStyle='#08162766';g.fillRect(.09,.13,1+lift,1+lift);
   g.fillStyle='#263541';g.fillRect(0,0,1,1);
   g.translate(0,-lift);g.strokeStyle='#182634';g.fillStyle=!h?'#56ceee':h===12?'#1c2639':h<1.5?'#cd914f':h>2?'#478477':'#697e96';
   g.fillRect(0,0,1,1);g.strokeRect(0,0,1,1);
   g.strokeStyle='#ffffffad';g.strokeRect(.12,.12,.76,.76);
   g.beginPath();g.moveTo(.12,.12);g.lineTo(.88,.88);g.moveTo(.88,.12);g.lineTo(.12,.88);g.stroke();g.restore()
  }
  g.restore()
 }
 return {build,draw,read}
})();

