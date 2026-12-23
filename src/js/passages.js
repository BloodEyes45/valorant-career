// Local grid coordinates. All mutable gate timers belong to a single round.
const Passages=(()=>{
  const specs={
    Bind:[
      ['tp',21,18,16,18,'A Kısa → B Kısa'],
      ['tp',3,18,34,21,'B Uzun → A Lobi']
    ],
    Fracture:[['zip',20,30,20,5,'Güney → Kuzey'],['zip',22,5,21,30,'Kuzey → Güney']],
    Icebox:[['zip',10,25,17,25,'A • Halat',true],['rope',26,10,26,14,'B • Dikey halat',true]],
    Split:[['rope',23,16,23,19,'Orta • Halat',true],['rope',6,16,6,19,'B • Halat',true],['rope',30,16,30,19,'A • Halat',true]],
    Breeze:[['drop',25,13,23,18,'A • Tek yönlü iniş']],
    Abyss:[['jump',13,12,17,12,'Orta • Atlama',true]]
  };
  // Axis-aligned gate spans, specified in cell counts.
  const doors={
    Bind:[['auto',15,18,1,1,'B Kısa • Çıkış'],['auto',33,21,1,1,'A Lobi • Çıkış']],
    Lotus:[['turn',30,10,2,1,'A • Döner kapı'],['turn',8,23,5,1,'C • Döner kapı'],['break',23,15,1,3,'B • Geçit']],
    Ascent:[['switch',9,10,1,2,'B • Pazar'],['switch',26,15,1,2,'A • Ağaç']],
    Sunset:[['switch',13,17,1,2,'B • Pazar']],
    Breeze:[['switch',25,10,1,3,'A • Salon']],
    Haven:[['armor',10,23,1,2,'Garaj • Zırhlı panel']]
  };
  const labels={auto:'Otomatik kapı',tp:'Işınlanma',zip:'Çelik halat',rope:'Tırmanış',drop:'İniş',jump:'Atlama',turn:'Döner kapı',switch:'Mekanik kapı',break:'Kırılabilir duvar',armor:'Zırhlı panel'};
  function init(m){
    m.links=[];m.exits={};m.rooms={};
    for(const [kind,x,y,u,v,name,both] of specs[m.name]||[]){
      const duration=kind==='tp'?0:kind==='zip'?Math.hypot(x-u,y-v)/8:kind==='rope'?.78:.54;
      const link={kind,x,y,u,v,name,duration,both};
      if(kind==='tp'){
        const dest=v*m.w+u;
        m.rooms[dest]=m.rooms[dest-1]=dest
      }
      m.links.push(link);
      m.exits[y*m.w+x]=link;
      if(both)m.exits[v*m.w+u]={...link,x:u,y:v,u:x,v:y};
    }
    m.gates=(doors[m.name]||[]).map(([kind,x,y,w,h,name],id)=>({kind,x,y,w,h,name,id}));
    return m
  }
  Object.values(MAPS).forEach(init);
  function round(m){
    const gates=m.gates.map(g=>({...g,until:0,open:g.kind==='switch'}));
    const byCell={};
    for(const gate of gates)for(let y=gate.y;y<gate.y+gate.h;y++)for(let x=gate.x;x<gate.x+gate.w;x++)byCell[y*m.w+x]=gate;
    return {...m,gates,byCell,clock:0}
  }
  function update(m,t,agents){
    m.clock=t;
    for(const d of m.gates){
      if(d.destroyed)continue;
      if(d.busy&&t>=d.busy){
        d.busy=0;d.open=true;
        if(d.kind==='turn'||d.kind==='auto')d.until=t+(d.kind==='auto'?1.2:3.2);else d.destroyed=true;
      }
      if(d.busy)continue;
      const near=a=>a.alive&&a.x>d.x-.32&&a.x<d.x+d.w+.32&&a.y>d.y-.32&&a.y<d.y+d.h+.32;
      if((d.kind==='turn'||d.kind==='auto')&&t>d.until&&d.open&&!agents.some(near)){
        d.open=false;m.signal(d,null,'close')
      }
      if(d.kind==='switch'&&d.open&&t>2&&!agents.some(near)){
        const guard=agents.find(a=>a.alive&&a.side==='def'&&Math.hypot(a.x-d.x-d.w/2,a.y-d.y-d.h/2)<4);
        if(guard){d.open=false;m.signal(d,guard,'close')}
      }
    }
  }
  function block(m,a,x,y){
    const d=m.byCell[Math.floor(y)*m.w+Math.floor(x)];
    if(!d||d.open)return false;
    if(!d.busy){
      d.busy=m.clock+(d.kind==='auto'?.15:d.kind==='turn'?.7:1.15);
      m.signal(d,a,d.kind==='auto'?'open':d.kind==='turn'?'turn':'break')
    }
    return true
  }
  function ride(a,t){
    const r=a.ride;if(!r)return false;
    const p=Math.min(1,(t-r.start)/r.duration);
    a.x=r.x+.5+(r.u-r.x)*p;a.y=r.y+.5+(r.v-r.y)*p;
    if(p>=1)a.ride=null;
    return true
  }
  function draw(g,m,C,t,log){
    g.save();g.scale(C,C);g.lineCap='round';g.textAlign='center';g.textBaseline='middle';
    const line=(x,y,u,v,width,color)=>{
      g.lineWidth=width;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
    };
    const ring=(x,y,r,color,w)=>{
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.lineWidth=w;g.strokeStyle=color;g.stroke()
    };
    for(const a of m.links){
      const x=a.x+.5,y=a.y+.5,u=a.u+.5,v=a.v+.5;
      const color=a.kind==='tp'?(a.x===3?'#bf9cff':'#49fcfc'):'#ffdf72';
      if(a.kind!=='tp'){
        line(x,y,u,v,.22,'#0c1426');
        g.setLineDash([.35,.16]);line(x,y,u,v,.105,color);g.setLineDash([])
      }
      for(const [cx,cy,out] of [[x,y,false],[u,v,true]]){
        g.save();g.translate(cx,cy);
        const tp=a.kind==='tp',r=tp?.66:.39;
        g.fillStyle='#0d192b';g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
        ring(0,0,r,color,.11);
        if(tp){
          g.fillStyle=color;g.font='bold .66px Arial';g.fillText(a.x===3?'2':'1',0,0);
          if(!out)ring(0,0,.74+.09*Math.sin(5*t),color,.055)
        }
        if(!out||a.both){
          g.rotate(Math.atan2(v-y,u-x)+(out?Math.PI:0));
          line(r+.08,-.23,r+.33,0,.14,'#05111c');line(r+.08,.23,r+.33,0,.14,'#05111c')
        }
        g.restore()
      }
    }
    for(const d of m.gates){
      const ev=log.findLast(e=>e.id===d.id),elapsed=ev?t-ev.t:0;
      if(ev?.action==='break'&&elapsed>=1.15)continue;
      const open=ev?ev.action==='turn'||ev.action==='open':d.kind==='switch';
      const extent=(d.w>1?d.w:d.h)*.47;
      g.save();g.translate(d.x+d.w/2,d.y+d.h/2);
      if(d.h>1||d.kind==='auto')g.rotate(Math.PI/2);
      if(d.kind==='turn'){
        const p=ev?Math.max(0,Math.min(1,elapsed/.7)):0;
        g.rotate((open?p:ev?1-p:0)*Math.PI/2);
        ring(0,0,.45,'#ffdd86',.12)
      }
      const span=open&&d.kind!=='turn'?.15:extent;
      line(-span,0,span,0,.4,'#101b2b');
      line(-span,0,span,0,.19,open?'#40eaba':ev?.action==='break'?'#ff634c':'#ffbd56');
      g.restore()
    }
    for(const e of log){
      const age=t-e.t;if(e.kind!=='tp'||age<0||age>.68)continue;
      g.globalAlpha=1-age/.68;
      for(const [x,y] of [[e.x,e.y],[e.u,e.v]])ring(x+.5,y+.5,.7+age*1.9,'#ddffff',.16)
    }
    g.restore()
  }
  return {labels,round,update,block,ride,draw}
})();
