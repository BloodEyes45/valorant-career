const Arena=(()=>{
  const weapons={Classic:[0,0.66],Ghost:[500,.81],Spectre:[1600,.91],Vandal:[2900,1],Operator:[4700,1.22]};
  const buys=['Auto','Eco','Hero Rifle',...Object.keys(weapons).slice(1)];
  function equip(o,n){
    const bank=o.bank, order=o.orders?.[n]||{};
    for(const side of ['A','B']){
      if(n===0||n===12||n>=24)bank[side]=0;
      if(order.style && side===o.user&&order.style!=='plans'){o.manualStyle=true;o['style'+side]=order.style;}
      for(const p of o['line'+side]){
        if(n===0||n===12||n>=24)bank[p.id]={cash:n>=24?5000:800,gun:'Classic',points:n>=24?3:0};
        const b=bank[p.id], choice=side===o.user?order.buy:'Auto';
        const hero=choice==='Hero Rifle'&&o['line'+side].slice().sort((a,b)=>b.ovr-a.ovr)[0].id===p.id;
        const want=choice==='Hero Rifle'?(hero?'Vandal':'Eco'):choice&&choice!=='Auto'?choice:b.cash>=3900?'Vandal':n%12===0?'Ghost':b.cash>=2600?'Spectre':'Eco';
        if(weapons[want]&&weapons[want][0]<=b.cash&&weapons[want][0]>weapons[b.gun][0]){
          b.cash-=weapons[want][0];b.gun=want;
        }
        b.armor=want!=='Eco'&&b.cash>=1000?50:want!=='Eco'&&b.cash>=400?25:0;
        b.cash-=b.armor* (b.armor===50?20:16);
        b.agent=o.agents?.[p.id]||Game.pickAgent(p);
        b.cost=['Sage','Killjoy','Breach','Sova','Raze'].includes(b.agent)?8:7;
        b.ult=b.points>=b.cost;
        if(b.ult)b.points-=b.cost;
      }
    }
    return Object.fromEntries([...o.lineA,...o.lineB].map(p=>[p.id,{...bank[p.id]}]));
  }
  function settle(bank,rr){
    for(const s of ['A','B'])bank[s]=rr.winnerKey===s?0:Math.min(3,bank[s]+1);
    for(const p of rr.stats){
      const b=bank[p.pid];
      b.cash=Math.min(9000,b.cash+[3000,1900,2400,2900][bank[p.team]]+200*p.k+(rr.planter&&rr.atkKey===p.team?300:0));
      b.points=Math.min(b.cost,b.points+p.k+p.d+p.plants+p.defuses);
      if(p.d)b.gun='Classic';
    }
  }
  function deploy(agents,o){
    for(const a of agents){
      const b=o.bank[a.pid];
      a.agent=b.agent;
      a.role=Object.keys(DB.agents).find(k=>DB.agents[k].includes(b.agent))||a.role;
      const p=[...o.lineA,...o.lineB].find(x=>x.id===a.pid);
      a.aimBonus+=(p.role==='flex'||p.role===a.role?0.008:-.018)+Math.min(.025,((p.mastery?.[b.agent]||0)+(p.mapsPlayed?.[o.mapName]||0))*.001);
      const cycle=Math.floor((STATE.career?.week||0)/6)
      const patch=U.hash([STATE.career?.season||2027,cycle,b.agent].join(':'))%9-4
      a.aimBonus+=patch*.003
      a.power=weapons[b.gun][1];a.gun=b.gun;a.shield=b.armor;
      a.aimBonus+=(o.boost?.[a.pid]||0);
      if(a.agent==='Brimstone')a.smokesLeft=3;
      if(a.agent==='Neon')a.speed*=1.09;
      if(a.agent==='Chamber')a.reactMod-=.045;
      if(!b.ult)continue;
      const friends=agents.filter(x=>x.key===a.key);
      a.ultimate=true;
      if(a.agent==='Chamber'){a.gun='Operator';a.reactMod-=.08;continue}
      if(a.agent==='Phoenix'||a.agent==='Sage'){a.secondChance=true;continue}
      if(a.agent==='Reyna'){a.reactMod-=.1}
      if(a.agent==='Jett'){a.power=1.35;a.gun='Blades'}
      if(a.role==='controller')for(const x of friends)x.shieldBonus=20;
      if(a.role==='initiator')for(const x of friends)x.reactMod-=.075;
      if(a.role==='sentinel')a.lock=true;
      if(a.role==='duelist'){a.aimBonus+=.105;a.speed*=1.14;a.power=Math.max(1.1,a.power)}
    }
  }
  function contact(a,target,agents,time,events){
    if(!a.ultimate||a.cast)return;
    a.cast=true;
    const enemy=agents.filter(x=>x.alive&&x.key!==a.key);
    const radius=r=>enemy.filter(x=>Math.hypot(x.x-target.x,x.y-target.y)<r);
    const stun=(group,t)=>group.forEach(x=>{x.flashUntil=Math.max(x.flashUntil,time+t);x.slowUntil=Math.max(x.slowUntil,time+t+.8)});
    const blast=(group,d)=>group.forEach(x=>{const n=Math.min(d,x.hp-1);x.hp-=n;a.dmg+=n});
    switch(a.agent){
      case 'Sage':case 'Phoenix':return;
      case 'Raze':blast(radius(3.5),85);break;
      case 'Sova':blast(radius(2),65);break;
      case 'Brimstone':blast(radius(3),55);break;
      case 'Tejo':blast(radius(4),45);break;
      case 'Breach':case 'Harbor':stun(radius(5),2.3);break;
      case 'Gekko':case 'Deadlock':stun([target],3.5);break;
      case 'Skye':stun(enemy.slice(0,3),1.4);break;
      case 'Fade':case 'Viper':radius(5).forEach(x=>{x.shield=0;x.aimBonus-=.05});break;
      case 'KAY/O':case 'Vyse':radius(5).forEach(x=>{x.flashDone=x.trapDone=x.dashDone=true;x.smokesLeft=0});break;
      case 'Cypher':agents.filter(x=>x.key===a.key).forEach(x=>x.reactMod-=.12);break;
      case 'Killjoy':stun(radius(6),1.7);break;
      case 'Astra':case 'Omen':stun(radius(3),1.3);break;
      case 'Neon':a.speed*=1.2;a.reactMod-=.1;break;
      case 'Iso':a.shield+=50;break;
      case 'Clove':a.hp=100;a.shield+=25;break;
      case 'Yoru':case 'Waylay':target.flashUntil=time+1.5;break;
    }
    if(events)events.push({e:'ultimate',agent:a.agent,t:time,k:a.key});
  }
  const mt=()=>STATE.match;
  function poolMaps(c=STATE.career){
    const first=['Abyss','Bind','Haven','Lotus','Sunset','Corrode','Summit'];
    const all=first.concat(DB.maps.filter(x=>!first.includes(x)));
    if(!c)return all.slice(0,7);
    const block=['cup2','champions','offseason'].includes(c.phase)?2:['cup1','masters2'].includes(c.phase)?1:0;
    const start=(((c.season-2027)*3+block)*2%all.length+all.length)%all.length;
    return all.concat(all).slice(start,start+7)
  }
  function isBan(m,v){
    const n=v.bans.length+v.picks.length;
    return n<2||(m.m.bo===3&&n>=4);
  }
  function veto(){
    const m=mt(),v=m.veto??={bans:[],picks:[]};
    const pool=poolMaps().filter(x=>!v.bans.includes(x)&&!v.picks.includes(x));
    const banning=isBan(m,v);
    return `<section class="draft"><h3>${L('Harita vetosu','Map veto')} · BO${m.m.bo}</h3><p>Sezonda 3 havuz · 7 aktif harita · Her dönem 2 değişiklik</p>
    <div class="draft-grid">${poolMaps().map((x,i)=>`<button class="${v.bans.includes(x)?'banned':v.picks.includes(x)?'picked':''}" data-act="veto" data-i="${DB.maps.indexOf(x)}" ${pool.includes(x)?'':'disabled'}>${Art.mapImg(x)}<b>${x}</b>${Review.vetoLabel(v,x)}</button>`).join('')}</div>
    <p>${v.picks.length===m.m.bo?v.picks.join(' → '):banning?L('Bir harita yasakla','Ban a map'):L('Bir harita seç','Pick a map')} · ${L('Önce sen, sonra rakip. Son harita karar haritası.','Opponent alternates turns.')}</p>
    <button class="btn small" data-act="resetDraft">${L('Sıfırla','Reset')}</button> <button class="btn small" data-act="autoDraft">${L('Otomatik tamamla','Auto complete')}</button>
    ${controls()}</section>`;
  }
  function pick(i,auto=false){
    const m=mt(),v=m.veto,c=STATE.career;
    const rival=m.m.a===c.userTeamId?m.m.b:m.m.a;
    const pool=()=>poolMaps().filter(x=>!v.bans.includes(x)&&!v.picks.includes(x));
    for(let j=0;j<(auto?11:2)&&pool().length>1;j++){
      const ban=isBan(m,v);
      const pref=c.mapPrefs[j%2?rival:c.userTeamId];
      const x=(!j&&!auto)?DB.maps[i]:pool().sort((a,b)=>(ban?1:-1)*(pref[a]-pref[b]))[0];
      if(!pool().includes(x))return;
      (ban?v.bans:v.picks).push(x);
    }
    if(pool().length===1)v.picks.push(pool()[0]);
  }
  function controls(){
    const m=mt(),live=m.phase==='live';
    return `<div class="coach"><label>${live?L('Sonraki tur','Next round'):L('Açılış','Opening')} <select id="buy">${buys.map(x=>`<option ${m.buy===x?'selected':''}>${x}</option>`).join('')}</select></label>
    <select aria-label="Taktik" id="plan"><option value="plans">Taraf planı</option>${['balanced','aggressive','passive','rush','split','fake','contact','antiEco','retake'].map((x,i)=>`<option value="${x}" ${(m.style||(STATE.career.sidePlans?'plans':STATE.career.tactics?.style))===x?'selected':''}>${L(['Dengeli','Hücum','Kontrollü','Rush','Split','Fake','Sessiz temas','Anti-eco','Retake'][i],x)}</option>`).join('')}</select>
    ${live?`<button class="btn small primary" data-act="order">${L('Uygula','Apply')}</button><button class="btn small" data-act="pause">Ⅱ / ▶</button>`:''}
    <button class="btn small" data-act="sound">♫ ${audioOn?'ON':'OFF'}</button></div>
    <small class="muted">${L('Takım alımı · Yetersiz kredide mevcut silah korunur.','Team buy · Keep current gun if short.') } Ghost 500 · Spectre 1600 · Vandal 2900 · Operator 4700</small>`;
  }
  function read(){
    const m=mt();m.buy=UI.$('buy').value;m.style=UI.$('plan').value;
    return {buy:m.buy,style:m.style};
  }
  function prepare(){
    pick(0,true);mt().orders={[mt().veto.picks[0]]:{0:read()}};tone(330);
  }
  function order(){
    const m=mt(),s=m.live,series=m.res.series;if(m.replay)return UI.toast('Tekrar izlerken taktik değiştirilemez.');
    let i=s.mapIdx,n=s.roundIdx+1;
    if(s.mode==='hold'&&s.next==='round'&&s.roundIdx>0&&!s.pendingRound)n=s.roundIdx;
    if(n>=series.maps[i].rounds.length){i++;n=0}
    if(!series.maps[i])return UI.toast(L('Son tur oynanıyor','Final round underway'));
    const name=series.maps[i].map;
    (m.orders[name]??={})[n]=read();
    m.res.series=Game.simulateMatch(Game.getUserMatch(),true);
    UI.toast(name+' · '+L('Tur ','Round ')+(n+1)+' · '+m.buy+' / '+m.style,true);
  }
  let audioOn=false,ctx;
  function tone(freq,len=.13){
    if(!audioOn||!ctx)return;
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type='triangle';osc.frequency.value=freq;gain.gain.value=.09;
    gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+len);
    osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+len);
  }
  let lastNoise=-1;
  function noise(crowd){
    if(!audioOn||!ctx||(!crowd&&ctx.currentTime-lastNoise<.09))return;
    lastNoise=ctx.currentTime;
    const length=crowd?1.1:.08;
    const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*length),ctx.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.pow(1-i/samples.length,2);
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    filter.type='bandpass';filter.frequency.value=crowd?640:230;gain.gain.value=crowd?.09:.19;
    source.buffer=buffer;source.connect(filter).connect(gain).connect(ctx.destination);source.start();
  }
  function sound(el){
    if(!window.AudioContext)return;
    ctx??=new AudioContext();ctx.resume();audioOn=!audioOn;
    el.textContent='♫ '+(audioOn?'ON':'OFF');tone(550);
  }
  return {contact,noise,equip,settle,deploy,poolMaps,veto,pick,controls,read,prepare,order,tone,sound};
})();
