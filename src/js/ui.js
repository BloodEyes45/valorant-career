/* Arayüz çekirdeği: yardımcılar, ana ekran, kurulum ekranları, hub kabuğu */
const UI = (function () {
  const tabFns = {};
  const matchFns = {};

  function $(id) { return document.getElementById(id); }
  function crest(t, big) {
    if (!t) return '';
    if (typeof Art !== 'undefined') return Art.crest(t, big);
    return '<span class="crest' + (big ? ' big' : '') + '" style="background:' + t.color + '">' + U.esc(t.tag) + '</span>';
  }
  function avatar(role, seed, cls) {
    if (typeof Art === 'undefined') return '';
    return Art.avatarImg(role, seed, cls);
  }
  function agentFor(p) {
    const c = STATE.career;
    const t = c && c.mode === 'manager' && c.tactics && c.tactics.agents ? c.tactics.agents[p.id] : null;
    return t || (typeof Game.pickAgent === 'function' ? Game.pickAgent(p) : null);
  }
  function avatarFor(p, cls) {
    if (!p || typeof Art === 'undefined') return '';
    if (p.mediaId||DB.players.some(x=>x.id===p.id)) return '<span class="portrait ' + (cls || '') + '">' + Art.avatarImg(p.role,p.id,cls) + profileImage(p.mediaId||p.id,'headshot') + '</span>';
    const ag = agentFor(p);
    if (ag && Art.agentIcon(ag)) return Art.agentImg(ag, cls);
    return Art.avatarImg(p.role, p.id, cls);
  }
  function ovrCls(n) { return n >= 87 ? 'elite' : n >= 81 ? 'good' : n >= 73 ? 'mid' : 'low'; }
  function ovrBadge(n) { return '<span class="ovr ' + ovrCls(n) + '">' + n + '</span>'; }
  function roleTag(role) { return '<span class="role r-' + role + '">' + roleName(role) + '</span>'; }
  function bar(v, cls) {
    v = U.clamp(Math.round(v || 0), 0, 100);
    return '<span class="bar ' + cls + '"><i style="width:' + v + '%"></i></span><span class="muted small"> ' + v + '</span>';
  }
  function regionName(id) { const r = Qualifiers.categories.find(function (x) { return x.id === id; }); return r ? L(r.tr, r.en) : id; }
  function phaseText(ph) { return Game.phaseLabel(ph); }

  function weekLabel() {
    const c = STATE.career;
    const ph = Game.phaseLabel(c.phase);
    if (c.phase === 'offseason') return L('Sezon ', 'Season ') + c.season + ' · ' + ph;
    const tot = (typeof Tour !== 'undefined' && Tour.roundCount(c)) || 1;
    return L('Sezon ', 'Season ') + c.season + ' · ' + ph + ' · ' + L('Tur', 'Round') + ' ' + (c.round + 1) + '/' + tot;
  }

  function newsList(n) {
    const c = STATE.career;
    const items = c.news.slice(0, n);
    if (!items.length) return '<div class="muted small">' + L('Henüz haber yok.', 'No news yet.') + '</div>';
    return '<div class="news-list">' + items.map(function (x) {
      return '<div class="news-item ' + x.type + '"><span class="ndot"></span><div>' + U.esc(STATE.lang === 'en' ? x.en : x.tr) +
        '<div class="muted small">' + L('Sezon ', 'Season ') + x.season + ' · ' + phaseText(x.phase) + '</div></div></div>';
    }).join('') + '</div>';
  }

  function standingsTable(regionId, compact) {
    const rows = Game.cpRanking(regionId); const c = STATE.career;
    let h = '<table class="table cp-table"><thead><tr><th>#</th><th>' + L('Takım', 'Team') + '</th><th title="Top 5 OVR">OVR</th><th title="' + L('Şampiyonluk Puanı', 'Championship Points') + '">CP</th></tr></thead><tbody>';
    rows.forEach(function (r, i) {
      const t = Game.team(r.teamId);
      h += '<tr class="' + (r.teamId === c.userTeamId ? 'me' : '') + (compact && i >= 8 ? ' dim' : '') + '"><td>' + (i + 1) + '</td><td class="tcell">' + crest(t) + '<span>' + t.name + '</span></td><td>' + Game.teamStrength(t.id).toFixed(1) + '</td><td><b>' + r.pts + '</b></td></tr>';
    });
    return h + '</tbody></table>';
  }

  function offerRow(o) {
    const c = STATE.career;
    if(o.type==='offer'||o.type==='request')return Desk.row(o);
    const from = Game.team(o.from);
    return '<div class="offer-row"><div><b>' + (from ? from.name : '?') + '</b><div class="muted small">' + U.money(o.wage) + '/' + L('ay', 'mo') + ' · ' + o.years + ' ' + L('yıl', 'yrs') +
      (o.renew ? ' · ' + L('sözleşme yenileme', 'contract renewal') : '') + '</div></div>' +
      '<div class="btn-row"><button class="btn small primary" data-act="acceptOffer" data-id="' + o.id + '">' + L('Kabul Et', 'Accept') + '</button>' +
      '<button class="btn small" data-act="rejectOffer" data-id="' + o.id + '">' + L('Reddet', 'Reject') + '</button></div></div>';
  }

  function inboxList() {
    const c = STATE.career;
    const pend = c.inbox.filter(function (o) { return o.status === 'pending'; });
    if (!pend.length) return '';
    return '<div class="card inbox"><h3>' + L('Gelen kutusu', 'Inbox') + '</h3>' + pend.map(offerRow).join('') + '</div>';
  }
  function offerHistory() {
    const c = STATE.career;
    const done = c.inbox.filter(function (o) { return o.status !== 'pending'; }).slice().reverse();
    if (!done.length) return '<div class="muted small">' + L('Henüz sonuçlanmış teklif yok.', 'No completed offers yet.') + '</div>';
    return done.map(function (o) {
      let who = '';
      if(o.type==='request')who=o.name+' · Oyuncu mesajı';
      else if (o.type === 'offer') { const p = Office.staff[o.coach]||Game.pl(o.pid); who = (p ? p.name : '?') + ' → ' + (Game.team(o.from) ? Game.team(o.from).name : '?'); }
      else { const f = Game.team(o.from); who = (f ? f.name : '?') + ' (' + U.money(o.wage) + '/' + L('ay', 'mo') + ')'; }
      return '<div class="hist-row"><span>' + U.esc(who) + '</span><span class="chip ' + (o.status === 'accepted' ? 'up' : 'down') + '">' + (o.status === 'accepted' ? L('Kabul', 'Accepted') : o.status==='expired'?'Süresi doldu':L('Red', 'Rejected')) + '</span></div>';
    }).join('');
  }

  function teamCard(t, selected, act) {
    const ps = DB.players.filter(function (p) { return p.teamId === t.id; });
    const avg = ps.length ? Math.round(ps.reduce(function (s, p) { return s + p.ovr; }, 0) / ps.length) : 0;
    const star = ps.slice().sort(function (a, b) { return b.ovr - a.ovr; })[0];
    return '<button class="team-card' + (selected ? ' on' : '') + '" data-act="' + act + '" data-id="' + t.id + '">' +
      crest(t) + '<div class="tc-name">' + t.name + '</div><div class="muted small">' + L('Ort.', 'Avg') + ' ' + avg + ' · ' + (star ? U.esc(star.name) + ' (' + star.ovr + ')' : '') + '</div></button>';
  }

  function nextMatchCard() {
    const c = STATE.career;
    const u = Game.team(c.userTeamId);
    const m = Game.getUserMatch();
    if (m) {
      const opp = Game.team(m.a === u.id ? m.b : m.a);
      const myLine = Game.lineupFor(c.userTeamId), oppLine = Game.lineupFor(opp.id);
      const avg = function (arr) { return arr.length ? Math.round(arr.reduce(function (s, p) { return s + p.ovr; }, 0) / arr.length) : 0; };
      return '<div class="card next-card"><div class="kicker">' + Game.compLabel(m.comp || c.phase) + ' · ' + L('En iyi', 'Best of') + ' ' + m.bo + '</div>' +
        '<div class="next-teams">' + crest(u, true) + '<span class="vs">VS</span>' + crest(opp, true) + '</div>' +
        '<div class="next-names">' + u.name + ' <span class="muted">vs</span> ' + opp.name + '</div>' +
        '<div class="muted small center-text">' + L('Seçili beş ortalaması', 'Starting five average') + ': ' + avg(myLine) + ' vs ' + avg(oppLine) + '</div>' +
        (c.mode==='manager'?'<div class="btn-row center"><button class="btn small" data-act="season" data-id="analyst">Rakip analizi</button><button class="btn small" data-act="season" data-id="presser">Basın toplantısı</button></div>':'')+'<div class="btn-row center"><button class="btn primary big" data-act="openMatch">' + L('Maç Günü', 'Match Day') + '</button></div></div>';
    }
    return '<div class="card next-card"><div class="kicker">' + L('Bu hafta maçın yok', 'No match this week') + '</div>' +
      '<p class="muted small">' + L('Bay geçiyorsun ya da takımın bu turda yarışmıyor. Haftayı ilerletince diğer maçlar simüle edilir.', 'You have a bye or your team is not in this round. Advancing simulates the other matches.') + '</p>' +
      '<div class="btn-row center"><button class="btn primary big" data-act="advance">' + L('Haftayı İlerlet', 'Advance Week') + '</button></div></div>';
  }

  function awardsBlock(a) {
    if (!a || !a.mvp) return '';
    let h = '<h4>' + L('Sezon ödülleri', 'Season awards') + '</h4><div class="awards"><div class="award"><span>' + L('Lig MVP', 'League MVP') + '</span><b>' + U.esc(a.mvp.name) + '</b><em>' +
      (Game.team(a.mvp.teamId) ? Game.team(a.mvp.teamId).name : '') + ' · ' + a.mvp.rating.toFixed(2) + '</em></div>';
    if (a.rookie) h += '<div class="award"><span>' + L('Yılın Çaylağı', 'Rookie of the Year') + '</span><b>' + U.esc(a.rookie.name) + '</b><em>' + a.rookie.rating.toFixed(2) + '</em></div>';
    return h + '</div>';
  }

  function offseasonCard() {
    const c = STATE.career; const r = c.offseason;
    if (!r) return '';
    let h = '<div class="card offseason"><div class="kicker">' + L('SEZON SONU RAPORU', 'END OF SEASON REPORT') + ' · ' + c.season + '</div><h2>' + L('Sezon bitti!', 'Season over!') + '</h2><div class="os-grid">';
    h += '<div class="os-box"><span>' + L('Lig sıralaması', 'League rank') + '</span><b>#' + (r.rank || '-') + '</b></div>';
    h += '<div class="os-box"><span>' + L('Hedef', 'Objective') + '</span><b class="' + (r.objectiveMet ? 'pos' : 'neg') + '">' + (r.objectiveMet ? L('Tamamlandı', 'Met') : L('Tamamlanamadı', 'Missed')) + '</b></div>';
    h += '<div class="os-box"><span>' + L('Şampiyon', 'Champion') + '</span><b>' + (r.champion ? Game.team(r.champion).name : '-') + '</b></div>';
    h += '<div class="os-box"><span>' + L('Sponsor geliri', 'Sponsor income') + '</span><b>' + U.money(r.sponsor) + '</b></div>';
    if (c.mode === 'manager') h += '<div class="os-box"><span>' + L('Yönetim güveni', 'Board confidence') + '</span><b>' + r.newConf + '%</b></div>';
    h += '</div>';
    if (c.mode === 'player' && r.myPerf) {
      const perfs = r.myPerf;
      const isMvp = c.awards && c.awards.mvp && c.awards.mvp.pid === c.playerId;
      const isRookie = c.awards && c.awards.rookie && c.awards.rookie.pid === c.playerId;
      h += '<div class="my-gen">' + L('Sezon performansın:', 'Your season:') + ' <b>' + perfs.maps + '</b> ' + L('harita', 'maps') + ' · K/D/A <b>' + perfs.k + '/' + perfs.d + '/' + perfs.a + '</b> · ACS <b>' + perfs.acs + '</b> · ' + L('Reyting', 'Rating') + ' <b>' + perfs.rating.toFixed(2) + '</b>' +
        (isMvp ? ' · <span class="chip gold">' + L('LİG MVP', 'LEAGUE MVP') + '</span>' : '') + (isRookie ? ' · <span class="chip gold">' + L('YILIN ÇAYLAĞI', 'ROOKIE OF THE YEAR') + '</span>' : '') + '</div>';
    }
    if (r.growth.length) h += '<h4>' + L('Gelişen oyuncular', 'Player growth') + '</h4><div class="chips">' + r.growth.map(function (g) {
      return '<span class="chip ' + (g.d > 0 ? 'up' : 'down') + '">' + U.esc(g.name) + ' ' + (g.d > 0 ? '+' : '') + g.d + ' → ' + g.ovr + ' (' + g.age + ')</span>';
    }).join('') + '</div>';
    if (r.departures.length) h += '<h4>' + L('Sözleşmesi bitenler (serbest kaldı)', 'Expired contracts (free agents)') + '</h4><div class="chips">' + r.departures.map(function (g) {
      return '<span class="chip">' + U.esc(g.name) + ' (' + g.ovr + ')</span>';
    }).join('') + '</div><p class="muted small">' + L('Transferler sekmesinden serbest oyuncular arasından yeniden kadroya katabilirsin.', 'You can re-sign them from the free agents in the Transfers tab.') + '</p>';
    if (r.retired.length) h += '<h4>' + L('Emekli olanlar', 'Retirements') + '</h4><div class="chips">' + r.retired.map(function (g) { return '<span class="chip">' + U.esc(g.name) + ' (' + g.age + ')</span>'; }).join('') + '</div>';
    if (r.youth.length) h += '<h4>' + L('Yeni genç yetenekler (serbest oyuncu)', 'New prospects (free agents)') + '</h4><div class="chips">' + r.youth.map(function (y) {
      return '<span class="chip">' + U.esc(y.name) + ' · ' + roleName(y.role) + ' · ' + y.age + ' ' + L('yaş', 'yo') + ' · ' + y.ovr + '/' + y.pot + '</span>';
    }).join('') + '</div>';
    h += awardsBlock(r.awards);
    if(STATE.career.jobs?.length)return h+'<h3>Yönetim sözleşmeni sonlandırdı</h3><p>Yeni sezonda çalışacağın kulübü seç.</p>'+STATE.career.jobs.map(id=>'<button class="btn" data-act="nextSeason" data-id="'+U.esc(id)+'">'+U.esc(Game.team(id).name)+'</button>').join(' ')+'</div>'
    h += '<div class="btn-row center"><button class="btn primary big" data-act="nextSeason">' + L('Yeni Sezona Başla', 'Start Next Season') + '</button></div></div>';
    return h;
  }

  function tabSettings() {
    const exp = Game.exportSave();
    return '<div class="cols"><div class="col-main card"><h3>' + L('Ayarlar', 'Settings') + '</h3>' +
      '<h4>' + L('Dil', 'Language') + '</h4><div class="pills"><button class="pill ' + (STATE.lang === 'tr' ? 'on' : '') + '" data-act="setLang" data-v="tr">Türkçe</button><button class="pill ' + (STATE.lang === 'en' ? 'on' : '') + '" data-act="setLang" data-v="en">English</button></div>' +
      '<h4>' + L('Kaydı Dışa Aktar', 'Export Save') + '</h4><p class="muted small">' + L('Aşağıdaki metni kopyala ve güvenli bir yere kaydet.', 'Copy the text below and keep it somewhere safe.') + '</p>' +
      '<textarea class="input mono" id="exp-text" rows="3" readonly>' + U.esc(exp) + '</textarea><div class="btn-row"><button class="btn small" data-act="copyExport">' + L('Kopyala', 'Copy') + '</button></div>' +
      '<h4>' + L('Kaydı İçe Aktar', 'Import Save') + '</h4><textarea class="input mono" id="imp-text" rows="3" placeholder="' + L('Kayıt metnini buraya yapıştır...', 'Paste save text here...') + '"></textarea><div class="btn-row"><button class="btn small" data-act="doImport">' + L('İçe Aktar', 'Import') + '</button></div>' +
      '</div><div class="col-side card"><h3>' + L('Kariyer', 'Career') + '</h3><p class="muted small">' + L('Oyun her hafta otomatik olarak tarayıcına kaydedilir.', 'The game auto-saves to your browser every week.') + '</p>' +
      '<div class="btn-row"><button class="btn" data-act="goHome">' + L('Ana Menüye Dön', 'Back to Main Menu') + '</button><button class="btn danger" data-act="deleteSave">' + L('Kaydı Sil', 'Delete Save') + '</button></div></div></div>';
  }

  function langSwitch() {
    return '<div class="lang-switch"><button class="' + (STATE.lang === 'tr' ? 'on' : '') + '" data-act="setLang" data-v="tr">TR</button><button class="' + (STATE.lang === 'en' ? 'on' : '') + '" data-act="setLang" data-v="en">EN</button></div>';
  }

  function renderHome() {
    return Studio.home(langSwitch()) + '<footer class="foot">' + L('Kadrolar Aralık 2026 VCT 2026/27 verilerine dayanır. Bazı roller ve yaşlar tahminidir. Harita ve ajan görselleri Riot Games\'e aittir (valorant-api.com). Bu bir hayran projesidir.', 'Rosters are based on December 2026 VCT 2026/27 data. Some roles and ages are estimated. Map and agent images belong to Riot Games (via valorant-api.com). This is a fan project.') + '</footer></div>';
  }

  function renderManagerSetup() {
    const ms = STATE.ms;
    const teams = DB.teams.filter(function (t) { return (Qualifiers.category(t.id)||t.region) === ms.region; });
    return '<div class="page"><div class="topbar"><button class="btn ghost" data-act="goHome">← ' + L('Geri', 'Back') + '</button><div class="brand">VALORANT <span>CAREER</span></div>' + langSwitch() + '</div>' +
      '<div class="btn-row"><button class="btn" data-act="jobs">İş tekliflerini gör</button><button class="btn" data-act="found">Organizasyon kur</button></div>'+
      '<h2 class="page-title">' + L('Takımını Seç', 'Choose Your Team') + '</h2>' +
      '<div class="form-row narrow"><label>' + L('Menajer Adı', 'Manager Name') + '</label><input class="input" data-input="msName" maxlength="24" value="' + U.esc(ms.name) + '" placeholder="' + L('Adın', 'Your name') + '"></div>' +
      '<div class="pills">' + Qualifiers.categories.map(function (r) { return '<button class="pill ' + (r.id === ms.region ? 'on' : '') + '" data-act="msRegion" data-r="' + r.id + '">' + L(r.tr, r.en) + '</button>'; }).join('') + '</div>' +
      '<div class="team-grid">' + teams.map(function (t) { return teamCard(t, ms.teamId === t.id, 'msTeam'); }).join('') + '</div>' +
      '<div class="sticky-cta"><button class="btn primary big" data-act="startManager"' + (ms.teamId ? '' : ' disabled') + '>' + L('Kariyere Başla', 'Start Career') + '</button></div></div>';
  }

  function renderPlayerSetup() {
    const ps = STATE.ps;
    const ROLE_OPTS = ['duelist', 'initiator', 'controller', 'sentinel', 'flex'];
    const countries = Object.keys(DB.countries).sort(function (a, b) { return countryName(a).localeCompare(countryName(b)); });
    const teams = DB.teams.filter(function (t) { return (Qualifiers.category(t.id)||t.region) === ps.region; });
    return '<div class="page"><div class="topbar"><button class="btn ghost" data-act="goHome">← ' + L('Geri', 'Back') + '</button><div class="brand">VALORANT <span>CAREER</span></div>' + langSwitch() + '</div>' +
      '<h2 class="page-title">' + L('Kendi Oyuncunu Yarat', 'Create Your Player') + '</h2><div class="grid2">' +
      '<div class="card"><h3>' + L('1. Kimlik', '1. Identity') + '</h3>' +
      '<div class="form-row"><label>' + L('Oyuncu Adı (takma ad)', 'Player Handle') + '</label><input class="input" data-input="psName" maxlength="16" value="' + U.esc(ps.name) + '" placeholder="ör. zeyx"></div>' +
      '<div class="form-row two"><div><label>' + L('Rol', 'Role') + '</label><select class="input" data-change="psRole">' + ROLE_OPTS.map(function (r) { return '<option value="' + r + '"' + (ps.role === r ? ' selected' : '') + '>' + roleName(r) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + L('Ülke', 'Country') + '</label><select class="input" data-change="psCountry">' + countries.map(function (c) { return '<option value="' + c + '"' + (ps.country === c ? ' selected' : '') + '>' + countryName(c) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="form-row"><label>' + L('Yaş', 'Age') + '</label><div class="pills">' + [16, 17, 18, 19].map(function (a) { return '<button class="pill ' + (ps.age === a ? 'on' : '') + '" data-act="psAge" data-v="' + a + '">' + a + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="card"><h3>' + L('2. Oyun Tarzı', '2. Archetype') + '</h3><div class="arch-grid">' + DB.archetypes.map(function (a) {
        return '<button class="arch-card ' + (ps.arch === a.id ? 'on' : '') + '" data-act="psArch" data-v="' + a.id + '"><b>' + L(a.tr, a.en) + '</b><span>' + L(a.desc_tr, a.desc_en) + '</span></button>';
      }).join('') + '</div></div></div>' +
      '<div class="card"><h3>' + L('3. Başlangıç Takımın', '3. Starting Team') + '</h3><div class="pills">' + Qualifiers.categories.map(function (r) { return '<button class="pill ' + (r.id === ps.region ? 'on' : '') + '" data-act="psRegion" data-r="' + r.id + '">' + L(r.tr, r.en) + '</button>'; }).join('') + '</div>' +
      '<div class="team-grid">' + teams.map(function (t) { return teamCard(t, ps.teamId === t.id, 'psTeam'); }).join('') + '</div>' +
      '<p class="muted small">' + L('Genç bir oyuncu olarak (62 genel puan) başlarsın. İyi performans gösterdikçe daha büyük takımlardan teklifler gelir.', 'You start as a young prospect (62 overall). Perform well to get offers from bigger teams.') + '</p></div>' +
      '<div class="sticky-cta"><button class="btn primary big" data-act="startPlayerCareer"' + (ps.teamId && ps.name.trim() ? '' : ' disabled') + '>' + L('Kariyere Başla', 'Start Career') + '</button></div></div>';
  }

  function renderHub() {
    const c = STATE.career;
    const t = Game.team(c.userTeamId);
    const isM = c.mode === 'manager';
    const tabs = isM
      ? [['overview', L('Genel', 'Overview')], ['squad', L('Kadro', 'Squad')], ['tactics', L('Taktik', 'Tactics')], ['training', L('Antrenman', 'Training')], ['transfers', L('Transferler', 'Transfers')], ['league', L('Turnuva', 'Events')], ['news', L('Haberler', 'News')], ['settings', L('Ayarlar', 'Settings')]]
      : [['p_overview', L('Genel', 'Overview')], ['p_train', L('Gelişim', 'Development')], ['p_league', L('Turnuva', 'Events')], ['p_career', L('Kariyer', 'Career')], ['settings', L('Ayarlar', 'Settings')]];
    if(isM)tabs.splice(2,0,['office',L('Yönetim','Office')]);
    tabs.splice(1,0,["club",L("Kulüp","Club")]);
    if (!tabs.some(function (x) { return x[0] === STATE.tab; })) STATE.tab = tabs[0][0];
    const pending = c.inbox.filter(function (o) { return o.status === 'pending'; }).length;
    const tab = STATE.tab;
    const content = (tab==='overview'?Season.dashboard()+Office.overview():tab==='squad'?Office.strength():'')+(tab==='tactics'?Lineups.editor():'')+(tabFns[tab] ? tabFns[tab]() : '');
    let head;
    if (isM) {
      head = '<div class="hstat"><span>' + L('Bütçe', 'Budget') + '</span><b class="' + (c.budget < 0 ? 'neg' : '') + '">' + U.money(c.budget) + '</b></div>' +
        '<div class="hstat"><span>' + L('Maaş', 'Wages') + '</span><b>' + U.money(Game.wageBill(c.userTeamId)) + '/' + L('ay', 'mo') + '</b></div>' +
        '<div class="hstat"><span>' + L('Kadro', 'Squad') + '</span><b>' + c.players.filter(function (p) { return p.teamId === c.userTeamId; }).length + '/8</b></div>' +
        '<div class="hstat wide"><span>' + L('Hedef', 'Target') + '</span><b>' + Game.objectiveText(c.board) + '</b></div>';
    } else {
      const me = Game.pl(c.playerId);
      head = '<div class="hstat"><span>OVR</span><b>' + me.ovr + '</b></div><div class="hstat"><span>' + L('Maaş', 'Wage') + '</span><b>' + U.money(me.wage) + '/' + L('ay', 'mo') + '</b></div>' +
        '<div class="hstat"><span>' + L('Sözleşme', 'Contract') + '</span><b>' + me.contract + ' ' + L('yıl', 'yr') + '</b></div><div class="hstat"><span>' + L('Değer', 'Value') + '</span><b>' + U.money(Game.valueFor(me)) + '</b></div>';
    }
    return '<div class="page hub"><header class="hub-head"><div class="hh-left">' + crest(t, true) + '<div><div class="hh-team">' + t.name + '</div><div class="muted small">' + weekLabel() + (isM ? '' : ' · ' + L('Oyuncu', 'Player') + ': ' + U.esc(Game.pl(c.playerId).name)) + '</div></div></div>' +
      '<div class="hh-stats">' + head + '</div><div class="hh-right"><button class="btn small" data-act="fullscreen" title="Tam ekran">⛶</button>' + langSwitch() + '<button class="btn ghost small" data-act="goHome">' + L('Menü', 'Menu') + '</button></div></header>' +
      '<div class="hub-layout"><aside class="sidebar"><div class="rail-brand">VCT <b>CAREER</b></div><nav class="sidenav">' + tabs.map(function (x) {
        const replies=(c.talks||[]).filter(Review.ready).length;
        const badge = x[0]==='transfers'&&replies ? '<span class="badge">'+replies+'</span>' : (pending && (x[0] === 'news' || x[0] === 'p_overview' || x[0] === 'p_career')) ? '<span class="badge">' + pending + '</span>' : '';
        return '<button class="nav-btn' + (tab === x[0] ? ' on' : '') + '" data-act="tab" data-t="' + x[0] + '"><span><img class="rail-icon" alt="" src="assets/navigation/' + (x[0]==='office'?'p_career':x[0]) + '.svg">' + x[1] + '</span>' + badge + '</button>';
      }).join('') + '</nav><div class="side-foot"><div class="muted small">VCT ' + c.season + ' · Yuva '+Game.slot()+'</div><div class="side-phase">' + Game.phaseLabel(c.phase) + '</div></div></aside>' +
      '<main class="hub-body">' + content + '</main></div></div>';
  }

  function render() {
    const v = STATE.view;
    let html = '';
    if (v === 'home') html = renderHome();
    else if (v === 'managerSetup') html = renderManagerSetup();
    else if (v === 'playerSetup') html = renderPlayerSetup();
    else if (v === 'match') html = matchFns.html ? matchFns.html() : renderHub();
    else html = STATE.career ? renderHub() : renderHome();
    const app = $('app');
    document.documentElement.lang = STATE.lang;
    app.innerHTML = (STATE.saveFailed ? '<div role="alert" class="save-warning">' + L('Kayıt başarısız. Ayarlardan kariyerini dışa aktar.', 'Save failed. Export your career in Settings.') + '</div>' : '') + html;
    if (v === 'match' && STATE.match && STATE.match.phase === 'live' && matchFns.bootstrap) matchFns.bootstrap();
    window.scrollTo(0, 0);
  }

  function toast(msg, ok) {
    const root = $('toast-root'); if (!root) return;
    const d = document.createElement('div');
    d.className = 'toast ' + (ok === false ? 'bad' : ok === true ? 'good' : '');
    d.textContent = msg;
    root.appendChild(d);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }
  function modal(html) {
    const root = $('modal-root'); if (!root) return;
    root.innerHTML = '<div class="modal-bg" data-act="modalBg"><div class="modal">' + html + '</div></div>';
  }
  function closeModal() { const root = $('modal-root'); if (root) root.innerHTML = ''; }

  return {
    $: $, crest: crest, avatar: avatar, avatarFor: avatarFor, agentFor: agentFor, ovrCls: ovrCls, ovrBadge: ovrBadge, roleTag: roleTag, bar: bar, regionName: regionName,
    weekLabel: weekLabel, newsList: newsList, standingsTable: standingsTable, inboxList: inboxList, offerHistory: offerHistory,
    teamCard: teamCard, nextMatchCard: nextMatchCard, offseasonCard: offseasonCard, awardsBlock: awardsBlock,
    tabSettings: tabSettings, langSwitch: langSwitch, render: render, toast: toast, modal: modal, closeModal: closeModal,
    journal: Studio.journal, tabFns: tabFns, matchFns: matchFns
  };
})();
