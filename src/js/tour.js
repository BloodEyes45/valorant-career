/* VCT turnuva yapısı: Kickoff → Masters (Swiss + Playoff) → Cup 1 → Masters → Cup 2 → Champions */
const Tour = (function () {
  const WIN_PTS = { kickoff: 1, cup1: 2, cup2: 2, masters1: 3, masters2: 3, champions: 5 };

  function mk(a, b, bo, comp, region, label) {
    return { a: a, b: b, bo: bo, sa: 0, sb: 0, w: null, played: false, comp: comp, region: region || null, label: label };
  }
  function cpAdd(c, teamId, pts) { if (teamId) c.cp[teamId] = (c.cp[teamId] || 0) + pts; }
  function order(c, ids, api) {
    return ids.slice().sort(function (a, b) {
      return ((c.cp[b] || 0) - (c.cp[a] || 0)) || (api.str(b) - api.str(a)) || a.localeCompare(b);
    });
  }
  function regionSeeds(c, regionId, api) {
    const ids = c.teams.filter(function (t) { return t.region === regionId && (regionId!=='emea'||Qualifiers.active(c,t.id)); }).map(function (t) { return t.id; });
    return order(c, ids, api);
  }
  function qfPair(top4, lower4, comp, region) {
    return [
      mk(top4[0], lower4[3], 3, comp, region, 'qf'),
      mk(top4[1], lower4[2], 3, comp, region, 'qf'),
      mk(top4[2], lower4[1], 3, comp, region, 'qf'),
      mk(top4[3], lower4[0], 3, comp, region, 'qf')
    ];
  }

  /* ---------- Bracket kurucuları ---------- */
  function regionalBracket(c, region, phase, api) {
    const seeds = regionSeeds(c, region, api);
    const br = { key: region, type: 'regional', region: region, comp: phase, seeds: seeds, byes: [], rounds: {}, done: false };
    const pool = seeds.slice(4);
    const byesCount = Math.max(0, Math.min(pool.length, 8 - pool.length));
    const byes = pool.slice(0, byesCount);
    const playing = pool.slice(byesCount);
    br.byes = byes;
    if (playing.length >= 2) {
      const ms = [];
      for (let i = 0; i < playing.length / 2; i++) {
        ms.push(mk(playing[i], playing[playing.length - 1 - i], 3, phase, region, 'playin'));
      }
      br.rounds[0] = { stage: 'playin', matches: ms };
    } else {
      br.rounds[0] = { stage: 'qf', matches: qfPair(seeds.slice(0, 4), byes.concat(playing), phase, region) };
    }
    return br;
  }
  function swissBracket(c, teams, phase, seedBase) {
    const rng = U.rng(U.hash(phase + '|' + c.season + '|' + seedBase));
    const orderTeams = U.shuffle(teams, rng);
    const br = { key: 'swiss', type: 'swiss', region: null, comp: phase, teams: orderTeams, records: {}, advancers: [], rounds: {}, done: false };
    orderTeams.forEach(function (t) { br.records[t] = [0, 0]; });
    const ms = [];
    for (let i = 0; i < orderTeams.length; i += 2) ms.push(mk(orderTeams[i], orderTeams[i + 1], 3, phase, null, 'swiss'));
    br.rounds[0] = { stage: 'swiss', matches: ms };
    return br;
  }
  function championsBracket(seeds, phase) {
    const br = { key: 'world', type: 'champ', region: null, comp: phase, seeds: seeds, rounds: {}, done: false, sfLosers: [] };
    const ms = [];
    const n = seeds.length;
    for (let i = 0; i < n / 2; i++) ms.push(mk(seeds[i], seeds[n - 1 - i], 3, phase, null, 'r16'));
    br.rounds[0] = { stage: 'r16', matches: ms };
    return br;
  }

  /* ---------- Faz başlat ---------- */
  function startPhase(c, phase, api, qualified=false) {
    c.round = 0;
    if (phase === 'kickoff' || phase === 'cup1' || phase === 'cup2') {
      c.tour = { name: phase, kind: 'regional', brackets: {} };
      if(!qualified){
        const local=Qualifiers.prepare(c,api,phase);
        if(local){c.tour.qualifying=local.key;c.tour.brackets.emea=local;return}
      }
      api.regions.forEach(function (rg) { c.tour.brackets[rg] = rg==="emea"&&phase==="kickoff"&&c.paths?Qualifiers.main(c):Circuit.make(regionSeeds(c,rg,api),phase,rg,0,c.season===2026&&phase!=='kickoff'&&regionSeeds(c,rg,api).length===12); });
    } else if (phase === 'masters1' || phase === 'masters2') {
      const q = c.qualified[phase] || {};
      const winners = [], others = [];
      api.regions.forEach(function (rg) {
        const arr = q[rg] || [];
        if (arr[0]) winners.push(arr[0]);
        if (arr[1]) others.push(arr[1]);
        if (arr[2]) others.push(arr[2]);
      });
      c.tour = { name: phase, kind: 'masters', brackets: {} };
      c.tour.brackets.swiss = swissBracket(c, others, phase, 'sw');
      c.tour.brackets.playoffs = { key: 'playoffs', type: 'playoffs', region: null, comp: phase, seeds: order(c, winners, api), rounds: {}, done: false, waiting: true, sfLosers: [] };
    } else if (phase === 'champions') {
      c.tour = { name: 'champions', kind: 'champions', brackets: {} };
      c.tour.brackets.world = Circuit.make(c.champSeeds,'champions',null);
    }
  }

  function roundMatches(c) {
    const out = [];
    if (!c.tour) return out;
    Object.keys(c.tour.brackets).forEach(function (k) {
      const br = c.tour.brackets[k];
      const rd = br.rounds[c.round];
      if (rd) rd.matches.forEach(function (m) { out.push(m); });
    });
    return out;
  }

  /* ---------- Tur ilerlet: sonraki tur var mı? ---------- */
  function progress(c, r, api) {
    if(c.tour?.qualifying){
      const b=c.tour.brackets.emea;
      Qualifiers.advance(b,r);
      if(b.done){
        c.tickets.push(...b.winners);
        const earned=b.winners.includes(c.userTeamId);
        const title='EMEA '+({kickoff:'Kickoff',cup1:'Stage 1',cup2:'Stage 2'})[c.phase];
        c.news.unshift({tr:earned?title+' biletini aldın!'+(c.phase==='kickoff'&&c.mode==='manager'?' 100.000 $ destek bütçeye eklendi.':''):title+' elemelerinde elendin.',en:earned?'Qualified for '+title:'Eliminated from '+title,season:c.season,phase:c.phase,week:c.week,type:earned?'good':'info'});
        
        if(c.phase==='kickoff'&&b.winners.includes(c.userTeamId)&&c.mode==='manager')Office.post(c,100000,'EMEA Kickoff desteği');
        if(!c.qualifierVersion&&c.tickets.length===12)c.openFinalists=c.tickets.slice();
        startPhase(c,c.phase,api,true);
        c.round=-1;
      }
      return true;
    }
    let anyNext = false;
    if (!c.tour) return false;
    Object.keys(c.tour.brackets).forEach(function (k) {
      const br = c.tour.brackets[k];
      const rd = br.rounds[r];
      if (!rd) return;
      const ms = rd.matches;
      if(br.type==='emea27'){if(Qualifiers.step(br,r))anyNext=true;return}
      if(br.type==='ladder'){if(Circuit.step(br,r))anyNext=true;return}
      if (br.type === 'regional') {
        if (rd.stage === 'playin') {
          const winners = ms.map(function (m) { return m.w; });
          const lower = br.byes.concat(winners).slice(0, 4);
          while (lower.length < 4) lower.push(lower[0]);
          br.rounds[r + 1] = { stage: 'qf', matches: qfPair(br.seeds.slice(0, 4), lower, br.comp, br.region) };
          anyNext = true;
        } else if (rd.stage === 'qf') {
          const w = ms.map(function (m) { return m.w; });
          br.rounds[r + 1] = { stage: 'sf', matches: [mk(w[0], w[3], 3, br.comp, br.region, 'sf'), mk(w[1], w[2], 3, br.comp, br.region, 'sf')] };
          anyNext = true;
        } else if (rd.stage === 'sf') {
          const w = ms.map(function (m) { return m.w; });
          const l = ms.map(function (m) { return m.w === m.a ? m.b : m.a; });
          br.rounds[r + 1] = { stage: 'final', matches: [mk(w[0], w[1], 5, br.comp, br.region, 'final'), mk(l[0], l[1], 3, br.comp, br.region, 'third')] };
          anyNext = true;
        } else if (rd.stage === 'final') {
          const fin = ms.filter(function (m) { return m.label === 'final'; })[0] || ms[0];
          const th = ms.filter(function (m) { return m.label === 'third'; })[0];
          br.winner = fin.w; br.runnerUp = fin.w === fin.a ? fin.b : fin.a; br.third = th ? th.w : null;
          br.done = true;
          br.qfTeams = [];
          const qfRd = Object.keys(br.rounds).map(function (x) { return br.rounds[x]; }).filter(function (x) { return x.stage === 'qf' || x.stage === 'sf' || x.stage === 'final'; });
          qfRd.forEach(function (x) { x.matches.forEach(function (m) { br.qfTeams.push(m.a, m.b); }); });
        }
      } else if (br.type === 'swiss') {
        ms.forEach(function (m) {
          const w = m.w, l = m.w === m.a ? m.b : m.a;
          if (br.records[w]) br.records[w][0]++;
          if (br.records[l]) br.records[l][1]++;
        });
        const active = br.teams.filter(function (t) { return br.records[t][0] < 2 && br.records[t][1] < 2; });
        if (!active.length) {
          br.advancers = br.teams.filter(function (t) { return br.records[t][0] >= 2; });
          br.done = true;
          const po = c.tour.brackets.playoffs;
          if (po && po.waiting) {
            po.waiting = false;
            const seeds = po.seeds.slice(0, 4);
            const adv = order(c, br.advancers, api).slice(0, 4);
            c.tour.brackets.playoffs=Circuit.make(seeds.concat(adv),po.comp,null,r+1);
            anyNext = true;
          }
        } else {
          const groups = {};
          active.forEach(function (t) { const key = br.records[t][0] + '-' + br.records[t][1]; (groups[key] = groups[key] || []).push(t); });
          const nms = [];
          Object.keys(groups).sort().forEach(function (key) {
            const g = U.shuffle(groups[key], U.rng(U.hash(br.comp + '|' + c.season + '|' + key + '|' + r)));
            for (let i = 0; i < g.length; i += 2) if (g[i + 1]) nms.push(mk(g[i], g[i + 1], 3, br.comp, null, 'swiss'));
          });
          if (nms.length) { br.rounds[r + 1] = { stage: 'swiss', matches: nms }; anyNext = true; }
          else { br.done = true; }
        }
      } else if (br.type === 'playoffs') {
        if (rd.stage === 'qf') {
          const w = ms.map(function (m) { return m.w; });
          br.rounds[r + 1] = { stage: 'sf', matches: [mk(w[0], w[3], 3, br.comp, null, 'sf'), mk(w[1], w[2], 3, br.comp, null, 'sf')] };
          anyNext = true;
        } else if (rd.stage === 'sf') {
          const w = ms.map(function (m) { return m.w; });
          br.sfLosers = ms.map(function (m) { return m.w === m.a ? m.b : m.a; });
          br.rounds[r + 1] = { stage: 'final', matches: [mk(w[0], w[1], 5, br.comp, null, 'final')] };
          anyNext = true;
        } else if (rd.stage === 'final') {
          const fin = ms[0];
          br.winner = fin.w; br.runnerUp = fin.w === fin.a ? fin.b : fin.a; br.done = true;
        }
      } else if (br.type === 'champ') {
        if (rd.stage === 'r16') {
          const w = ms.map(function (m) { return m.w; });
          const nms = [];
          for (let i = 0; i < w.length / 2; i++) nms.push(mk(w[i], w[w.length - 1 - i], 3, br.comp, null, 'qf'));
          br.rounds[r + 1] = { stage: 'qf', matches: nms };
          anyNext = true;
        } else if (rd.stage === 'qf') {
          const w = ms.map(function (m) { return m.w; });
          const nms = [];
          for (let i = 0; i < w.length / 2; i++) nms.push(mk(w[i], w[w.length - 1 - i], 3, br.comp, null, 'sf'));
          br.rounds[r + 1] = { stage: 'sf', matches: nms };
          anyNext = true;
        } else if (rd.stage === 'sf') {
          const w = ms.map(function (m) { return m.w; });
          br.sfLosers = ms.map(function (m) { return m.w === m.a ? m.b : m.a; });
          br.rounds[r + 1] = { stage: 'final', matches: [mk(w[0], w[1], 5, br.comp, null, 'final')] };
          anyNext = true;
        } else if (rd.stage === 'final') {
          const fin = ms[0];
          br.winner = fin.w; br.runnerUp = fin.w === fin.a ? fin.b : fin.a; br.done = true;
        }
      }
    });
    return anyNext;
  }

  /* ---------- Faz bitişi: puanlar, katılımlar, olay kaydı ---------- */
  function finishPhase(c, ph, api) {
    const ut = api.userTeam(), urg = api.userRegion();
    const ev = { phase: ph, userResult: 'out' };
    let next = null, champion = null, userQualifiedNext = false;

    if (ph === 'kickoff' || ph === 'cup1' || ph === 'cup2') {
      const qKey = ph === 'kickoff' ? 'masters1' : ph === 'cup1' ? 'masters2' : null;
      const regs = {};
      const finalists = [];
      api.regions.forEach(function (rg) {
        const br = c.tour.brackets[rg];
        cpAdd(c, br.winner, ph === 'kickoff' ? 3 : 5);
        cpAdd(c, br.runnerUp, ph === 'kickoff' ? 2 : 3);
        if (br.third) cpAdd(c, br.third, ph === 'kickoff' ? 1 : 2);
        regs[rg] = { champion: br.winner, runnerUp: br.runnerUp, third: br.third };
        finalists.push({ region: rg, champion: br.winner, runnerUp: br.runnerUp, third: br.third });
        if (qKey) { c.qualified[qKey] = c.qualified[qKey] || {}; c.qualified[qKey][rg] = [br.winner, br.runnerUp, br.third]; }
        if (br.qfTeams && br.qfTeams.indexOf(ut) >= 0) c.flags.reachedQF = true;
      });
      ev.regions = regs;
      const ub = c.tour.brackets[urg];
      ev.userRegionChampion = ub.winner;
      ev.userResult = ub.winner === ut ? 'champion' : ub.runnerUp === ut ? 'runnerUp' : ub.third === ut ? 'third' : 'out';
      champion = ub.winner;
      if (qKey) {
        const q = c.qualified[qKey][urg] || [];
        userQualifiedNext = q.indexOf(ut) >= 0;
        if (userQualifiedNext) c.flags.masters = true;
        next = qKey;
      } else {
        /* Champions katılımcıları: her bölgenin Cup 2 finalistleri (ilk 2) + kalanlar arasında en yüksek puanlı 8 takım */
        const seeds = [];
        finalists.forEach(function (x) { seeds.push(x.champion, x.runnerUp); });
        const remaining = c.teams.map(t=>t.id).filter(function (t) { return seeds.indexOf(t) < 0 && c.teams.some(function (x) { return x.id === t; }); });
        api.regions.forEach(rg=>seeds.push(...order(c,remaining.filter(id=>c.teams.find(t=>t.id===id).region===rg&&(rg!=="emea"||!Qualifiers.category(id)||c.cp[id]>0||Qualifiers.active(c,id))),api).slice(0,2)));
        c.champSeeds = order(c, seeds, api).slice(0, 16);
        c.qualified.champions = c.champSeeds.slice();
        userQualifiedNext = c.champSeeds.indexOf(ut) >= 0;
        if (userQualifiedNext) c.flags.champions = true;
        next = 'champions';
      }
    } else if (ph === 'masters1' || ph === 'masters2') {
      const po = c.tour.brackets.playoffs;
      champion = po.winner;
      cpAdd(c, po.winner, 8); cpAdd(c, po.runnerUp, 5);
      (po.sfLosers || []).forEach(function (t) { cpAdd(c, t, 3); });
      ev.champion = po.winner; ev.runnerUp = po.runnerUp; ev.third = po.sfLosers || [];
      const part = c.qualified[ph] || {};
      userQualifiedNext = false;
      api.regions.forEach(function (rg) { if ((part[rg] || []).indexOf(ut) >= 0) userQualifiedNext = true; });
      ev.userQualified = userQualifiedNext;
      ev.userResult = userQualifiedNext ? (po.winner === ut ? 'champion' : po.runnerUp === ut ? 'runnerUp' : 'top8') : 'out';
      next = ph === 'masters1' ? 'cup1' : 'cup2';
    } else if (ph === 'champions') {
      const br = c.tour.brackets.world;
      champion = br.winner;
      cpAdd(c, br.winner, 12); cpAdd(c, br.runnerUp, 8);
      (br.sfLosers || []).forEach(function (t) { cpAdd(c, t, 5); });
      ev.champion = br.winner; ev.runnerUp = br.runnerUp; ev.third = br.sfLosers || [];
      const inChamp = (c.champSeeds || []).indexOf(ut) >= 0;
      ev.userQualified = inChamp;
      ev.userResult = inChamp ? (br.winner === ut ? 'champion' : br.runnerUp === ut ? 'runnerUp' : (br.sfLosers || []).indexOf(ut) >= 0 ? 'top4' : 'top16') : 'out';
      next = 'offseason';
    }
    ev.champion = champion;
    ev.next = next;
    c.events[ph] = ev;
    return { phase: ph, next: next, champion: champion, userResult: ev.userResult, userQualifiedNext: userQualifiedNext, userRegionChampion: ev.userRegionChampion || null };
  }

  function cpStandings(c, regionId, api) {
    const ids = c.teams.filter(function (t) { return t.region === regionId && (regionId!=='emea'||Qualifiers.active(c,t.id)); }).map(function (t) { return t.id; });
    return order(c, ids, api).map(function (id, i) { return { pos: i + 1, teamId: id, pts: c.cp[id] || 0 }; });
  }

  function roundCount(c) {
    if (!c || !c.tour) return 1;
    let m = 0;
    Object.keys(c.tour.brackets).forEach(function (k) {
      const br = c.tour.brackets[k];
      Object.keys(br.rounds).forEach(function (r) { if (Number(r) + 1 > m) m = Number(r) + 1; });
    });
    return Math.max(1, m);
  }

  return { startPhase: startPhase, roundMatches: roundMatches, progress: progress, finishPhase: finishPhase, cpStandings: cpStandings, roundCount: roundCount, WIN_PTS: WIN_PTS };
})();
