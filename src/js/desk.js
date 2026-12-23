const Desk=(()=>{
 const roster=c=>c.players.filter(p=>p.teamId===c.userTeamId)
 const reserved=c=>c.players.filter(p=>p.loanOwner===c.userTeamId).length
 function note(c,tr){
   c.news.unshift({tr,en:tr,type:'offer',season:c.season,week:c.week,phase:c.phase})
 }
 function finish(c,force=false){
   if(c.mode!=='manager')return
   for(const p of c.players)if(p.loanOwner&&(force||c.week>=p.returnWeek)){
     Season.transfer(c,p,p.loanOwner,0,'Kiralıktan dönüş')
     p.teamId=p.loanOwner;delete p.wageShare;delete p.loanOwner;delete p.returnWeek
     note(c,p.name+' kiralıktan döndü.')
   }
   for(const j of Object.values(c.staffLoans||{}))if(force||c.week>=j.until){
     c.staff[j.job]=j.id;delete c.staffLoans[j.job];delete c.staffAway[j.id]
     note(c,Office.staff[j.id].name+' teknik ekibe döndü.')
   }
   for(const o of c.inbox)if(o.status==='pending'&&o.deadline!=null&&(force||c.week>=o.deadline))o.status='expired'
 }
 function weekly(c){
   if(c.mode!=='manager')return
   finish(c)
   for(const o of c.inbox)if(o.status==='pending'&&o.type!=='playerOffer'&&(o.coach!=null?!Object.values(c.staff||{}).includes(o.coach):Game.pl(o.pid)?.teamId!==c.userTeamId))o.status='expired'
   const r=U.rng(U.hash(c.userTeamId+'|desk|'+c.season+'|'+c.week))
   const open=c.inbox.filter(o=>o.status==='pending')
   function send(o){
     c.inbox.push({...o,id:'mail'+c.nextId++,status:'pending',season:c.season,week:c.week,deadline:c.week+5})
     note(c,o.name+' · '+(o.type==='request'?o.text:Game.team(o.from).name+' '+(o.loan?'kiralama':'transfer')+' teklifi gönderdi.'))
   }
   if(c.week%4===2){
     const p=roster(c).filter(p=>!open.some(o=>o.pid===p.id&&o.type==='request')).sort((a,b)=>a.energy-b.energy)[0]
     if(!p)return
     const rest=p.energy<70
     send({type:'request',pid:p.id,name:p.name,rest,text:rest?'Yoruldum. Ekstra toparlanma seansı ayarlayabilir miyiz?':'Formumu yükseltmek istiyorum. Bireysel analiz yapabilir miyiz?'})
   }
   if(c.week%2===0)return
   const staff=Object.values(c.staff||{}).map(id=>Office.staff[id]).filter(j=>j&&!j.legacy&&!open.some(o=>o.coach===j.id))
   const coach=c.week%4===3&&staff.length?U.choice(staff,r):null
   const list=roster(c).filter(p=>!open.some(o=>o.pid===p.id&&o.type==='offer'))
   if(!coach&&!list.length)return
   const p=coach||U.choice(list,r),loan=c.week%8>=5
   const clubs=c.teams.filter(t=>t.id!==c.userTeamId&&!/^open(NA|LATAM|APAC)/.test(t.id)&&(coach? !Object.keys(c.staffAway||{}).some(id=>c.staffAway[id]===t.id&&Office.staff[id].job===coach.job):c.players.filter(q=>q.teamId===t.id).length<8))
   if(!clubs.length)return
   const fee=Math.max(1000,Math.round((coach?p.fee:Game.valueFor(p))*(loan?.16:1)*(.9+r()*.35)/1000)*1000)
   send({type:'offer',name:p.name,...(coach?{coach:p.id}:{pid:p.id}),from:U.choice(clubs,r).id,fee,loan,limit:Math.round(fee*(1.07+r()*.24))})
 }
 function respond(c,id,action,amount){
   const o=c.inbox.find(o=>o.id===id&&o.status==='pending')
   if(!o||c.mode!=='manager')return 'Mesaj artık geçerli değil.'
   const j=Office.staff[o.coach],p=Game.pl(o.pid)
   if(j?c.staff?.[j.job]!==j.id:!p||p.teamId!==c.userTeamId){o.status='expired';return 'Teklif artık geçerli değil.'}
   if(o.type==='request'){
     if(action==='yes'){
       if(c.budget<3000)return 'Bütçe yetersiz.'
       Office.post(c,-3000,'Bireysel destek · '+p.name)
       if(o.rest)p.energy=Math.min(100,p.energy+12)
       else p.form=Math.min(100,p.form+6)
       p.morale=Math.min(100,p.morale+5);o.status='accepted'
     }else{p.morale=Math.max(0,p.morale-3);o.status='rejected'}
     return p.name+(action==='yes'?' · Desteğin için teşekkürler!':' · Anladım, biraz hayal kırıklığına uğradım.')
   }
   if(action==='counter'){
     if(o.counter||!Number.isSafeInteger(amount)||amount<=o.fee)return 'Mevcut tekliften yüksek, tam sayı bir tutar gir.'
     const limit=o.limit||Math.round(o.fee*1.15)
     o.counter=amount
     if(amount>limit*1.35){o.status='rejected';return 'Kulüp görüşmeden çekildi.'}
     o.fee=Math.min(amount,limit)
     return amount>limit?'Kulübün son teklifi '+U.money(o.fee):'Karşı teklif kabul edildi. Anlaşmayı onaylayabilirsin.'
   }
   if(action!=='yes')return 'Geçersiz işlem.'
   if(j){
     c.staffAway??={};c.staffLoans??={}
     if(Object.keys(c.staffAway).some(id=>c.staffAway[id]===o.from&&Office.staff[id].job===j.job))return 'Alıcı bu pozisyonu doldurdu.'
     const prev=Office.staff.find(x=>x.team===o.from&&x.job===j.job)
     if(prev&&!o.loan)c.released[prev.id]=true
     c.staffAway[j.id]=o.from;delete c.staff[j.job]
     if(o.loan)c.staffLoans[j.job]={id:j.id,job:j.job,until:c.week+6}
     else{delete c.contracts[j.id];c.released[j.id]=true}
   }else{
     if(roster(c).length<=5)return 'Önce bir yedek al. Kadroda en az 5 oyuncu kalmalı.'
     if(c.players.filter(q=>q.teamId===o.from).length>=8)return 'Alıcı takımın kadrosu dolu.'
     const option=!!UI.$('deal-'+id)?.checked
     Season.transfer(c,p,o.from,o.fee,o.loan?'Kiralama':'Satış')
     if(option)o.fee=Math.round(o.fee*(o.loan?1.15:.9))
     if(o.loan){p.wageShare=option?50:0;p.loanOwner=c.userTeamId;p.returnWeek=c.week+6}
     else{if(option)p.share=15;delete p.release;p.contract=2;p.wage=Game.wageFor(p.ovr,p.age)}
     c.moves[0].fee=o.fee;p.teamId=o.from;Game.fixTactics()
   }
   o.status='accepted'
   for(const x of c.inbox)if(x.status==='pending'&&(j?x.coach===j.id:x.pid===p.id))x.status='expired'
   const label=(o.loan?'Kiralama':'Satış')+' · '+(j||p).name+' → '+Game.team(o.from).name
   Office.post(c,o.fee,label);note(c,label+' · '+U.money(o.fee))
   return label
 }
 function loans(c){
   const rows=[...c.players.filter(p=>p.loanOwner===c.userTeamId).map(p=>[p.name,p.teamId,p.returnWeek]),...Object.values(c.staffLoans||{}).map(j=>[Office.staff[j.id].name,c.staffAway[j.id],j.until])]
   return rows.length?'<section class="card"><h3>Kiralık gönderilenler</h3>'+rows.map(([name,id,end])=>'<p>'+U.esc(name)+' · '+U.esc(Game.team(id).name)+' · '+(end-c.week)+' hafta kaldı</p>').join('')+'<small>En geç sezon sonunda dönerler. Kadro yerleri ayrıldı.</small></section>':''
 }
 function row(o){
   const c=STATE.career
   const button=(act,label)=>'<button class="btn small" data-act="'+act+'" data-id="'+U.esc(o.id)+'">'+label+'</button>'
   const request=o.type==='request',p=Office.staff[o.coach]||Game.pl(o.pid)
   if(!p)return ''
   return '<article class="card"><b>'+U.esc(p.name)+'</b> · '+(request?'Oyuncu mesajı':o.coach!=null?'Teknik ekip':'Oyuncu')+
    '<p>'+(request?U.esc(o.text):U.esc(Game.team(o.from).name)+' · '+(o.loan?'6 hafta kiralık (en geç sezon sonu)':'Transfer')+' · '+U.money(o.fee))+'</p>'+
    (o.deadline?'<small>'+ (o.deadline-c.week)+' hafta kaldı</small>':'')+
    (!request&&o.coach==null?'<p>'+((p.morale<60||Season.trait(p,'loyalty')<40)?'Ayrılığa sıcak bakıyor.':'Takımda kalmaya istekli.')+'</p><label><input type="checkbox" id="deal-'+U.esc(o.id)+'">'+(o.loan?'Maaşın %50’sini öde · %15 fazla gelir':'%10 indirim · sonraki satıştan %15 pay')+'</label><div class="btn-row"><button class="btn small" data-act="season" data-id="talk-'+U.esc(p.id)+'">Görüş</button><button class="btn small" data-act="openRenew" data-pid="'+U.esc(p.id)+'">Yeni sözleşme</button></div>':'')+
    (!request&&!o.counter?'<input class="input" id="price-'+U.esc(o.id)+'" type="number" aria-label="Karşı teklif" value="'+Math.ceil(o.fee*1.1)+'">'+button('counterBid','Karşı teklif gönder'):'')+
    '<div class="btn-row">'+button('acceptOffer',request?'Destekle · $3K · +5 moral · '+(o.rest?'+12 enerji':'+6 form'):'Kabul et')+
    button(request?'declineRequest':'rejectOffer',request?'Şimdi olmaz · −3 moral':'Reddet')+'</div></article>'
 }
 return {loans,weekly,finish,respond,reserved,row}
})()
