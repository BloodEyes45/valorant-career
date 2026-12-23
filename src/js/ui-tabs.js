/* Sekme içerikleri: yönetici ve oyuncu sekmeleri */
(function () {
  const ROLE_OPTS = ['duelist', 'initiator', 'controller', 'sentinel', 'flex'];
  const STYLE_INFO = {
    aggressive: { tr: 'Agresif', en: 'Aggressive', dtr: 'Hücumda güçlü, savunmada riskli.', den: 'Strong on attack, risky on defense.' },
    balanced: { tr: 'Dengeli', en: 'Balanced', dtr: 'Her iki tarafta da istikrarlı.', den: 'Steady on both sides.' },
    passive: { tr: 'Pasif', en: 'Passive', dtr: 'Savunmada güçlü, hücumda yavaş.', den: 'Strong on defense, slow on attack.' }
  };
  const FOCUS_INFO = {
    aim: { tr: 'Nişan', en: 'Aim', dtr: 'Duelist ve flex oyuncuları daha hızlı gelişir.', den: 'Duelists and flex players develop faster.' },
    utility: { tr: 'Yetenek / Destek', en: 'Utility', dtr: 'Initiator ve controller oyuncuları daha hızlı gelişir.', den: 'Initiators and controllers develop faster.' },
    discipline: { tr: 'Disiplin', en: 'Discipline', dtr: 'Sentinel ve controller oyuncuları daha hızlı gelişir.', den: 'Sentinels and controllers develop faster.' },
    rest: { tr: 'Dinlenme', en: 'Rest', dtr: 'Enerji toplanır, gelişim yavaşlar.', den: 'Recover energy, slower growth.' }
  };
  const INTENSITY = { light: { tr: 'Hafif', en: 'Light' }, normal: { tr: 'Normal', en: 'Normal' }, hard: { tr: 'Sert', en: 'Hard' } };
  const BR_TOTAL = { masters1: 4, playoffs: 3, champions: 4 };
  const BR_NAMES = {
    masters1: [{ tr: 'Son 16', en: 'Round of 16' }, { tr: 'Çeyrek Final', en: 'Quarterfinals' }, { tr: 'Yarı Final', en: 'Semifinals' }, { tr: 'Final', en: 'Final' }],
    champions: [{ tr: 'Son 16', en: 'Round of 16' }, { tr: 'Çeyrek Final', en: 'Quarterfinals' }, { tr: 'Yarı Final', en: 'Semifinals' }, { tr: 'Final', en: 'Final' }],
    playoffs: [{ tr: '1. Tur', en: 'Round 1' }, { tr: 'Yarı Final', en: 'Semifinals' }, { tr: 'Final', en: 'Final' }]
  };
  const UIR = UI.tabFns;
  UIR.settings = UI.tabSettings;
  const crest = UI.crest, ovrBadge = UI.ovrBadge, roleTag = UI.roleTag, bar = UI.bar;

  /* ---------- Yönetici: Genel ---------- */
  UIR.overview = function () {
    const c = STATE.career;
    const rg = Game.team(c.userTeamId).region;
    return '<div class="cols"><div class="col-main">' + (c.phase === 'offseason' ? UI.offseasonCard() : UI.nextMatchCard()) + UI.journal() +
      '<div class="card"><h3>' + L('Hızlı Bilgi', 'Quick Info') + '</h3><div class="os-grid">' +
      '<div class="os-box"><span>' + L('En iyi beş', 'Best five') + '</span><b>' + Game.teamStrength(c.userTeamId).toFixed(1) + '</b></div>' +
      '<div class="os-box"><span>' + L('Yönetim güveni', 'Board confidence') + '</span><b>' + c.board.confidence + '%</b></div>' +
      '<div class="os-box"><span>' + L('Hedef', 'Objective') + '</span><b class="smallb">' + Game.objectiveText(c.board) + '</b></div>' +
      '<div class="os-box"><span>' + L('Bölge', 'Region') + '</span><b>' + UI.regionName(rg) + '</b></div></div></div>' +
      '</div><div class="col-side"><div class="card"><h3>' + (c.tour?.qualifying?'Bölgesel elemeler':L('Şampiyonluk Puanı', 'Championship Points')) + ' <span class="muted small">' + UI.regionName(c.tour?.qualifying||rg) + '</span></h3>' + (c.tour?.qualifying?Qualifiers.table(c.paths[c.tour.qualifying]):UI.standingsTable(rg, true)) + '</div>' +
      '<div class="card"><h3>' + L('Son Haberler', 'Latest News') + '</h3>' + UI.newsList(6) + '</div></div></div>';
  };

  /* ---------- Yönetici: Kadro ---------- */
  UIR.squad = function () {
    const c = STATE.career;
    const roster = c.players.filter(function (p) { return p.teamId === c.userTeamId; }).sort(function (a, b) { return b.ovr - a.ovr; });
    const line = (c.tactics && c.tactics.lineup) || [];
    const rows = roster.map(function (p) {
      return '<tr' + (line.indexOf(p.id) >= 0 ? ' class="in-line"' : '') + '><td class="tcell"><span class="pcell">' + UI.avatarFor(p) + '<span>' + (line.indexOf(p.id) >= 0 ? '<span class="starter-dot" title="İlk 5"></span>' : '') + '<b>' + U.esc(p.name) + '</b><div class="muted small">' + L('Potansiyel', 'Potential') + ' ' + p.pot + '</div></span></span></td>' +
        '<td>' + roleTag(p.role) + '<div class="muted small">' + countryName(p.country) + ' · ' + p.age + '</div></td><td>' + ovrBadge(p.ovr) + '</td>' +
        '<td>' + bar(p.form, 'form') + '</td><td>' + bar(p.energy, 'energy') + '</td><td>' + bar(p.morale, 'morale') + '</td>' +
        '<td>' + U.money(p.wage) + '<div class="muted small">' + p.contract + ' ' + L('yıl', 'yr') + '</div></td><td>' + U.money(Game.valueFor(p)) + '</td>' +
        '<td class="acts"><button class="btn small" data-act="openRenew" data-pid="' + p.id + '">' + L('Sözleşme', 'Renew') + '</button><button class="btn small danger" data-act="sellPlayer" data-pid="' + p.id + '">' + L('Sat', 'Sell') + '</button></td></tr>';
    }).join('');
    const avgAge = (roster.reduce(function (s, p) { return s + p.age; }, 0) / Math.max(1, roster.length)).toFixed(1);
    const avgOvr = (roster.reduce(function (s, p) { return s + p.ovr; }, 0) / Math.max(1, roster.length)).toFixed(1);
    return '<div class="card"><div class="card-head"><h3>' + L('Kadro', 'Squad') + '</h3><span class="muted small">' + L('İlk 5 Taktik sekmesinden seçilir', 'Starting 5 is set in Tactics') + ' · ' + L('Yaş ort.', 'Avg age') + ' ' + avgAge + ' · ' + L('Ort. OVR', 'Avg OVR') + ' ' + avgOvr + '</span></div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>' + L('Oyuncu', 'Player') + '</th><th>' + L('Rol / Ülke', 'Role / Country') + '</th><th>OVR</th><th>' + L('Form', 'Form') + '</th><th>' + L('Enerji', 'Energy') + '</th><th>' + L('Moral', 'Morale') + '</th><th>' + L('Maaş / Sözleşme', 'Wage / Contract') + '</th><th>' + L('Değer', 'Value') + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="muted small">' + L('Enerjisi düşük oyuncular maçta daha az verimli olur. Antrenman sekmesinden haftalık planı ayarla.', 'Low-energy players perform worse in matches. Set the weekly plan in Training.') + '</p></div>';
  };

  /* ---------- Yönetici: Taktik ---------- */
  UIR.tactics = function () {
    const c = STATE.career; const t = c.tactics;
    const roster = c.players.filter(function (p) { return p.teamId === c.userTeamId; }).sort(function (a, b) { return b.ovr - a.ovr; });
    const styles = ['aggressive', 'balanced', 'passive'].map(function (k) {
      return '<button class="style-card' + (t.style === k ? ' on' : '') + '" data-act="setStyle" data-v="' + k + '"><b>' + L(STYLE_INFO[k].tr, STYLE_INFO[k].en) + '</b><span>' + L(STYLE_INFO[k].dtr, STYLE_INFO[k].den) + '</span></button>';
    }).join('');
    const rows = roster.map(function (p) {
      const inLine = t.lineup.indexOf(p.id) >= 0;
      const agentList = p.role === 'flex' ? DB.allAgents : DB.agents[p.role];
      const cur = (t.agents && t.agents[p.id]) || '';
      return '<div class="tac-row' + (inLine ? ' in' : '') + '"><button class="tac-toggle" data-act="toggleLineup" data-pid="' + p.id + '">' + (inLine ? '✓ ' + L('İlk 5', 'Starter') : '+ ' + L('Yedek', 'Bench')) + '</button>' +
        '<div class="tac-name">' + UI.avatarFor(p) + '<b>' + U.esc(p.name) + '</b><div class="muted small">' + roleName(p.role) + ' · ' + countryName(p.country) + ' · ' + p.age + '</div></div>' + ovrBadge(p.ovr) +
        (inLine ? '<select aria-label="Genel ajan" class="input mini" data-change="setAgent" data-pid="' + p.id + '">' + agentList.map(function (a) { return '<option' + (a === cur ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select>' +
          '<button class="btn small' + (t.igl === p.id ? ' primary' : '') + '" data-act="setIgl" data-pid="' + p.id + '">' + (t.igl === p.id ? 'IGL ✓' : 'IGL') + '</button>' : '<span class="muted small">—</span>') + '</div>';
    }).join('');
    const lineOvr = t.lineup.map(function (id) { return Game.pl(id); }).filter(Boolean);
    const avg = lineOvr.length ? (lineOvr.reduce(function (s, p) { return s + p.ovr; }, 0) / lineOvr.length).toFixed(1) : '-';
    return '<div class="cols"><div class="col-main card"><h3>' + L('İlk 5 ve genel ajanlar', 'Starting 5 and default agents') + '</h3>' +
      '<p class="muted small">' + L('Tam 5 oyuncu seçili olmalı. IGL (oyun içi lider) takıma küçük bir bonus verir. Yedek oyuncular maçta oynamaz.', 'Exactly 5 players must be selected. The IGL (in-game leader) gives a small team bonus. Bench players do not play.') + '</p><div class="tac-list">' + rows + '</div></div>' +
      '<div class="col-side"><div class="card"><h3>' + L('Oyun Tarzı', 'Playstyle') + '</h3><div class="style-list">' + styles + '</div></div>' +
      '<div class="card"><h3>Taraf planları</h3>'+['atk','def'].map(side=>'<p>'+(side==='atk'?'Hücum':'Savunma')+'</p>'+['balanced','aggressive','passive'].map((style,i)=>'<button class="pill '+((c.sidePlans?.[side]||t.style)===style?'on':'')+'" data-act="sidePlan" data-side="'+side+'" data-v="'+style+'">'+['Dengeli','Agresif','Kontrollü'][i]+'</button>').join('')).join('')+'</div><div class="card"><h3>' + L('Özet', 'Summary') + '</h3><div class="muted small">' + L('Seçili ilk 5 ortalaması: ', 'Starting 5 average: ') + '<b>' + avg + '</b></div></div></div></div>';
  };

  /* ---------- Yönetici: Antrenman ---------- */
  function focusButtons(cur) {
    return ['aim', 'utility', 'discipline', 'rest'].map(function (k) {
      return '<button class="style-card' + (cur === k ? ' on' : '') + '" data-act="setFocus" data-v="' + k + '"><b>' + L(FOCUS_INFO[k].tr, FOCUS_INFO[k].en) + '</b><span>' + L(FOCUS_INFO[k].dtr, FOCUS_INFO[k].den) + '</span></button>';
    }).join('');
  }
  function intensityButtons(cur) {
    return ['light', 'normal', 'hard'].map(function (k) {
      return '<button class="pill' + (cur === k ? ' on' : '') + '" data-act="setIntensity" data-v="' + k + '">' + L(INTENSITY[k].tr, INTENSITY[k].en) + '</button>';
    }).join('');
  }


  UIR.training = function () {
    const c = STATE.career; const tr = c.training;
    const roster = c.players.filter(function (p) { return p.teamId === c.userTeamId; }).sort(function (a, b) { return b.ovr - a.ovr; });
    const rows = roster.map(function (p) {
      return '<tr><td class="tcell"><b>' + U.esc(p.name) + '</b> <span class="muted small">' + roleName(p.role) + '</span></td><td>' + ovrBadge(p.ovr) + '</td><td>' + bar(p.energy, 'energy') + '</td><td>' + bar(p.form, 'form') + '</td>' +
        '<td><span class="xpbar"><i style="width:' + Math.min(100, p.xp) + '%"></i></span> ' + p.xp + '/100</td></tr>';
    }).join('');
    return '<div class="cols"><div class="col-main card"><h3>' + L('Haftalık Antrenman Planı', 'Weekly Training Plan') + '</h3><h4>' + L('Odak', 'Focus') + '</h4><div class="style-list">' + focusButtons(tr.focus) + '</div>' +
      '<h4>' + L('Yoğunluk', 'Intensity') + '</h4><div class="pills">' + intensityButtons(tr.intensity) + '</div>' +
      '<p class="muted small">' + Review.note(tr) + ' ' + L('Her 100 XP, potansiyele kadar +1 genel puan demektir.', 'Every 100 XP gives +1 overall up to potential.') + '</p></div>' +
      '<div class="col-side card"><h3>' + L('Oyuncu Durumu', 'Player Condition') + '</h3><div class="table-wrap"><table class="table small"><thead><tr><th>' + L('Oyuncu', 'Player') + '</th><th>OVR</th><th>' + L('Enerji', 'Energy') + '</th><th>' + L('Form', 'Form') + '</th><th>XP</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></div>';
  };

  /* ---------- Yönetici: Transferler ---------- */
  function marketListHtml() {
    const c = STATE.career; const mk = STATE.market || {};
    const q = (mk.q || '').toLowerCase();
    let list = c.players.filter(function (p) { return p.teamId !== c.userTeamId; });
    if (mk.role) list = list.filter(function (p) { return p.role === mk.role; });
    if (mk.team === 'fa') list = list.filter(function (p) { return !p.teamId; });
    else if (mk.team && mk.team !== 'all') list = list.filter(function (p) { return p.teamId === mk.team; });
    if (q) list = list.filter(function (p) { return p.name.toLowerCase().indexOf(q) >= 0; });
    const sort = mk.sort || 'ovr';
    list.sort(function (a, b) {
      if (sort === 'ovr') return b.ovr - a.ovr;
      if (sort === 'value') return Game.valueFor(b) - Game.valueFor(a);
      if (sort === 'age') return a.age - b.age || b.ovr - a.ovr;
      return a.name.localeCompare(b.name);
    });
    const total = list.length;
    list = list.slice(0, 80);
    if (!list.length) return '<div class="muted">' + L('Oyuncu bulunamadı.', 'No players found.') + '</div>';
    const rows = list.map(function (p) {
      const t = p.teamId ? Game.team(p.teamId) : null;
      const val = p.teamId ? Game.valueFor(p) : 0;
      return '<tr><td class="tcell"><span class="pcell">' + UI.avatarFor(p) + '<span><b>' + U.esc(p.name) + '</b>' + (p.youth ? ' <span class="chip small">' + L('genç', 'youth') + '</span>' : '') + '</span></span></td>' +
        '<td>' + (t ? crest(t) + ' <span class="muted small">' + t.name + '</span>' : '<span class="chip small">' + L('Serbest', 'Free') + '</span>') + '</td>' +
        '<td>' + roleTag(p.role) + '</td><td>' + p.age + '</td><td>' + ovrBadge(p.ovr) + '<div class="muted small">' + L('Pot.', 'Pot.') + ' ' + p.pot + '</div></td>' +
        '<td>' + (t ? U.money(val)+'<div class="pos">'+U.money(Review.fee(p))+'</div>' : '—') + '</td><td>' + U.money(p.wage) + '<div class="muted small">/' + L('ay', 'mo') + '</div></td>' +
        '<td><button class="btn small primary" data-act="openOffer" data-pid="' + p.id + '">' + L('Teklif Yap', 'Make Offer') + '</button></td></tr>';
    }).join('');
    return '<div class="muted small" style="margin-bottom:8px">' + total + ' ' + L('oyuncu bulundu', 'players found') + (total > 80 ? ' · ' + L('ilk 80 gösteriliyor', 'showing first 80') : '') + '</div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>' + L('Oyuncu', 'Player') + '</th><th>' + L('Takım', 'Team') + '</th><th>' + L('Rol', 'Role') + '</th><th>' + L('Yaş', 'Age') + '</th><th>OVR</th><th>' + L('Değer / Talep','Value / Ask') + '</th><th>' + L('Maaş', 'Wage') + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  UI.marketListHtml = marketListHtml;

  UIR.transfers = function () {
    const c = STATE.career; const mk = STATE.market;
    const teams = c.teams.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    return Desk.loans(c)+UI.inboxList()+Review.talks()+'<div class="card"><div class="card-head"><h3>' + L('Transfer Pazarı', 'Transfer Market') + '</h3><span class="muted small">' + L('Bütçe:', 'Budget:') + ' <b>' + U.money(c.budget) + '</b> · ' + L('Kadro:', 'Squad:') + ' ' + c.players.filter(function (p) { return p.teamId === c.userTeamId; }).length + '/8</span></div>' +
      '<div class="filters"><input class="input" id="mk-q" data-input="marketQ" placeholder="' + L('Oyuncu ara...', 'Search players...') + '" value="' + U.esc(mk.q) + '">' +
      '<select class="input" data-change="marketRole"><option value="">' + L('Tüm roller', 'All roles') + '</option>' + ROLE_OPTS.map(function (r) { return '<option value="' + r + '"' + (mk.role === r ? ' selected' : '') + '>' + roleName(r) + '</option>'; }).join('') + '</select>' +
      '<select class="input" data-change="marketTeam"><option value="all"' + (mk.team === 'all' ? ' selected' : '') + '>' + L('Tüm takımlar', 'All teams') + '</option><option value="fa"' + (mk.team === 'fa' ? ' selected' : '') + '>' + L('Serbest oyuncular', 'Free agents') + '</option>' +
      teams.map(function (t) { return '<option value="' + t.id + '"' + (mk.team === t.id ? ' selected' : '') + '>' + t.name + '</option>'; }).join('') + '</select>' +
      '<select class="input" data-change="marketSort"><option value="ovr"' + (mk.sort === 'ovr' ? ' selected' : '') + '>' + L('Genel puana göre', 'By overall') + '</option><option value="value"' + (mk.sort === 'value' ? ' selected' : '') + '>' + L('Değere göre', 'By value') + '</option><option value="age"' + (mk.sort === 'age' ? ' selected' : '') + '>' + L('Yaşa göre (genç)', 'By age (young)') + '</option><option value="name"' + (mk.sort === 'name' ? ' selected' : '') + '>' + L('İsme göre', 'By name') + '</option></select></div>' +
      '<div id="market-list">' + marketListHtml() + '</div></div>';
  };

  /* ---------- Turnuva sekmesi (iki mod ortak): CP tablosu + etaplar ---------- */
  const STAGE_NAMES = {
    playin: { tr: 'Play-in', en: 'Play-in' }, qf: { tr: 'Çeyrek Final', en: 'Quarterfinals' },
    sf: { tr: 'Yarı Final', en: 'Semifinals' }, final: { tr: 'Final', en: 'Final' },
    third: { tr: '3.lük Maçı', en: '3rd Place' }, swiss: { tr: 'Swiss', en: 'Swiss' },
    r16: { tr: 'Son 16', en: 'Round of 16' }
  };
  const EVENTS = ['kickoff', 'masters1', 'cup1', 'masters2', 'cup2', 'champions'];
  function resChip(r) {
    const map = {
      champion: { tr: '🏆 Şampiyon', en: '🏆 Champion' }, runnerUp: { tr: '🥈 Finalist', en: '🥈 Runner-up' },
      third: { tr: '🥉 3.', en: '🥉 3rd' }, top4: { tr: 'Yarı final', en: 'Semifinal' }, top8: { tr: 'Playoff', en: 'Playoff' },
      top16: { tr: 'Son 16', en: 'Round of 16' }, out: { tr: 'Elendi', en: 'Out' }
    };
    const x = map[r] || map.out;
    return L(x.tr, x.en);
  }
  function matchCard(m, c) {
    const A = m.a ? Game.team(m.a) : null, B = m.b ? Game.team(m.b) : null, done = m.played;
    const mine = m.a === c.userTeamId || m.b === c.userTeamId;
    return '<div class="br-match' + (done ? ' done' : '') + (mine ? ' me' : '') + '">' +
      '<div class="' + (done && m.w === m.a ? 'win' : '') + '"><span>' + (A ? A.name : '?') + '</span><b>' + (done ? m.sa : '') + '</b></div>' +
      '<div class="' + (done && m.w === m.b ? 'win' : '') + '"><span>' + (B ? B.name : '?') + '</span><b>' + (done ? m.sb : '') + '</b></div></div>';
  }
  function bracketHtml(br) {
    if (!br) return '<div class="muted small">' + L('Bu aşama henüz başlamadı.', 'This stage has not started yet.') + '</div>';
    const c = STATE.career;
    const keys = Object.keys(br.rounds).map(Number).sort(function (a, b) { return a - b; });
    let html = '<div class="bracket">';
    keys.forEach(function (r) {
      const rd = br.rounds[r];
      const nm = rd.title?{tr:rd.title,en:rd.title}:rd.stage==='ladder'?{tr:'Tur '+(r+1),en:'Round '+(r+1)}:rd.stage==='group'?{tr:'Grup '+(r+1),en:'Group '+(r+1)}:STAGE_NAMES[rd.stage] || { tr: 'Tur', en: 'Round' };
      html += '<div class="br-col"><div class="br-title">' + L(nm.tr, nm.en) + (rd.stage==='ladder'?' · '+br.limit+' yenilgi':'') + (br.type === 'swiss' ? ' ' + (r + 1) : '') + '</div>' +
        rd.matches.map(function (m) { return matchCard(m, c); }).join('') + '</div>';
    });
    if (!br.done) {
      html += '<div class="br-col"><div class="br-title">' + L('Sonraki Tur', 'Next Round') + '</div><div class="br-match tbd">—</div></div>';
    }
    html += '</div>';
    if (br.type === 'swiss') {
      const recs = Object.keys(br.records).map(function (t) { return { t: t, r: br.records[t] }; }).sort(function (a, b) { return b.r[0] - a.r[0] || a.r[1] - b.r[1]; });
      html += '<div class="swiss-rec">' + recs.map(function (x) {
        const t = Game.team(x.t), adv = x.r[0] >= 2, dead = x.r[1] >= 2;
        return '<span class="chip' + (adv ? ' gold' : dead ? ' dim' : '') + '">' + t.tag + ' ' + x.r[0] + '-' + x.r[1] + (adv ? ' ✓' : '') + '</span>';
      }).join('') + '</div>';
    }
    return html;
  }
  function userRegion() { return Game.team(STATE.career.userTeamId).region; }
  function phaseBracket(c) {
    const tour = c.tour; if (!tour) return '';
    if (tour.kind === 'regional') {
      const reg = STATE.leagueRegion || userRegion();
      return bracketHtml(tour.brackets[reg]);
    }
    if (tour.kind === 'masters') {
      return '<h4 class="sub-h">' + L('Swiss · 2 galibiyetle playoff', 'Swiss · 2 wins to advance') + '</h4>' + bracketHtml(tour.brackets.swiss) +
        '<h4 class="sub-h" style="margin-top:14px">' + L('Playoff (8 takım, çift eleme)', 'Playoffs (8 teams, double elimination)') + '</h4>' + bracketHtml(tour.brackets.playoffs);
    }
    return bracketHtml(tour.brackets.world);
  }
  function roadHtml() {
    const c = STATE.career;
    return '<div class="road">' + EVENTS.map(function (ph) {
      const ev = c.events[ph];
      const cur = c.phase === ph;
      const label = Game.phaseLabel(ph);
      let sub = cur ? L('● Devam ediyor','● In progress') : L('Yaklaşan','Upcoming');
      if (ev) sub = L('✓ Tamamlandı · ','✓ Completed · ') + resChip(ev.userResult) + ' · ' + L('Şampiyon', 'Winner') + ': ' + (Game.team(ev.champion) ? Game.team(ev.champion).name : '-');
      return '<div class="road-item' + (cur ? ' cur' : '') + (ev ? ' done' : '') + '"><span class="road-name">' + label + '</span><span class="road-sub small">' + sub + '</span></div>';
    }).join('') + '</div>';
  }
  function leagueContent() {
    const c = STATE.career;
    const myRegion = userRegion();
    if (!STATE.leagueRegion) STATE.leagueRegion = c.tour?.qualifying||myRegion;
    const reg = STATE.leagueRegion;
    const isReg = c.tour && c.tour.kind === 'regional';
    const regions = Qualifiers.categories.map(function (r) { return '<button class="pill' + (r.id === reg ? ' on' : '') + '" data-act="setLeagueRegion" data-r="' + r.id + '">' + L(r.tr, r.en) + '</button>'; }).join('');
    const mvp = Game.mvpRanking().slice(0, 10);
    const mvpRows = mvp.map(function (p, i) {
      const t = Game.team(p.teamId);
      return '<tr class="' + (c.playerId === p.pid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td class="tcell">' + UI.avatarFor(Game.pl(p.pid)) + '<span>' + U.esc(p.name) + '</span></td><td>' + roleTag(p.role) + '</td><td>' + p.maps + '</td><td>' + p.k + '/' + p.d + '</td><td>' + Math.round(p.acs) + '</td><td><b>' + p.rating.toFixed(2) + '</b></td></tr>';
    }).join('');
    const curHtml = c.paths?.[reg]?bracketHtml(c.paths[reg])+Object.entries(c.pathArchive||{}).filter(([,paths])=>paths?.[reg]).map(([phase,paths])=>'<details><summary>'+Game.compLabel(phase)+' • Arşiv</summary>'+Qualifiers.table(paths[reg])+bracketHtml(paths[reg])+'</details>').join(''):c.phase === 'offseason' ? '<div class="muted small">' + L('Sezon bitti. Yeni sezon Kickoff ile başlayacak.', 'Season is over. The new season starts with the Kickoff.') + '</div>' : phaseBracket(c);
    return '<div class="cols"><div class="col-main">' +
      '<div class="card"><h3>' + 'VCT ' + c.season + L(' Sezon Yolu',' Season Road') + '</h3>' + roadHtml() +
      '<p class="muted small">' + L('Kickoff, Stage 1 ve Stage 2 için 8 partner doğrudan katılır. Her etapta Avrupa’dan 2, Türkiye ve MENA’dan birer takım yeniden seçilir. Kickoff üç yenilgi, playofflar iki yenilgi sınırıyla oynanır. Büyük final tek BO5. İlk iki bölgesel etkinlikte ilk 3 Masters’a gider. Son bölgesel finalin iki takımı ve her bölgeden kalan en yüksek CP’li iki takım Champions’a gider.', 'Kickoff uses three losses, playoffs two, with a single BO5 final. Top three qualify for Masters. Each region sends both Stage 2 finalists and two CP leaders to Champions.') + '</p></div>' +
      '<div class="card"><div class="card-head"><h3>' + (c.paths?.[reg]?'Bölgesel elemeler':L('Şampiyonluk Puanı', 'Championship Points')) + ' <span class="muted small">' + UI.regionName(reg) + '</span></h3><div class="pills">' + regions + '</div></div>' + (c.paths?.[reg]?Qualifiers.table(c.paths[reg]):UI.standingsTable(reg)) +
      '<p class="muted small">' + (c.paths?.[reg]?'Eleme maçları CP kazandırmaz.':L('Galibiyet puanları · Kickoff 1, Cup 2, Masters 3, Champions 5. Derece primleri ayrıca eklenir. Eşit CP’de en yüksek OVR’li 5 oyuncunun güncel ortalaması, ardından takım kodu belirleyicidir. Transferler sıralamayı değiştirebilir.', 'Win points · Kickoff 1, Cup 2, Masters 3, Champions 5, plus placement bonuses. Ties use current top-five OVR average then team ID. Transfers can change the order.')) + '</p></div>' +
      '<div class="card"><h3>' + Game.phaseLabel(c.phase) + (isReg && c.tour && c.phase !== 'offseason' ? ' — ' + UI.regionName(reg) : '') + '</h3>' + curHtml + '</div></div>' +
      '<div class="col-side"><div class="card"><h3>' + L('Sezonun En İyi Oyuncuları', 'Season Player Rankings') + '</h3><div class="table-wrap"><table class="table small"><thead><tr><th>#</th><th>' + L('Oyuncu', 'Player') + '</th><th>' + L('Rol', 'Role') + '</th><th>' + L('Harita','Maps') + '</th><th>K/D</th><th>ACS</th><th>' + L('Reyting', 'Rating') + '</th></tr></thead><tbody>' + (mvpRows || '<tr><td colspan="7" class="muted">-</td></tr>') + '</tbody></table></div></div></div></div>';
  }
  UIR.league = leagueContent;
  UIR.p_league = leagueContent;

  /* ---------- Yönetici: Haberler ---------- */
  UIR.news = function () {
    return '<div class="cols"><div class="col-main card"><h3>' + L('Haberler', 'News') + '</h3>' + UI.newsList(40) + '</div>' +
      '<div class="col-side">' + UI.inboxList() + '<div class="card"><h3>' + L('Teklif Geçmişi', 'Offer History') + '</h3>' + UI.offerHistory() + '</div></div></div>';
  };

  /* ---------- Oyuncu modu sekmeleri ---------- */
  function attrBars(me) {
    const attrs = me.attr || {};
    const d = me.ovr - 62;
    const labels = { aim: { tr: 'Nişan', en: 'Aim' }, hs: { tr: 'Kafa vuruşu', en: 'Headshot' }, clutch: { tr: 'Kritik an', en: 'Clutch' }, movement: { tr: 'Hareket', en: 'Movement' }, support: { tr: 'Destek', en: 'Support' }, aggression: { tr: 'Agresiflik', en: 'Aggression' } };
    return Object.keys(labels).map(function (k) {
      const v = U.clamp((attrs[k] || 60) + d, 30, 99);
      return '<div class="attr-row"><span>' + L(labels[k].tr, labels[k].en) + '</span>' + bar(v, 'attr') + '</div>';
    }).join('');
  }

  UIR.p_overview = function () {
    const c = STATE.career; const me = Game.pl(c.playerId); const t = Game.team(c.userTeamId);
    const perf = Game.myPerf();
    const arch = DB.archetypes.find(function (a) { return a.id === me.arch; });
    return '<div class="cols"><div class="col-main">' + (c.phase === 'offseason' ? UI.offseasonCard() : UI.nextMatchCard()) + UI.journal() + UI.inboxList() +
      '<div class="card"><h3>' + L('Sezon Performansın', 'Your Season') + '</h3><div class="os-grid">' +
      '<div class="os-box"><span>' + L('Harita', 'Maps') + '</span><b>' + perf.maps + '</b></div><div class="os-box"><span>K / D / A</span><b>' + perf.k + ' / ' + perf.d + ' / ' + perf.a + '</b></div>' +
      '<div class="os-box"><span>ACS</span><b>' + perf.acs + '</b></div><div class="os-box"><span>' + L('Reyting', 'Rating') + '</span><b>' + perf.rating.toFixed(2) + '</b></div></div></div></div>' +
      '<div class="col-side"><div class="card player-card"><div class="pc-av">' + UI.avatarFor(me, 'big') + '</div><div class="pc-top">' + crest(t) + '<div><div class="pc-name">' + U.esc(me.name) + '</div><div class="muted small">' + roleName(me.role) + ' · ' + countryName(me.country) + ' · ' + me.age + ' ' + L('yaş', 'yo') + '</div><div class="muted small">' + t.name + '</div></div><div class="pc-ovr">' + me.ovr + '<span>OVR</span></div></div>' +
      (arch ? '<div class="muted small" style="margin:8px 0">' + L('Tarz', 'Archetype') + ': <b>' + L(arch.tr, arch.en) + '</b></div>' : '') + '<div class="attr-list">' + attrBars(me) + '</div>' +
      '<div class="muted small" style="margin-top:8px">' + L('Sözleşme:', 'Contract:') + ' ' + me.contract + ' ' + L('yıl', 'yr') + ' · ' + U.money(me.wage) + '/' + L('ay', 'mo') + '</div></div>' +
      '<div class="card"><h3>' + L('Son Haberler', 'Latest News') + '</h3>' + UI.newsList(6) + '</div></div></div>';
  };

  UIR.p_train = function () {
    const c = STATE.career; const me = Game.pl(c.playerId); const tr = c.training;
    return '<div class="cols"><div class="col-main card"><h3>' + L('Kişisel Antrenman', 'Personal Training') + '</h3><h4>' + L('Odak', 'Focus') + '</h4><div class="style-list">' + focusButtons(tr.focus) + '</div>' +
      '<h4>' + L('Yoğunluk', 'Intensity') + '</h4><div class="pills">' + intensityButtons(tr.intensity) + '</div>' +
      '<p class="muted small">' + Review.note(tr) + ' ' + L('Antrenman her hafta otomatik uygulanır. Maç oynadığın haftalarda daha çok XP kazanırsın. Farklı odaklar farklı roller için daha etkilidir.', 'Training applies automatically every week. You gain more XP in weeks you play. Different focuses suit different roles.') + '</p></div>' +
      '<div class="col-side card"><h3>' + L('Gelişim', 'Development') + '</h3><div class="pc-big">' + ovrBadge(me.ovr) + '<div><div class="muted small">' + L('Potansiyel', 'Potential') + '</div><b>' + me.pot + '</b></div></div>' +
      '<div class="xpbar big"><i style="width:' + Math.min(100, me.xp) + '%"></i></div><div class="muted small">XP: ' + me.xp + '/100 ' + L('(100 XP = +1 OVR)', '(100 XP = +1 OVR)') + '</div>' +
      '<h4>' + L('Enerji', 'Energy') + '</h4>' + bar(me.energy, 'energy') + '<h4>' + L('Form', 'Form') + '</h4>' + bar(me.form, 'form') + '</div></div>';
  };

  UIR.p_career = function () {
    const c = STATE.career; const me = Game.pl(c.playerId);
    const hist = c.history.slice().reverse();
    const rows = hist.map(function (h) {
      const t = Game.team(h.teamId);
      return '<tr><td>' + h.season + '</td><td class="tcell">' + (t ? crest(t) + '<span>' + t.name + '</span>' : '-') + '</td><td>#' + (h.rank || '-') + '</td><td>' + (h.champion ? Game.team(h.champion).name : '-') + '</td></tr>';
    }).join('');
    const ct = me.careerTotals || { maps: 0, k: 0, d: 0, a: 0, acsSum: 0, ratingSum: 0 };
    const tot = '<div class="os-grid"><div class="os-box"><span>' + L('Toplam harita', 'Total maps') + '</span><b>' + ct.maps + '</b></div><div class="os-box"><span>' + L('Toplam K/D/A', 'Total K/D/A') + '</span><b>' + ct.k + ' / ' + ct.d + ' / ' + ct.a + '</b></div>' +
      '<div class="os-box"><span>' + L('Ort. ACS', 'Avg ACS') + '</span><b>' + (ct.maps ? Math.round(ct.acsSum / ct.maps) : 0) + '</b></div><div class="os-box"><span>' + L('Ort. reyting', 'Avg rating') + '</span><b>' + (ct.maps ? (ct.ratingSum / ct.maps).toFixed(2) : '0.00') + '</b></div></div>';
    return '<div class="cols"><div class="col-main card"><h3>' + L('Kariyer Geçmişi', 'Career History') + '</h3><div class="table-wrap"><table class="table"><thead><tr><th>' + L('Sezon', 'Season') + '</th><th>' + L('Takım', 'Team') + '</th><th>' + L('Lig sırası', 'League rank') + '</th><th>' + L('Şampiyon', 'Champion') + '</th></tr></thead><tbody>' + (rows || '<tr><td colspan="4" class="muted">-</td></tr>') + '</tbody></table></div>' +
      '<h4>' + L('Kariyer Toplamı (tamamlanan sezonlar)', 'Career Totals (completed seasons)') + '</h4>' + tot + '</div>' +
      '<div class="col-side">' + UI.inboxList() + '<div class="card"><h3>' + L('Oyuncu Bilgisi', 'Player Info') + '</h3><div class="muted small">' + L('Değer:', 'Value:') + ' ' + U.money(Game.valueFor(me)) + '<br>' + L('Maaş:', 'Wage:') + ' ' + U.money(me.wage) + '/' + L('ay', 'mo') + '<br>' + L('Sözleşme:', 'Contract:') + ' ' + me.contract + ' ' + L('yıl', 'yr') + '</div></div>' +
      '<div class="card"><h3>' + L('Teklif Geçmişi', 'Offer History') + '</h3>' + UI.offerHistory() + '</div></div></div>';
  };
})();
