const Season=(()=>{
 const key='vc-notes-30-preview',C=()=>STATE.career,esc=U.esc
 const facilities=['Gaming House','Antrenman merkezi','Analiz odası','Spor psikoloğu','Scout ekibi','Akademi','İçerik stüdyosu','Sağlık merkezi']
 const effects=['Takım uyumu','Antrenman XP','Maç hazırlığı','Moral','Yetenek keşfi','Genç gelişimi','Haftalık gelir','Enerji']
 const lv=(c,i)=>c.campus?.[i]||0
 const btn=(id,t)=>'<button class="btn small" data-act="season" data-id="'+esc(String(id))+'">'+t+'</button>'
 const trait=(p,k)=>U.hash(p.id+'@'+k)%101
 const skill=(p,k)=>{
   const sample={Aim:98,Refleks:96,Nişangâh:97,IQ:92,Pozisyon:94,Clutch:95,'Takım oyunu':87,Yetenek:90,Baskı:96,İstikrar:93,Liderlik:78}
   if(p.name==='aspas'&&sample[k])return U.clamp(sample[k]+p.ovr-94,30,99)
   const focus={duelist:['Aim','Refleks'],controller:['IQ','Pozisyon'],sentinel:['Pozisyon','Clutch'],initiator:['Yetenek','Takım oyunu'],flex:['Adaptasyon','İstikrar']}
   return U.clamp(p.ovr+U.hash(p.id+'#'+k)%17-8+(focus[p.role]?.includes(k)?4:0),30,99)
 }
 const windowOpen=c=>c.phase==='offseason'||c.week<4||['cup1','cup2'].includes(c.phase)&&c.round<3
 const stamp=c=>c.season+'-'+c.week
 function transfer(c,p,to,fee,kind){
   const row={date:date(c),name:p.name,from:Game.team(p.teamId)?.name||'Serbest',to:Game.team(to)?.name||'Serbest',fee,kind}
   const log=c.moves??=[];log.unshift(row);log.length=Math.min(log.length,120)
   if(p.share&&p.teamId!==c.userTeamId&&to!==c.userTeamId&&fee>0){
     Office.post(c,Math.floor(fee*p.share/100),'Sonraki satış · '+p.name)
   }
   delete p.share
 }
 const periods={kickoff:[0,14,1,7],masters1:[1,20,2,7],cup1:[2,14,4,27],masters2:[5,5,5,20],cup2:[5,26,8,7],champions:[8,16,9,10],offseason:[9,11,11,30]}
 function timeSlot(c){
   const [m,d,n,e]=periods[c.phase]||periods.offseason
   const start=Date.UTC(c.season,m,d),end=Date.UTC(c.season,n,e)
   const span=Math.floor((end-start)/86400000)
   const step=['cup1','cup2'].includes(c.phase)?4:['masters1','masters2'].includes(c.phase)?2:1
   const offset=Math.min(span,(c.phase==='offseason'?0:Math.max(0,c.week-(c.phaseStart??(c.week-c.round))))*step)
   return {start:start+offset*86400000,days:Math.min(span-offset,step-1)}
 }
 const date=c=>new Date(timeSlot(c).start+Math.min(c.day||0,timeSlot(c).days)*86400000).toLocaleDateString('tr-TR',{timeZone:'UTC'})
 const schedule=c=>Object.entries(periods).slice(0,6).map(([ph,[m,d,n,e]])=>'<p>'+(c.phase===ph?'▶ ':c.events[ph]?'✓ ':'○ ')+Game.compLabel(ph)+' · '+d+'.'+(m+1)+' – '+e+'.'+(n+1)+' · +'+(Tour.WIN_PTS[ph]||0)+' CP / galibiyet</p>').join('')
 function draw(c){
   return (c.weekMatches||[]).map((m,i)=>'<div class="club-row pairing" style="animation-delay:'+i*65+'ms">'+esc(Game.team(m.a).name)+' <b>BO'+m.bo+'</b> '+esc(Game.team(m.b).name)+'</div>').join('')
 }
 const notes=[
 ['Fotoğraflar','Yerel oyuncu görselleri ve eksik portreler için fotoğraf seçimi.'],
 ['Maç motoru','Spike sonrası savunma, ses yönü, kısa yan adımlar ve sis içindeki temaslar güncellendi.'],
 ['Harita atölyesi','Corrode ve Summit şemaları, duvar çizimi, özel kasa, kapı, halat, portal ve kurulum alanı ekle.'],
 ['Oyuncu profili','Pozisyon, baskı, liderlik ve istikrar dahil yeni gözlem puanları.'],
 ['Transfer','Transfer dönemleri, satış payı, maaş paylaşımı ve işlem geçmişi.'],
 ['Takım iletişimi','IGL talebini yanıtla. Verdiğin sözler oyuncunun güvenini etkiler.'],
 ['Turnuva','Sezon takvimi, dünya sıralaması ve kupa kayıtları.'],
 ['Analiz','Oyuncu seç, görüşü aç, KAST, ekonomi ve iki ayrı ısı haritasını incele.'],
 ['Tesisler','Sekiz tesiste on seviye ve haftalık etkiler.'],
 ['Kulüp dünyası','Diğer kulüplerin transferleri ve maç sonrası basın açıklamaları.'],
 ['Arayüz','Yeni ana menü, okunmadı bildirimi ve renk seçenekleri.'],
 ['Kariyer','Yeni kulüp kur, iş teklifi seç, zorluğu ayarla ve emeklileri incele.']]
 function home(){
   let fresh=true
   try{fresh=!localStorage.getItem(key)}catch{}
   return '<div class="release">'+btn('notes',(fresh?'<i></i> YENİ · ':'')+'Güncelleme notları  /  3.0 Beta')+btn('theme','◐ Tema')+'<button class="btn small" data-act="workshop">Harita atölyesi ↗</button></div>'
 }
 function profile(p){
   return '<div class="metrics">'+['Nişangâh','Pozisyon','Baskı','Liderlik','İstikrar','Clutch','Takım oyunu','Yetenek','Adaptasyon'].map(k=>'<span>'+k+' <b>'+skill(p,k)+'</b></span>').join('')+'</div>'+
   (p.release?'<p>Serbest kalma · '+U.money(p.release)+'</p>':'')+
   (p.recent?.length?'<small>Son '+p.recent.length+' seri · Reyting</small><div class="trend">'+p.recent.map(n=>'<i title="'+Number(n)+'" style="height:'+U.clamp(Number(n)*50,1,100)+'%"></i>').join('')+'</div>':'')+
   btn('pic-'+p.id,'Fotoğraf seç')+btn('clear-'+p.id,'Varsayılan görsel')+(C().mode==='manager'&&p.teamId===C().userTeamId?btn('talk-'+p.id,'Görüş')+btn('promise-'+p.id,'İlk beş sözü ver')+'<p>Güven '+(p.trust??60)+' / 100 · '+esc(p.injury?.name||'Sağlıklı')+'</p>':'')
 }
 function post(c,t){c.news.unshift({tr:t,en:t,type:'info',season:c.season,week:c.week,phase:c.phase});c.news.length=Math.min(c.news.length,80)}
 function weekly(c){
   if(c.mode!=='manager')return
   for(const p of c.players.filter(p=>p.teamId===c.userTeamId)){
     p.energy=Math.min(100,p.energy+lv(c,7));p.morale=Math.min(100,p.morale+lv(c,3));p.xp=(p.xp||0)+lv(c,1)
   }
   for(const p of c.academy||[])p.xp+=lv(c,5)
   if(lv(c,6))Office.post(c,1500*lv(c,6),'İçerik geliri')
   for(const d of c.dues||[])if(d.left){
      const cost=Math.ceil(d.balance/d.left);Office.post(c,-cost,'Taksit · '+d.name);d.left--;d.balance-=cost
   }
   c.dues=(c.dues||[]).filter(d=>d.left)
   for(const p of c.players.filter(a=>a.teamId===c.userTeamId)){
      if(p.injury&&--p.injury.left<=0)delete p.injury
      if(!p.injury&&p.energy<40&&U.hash(stamp(c)+p.id)%100<12-lv(c,7)){
        p.injury={name:['Bilek zorlanması','Hastalık','Tükenmişlik'][U.hash(p.id+c.week)%3],left:2}
        post(c,p.name+' · '+p.injury.name+' nedeniyle iki hafta düşük performans.')
      }
      if(!c.tactics.lineup.includes(p.id)&&trait(p,'bench')<45)p.morale=Math.max(0,p.morale-2)
      p.xp+=(trait(p,'work')>=70?2:0)
      if(p.followUp&&p.followUp!==stamp(c)){p.trust=Math.max(0,(p.trust??60)-6);delete p.followUp;post(c,p.name+' · Görüşmemizi unutmana üzüldüm.')}
    }
    if(c.week%5===0){
     const r=U.rng(U.hash('market'+c.season+'-'+c.week))
     const clubs=c.teams.filter(t=>t.id!==c.userTeamId&&!t.id.startsWith('open'))
     const free=c.players.filter(p=>!p.teamId&&!p.retired&&!p.loanOwner&&p.id!==c.playerId)
     const to=U.choice(clubs.filter(t=>c.players.filter(p=>p.teamId===t.id).length<8),r)
     const available=c.players.filter(p=>p.teamId!==to?.id&&clubs.some(t=>t.id===p.teamId)&&!p.loanOwner&&!p.pre&&c.players.filter(q=>q.teamId===p.teamId).length>5)
     const p=U.choice(available.length?available:free,r)
     if(p&&to){
       const old=Game.team(p.teamId)?.name||'Serbest'
       transfer(c,p,to.id,p.teamId?Game.valueFor(p):0,'Piyasa')
        p.teamId=to.id;p.contract=2;p.wage=Game.wageFor(p.ovr,p.age)
       post(c,'Transfer · '+old+' → '+to.name+' · '+p.name)
     }
   }
 }
 function result(c){
   if(c.mode!=='manager')return
   c.press=true
   const line=Game.lineupFor(c.userTeamId)
   for(const id of c.promises||[]){
     const p=Game.pl(id);if(!p||p.teamId!==c.userTeamId)continue
     const ok=line.some(x=>x.id===p.id)
     p.morale=U.clamp(p.morale+(ok?5:-10),0,100)
     p.trust=U.clamp((p.trust??60)+(ok?6:-14),0,100)
      post(c,p.name+(ok?' · İlk beş sözünü tuttun.':' · Söz verdiğin halde forma giyemedim.'))
   }
   c.promises=[]
 }
 function dashboard(){
   const c=C(),r=c.records||{}
   return '<section class="hq"><div><small>'+date(c)+' · '+esc(Game.phaseLabel(c.phase))+'</small><h3>'+esc(Game.team(c.userTeamId).name)+'</h3></div><div class="btn-row">'+btn('day','1 gün ilerle')+btn('calendar','Sezon')+btn('feed','Sosyal')+btn('history','Transferler · '+(windowOpen(c)?'Açık':'Serbest'))+btn('campus','Tesisler')+btn('identity','Kulüp ayarları')+btn('stats','Başarımlar')+(c.press?btn('press','Basın bekliyor'):'')+(c.promises?.length?'<small>İlk beş sözü · '+c.promises.map(id=>esc(Game.pl(id)?.name||'')).join(', ')+'</small>':'')+'</div></section>'
 }
 function modal(title,body){UI.modal('<div class="formline"><h2>'+title+'</h2><button class="btn" data-act="closeModal">Kapat</button></div>'+body)}
 function action({id}){
   const c=C()
   if(id==='notes'){
     try{localStorage.setItem(key,'1')}catch{}
     UI.render();return modal('Güncelleme notları · 3.0 Beta','<div class="updates">'+notes.map(([a,b],i)=>'<article><small>'+String(i+1).padStart(2,'0')+'</small><div><b>'+a+'</b><p>'+b+'</p></div></article>').join('')+'</div>')
   }
   if(id==='theme'){
     const alt=document.documentElement.classList.toggle('dawn')
     try{localStorage.setItem('vc-dawn',alt?'1':'0')}catch{}return
   }
   if(!c)return
   if(id.startsWith('pic-')||id.startsWith('clear-'))return Portrait.choose(id.slice(id.indexOf('-')+1),id.startsWith('clear'))
   if(c.mode!=='manager')return
   const team=Game.team(c.userTeamId)
   if(id==='analyst'||id==='presser'||id==='calm'||id==='bold'){
      const m=Game.getUserMatch()
      if(!m)return
      const opp=Game.team(m.a===team.id?m.b:m.a)
      if(id==='analyst'){
        const games=(opp.results||[]).slice(0,3+lv(c,2)),maps={}
        for(const g of games)for(const [name,won] of g.maps){const n=maps[name]??={w:0,t:0};n.t++;n.w+=Number(won)}
        const order=Object.keys(maps).filter(k=>Arena.poolMaps().includes(k)).sort((a,b)=>maps[b].w/maps[b].t-maps[a].w/maps[a].t)
        return modal(esc(opp.name)+' · Rakip analizi',games.length?games.map(g=>'<p>'+(g.won?'G':'M')+' · '+esc(g.vs)+' · '+esc(g.score)+'</p>').join('')+order.map(k=>'<p>'+esc(k)+' · '+maps[k].w+'/'+maps[k].t+'</p>').join('')+(order.length>1?'<b>Yasakla · '+esc(order[0])+' / Seç · '+esc(order.at(-1))+'</b>':''):'Henüz maç verisi yok.')
      }
      if(c.presStamp===stamp(c))return UI.toast('Bu tur açıklama yaptın.',false)
      if(id==='presser')return modal('Maç öncesi','<p>'+esc(opp.name)+' karşısında hedefiniz nedir?</p>'+btn('calm','Her turu ayrı oynayacağız · +2 moral')+btn('bold','Kazanmaya geldik · +100 takipçi'))
      c.presStamp=stamp(c)
      if(id==='bold')(c.records??={fans:1000,wins:0,streak:0,best:0,kills:0}).fans+=100
      else for(const p of Game.lineupFor(team.id))p.morale=Math.min(100,p.morale+2)
      post(c,team.tag+' · '+(id==='bold'?'Kazanmaya geldik!':'Her turu ayrı oynayacağız.'))
      return Office.refresh()
    }
    if(id==='day'){
      if(c.phase==='offseason')return UI.toast('Yeni sezonu başlat.',false)
      if((c.day||0)>=timeSlot(c).days){
        if(Game.getUserMatch())return UI.toast('Sıradaki maçı oyna.',false)
        Game.advanceWeek()
      }else c.day=(c.day||0)+1
      return Office.refresh()
    }
    if(id==='history')return modal('Transfer defteri','<p>İlk dört hafta, etapların ilk üç turu ve sezon arası açık. Serbest oyuncular her zaman imzalayabilir.</p>'+
      (c.moves||[]).map(x=>'<article class="club-row">'+esc(x.date+' · '+x.kind+' · '+x.name+' · '+x.from+' → '+x.to)+' <b>'+U.money(x.fee)+'</b></article>').join(''))
    if(id==='feed')return modal('Kulüp akışı',(c.news||[]).slice(0,22).map(n=>{
      const likes=Math.floor((c.records?.fans||1000)*(.03+U.hash(n.tr)%28/100))
      return '<article class="social-post"><small>'+n.season+' · '+(n.week+1)+'. hafta</small><p>'+esc(n.tr)+'</p><small>♥ '+likes+'　↪ '+Math.floor(likes/6)+'　◉ '+Math.floor(likes/11)+'</small></article>'
    }).join(''))
    if(id.startsWith('talk-')||id.startsWith('reply')){
      const p=Game.pl(id.slice(id.indexOf('-')+1))
      if(!p||p.teamId!==team.id)return
      if(p.talk===stamp(c))return UI.toast('Bu hafta görüştünüz.',false)
      if(id.startsWith('talk-'))return modal(esc(p.name)+' · Güven '+(p.trust??60),'<p>Hocam, taktiklerde daha fazla söz sahibi olmak istiyorum. Bir sonraki maçta liderliği alabilir miyim?</p>'+
        ['Kararları sen ver · IGL +8','Birkaç maç deneyelim +2','Taktikleri koç belirliyor −5','Sonra konuşalım'].map((v,i)=>btn('reply'+i+'-'+p.id,v)).join(' '))
      const i=+id[5]
      if(![0,1,2,3].includes(i))return
      if(i===3){if(p.followUp)return UI.toast('Bu görüşmeyi zaten erteledin.',false);p.followUp=stamp(c)}
      else{
        if(i===0){
          if(!c.tactics.lineup.includes(p.id))return UI.toast('Önce ilk beşe al.',false)
          c.tactics.igl=p.id
        }
        delete p.followUp;p.talk=stamp(c)
        p.trust=U.clamp((p.trust??60)+[5,2,-3][i],0,100)
        p.morale=U.clamp(p.morale+[8,2,-5][i],0,100)
        post(c,p.name+' · '+['Güvenin için teşekkürler!','Kendimi göstereceğim.','Daha çok sorumluluk bekliyordum.'][i])
      }
      return Office.refresh()
    }
    if(id==='campus')return modal('Tesisler · '+U.money(c.budget),facilities.map((n,i)=>'<div class="club-row"><div><b>'+n+' · '+lv(c,i)+'/10</b><br>'+effects[i]+'</div>'+(lv(c,i)<10?btn('up'+i,U.money(15000*(1+lv(c,i)))+' ↑'):'Maksimum')+'</div>').join(''))
   if(/^up[0-7]$/.test(id)){
     const i=+id.slice(2),cost=15000*(1+lv(c,i))
     if(c.budget<cost||lv(c,i)>=10)return UI.toast('Bütçe veya seviye sınırı',false)
     Office.post(c,-cost,facilities[i]);(c.campus??={})[i]=lv(c,i)+1
     Game.save();UI.render();return action({id:'campus'})
   }
   if(id==='calendar'){
     const order=c.teams.slice().sort((a,b)=>(c.cp[b.id]||0)-(c.cp[a.id]||0)||Game.teamStrength(b.id)-Game.teamStrength(a.id))
     return modal('Sezon · '+date(c),'<small>2027 EMEA ve uluslararası takvim referans alınmıştır. Etap ve maç günleri simülasyondur.</small>'+schedule(c)+'<details open><summary>Tur eşleşmeleri</summary>'+draw(c)+'</details>'+(c.honors||[]).slice(0,12).map(x=>'<p>'+x.year+' · '+esc(Game.compLabel(x.ph))+' · '+esc(x.champ)+'<br>MVP ve ilk beş · '+esc(x.best.join(' / '))+'</p>').join('')+'<h3>Dünya · CP / Güç</h3>'+order.map((t,i)=>'<div class="club-row">'+(i+1)+'. '+UI.crest(t)+esc(t.name)+' · '+(c.cp[t.id]||0)+' CP · '+Game.teamStrength(t.id).toFixed(1)+'</div>').join(''))
   }
   if(id==='stats'){
     const r=c.records||{}
     return modal('Başarımlar',[[r.wins,'İlk galibiyet'],[r.best>=5,'5 seri üst üste'],[r.fans>=10000,'10 bin taraftar'],[c.cups?.length,'İlk kupa']].map(([a,b])=>'<p>'+(a?'🏆':'○')+' '+b+'</p>').join('')+(c.cups||[]).map(x=>'<p>'+x.season+' · '+esc(Game.compLabel(x.phase))+'</p>').join('')+'<h3>Emekliler</h3>'+(c.hall||[]).map(p=>'<p>'+p.year+' · '+esc(p.name)+' · '+p.ovr+' OVR</p>').join(''))
   }
   if(id==='identity')return modal('Kulüp ayarları','<p>Mevcut kulübün ismi ve renkleri bu kariyerde değişir.</p><input class="input" maxlength="36" id="orgName" value="'+esc(team.name)+'"><input type="color" id="orgColor" value="'+team.color+'"><select class="input" id="hard">'+['Kolay','Normal','Zor','Gerçekçi'].map((n,i)=>'<option value="'+i+'" '+((c.hard??1)===i?'selected':'')+'>'+n+'</option>').join('')+'</select>'+btn('apply','Kaydet'))
   if(id==='apply'){
     const name=UI.$('orgName').value.trim()
     if(!/^[\p{L}\p{N} ._-]{2,36}$/u.test(name))return UI.toast('Geçerli bir kulüp adı gir',false)
     if(name!==team.name){team.name=name;team.tag=name.slice(0,3).toUpperCase();team.custom=true}
     team.color=UI.$('orgColor').value;c.hard=+UI.$('hard').value
   }
   if(id.startsWith('promise-')){
     const p=Game.pl(id.slice(8))
     if(p?.teamId!==team.id)return
     const set=new Set(c.promises||[])
     if(set.size>=5)return UI.toast('Beş kişiye söz verdin',false)
     set.add(p.id);c.promises=[...set];post(c,p.name+' bir sonraki resmi seride ilk beşte olmayı bekliyor.')
   }
   if(id==='press')return modal('Maç sonrası','<p>Taraftara ne söylemek istersin?</p>'+btn('praise','Ekibe güveniyorum · +3 moral')+btn('rally','Tribüne teşekkürler · +200 taraftar'))
   if(c.press&&['praise','rally'].includes(id)){
     c.press=false
     if(id==='rally')c.records.fans+=200
     else for(const p of Game.lineupFor(team.id))p.morale=Math.min(100,p.morale+3)
     post(c,team.tag+' · '+(id==='rally'?'Tribüne teşekkürler!':'Ekibime güveniyorum.'))
   }
   Office.refresh()
 }
 try{if(localStorage.getItem('vc-dawn')==='1')document.documentElement.classList.add('dawn')}catch{}
 return {trait,transfer,windowOpen,home,action,weekly,result,profile,lv,skill,dashboard}
})()
