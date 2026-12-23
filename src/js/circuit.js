const Circuit=(()=>{
  const divisions=[
    ['NA','americas','US',['Rain City','Monarchs','Highland','Northline']],
    ['LATAM','americas','BR',['Rio Blue','Sul','Samba Nine','Sol']],
    ['APAC','pacific','KR',['Seoul Arc','Prism','Lotus Five','Busan Sky']]
  ];
  function seed(c){
    const titles=['Frost','Volt','Kite','Chime','Wave','Nova','Flint','Pulse','Ray','Rune'];
    function player(id,i,teamId,country,base){
      const h=U.hash(id),ovr=base+h%10;
      return {id,name:titles[h%10]+(h%997),teamId,country,role:['duelist','controller','sentinel','initiator','flex'][i%5],
        age:17+h%11,ovr,pot:Math.min(96,ovr+4+h%10),hs:25+h%18,xp:0,form:65,morale:74,energy:90,wage:Game.wageFor(ovr),contract:teamId?3:0};
    }
    if(!c.poolV2){
      for(let i=0;i<45;i++)c.players.push(player('freeV'+i,i,null,['TR','FR','BR','US','EG','JP','KR','DE','ES','GB','CN'][i%11],62+(i%3)*7));
      c.poolV2=true;
    }
    if(!c.realCircuit){
      for(const def of DB.teams.filter(t=>t.id.startsWith('open'))){
        const old=c.teams.find(t=>t.id===def.id);
        if(old && c.userTeamId!==def.id && old.name!==def.name){
          Object.assign(old,def);
          const five=DB.players.filter(p=>p.teamId===def.id);
          c.players.filter(p=>p.teamId===def.id&&p.id.startsWith(def.id+'_')).slice(0,5).forEach((p,i)=>{
            const id=p.id;Object.assign(p,five[i],{id,mediaId:five[i].id})
          })
        }
      }
      c.realCircuit=true;
      c.leagues=c.leagues?.filter(l=>!['TR','MENA','EU'].includes(l.name))||[];
    }
    c.leagues=c.leagues.filter(l=>!l.tickets);
    for(const [key,ids] of Object.entries(Qualifiers.fields)){
      const clubs=ids.map(id=>({...c.teams.find(t=>t.id===id),players:c.players.filter(p=>p.teamId===id).map(p=>p.name)}));
      c.leagues.push({name:key.toUpperCase(),tickets:key==='eu'?2:1,clubs,games:[]})
    }
    if(c.openYear===c.season)return;
    c.openYear=c.season;c.leagues=c.leagues.filter(l=>l.tickets);
    for(const [name,region,country,names] of divisions){
      if(region==="emea")continue;
      const clubs=names.map((title,i)=>({name:title,wins:0,level:69+U.hash(title+c.season)%12}));
      const rng=U.rng(U.hash(name+c.season)),games=[];
      for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
        const w=rng()<.5+(clubs[i].level-clubs[j].level)*.025?i:j;
        clubs[w].wins++;games.push(clubs[w].name+' 2–'+Math.floor(rng()*2)+' '+clubs[w===i?j:i].name);
      }
      clubs.sort((a,b)=>b.wins-a.wins||b.level-a.level);
      c.leagues.push({name,clubs,games});
      const count=name==='NA'?2:1;
      for(let j=0;j<count;j++){
        const id='open'+name+j,entry=clubs[j],tag=name.slice(0,2)+(j+1);
        let t=c.teams.find(t=>t.id===id);
        if(!t){
          t={id,region,color:'#31899d',tag};c.teams.push(t);
          c.mapPrefs[id]=Object.fromEntries(DB.maps.map(m=>[m,rng()*.06-.03]));
        }
        t.name=entry.name;
        c.players=c.players.filter(p=>p.teamId!==id||p.id===c.playerId);
        for(let k=0;k<5;k++)c.players.push(player(id+'_'+c.season+'_'+k,k,id,country,entry.level-4));
      }
    }
  }
  function make(ids,phase,region,round=0,group=false){
    const b={type:'ladder',comp:phase,region,seeds:ids,limit:phase==='kickoff'?3:2,rounds:{},loss:{},out:[],qfTeams:[],wins:{},played:{}};
    ids.forEach(id=>{b.loss[id]=b.wins[id]=b.played[id]=0});
    if(group){
      b.groups=[ids.filter((_,i)=>i%2===0),ids.filter((_,i)=>i%2===1)];
      const rotating=b.groups.map(g=>g.slice());
      for(let n=0;n<5;n++){
        const pairs=[];
        rotating.forEach(g=>{for(let i=0;i<3;i++)pairs.push([g[i],g[5-i]]);g.splice(1,0,g.pop())});
        schedule(b,n,pairs,'group');
      }
    }else scheduleNext(b,round);
    return b;
  }
  function schedule(b,r,pairs,stage){
    b.rounds[r]={stage,matches:pairs.map(([a,d])=>({a,b:d,bo:stage==='final'?5:3,comp:b.comp,region:b.region,sa:0,sb:0,w:null,played:false,label:stage}))};
  }
  function scheduleNext(b,r){
    const alive=b.seeds.filter(x=>b.loss[x]<b.limit);
    if(alive.length<=8&&!b.qfTeams.length)b.qfTeams=alive.concat(b.out.slice(alive.length-8)).slice(0,8);
    if(alive.length===2){schedule(b,r,[alive],'final');return}
    const pairs=[],loose=[];
    for(let k=0;k<b.limit;k++){
      const group=alive.filter(x=>b.loss[x]===k).sort((x,y)=>b.played[x]-b.played[y]||b.seeds.indexOf(y)-b.seeds.indexOf(x));
      if(group.length%2)loose.push(group.pop());
      while(group.length)pairs.push([group.shift(),group.pop()]);
    }
    while(loose.length>=2)pairs.push([loose.pop(),loose.pop()]);
    schedule(b,r,pairs,'ladder');
  }
  function step(b,r){
    const rd=b.rounds[r];
    for(const m of rd.matches){
      const loser=m.w===m.a?m.b:m.a;
      b.played[m.a]++;b.played[m.b]++;b.wins[m.w]++;
      if(rd.stage==='final'){
        b.done=true;b.winner=m.w;b.runnerUp=loser;b.third=b.out.at(-1);b.sfLosers=b.out.slice(-2);return false;
      }
      if(rd.stage!=='group'&&++b.loss[loser]>=b.limit)b.out.push(loser);
    }
    if(rd.stage==='group'){
      if(r<4)return true;
      b.seeds=b.groups.flatMap(g=>g.sort((a,d)=>b.wins[d]-b.wins[a]||b.seeds.indexOf(a)-b.seeds.indexOf(d)).slice(0,4));
    }
    scheduleNext(b,r+1);return true;
  }
  return {make,step,seed};
})();
