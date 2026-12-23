/* Maç simülasyon motoru: harita seçimi, round round simülasyon, kutular */
const Engine = (function () {
  const ROLE_KILL = { duelist: 1.5, initiator: 1.15, flex: 1.0, controller: 0.78, sentinel: 0.9 };
  const ROLE_SUP = { duelist: 0.6, initiator: 1.5, flex: 1.0, controller: 1.3, sentinel: 1.0 };
  const ROLE_PLANT = { duelist: 0.9, initiator: 1.1, flex: 1.1, controller: 1.5, sentinel: 1.3 };
  const ROLE_DEFUSE = { duelist: 0.7, initiator: 1.1, flex: 1.0, controller: 1.4, sentinel: 2.0 };

  function eff(p) {
    const formAdj = ((p.form == null ? 60 : p.form) - 60) / 18;
    const enAdj = ((p.energy == null ? 80 : p.energy) - 75) / 28;
    return p.ovr + formAdj + enAdj;
  }

  function rawStrength(line, iglId) {
    if (!line || !line.length) return 60;
    let s = 0;
    for (let i = 0; i < line.length; i++) s += eff(line[i]);
    s = s / line.length;
    if (iglId) {
      for (let i = 0; i < line.length; i++) {
        if (line[i].id === iglId) { s += 0.4 + (line[i].ovr >= 82 ? 0.15 : 0); break; }
      }
    }
    return s;
  }

  function tac(style, side) {
    if (style === 'aggressive') return side === 'atk' ? 0.022 : -0.02;
    if (style === 'passive') return side === 'atk' ? -0.015 : 0.024;
    return 0;
  }

  /* Bo3 / Bo5 için harita seçimi (ban + pick + decider) */
  function pickMaps(bo, prefsA, prefsB, r) {
    const pool = typeof Arena==='undefined'?DB.maps.slice():Arena.poolMaps();
    const banA = pool.slice().sort(function (x, y) { return prefsA[x] - prefsA[y]; }).slice(0, bo===5?1:2);
    const banB = pool.slice().sort(function (x, y) { return prefsB[x] - prefsB[y]; }).slice(0, bo===5?1:2);
    const avail = pool.filter(function (m) { return banA.indexOf(m) < 0 && banB.indexOf(m) < 0; });
    const need = bo === 5 ? 4 : 2;
    const order = bo === 5 ? ['A', 'B', 'A', 'B'] : ['A', 'B'];
    const maps = [];
    for (let i = 0; i < order.length && maps.length < need; i++) {
      const who = order[i];
      const prefs = who === 'A' ? prefsA : prefsB;
      let best = null;
      for (let j = 0; j < avail.length; j++) {
        if (best === null || prefs[avail[j]] > prefs[best]) best = avail[j];
      }
      if (best === null) break;
      maps.push(best);
      avail.splice(avail.indexOf(best), 1);
    }
    /* decider: iki takım için de en dengeli kalan harita */
    if (avail.length) {
      let dec = avail[0], bestGap = Infinity;
      for (let j = 0; j < avail.length; j++) {
        const s = Math.abs((prefsA[avail[j]] || 0) - (prefsB[avail[j]] || 0));
        if (s < bestGap) { bestGap = s; dec = avail[j]; }
      }
      maps.push(dec);
    }
    return maps;
  }

  function newStat(pid) { return { pid: pid, k: 0, d: 0, a: 0, fk: 0, fd: 0, clutch: 0, plants: 0, defuses: 0 }; }

  function pickKiller(line, r) {
    return U.pickWeighted(line, function (p) { return ROLE_KILL[p.role] * (0.72 + (p.ovr - 70) / 70); }, r);
  }
  function pickVictim(line, r) {
    return U.pickWeighted(line, function (p) { return (1.35 - ROLE_KILL[p.role] * 0.3) * (1 + (80 - p.ovr) / 90); }, r);
  }
  function pickHelper(line, r, excludeId) {
    const cands = line.filter(function (p) { return p.id !== excludeId; });
    if (!cands.length) return null;
    return U.pickWeighted(cands, function (p) { return ROLE_SUP[p.role] * (1 + (p.ovr - 70) / 80); }, r);
  }

  /* Tek harita simülasyonu */
  function simMap(ctx) {
    const r = ctx.r;
    const stA = {}, stB = {};
    ctx.lineA.forEach(function (p) { stA[p.id] = newStat(p.id); });
    ctx.lineB.forEach(function (p) { stB[p.id] = newStat(p.id); });
    const strA = rawStrength(ctx.lineA, ctx.iglA);
    const strB = rawStrength(ctx.lineB, ctx.iglB);
    const mapDiff = (ctx.prefsA[ctx.map] || 0) - (ctx.prefsB[ctx.map] || 0);
    let sa = 0, sb = 0, lossA = 0, lossB = 0, round = 0;
    const atkFirst = r() < 0.5 ? 'A' : 'B';
    const rounds = [];

    while (true) {
      if ((sa >= 13 || sb >= 13) && Math.abs(sa - sb) >= 2) break;
      const sideA = round < 12 ? atkFirst : (atkFirst === 'A' ? 'B' : 'A');
      const aAtk = sideA === 'A';
      let p = 0.5 + (strA - strB) * 0.02 + mapDiff
        + (aAtk ? 0.018 : -0.018)
        + (tac(ctx.styleA, aAtk ? 'atk' : 'def') - tac(ctx.styleB, aAtk ? 'def' : 'atk'))
        + (Math.min(lossA, 3) - Math.min(lossB, 3)) * 0.012
        + (r() - 0.5) * 0.14;
      p = U.clamp(p, 0.05, 0.95);
      const aWin = r() < p;

      const wLine = aWin ? ctx.lineA : ctx.lineB;
      const lLine = aWin ? ctx.lineB : ctx.lineA;
      const wSt = aWin ? stA : stB;
      const lSt = aWin ? stB : stA;

      const lKills = Math.floor(r() * 3.3);          /* 0-3 */
      const wKills = 5 - (r() < 0.35 ? 1 : 0);        /* 4-5 */

      /* ilk temas */
      const fkP = pickKiller(wLine, r);
      const fdP = pickVictim(lLine, r);
      wSt[fkP.id].k++; wSt[fkP.id].fk++;
      lSt[fdP.id].d++; lSt[fdP.id].fd++;
      if (r() < 0.45) { const h = pickHelper(wLine, r, fkP.id); if (h) wSt[h.id].a++; }

      const killLog = [fkP.id];
      for (let i = 1; i < wKills; i++) {
        const kp = pickKiller(wLine, r), vp = pickVictim(lLine, r);
        wSt[kp.id].k++; lSt[vp.id].d++;
        killLog.push(kp.id);
        if (r() < 0.42) { const h = pickHelper(wLine, r, kp.id); if (h) wSt[h.id].a++; }
      }
      for (let i = 0; i < lKills; i++) {
        const kp = pickKiller(lLine, r), vp = pickVictim(wLine, r);
        lSt[kp.id].k++; wSt[vp.id].d++;
        if (r() < 0.4) { const h = pickHelper(lLine, r, kp.id); if (h) lSt[h.id].a++; }
      }

      let clutch = null;
      if (wKills >= 3 && lKills >= 1 && r() < 0.09) {
        const cp = pickKiller(wLine, r);
        wSt[cp.id].clutch++;
        clutch = { pid: cp.id, left: lKills >= 2 ? 2 : 1 };
      }

      const winnerIsAttacker = (aAtk && aWin) || (!aAtk && !aWin);
      let how = 'elim', planter = null, defuser = null;
      if (winnerIsAttacker && r() < 0.3) {
        how = 'spike';
        const pp = U.pickWeighted(wLine, function (q) { return ROLE_PLANT[q.role]; }, r);
        wSt[pp.id].plants++; planter = pp.id;
      } else if (!winnerIsAttacker && r() < 0.32) {
        how = 'defuse';
        const dp = U.pickWeighted(wLine, function (q) { return ROLE_DEFUSE[q.role]; }, r);
        wSt[dp.id].defuses++; defuser = dp.id;
      }

      if (aWin) { sa++; lossA = 0; lossB++; } else { sb++; lossB = 0; lossA++; }
      rounds.push({
        w: aWin ? 'A' : 'B', how: how, sc: [sa, sb],
        fk: { p: fkP.id, v: fdP.id, team: aWin ? 'A' : 'B' },
        cl: clutch, planter: planter, defuser: defuser
      });
      round++;
      if (round > 90) break; /* güvenlik */
    }

    /* maç sonu istatistikleri */
    const totalRounds = Math.max(1, sa + sb);
    const stats = {};
    function build(line, st, won) {
      line.forEach(function (p) {
        const s = st[p.id];
        const combat = s.k * 235 + s.a * 60 + s.fk * 25 + s.plants * 18 + s.defuses * 28;
        const acs = Math.round(combat / totalRounds);
        const adr = Math.round(acs * 0.68 + (s.k - s.d) * 2.2);
        let rating = (s.k * 1.0 + s.a * 0.32 + s.fk * 0.12 - s.d * 0.62) / totalRounds + 0.72 + (won ? 0.05 : 0);
        rating = Math.round(U.clamp(rating, 0.2, 2.2) * 100) / 100;
        stats[p.id] = {
          pid: p.id, k: s.k, d: s.d, a: s.a, fk: s.fk, fd: s.fd, clutch: s.clutch,
          plants: s.plants, defuses: s.defuses, acs: acs, adr: adr, rating: rating, hs: p.hs || 30
        };
      });
    }
    build(ctx.lineA, stA, sa > sb);
    build(ctx.lineB, stB, sb > sa);
    return { map: ctx.map, sa: sa, sb: sb, winner: sa > sb ? 'A' : 'B', rounds: rounds, stats: stats };
  }

  /* Seri (Bo3 / Bo5) simülasyonu */
  function simSeries(opts) {
    const need = opts.bo === 5 ? 3 : 2;
    const r = opts.r || U.rng(opts.seed || 1);
    let wa = 0, wb = 0;
    const mapResults = [];
    const agg = {};
    const playedMaps = [];
    for (let i = 0; i < opts.maps.length; i++) {
      if (wa >= need || wb >= need) break;
      const map = opts.maps[i];
      const res = simMap({
        map: map, lineA: opts.lineA, lineB: opts.lineB,
        prefsA: opts.prefsA, prefsB: opts.prefsB,
        styleA: opts.styleA, styleB: opts.styleB,
        iglA: opts.iglA, iglB: opts.iglB,
        r: U.rng((opts.seed + 101 * (i + 1) + map.length * 37) >>> 0)
      });
      mapResults.push(res);
      playedMaps.push(map);
      if (res.winner === 'A') wa++; else wb++;
      for (const pid in res.stats) {
        const s = res.stats[pid];
        if (!agg[pid]) agg[pid] = { pid: pid, maps: 0, k: 0, d: 0, a: 0, fk: 0, fd: 0, clutch: 0, plants: 0, defuses: 0, acsSum: 0, adrSum: 0, ratingSum: 0, hsSum: 0 };
        const a = agg[pid];
        a.maps++; a.k += s.k; a.d += s.d; a.a += s.a; a.fk += s.fk; a.fd += s.fd; a.clutch += s.clutch;
        a.plants += s.plants; a.defuses += s.defuses;
        a.acsSum += s.acs; a.adrSum += s.adr; a.ratingSum += s.rating; a.hsSum += s.hs;
      }
    }
    const winnerId = wa > wb ? opts.teamA.id : opts.teamB.id;
    /* MVP: kazanan takımdan en yüksek ortalama reyting */
    let mvp = null, mvpRating = -1;
    for (const pid in agg) {
      const a = agg[pid];
      const belongs = (opts.lineA.some(function (p) { return p.id === pid; }) && winnerId === opts.teamA.id) ||
        (opts.lineB.some(function (p) { return p.id === pid; }) && winnerId === opts.teamB.id);
      if (!belongs || !a.maps) continue;
      const rt = a.ratingSum / a.maps;
      if (rt > mvpRating) { mvpRating = rt; mvp = pid; }
    }
    return {
      winner: winnerId, score: [wa, wb], maps: mapResults, mapNames: playedMaps, agg: agg, mvp: mvp,
      teamA: opts.teamA.id, teamB: opts.teamB.id
    };
  }

  function mergeAgg(agg, stats) {
    for (const pid in stats) {
      const s = stats[pid];
      if (!agg[pid]) agg[pid] = { pid: pid, maps: 0, k: 0, d: 0, a: 0, fk: 0, fd: 0, clutch: 0, plants: 0, defuses: 0, acsSum: 0, adrSum: 0, ratingSum: 0, hsSum: 0 };
      const a = agg[pid];
      a.maps++; a.k += s.k; a.d += s.d; a.a += s.a; a.fk += s.fk; a.fd += s.fd; a.clutch += s.clutch;
      a.plants += s.plants; a.defuses += s.defuses;
      a.acsSum += s.acs; a.adrSum += s.adr; a.ratingSum += s.rating; a.hsSum += s.hs;
    }
  }

  /* Uzamsal 2D harita simülasyonu ile seri: simSeries ile aynı çıktı + her harita için replay (hareket/olay kaydı) */
  function spatialSeries(opts) {
    const need = opts.bo === 5 ? 3 : 2;
    let wa = 0, wb = 0;
    const mapResults = [], agg = {}, playedMaps = [], replays = [];
    for (let i = 0; i < opts.maps.length; i++) {
      if (wa >= need || wb >= need) break;
      const map = opts.maps[i];
      let res;
      if (typeof Spatial !== 'undefined' && typeof MAPS !== 'undefined' && MAPS[map]) {
        res = Spatial.simMap({
          mapName: map, plans:opts.plans, orders:opts.orders?.[map],user:opts.user,agents:opts.mapAgents?.[map]||opts.agents,boost:opts.boost, teamA: opts.teamA, teamB: opts.teamB, lineA: opts.lineA, lineB: opts.lineB,
          prefsA: opts.prefsA, prefsB: opts.prefsB, styleA: opts.styleA, styleB: opts.styleB,
          iglA: opts.iglA, iglB: opts.iglB, record: !!opts.record,
          seed: (opts.seed + 101 * (i + 1) + map.length * 37) >>> 0
        });
        replays.push(res.replay || null);
        delete res.replay;
      } else {
        res = simMap({
          map: map, lineA: opts.lineA, lineB: opts.lineB, prefsA: opts.prefsA, prefsB: opts.prefsB,
          styleA: opts.styleA, styleB: opts.styleB, iglA: opts.iglA, iglB: opts.iglB,
          r: U.rng((opts.seed + 101 * (i + 1) + map.length * 37) >>> 0)
        });
        replays.push(null);
      }
      mapResults.push(res); playedMaps.push(map);
      if (res.winner === 'A') wa++; else wb++;
      mergeAgg(agg, res.stats);
    }
    const winnerId = wa > wb ? opts.teamA.id : opts.teamB.id;
    let mvp = null, mvpRating = -1;
    for (const pid in agg) {
      const a = agg[pid];
      const belongs = (opts.lineA.some(function (p) { return p.id === pid; }) && winnerId === opts.teamA.id) ||
        (opts.lineB.some(function (p) { return p.id === pid; }) && winnerId === opts.teamB.id);
      if (!belongs || !a.maps) continue;
      const rt = a.ratingSum / a.maps;
      if (rt > mvpRating) { mvpRating = rt; mvp = pid; }
    }
    return {
      winner: winnerId, score: [wa, wb], maps: mapResults, mapNames: playedMaps, agg: agg, mvp: mvp,
      teamA: opts.teamA.id, teamB: opts.teamB.id, replays: replays, assignments:opts.mapAgents, spatial: true
    };
  }

  return { eff: eff, rawStrength: rawStrength, pickMaps: pickMaps, simMap: simMap, simSeries: simSeries, spatialSeries: spatialSeries };
})();
