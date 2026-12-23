const Club=(()=>{
  const sponsors=[['Logitech G',95000,0,0],['HyperX',25000,18000,1250],['Red Bull',0,29000,1800],['Razer',110000,9000,2500],['Samsung Odyssey',165000,14000,3900],['Mercedes-Benz',260000,21000,6000]];
  function sponsorBadge(i){
    const name=sponsors[i][0];
    return '<span class="sponsor-mark brand-'+i+'"><b>'+name+'</b><img class="profile-art" alt="'+name+'" src="assets/sponsors/'+i+'.png" data-remote="'+sponsorLogos[i]+'" referrerpolicy="no-referrer"></span>'
  }
  const colors=['#ed425a','#31d7bf','#f1ae39','#796afe','#d6e6fa'];
  const key=(a,b)=>[a.id,b.id].sort().join('|');
  const bond=(c,a,b)=>c.links?.[key(a,b)]??50;
  function chemistry(c,line){
    const values=line.flatMap((a,i)=>line.slice(i+1).map(b=>bond(c,a,b)));
    return Math.round(values.reduce((a,b)=>a+b,0)/(values.length||1));
  }
  function skills(p){
    return ['Aim','IQ','Refleks'].map(k=>Season.skill(p,k));
  }
  function boost(c,...lines){
    const res={};
    for(const line of lines){
      const synergy=chemistry(c,line);
      for(const p of line){
        const [aim,iq,ref]=skills(p);
        const mentality=Season.trait(p,['champions','masters1','masters2'].includes(c.phase)?'big':'competitive')
        res[p.id]=(p.injury?-.065:0)+(mentality-50)*.00022+((p.trust??60)-60)*.00035+(Season.skill(p,'Nişangâh')+Season.skill(p,'Takım oyunu')-2*p.ovr)*.001+(p.teamId===c.userTeamId?(.002*Season.lv(c,0)+.003*Season.lv(c,2)+[.045,0,-.035,-.055][c.hard??1]):0)+.0008*(Season.skill(p,'Pozisyon')+Season.skill(p,'İstikrar')-2*p.ovr)+Office.boost(c,p)+(synergy-50)*.0009+(aim*2+iq+ref-4*p.ovr)*.001+(p.energy-75)*.0005+(p.morale-70)*.0004;
      }
    }
    return res;
  }
  function result(c,s){
    Season.result(c);
    const won=s.winner===c.userTeamId;
    const line=Game.lineupFor(c.userTeamId);
    const r=c.records??={wins:0,streak:0,best:0,kills:0,fans:1000};
    const pay=c.partner?.year===c.season&&c.partner.team===c.userTeamId?sponsors[c.partner.id][2]:0;
    r.streak=won?r.streak+1:0;r.best=Math.max(r.best,r.streak);
    r.fans=Math.max(0,r.fans+(won?350+50*r.streak:-120));
    if(won){
      r.wins++;
      if(c.mode==='manager'){Office.post(c,pay,'Sponsor primi');Office.post(c,-line.reduce((n,p)=>n+(p.winBonus||0),0),'Galibiyet primi')}
    }
    c.links??={};
    line.forEach((a,i)=>{
      const kills=s.agg[a.id]?.k||0;
      if(!won)a.morale=Math.max(0,a.morale-Math.floor(Season.trait(a,'tilt')/20));
      if(kills>r.kills){r.kills=kills;r.star=a.name}
      for(const b of line.slice(i+1))c.links[key(a,b)]=U.clamp(bond(c,a,b)+(won?4:-2),0,100);
    });
    const player=Game.pl(s.mvp);
    (c.posts??=[]).unshift({won,mvp:player?.name||'',year:c.season,score:(s.teamA===c.userTeamId?s.score:s.score.slice().reverse()).join('–'),tag:Game.team(c.userTeamId).tag,serial:c.week});
    c.posts.length=Math.min(16,c.posts.length);
    const leader=Game.pl(c.tactics?.igl)||line[0]
    if(leader){
      const tr='@'+leader.name+' · '+(won?'Takımın iletişimi bugün çok iyiydi. Desteğiniz için teşekkürler!':'Son haritayı tekrar inceleyeceğiz. Daha iyi döneceğiz.')
      c.news.unshift({tr,en:tr,week:c.week,phase:c.phase,season:c.season,type:'info'})
      const low=line.slice().sort((a,b)=>a.form-b.form)[0]
      if(!won&&low.form<60){
        const comment='Tribün · '+low.name+' son haftalarda zorlanıyor. Rotasyon zamanı mı?'
        c.news.unshift({tr:comment,en:comment,week:c.week,phase:c.phase,season:c.season,type:'info'})
      }
    }
  }
  function week(c){
    for(const p of c.academy||[]){
      p.xp+=18;
      if(p.xp>=100){p.ovr=Math.min(p.pot,p.ovr+1);p.xp-=100}
    }
  }
  function junior(c,role){
    const n=c.nextId++,h=U.hash(c.season+' talent '+n);
    return {id:'junior'+n,teamId:null,name:['Nox','Vega','Rune','Lynx','Koi','Flux'][h%6]+n,role:role||['duelist','sentinel','initiator','controller','flex'][h%5],country:'TR',age:16+h%3,ovr:61+h%11,pot:Math.min(99,79+(h>>>8)%19+Season.lv(c,4)),hs:30,form:60,morale:75,energy:90,xp:0,wage:5000,contract:3,youth:true};
  }
  function button(action,id,label){
    return `<button class="btn small" data-act="clubAction" data-kind="${action}" data-id="${U.esc(String(id))}">${label}</button>`;
  }
  function act(d){
    const c=STATE.career,k=d.kind,i=+d.id;
    const roster=c.players.filter(p=>p.teamId===c.userTeamId);
    const fail=()=>UI.toast(L('Bütçe veya kadro sınırını kontrol et.','Check budget or roster capacity.'),false);
    if(k==='profile'){
      const p=Game.pl(d.id);if(!p)return;
      const s=c.playerStats[p.id]||{};
      return UI.modal(`<div class="club-heading">${UI.avatarFor(p,'big')}<div><h2>${U.esc(p.name)} · ${p.ovr}</h2>${p.age} · ${UI.roleTag(p.role)} · ${U.esc(UI.agentFor(p))}</div></div>
      ${[...skills(p),p.pot,p.energy,p.morale,p.form].map((v,j)=>`<p>${['Aim',L('Oyun zekâsı','Game IQ'),L('Refleks','Reflex'),L('Potansiyel','Potential'),L('Enerji','Energy'),L('Moral','Morale'),L('Form','Form')][j]} ${UI.bar(v,'')}</p>`).join('')}
      ${Season.profile(p)}<p>K/D/A · ${s.k||0}/${s.d||0}/${s.a||0} · ACS ${Math.round((s.acsSum||0)/(s.maps||1))}</p>
      <p>${U.money(p.wage)} / ${L('ay','month')} · ${p.contract} ${L('yıl','years')} · ${L('Galibiyet primi','Win bonus')} ${U.money(p.winBonus||0)}</p>
      <p>Harita deneyimi · ${Object.entries(p.mapsPlayed||{}).map(([k,n])=>U.esc(k)+' ×'+Number(n)).join(', ')||'—'}</p>
      <p>Ajan deneyimi · ${Object.entries(p.mastery||{}).map(([k,n])=>U.esc(k)+' ×'+Number(n)).join(', ')||'—'}</p>
      <h4>${L('Oyuncu uyumu','Relationships')}</h4>${roster.filter(a=>a.id!==p.id).map(a=>`<p>${U.esc(a.name)} · ${bond(c,p,a)}/100</p>`).join('')}
      <button class="btn" data-act="closeModal">${L('Kapat','Close')}</button>`);
    }
    if(c.mode!=='manager')return;
    if(k==='scout'){
      if(c.budget<15000||(c.academy||[]).length>=5)return fail();
      Office.post(c,-15000,'Yetenek keşfi');(c.academy??=[]).push(junior(c));
    }else if(k==='promote'||k==='release'){
      const player=c.academy?.[i];if(!player)return;
      if(k==='promote'){
        if(roster.length+Desk.reserved(c)>=8)return fail();
        player.teamId=c.userTeamId;c.players.push(player);Game.reindex();Game.fixTactics();
      }
      c.academy.splice(i,1);
    }else if(k==='partner'){
      if(c.partner?.year===c.season||!sponsors[i])return;
      const [brand,,,need]=sponsors[i],fans=c.records?.fans??1000;
      if(fans<need){
        c.denied={id:i,year:c.season};Office.refresh();
        return UI.toast(brand+' başvuruyu reddetti. '+(need-fans)+' takipçi daha gerekiyor.',false)
      }
      delete c.denied;c.partner={year:c.season,team:c.userTeamId,id:i};Office.post(c,sponsors[i][1],'Sponsor imzası');
    }else if(k==='kit')c.kit=i;
    else if(k==='stripe')c.stripe=!c.stripe;
    else if(k==='camp'){
      if(c.budget<12000)return UI.toast('Kamp için 12.000 $ gerekiyor.',false);if(chemistry(c,Game.lineupFor(c.userTeamId))>=100)return UI.toast('Uyum zaten 100.',false);
      const city=['İstanbul','Berlin','Seul'][i]||'İstanbul',fee=[12000,22000,32000][i]||12000;
      if(c.budget<fee)return fail();
      Office.post(c,-fee,'Takım kampı · '+city);if(i===1)for(const p of roster)p.form=Math.min(100,p.form+3);if(i===2)for(const p of roster)p.xp=(p.xp||0)+8;c.camp=c.season+'-'+c.week;c.links??={};
      roster.forEach((a,j)=>roster.slice(j+1).forEach(b=>c.links[key(a,b)]=Math.min(100,bond(c,a,b)+6)));
    }
    Office.refresh();
  }
  function kit(c){
    const partner=c.partner?.year===c.season?sponsors[c.partner.id]?.[0]:'';
    return `<div class="jersey ${c.stripe?'striped':''}" style="--cloth:${colors[c.kit]||colors[0]}">${UI.crest(Game.team(c.userTeamId))}<strong>${partner?sponsorBadge(c.partner.id):U.esc(Game.team(c.userTeamId).tag)}</strong></div>`;
  }
  function reaction(p){
    const lines=p.won?[
      L('Bu tempoyu finale kadar koruyalım!','Keep this pace through the finals!'),
      L('Son haritayı tekrar izlemem lazım.','I need to watch that last map again.'),
      L('Tribünde sesimiz kalmadı!','We lost our voices in the stands!')]:[
      L('Bir sonraki seride geri döneriz.','We bounce back next series.'),
      L('Antrenmanda hangi haritaya odaklanacağız?','Which map do we practice next?'),
      L('Skor ne olursa olsun buradayız.','Here for the team no matter the score.')];
    return lines[Number(p.serial)%lines.length];
  }
  function html(){
    const c=STATE.career,manager=c.mode==='manager',r=c.records||{};
    const roster=c.players.filter(p=>p.teamId===c.userTeamId);
    const signed=c.partner?.year===c.season;
    return `<div class="club-grid">
      <section class="card"><div class="eyebrow">${L('TAKIM UYUMU','CHEMISTRY')} · ${chemistry(c,Game.lineupFor(c.userTeamId))}/100</div>
      <h2>${L('Oyuncu profilleri','Player profiles')}</h2>
      ${roster.map(p=>`<div class="club-row">${UI.avatarFor(p)}${button('profile',p.id,U.esc(p.name))} ${UI.roleTag(p.role)} ${UI.ovrBadge(p.ovr)}</div>`).join('')}
      ${manager?'<h4>Bootcamp · +6 uyum</h4><div class="btn-row">'+button('camp',0,'İstanbul · $12K')+button('camp',1,'Berlin · +3 form · $22K')+button('camp',2,'Seul · +8 XP · $32K')+'</div>':''}</section>
      ${manager?`<section class="card"><h3>${L('Forma ve sponsor','Kit & sponsor')}</h3>${kit(c)}
      <div class="coach">${colors.map((color,i)=>button('kit',i,`<span style="color:${color}">●</span>`)).join('')}${button('stripe',0,L('Çizgiler','Stripes'))}</div>
      <p>${L('Sezonluk anlaşma · peşin + seri galibiyeti başına','Season deal · upfront + per series won')}</p>
      <p>Simülasyon · ${c.records?.fans??1000} takipçi · İmza + seri galibiyeti primi</p>${sponsors.map(([name,cash,win,need],i)=>signed&&i!==c.partner.id?'':`<div class="club-row">${sponsorBadge(i)} ${name} · ${U.money(cash)} + ${U.money(win)} ${signed?'Başvuru kabul edildi ✓':(need+' takipçi · '+(c.denied?.id===i&&c.denied.year===c.season?'Reddedildi · ':'')+button('partner',i,L('Sponsorluğa başvur','Apply')))}</div>`).join('')}</section>
      <section class="card"><h3>${L('Akademi','Academy')} · ${c.academy?.length||0}/5</h3>
      <p>${L('Gençler haftada 18 XP alır. 100 XP bir genel puan kazandırır.','Prospects gain 18 XP per week. Every 100 XP adds one rating point.')}</p>
      ${button('scout',0,L('Yetenek araştır · 15.000 $','Scout · $15,000'))}
      ${(c.academy||[]).map((p,i)=>`<div class="club-row">${U.esc(p.name)} · ${p.age} · ${UI.roleTag(p.role)} ${p.ovr}/${p.pot} · ${p.xp} XP ${button('promote',i,L('A takıma al','Promote'))}${button('release',i,L('Bırak','Release'))}</div>`).join('')}</section>`:''}
      <section class="card"><h3>🏆 ${L('Kupa müzesi','Trophy room')} · ${c.cups?.length||0}</h3>
      ${(c.cups||[]).map(t=>`<p class="pos">${Number(t.season)} · ${U.esc(Game.compLabel(t.phase))} · ${U.esc(Game.team(t.club).tag)}</p>`).join('')}
      <p>${L('Galibiyet','Wins')} · ${r.wins||0}</p><p>${L('En uzun galibiyet serisi','Best streak')} · ${r.best||0}</p>
      <p>${L('Seride en çok skor','Most kills in a series')} · ${r.kills||0} ${U.esc(r.star||'')}</p></section>
      <section class="card"><h3>${L('Tribün','Fan feed')} · ${r.fans??1000} ${L('takipçi','followers')}</h3>
      ${(c.posts||[]).map(p=>`<div class="fan"><b>@${U.esc(p.tag)}_fan${Number(p.serial)} · ${U.esc(p.score)}</b>
      <p>${reaction(p)} MVP · ${U.esc(p.mvp)}</p></div>`).join('')||L('İlk maçtan sonra yorumlar burada.','Comments appear after your first match.')}</section></div>`;
  }
  return {html,act,week,result,boost,junior,kit};
})();
UI.tabFns.club=Club.html;
