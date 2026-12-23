/* Uygulama girişi: durum, eylemler, olay yönlendirme */
window.STATE = {
  lang: 'tr', view: 'home', tab: 'overview', career: null, match: null,
  ms: { name: '', region: 'emea', teamId: null },
  ps: { name: '', role: 'duelist', country: 'TR', age: 17, arch: 'aim', region: 'emea', teamId: null },
  market: { q: '', role: '', team: 'all', sort: 'ovr' },
  leagueRegion: null
};

(function () {
  const LANG_KEY = 'valorant_sim_career_v1_lang';
  try { const l = localStorage.getItem(LANG_KEY); if (l === 'tr' || l === 'en') STATE.lang = l; } catch (e) { }

  function hubTab() { return STATE.career && STATE.career.mode === 'manager' ? 'overview' : 'p_overview'; }
  function isLive() { return STATE.view === 'match' && STATE.match && STATE.match.phase === 'live'; }
  function setLang(v) {
    STATE.lang = v === 'en' ? 'en' : 'tr';
    try { localStorage.setItem(LANG_KEY, STATE.lang); } catch (e) { }
    if (!isLive()) UI.render();
  }

  const ACTIONS = {
    workshop:()=>Workshop(),season:Season.action, film:()=>Film.open(),
    cycleMap: function(d) {
      const i=((STATE.arena??4)+Number(d.delta)+DB.maps.length)%DB.maps.length;
      document.querySelectorAll('.arena')[i].click();
    },
    arena: function(d, el) {
      STATE.arena = Number(d.index);
      document.getElementById('board').innerHTML = Atlas.board(DB.maps[STATE.arena]);
      document.querySelectorAll('.arena').forEach(b=>b.setAttribute('aria-pressed', String(b===el)));
      document.getElementById('panorama').src = Art.mapArt(DB.maps[STATE.arena]);
      document.getElementById('location').textContent = DB.maps[STATE.arena];
    },
    setLang: function (d) { setLang(d.v); },
    goHome: function () { if (isLive()) return; Game.save(); STATE.view = 'home'; STATE.match = null; UI.closeModal(); UI.render(); },
    newManager: function () { STATE.ms = { name: '', region: 'emea', teamId: null }; STATE.view = 'managerSetup'; UI.render(); },
    newPlayer: function () { STATE.ps = { name: '', role: 'duelist', country: 'TR', age: 17, arch: 'aim', region: 'emea', teamId: null }; STATE.view = 'playerSetup'; UI.render(); },
    continueCareer: function () {
      if (!STATE.career) { if (!Game.load()) { UI.toast(L('Kayıt yüklenemedi.', 'Could not load save.'), false); return; } }
      STATE.view = 'hub'; STATE.tab = hubTab(); UI.render();
    },
    msRegion: function (d) { STATE.ms.region = d.r; STATE.ms.teamId = null; UI.render(); },
    msTeam: function (d) { STATE.ms.teamId = d.id; UI.render(); },
    jobs(){
      const ids=['tr','eu','mena'].map(k=>U.choice(Qualifiers.fields[k],Math.random))
      UI.modal('<h3>Serbest menajer · İş teklifleri</h3>'+ids.map(id=>{
        const t=DB.teams.find(a=>a.id===id)
        return '<div class="club-row">'+UI.crest(t)+U.esc(t.name)+' · '+Qualifiers.category(id).toUpperCase()+' <button class="btn" data-act="takeJob" data-id="'+id+'">Kabul et</button></div>'
      }).join('')+'<button class="btn" data-act="closeModal">Vazgeç</button>')
    },
    takeJob(d){STATE.ms.teamId=d.id;STATE.ms.region=Qualifiers.category(d.id);UI.closeModal();ACTIONS.startManager()},
    found(){
      const pool={teams:DB.teams.map(t=>({...t})),players:DB.players.map(p=>({...p})),mapPrefs:{},season:Game.START_YEAR,leagues:[],realCircuit:true}
      Circuit.seed(pool)
      const five=['duelist','controller','initiator','sentinel','flex'].map(role=>'<label>'+roleName(role)+'<select class="input" id="starter-'+role+'">'+pool.players.filter(p=>!p.teamId&&p.role===role).sort((a,b)=>b.ovr-a.ovr).map(p=>'<option value="'+U.esc(p.id)+'">'+U.esc(p.name)+' · '+p.ovr+' OVR · '+p.age+' yaş</option>').join('')+'</select></label>').join('')
      const badges=[1,2,3,4,5,6].map(i=>'<label><input type="radio" name="emblem" value="'+i+'" '+(i===1?'checked':'')+'>'+Art.crest({name:'Kulüp',custom:true,tag:'',emblem:i,color:'#18b693'})+'</label>').join('')
      UI.modal('<h3>Organizasyon kur</h3><p>Türkiye elemelerinde seçtiğin kulübün yerini alırsın. Eski kadro serbest kalır. Yeni beşin her rolden bir serbest oyuncuyla kurulur.</p><input class="input" id="orgTitle" placeholder="Kulüp adı" maxlength="32"><input type="color" id="badgeColor" value="#18b693"><select class="input" id="orgSlot">'+Qualifiers.fields.tr.map(id=>'<option value="'+id+'">'+U.esc(DB.teams.find(t=>t.id===id).name)+'</option>').join('')+'</select><select class="input" id="orgBudget"><option value="800000">800.000 $</option><option value="1500000">1.500.000 $</option><option value="2500000">2.500.000 $</option></select><h4>Arma</h4><div class="btn-row">'+badges+'</div><h4>İlk beş</h4>'+five+'<button class="btn primary" data-act="createOrg">Kur ve kariyere başla</button> <button class="btn" data-act="closeModal">Vazgeç</button>')
    },
    createOrg(){
      const name=UI.$('orgTitle').value.trim()
      if(!/^[\p{L}\p{N} ._-]{2,32}$/u.test(name))return UI.toast('Kulüp adını kontrol et.',false)
      if(Game.hasSave()&&!confirm('Bu yuvadaki kariyer değiştirilecek. Devam edilsin mi?'))return
      Game.newCareer('manager',{teamId:UI.$('orgSlot').value,managerName:STATE.ms.name||'Menajer',org:{name,emblem:+document.querySelector('[name="emblem"]:checked').value,five:Object.fromEntries(['duelist','controller','initiator','sentinel','flex'].map(r=>[r,UI.$('starter-'+r).value])),color:UI.$('badgeColor').value,budget:Number(UI.$('orgBudget').value)}})
      STATE.view='hub';STATE.tab='overview';STATE.leagueRegion=null;UI.closeModal();UI.render()
    },
    startManager: function () {
      if (!STATE.ms.teamId) return;
      if (Game.hasSave() && !confirm(L('Yeni kariyer mevcut kaydın üzerine yazılacak. Devam edilsin mi?', 'Replace your saved career?'))) return;
      STATE.leagueRegion = null;
      Game.newCareer('manager', { managerName: STATE.ms.name.trim() || L('Menajer', 'Manager'), teamId: STATE.ms.teamId });
      STATE.view = 'hub'; STATE.tab = 'overview'; UI.render();
    },
    psRegion: function (d) { STATE.ps.region = d.r; STATE.ps.teamId = null; UI.render(); },
    psTeam: function (d) { STATE.ps.teamId = d.id; UI.render(); },
    psArch: function (d) { STATE.ps.arch = d.v; UI.render(); },
    psAge: function (d) { STATE.ps.age = parseInt(d.v, 10); UI.render(); },
    startPlayerCareer: function () {
      const ps = STATE.ps;
      if (!ps.teamId || !ps.name.trim()) return;
      if (Game.hasSave() && !confirm(L('Yeni kariyer mevcut kaydın üzerine yazılacak. Devam edilsin mi?', 'Replace your saved career?'))) return;
      STATE.leagueRegion = null;
      Game.newCareer('player', { teamId: ps.teamId, player: { name: ps.name.trim(), role: ps.role, country: ps.country, age: ps.age, archetype: ps.arch } });
      STATE.view = 'hub'; STATE.tab = 'p_overview'; UI.render();
    },
    tab: function (d) { STATE.tab = d.t; UI.render(); },

    openMatch: function () {
      const m = Game.getUserMatch(); if (!m) return;
      STATE.match = { phase: 'pre', m: { a: m.a, b: m.b, bo: m.bo || 3, comp: m.comp || STATE.career.phase, label: m.label } };
      STATE.view = 'match'; UI.render();
    },
    backToHub: function () { STATE.match = null; STATE.view = 'hub'; UI.render(); },
    advance: function () {
      if (Game.getUserMatch()) return;
      Game.advanceWeek();
      UI.render(); UI.toast(L('Hafta simüle edildi.', 'Week simulated.'), true);
    },
    opponent(d){
      const t=Game.team(d.id);
      if(!t)return;
      const rows=Game.lineupFor(t.id).map(p=>'<div class="club-row">'+UI.avatarFor(p)+'<b>'+U.esc(p.name)+'</b>'+UI.roleTag(p.role)+UI.ovrBadge(p.ovr)+'</div>').join('');
      UI.modal('<h3>'+U.esc(t.name)+'</h3>'+rows+'<button class="btn" data-act="closeModal">'+L('Kapat','Close')+'</button>');
    },
    editMap(d){Lineups.refresh(d.map)},
    resetAgents(){Lineups.reset()},
    async fullscreen(){
      try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
      catch{UI.toast(L('Tam ekran için F11 tuşunu kullan.','Press F11 for fullscreen.'))}
    },
    veto(d){Arena.read();Arena.pick(+d.i);UI.render()},
    resetDraft(){Arena.read();STATE.match.veto=null;UI.render()},
    autoDraft(){Arena.read();Arena.pick(0,true);UI.render()},
    sound(d,el){Arena.sound(el)},
    order(){Arena.order()},
    pause(d,el){const s=STATE.match.live;s.paused=!s.paused;el.textContent=s.paused?'▶':'Ⅱ'},
    clubAction(d){Club.act(d)},
    quickSim: function () {
      Arena.prepare();
      const res = Game.runUserMatch(true); if (!res) return;
      STATE.match.res = res; STATE.match.m = res.m; STATE.match.phase = 'result'; UI.render();
    },
    liveSim: function () {
      Arena.prepare();
      const m=Game.getUserMatch();if(!m)return;
      const res={m,series:Game.simulateMatch(m,true)};
      STATE.match.res = res; STATE.match.m = res.m; STATE.match.phase = 'live'; STATE.match.liveStarted = false; STATE.match.live = null;
      STATE.match.liveSpeed = STATE.match.liveSpeed || 1; UI.render();
    },
    liveSpeed: function (d) { UI.matchFns.speed(Number(d.v)); },
    liveSkip: function () { UI.matchFns.skip(); },
    matchDone: function () {
      if(!STATE.match.extra)Game.afterUserMatch(); STATE.match = null; STATE.view = 'hub'; STATE.tab = hubTab(); UI.render();
    },

    sidePlan(d){const c=STATE.career;(c.sidePlans??={})[d.side]=d.v;Office.refresh()},
    setStyle: function (d) { STATE.career.tactics.style = d.v;STATE.career.sidePlans=null;Office.refresh(); },
    toggleLineup(d){Office.swap(d.pid)},
    office(d){Office.act(d)},
    showEvent(d){Exhibition.act(d)},
    setIgl(d){STATE.career.tactics.igl=d.pid;Office.refresh();UI.toast('IGL · '+Game.pl(d.pid).name,true)},
    setFocus: function (d) { STATE.career.training.focus = d.v; Game.save(); UI.render(); },
    setIntensity: function (d) { STATE.career.training.intensity = d.v; Game.save(); UI.render(); },

    signDeal(d){Review.resolve(+d.i,true)},
    dropDeal(d){Review.resolve(+d.i,false)},
    viewReport(d){Review.report(+d.i)},
    toggleLog(){Review.log()},
    openOffer: function (d) {
      const p = Game.pl(d.pid); if (!p) return;
      const exp = Math.round(Game.wageFor(p.ovr, p.age) * (p.teamId ? 1.05 : 1.0) / 100) * 100;
      const prior=STATE.career.talks?.find(o=>o.pid===p.id&&o.from===p.teamId);
      const ask=Review.fee(p),fee=prior?.fee??ask;
      UI.modal('<h3>' + L('Teklif Yap', 'Make Offer') + '</h3><p>'+Review.reason(p)+'</p><p>'+L('Yanıt bir hafta sonra Transferler bölümünde. Sezon arasında yanıt aynı gün gelir. İmzaya kadar ödeme yapılmaz.','Replies appear under Transfers next week or immediately in offseason. Pay only on signing.')+'</p>' +
        '<div class="m-head">' + U.esc(p.name) + ' · ' + roleName(p.role) + ' · ' + p.age + ' ' + L('yaş', 'yo') + ' · OVR ' + p.ovr + ' · ' + (p.teamId ? Game.team(p.teamId).name : L('Serbest', 'Free agent')) + '</div>' +
        '<div class="form-row"><label>' + L('Bonservis ücreti', 'Transfer fee') + '</label><input id="of-fee" class="input" type="number" min="0" step="1000" value="' + fee + '"' + (p.teamId ? '' : ' disabled') + '>' +
        '<div class="muted small">' + (p.teamId ? L('İstenen:', 'Asking:') + ' ~' + U.money(Math.round(ask / 5000) * 5000) : L('yok (serbest oyuncu)', 'none (free agent)')) + '</div></div>' +
        '<div class="form-row"><label>' + L('Aylık maaş', 'Monthly wage') + '</label><input id="of-wage" class="input" type="number" min="1000" step="100" value="' + (prior?.wage??Math.round(exp * 1.05)) + '"><div class="muted small">' + L('Beklenen:', 'Expected:') + ' ~' + U.money(exp) + '/' + L('ay', 'mo') + '</div></div>' +
        '<div class="form-row"><label>' + L('Sözleşme süresi', 'Contract length') + '</label><select id="of-years" class="input"><option value="1">1 ' + L('yıl', 'yr') + '</option><option value="2" selected>2 ' + L('yıl', 'yrs') + '</option><option value="3">3 ' + L('yıl', 'yrs') + '</option></select></div>' +
        '<div class="muted small">' + L('Bütçe:', 'Budget:') + ' ' + U.money(STATE.career.budget) + '</div><label>Galibiyet primi / Win bonus (0–5000)<input class="input" type="number" min="0" max="5000" id="winBonus" value="0"></label><div id="of-msg" class="m-msg"></div>' +
        '<p>Temsilci · '+Review.rep(p)+'</p>'+
        (p.teamId?'<label>Takas · oyuncu değerinin %80’i düşer<select class="input" id="exchange"><option value="">Sadece ücret</option>'+STATE.career.players.filter(a=>a.teamId===STATE.career.userTeamId&&!a.loanOwner).map(a=>'<option value="'+U.esc(a.id)+'">'+U.esc(a.name)+' · '+U.money(Math.floor(Game.valueFor(a)*.8))+'</option>').join('')+'</select></label>':'')+
        (p.teamId&&p.contract===1&&STATE.career.phase!=='offseason'?'<label><input type="checkbox" id="precontract"> Sezon sonu ön anlaşma · bonservissiz, 2 aylık maaş imza primi, takas yok</label>':'')+
        '<div class="btn-row"><button class="btn primary" data-act="submitOffer" data-pid="' + p.id + '">' + L('Teklifi Gönder', 'Send Offer') + '</button><button class="btn ghost" data-act="closeModal">' + L('Vazgeç', 'Cancel') + '</button></div>');
      if(prior){UI.$('of-years').value=String(prior.years);UI.$('winBonus').value=prior.bonus;}
    },
    submitOffer: function (d) {
      const feeEl = UI.$('of-fee'), wageEl = UI.$('of-wage'), yrEl = UI.$('of-years');
      const fee = feeEl ? (parseFloat(feeEl.value) || 0) : 0;
      const wage = wageEl ? (parseFloat(wageEl.value) || 0) : 0;
      const yrs = yrEl ? parseInt(yrEl.value, 10) || 2 : 2;
      const res = Review.send(d.pid, fee, wage, yrs,Number(UI.$('winBonus').value),UI.$('exchange')?.value,UI.$('precontract')?.checked);

      if (res.ok) { UI.closeModal(); UI.toast(res.msg, true); UI.render(); }
      else { const m = UI.$('of-msg'); if (m) m.textContent = res.msg; else UI.toast(res.msg, false); }
    },
    openRenew: function (d) {
      const p = Game.pl(d.pid); if (!p) return;
      const exp = Math.round(Game.wageFor(p.ovr, p.age) / 100) * 100;
      UI.modal('<h3>' + L('Sözleşme Yenile', 'Renew Contract') + '</h3><div class="m-head">' + U.esc(p.name) + ' · ' + roleName(p.role) + ' · ' + p.age + ' ' + L('yaş', 'yo') + ' · OVR ' + p.ovr + '</div>' +
        '<div class="muted small">' + L('Mevcut maaş:', 'Current wage:') + ' ' + U.money(p.wage) + '/' + L('ay', 'mo') + ' · ' + L('Kalan sözleşme:', 'Remaining:') + ' ' + p.contract + ' ' + L('yıl', 'yr') + '</div>' +
        '<div class="form-row"><label>' + L('Yeni aylık maaş', 'New monthly wage') + '</label><input id="rn-wage" class="input" type="number" min="1000" step="100" value="' + exp + '"><div class="muted small">' + L('Beklenen: ~', 'Expected: ~') + U.money(exp) + '/' + L('ay', 'mo') + ' · ' + L('İmza primi:', 'Signing bonus:') + ' ' + U.money(Math.round(exp * 1.5)) + '</div></div>' +
        '<div class="form-row"><label>' + L('Süre', 'Length') + '</label><select id="rn-years" class="input"><option value="1">1 ' + L('yıl', 'yr') + '</option><option value="2" selected>2 ' + L('yıl', 'yrs') + '</option><option value="3">3 ' + L('yıl', 'yrs') + '</option></select></div>' +
        '<div id="of-msg" class="m-msg"></div><div class="btn-row"><button class="btn primary" data-act="submitRenew" data-pid="' + p.id + '">' + L('Teklif Et', 'Offer') + '</button><button class="btn ghost" data-act="closeModal">' + L('Vazgeç', 'Cancel') + '</button></div>');
    },
    submitRenew: function (d) {
      const wageEl = UI.$('rn-wage'), yrEl = UI.$('rn-years');
      if(!Number.isSafeInteger(Number(wageEl.value))||Number(wageEl.value)<=0){
        wageEl.setAttribute('aria-invalid','true');wageEl.focus();UI.$('of-msg').textContent='Maaş alanına pozitif tam sayı gir.';return;
      }
      const res = Game.renewContract(d.pid, wageEl ? parseFloat(wageEl.value) || 0 : 0, yrEl ? parseInt(yrEl.value, 10) || 2 : 2);
      if (res.ok) { UI.closeModal(); UI.toast(res.msg, true); UI.render(); }
      else { const m = UI.$('of-msg'); if (m) m.textContent = res.msg; else UI.toast(res.msg, false); }
    },
    sellPlayer: function (d) {
      const p = Game.pl(d.pid); if (!p) return;
      UI.modal('<h3>' + L('Oyuncuyu Sat', 'Sell Player') + '</h3><div class="m-head">' + U.esc(p.name) + ' · OVR ' + p.ovr + ' · ' + L('Değer:', 'Value:') + ' ' + U.money(Game.valueFor(p)) + '</div>' +
        '<p class="muted small">' + L('Piyasadan en iyi teklifi alacaksın. Satış anında gerçekleşir.', 'You will receive the best available offer. The sale is instant.') + '</p>' +
        '<div class="btn-row"><button class="btn danger" data-act="confirmSell" data-pid="' + p.id + '">' + L('Sat', 'Sell') + '</button><button class="btn ghost" data-act="closeModal">' + L('Vazgeç', 'Cancel') + '</button></div>');
    },
    confirmSell: function (d) {
      const res = Game.sellPlayer(d.pid);
      UI.closeModal(); UI.toast(res.msg, res.ok); UI.render();
    },
    counterBid(d){const msg=Desk.respond(STATE.career,d.id,'counter',Number(UI.$('price-'+d.id).value));Game.save();UI.render();UI.toast(msg,true)},
    declineRequest(d){const msg=Desk.respond(STATE.career,d.id,'no');Game.save();UI.render();UI.toast(msg,true)},
    acceptOffer: function (d) { const res = Game.acceptOffer(d.id); UI.toast(res.msg, res.ok); UI.closeModal(); UI.render(); },
    rejectOffer: function (d) { const res = Game.rejectOffer(d.id); UI.toast(res.msg, res.ok); UI.render(); },
    setLeagueRegion: function (d) { STATE.leagueRegion = d.r; UI.render(); },
    nextSeason: function (d) {
      if(Game.startNextSeason(d?.id)===false)return; STATE.tab = hubTab(); UI.render();
      UI.toast(L('Yeni sezon başladı!', 'New season started!'), true);
    },

    closeModal: function () { UI.closeModal(); },
    copyExport: function () {
      const ta = UI.$('exp-text'); if (!ta) return;
      ta.select();
      try { document.execCommand('copy'); } catch (e) { }
      if (navigator.clipboard && navigator.clipboard.writeText) { try { navigator.clipboard.writeText(ta.value); } catch (e) { } }
      UI.toast(L('Kopyalandı.', 'Copied.'), true);
    },
    doImport: function () {
      const ta = UI.$('imp-text'); if (!ta) return;
      if (Game.importSave(ta.value)) { STATE.view = 'hub'; STATE.tab = hubTab(); UI.render(); UI.toast(L('Kayıt yüklendi!', 'Save loaded!'), true); }
      else UI.toast(L('Kayıt metni geçersiz.', 'Invalid save text.'), false);
    },
    deleteSave: function () {
      UI.modal('<h3>' + L('Kaydı Sil', 'Delete Save') + '</h3><p class="muted">' + L('Kayıtlı kariyerin tamamen silinecek. Emin misin?', 'Your saved career will be deleted permanently. Are you sure?') + '</p>' +
        '<div class="btn-row"><button class="btn danger" data-act="confirmDelete">' + L('Evet, Sil', 'Yes, Delete') + '</button><button class="btn ghost" data-act="closeModal">' + L('Vazgeç', 'Cancel') + '</button></div>');
    },
    confirmDelete: function () {
      Game.deleteSave(); STATE.career = null; STATE.match = null; STATE.view = 'home'; STATE.tab = 'overview';
      UI.closeModal(); UI.render(); UI.toast(L('Kayıt silindi.', 'Save deleted.'), true);
    }
  };

  const CHANGES = {
    mapAgent(d,el){Lineups.set(d.pid,el.value)},
    clubGallery: function(d,el) {
      document.getElementById('club-roster').innerHTML = Atlas.roster(DB.teams.find(t=>t.id===el.value));
    },
    setAgent: function (d, el) { if (STATE.career && STATE.career.tactics) { STATE.career.tactics.agents[d.pid] = el.value; Game.save();Lineups.refresh(STATE.editMap); } },
    marketRole: function (d, el) { STATE.market.role = el.value; UI.render(); },
    marketTeam: function (d, el) { STATE.market.team = el.value; UI.render(); },
    marketSort: function (d, el) { STATE.market.sort = el.value; UI.render(); },
    psRole: function (d, el) { STATE.ps.role = el.value; },
    psCountry: function (d, el) { STATE.ps.country = el.value; }
  };

  const INPUTS = {
    marketQ: function (d, el) {
      STATE.market.q = el.value;
      const list = UI.$('market-list'); if (list) list.innerHTML = UI.marketListHtml();
    },
    msName: function (d, el) { STATE.ms.name = el.value; },
    psName: function (d, el) {
      STATE.ps.name = el.value;
      const btn = document.querySelector('[data-act="startPlayerCareer"]');
      if (btn) btn.disabled = !(STATE.ps.teamId && STATE.ps.name.trim());
    }
  };

  document.addEventListener('click', function (e) {
    const t = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    const act = t.getAttribute('data-act');
    if (act === 'modalBg') { if (e.target === t) UI.closeModal(); return; }
    const fn = ACTIONS[act];
    if (fn) { e.preventDefault(); fn(t.dataset || {}, t, e); }
  });
  document.addEventListener('change', function (e) {
    const t = e.target && e.target.closest ? e.target.closest('[data-change]') : null;
    if (!t) return;
    const fn = CHANGES[t.getAttribute('data-change')];
    if (fn) fn(t.dataset || {}, t);
  });
  document.addEventListener('input', function (e) {
    const t = e.target && e.target.closest ? e.target.closest('[data-input]') : null;
    if (!t) return;
    const fn = INPUTS[t.getAttribute('data-input')];
    if (fn) fn(t.dataset || {}, t);
  });

  document.addEventListener('DOMContentLoaded', function () {
    if (Game.hasSave()) Game.load();
    UI.render();
  });
})();
