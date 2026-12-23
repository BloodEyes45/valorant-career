const Exhibition=(()=>{
  const names=['Red Bull Home Ground','Project Blender'];
  const button=(kind,text,id='')=>`<button class="btn small" data-act="showEvent" data-kind="${kind}" data-id="${id}">${text}</button>`;
  function invites(){
    const c=STATE.career;
    const options=c.teams.filter(t=>t.id!==c.userTeamId).sort((a,b)=>a.name.localeCompare(b.name)).map(t=>`<option value="${t.id}">${U.esc(t.name)}</option>`).join('');
    return `<section class="card extra-games"><div class="club-row"><strong>Hazırlık maçı</strong><select id="friendly" class="input">${options}</select>${button('friendly','BO3 oyna')}<small>Hafta ilerlemez · CP ve bütçe değişmez</small></div>
    ${names.map((name,i)=>{
      if(i&&c.week<4)return '';
      const entry=c.invites?.[c.season+'-'+i];
      return `<div class="club-row"><b>${name}</b> ${entry?.done?U.esc(entry.done):entry?.rival?'Final · '+U.esc(Game.team(entry.rival).name)+button('accept','Finali oyna',i):'Dört takımlı davet · 65.000 $ ödül. Katılmak ister misiniz? '+button('accept','Katıl',i)+button('decline','Reddet',i)}</div>`
    }).join('')}</section>`
  }
  function act(d){
    const c=STATE.career,i=+d.id,key=c?.season+'-'+i;
    if(d.kind==='replay'){
      const m=STATE.match;
      if(m.phase!=='result'||!m.res.series.replays?.[0])return;
      m.phase='live';m.replay=true;m.liveStarted=false;m.live=null;UI.render();return
    }
    if(d.kind==='scout')return scout();
    if(d.kind==='slot')return switchSlot(i);
    c.invites??={};
    if(d.kind==='decline'){c.invites[key]={done:'Davet reddedildi'};Office.refresh();return}
    const friendly=d.kind==='friendly';
    const rivals=U.shuffle(c.teams.filter(t=>t.id!==c.userTeamId).map(t=>t.id),U.rng(U.hash(key)));
    const rival=friendly?UI.$('friendly').value:c.invites[key]?.rival||rivals[0];
    STATE.match={phase:'pre',extra:true,key,event:i,other:rivals.slice(1,3),m:{a:c.userTeamId,b:rival,bo:3,comp:friendly?'Hazırlık':names[i]}};
    STATE.view='match';UI.render()
  }
  function finish(c,m,s){
    const mt=STATE.match,won=s.winner===c.userTeamId;
    Object.assign(m,{sa:s.score[0],sb:s.score[1],w:s.winner,played:true});
    if(m.comp==='Hazırlık')return;
    const k=mt.key;
    if(!won)c.invites[k]={done:c.invites[k]?.rival?'İkinci':'Yarı finalde elendi'};
    else if(c.invites[k]?.rival){
      c.invites[k]={done:'Şampiyon'};Office.post(c,65000,m.comp);
      (c.cups??=[]).push({club:c.userTeamId,season:c.season,phase:m.comp})
    }else{
      const [a,b]=mt.other;
      c.invites[k]={rival:Game.simulateMatch({a,b,bo:3,comp:m.comp},false).winner}
    }
  }
  function scout(){
    const c=STATE.career,m=STATE.match.m,id=m.a===c.userTeamId?m.b:m.a;
    const stats=c.scouting?.[id]||{};
    UI.modal(`<h3>${U.esc(Game.team(id).name)} · Rakip raporu</h3>
    <p>Serilerde oynanan haritalar · galibiyet / toplam</p>
    ${DB.maps.map(map=>`<div class="club-row">${map} · ${stats[map]?.won||0}/${stats[map]?.total||0} · tercih ${Math.round(c.mapPrefs[id][map]*1000)}</div>`).join('')}
    <h4>Ajan kullanımı · izlenen maçlar</h4>
    ${Game.lineupFor(id).map(p=>`<div class="club-row">${UI.avatarFor(p)}${U.esc(p.name)} · ${Object.entries(p.mastery||{}).map(([a,n])=>U.esc(a)+' ×'+Number(n)).join(', ')||('Profil · '+(Profiles.preferences(p).join(', ')||'Veri yok'))}</div>`).join('')}
    <button class="btn" data-act="closeModal">Kapat</button>`)
  }
  function track(c,m,s){
    c.scouting??={};
    for(const id of [m.a,m.b]){
      const book=c.scouting[id]??={};
      for(const r of s.maps){
        const x=book[r.map]??={won:0,total:0};
        x.total++;if((r.winner==='A'?m.a:m.b)===id)x.won++;
      }
    }
    if(!s.spatial)return;
    for(const [pid,a] of Object.entries(s.agg)){
      const p=Game.pl(pid);if(!p)continue;
      for(const r of s.maps){
        const agent=s.assignments?.[r.map]?.[pid]||Game.pickAgent(p);
        p.mastery??={};p.mastery[agent]=(p.mastery[agent]||0)+1;
        p.mapsPlayed??={};p.mapsPlayed[r.map]=(p.mapsPlayed[r.map]||0)+1;
      }
      p.progress=(p.progress||0)+Math.round((a.ratingSum/a.maps-1)*25);
      if(Math.abs(p.progress)>=100){p.ovr=U.clamp(p.ovr+Math.sign(p.progress),50,p.pot);p.progress=0}
    }
  }
  function slots(){
    const current=Game.slot();
    return '<div class="slotbar">Kariyer yuvası '+[1,2,3].map(i=>button('slot',(i===current?'✓ ':'')+i+' · '+U.esc(Game.slotLabel(i)),i)).join('')+'</div>'
  }
  function switchSlot(i){
    if(i===Game.slot())return;
    if(STATE.career&&!Game.save())return UI.toast('Mevcut kayıt yazılamadı.',false);
    const prev=Game.slot(),old=STATE.career;
    Game.slot(i);STATE.career=null;Game.reindex();
    if(Game.hasSave()&&!Game.load()){Game.slot(prev);STATE.career=old;Game.reindex();return UI.toast('Yuva açılamadı.',false)}
    STATE.editMap=null;STATE.leagueRegion=null;UI.render()
  }
  return {act,invites,finish,track,slots};
})();
