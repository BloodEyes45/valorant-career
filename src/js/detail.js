// Paint the local minimap's native alpha, without resampling the simulation grid.
const DetailedMap=(()=>{
 const themes={
  // pavement, secondary floor, architecture, surroundings, planting, highlight
  Ascent:['#d6b59b','#aaa4a3','#ae5540','#544965','#628254','#ffe5ad','terrace'],
  Bind:['#dfb17b','#91aba7','#a0654b','#664536','#538477','#4ce9ce','bazaar'],
  Haven:['#cbb298','#ab9281','#97463a','#203932','#63904d','#f6be70','pagoda'],
  Split:['#b3b6c3','#8495aa','#475975','#18263c','#ca7b9a','#92ffeb','tower'],
  Icebox:['#cae2ed','#899ebc','#546c99','#34496d','#dceaff','#ffab40','frost'],
  Lotus:['#bcb798','#88a693','#786758','#1a3738','#55883e','#ffbf86','ruins'],
  Sunset:['#d6a88d','#b7888b','#a74535','#513548','#598261','#ffcf67','terrace'],
  Abyss:['#a9b2bd','#77869c','#354367','#060e23','#416b62','#71eaff','chasm'],
  Breeze:['#e7c795','#aeb797','#746553','#197383','#539846','#ffefcb','coast'],
  Fracture:['#bcac97','#95aa97','#5a6361','#2e382c','#629549','#f4d268','reactor'],
  Pearl:['#b9cdd2','#83a7b2','#46728a','#103953','#368278','#77f5ff','dome']
 };
 const cache=new Map();
 function surface(){
   const c=document.createElement('canvas');c.width=c.height=1024;return c
 }
 function render(m,img){
   if(cache.has(m.name))return cache.get(m.name);
   const [floor,secondary,roof,ground,leaf,accent,style]=themes[m.name]||themes[m.name==='Summit'?'Icebox':'Fracture'];
   const r=U.rng(U.hash('environment/'+m.name));
   const out=surface(),mask=surface(),deck=surface();
   let g=out.getContext('2d');
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const circle=(x,y,a,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,a,0,Math.PI*2);g.fill()};
   function path(points,c,width){
     g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
     if(width){g.lineWidth=width;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
   }
   function glow(x,y,a,c){
     const grad=g.createRadialGradient(x,y,0,x,y,a);grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');circle(x,y,a,grad)
   }
   const modern=['reactor','tower','frost','chasm'].includes(style);
   const wet=['dome','coast','ruins'].includes(style);
   const foliage=['ruins','pagoda','coast','reactor'].includes(style);
   function tree(x,y,a){
     g.save();g.translate(x,y);g.rotate(r()*6.28);
     circle(6,7,a,'#040f1c70');
     if(style==='coast'||style==='bazaar'||m.name==='Sunset'){
       for(let i=0;i<11;i++){
         g.rotate(.571);const d=a*(.7+r()*.6);
         path([[0,0],[d*.38,-5],[d*.7,-4],[d,4],[d*.55,3]],leaf);
         path([[0,0],[d*.65,-2],[d,4],[d*.55,3]],'#0a222a66')
       }
     }else{
       for(let i=0;i<17;i++){
         const f=r()*6.28,d=r()*a*.82,u=Math.cos(f)*d,v=Math.sin(f)*d,b=a*(.25+r()*.29);
         circle(u,v+3,b+1,'#07182364');circle(u,v,b,leaf);
         circle(u,v,b,r()<.6?'#03232335':'#edffce22');circle(u-2,v-3,b*.7,'#ffffbb24')
       }
     }
     g.restore()
   }
   function block(x,y,w,h){
     rect(x+8,y+12,w,h,'#030e1c9c');rect(x-3,y-3,w+6,h+6,'#192130');
     rect(x,y,w,h,roof);rect(x,y,w,3,'#ffeace64');rect(x,y,3,h,'#fff1d435');
     if(style==='terrace'||style==='pagoda'){
       const a=Math.min(w,h)*.33;
       path([[x,y],[x+w,y],[x+w-a,y+h/2],[x+a,y+h/2]],'#fff1bc42');
       path([[x,y+h],[x+w,y+h],[x+w-a,y+h/2],[x+a,y+h/2]],'#130f214d');
       for(let k=3;k<w;k+=5)rect(x+k,y,1.5,h,'#24172350');
       for(let k=5;k<h;k+=8)rect(x,y+k,w,1,'#210f214d');
       for(const dx of [0,w])for(const dy of [0,h])path([[x+dx,y+dy],[x+(dx?w-a:a),y+h/2]],'#edc69688',3);
       rect(x+a,y+h/2-2,w-2*a,4,style==='pagoda'?accent:'#d99677')
     }else{
       rect(x+6,y+6,w-12,h-12,'#05182548');
       for(let i=9;i<w-8;i+=6)rect(x+i,y+7,2,h-14,'#edf8ff18');
       if(style==='ruins'||style==='dome'||style==='bazaar'){
         const a=Math.min(w,h)*.35;
         circle(x+w/2+3,y+h/2+6,a+2,'#09182388');circle(x+w/2,y+h/2,a,roof);
         glow(x+w/2-a*.42,y+h/2-a*.45,a*1.6,'#ffe3ae77');
         circle(x+w/2,y+h/2,a*.23,accent)
       }else{
         rect(x+10,y+11,30,28,'#203045');circle(x+25,y+25,12,'#82909d');
         circle(x+25,y+25,10,'#26303d');
         for(let j=0;j<5;j++)rect(x+17,y+18+j*3,16,1.5,'#677584');
         rect(x+w-10,y+7,4,h-14,accent)
       }
     }
   }
   rect(0,0,1024,1024,ground);
   if(wet)for(let i=0;i<1400;i++)rect(r()*1024,r()*1024,4+r()*28,1.3,'#afffff27');
   for(let y=-60;y<1024;y+=104){
     for(let x=-50;x<1024;){
       const w=54+Math.floor(r()*110),h=48+r()*48;
       if(r()<(foliage?.48:.73))block(x,y,w,h);
       if(style!=='chasm'&&style!=='frost'&&r()<(foliage?.9:.34)){
         for(let k=0;k<(foliage?7:3);k++)tree(x+r()*w,y+r()*98,14+r()*28)
       }
       x+=w+8+r()*25
     }
   }
   if(style==='dome'||style==='reactor'||style==='chasm'){
     for(const a of [315,321,443,450]){
       g.beginPath();g.arc(512,512,a,0,7);g.strokeStyle=a%2?accent:'#101d2d';g.lineWidth=a%2?2:12;g.stroke()
     }
   }
   if(style==='frost')for(let i=0;i<800;i++)circle(r()*1024,r()*1024,r()*3,'#ffffff66');
   rect(0,0,1024,1024,'#07142359');
   const shade=g.createRadialGradient(512,512,180,512,512,598);
   shade.addColorStop(0,'#04101c11');shade.addColorStop(1,'#04101cf9');rect(0,0,1024,1024,shade);
   // Native-size source mask preserves angled walls, stairs and fine internal outlines.
   const mg=mask.getContext('2d');mg.drawImage(img,0,0);mg.globalCompositeOperation='source-in';
   function silhouette(c){mg.fillStyle=c;mg.fillRect(0,0,1024,1024)}
   g.save();g.shadowBlur=18;g.shadowOffsetY=10;g.shadowColor='#000d';g.drawImage(mask,0,0);g.restore();
   for(const [size,col] of [[10,'#07121e'],[8,'#6a757f'],[6,'#394857'],[3,'#1c2834']]){
     silhouette(col);
     for(let i=0;i<12;i++)g.drawImage(mask,Math.round(Math.cos(i*Math.PI/6)*size),Math.round(Math.sin(i*Math.PI/6)*size))
   }
   g=deck.getContext('2d');
   rect(0,0,1024,1024,floor);
   const tw=modern?55:style==='pagoda'?86:32,th=modern?43:style==='pagoda'?13:22;
   for(let row=0;row*th<1024;row++)for(let x=modern?0:-tw*(row%2)/2;x<1024;x+=tw){
     const y=row*th;
     rect(x,y,tw,th,'#241f301c');rect(x+1,y+1,tw-1,th-1,floor);
     rect(x+1,y+1,tw-1,th-1,r()<.5?'#ffffee0c':'#2020310a');
     if(modern){rect(x+4,y+4,2,2,'#17263855');rect(x+tw-6,y+th-6,2,2,'#17263855')}
   }
   for(let i=0;i<32;i++)glow(r()*1024,r()*1024,60+r()*170,secondary+'bd');
   for(let i=0;i<15000;i++)rect(r()*1024,r()*1024,r()*3,1,'#41241720');
   const {cs,ox,oy}=m.img;
   for(const [s,tag,c] of [[m.spawnA,'ATK','#ff927b'],[m.spawnD,'DEF','#61ead7']]){
     const [a,b]=s.cells[0],x=ox+(a+.5)*cs,y=oy+(b+.5)*cs;
     g.save();g.translate(x,y);
     for(let i=0;i<16;i++){
       g.rotate(Math.PI/8);rect(-1,32,2,i%4?5:11,'#212f4366')
     }
     rect(-26,-12,52,24,'#111f30e6');g.fillStyle=c;g.font='bold 17px Arial';g.textAlign='center';g.fillText(tag,0,6);g.restore()
   }
   for(const id of m.siteIds){
     const color={A:'#ff8631',B:'#32d5ee',C:'#be87fa'}[id];
     const site=m.sites[id],x=ox+(site.cx+.5)*cs,y=oy+(site.cy+.5)*cs;
     g.save();g.beginPath();
     for(const i of plantCells[m.name][id])g.rect(ox+i%m.nav.w*cs/3,oy+Math.floor(i/m.nav.w)*cs/3,cs/3+.1,cs/3+.1);
     g.clip();rect(0,0,1024,1024,color+'86');g.translate(x,y);g.rotate(-.7854);
     for(let j=-200;j<=200;j+=17)rect(-210,j,420,2,'#ffffff5e');
     g.restore();
     g.fillStyle='#132334c0';g.font='bold 42px Arial';g.textAlign='center';g.fillText(id,x,y+13)
   }
   g.globalCompositeOperation='destination-in';g.drawImage(img,0,0);
   g.globalCompositeOperation='source-atop';g.globalAlpha=.22;g.drawImage(img,0,0);
   g.globalAlpha=.82;g.globalCompositeOperation='overlay';g.drawImage(img,0,0);
   // Offset inverse coverage casts a short shadow inside the native wall contour.
   mg.globalCompositeOperation='source-out';
   mg.fillStyle='#0a1524';mg.fillRect(0,0,1024,1024);
   g.globalCompositeOperation='source-atop';
   g.globalAlpha=.32;g.drawImage(mask,5,9);
   g.globalAlpha=.38;g.drawImage(mask,2,4);
   g.globalAlpha=1;
   for(const id of m.siteIds){
     const s=m.sites[id],x=ox+(s.cx+.5)*cs,y=oy+(s.cy+.5)*cs;
     g.font='bold 42px Arial';g.textAlign='center';
     g.strokeStyle='#ffffff9a';g.lineWidth=3;g.strokeText(id,x,y+13);
     g.fillStyle='#162436';g.fillText(id,x,y+13)
   }
   g.globalCompositeOperation='destination-in';g.drawImage(img,0,0);
   g=out.getContext('2d');g.drawImage(deck,0,0);
   if(cache.size>=4)cache.delete(cache.keys().next().value);
   cache.set(m.name,out);return out
 }
 return {render}
})();
