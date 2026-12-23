/* Kariyer mantığı: sezon, fikstür, transfer, antrenman, gelişim, kayıt */
const Game = (function () {
  const START_YEAR=2027;
  const MAX_ROSTER = 8;
  const BASE_KEY='valorant_sim_career_v1';
  let SAVE_KEY=BASE_KEY,active=1;
  function slot(n){
    if([1,2,3].includes(n)){
      active=n;SAVE_KEY=n===1?BASE_KEY:BASE_KEY+'_'+n;
      try{localStorage.setItem(BASE_KEY+'_active',String(n))}catch{}
    }
    return active;
  }
  try{slot(Number(localStorage.getItem(BASE_KEY+'_active')))}catch{}
  function slotLabel(n){
    try{
      const raw=localStorage.getItem(n===1?BASE_KEY:BASE_KEY+'_'+n);
      if(!raw)return L('Boş','Empty');
      const c=JSON.parse(raw);return c.userTeamId.toUpperCase()+' '+c.season;
    }catch{return '?'}
  }
  const AGG_KEYS = ['maps', 'k', 'd', 'a', 'fk', 'fd', 'clutch', 'plants', 'defuses', 'acsSum', 'adrSum', 'ratingSum', 'hsSum'];
  let S = null;
  let pmap = {}, tmap = {};

  function reindex() {
    S = (typeof STATE !== 'undefined') ? STATE.career : null;
    pmap = {}; tmap = {};
    if (!S) return;
    S.teams.forEach(function (t) { tmap[t.id] = t; });
    S.players.forEach(function (p) { pmap[p.id] = p; });
  }
  function team(id) { return tmap[id]; }
  function pl(id) { return pmap[id]; }
  function rng(seed) { return U.rng(seed); }

  function wageFor(ovr, age) {
    return Math.round((Math.pow(Math.max(0, ovr - 58), 2) * 22 + 4000) / 100) * 100;
  }
  function valueFor(p) {
    const base = Math.pow(Math.max(0, p.ovr - 56), 2) * 420;
    let ageF = p.age <= 22 ? 1.25 : p.age <= 26 ? 1.1 : p.age <= 29 ? 0.85 : 0.5;
    if (p.contract <= 0) ageF *= 0.6;
    else if(p.contract===1)ageF*=.88;
    if(p.injury)ageF*=.9;
    return Math.round(base * ageF * (1+((p.form??60)-60)*.003) / 1000) * 1000;
  }
  function potFor(d) {
    const h = U.hash(d.id + 'pot');
    const a = d.age;
    const add = a <= 19 ? 9 + h % 7 : a <= 22 ? 5 + h % 6 : a <= 25 ? 2 + h % 4 : a <= 28 ? 1 + h % 2 : 0;
    return Math.min(97, d.ovr + add);
  }
  function newSeasonStat(pid) {
    return { pid: pid, maps: 0, k: 0, d: 0, a: 0, fk: 0, fd: 0, clutch: 0, plants: 0, defuses: 0, acsSum: 0, adrSum: 0, ratingSum: 0, hsSum: 0 };
  }
  function addNews(tr, en, type) {
    S.news.unshift({ tr: tr, en: en, type: type || 'info', season: S.season, week: S.week, phase: S.phase });
    if (S.news.length > 80) S.news.length = 80;
  }
  function compLabel(comp,year=S?.season) {
    if(year===2026){
      const label={masters1:'Masters Santiago',masters2:'Masters London',cup1:'Stage 1',cup2:'Stage 2',champions:'Champions Shanghai'}[comp];
      if(label)return label;
    }
    const map = {
      kickoff: { tr: 'Kickoff', en: 'Kickoff' }, masters1: { tr: 'Masters Seoul', en: 'Masters Seoul' },
      cup1: { tr: 'Stage 1', en: 'Stage 1' }, masters2: { tr: 'Masters Valencia', en: 'Masters Valencia' },
      cup2: { tr: 'Stage 2', en: 'Stage 2' }, champions: { tr: 'Champions', en: 'Champions' }
    };
    if(comp==='qualifier')return L('Ön eleme','Qualifier');
    const c = map[comp] || { tr: comp, en: comp };
    return L(c.tr, c.en);
  }
  function phaseLabel(ph) {
    if(ph===S?.phase&&S?.tour?.qualifying)return compLabel(ph)+' • '+S.tour.qualifying.toUpperCase()+' Elemeleri';
    if(ph!=='offseason')return compLabel(ph);
    const map = {
      kickoff: { tr: 'Kickoff', en: 'Kickoff' }, masters1: { tr: 'Masters Seoul', en: 'Masters Seoul' },
      cup1: { tr: 'Stage 1', en: 'Stage 1' }, masters2: { tr: 'Masters Valencia', en: 'Masters Valencia' },
      cup2: { tr: 'Stage 2', en: 'Stage 2' }, champions: { tr: 'Champions', en: 'Champions' },
      offseason: { tr: 'Sezon Arası', en: 'Offseason' }
    };
    const c = map[ph] || { tr: ph, en: ph };
    return L(c.tr, c.en);
  }

  /* ---------- Takım gücü ---------- */
  function teamStrength(teamId) {
    const ps = S.players.filter(function (p) { return p.teamId === teamId; }).sort(function (a, b) { return b.ovr - a.ovr; }).slice(0, 5);
    if (!ps.length) return 60;
    let s = 0; ps.forEach(function (p) { s += p.ovr; });
    return s / ps.length;
  }
  function wageBill(teamId) {
    let s = 0;
    S.players.forEach(function (p) { if (p.teamId === teamId) s += p.wage; });
    return s;
  }

  /* ---------- Fikstür ---------- */
  function rr(ids, seed) {
    const arr = ids.slice();
    if (arr.length % 2) arr.push(null);
    const n = arr.length;
    const rounds = [];
    for (let k = 0; k < n - 1; k++) {
      const pairs = [];
      for (let i = 0; i < n / 2; i++) {
        const a = arr[i], b = arr[n - 1 - i];
        if (a !== null && b !== null) {
          if ((k + i) % 2 === 0) pairs.push({ a: a, b: b }); else pairs.push({ a: b, b: a });
        }
      }
      rounds.push(pairs);
      const fixed = arr[0];
      const rest = arr.slice(1);
      rest.unshift(rest.pop());
      arr.length = 0; arr.push(fixed);
      for (let i = 0; i < rest.length; i++) arr.push(rest[i]);
    }
    return rounds;
  }

  /* ---------- Taktik ---------- */
  function pickAgent(p) {
    const main=Profiles.preferences(p)[0];if(main)return main;
    const list = p.role === 'flex' ? DB.allAgents : DB.agents[p.role];
    return list[U.hash(p.id + 'agent') % list.length];
  }
  function defaultTactics(teamId) {
    const roster = S.players.filter(function (p) { return p.teamId === teamId; }).sort(function (a, b) { return b.ovr - a.ovr; });
    const lineup = roster.slice(0, 5).map(function (p) { return p.id; });
    const agents = {};
    lineup.forEach(function (id) { agents[id] = pickAgent(pmap[id]); });
    return { lineup: lineup, agents: agents, igl: lineup.length ? lineup[0] : null, style: 'balanced' };
  }
  function fixTactics() {
    if (!S || S.mode !== 'manager') return;
    if (!S.tactics) S.tactics = defaultTactics(S.userTeamId);
    const t = S.tactics;
    const roster = S.players.filter(function (p) { return p.teamId === S.userTeamId; });
    const rmap = {};
    roster.forEach(function (p) { rmap[p.id] = p; });
    let line = (t.lineup || []).filter(function (id) { return rmap[id]; });
    if (line.length > 5) line = line.slice(0, 5);
    if (line.length < 5) {
      const rest = roster.filter(function (p) { return line.indexOf(p.id) < 0; }).sort(function (a, b) { return b.ovr - a.ovr; });
      while (line.length < 5 && rest.length) line.push(rest.shift().id);
    }
    t.lineup = line;
    const agents = {};
    line.forEach(function (id) { agents[id] = (t.agents && t.agents[id]) || pickAgent(rmap[id]); });
    t.agents = agents;
    if (line.indexOf(t.igl) < 0) t.igl = line[0] || null;
    if (['aggressive', 'balanced', 'passive'].indexOf(t.style) < 0) t.style = 'balanced';
  }
  function styleFor(teamId) {
    if (teamId === S.userTeamId && S.mode === 'manager' && S.tactics) return S.tactics.style;
    const arr = ['balanced', 'balanced', 'aggressive', 'passive'];
    return arr[U.hash(teamId + 'style') % 4];
  }
  function lineupFor(teamId) {
    const roster = S.players.filter(function (p) { return p.teamId === teamId; });
    if (teamId === S.userTeamId && S.mode === 'manager' && S.tactics) {
      const chosen = S.tactics.lineup.map(function (id) { return pmap[id]; }).filter(function (p) { return p && p.teamId === teamId; });
      if (chosen.length === 5) return chosen;
      const rest = roster.filter(function (p) { return chosen.indexOf(p) < 0; }).sort(function (a, b) { return b.ovr - a.ovr; });
      while (chosen.length < 5 && rest.length) chosen.push(rest.shift());
      return chosen;
    }
    if (teamId === S.userTeamId && S.mode === 'player') {
      const me = pmap[S.playerId];
      const others = roster.filter(function (p) { return p.id !== me.id; }).sort(function (a, b) { return b.ovr - a.ovr; }).slice(0, 4);
      return [me].concat(others);
    }
    return roster.slice().sort(function (a, b) { return b.ovr - a.ovr; }).slice(0, 5);
  }
  function iglFor(teamId, line) {
    if (teamId === S.userTeamId && S.mode === 'manager' && S.tactics && S.tactics.igl) {
      for (let i = 0; i < line.length; i++) if (line[i].id === S.tactics.igl) return S.tactics.igl;
    }
    let best = null;
    line.forEach(function (p) { if (!best || p.ovr > best.ovr) best = p; });
    return best ? best.id : null;
  }

  /* ---------- Yeni kariyer ---------- */
  function newCareer(mode, opts) {
    opts = opts || {};
    const teams = DB.teams.map(function (t) { return { id: t.id, region: t.region, name: t.name, tag: t.tag, color: t.color }; });
    const players = DB.players.map(function (d) {
      return {
        id: d.id, teamId: d.teamId, name: d.name, role: d.role, country: d.country, age: d.age, ovr: d.ovr,
        pot: d.name==='aspas'?97:potFor(d), hs: 23 + U.hash(d.id + 'hs') % 22,
        form: 60, morale: 70, energy: 85, xp: 0,
        wage: wageFor(d.ovr, d.age), contract: 2 + U.hash(d.id + 'ct') % 3
      };
    });
    STATE.career = {
      v: 1, mode: mode, managerName: opts.managerName || 'Manager', season: START_YEAR,
      userTeamId: opts.teamId, playerId: null,
      phase: 'kickoff', round: 0, week: 0, finished: false, champion: null,
      teams: teams, players: players, mapPrefs: {}, cp: {}, qualified: {}, events: {}, champSeeds: null, flags: {}, tour: null,
      weekMatches: [], news: [], inbox: [], playerStats: {}, tactics: null,
      training: { focus: 'aim', intensity: 'normal' },
      budget: 0, history: [], board: { confidence: 60, targetRank: 6, key: 'top6' },
      awards: null, offseason: null, lastMatch: null, nextId: 1
    };
    S = STATE.career;S.profileUpdate=1; if(typeof Office!=="undefined")Office.initStaff(S); Circuit.seed(S); reindex();
    teams.forEach(function (t) {
      const r = rng(U.hash(t.id + 'mp'));
      const prefs = {};
      DB.maps.forEach(function (m) { prefs[m] = Math.round((r() - 0.5) * 0.07 * 1000) / 1000; });
      S.mapPrefs[t.id] = prefs;
    });
    S.budget = Math.round((1500000 + teamStrength(S.userTeamId) * 15000 + U.hash(S.userTeamId + 'b') % 250000) / 50000) * 50000;
    if (mode === 'player') {
      const pp = opts.player;
      const me = {
        id: 'me', teamId: S.userTeamId, name: pp.name, role: pp.role, country: pp.country, age: pp.age, ovr: 62,
        pot: 90 + U.hash(pp.name + 'pot') % 6, hs: 32, form: 60, morale: 80, energy: 90, xp: 0,
        wage: Math.round(wageFor(62, pp.age) * 0.8 / 100) * 100, contract: 2, arch: pp.archetype,
        attr: makeAttrs(pp.role, pp.archetype)
      };
      let roster = S.players.filter(function (p) { return p.teamId === S.userTeamId; });
      if (roster.length >= MAX_ROSTER + 1) {
        const drop = roster.filter(function (p) { return p.role === me.role; }).sort(function (a, b) { return a.ovr - b.ovr; })[0] || roster.slice().sort(function (a, b) { return a.ovr - b.ovr; })[0];
        if (drop) drop.teamId = null;
      }
      S.players.push(me);
      S.playerId = 'me';
      S.playerArch = pp.archetype;
    } else {
      S.tactics = defaultTactics(S.userTeamId);
    }
    reindex();
    if(opts.org&&mode==='manager'){
      const t=team(S.userTeamId)
      Object.assign(t,{name:opts.org.name,tag:opts.org.name.slice(0,3).toUpperCase(),custom:true,emblem:opts.org.emblem||0,color:opts.org.color})
      const free=S.players.filter(p=>!p.teamId).sort((a,b)=>b.ovr-a.ovr)
      for(const p of S.players)if(p.teamId===t.id)p.teamId=null
      for(const role of ['duelist','controller','initiator','sentinel','flex']){
        const p=free.find(x=>x.role===role&&x.id===opts.org.five?.[role])||free.find(x=>x.role===role);p.teamId=t.id;p.contract=2
      }
      for(const id of Object.values(S.staff))S.released[id]=true
      S.staff={};S.contracts={};S.budget=opts.org.budget;S.tactics=defaultTactics(t.id)
    }
    S.board = boardObjective(S.userTeamId);
    if (mode === 'player') S.tactics = null;
    startSeason();
    addNews(
      'Kariyere hoş geldin! Sezon '+S.season+' başlıyor.',
      'Welcome to your career! Season '+S.season+' starts now.', 'info');
    fixTactics();
    save();
    return S;
  }

  function makeAttrs(role, arch) {
    /* oyuncu modu için görsel nitelikler (0-100) */
    const base = { aim: 70, hs: 60, clutch: 55, movement: 65, support: 55, aggression: 60 };
    const byRole = {
      duelist: { aim: 78, aggression: 80, movement: 74, support: 42 },
      initiator: { aim: 68, support: 74, aggression: 62, movement: 62 },
      controller: { aim: 64, support: 76, aggression: 48, movement: 56 },
      sentinel: { aim: 68, support: 70, aggression: 48, movement: 58 },
      flex: { aim: 72, support: 62, aggression: 62, movement: 66 }
    };
    const r = byRole[role] || byRole.flex;
    for (const k in r) base[k] = r[k];
    if (arch === 'aim') { base.aim += 8; base.hs += 6; }
    if (arch === 'igl') { base.support += 8; base.clutch += 4; }
    if (arch === 'utility') { base.support += 12; }
    if (arch === 'clutch') { base.clutch += 12; }
    if (arch === 'grind') { base.movement += 6; base.support += 4; }
    return base;
  }

  function boardObjective(teamId) {
    const rg = team(teamId).region;
    const list = DB.teams.filter(function (t) { return t.region === rg; }).map(function (t) {
      return { id: t.id, str: teamStrength(t.id) };
    }).sort(function (a, b) { return b.str - a.str; });
    const rank = list.findIndex(function (x) { return x.id === teamId; }) + 1;
    const key = rank <= 2 ? 'champions' : rank <= 4 ? 'masters' : 'cup';
    const targetRank = rank <= 2 ? 3 : rank <= 4 ? 3 : 8;
    return { confidence: 60, targetRank: targetRank, key: key };
  }
  function goalReached(key){
    return !!S.flags[key==='champions'?'champions':key==='masters'?'masters':'reachedQF'];
  }
  function objectiveText(board){
    const label=board.key==='champions'?L('Champions’e katıl','Qualify for Champions'):
      board.key==='masters'?L('Bir Masters turnuvasına katıl','Qualify for a Masters event'):
      L('Bölgesel çeyrek finale ulaş','Reach a regional quarterfinal');
    return (goalReached(board.key)?L('✓ Tamamlandı · ','✓ Completed · '):'')+label;
  }

  function tourApi() {
    return {
      regions: DB.regions.map(function (r) { return r.id; }),
      str: function (id) { return teamStrength(id); },
      userTeam: function () { return S.userTeamId; },
      userRegion: function () { return team(S.userTeamId).region; }
    };
  }

  function startSeason() {
    if(typeof Office!=="undefined")Office.initStaff(S); Circuit.seed(S);reindex();
    S.phase = 'kickoff'; S.round = 0; S.phaseStart=0; S.day=0; S.week = 0; S.finished = false; S.champion = null;
    S.stageRatings={};S.playerStats = {}; S.lastMatch = null; S.inbox = []; S.offseason = null; S.awards = null;
    S.cp = {}; S.qualified = {}; S.events = {}; S.champSeeds = null; S.flags = {}; S.tour = null;
    if (S.mode === 'manager' && !S.tactics) S.tactics = defaultTactics(S.userTeamId);
    fixTactics();
    Tour.startPhase(S, 'kickoff', tourApi());
    setRound();
    addNews(
      L(S.season + ' sezonu başladı: VCT Kickoff ile yola çıkıyoruz!', S.season + ' season has started: the VCT Kickoff is underway!'),
      S.season + ' season has started: the VCT Kickoff is underway!', 'info');
  }

  /* ---------- Hafta / tur kurulumu ---------- */
  function setRound() {
    S.weekMatches = Tour.roundMatches(S);
  }

  /* ---------- Maç simülasyonu ---------- */
  function simulateMatch(m, detail) {
    const A = team(m.a), B = team(m.b);
    const lineA = lineupFor(m.a), lineB = lineupFor(m.b);
    const prefsA = S.mapPrefs[m.a], prefsB = S.mapPrefs[m.b];
    const bo = m.bo || 3;
    const seed = U.hash([S.season, S.phase, S.round, m.a, m.b, bo, m.comp, STATE.match?.extra?S.exhibitionNumber||0:0].join('|'));
    const r = U.rng(seed ^ 0x9e3779b9);
    const draft=STATE.match?.phase && STATE.match.m.a===m.a && STATE.match.m.b===m.b ? STATE.match : null;
    const maps = draft?.veto?.picks.length===bo ? draft.veto.picks.slice() : Engine.pickMaps(bo,prefsA,prefsB,r);
    const isUser = m.a === S.userTeamId || m.b === S.userTeamId;
    const opts = {
      teamA: A, teamB: B, lineA: lineA, lineB: lineB, maps: maps, bo: bo,
      prefsA: prefsA, prefsB: prefsB,
      styleA: styleFor(m.a), styleB: styleFor(m.b),
      iglA: iglFor(m.a, lineA), iglB: iglFor(m.b, lineB),
      detail: !!detail, seed: (seed + 17) >>> 0
    };
    /* Kullanıcının maçları: 2D harita üzerinde uzamsal simülasyon (hareket, çatışma, spike). */
    if (isUser && typeof Engine.spatialSeries === 'function') {
      opts.user=m.a===S.userTeamId?'A':'B';
      opts.orders=draft?.orders;
      opts.mapAgents=Object.fromEntries(maps.map(map=>{
        const result=Lineups.agents(map),used=new Set();
        for(const p of (opts.user==='A'?lineB:lineA)){
          const list=p.role==='flex'?DB.allAgents:DB.agents[p.role];
          const choices=list.filter(a=>!used.has(a));
          const preferred=Profiles.preferences(p).filter(a=>choices.includes(a));
          const a=preferred.length?preferred[U.hash(map+p.id)%preferred.length]:choices.length?choices[U.hash(map+p.id)%choices.length]:DB.allAgents.find(a=>!used.has(a));
          result[p.id]=a;used.add(a);
        }
        return [map,result]
      }));
      opts.plans=S.sidePlans;
      opts.boost=Club.boost(S,lineA,lineB);
      opts.record = !!detail;
      return Engine.spatialSeries(opts);
    }
    return Engine.simSeries(opts);
  }

  function accumulate(pid, a) {
    if (!S.playerStats[pid]) S.playerStats[pid] = newSeasonStat(pid);
    const s = S.playerStats[pid];
    AGG_KEYS.forEach(function (k) { s[k] += a[k] || 0; });
  }

  function prizeFor(comp, isFinal) {
    if (comp === 'kickoff') return isFinal ? 120000 : 30000;
    if (comp === 'cup1' || comp === 'cup2') return isFinal ? 180000 : 45000;
    if (comp === 'masters1' || comp === 'masters2') return isFinal ? 300000 : 70000;
    if (comp === 'champions') return isFinal ? 600000 : 120000;
    return 0;
  }

  function finishMatch(m, series) {
    Exhibition.track(S,m,series);
    m.sa = series.score[0]; m.sb = series.score[1]; m.w = series.winner; m.played = true;
    const comp = m.comp || S.phase;
    /* Şampiyonluk Puanı: her galibiyet CP kazandırır */
    for(const id of [m.a,m.b]){
      const t=team(id),other=id===m.a?m.b:m.a
      t.results=[{won:id===m.w,vs:team(other).tag,score:(id===m.a?series.score:series.score.slice().reverse()).join('–'),maps:series.maps.map(r=>[r.map,id===m.a?r.sa>r.sb:r.sb>r.sa])},...(t.results||[])].slice(0,10)
      if(S.mode==='manager'&&id!==S.userTeamId&&t.results.length>=5&&t.results.slice(0,5).every(r=>!r.won)){
        const coach=Office.staff.find(j=>j.job==='head'&&j.team===id&&!S.released[j.id]&&S.staff.head!==j.id&&!S.staffAway?.[j.id])
        if(coach){S.released[coach.id]=true;addNews(t.name+' beş yenilgi sonrası '+coach.name+' ile yollarını ayırdı.',t.name+' released '+coach.name,'info')}
      }
    }
    const stage=(S.stageRatings??={})[comp]??={};
    for(const [id,a] of Object.entries(series.agg)){
      const stat=stage[id]??={sum:0,n:0};stat.sum+=a.ratingSum||0;stat.n+=a.maps||0
      const player=pl(id);if(player&&a.maps)player.recent=[...(player.recent||[]),+(a.ratingSum/a.maps).toFixed(2)].slice(-10)
    }
    const wp = Tour.WIN_PTS[comp] || 0;
    if (wp && m.w) S.cp[m.w] = (S.cp[m.w] || 0) + wp;
    for (const pid in series.agg) accumulate(pid, series.agg[pid]);
    /* form güncelle */
    const r = rng(U.hash('form|' + S.season + '|' + S.round + '|' + m.a + '|' + m.b));
    for (const pid in series.agg) {
      const p = pmap[pid];
      if (!p) continue;
      const won = p.teamId === series.winner;
      p.form = U.clamp(p.form + (won ? 1 + Math.floor(r() * 5) : -(1 + Math.floor(r() * 5))), 20, 96);
    }
    const isUser = m.a === S.userTeamId || m.b === S.userTeamId;
    const a = team(m.a), b = team(m.b);
    const isFinal = (m.bo === 5);
    if (isUser) {
      const won = m.w === S.userTeamId;
      if (won) {
        const pr = prizeFor(comp, isFinal);
        if (pr) Office.post(S,pr,'Maç ödülü');
      }
      if (S.mode === 'manager') {
        addNews(
          a.name + ' ' + m.sa + ' - ' + m.sb + ' ' + b.name + ' (' + compLabel(comp) + ') — ' + (won ? 'Kazandın!' : 'Kaybettin.'),
          a.name + ' ' + m.sa + ' - ' + m.sb + ' ' + b.name + ' (' + compLabel(comp) + ') — ' + (won ? 'You won!' : 'You lost.'),
          won ? 'good' : 'bad');
      } else {
        const me = pmap[S.playerId];
        const s = series.agg[me.id];
        if (s) {
          addNews(
            a.name + ' ' + m.sa + ' - ' + m.sb + ' ' + b.name + ' — ' + me.name + ': ' + s.k + '/' + s.d + '/' + s.a + ', reyting ' + (s.ratingSum / s.maps).toFixed(2),
            a.name + ' ' + m.sa + ' - ' + m.sb + ' ' + b.name + ' — ' + me.name + ': ' + s.k + '/' + s.d + '/' + s.a + ', rating ' + (s.ratingSum / s.maps).toFixed(2),
            won ? 'good' : 'bad');
        }
      }
    } else if (isFinal) {
      const w = team(m.w);
      addNews(
        compLabel(comp) + ' finali: ' + w.name + ' şampiyon oldu (' + m.sa + '-' + m.sb + ').',
        compLabel(comp) + ' final: ' + w.name + ' are the champions (' + m.sa + '-' + m.sb + ').', 'info');
    }
  }

  function autoMatch(m) {
    const series = simulateMatch(m, false);
    finishMatch(m, series);
    return series;
  }

  function getUserMatch() {
    if(STATE.match?.extra)return STATE.match.m.played?null:STATE.match.m;
    for (let i = 0; i < S.weekMatches.length; i++) {
      const m = S.weekMatches[i];
      if (!m.played && (m.a === S.userTeamId || m.b === S.userTeamId)) return m;
    }
    return null;
  }

  function runUserMatch(detail, completed) {
    const m = getUserMatch();
    if (!m) return null;
    const series = completed || simulateMatch(m, detail);
    const extra=STATE.match?.extra;
    if(extra){Exhibition.finish(S,m,series);S.exhibitionNumber=(S.exhibitionNumber||0)+1;}
    else {finishMatch(m,series);Club.result(S,series)}
    const home = m.a === S.userTeamId;
    Film.store(series);
    const journal = S.journal || (S.journal = []);
    journal.unshift({
      orders:STATE.match?.orders||{},box:Review.snapshot(series),
      season: S.season, comp: m.comp || S.phase, club: S.userTeamId,
      rival: home ? m.b : m.a, won: series.winner === S.userTeamId,
      score: (home ? series.score : series.score.slice().reverse()).join(' – '),
      mvp: pl(series.mvp)?.name || '—',
      maps: series.maps.map(r => ({name:r.map, us:home?r.sa:r.sb, them:home?r.sb:r.sa}))
    });
    journal.length = Math.min(60, journal.length);
    const completedMatch = {
      m: { a: m.a, b: m.b, sa: m.sa, sb: m.sb, w: m.w, comp: m.comp || S.phase, region: team(m.a).region, bo: m.bo },
      series: series
    };
    if(!extra)S.lastMatch=completedMatch;
    save();
    return completedMatch;
  }

  /* ---------- Haftalık bakım (antrenman, maaş) ---------- */
  const FOCUS_MUL = {
    aim: { duelist: 1.3, initiator: 1.05, flex: 1.12, controller: 0.9, sentinel: 0.95 },
    utility: { duelist: 0.9, initiator: 1.25, flex: 1.1, controller: 1.2, sentinel: 1.05 },
    discipline: { duelist: 1.0, initiator: 1.05, flex: 1.05, controller: 1.15, sentinel: 1.3 },
    rest: { duelist: 0, initiator: 0, flex: 0, controller: 0, sentinel: 0 }
  };

  function applyWeeklyTraining(playedIds) {
    const roster = S.players.filter(function (p) { return p.teamId === S.userTeamId; });
    let wages = S.players.filter(p=>p.loanOwner===S.userTeamId).reduce((sum,p)=>sum+Math.round(p.wage*(p.wageShare||0)/100),0);
    roster.forEach(function (p) { wages += p.wage; });
    Office.post(S,-Math.round(wages/4),'Oyuncu maaşları');
    const tr = S.training || { focus: 'aim', intensity: 'normal' };
    const inten = tr.intensity || 'normal';
    const focus = tr.focus || 'aim';
    roster.forEach(function (p) {
      if (S.mode === 'player' && p.id !== S.playerId) return;
      const played = !!playedIds[p.id];
      const enDelta = Review.energy(tr,played);
      p.energy = U.clamp(p.energy + enDelta, 8, 100);
      let gain = inten === 'light' ? 6 : inten === 'normal' ? 10 : 15;
      if (S.mode === 'player') gain = played ? gain * 1.7 : gain * 1.25;
      gain *= (FOCUS_MUL[focus] && FOCUS_MUL[focus][p.role]) || 0;
      if (p.arch === 'grind') gain *= 1.15;
      p.xp += Math.round(gain);
      while (p.xp >= 100 && p.ovr < p.pot) {
        p.xp -= 100; p.ovr += 1;
        if (p.id === S.playerId) {
          addNews(L('Antrenman karşılığını verdi: genel puanın ' + p.ovr + ' oldu!', 'Training paid off: your overall is now ' + p.ovr + '!'), 'Training paid off: your overall is now ' + p.ovr + '!', 'good');
        }
      }
      if (p.xp > 100 && p.ovr >= p.pot) p.xp = 100;
      if (p.morale < 50 && played) p.morale += 2;
    });
  }

  function completeWeek() {
    const playedIds = {};
    const participants = S.lastMatch ? Object.keys(S.lastMatch.series.agg) : S.pendingPlayers || [];
    participants.forEach(id => { if (pl(id)?.teamId === S.userTeamId) playedIds[id] = true; });
    S.pendingPlayers = [];
    S.weekMatches.forEach(function (m) { if (!m.played) autoMatch(m); });
    applyWeeklyTraining(playedIds);
    Club.week(S);Office.weekly(S);
    S.day=0;S.week++;Desk.weekly(S);Season.weekly(S);
    S.lastMatch = null;
    afterRoundDone();
    save();
  }

  function afterRoundDone() {
    const api = tourApi();
    const anyNext = Tour.progress(S, S.round, api);
    if (anyNext) { S.round++; setRound(); return; }
    const info = Tour.finishPhase(S, S.phase, api);
    handlePhaseResult(info);
  }

  function handlePhaseResult(info) {
    const ph = info.phase, ut = S.userTeamId, ur = team(ut).region;
    const nextName = info.next ? compLabel(info.next) : '';
    const resTxt = info.userResult;
    const best=Object.entries(S.stageRatings?.[ph]||{}).filter(([,s])=>s.n>=3).sort((a,b)=>b[1].sum/b[1].n-a[1].sum/a[1].n).slice(0,5).map(([id])=>pl(id)?.name).filter(Boolean)
    if(best.length)(S.honors??=[]).unshift({year:S.season,ph,best,champ:team(info.champion||info.userRegionChampion)?.name||'—'})
    if(resTxt==='champion'||info.champion===ut||info.userRegionChampion===ut)
      (S.cups??=[]).push({season:S.season,club:ut,phase:ph});
    const prizeWin = { kickoff: 150000, cup1: 250000, cup2: 250000, masters1: 500000, masters2: 500000, champions: 900000 }[ph] || 0;
    const prizeTop = { kickoff: 75000, cup1: 120000, cup2: 120000, masters1: 250000, masters2: 250000, champions: 450000 }[ph] || 0;

    if (ph === 'kickoff' || ph === 'cup1' || ph === 'cup2') {
      const rc = team(info.userRegionChampion || ut);
      addNews(
        compLabel(ph) + ' ' + ur.toUpperCase() + ' finali: ' + rc.name + ' şampiyon oldu.',
        compLabel(ph) + ' ' + ur.toUpperCase() + ' final: ' + rc.name + ' are the champions.', 'info');
      if (resTxt === 'champion') { Office.post(S,prizeWin,'Şampiyonluk'); addNews('Bölge şampiyonu oldun! Ödül: ' + U.money(prizeWin), 'You are regional champions! Prize: ' + U.money(prizeWin), 'good'); }
      else if (resTxt === 'runnerUp' || resTxt === 'third') { Office.post(S,prizeTop,'Derece'); addNews(L('İlk 3\'e girdin! Ödül: ' + U.money(prizeTop), 'You finished in the top 3! Prize: ' + U.money(prizeTop)), 'You finished in the top 3! Prize: ' + U.money(prizeTop), 'good'); }
      else addNews(L(compLabel(ph) + ' turnuvasından elendin.', 'You were eliminated from ' + compLabel(ph) + '.'), 'You were eliminated from ' + compLabel(ph) + '.', 'bad');
    } else {
      const ch = team(info.champion || ut);
      addNews(
        '🏆 ' + compLabel(ph) + ' şampiyonu: ' + ch.name + '!',
        '🏆 ' + compLabel(ph) + ' champions: ' + ch.name + '!', 'info');
      if (resTxt === 'champion') { Office.post(S,prizeWin,'Şampiyonluk'); addNews('TURNUVAYI KAZANDIN! Ödül: ' + U.money(prizeWin), 'YOU WON THE EVENT! Prize: ' + U.money(prizeWin), 'good'); }
      else if (resTxt === 'runnerUp' || resTxt === 'top4') { Office.post(S,prizeTop,'Derece'); addNews(L('Harika bir derece! Ödül: ' + U.money(prizeTop), 'Great run! Prize: ' + U.money(prizeTop)), 'Great run! Prize: ' + U.money(prizeTop), 'good'); }
      else if (resTxt === 'out') addNews(L('Takımın ' + compLabel(ph) + ' turnuvasına katılamadı.', 'Your team did not qualify for ' + compLabel(ph) + '.'), 'Your team did not qualify for ' + compLabel(ph) + '.', 'info');
    }

    if (info.next === 'offseason') {
      S.champion = info.champion;
      enterOffseason();
      return;
    }
    if (info.next === 'masters1' || info.next === 'masters2') {
      addNews(
        info.userQualifiedNext ? nextName + ' başlıyor ve takımın turnuvada!' : nextName + ' başlıyor; takımın katılamadı.',
        info.userQualifiedNext ? nextName + ' begins and your team qualified!' : nextName + ' begins; your team did not qualify.', info.userQualifiedNext ? 'good' : 'info');
    } else if (info.next === 'cup1' || info.next === 'cup2') {
      addNews(L(nextName + ' başlıyor. Tüm bölge takımları yeniden sahada.', nextName + ' begins. Every regional team is back in action.'), nextName + ' begins. Every regional team is back in action.', 'info');
    } else if (info.next === 'champions') {
      addNews(
        info.userQualifiedNext ? 'Champions başlıyor! Takımın dünyanın en iyi 16 takımı arasında.' : 'Champions başlıyor. Takımın bu sezon katılamadı.',
        info.userQualifiedNext ? 'Champions begins! Your team is among the world\'s best 16.' : 'Champions begins. Your team did not qualify this season.', info.userQualifiedNext ? 'good' : 'info');
    }
    const previousPool=Arena.poolMaps(S);
    S.phaseStart=S.week; S.phase = info.next; S.round = 0;
    const pool=Arena.poolMaps(S);
    if(pool.some(x=>!previousPool.includes(x))){
      const change='Harita havuzu · Girenler '+pool.filter(x=>!previousPool.includes(x)).join(', ')+' · Çıkanlar '+previousPool.filter(x=>!pool.includes(x)).join(', ');
      addNews(change,change,'info')
    }
    Tour.startPhase(S, S.phase, tourApi());
    setRound();
    save();
  }

  function advanceWeek() {
    if (getUserMatch()) return false;
    completeWeek();
    return true;
  }
  function afterUserMatch() {
    completeWeek();
  }

  /* ---------- Faz bitişleri ---------- */
  function maybeIncomingOffers() {
    if (S.mode !== 'manager') return;
    const r = rng(U.hash('offers|' + S.season + '|' + S.phase));
    const roster = S.players.filter(function (p) { return p.teamId === S.userTeamId; });
    const n = r() < 0.7 ? 1 + (r() < 0.3 ? 1 : 0) : 0;
    const used = {};
    for (let i = 0; i < n; i++) {
      const p = U.choice(roster, r);
      if (!p || used[p.id]||p.loanOwner) continue;
      used[p.id] = true;
      const others = S.teams.filter(function (t) { return t.id !== S.userTeamId && S.players.filter(function (x) { return x.teamId === t.id; }).length < MAX_ROSTER; });
      if (!others.length) continue;
      const buyer = U.choice(others, r);
      const fee = Math.round(valueFor(p) * (1.05 + r() * 0.5) / 5000) * 5000;
      S.inbox.push({ id: 'o' + (S.nextId++), type: 'offer', pid: p.id, from: buyer.id, fee: fee, status: 'pending', season: S.season, week: S.week });
      addNews(
        'Transfer teklifi: ' + buyer.name + ', ' + p.name + ' için ' + U.money(fee) + ' teklif etti.',
        'Transfer offer: ' + buyer.name + ' bid ' + U.money(fee) + ' for ' + p.name + '.', 'offer');
    }
  }

  function myPerf() {
    const s = S.playerStats[S.playerId];
    if (!s || !s.maps) return { rating: 1.0, acs: 180, maps: 0, k: 0, d: 0, a: 0 };
    return { rating: s.ratingSum / s.maps, acs: Math.round(s.acsSum / s.maps), maps: s.maps, k: s.k, d: s.d, a: s.a };
  }

  function maybePlayerOffers() {
    if (S.mode !== 'player') return;
    const me = pmap[S.playerId];
    const r = rng(U.hash('poff|' + S.season + '|' + S.phase));
    const myStr = teamStrength(S.userTeamId);
    const perf = myPerf();
    const cands = S.teams.filter(function (t) { return t.id !== S.userTeamId && teamStrength(t.id) >= myStr - 1; })
      .sort(function (a, b) { return teamStrength(b.id) - teamStrength(a.id); });
    const score = me.ovr + (perf.rating - 1.05) * 14;
    const want = score >= 86 ? 3 : score >= 80 ? 2 : score >= 73 ? 1 : 0;
    const chosen = U.shuffle(cands, r).slice(0, want);
    const existing = {};
    S.inbox.forEach(function (o) { if (o.type === 'playerOffer' && o.status === 'pending') existing[o.from] = true; });
    chosen.forEach(function (t) {
      if (existing[t.id]) return;
      const offer = {
        id: 'po' + (S.nextId++), type: 'playerOffer', from: t.id,
        wage: Math.round(wageFor(me.ovr, me.age) * (1.15 + r() * 0.35) / 100) * 100,
        years: 2 + (r() < 0.4 ? 1 : 0), status: 'pending', season: S.season, week: S.week
      };
      S.inbox.push(offer);
      addNews(
        t.name + ' sana teklif yaptı: ' + U.money(offer.wage) + '/ay, ' + offer.years + ' yıl.',
        t.name + ' made you an offer: ' + U.money(offer.wage) + '/mo, ' + offer.years + ' years.', 'offer');
    });
  }

  /* ---------- Sezon sonu ---------- */
  function mvpRanking() {
    return Object.keys(S.playerStats).map(function (pid) {
      const s = S.playerStats[pid], p = pmap[pid];
      if (!p || !s.maps) return null;
      return {
        pid: pid, name: p.name, teamId: p.teamId, role: p.role, age: p.age, maps: s.maps, k: s.k, d: s.d, a: s.a,
        kd: s.d ? s.k / s.d : s.k, acs: Math.round(s.acsSum / s.maps), rating: s.ratingSum / s.maps
      };
    }).filter(Boolean).sort(function (a, b) { return b.rating - a.rating; });
  }

  function youthName(r, existing) {
    const pre = ['zey', 'kry', 'nex', 'vor', 'axi', 'lyx', 'ron', 'sev', 'ka', 'mi', 'dra', 'fen', 'sol', 'nyx', 'ori', 'pyro', 'quo', 'rune', 'taro', 'vex', 'ash', 'lun', 'kyo', 'zen', 'jett', 'flx'];
    const suf = ['x', 'n', 'k', 'to', 'ra', 'zo', 'en', 'ik', 'us', 'ey', '0', '7', 'zz', 'qt', 'on', 'ix'];
    for (let i = 0; i < 25; i++) {
      let nm = U.choice(pre, r) + U.choice(suf, r);
      if (r() < 0.3) nm += U.choice(suf, r);
      const dup = existing.some(function (p) { return p.name.toLowerCase() === nm.toLowerCase(); });
      if (!dup) return nm;
    }
    return 'rook' + Math.floor(r() * 9999);
  }

  function enterOffseason() {
    Desk.finish(S,true);
    const rg = team(S.userTeamId).region;
    const rank = cpRanking(rg).findIndex(function (x) { return x.teamId === S.userTeamId; }) + 1;
    const cps = S.cp[S.userTeamId] || 0;
    const target = S.board.targetRank;
    const key = S.board.key;
    const objectiveMet = goalReached(key);
    const ranking = mvpRanking();
    const mvp = ranking[0] || null;
    const rookie = ranking.filter(function (x) { return x.age <= 20; }).sort(function (a, b) { return b.rating - a.rating; })[0] || null;
    S.awards = { mvp: mvp, rookie: rookie, top: ranking.slice(0, 10) };

    const report = {
      growth: [], retired: [], departures: [], youth: [], sponsor: 0, rank: rank, cp: cps, objectiveMet: objectiveMet,
      targetRank: target, awards: S.awards, champion: S.champion, oldConf: S.board.confidence, newConf: 0, myPerf: null
    };
    const r = rng(U.hash('off|' + S.season));
    S.players.forEach(function (p) {
      const isMe = p.id === S.playerId;
      p.age += 1;
      if (!isMe) {
        const rp = rng(U.hash(p.id + '|' + S.season));
        let d = 0;
        if (p.age <= 21) d = rp() < 0.8 ? 1 + Math.floor(rp() * 3) : 0;
        else if (p.age <= 24) d = rp() < 0.55 ? 1 + (rp() < 0.25 ? 1 : 0) : 0;
        else if (p.age <= 27) d = rp() < 0.35 ? 1 : 0;
        else if (p.age <= 29) d = rp() < 0.35 ? 1 : (rp() < 0.25 ? -1 : 0);
        else if (p.age <= 31) d = rp() < 0.55 ? -1 : 0;
        else d = -(1 + Math.floor(rp() * 2));
        if (d > 0 && p.ovr >= p.pot) d = 0;
        if (d !== 0) {
          p.ovr = U.clamp(p.ovr + d, 52, 97);
          if (p.teamId === S.userTeamId) report.growth.push({ pid: p.id, name: p.name, d: d, ovr: p.ovr, age: p.age });
        }
        if (p.age >= 34 || (p.age >= 32 && p.ovr < 70)) {
          if (p.teamId === S.userTeamId) report.retired.push({ pid: p.id, name: p.name, age: p.age, ovr: p.ovr });
          p.retired = true;
        }
      }
      if (!isMe && !p.retired) p.contract = Math.max(0, p.contract - 1);
    });
    for(const p of S.players.filter(p=>p.retired))(S.hall??=[]).unshift({name:p.name,year:S.season,ovr:p.ovr})
    S.players = S.players.filter(function (p) { return !p.retired; });
    reindex();
    S.players.forEach(function (p) {
      if (p.id === S.playerId) return;
      if(p.pre&&p.contract<=0){
        const {to,years,wage,bonus}=p.pre
        Season.transfer(S,p,to,0,'Ön anlaşma')
        p.teamId=to;p.contract=years;p.wage=wage;p.winBonus=bonus;delete p.pre;delete p.release
        addNews(p.name+' ön anlaşmayla katıldı.',p.name+' joined on a pre-contract.','transfer')
        return
      }
      if (p.contract <= 0 && p.teamId) {
        if (p.teamId === S.userTeamId) report.departures.push({ pid: p.id, name: p.name, ovr: p.ovr });
        p.teamId = null;p.winBonus=0;delete p.release;delete p.share;
        p.wage = Math.round(wageFor(p.ovr, p.age) * 0.9 / 100) * 100;
      }
    });
    reindex();

    /* genç yetenekler */
    const rgIds = DB.regions.map(function (x) { return x.id; });
    for (let i = 0; i < 14; i++) {
      const rgId = U.choice(rgIds, r);
      const country = U.choice(DB.regionCountries[rgId], r);
      const role = U.choice(['duelist', 'initiator', 'controller', 'sentinel', 'flex'], r);
      const age = 17 + Math.floor(r() * 3);
      const ovr = 60 + Math.floor(r() * 11);
      const yp = {
        id: 'y' + S.season + '_' + (S.nextId++), teamId: null, name: youthName(r, S.players), role: role, country: country,
        age: age, ovr: ovr, pot: Math.min(96, ovr + 12 + Math.floor(r() * 8)), hs: 26 + Math.floor(r() * 16),
        form: 60, morale: 75, energy: 85, xp: 0, wage: wageFor(ovr, age), contract: 1, youth: true
      };
      S.players.push(yp);
      report.youth.push({ pid: yp.id, name: yp.name, role: yp.role, age: yp.age, ovr: yp.ovr, pot: yp.pot, country: yp.country, region: rgId });
    }
    reindex();

    /* AI takımlar boşlukları doldurur */
    S.teams.forEach(function (t) {
      if (t.id === S.userTeamId) return;
      let roster = S.players.filter(function (p) { return p.teamId === t.id; });
      while (roster.length < 5) {
        const fa = S.players.filter(function (p) { return !p.teamId && p.id !== S.playerId; }).sort(function (a, b) {
          return (b.ovr + (b.pot - b.ovr) * 0.3) - (a.ovr + (a.pot - a.ovr) * 0.3);
        });
        if (!fa.length) break;
        const pick = fa[0];
        pick.teamId = t.id; pick.contract = 2; pick.wage = wageFor(pick.ovr, pick.age);
        roster.push(pick);
      }
    });
    reindex();
    /* kullanıcı kadrosu 5'in altındaysa otomatik doldur */
    ensureTeamSize(S.userTeamId);

    /* sponsor geliri */
    const sponsor = Math.round((700000 + (rank > 0 && rank <= 4 ? 250000 : 0) + (rank === 1 ? 200000 : 0) + (S.champion === S.userTeamId ? 500000 : 0)) / 50000) * 50000;
    Office.post(S,sponsor,'Sezon sponsoru');
    report.sponsor = sponsor;
    S.board.confidence = U.clamp(S.board.confidence + (objectiveMet ? 15 : -12), 0, 100);
    report.newConf = S.board.confidence;
    if(S.mode==='manager'&&report.newConf<25&&!objectiveMet){
      S.jobs=DB.teams.filter(t=>t.id!==S.userTeamId&&teamStrength(t.id)<=teamStrength(S.userTeamId)+3).sort((a,b)=>U.hash(a.id+S.season)-U.hash(b.id+S.season)).slice(0,3).map(t=>t.id)
    }

    if (S.mode === 'player') {
      report.myPerf = myPerf();
      const me = pmap[S.playerId];
      me.careerTotals = me.careerTotals || { maps: 0, k: 0, d: 0, a: 0, acsSum: 0, ratingSum: 0 };
      me.careerTotals.maps += report.myPerf.maps; me.careerTotals.k += report.myPerf.k; me.careerTotals.d += report.myPerf.d; me.careerTotals.a += report.myPerf.a;
      me.careerTotals.acsSum += report.myPerf.acs * report.myPerf.maps; me.careerTotals.ratingSum += report.myPerf.rating * report.myPerf.maps;
      me.contract = Math.max(0, me.contract - 1);
      if (me.contract <= 0 && S.inbox.every(function (o) { return !(o.type === 'playerOffer' && o.status === 'pending' && o.from === S.userTeamId); })) {
        const offer = { id: 'po' + (S.nextId++), type: 'playerOffer', from: S.userTeamId, wage: Math.round(wageFor(me.ovr, me.age) * 1.05 / 100) * 100, years: 2, status: 'pending', season: S.season, week: S.week, renew: true };
        S.inbox.push(offer);
        addNews(team(S.userTeamId).name + ' sözleşme yenileme teklifi yaptı.', team(S.userTeamId).name + ' offered you a contract renewal.', 'offer');
      }
      maybePlayerOffers();
    } else {
      maybeIncomingOffers();
    }

    S.history.push({ season: S.season, teamId: S.userTeamId, rank: rank, cp: cps, champion: S.champion, objectiveMet: objectiveMet, playerId: S.playerId || null });
    S.offseason = report;
    S.phaseStart=S.week; S.phase = 'offseason'; S.round = 0; S.weekMatches = [];
    addNews(
      'Sezon bitti. Bölge CP sıralaman: ' + (rank || '-') + ' (' + cps + ' puan). Hedef: ' + (objectiveMet ? 'tamamlandı.' : 'tamamlanamadı.'),
      'Season over. Your regional CP rank: ' + (rank || '-') + ' (' + cps + ' pts). Objective: ' + (objectiveMet ? 'met.' : 'not met.'), objectiveMet ? 'good' : 'bad');
    fixTactics();
    save();
  }

  function ensureTeamSize(teamId) {
    let roster = S.players.filter(function (p) { return p.teamId === teamId; });
    while (roster.length < 5) {
      const fa = S.players.filter(function (p) { return !p.teamId && p.id !== S.playerId; }).sort(function (a, b) { return b.ovr - a.ovr; });
      if(!fa.length){
        const reserve=Club.junior(S);
        S.players.push(reserve);pmap[reserve.id]=reserve;fa.push(reserve);
      }
      const pick = fa[0];
      pick.teamId = teamId; pick.contract = 2; pick.wage = wageFor(pick.ovr, pick.age);
      roster.push(pick);
      if (teamId === S.userTeamId) addNews(pick.name + ' kadroya katıldı.', pick.name + ' joined the roster.', 'info');
    }
  }

  function startNextSeason(job) {
    if(S.jobs?.length){
      if(!S.jobs.includes(job))return false
      const prior=S.userTeamId
      ;(S.clubBooks??={})[prior]={campus:S.campus,budget:S.budget,dues:S.dues,academy:S.academy,ledger:S.ledger,records:S.records}
      for(const id of Object.values(S.staff||{}))S.released[id]=true
      S.userTeamId=job;S.board=boardObjective(job)
      Object.assign(S,{campus:{},budget:2000000,dues:[],academy:[],ledger:[],records:undefined,tactics:null,partner:null,contracts:{},staff:{},talks:[],promises:[],posts:[],jobs:[],links:{},sidePlans:null,press:false},S.clubBooks[job]||{})
      for(const j of Office.staff.filter(j=>j.team===job&&!S.released[j.id]&&!S.staffAway?.[j.id])){
        S.staff[j.job]=j.id;S.contracts[j.id]={wage:j.wage,end:S.season+2}
      }
      ensureTeamSize(job)
    }
    S.season++;Office.expire(S);
    for(const p of S.academy||[])p.age++;
    startSeason();
    save();
  }

  /* ---------- Transferler ---------- */
  function isKeyPlayer(p) {
    const roster = S.players.filter(function (x) { return x.teamId === p.teamId; }).sort(function (a, b) { return b.ovr - a.ovr; });
    return roster.length > 1 && roster[0].id === p.id && p.ovr >= 82;
  }

  function makeOffer(pid, fee, wage, years, bonus=0,financed=false,swap='') {
    const p = pmap[pid];
    if (!p) return { ok: false, msg: L('Oyuncu bulunamadı.', 'Player not found.') };
    if (p.teamId === S.userTeamId) return { ok: false, msg: L('Bu oyuncu zaten takımında.', 'This player is already on your team.') };
    const roster = S.players.filter(function (x) { return x.teamId === S.userTeamId; });
    const exchange=swap?pmap[swap]:null;
    if(p.pre||swap&&(!p.teamId||exchange?.teamId!==S.userTeamId||exchange.loanOwner))return {ok:false,msg:'Oyuncu artık uygun değil.'};
    if(p.retired)return {ok:false,msg:'Oyuncu emekli.'};
    if(p.loanOwner)return {ok:false,msg:'Kiralık oyuncu için teklif yapılamaz.'};
    if (!exchange&&roster.length+Desk.reserved(S) >= MAX_ROSTER) return { ok: false, msg: L('Kadro dolu (en fazla 8 oyuncu).', 'Roster is full (max 8 players).') };
    const expWage = Math.round(wageFor(p.ovr, p.age) * (p.teamId ? 1.05 : 1.0) / 100) * 100;
    years = years || 2;
    if(![fee,wage,bonus,years].every(Number.isSafeInteger)||fee<0||wage<1000||bonus<0||bonus>5000||years<1||years>3)return {ok:false,msg:L('Geçersiz teklif','Invalid offer')};
    let feeOk = true, wageOk = true, needFee = 0;
    if (p.teamId) {
      needFee = Math.max(0,Review.fee(p)-(exchange?Math.floor(valueFor(exchange)*.8):0));
      feeOk = fee >= needFee;
    }
    wageOk = wage + Math.round(bonus*.6) >= Math.round(expWage * 0.92 / 100) * 100;
    const upfront=financed?Math.ceil(fee*.55):fee;
    if (p.teamId && upfront > S.budget) return { ok: false, msg: L('Bütçe yetersiz.', 'Not enough budget.') };
    if (!feeOk && p.teamId) {
      return { ok: false, counter:needFee, msg: L('Kulüp teklifi reddetti. Beklenen bonservis: ' + U.money(needFee), 'Club rejected. Expected fee: ' + U.money(needFee)) };
    }
    if (!wageOk) {
      return { ok: false, salary:expWage, msg: L('Oyuncu maaşı beğenmedi. Beklenen maaş: ' + U.money(expWage) + '/ay', 'Player rejected the wage. Expected: ' + U.money(expWage) + '/mo') };
    }
    if(p.teamId){
      Office.post(S,-upfront,'Transfer · '+p.name);
      if(financed)(S.dues??=[]).push({name:p.name,left:6,balance:Math.ceil((fee-upfront)*1.06)})
    }
    const oldTeam = p.teamId;
    if(exchange){
      Season.transfer(S,exchange,oldTeam,0,'Takas')
      exchange.teamId=oldTeam;exchange.contract=2;exchange.winBonus=0;delete exchange.release
      for(const o of S.inbox)if(o.pid===swap&&o.status==='pending')o.status='expired'
    }
    Season.transfer(S,p,S.userTeamId,oldTeam?fee:0,'İmza');delete p.release;
    p.winBonus=bonus; p.teamId = S.userTeamId; p.wage = wage; p.contract = years; p.morale = 80; p.form = 65; p.xp = p.xp || 0; p.energy = 85;
    if(oldTeam)ensureTeamSize(oldTeam);
    fixTactics();
    addNews(
      p.name + ' kadroya katıldı' + (oldTeam ? ' (' + team(oldTeam).name + ', ' + U.money(fee) + ')' : ' (serbest oyuncu)') + '.',
      p.name + ' joined the roster' + (oldTeam ? ' (' + team(oldTeam).name + ', ' + U.money(fee) + ')' : ' (free agent)') + '.', 'transfer');
    save();
    return { ok: true, msg: L(p.name + ' kadroya katıldı!', p.name + ' joined the roster!') };
  }

  function sellPlayer(pid) {
    const p = pmap[pid];
    if (!p || p.teamId !== S.userTeamId) return { ok: false, msg: L('Oyuncu bulunamadı.', 'Player not found.') };
    if (pid === S.playerId) return { ok: false, msg: L('Kendi oyuncunu satamazsın.', 'You cannot sell yourself.') };
    const roster = S.players.filter(function (x) { return x.teamId === S.userTeamId; });
    if (roster.length <= 5) return { ok: false, msg: L('Kadroda en az 5 oyuncu kalmalı.', 'You must keep at least 5 players.') };
    const r = rng(U.hash(pid + '|' + S.season + '|' + S.round + '|sell'));
    const buyers = S.teams.filter(function (t) { return t.id !== S.userTeamId && S.players.filter(function (x) { return x.teamId === t.id; }).length < MAX_ROSTER; });
    if (!buyers.length) return { ok: false, msg: L('Alıcı takım bulunamadı.', 'No buyer found.') };
    const buyer = U.choice(buyers, r);
    const fee = Math.round(valueFor(p) * (0.85 + r() * 0.35) / 5000) * 5000;
    Season.transfer(S,p,buyer.id,fee,'Satış');delete p.release;
    p.teamId = buyer.id; p.contract = 2; p.wage = wageFor(p.ovr, p.age); p.morale = 70;
    Office.post(S,fee,'Satış · '+p.name);
    fixTactics();
    addNews(p.name + ' ' + buyer.name + ' takımına satıldı (' + U.money(fee) + ').', p.name + ' sold to ' + buyer.name + ' (' + U.money(fee) + ').', 'transfer');
    save();
    return { ok: true, msg: p.name + ' → ' + buyer.name + ' (' + U.money(fee) + ')' };
  }

  function renewContract(pid, wage, years) {
    const p = pmap[pid];
    if (!p || p.teamId !== S.userTeamId) return { ok: false, msg: L('Oyuncu bulunamadı.', 'Player not found.') };
    if(!Number.isInteger(years)||years<1||years>3||p.loanOwner)return {ok:false,msg:'Süre 1–3 yıl olmalı ve oyuncu kiralık olmamalı.'};
    if(!Number.isSafeInteger(wage)||wage<=0)return {ok:false,msg:L('Maaş pozitif bir tam sayı olmalı.','Salary must be a positive integer.')};
    const exp = Math.round(wageFor(p.ovr, p.age) * 0.98 / 100) * 100;
    if (wage < exp) return { ok: false, msg: L('Oyuncu daha yüksek maaş istiyor: ' + U.money(exp) + '/ay', 'Player wants a higher wage: ' + U.money(exp) + '/mo') };
    const bonus = Math.round(wage * 1.5);
    if (S.budget < bonus) return { ok: false, msg: L('İmza primi için bütçe yetersiz (' + U.money(bonus) + ').', 'Not enough budget for signing bonus (' + U.money(bonus) + ').') };
    Office.post(S,-bonus,'Yenileme · '+p.name);
    p.release=Math.max(10000,Math.round(valueFor(p)*(1.4+years*.15)/1000)*1000);p.wage = wage; p.contract = years || 2; p.morale = 85;
    addNews(p.name + ' sözleşmesini ' + p.contract + ' yıl uzattı (' + U.money(wage) + '/ay).', p.name + ' signed a ' + p.contract + '-year extension (' + U.money(wage) + '/mo).', 'transfer');
    save();
    return { ok: true, msg: L('Sözleşme yenilendi.', 'Contract renewed.') };
  }

  function acceptOffer(id) {
    const o = S.inbox.find(function (x) { return x.id === id; });
    if (!o || o.status !== 'pending') return { ok: false, msg: L('Teklif bulunamadı.', 'Offer not found.') };
    if(o.type==='offer'||o.type==='request'){
      const msg=Desk.respond(S,id,'yes');save();return {ok:o.status==='accepted',msg}
    }
    if (o.type === 'playerOffer') {
      const me = pmap[S.playerId];
      if (o.from !== S.userTeamId) {
        const dst = S.players.filter(function (p) { return p.teamId === o.from; });
        if (dst.length >= MAX_ROSTER + 1) {
          const drop = dst.sort(function (a, b) { return a.ovr - b.ovr; })[0];
          if (drop) drop.teamId = null;
        }
        const oldTeam = S.userTeamId;
        me.teamId = o.from; S.userTeamId = o.from;
        ensureTeamSize(oldTeam);
        addNews('Transfer tamamlandı! Artık ' + team(o.from).name + ' takımındasın (' + U.money(o.wage) + '/ay, ' + o.years + ' yıl).', 'Transfer complete! You now play for ' + team(o.from).name + ' (' + U.money(o.wage) + '/mo, ' + o.years + ' years).', 'transfer');
      } else {
        addNews('Sözleşmeni yeniledin (' + U.money(o.wage) + '/ay, ' + o.years + ' yıl).', 'You renewed your contract (' + U.money(o.wage) + '/mo, ' + o.years + ' years).', 'transfer');
      }
      me.wage = o.wage; me.contract = o.years; me.morale = 88;
      o.status = 'accepted';
      save();
      return { ok: true, msg: L('Teklif kabul edildi.', 'Offer accepted.') };
    }
    return { ok: false, msg: '?' };
  }

  function rejectOffer(id) {
    const o = S.inbox.find(function (x) { return x.id === id; });
    if (!o || o.status !== 'pending') return { ok: false, msg: L('Teklif bulunamadı.', 'Offer not found.') };
    if (o.type === 'playerOffer' && o.from === S.userTeamId && o.renew) {
      /* kendi takımının yenileme teklifini reddetmek = serbest kal */
      addNews(L('Sözleşme yenilemeyi reddettin. Sezon sonunda serbest kalacaksın.', 'You rejected the renewal. You will be a free agent at season end.'), 'You rejected the renewal. You will be a free agent at season end.', 'info');
    }
    o.status = 'rejected';
    save();
    return { ok: true, msg: L('Teklif reddedildi.', 'Offer rejected.') };
  }

  /* ---------- Kayıt ---------- */
  /* ---------- Şampiyonluk Puanı sıralaması ---------- */
  function cpRanking(regionId) {
    const api = tourApi();
    const ids = S.teams.filter(function (t) { return Qualifiers.fields[regionId]?Qualifiers.category(t.id)===regionId:t.region===regionId&&(regionId!=="emea"||Qualifiers.active(S,t.id)); }).map(function (t) { return t.id; });
    ids.sort(function (a, b) {
      return ((S.cp[b] || 0) - (S.cp[a] || 0)) || (api.str(b) - api.str(a)) || a.localeCompare(b);
    });
    return ids.map(function (id, i) { return { pos: i + 1, teamId: id, pts: S.cp[id] || 0 }; });
  }
  /* eski isim uyumluluğu */
  function standings(regionId) { return cpRanking(regionId); }

  function snapshot() {
    const c = STATE.career;
    return JSON.stringify({...c, lastMatch:null,
      pendingPlayers:c.lastMatch ? Object.keys(c.lastMatch.series.agg) : c.pendingPlayers || []});
  }
  function save() {
    if (!STATE.career) return false;
    try {
      localStorage.setItem(SAVE_KEY, snapshot());
      STATE.saveFailed = false;
      return true;
    } catch (e) {
      STATE.saveFailed = true;
      return false;
    }
  }
  function restore(c) {
    if (!c || !['manager','player'].includes(c.mode) || !Array.isArray(c.players) ||
        !Array.isArray(c.teams) || !DB.teams.every(t=>t.id.startsWith("qual")||c.teams.some(x=>x.id===t.id)) ||
        !c.teams.some(t=>t.id===c.userTeamId) || !Array.isArray(c.weekMatches) ||
        !Array.isArray(c.news) || !Array.isArray(c.inbox) || !c.training ||
        (c.mode==='player' && !c.players.some(p=>p.id===c.playerId)) ||
        (c.mode==='manager' && !c.tactics)) return false;
    const previous = STATE.career;
    try {
      STATE.career = c;
      c.phaseStart??=Math.max(0,c.week-c.round);c.leagues??=[];c.mapPrefs??={};c.paths??={};c.day=Number.isInteger(c.day)?U.clamp(c.day,0,6):0;
      for(const t of c.teams){const prefs=c.mapPrefs[t.id]??={};for(const map of DB.maps)prefs[map]??=0}
      if(c.tour?.qualifying)c.paths[c.tour.qualifying]=c.tour.brackets.emea;
      for(const t of DB.teams.filter(t=>t.id.startsWith('qual')&&!c.teams.some(a=>a.id===t.id))){
        c.teams.push({...t});c.mapPrefs[t.id]=Object.fromEntries(DB.maps.map(m=>[m,0]));
        for(const p of DB.players.filter(x=>x.teamId===t.id))c.players.push({...p,pot:potFor(p),hs:32,form:60,morale:70,energy:85,xp:0,wage:wageFor(p.ovr,p.age),contract:3})
      }
      if(typeof Office!=="undefined")Office.initStaff(c); Circuit.seed(c);Profiles.migrate(c);reindex();
      if (S.tactics) fixTactics();
      // Restore shared fixture references lost during JSON serialization.
      if (S.phase !== 'offseason') {
        const fixtures = Tour.roundMatches(S);
        if (fixtures.length !== S.weekMatches.length) throw Error('Invalid round');
        fixtures.forEach((fixture,i)=>{
          const saved = S.weekMatches[i];
          if (!team(fixture.a) || !team(fixture.b) || saved.a !== fixture.a || saved.b !== fixture.b)
            throw Error('Invalid fixture');
          if (saved.played) Object.assign(fixture,saved);
        });
        S.weekMatches = fixtures;
      }
      S.lastMatch = null;
      return true;
    } catch (e) {
      STATE.career = previous;
      reindex();
      return false;
    }
  }
  function hasSave() {
    try { return !!(typeof localStorage !== 'undefined' && localStorage.getItem(SAVE_KEY)); } catch (e) { return false; }
  }
  function load() {
    try {
      const raw = typeof localStorage !== 'undefined' && localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      return restore(JSON.parse(raw));
    } catch (e) { return false; }
  }
  function deleteSave() {
    try { if (typeof localStorage !== 'undefined') localStorage.removeItem(SAVE_KEY); } catch (e) { }
  }
  function exportSave() {
    try { return btoa(unescape(encodeURIComponent(snapshot()))); } catch (e) { return ''; }
  }
  function importSave(txt) {
    try {
      const obj = JSON.parse(decodeURIComponent(escape(atob(String(txt).trim()))));
      if (!restore(obj)) return false;
      save();
      return true;
    } catch (e) { return false; }
  }

  return {
    slot,slotLabel,START_YEAR, reindex: reindex, newCareer: newCareer, team: team, pl: pl,
    teamStrength: teamStrength, wageBill: wageBill, wageFor: wageFor, valueFor: valueFor,
    standings: standings, cpRanking: cpRanking, simulateMatch: simulateMatch, getUserMatch: getUserMatch, runUserMatch: runUserMatch,
    afterUserMatch: afterUserMatch, advanceWeek: advanceWeek,
    fitTactics: fixTactics, fixTactics: fixTactics, pickAgent: pickAgent, lineupFor: lineupFor,
    makeOffer: makeOffer, sellPlayer: sellPlayer, renewContract: renewContract, acceptOffer: acceptOffer,
    rejectOffer: rejectOffer, startNextSeason: startNextSeason, mvpRanking: mvpRanking, myPerf: myPerf,
    save: save, load: load, hasSave: hasSave, deleteSave: deleteSave, exportSave: exportSave, importSave: importSave,
    phaseLabel: phaseLabel, compLabel: compLabel, objectiveText: objectiveText, makeAttrs: makeAttrs,
    isKeyPlayer: isKeyPlayer
  };
})();
