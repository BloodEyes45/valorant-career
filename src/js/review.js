const Review=(()=>{
  function energy(tr,played){
    return ({light:8,normal:-4,hard:-14}[tr.intensity]??-4)+(tr.focus==='rest'?8:0)-(played?18:0);
  }
  function note(tr){
    const fmt=n=>n>0?'+'+n:String(n);
    return L('Haftalık enerji · Oynamayan ','Weekly energy · Idle ')+fmt(energy(tr,false))+
      L(' · Oynayan ',' · Played ')+fmt(energy(tr,true))+L(' (maç −18 dahil). Sınırlar 8–100.',' (includes −18 for playing). Limits 8–100.');
  }
  function fee(p){return p.teamId?Math.min(p.release||Infinity,Math.round(Game.valueFor(p)*(Game.isKeyPlayer(p)?1.35:.9)/5000)*5000):0}
  function reason(p){
    if(!p.teamId)return L('Serbest oyuncu, bonservis yok.','Free agent. No transfer fee.');
    return L('Piyasa değeri ','Market value ')+U.money(Game.valueFor(p))+' · '+
      (Game.isKeyPlayer(p)?L('Kilit oyuncu +%35','Key player +35%'):L('Standart talep −%10','Standard ask −10%'))+
      L(' · En yakın 5.000 $’a yuvarlanır.',' · Rounded to $5,000.');
  }
  const rep=p=>['Meridian','Orbit','Northstar'][U.hash(p.id)%3]
  function send(pid,fee,wage,years,bonus,swap='',pre=false){
    const c=STATE.career,p=Game.pl(pid);
    if(!p||p.pre||p.loanOwner)return {ok:false,msg:'Oyuncu için görüşme yapılamıyor.'}
    if(p.teamId&&!pre&&!Season.windowOpen(c))return {ok:false,msg:'Transfer dönemi kapalı. Serbest oyuncularla görüşebilirsin.'};
    if(!p||p.teamId===c.userTeamId||![fee,wage,years,bonus].every(Number.isSafeInteger)||fee<0||wage<1000||years<1||years>3||bonus<0||bonus>5000)
      return {ok:false,msg:L('Teklif tutarlarını kontrol et.','Check the offer amounts.')};
    if(pre){
      if(swap||!p.teamId||p.contract!==1||p.age>=33||c.phase==='offseason'||p.teamId===c.userTeamId)return {ok:false,msg:'Ön anlaşma yapılamıyor.'}
      if(c.players.filter(a=>a.teamId===c.userTeamId).length+Desk.reserved(c)>=8)return {ok:false,msg:'Kadron dolu.'}
      const need=Math.ceil(Game.wageFor(p.ovr,p.age)*(1+Season.trait(p,'loyalty')*.002)/100)*100
      if(wage<need||wage*2>c.budget)return {ok:false,msg:'Beklenen aylık ücret '+U.money(need)+' · İmza primi iki maaş.'}
      Office.post(c,-wage*2,'Ön anlaşma · '+p.name)
      p.pre={to:c.userTeamId,wage,years,bonus}
      c.talks=(c.talks||[]).filter(t=>t.pid!==pid)
      Game.save();return {ok:true,msg:'Sezon sonunda kadroya katılacak.'}
    }
    if(swap&&Game.pl(swap)?.teamId!==c.userTeamId)return {ok:false,msg:'Takas oyuncusu uygun değil.'}
    if(Math.ceil((fee-(swap?Game.valueFor(Game.pl(swap))*.8:0))*.55)>c.budget&&fee>0)return {ok:false,msg:L('Bütçe yetersiz.','Insufficient funds.')};
    const talks=c.talks??=[];
    const prior=talks.find(x=>x.pid===pid);
    if(prior&&!ready(prior))return {ok:false,msg:L('Yanıt bekleniyor.','Awaiting a reply.')};
    c.talks=talks.filter(x=>x.pid!==pid);
    c.talks.push({pid,swap,from:p.teamId,fee,wage,years,bonus,week:c.week,year:c.season});
    Game.save();
    return {ok:true,msg:L('Teklif gönderildi. Yanıtı Transferler sekmesinden takip et.','Offer sent. Track it under Transfers.')};
  }
  function ready(d){
    const c=STATE.career;
    return c.season!==d.year||c.week>d.week||c.phase==='offseason';
  }
  function terms(d,p){
    const credit=d.swap&&Game.pl(d.swap)?.teamId===STATE.career.userTeamId?Math.floor(Game.valueFor(Game.pl(d.swap))*.8):0
    const ask=fee(p),expected=Math.round(Game.wageFor(p.ovr,p.age)*(p.teamId?1.05:1)/100)*100;
    const salary=d.wage+Math.round(d.bonus*.6)<Math.round(expected*.92/100)*100;
    return {fee:Math.max(0,Math.max(ask,d.fee)-credit),wage:salary?expected:d.wage,why:[
      ask>d.fee?L('Kulübün bonservis talebi daha yüksek.','The club wants a higher fee.'):'',
      salary?L('Oyuncu maaş ve prim toplamını düşük buldu.','The player wants better pay.'):''
    ].filter(Boolean).join(' ')};
  }
  function talks(){
    const c=STATE.career;
    return (c.dues||[]).map(d=>'<p class="card">'+U.esc(d.name)+' · '+U.money(d.balance)+' kalan borç · '+d.left+' taksit</p>').join('')+(c.talks||[]).map((d,i)=>{
      const p=Game.pl(d.pid),valid=p&&p.teamId===d.from,done=ready(d),t=valid&&terms(d,p);
      const status=!valid?L('Oyuncu artık uygun değil','Unavailable'):!done?L('Yanıt gelecek hafta','Reply next week'):t.why?L('Karşı teklif','Counteroffer'):L('Anlaşmaya hazır','Ready to sign');
      return `<div class="card negotiation"><b>${U.esc(p?.name||d.pid)} · ${status}</b>
        <p>${L('Teklifin','Your bid')} · ${U.money(d.fee)} + ${U.money(d.wage)}/${L('ay','mo')} · ${Number(d.years)} ${L('yıl','yr')} · ${L('Prim','Bonus')} ${U.money(d.bonus)}</p>
        ${valid&&done?`<p>${t.why} ${d.swap?'Takas · '+U.esc(Game.pl(d.swap)?.name||'Geçersiz'):''}</p>${t.fee?`<label><input id="finance-${i}" type="checkbox"> %55 peşin, kalan tutar %6 farkla 6 hafta</label>`:""}<button class="btn primary small" data-act="signDeal" data-i="${i}">${L('İmzala','Sign')} · ${U.money(t.fee)} + ${U.money(t.wage)}/${L('ay','mo')}</button>
        <button class="btn small" data-act="openOffer" data-pid="${U.esc(p.id)}">${L('Teklifi değiştir','Revise')}</button>`:''}
        <button class="btn small" data-act="dropDeal" data-i="${i}">${L('Geri çek','Withdraw')}</button></div>`;
    }).join('');
  }
  function resolve(i,sign){
    const c=STATE.career,d=c.talks?.[i];if(!d)return;
    if(sign){
      const p=Game.pl(d.pid);if(!ready(d)||!p||p.teamId!==d.from)return;
      const t=terms(d,p),out=Game.makeOffer(d.pid,t.fee,t.wage,d.years,d.bonus,!!UI.$("finance-"+i)?.checked,d.swap);
      UI.toast(out.msg,out.ok);if(!out.ok)return;
    }
    c.talks.splice(i,1);Game.save();UI.render();
  }
  function snapshot(s){
    return Object.entries(s.agg).map(([id,a])=>{
      const p=Game.pl(id),avg=k=>Math.round(a[k]/a.maps);
      return {name:p.name,team:p.teamId,role:p.role,mvp:id===s.mvp,stats:[a.k,a.d,a.a,a.fk,avg('acsSum'),avg('adrSum'),avg('hsSum'),(a.ratingSum/a.maps).toFixed(2)]};
    }).sort((a,b)=>b.stats[7]-a.stats[7]);
  }
  function report(i){
    const r=STATE.career.journal[i];
    const tables=[r.club,r.rival].map(id=>`<h4>${U.esc(Game.team(id).name)}</h4><div class="table-wrap"><table class="table">
      <thead><tr><th>${L('Oyuncu','Player')}</th><th>${L('Rol','Role')}</th><th>K</th><th>D</th><th>A</th><th>FK</th><th>ACS</th><th>ADR</th><th>HS%</th><th>${L('Reyting','Rating')}</th></tr></thead>
      <tbody>${r.box.filter(p=>p.team===id).map(p=>`<tr><td>${U.esc(p.name)} ${p.mvp?'★ MVP':''}</td><td>${U.esc(roleName(p.role))}</td>${p.stats.map(v=>'<td>'+U.esc(String(v))+'</td>').join('')}</tr>`).join('')}</tbody></table></div>`).join('');
    const log=Object.entries(r.orders||{}).flatMap(([map,orders])=>Object.entries(orders).map(([n,d])=>U.esc(map)+" · T"+(+n+1)+" · "+U.esc(d.style)+" / "+U.esc(d.buy))).join("<br>");
    UI.modal(`<section class="archive"><button class="btn small" data-act="closeModal">${L('Kapat','Close')}</button><h3>${Number(r.season)} · ${U.esc(Game.compLabel(r.comp,r.season))} · ${U.esc(r.score)}</h3>${tables}<h4>Tur emirleri</h4>${log}</section>`);
  }
  function vetoLabel(v,map){
    const m=STATE.match.m,u=STATE.career.userTeamId,ban=v.bans.includes(map);
    const n=ban?v.bans.indexOf(map):v.picks.indexOf(map);
    if(n<0)return '';
    const who=Game.team(n%2?(m.a===u?m.b:m.a):u).tag;
    return '<small>'+(ban?(n<2?n+1:n+3):(n===m.bo-1?7:n+3))+' · '+(!ban&&n===m.bo-1?L('Karar','Decider'):U.esc(who)+' '+(ban?L('yasak','ban'):L('seçim','pick')))+'</small>';
  }
  function log(){
    const side=UI.$('lv-feed').parentElement;
    side.classList.toggle('expanded');
    const btn=UI.$('logToggle');
    btn.setAttribute('aria-expanded',String(side.classList.contains('expanded')));
    btn.textContent=side.classList.contains('expanded')?L('Küçült','Collapse'):L('Günlük','Log');
    UI.$('lv-feed').scrollTop=UI.$('lv-feed').scrollHeight;
  }
  return {rep,energy,note,fee,reason,send,talks,ready,resolve,snapshot,report,vetoLabel,log};
})();
