const Office=(()=>{
 if(typeof document!=="undefined")document.addEventListener("input",e=>{if(e.target.id==="coach-search"){const q=e.target.value.trim().toLowerCase();for(const row of document.querySelectorAll(".coach-list .club-row"))row.hidden=!row.textContent.toLowerCase().includes(q)&&!row.querySelector(".crest")?.title.toLowerCase().includes(q)}});
 const C=()=>STATE.career;
 const roster=()=>C().players.filter(p=>p.teamId===C().userTeamId);
 const lineup=()=>Game.lineupFor(C().userTeamId);
 const staff=[["Onur","head","lev"],
  ["Jhein","assistant","lev"],
  ["ZONYK","head","kru"],
  ["Fadeout","assistant","kru"],
  ["JoshRT","head","g2"],
  ["shhhack","assistant","g2"],
  ["Romanilly","head","loud"],
  ["Bati","assistant","loud"],
  ["Nbs","head","100t"],
  ["d00mbr0s","assistant","100t"],
  ["bonkar","head","nrg"],
  ["mitch","assistant","nrg"],
  ["Ewok","head","sen"],
  ["GUNTER","assistant","sen"],
  ["Happy","assistant","mibr"],
  ["KEY","head","bbl"],
  ["Stunner","head","envy"],
  ["neilzinho","head","th"],
  ["weber","assistant","th"],
  ["kaplan","head","gm"],
  ["Desmo","assistant","gm"],
  ["ANGE1","head","fnc"],
  ["ShadoW","assistant","fnc"],
  ["ZE1SH","head","kc"],
  ["simoz","assistant","kc"],
  ["Mavera","head","fut"],
  ["Bambino","assistant","fut"],
  ["glow","head","drx"],
  ["xeta","assistant","drx"],
  ["solo","head","geng"],
  ["HSK","assistant","geng"],
  ["LohaN","head","tl"],
  ["yaotziN.","assistant","tl"],
  ["alecks","head","prx"],
  ["Scuttt","head","vit"],
  ["slk","assistant","vit"],
  ["Astell","head","zeta"],
  ["XQQ","assistant","zeta"],
  ["JUNiOR","assistant","zeta"],
  ["Enza","head","dfm"],
  ["Novady","assistant","dfm"],
  ["Mocchan","assistant","dfm"],
  ["Faded","head","rrq"],
  ["pho","assistant","rrq"],
  ["Sacy","head","t1"],
  ["sungmin","assistant","t1"],
  ["Fayde","head","ag"],
  ["Septem7","assistant","ag"],
  ["ANXiOS","assistant","ag"],
  ["Crws","head","fs"],
  ["THEELOVEFAMILY","assistant","fs"],
  ["Platoon","head","ge"],
  ["Aimix","assistant","ge"],
  ["Itopata","head","blg"],
  ["YaoXie","assistant","blg"],
  ["SilKanoN","head","nsf"],
  ["Persia","assistant","nsf"],
  ["Hype","assistant","nsf"],
  ["bail","head","jdg"],
  ["Desire","assistant","jdg"],
  ["Jexen","assistant","jdg"],
  ["Ann","head","fpx"],
  ["Autumn","head","edg"],
  ["Indigo","assistant","edg"],
  ["signed","assistant","edg"],
  ["NaThanD","head","drg"],
  ["1t","assistant","drg"],
  ["24K","head","nova"],
  ["Anaks","head","titan"],
  ["AfteR","head","trace"],
  ["destroyeR","assistant","trace"],
  ["Viva","assistant","trace"],
  ["Muggle","assistant","trace"],
  ["3water","assistant","trace"],
  ["hypnotizing","head","tyloo"],
  ["sword9","assistant","tyloo"],
  ["steady","head","xlg"],
  ["Century","assistant","xlg"],
  ["fistie","head","openMENA0"],
  ["Njoy","assistant","openMENA0"],
  ["meisoN","head","openTR1"],
  ["xikii","assistant","openTR1"],
  ["Viento","head","openTR0"],
  ["fleecs","assistant","openTR0"],
  ["Larsson","head","openMENA1"],
  ["SKAZZ","assistant","openMENA1"],
  ["Vlad","head",null],
  ["afr0nfire","head","qualtr0"],
  ["casteLL0","assistant","qualtr0"],
  ["pedro7","head","qualtr1"],
  ["uveyS094","assistant","qualtr1"],
  ["Jonsyp","head","qualtr2"],
  ["BlackSwan","head","qualtr4"],
  ["Hershill","assistant","qualtr4"],
  ["Draken","head","qualtr5"],
  ["Leise","assistant","qualtr5"],
  ["Andreas","head","qualmena1"],
  ["Kny","head","qualmena3"],
  ["TonY","head","qualeu0"],
  ["Fields","assistant","qualeu0"],
  ["Johnta","head","qualeu1"],
  ["Kapio","head","qualeu3"],
  ["Bromas","head","qualeu4"],
  ["pops","head","qualeu5"],
  ["FinalMoment","head","qualeu6"],["pakko","head","qualeu13"],
["Aska","head","qualeu16"],
["jtay","assistant","qualeu16"],
["thinkii","head","qualeu17"],
["ZaeS","assistant","qualeu17"],
["hvoya","head","qualeu18"],
["Hocky","head","qualeu20"],
["Cole","assistant","qualeu20"],
["victorsoN","head","qualeu21"],
["esavgabiN","head","qualeu24"]]
 .map(([name,job,team],id)=>{
   const rating=76+U.hash(name)%18;
   return {id,name,team,job,rating,wage:(rating-65)*400,fee:(rating-70)*(team?6500:3000)}
 });
 for(const job of ['head','assistant'])staff.push({job,id:staff.length,name:'Önceki sözleşme',legacy:true,wage:0,rating:75});
 for(const [name,job,team] of [['Rue','head','qualtr8'],['F4LD3X','head','qualtr9'],['Tomris','assistant','qualtr9']])
   staff.push({name,job,team,id:staff.length,rating:76,wage:4400,fee:39000});
 function initStaff(c){
   if(c.coachDB||c.mode!=='manager')return;
   const previous=c.staff||{},terms=c.contracts||{};
   c.coachDB=1;c.staff={};c.contracts={};c.released={};
   for(const j of staff.filter(j=>j.team===c.userTeamId)){
     if(c.staff[j.job]!=null)continue;
     c.staff[j.job]=j.id;c.contracts[j.id]=terms[previous[j.job]]||{wage:j.wage,end:c.season+1}
   }
   // Retain the remaining term of a legacy contract even where there is no confirmed replacement.
   for(const [job,id] of Object.entries(previous)){
     if(c.staff[job]!=null||!terms[id])continue;
     const legacy=staff.find(j=>j.job===job&&j.legacy);
     if(legacy){c.staff[job]=legacy.id;c.contracts[legacy.id]=terms[id]}
   }
 }
 function employer(j){
   const c=C();
   if(c.staff?.[j.job]===j.id)return c.userTeamId;
   if(c.staffAway?.[j.id])return c.staffAway[j.id];
   if(j.team&&Object.keys(c.staffAway||{}).some(id=>c.staffAway[id]===j.team&&staff[id].job===j.job))return null;
   return c.released?.[j.id]?null:j.team
 }
 const btn=(action,label,id='')=>`<button class="btn small" data-act="office" data-kind="${action}" data-id="${U.esc(String(id))}">${label}</button>`;
 function post(c,amount,label){
   if(!amount)return;
   c.budget+=amount;
   const book=c.ledger??=[];
   book.unshift({year:c.season,week:c.week,amount,label,balance:c.budget});
   if(book.length>400)book.pop();
 }
 function refresh(){
   const y=window.scrollY;
   Game.save();UI.closeModal();UI.render();window.scrollTo(0,y||0);
 }
 function swap(pid){
   const t=C().tactics,start=t.lineup.includes(pid),p=Game.pl(pid);
   const choices=roster().filter(x=>t.lineup.includes(x.id)!==start);
   UI.modal(`<h3>${U.esc(p.name)} · ${start?'Çıkacak':'Girecek'}</h3>
   <p>${choices.length?(start?'Yerine girecek yedeği seç':'İlk beşten çıkacak oyuncuyu seç'):'Yedek oyuncu yok.'}</p>
   ${choices.map(x=>`<div class="club-row">${UI.avatarFor(x)}${btn('swap',U.esc(x.name),[start?p.id:x.id,start?x.id:p.id].join('|'))} ${UI.roleTag(x.role)} ${x.ovr} ${t.igl===(start?p.id:x.id)?'· Yeni IGL '+U.esc(start?x.name:p.name):''}</div>`).join('')}
   <button class="btn" data-act="closeModal">Vazgeç</button>`);
 }
 function language(p){
   return ({TR:'TR',BR:'PT',CN:'ZH',TW:'ZH',KR:'KO',JP:'JA',FR:'FR',RU:'RU',EG:'AR',SA:'AR',ES:'ES',AR:'ES',CL:'ES'})[p.country]||'EN'
 }
 function fluency(p,c){
   return language(p)===(c.language||'EN')?100:Math.min(100,(c.language==='EN'||!c.language?68:42)+(p.languages?.[c.language||'EN']||0))
 }
 function weekly(c){
   if(c.mode!=='manager')return;
   for(const j of Object.values(c.staff||{})){if(staff[j])post(c,-Math.round((c.contracts?.[j]?.wage||staff[j].wage)/4),'Teknik ekip · '+staff[j].name)}
   for(const p of roster()){
     const lang=c.language||'EN';
     p.languages??={};p.languages[lang]=Math.min(60,(p.languages[lang]||0)+(c.staff?.assistant!=null?4:2))
   }
 }
 function boost(c,p){
   const coach=p.teamId===c.userTeamId?staff[c.staff?.head]:staff.find(j=>j.job==="head"&&employer(j)===p.teamId);
   return ((p.form||60)-60)*.00065+(p.teamId===c.userTeamId?((fluency(p,c)-70)*.00035):0)+(coach?(coach.rating-68)*.00065:0);
 }
 function strength(){
   return '<div class="strength"><b>Seçili beş · '+(lineup().reduce((s,p)=>s+p.ovr,0)/5).toFixed(1)+'</b> maçta oynar · En iyi beş '+Game.teamStrength(C().userTeamId).toFixed(1)+' CP eşitliğinde kullanılır.</div>';
 }
 function overview(){
   const c=C(),exp=roster().filter(p=>p.contract<=1);
   return strength()+ (exp.length?'<p class="warning">Sezon sonunda sözleşmesi bitecek · '+exp.map(p=>U.esc(p.name)).join(', ')+'</p>':'')+Exhibition.invites();
 }
 function detail(j){
   const photo=typeof CoachPhotos!=='undefined'&&CoachPhotos['coach'+j.id]
   const portrait=photo&&photo[0]===j.name?'<img loading="lazy" width="44" height="44" style="border-radius:50%;object-fit:cover;vertical-align:middle" referrerpolicy="no-referrer" alt="" onerror="this.remove()" src="'+photo[1]+'"> ':''
   const id=employer(j),team=Game.team(id)||C().leagues.flatMap(l=>l.clubs).find(t=>t.id&&t.id===id);
   return `<div class="club-row">${portrait}<b>${j.name}</b> ${team?UI.crest(team)+" "+U.esc(team.name):"Serbest"} · ${j.job==='head'?'Baş koç':'Yardımcı'} · ${j.rating} OVR · ${U.money(j.wage)}/ay
   ${C().staff?.[j.job]===j.id?'İmzalı · '+U.money(C().contracts?.[j.id]?.wage||j.wage)+' / ay · '+(C().contracts?.[j.id]?.end||C().season)+' sonu '+btn('fire','Ayrıl',j.id):btn('terms','Görüş · '+U.money(j.fee),j.id)}</div>`
 }
 function compare(){
   const options=C().players.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(p=>`<option value="${p.id}">${U.esc(p.name)} · ${p.ovr}</option>`).join('');
   return '<select class="input" id="leftChoice">'+options+'</select><select class="input" id="rightChoice">'+options+'</select>'+btn('compare','Karşılaştır')
 }
 function html(){
   const c=C();
   return `<div class="club-grid"><section class="card"><h3>İletişim ve form</h3>${strength()}
    <p>Takım dili · ${c.language||'EN'} · Her hafta +2, yardımcı koçla +4 dil gelişimi</p>
    ${['EN','TR','FR','AR','KO','PT','ZH','ES','RU','JA'].map(l=>btn('lang',l,l)).join(' ')}
    ${roster().map(p=>`<div class="club-row">${UI.avatarFor(p)}<b>${U.esc(p.name)}</b> ${language(p)} · %${fluency(p,c)} uyum · Form ${p.form}</div>`).join('')}
    <h3>Oyuncu karşılaştır</h3>${compare()}</section>
    <section class="card"><h3>Koç pazarı</h3><p>Baş koç maç performansını, yardımcı iletişim gelişimini artırır. Ücretler haftalık kesilir. Her görevde tek sözleşme.</p><p>VLR kadroları · Ücretler ve puanlar oyun içi tahmindir. Ataması doğrulanmayan görevler boş bırakıldı.</p>${staff.filter(j=>employer(j)===c.userTeamId).map(detail).join('')}<details><summary>Koç rehberi · ${staff.filter(j=>!j.legacy).length}</summary><input class="input" id="coach-search" placeholder="Koç, takım veya görev ara"><div class="coach-list">${staff.filter(j=>!j.legacy&&employer(j)!==c.userTeamId).sort((a,b)=>a.name.localeCompare(b.name)).map(detail).join('')}</div></details></section>
    <section class="card"><h3>Finans defteri · ${U.money(c.budget)}</h3>
    <div class="book">${(c.ledger||[]).map(x=>`<div class="club-row"><span>${Number(x.year)} / H${Number(x.week)+1} · ${U.esc(x.label)}</span><b class="${x.amount>0?'pos':'neg'}">${x.amount>0?'+':'−'}${U.money(Math.abs(x.amount))}</b><small>Bakiye ${U.money(x.balance)}</small></div>`).join('')||'Yeni işlemler burada görünecek.'}</div></section>
    <section class="card"><h3>Alt ligler · Açık elemeler</h3><p>Her etapta 8 partner doğrudan katılır. Avrupa 2, Türkiye 1, MENA 1 bilet kazanır. Diğer ligler simüle edilir.</p>
    ${c.leagues.map(l=>`<details><summary>${U.esc(l.name)} · ${l.tickets?l.clubs.length+' takım · '+l.tickets+' bilet':U.esc(l.clubs[0].name)}</summary>${l.clubs.map((x,i)=>l.tickets?
     '<div class="qual-row">'+UI.crest(x)+'<div><b>'+U.esc(x.name)+(c.tickets?.includes(x.id)?' · ✓ EMEA':'')+'</b><br>'+c.players.filter(p=>p.teamId===x.id).map(p=>U.esc(p.name)).join(' · ')+'</div></div>':
     '<p>'+(i+1)+'. '+U.esc(x.name)+' · '+Number(x.wins)+' G</p>').join('')}<small>${l.games.map(x=>U.esc(x)).join('<br>')}</small></details>`).join('')}</section></div>`
 }
 function act(d){
   const c=C(),i=Number(d.id),j=staff[i];
   if(d.kind==='swap'){
     const [out,into]=d.id.split('|'),t=c.tactics,n=t.lineup.indexOf(out);
     if(n<0||t.lineup.includes(into)||Game.pl(into)?.teamId!==c.userTeamId)return;
     t.lineup[n]=into;
     const changed=t.igl===out;if(changed)t.igl=into;
     Game.fixTactics();refresh();
     UI.toast(Game.pl(out).name+' → '+Game.pl(into).name+(changed?' · Yeni IGL '+Game.pl(into).name:' · IGL korundu'),true);return
   }
   if(d.kind==='lang')c.language=d.id;
   if((d.kind==='hire'||d.kind==='terms')&&(!j||j.legacy))return;
   if(['terms','hire'].includes(d.kind)&&(c.staffLoans?.[j.job]||Object.values(c.staffLoans||{}).some(x=>x.id===j.id)))return UI.toast('Kiralama bitene kadar bu görev ayrıldı.',false);
   if(d.kind==='terms'){
     return UI.modal('<h3>'+j.name+' · '+j.rating+' OVR</h3><p>'+(c.staff?.[j.job]!=null?'Anlaşırsan '+staff[c.staff[j.job]].name+' ayrılacak. ':'')+(employer(j)?'Kulüpten transfer · ':'Serbest · ')+'İmza ücreti '+U.money(j.fee)+' · İstenen maaş '+U.money(j.wage)+'</p><label>Aylık maaş<input class="input" id="staffWage" type="number" min="1" value="'+j.wage+'"></label><label>Süre<select class="input" id="staffYears"><option value="1">1 sezon</option><option value="2">2 sezon</option><option value="3">3 sezon</option></select></label><p id="staffMessage">Uzun sözleşmede maaş pazarlığı yapabilirsin.</p>'+btn('hire','Teklif et ve anlaş',j.id)+' <button class="btn" data-act="closeModal">Vazgeç</button>')
   }
   if(d.kind==='hire'){
     const years=Number(UI.$('staffYears')?.value||1),wage=Number(UI.$('staffWage')?.value??j.wage);
     const floor=Math.round(j.wage*(1-(years-1)*.04));
     if(![1,2,3].includes(years)||!Number.isSafeInteger(wage)||wage<1)return UI.toast('Pozitif bir maaş gir.',false);
     if(wage<floor){UI.$('staffMessage').textContent='Karşı teklif · '+U.money(floor)+' / ay';UI.$('staffWage').value=floor;return}

     c.staff??={};
     if(c.staff[j.job]===i)return;
     if(c.budget<j.fee)return UI.toast('İmza için bütçe yetersiz.',false);
     const old=c.staff[j.job];
     if(old!=null){c.released[old]=true;delete c.contracts[old]}
     c.released[i]=true;
     if(c.staffAway)delete c.staffAway[i];
     post(c,-j.fee,'Koç imzası · '+j.name);c.staff[j.job]=i;(c.contracts??={})[i]={wage,end:c.season+years-1}
   }
   if(d.kind==='fire'&&c.staff[j.job]===i){c.released[i]=true;delete c.staff[j.job];if(c.contracts)delete c.contracts[i]}
   if(d.kind==='compare'){
     return UI.modal(['leftChoice','rightChoice'].map(id=>{
       const p=Game.pl(UI.$(id).value);
       return `<div class="club-heading">${UI.avatarFor(p,'big')}<div><h3>${U.esc(p.name)} · ${p.ovr} / ${p.pot}</h3>${UI.roleTag(p.role)} · ${p.age} · ${language(p)} <p>Form ${p.form} · Enerji ${p.energy} · Maaş ${U.money(p.wage)}</p></div></div>`
     }).join('')+'<button class="btn" data-act="closeModal">Kapat</button>')
   }
   refresh()
 }
 function expire(c){for(const [job,id] of Object.entries(c.staff||{})){if(c.contracts?.[id]?.end<c.season){c.released[id]=true;delete c.staff[job];delete c.contracts[id]}}}
 return {staff,initStaff,expire,act,html,post,weekly,swap,refresh,overview,strength,boost};
})();
UI.tabFns.office=Office.html;
