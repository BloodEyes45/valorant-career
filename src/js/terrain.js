// Static scenery is painted once per arena. Coordinates use simulation cells.
const Terrain=(()=>{
  // stone, roof, water, trim, foliage, architectural finish
  const styles={
    Bind:['#bc956c','#58473e','#14313c','#efbc76','#427368','desert'],
    Haven:['#bbaa8b','#63413c','#162e31','#f8ce84','#526c43','temple'],
    Ascent:['#c9b79f','#884c3f','#203142','#ffce91','#597752','tile'],
    Lotus:['#a4a886','#435b57','#123138','#f7b784','#387556','temple'],
    Split:['#939ca5','#3c4358','#131f33','#ef91c4','#aa6380','steel'],
    Icebox:['#c8e0e8','#405873','#162c46','#ffb063','#6e9cb5','ice'],
    Sunset:['#c59a86','#764844','#2c233b','#ffb879','#54694a','tile'],
    Breeze:['#d0b687','#445e62','#11535f','#ffe2a0','#418661','island'],
    Abyss:['#8698ab','#313b56','#0c122b','#96cbff','#3a5763','steel'],
    Pearl:['#9ab5bc','#375266','#103344','#88f0ea','#458180','marine'],
    Fracture:['#ac9f81','#475453','#1c2929','#e7c376','#53753e','steel']
  };
  function paint(g,m,C){
    const [stone,roof,water,trim,green,kind]=styles[m.name]||styles[m.name==='Summit'?'Icebox':'Fracture'];
    const rnd=U.rng(U.hash(m.name+'-terrain')),W=m.w,H=m.h;
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    const open=(x,y)=>!!m.rows[y]?.[x]&&m.rows[y][x]!=='#';
    const steel=['ice','steel','marine'].includes(kind);
    const route=new Path2D(),rim=new Path2D();
    g.save();g.scale(C,C);
    rect(0,0,W,H,water);
    for(let i=0;i<1100;i++)rect(rnd()*W,rnd()*H,.12+rnd()*.9,.025,'#c5edff11');
    // Roofs and vegetation sit behind a continuous cutout of the traversable floor.
    function tree(x,y,r){
      disc(x+.16,y+.29,r,'#04112188');
      for(let j=0;j<7;j++){
        const a=j*2.4,d=r*.58*rnd(),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
        disc(px,py,r*.56,green);disc(px,py,r*.56,'#0d242838');
        disc(px-.05,py-.11,r*.45,'#ccf2ae24');
      }
    }
    for(let y=-1;y<H;y+=3)for(let x=-2;x<W;x+=4){
      const X=x+rnd()*.65,Y=y+rnd()*.5,w=2.7+rnd(),h=1.8+rnd();
      if(rnd()<.24){
        if(kind!=='ice')for(let j=0;j<5;j++)tree(X+rnd()*3,Y+rnd()*2,.42+rnd()*.7);
        continue;
      }
      rect(X+.24,Y+.38,w,h,'#040e1ac0');rect(X,Y,w,h,roof);
      rect(X,Y,w,.09,'#ffffff48');rect(X,Y,.08,h,'#ffffff30');
      rect(X+.16,Y+.16,w-.32,h-.32,'#10182042');
      if(rnd()<.37){
        rect(X+.3,Y+.3,w-.6,h-.6,'#08151d75');
        if(!steel)tree(X+w*.56,Y+h*.48,.52+rnd()*.5);
        else for(let i=0;i<4;i++)rect(X+.4,Y+.42+i*.24,w-.8,.1,'#85aec566');
      }else if(steel||kind==='desert'){
        for(let a=.3;a<w-.25;a+=.23)rect(X+a,Y+.2,.04,h-.4,'#ffffff12');
        rect(X+.34,Y+.4,1,1,'#172331');disc(X+.84,Y+.9,.4,'#697880');
        disc(X+.84,Y+.9,.3,'#293b49');
        for(let k=0;k<4;k++)rect(X+.55,Y+.7+k*.14,.58,.04,'#71818c');
        rect(X+w-.56,Y+.2,.12,h-.4,trim);
      }else{
        rect(X,Y,w,h*.46,'#ffdeb327');
        for(let a=.12;a<w;a+=.23)rect(X+a,Y,.045,h,'#16181e55');
        rect(X,Y+h*.46,w,.09,trim);
        tree(X+w,Y+h,.8);
      }
    }
    rect(0,0,W,H,'#06152672');
    const fade=g.createRadialGradient(W/2,H/2,7,W/2,H/2,W*.61);
    fade.addColorStop(0,'#04132318');fade.addColorStop(1,'#05111ffd');
    rect(0,0,W,H,fade);
    const spans=floorSpans[m.name],{walk,w}=m.nav;
    for(let y=0;y<spans.length;y++){
      const row=spans[y];
      for(let i=0;i<row.length;i+=2){
        const a=row[i],b=row[i+1];
        route.rect(a/3,y/3,(b-a)/3,1/3);
        for(const x of [a,b]){rim.moveTo(x/3,y/3);rim.lineTo(x/3,(y+1)/3)}
        for(let x=a;x<b;x++)for(const d of [-1,1])if(!walk[(y+d)*w+x]){
          const v=(y+(d>0?1:0))/3;
          rim.moveTo(x/3,v);rim.lineTo((x+1)/3,v)
        }
      }
    }
    function edge(width,color){g.strokeStyle=color;g.lineWidth=width;g.stroke(rim)}
    g.lineCap='round';
    edge(.72,'#05111d');edge(.56,'#192835');edge(.44,'#596875');edge(.32,'#89959b');
    if(kind==='ice')edge(.29,'#ecfaff');
    g.save();g.clip(route);
    rect(0,0,W,H,stone);
    const tw=steel?1.62:1.12,th=steel?1.28:.72;
    for(let row=0;row*th<H;row++)for(let x=-tw+(row%2)*tw*.5;x<W;x+=tw){
      const y=row*th;
      rect(x,y,tw,th,'#16233722');
      rect(x+.022,y+.022,tw-.022,th-.022,stone);
      rect(x+.022,y+.022,tw-.022,th-.022,rnd()<.5?'#ffffff0c':'#1f21330d');
      if(steel)rect(x+.11,y+.13,.08,.08,'#19273650');
    }
    for(let i=0;i<8500;i++)rect(rnd()*W,rnd()*H,.02+rnd()*.08,.025,'#1f2c4425');
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(open(x,y)){
      if(!open(x,y-1)){
        rect(x,y,1,.26,'#0c17257a');rect(x,y,1,.11,'#172433');
        if(rnd()<.26)rect(x+.2,y+.025,.6,.055,trim)
      }
      if(!open(x-1,y))rect(x,y,.14,1,'#16223355');
      if(!open(x,y+1))rect(x,y+.92,1,.08,'#fff6df85');
    }
    edge(.08,'#0c1929');g.restore();
    // Place each letter at the centroid of the painted cells, snapped to the site.
    for(const id of m.siteIds){
      const area=new Path2D(),border=new Path2D();
      for(const i of plantCells[m.name][id]){
        const u=(i%w)/3,v=Math.floor(i/w)/3;
        area.rect(u,v,1/3,1/3);
        for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(m.nav.plants[i+a+b*w]!==id){
          const x=u+(1+a)/6,y=v+(1+b)/6;
          border.moveTo(x-b/6,y-a/6);border.lineTo(x+b/6,y+a/6)
        }
      }
      g.save();g.clip(area);
      rect(0,0,W,H,({A:'#ff9235',B:'#34caf4',C:'#c58bfa'})[id]+'75');
      g.rotate(-Math.PI/4);
      for(let i=0;i<W+H;i++)rect(-H,i,W+H,.065,'#fff6dd55');
      g.restore();
      g.strokeStyle='#fff6dbce';g.lineWidth=.09;g.stroke(border);
      const x=m.sites[id].cx+.5,y=m.sites[id].cy+.5;
      g.textAlign='center';g.textBaseline='middle';g.font='bold 1.95px Arial';
      g.fillStyle='#14203099';g.fillText(id,x,y)
    }
    for(const [spawn,color,label] of [[m.spawnD,'#1edab8','DEF'],[m.spawnA,'#ff766e','ATK']]){
      const mean=i=>spawn.cells.reduce((n,v)=>n+v[i]+.5,0)/spawn.cells.length;
      const x=mean(0),y=mean(1);
      rect(x-1.32,y-.57,2.64,1.14,'#081526db');
      rect(x-1.32,y+.48,2.64,.09,color);
      g.font='bold .78px Arial';g.fillStyle=color;g.fillText(label,x,y-.03)
    }
    g.restore()
  }
  return {paint}
})();
