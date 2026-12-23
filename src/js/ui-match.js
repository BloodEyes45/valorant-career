/* Maç günü: maç öncesi, 2D haritada canlı izleme ve sonuç ekranı */
(function () {
  const MF = UI.matchFns;
  const crest = UI.crest, ovrBadge = UI.ovrBadge, roleTag = UI.roleTag;
  const ATK_COL = '#ff5a4e', DEF_COL = '#2fd6b0';
  const PLANT_TIME = 4, DEFUSE_TIME = 7, SPIKE_TIME = 40;

  function preMatchHtml() {
    const mt = STATE.match; const c = STATE.career; const m = mt.m;
    const A = Game.team(m.a), B = Game.team(m.b), u = c.userTeamId;
    const oppId = m.a === u ? m.b : m.a;
    return '<div class="match-page prematch"><div class="match-card"><div class="kicker">' + Game.compLabel(m.comp) + ' · ' + (m.label === 'third' ? L('3.lük Maçı', '3rd Place') : L('En iyi', 'Best of') + ' ' + m.bo) + ' · ' + L('Tur', 'Round') + ' ' + (c.round + 1) + '</div>' +
      '<div class="pm-teams">' + crest(A, true) + '<span class="vs">VS</span>' + crest(B, true) + '</div>' +
      '<div class="pm-names">' + A.name + ' <span class="muted">vs</span> ' + B.name + '</div>' +
      '<div class="briefing">'+Arena.veto()+Lineups.editor()+'</div>' + '<div class="btn-row center"><button class="btn primary big" data-act="quickSim">⚡ ' + L('Hızlı Simüle Et', 'Quick Sim') + '</button>' +
      '<button class="btn big" data-act="liveSim">▶ ' + L('Canlı İzle (2D Harita)', 'Watch Live (2D Map)') + '</button>' +
      '<button class="btn small" data-act="showEvent" data-kind="scout">Rakip raporu</button><button class="btn ghost" data-act="opponent" data-id="' + oppId + '">' + L('Rakip kadro', 'Opponent roster') + '</button><button class="btn ghost" data-act="backToHub">' + L('Vazgeç', 'Cancel') + '</button></div>' +
      '</div></div>';
  }

  function resultHtml() {
    const mt = STATE.match; const c = STATE.career; const r = mt.res; const s = r.series;
    const A = Game.team(r.m.a), B = Game.team(r.m.b), u = c.userTeamId;
    const uWon = r.m.w === u;
    const head = '<tr><th>' + L('Oyuncu', 'Player') + '</th><th>' + L('Rol', 'Role') + '</th><th>K</th><th>D</th><th>A</th><th>FK</th><th>ACS</th><th>ADR</th><th>HS%</th><th>' + L('Reyting', 'Rating') + '</th></tr>';
    const rows = function (teamId) {
      const pids = Object.keys(s.agg).filter(function (pid) { const p = Game.pl(pid); return p && p.teamId === teamId; });
      pids.sort(function (x, y) { return (s.agg[y].ratingSum / s.agg[y].maps) - (s.agg[x].ratingSum / s.agg[x].maps); });
      return pids.map(function (pid) {
        const a = s.agg[pid]; const p = Game.pl(pid); const rt = a.ratingSum / a.maps;
        return '<tr class="' + (pid === c.playerId ? 'me ' : '') + (s.mvp === pid ? 'mvp' : '') + '"><td class="tcell">' + UI.avatarFor(p) + '<b>' + U.esc(p.name) + '</b>' + (s.mvp === pid ? ' <span class="chip small gold">MVP</span>' : '') + '</td>' +
          '<td>' + roleName(p.role) + '</td><td>' + a.k + '</td><td>' + a.d + '</td><td>' + a.a + '</td><td>' + a.fk + '</td><td>' + Math.round(a.acsSum / a.maps) + '</td><td>' + Math.round(a.adrSum / a.maps) + '</td><td>' + Math.round(a.hsSum / a.maps) + '%</td>' +
          '<td><b class="' + (rt >= 1.2 ? 'pos' : rt < 0.9 ? 'neg' : '') + '">' + rt.toFixed(2) + '</b></td></tr>';
      }).join('');
    };
    const mapsHtml = s.maps.map(function (mr, i) {
      return '<div class="res-map">' + (typeof Art !== 'undefined' ? '<div class="res-map-t">' + Art.mapImg(mr.map) + '</div>' : '') + '<span class="res-map-n">' + (i + 1) + '. ' + mr.map + '</span><b>' + A.tag + ' ' + mr.sa + ' - ' + mr.sb + ' ' + B.tag + '</b><span class="muted small">' + (mr.winner === 'A' ? A.name : B.name) + '</span></div>';
    }).join('');
    const myLine = c.mode === 'player' ? (function () { const a = s.agg[c.playerId]; return a ? ' — ' + U.esc(Game.pl(c.playerId).name) + ': ' + a.k + '/' + a.d + '/' + a.a + ', ' + L('reyting', 'rating') + ' ' + (a.ratingSum / a.maps).toFixed(2) : ''; })() : '';
    return '<div class="match-page"><div class="match-card result"><div class="kicker">' + Game.compLabel(r.m.comp) + ' · ' + L('Maç sonucu', 'Full time') + '</div>' +
      '<div class="res-head ' + (uWon ? 'win' : 'loss') + '">' + crest(A, true) + '<div class="res-score"><span>' + r.m.sa + '</span><em id="round-clock">1:40</em><span>' + r.m.sb + '</span></div>' + crest(B, true) + '</div>' +
      '<div class="res-names">' + A.name + ' <span class="muted">vs</span> ' + B.name + '</div>' +
      '<div class="res-verdict ' + (uWon ? 'pos' : 'neg') + '">' + (uWon ? L('Kazandın!', 'You won!') : L('Kaybettin.', 'You lost.')) + myLine + '</div>' +
      '<div class="res-maps">' + mapsHtml + '</div>' +
      '<div class="box-wrap"><div class="box-team"><h4>' + crest(A) + ' ' + A.name + '</h4><div class="table-wrap"><table class="table small"><thead>' + head + '</thead><tbody>' + rows(A.id) + '</tbody></table></div></div>' +
      '<div class="box-team"><h4>' + crest(B) + ' ' + B.name + '</h4><div class="table-wrap"><table class="table small"><thead>' + head + '</thead><tbody>' + rows(B.id) + '</tbody></table></div></div></div>' +
      '<div class="btn-row center"><button class="btn" data-act="showEvent" data-kind="replay">↻ Tekrar izle</button><button class="btn primary big" data-act="matchDone">' + L('Devam', 'Continue') + '</button></div></div></div>';
  }

  function liveHtml() {
    const mt = STATE.match; const m = mt.m;
    const A = Game.team(m.a), B = Game.team(m.b);
    const totalMaps = m.bo;
    const sp = mt.liveSpeed || 1;
    const spdBtn = function (v) { return '<button class="btn small spd' + (sp === v ? ' on' : '') + '" data-act="liveSpeed" data-v="' + v + '">' + v + 'x</button>'; };
    return '<div class="match-page wide"><div class="live-wrap"><div class="live-top">' +
      '<div class="live-team"><span>' + U.esc(A.name) + '</span><b id="caster-a"></b>' + crest(A,true) + '</div>' +
      '<div class="live-score"><span id="ls-a">0</span><em id="round-clock">1:40</em><span id="ls-b">0</span></div>' +
      '<div class="live-team right">' + crest(B,true) + '<b id="caster-b"></b><span>' + U.esc(B.name) + '</span>' + '</div></div>' +
      '<div class="live-meta">'+(mt.replay?'↻ TEKRAR · ':'')+'<b id="lv-map">—</b> · <span id="lv-mapno">' + L('Harita', 'Map') + ' 1/' + totalMaps + '</span> · ' + L('Harita skoru', 'Maps') + ': <span id="lv-maps">0 - 0</span> · <span id="lv-round"></span> <button type="button" id="terrainMode" title="Harita görünümünü değiştir" style="cursor:pointer;border:1px solid #55748c;background:#142838;color:#c7f3f0;border-radius:4px;font:inherit;padding:1px 7px">'+mapViews[mapView]+'</button></div>' +
      Arena.controls()+'<div class="live-controls"><button id="logToggle" class="btn small" aria-expanded="false" data-act="toggleLog">' + L('Günlük','Log') + '</button><button class="btn small" data-act="fullscreen" title="Tam ekran">⛶</button><span class="muted small">' + L('Hız', 'Speed') + ':</span>' + spdBtn(.25) + spdBtn(.5) + spdBtn(1) + spdBtn(2) + spdBtn(4) + spdBtn(8) +
      '<span class="lv-legend"><i class="dot atk"></i>' + L('Saldıran', 'Attack') + ' <i class="dot def"></i>' + L('Savunan', 'Defense') + ' <i class="dot smoke"></i>' + L('Duman', 'Smoke') + ' <i class="dot flash"></i>' + L('Flash', 'Flash') + ' <i class="dot trap"></i>' + L('Tuzak', 'Trap') + ' <i class="dot spike"></i>Spike</span>' +
      '<button class="btn small danger" data-act="liveSkip">' + L('Maçı Bitir', 'Finish Match') + '</button></div>' +
      '<div class="lv-hud" id="lv-hud"></div>' +
      '<div class="live-grid"><div class="live-map"><canvas id="lv-canvas" width="880" height="836"></canvas><div class="lv-banner" id="lv-banner"></div></div>' +
      '<div class="live-side"><div class="lv-art" id="lv-art"></div><div class="live-feed" id="lv-feed"></div></div></div></div></div>';
  }

  MF.html = function () {
    const mt = STATE.match;
    if (!mt) return '';
    if (mt.phase === 'result') return resultHtml();
    if (mt.phase === 'live') return liveHtml();
    return preMatchHtml();
  };

  /* ================= 2D harita canlı izleme ================= */
  const baseCache = {};
  const mapViews=['Detaylı','Orijinal','2.5D','Klasik'];
  const originals={};
  let mapView=0;
  try{mapView=Math.max(0,mapViews.indexOf(localStorage.getItem('mapView20')))}catch{}
  document.addEventListener('click',e=>{
    if(e.target.id!=='terrainMode')return;
    mapView=(mapView+1)%mapViews.length;
    try{localStorage.setItem('mapView20',mapViews[mapView])}catch{}
    e.target.textContent=mapViews[mapView];
    for(const key in baseCache)delete baseCache[key];
    const st=liveState();
    if(st)drawFrame(st)
  });
  const iconCache = {};
  let rafId = 0;
  const CELL = 26;          /* tuval hücre boyu (px) */
  const TRAP_LIFE = 2.8;    /* tuzak etkisinin haritada kalma süresi (sn) */
  const HP0 = 22;           /* kare dizisinde can (hp) alanının başlangıç indeksi: [t, dead, 20 konum, 10 hp] */

  /* Ajan portresi (gerçek görsel) — yüklenince daire içinde çizilir */
  function agentPortrait(pid) {
    const p = Game.pl(pid); if (!p || typeof Art === 'undefined' || !UI.agentFor) return null;
    const ag = STATE.match?.live?.gear?.[pid]?.agent || UI.agentFor(p); const src = ag ? Art.agentIcon(ag) : null; if (!src) return null;
    let im = iconCache[src];
    if (!im) { im = new Image(); im.src = src; iconCache[src] = im; }
    return (im.complete && im.naturalWidth) ? im : null;
  }
  function avTag(pid, cls) {
    const p = Game.pl(pid); if (!p || typeof Art === 'undefined' || !UI.agentFor) return '';
    const ag = STATE.match?.live?.gear?.[pid]?.agent || UI.agentFor(p); const src = ag ? Art.agentIcon(ag) : null;
    return src ? '<img class="fl-av ' + (cls || '') + '" src="' + src + '" alt="">' : '';
  }

  function cssCol(c, fb) {
    if (!c) return fb; c = String(c); if (c[0] !== '#') c = '#' + c;
    return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c) ? c : fb;
  }
  function pname(pid) { const p = Game.pl(pid); return p ? p.name : String(pid); }
  function pshort(pid) { const p = Game.pl(pid); return p ? String(p.name).slice(0, 2).toUpperCase() : '?'; }
  function pidAt(rd, pi) { return pi < 5 ? (rd.atkPids[pi] || '') : (rd.defPids[pi - 5] || ''); }

  /* --- gerçek minimap tabanı (harita başına bir kez çizilir) --- */
  const SITE_ACC = { A: '#ff9a6b', B: '#c58bff', C: '#55e6c4' };
  const FLOOR_COL = { '.': '#1c2736', 'a': '#20364e', 'd': '#1b3a3c', 'A': '#4a2a1b', 'B': '#39204b', 'C': '#16403a' };
  function tint(hex, f) {
    const n = parseInt(String(hex).replace('#', ''), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; const t = f < 0 ? 0 : 255, p = Math.abs(f);
    return 'rgb(' + c.map(function (v) { return Math.round(v + (t - v) * p); }).join(',') + ')';
  }
  function esc2(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* resmi minimap görseli (gerçek harita katmanı); yüklenince taban yeniden çizilir */
  const mmImg = {};
  function minimapImage(mapName) {
    if (mmImg[mapName]) return mmImg[mapName];
    const rec = { im: new Image(), ok: false };
    rec.im.onload = function () { rec.ok = true; delete baseCache[mapName]; };
    const file=String(mapName).toLowerCase()+'.png';
    if(MAPS[mapName]?.schematic){rec.im.src=schematicImage(MAPS[mapName]);return mmImg[mapName]=rec}
    rec.custom=true;
    rec.im.onerror=()=>{rec.custom=false;rec.im.onerror=null;rec.im.src='assets/minimaps/'+file};
    rec.im.src='assets/custom-maps/'+file;
    mmImg[mapName] = rec;
    return rec;
  }

  /* Haritaya özgü 2.5D tema: renk filtresi, ortam rengi, dekor türleri ve paleti */
  const MAP_THEME = {
    Ascent: { filter: 'grayscale(1) sepia(.45) hue-rotate(186deg) saturate(1.25) brightness(.60) contrast(1.08)', glow: 'rgba(120,170,255,.32)', wood: '#43586f', leaf: '#3f8068', rock: '#586a80', props: ['crate', 'crate', 'barrel', 'ac', 'crate'] },
    Bind: { filter: 'grayscale(1) sepia(.95) hue-rotate(342deg) saturate(1.55) brightness(.60) contrast(1.08)', glow: 'rgba(255,190,120,.28)', wood: '#8a6a3f', leaf: '#6d8a3c', rock: '#a08660', props: ['crate', 'crate', 'barrel', 'crate', 'bush'] },
    Haven: { filter: 'grayscale(1) sepia(.50) hue-rotate(118deg) saturate(1.20) brightness(.60) contrast(1.08)', glow: 'rgba(130,235,190,.30)', wood: '#5d5a4a', leaf: '#4f9a5c', rock: '#5e6a6a', props: ['tree', 'crate', 'bush', 'tree', 'crate'] },
    Split: { filter: 'grayscale(1) sepia(.40) hue-rotate(228deg) saturate(1.35) brightness(.60) contrast(1.08)', glow: 'rgba(170,150,255,.30)', wood: '#4d5275', leaf: '#4f7b6a', rock: '#5b5f78', props: ['crate', 'ac', 'barrel', 'crate', 'container'] },
    Lotus: { filter: 'grayscale(1) sepia(.50) hue-rotate(302deg) saturate(1.10) brightness(.62) contrast(1.06)', glow: 'rgba(255,160,210,.28)', wood: '#7a5a63', leaf: '#e58aa8', rock: '#6c5b6e', props: ['treePink', 'pillar', 'bush', 'treePink', 'rock'] },
    Sunset: { filter: 'grayscale(1) sepia(1) hue-rotate(332deg) saturate(1.9) brightness(.61) contrast(1.08)', glow: 'rgba(255,150,90,.32)', wood: '#8a5a3a', leaf: '#6f8f4a', rock: '#8a6d55', props: ['crate', 'umbrella', 'bush', 'crate', 'umbrella'] },
    Icebox: { filter: 'grayscale(1) sepia(.25) hue-rotate(192deg) saturate(1.60) brightness(.66) contrast(1.08)', glow: 'rgba(140,220,255,.36)', wood: '#4f6f86', leaf: '#8fd8ee', rock: '#7fa9c4', props: ['ice', 'ice', 'crate', 'ice', 'ac'] },
    Breeze: { filter: 'grayscale(1) sepia(.60) hue-rotate(158deg) saturate(1.35) brightness(.63) contrast(1.06)', glow: 'rgba(110,240,220,.32)', wood: '#93744a', leaf: '#3f9e6e', rock: '#8a7c62', props: ['palm', 'palm', 'bush', 'crate', 'palm'] },
    Abyss: { filter: 'grayscale(1) sepia(.55) hue-rotate(256deg) saturate(1.40) brightness(.55) contrast(1.10)', glow: 'rgba(170,130,255,.34)', wood: '#4b3f72', leaf: '#6a5aa0', rock: '#453d63', props: ['rock', 'crystal', 'rock', 'pillar', 'crystal'] },
    Pearl: { filter: 'grayscale(1) sepia(.50) hue-rotate(196deg) saturate(1.35) brightness(.64) contrast(1.06)', glow: 'rgba(255,215,140,.28)', wood: '#8a7448', leaf: '#3f9a8a', rock: '#6f7f86', props: ['planter', 'crate', 'umbrella', 'planter', 'bush'] },
    Fracture: { filter: 'grayscale(1) sepia(.92) hue-rotate(348deg) saturate(1.65) brightness(.59) contrast(1.08)', glow: 'rgba(255,175,110,.30)', wood: '#8a5f3f', leaf: '#7a8a45', rock: '#8a6248', props: ['crate', 'container', 'rock', 'barrel', 'crate'] }
  };
  function themeOf(name) { return MAP_THEME[name] || MAP_THEME.Ascent; }

  /* 2.5D dekor: gölge + ön yüz + izometrik üst yüz (duvar hücrelerine çizilir) */
  function drawProp(g, kind, x, y, s, th) {
    const wood = th.wood, leaf = th.leaf, rock = th.rock;
    const shadow = function (rx, ry) { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x + s * 0.08, y + s * 0.25, rx || s * 0.46, ry || s * 0.16, 0, 0, Math.PI * 2); g.fill(); };
    function poly(pts, fill, stroke, lw) {
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); }
    }
    if (kind === 'crate' || kind === 'planter') {
      const sc = kind === 'planter' ? 0.72 : 1;
      shadow(s * 0.44 * sc);
      const w = s * 0.80 * sc, h = s * 0.58 * sc, dx = s * 0.17 * sc, dy = -s * 0.30 * sc, y0 = y + (sc < 1 ? s * 0.14 : 0) - h * 0.25;
      let gr = g.createLinearGradient(x - w / 2, y0, x + w / 2, y0 + h);
      gr.addColorStop(0, tint(wood, 0.12)); gr.addColorStop(1, tint(wood, -0.38));
      g.fillStyle = gr; g.strokeStyle = tint(wood, 0.45); g.lineWidth = 1.1;
      g.beginPath(); g.rect(x - w / 2, y0, w, h); g.fill(); g.stroke();
      poly([[x - w / 2, y0], [x - w / 2 + dx, y0 + dy], [x + w / 2 + dx, y0 + dy], [x + w / 2, y0]], tint(wood, 0.36), tint(wood, 0.5), 1.1);
      g.strokeStyle = 'rgba(0,0,0,.36)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x - w / 2 + 1, y0 + h - 1); g.lineTo(x + w / 2 - 1, y0 + 1); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x - w / 2 + 1, y0 + 1.5); g.lineTo(x + w / 2 - 1, y0 + 1.5); g.stroke();
      if (kind === 'planter') {
        const top = y0 + dy * 0.5, r = s * 0.27;
        g.fillStyle = tint(leaf, -0.35); g.beginPath(); g.arc(x - r * 0.6, top, r, 0, Math.PI * 2); g.arc(x + r * 0.6, top, r, 0, Math.PI * 2); g.arc(x, top - r * 0.7, r * 1.05, 0, Math.PI * 2); g.fill();
        g.fillStyle = leaf; g.beginPath(); g.arc(x - r * 0.75, top - r * 0.35, r * 0.7, 0, Math.PI * 2); g.arc(x + r * 0.5, top - r * 0.5, r * 0.66, 0, Math.PI * 2); g.fill();
        g.fillStyle = tint(leaf, 0.35); g.beginPath(); g.arc(x - r * 0.3, top - r * 0.85, r * 0.45, 0, Math.PI * 2); g.fill();
      }
    } else if (kind === 'container') {
      shadow(s * 0.5);
      const w = s * 0.86, h = s * 0.42, dx = s * 0.16, dy = -s * 0.24, y0 = y - h * 0.3;
      let gr = g.createLinearGradient(x - w / 2, y0, x + w / 2, y0 + h);
      gr.addColorStop(0, tint(wood, 0.02)); gr.addColorStop(1, tint(wood, -0.42));
      g.fillStyle = gr; g.strokeStyle = tint(wood, 0.4); g.lineWidth = 1.1;
      g.beginPath(); g.rect(x - w / 2, y0, w, h); g.fill(); g.stroke();
      poly([[x - w / 2, y0], [x - w / 2 + dx, y0 + dy], [x + w / 2 + dx, y0 + dy], [x + w / 2, y0]], tint(wood, 0.3), tint(wood, 0.45), 1.1);
      g.strokeStyle = 'rgba(0,0,0,.30)'; g.lineWidth = 1;
      for (let k = 1; k < 5; k++) { const rx = x - w / 2 + w * k / 5; g.beginPath(); g.moveTo(rx, y0 + 1.5); g.lineTo(rx, y0 + h - 1.5); g.stroke(); }
    } else if (kind === 'barrel') {
      shadow(s * 0.34);
      const w = s * 0.5, h = s * 0.62, x0 = x - w / 2, y0 = y - h * 0.45;
      let gr = g.createLinearGradient(x0, 0, x0 + w, 0);
      gr.addColorStop(0, tint(wood, 0.18)); gr.addColorStop(0.55, tint(wood, -0.1)); gr.addColorStop(1, tint(wood, -0.45));
      g.fillStyle = gr; g.beginPath(); g.rect(x0, y0, w, h); g.fill();
      g.beginPath(); g.ellipse(x, y0, w / 2, w * 0.2, 0, 0, Math.PI * 2); g.fillStyle = tint(wood, 0.36); g.fill(); g.strokeStyle = tint(wood, 0.5); g.lineWidth = 1; g.stroke();
      g.beginPath(); g.ellipse(x, y0, w * 0.3, w * 0.12, 0, 0, Math.PI * 2); g.fillStyle = tint(wood, -0.35); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x0, y0 + h * 0.35); g.lineTo(x0 + w, y0 + h * 0.35); g.moveTo(x0, y0 + h * 0.72); g.lineTo(x0 + w, y0 + h * 0.72); g.stroke();
    } else if (kind === 'ac') {
      shadow(s * 0.44, s * 0.14);
      const w = s * 0.78, h = s * 0.5, dx = s * 0.16, dy = -s * 0.26, y0 = y - h * 0.3;
      let gr = g.createLinearGradient(x - w / 2, y0, x + w / 2, y0 + h);
      gr.addColorStop(0, '#6b7d90'); gr.addColorStop(1, '#3a495c');
      g.fillStyle = gr; g.strokeStyle = '#9fb6cc'; g.lineWidth = 1.1;
      g.beginPath(); g.rect(x - w / 2, y0, w, h); g.fill(); g.stroke();
      poly([[x - w / 2, y0], [x - w / 2 + dx, y0 + dy], [x + w / 2 + dx, y0 + dy], [x + w / 2, y0]], '#7f95aa', '#a8c0d6', 1.1);
      g.strokeStyle = 'rgba(10,16,24,.6)'; g.lineWidth = 1;
      for (let k = 0; k < 4; k++) { const yy = y0 + 2 + k * (h - 4) / 3.4; g.beginPath(); g.moveTo(x - w / 2 + 3, yy); g.lineTo(x - w * 0.08, yy); g.stroke(); }
      g.beginPath(); g.arc(x + w * 0.22, y0 + h * 0.5, h * 0.32, 0, Math.PI * 2); g.strokeStyle = '#b9d0e4'; g.stroke();
      g.beginPath(); g.moveTo(x + w * 0.22 - h * 0.22, y0 + h * 0.5); g.lineTo(x + w * 0.22 + h * 0.22, y0 + h * 0.5); g.moveTo(x + w * 0.22, y0 + h * 0.5 - h * 0.22); g.lineTo(x + w * 0.22, y0 + h * 0.5 + h * 0.22); g.stroke();
    } else if (kind === 'tree' || kind === 'treePink') {
      const pink = kind === 'treePink';
      const c1 = pink ? '#d9668e' : tint(leaf, -0.3), c2 = pink ? '#f29bb8' : leaf, c3 = pink ? '#ffd0df' : tint(leaf, 0.38);
      shadow(s * 0.42, s * 0.15);
      g.fillStyle = '#5a3f2c'; g.strokeStyle = '#3a281b'; g.lineWidth = 1;
      g.beginPath(); g.rect(x - s * 0.07, y - s * 0.2, s * 0.14, s * 0.46); g.fill(); g.stroke();
      g.lineWidth = s * 0.11; g.strokeStyle = '#5a3f2c'; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y - s * 0.12); g.lineTo(x - s * 0.16, y - s * 0.36); g.moveTo(x, y - s * 0.14); g.lineTo(x + s * 0.16, y - s * 0.34); g.stroke(); g.lineCap = 'butt';
      const cy = y - s * 0.48;
      g.fillStyle = c1; g.beginPath(); g.arc(x - s * 0.2, cy + s * 0.06, s * 0.25, 0, Math.PI * 2); g.arc(x + s * 0.21, cy + s * 0.05, s * 0.24, 0, Math.PI * 2); g.arc(x, cy - s * 0.08, s * 0.29, 0, Math.PI * 2); g.fill();
      g.fillStyle = c2; g.beginPath(); g.arc(x - s * 0.16, cy - s * 0.06, s * 0.2, 0, Math.PI * 2); g.arc(x + s * 0.1, cy - s * 0.12, s * 0.21, 0, Math.PI * 2); g.fill();
      g.fillStyle = c3; g.beginPath(); g.arc(x - s * 0.08, cy - s * 0.2, s * 0.13, 0, Math.PI * 2); g.arc(x + s * 0.12, cy - s * 0.14, s * 0.08, 0, Math.PI * 2); g.fill();
    } else if (kind === 'bush') {
      shadow(s * 0.4, s * 0.14);
      g.fillStyle = tint(leaf, -0.35); g.beginPath(); g.arc(x - s * 0.18, y + s * 0.08, s * 0.22, 0, Math.PI * 2); g.arc(x + s * 0.18, y + s * 0.1, s * 0.2, 0, Math.PI * 2); g.arc(x, y - s * 0.04, s * 0.25, 0, Math.PI * 2); g.fill();
      g.fillStyle = leaf; g.beginPath(); g.arc(x - s * 0.12, y - s * 0.02, s * 0.16, 0, Math.PI * 2); g.arc(x + s * 0.12, y, s * 0.14, 0, Math.PI * 2); g.fill();
      g.fillStyle = tint(leaf, 0.36); g.beginPath(); g.arc(x - s * 0.06, y - s * 0.14, s * 0.09, 0, Math.PI * 2); g.fill();
    } else if (kind === 'palm') {
      shadow(s * 0.44, s * 0.15);
      g.strokeStyle = '#7a5a36'; g.lineWidth = s * 0.13; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x + s * 0.05, y + s * 0.26); g.quadraticCurveTo(x - s * 0.12, y - s * 0.1, x + s * 0.02, y - s * 0.42); g.stroke();
      const tx = x + s * 0.02, ty = y - s * 0.42;
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI * 0.95 + k * (Math.PI * 0.95 / 6) + 0.06;
        const ex = tx + Math.cos(a) * s * 0.46, ey = ty + Math.sin(a) * s * 0.3 + s * 0.14;
        g.strokeStyle = k % 2 ? tint(leaf, 0.16) : leaf; g.lineWidth = s * 0.11; g.lineCap = 'round';
        g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * s * 0.3, ty + Math.sin(a) * s * 0.24 - s * 0.12, ex, ey); g.stroke();
      }
      g.lineCap = 'butt';
      g.fillStyle = '#4a3420'; g.beginPath(); g.arc(tx - s * 0.06, ty + s * 0.06, s * 0.05, 0, Math.PI * 2); g.arc(tx + s * 0.07, ty + s * 0.08, s * 0.05, 0, Math.PI * 2); g.fill();
    } else if (kind === 'rock') {
      shadow(s * 0.46, s * 0.14);
      poly([[x - s * 0.4, y + s * 0.2], [x - s * 0.28, y - s * 0.2], [x + s * 0.02, y - s * 0.42], [x + s * 0.2, y - s * 0.14], [x + s * 0.4, y + s * 0.2]], tint(rock, -0.38), tint(rock, 0.25), 1);
      poly([[x - s * 0.28, y - s * 0.2], [x + s * 0.02, y - s * 0.42], [x + s * 0.08, y - s * 0.06], [x - s * 0.14, y + s * 0.02]], tint(rock, 0.3), null);
      poly([[x + s * 0.02, y - s * 0.42], [x + s * 0.2, y - s * 0.14], [x + s * 0.08, y - s * 0.06]], tint(rock, 0.05), null);
    } else if (kind === 'ice' || kind === 'crystal') {
      const ice = kind === 'ice';
      const base = ice ? '#7fd4f2' : '#a67cf5', lite = ice ? '#e2f8ff' : '#e6d4ff', dark = ice ? '#2f7fa6' : '#55349c';
      shadow(s * 0.38, s * 0.13);
      g.save(); g.shadowColor = base; g.shadowBlur = s * 0.3;
      poly([[x - s * 0.26, y + s * 0.22], [x - s * 0.16, y - s * 0.2], [x - s * 0.02, y - s * 0.44], [x + s * 0.1, y - s * 0.1], [x + s * 0.14, y + s * 0.22]], base, lite, 1.1);
      poly([[x - s * 0.02, y - s * 0.44], [x + s * 0.1, y - s * 0.1], [x + s * 0.02, y - s * 0.02]], lite, null);
      g.globalAlpha = 0.85;
      poly([[x + s * 0.08, y + s * 0.22], [x + s * 0.16, y - s * 0.06], [x + s * 0.3, y - s * 0.22], [x + s * 0.38, y + s * 0.22]], dark, lite, 1);
      g.restore();
    } else if (kind === 'pillar') {
      shadow(s * 0.34, s * 0.13);
      const w = s * 0.4, top = y - s * 0.62, bot = y + s * 0.22;
      let gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      gr.addColorStop(0, tint(rock, 0.3)); gr.addColorStop(0.5, tint(rock, 0.05)); gr.addColorStop(1, tint(rock, -0.4));
      g.fillStyle = gr; g.strokeStyle = tint(rock, 0.4); g.lineWidth = 1;
      g.beginPath(); g.rect(x - w * 0.36, top + s * 0.12, w * 0.72, bot - top - s * 0.24); g.fill(); g.stroke();
      g.fillStyle = tint(rock, 0.22); g.fillRect(x - w / 2, top, w, s * 0.13); g.strokeRect(x - w / 2, top, w, s * 0.13);
      g.fillRect(x - w / 2, bot - s * 0.13, w, s * 0.13); g.strokeRect(x - w / 2, bot - s * 0.13, w, s * 0.13);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(x - w * 0.12, top + s * 0.14); g.lineTo(x - w * 0.12, bot - s * 0.14); g.stroke();
    } else if (kind === 'umbrella') {
      shadow(s * 0.4, s * 0.14);
      g.strokeStyle = '#d8d2c4'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y + s * 0.24); g.lineTo(x, y - s * 0.3); g.stroke();
      const cy = y - s * 0.3;
      for (let k = 0; k < 4; k++) {
        g.beginPath(); g.moveTo(x, cy); g.ellipse(x, cy, s * 0.42, s * 0.26, 0, Math.PI, Math.PI * 2 - k * Math.PI * 0.5); g.closePath();
        g.fillStyle = k % 2 ? '#f0a25a' : '#e2683f'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 0.8; g.stroke();
      }
      g.beginPath(); g.arc(x, cy, 1.8, 0, Math.PI * 2); g.fillStyle = '#3a2a1e'; g.fill();
    } else {
      shadow(s * 0.34, s * 0.12);
      g.fillStyle = tint(wood, 0.1); g.beginPath(); g.arc(x, y, s * 0.26, 0, Math.PI * 2); g.fill();
    }
  }

  /* duvar hücrelerine haritaya özgü dekor yerleştir (ajan yollarının üstüne binmez) */
  function drawProps(g, map, C, seed, th) {
    const W = map.w, H = map.h, rows = map.rows, kinds = th.props || ['crate'];
    const rnd = U.rng((seed ^ 0x9e3779b1) >>> 0);
    const used = {}; let placed = 0, tries = 0;
    while (placed < 24 && tries++ < 900) {
      const x = 1 + Math.floor(rnd() * (W - 3)), y = 2 + Math.floor(rnd() * (H - 3));
      if (rows[y][x] !== '#' || rows[y + 1][x] !== '#' || rows[y][x - 1] !== '#' || rows[y][x + 1] !== '#') continue;
      let adj = false;
      for (let dy = -1; dy <= 1 && !adj; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && rows[ny][nx] !== '#') { adj = true; break; }
      }
      if (!adj) continue;
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (used[(x + dx) + ',' + (y + dy)]) { near = true; break; }
      if (near) continue;
      used[x + ',' + y] = 1;
      drawProp(g, kinds[Math.floor(rnd() * kinds.length)], (x + 0.5) * C, (y + 0.5) * C, C * 0.92, th);
      placed++;
    }
  }

  function baseMap(mapName) {
    if (baseCache[mapName]) return baseCache[mapName];
    const map = (typeof MAPS !== 'undefined') ? MAPS[mapName] : null;
    if (!map) return null;
    const C = CELL, W = map.w, H = map.h;
    const cv = document.createElement('canvas'); cv.width = W * C; cv.height = H * C;
    const g = cv.getContext('2d');
    if(mapView<2&&!map.schematic){
      let pic=originals[mapName];
      if(!pic){
        pic=originals[mapName]=new Image();
        pic.onload=()=>{
          delete baseCache[mapName];
          if(mapView<2&&STATE.match?.live&&UI.$('lv-canvas')){
            const st=liveState();if(st)drawFrame(st)
          }
        };
        pic.src='assets/minimaps/'+mapName.toLowerCase()+'.png'
      }
      if(pic.naturalWidth){
        const {ox,oy,cs}=map.img;
        const layer=mapView===0?DetailedMap.render(map,pic):pic;
        if(Object.keys(baseCache).length>=4)delete baseCache[Object.keys(baseCache)[0]];
        return baseCache[mapName]={cv:layer,map,C:cs,ox,oy,original:mapView===1}
      }
    }
    if(mapView!==3){
      Terrain.paint(g,map,C);
      return baseCache[mapName]={cv,map,C}
    }
    const seed = U.hash(mapName);
    function wall(x, y) { return x < 0 || y < 0 || x >= W || y >= H || map.rows[y][x] === '#'; }
    function isSiteCh(ch) { return ch !== '.' && ch !== '#' && ch !== 'a' && ch !== 'd'; }

    /* arka plan: koyu zemin + ince nokta dokusu */
    g.fillStyle = '#060a10'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = 'rgba(120,160,200,.05)';
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) g.fillRect(x * C + C / 2 - 1, y * C + C / 2 - 1, 2, 2);

    /* gerçek minimap katmanı varsa onu kullan, yoksa ızgaradan çiz */
    const th = themeOf(mapName);
    const mm = map.img ? minimapImage(mapName) : null;
    const useReal = !!(mm && mm.ok && mm.im.naturalWidth);
    const seg = function (x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    if (useReal) {
      const T=map.img,cs=T.cs,iw=1024,ih=1024;
      const scaleX=mm.im.naturalWidth/iw,scaleY=mm.im.naturalHeight/ih;
      const sx = T.ox, sy = T.oy, sw = W * cs, sh = H * cs;
      const cx0 = Math.max(0, sx), cy0 = Math.max(0, sy), cx1 = Math.min(iw, sx + sw), cy1 = Math.min(ih, sy + sh);
      if (cx1 > cx0 && cy1 > cy0) {
        const k = C / cs, dx = (cx0 - sx) * k, dy = (cy0 - sy) * k, dw = (cx1 - cx0) * k, dh = (cy1 - cy0) * k;
        /* 3D hissi: altta koyu kabartma gölgesi */
        g.save(); g.filter = 'grayscale(1) brightness(.26)'; g.globalAlpha = 0.85;
        g.drawImage(mm.im,cx0*scaleX,cy0*scaleY,(cx1-cx0)*scaleX,(cy1-cy0)*scaleY, dx, dy + 3, dw, dh);
        g.restore();
        /* haritaya özgü renk filtresi + ortam parlaklığı */
        g.save(); g.shadowColor = th.glow; g.shadowBlur = 16; g.filter = mm.custom?'none':th.filter;
        g.drawImage(mm.im,cx0*scaleX,cy0*scaleY,(cx1-cx0)*scaleX,(cy1-cy0)*scaleY, dx, dy, dw, dh);
        g.restore();
      }
      /* bölge alanı: renkli cam + eğik doku */
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const ch = map.rows[y][x]; if (!isSiteCh(ch)) continue;
          const acc = SITE_ACC[ch] || '#ff9a6b';
          g.save(); g.beginPath(); g.rect(x * C, y * C, C, C); g.clip();
          g.fillStyle = acc; g.globalAlpha = 0.24; g.fillRect(x * C, y * C, C, C);
          g.strokeStyle = '#ffffff'; g.globalAlpha = 0.07; g.lineWidth = 2;
          g.beginPath(); g.moveTo(x * C - C, y * C + C); g.lineTo(x * C + C, y * C - C); g.stroke();
          g.restore();
        }
      }
      g.globalAlpha = 1;
      /* bölge sınırı: parlayan çizgi */
      for (let pass = 0; pass < 2; pass++) {
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const ch = map.rows[y][x]; if (!isSiteCh(ch)) continue;
            const acc = SITE_ACC[ch] || '#ff9a6b';
            const touch = function (nx, ny) { const nch = wall(nx, ny) ? '#' : map.rows[ny][nx]; return nch !== ch; };
            if (pass === 0) { g.strokeStyle = acc; g.globalAlpha = 0.35; g.lineWidth = 7; g.shadowColor = acc; g.shadowBlur = 12; }
            else { g.strokeStyle = acc; g.globalAlpha = 0.9; g.lineWidth = 2.4; g.shadowBlur = 0; }
            if (touch(x, y - 1)) seg(x * C, y * C + 1.5, (x + 1) * C, y * C + 1.5);
            if (touch(x, y + 1)) seg(x * C, (y + 1) * C - 1.5, (x + 1) * C, (y + 1) * C - 1.5);
            if (touch(x - 1, y)) seg(x * C + 1.5, y * C, x * C + 1.5, (y + 1) * C);
            if (touch(x + 1, y)) seg((x + 1) * C - 1.5, y * C, (x + 1) * C - 1.5, (y + 1) * C);
          }
        }
      }
      g.globalAlpha = 1; g.shadowBlur = 0;
    } else {
    /* zemin: renk + hafif doku varyasyonu */
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const ch = map.rows[y][x]; if (ch === '#') continue;
        const n = ((x * 7 + y * 13 + seed) % 9) - 4;
        g.fillStyle = tint(FLOOR_COL[ch] || FLOOR_COL['.'], n * 0.014);
        g.fillRect(x * C, y * C, C, C);
      }
    }
    /* bölge taraması (eğik çizgiler) */
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const ch = map.rows[y][x]; if (!isSiteCh(ch)) continue;
        const acc = SITE_ACC[ch] || '#ff9a6b';
        g.save(); g.beginPath(); g.rect(x * C, y * C, C, C); g.clip();
        g.strokeStyle = acc; g.globalAlpha = 0.16; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x * C - C, y * C + C); g.lineTo(x * C + C, y * C - C); g.stroke();
        g.beginPath(); g.moveTo(x * C, y * C + C); g.lineTo(x * C + C, y * C); g.stroke();
        g.restore(); g.globalAlpha = 1;
      }
    }
    /* dekoratif sandıklar (sadece görsel) */
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const ch = map.rows[y][x]; if (ch !== '.') continue;
        const r = ((x * 131 + y * 977 + seed) & 1023) / 1023;
        if (r > 0.075) continue;
        if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
        const s = C * 0.46, cx = x * C + C / 2, cy = y * C + C / 2;
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(cx - s / 2 + 1.5, cy - s / 2 + 2, s, s);
        g.fillStyle = '#2b3a4d'; g.strokeStyle = '#4a6481'; g.lineWidth = 1.2;
        g.fillRect(cx - s / 2, cy - s / 2, s, s); g.strokeRect(cx - s / 2, cy - s / 2, s, s);
        g.strokeStyle = 'rgba(140,175,210,.35)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(cx - s / 2, cy - s / 2); g.lineTo(cx + s / 2, cy + s / 2); g.moveTo(cx + s / 2, cy - s / 2); g.lineTo(cx - s / 2, cy + s / 2); g.stroke();
      }
    }
    /* duvar kenarları (ışımalı) */
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const ch = map.rows[y][x]; if (ch === '#') continue;
          const site = isSiteCh(ch);
          const acc = site ? (SITE_ACC[ch] || '#9fc4ff') : (ch === 'a' ? '#6fa8e0' : ch === 'd' ? '#55c9bb' : '#8fb4dc');
          const touch = function (nx, ny) {
            const nch = wall(nx, ny) ? '#' : map.rows[ny][nx];
            if (site) return nch !== ch;         /* bölge sınırı: duvar veya normal zemin */
            return nch === '#';                  /* normal zemin: sadece duvar */
          };
          if (pass === 0) { g.strokeStyle = acc; g.globalAlpha = site ? 0.30 : 0.10; g.lineWidth = site ? 7 : 6; g.shadowColor = acc; g.shadowBlur = site ? 10 : 0; }
          else { g.strokeStyle = acc; g.globalAlpha = site ? 0.85 : 0.42; g.lineWidth = site ? 2.6 : 1.8; g.shadowBlur = 0; }
          if (touch(x, y - 1)) seg(x * C, y * C + 1.5, (x + 1) * C, y * C + 1.5);
          if (touch(x, y + 1)) seg(x * C, (y + 1) * C - 1.5, (x + 1) * C, (y + 1) * C - 1.5);
          if (touch(x - 1, y)) seg(x * C + 1.5, y * C, x * C + 1.5, (y + 1) * C);
          if (touch(x + 1, y)) seg((x + 1) * C - 1.5, y * C, (x + 1) * C - 1.5, (y + 1) * C);
        }
      }
    }
    g.globalAlpha = 1; g.shadowBlur = 0;
    }

    /* haritaya özgü 2.5D dekorlar (sandık, ağaç, buz, kaya... duvar hücrelerinde) */
    if(!useReal){g.save();g.globalAlpha=.32;drawProps(g,map,C,seed,th);g.restore()}
    const shade=g.createRadialGradient(cv.width/2,cv.height/2,0,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.68);
    shade.addColorStop(0,'#07182b22');shade.addColorStop(1,'#02081699');
    g.fillStyle=shade;g.fillRect(0,0,cv.width,cv.height);

    /* spawn alanları: yuvarlatılmış pad + etiket */
    function pad(rect, col, label) {
      if (!rect) return;
      const cells = rect.cells && rect.cells.length ? rect.cells : [[rect.x, rect.y]];
      let sx = 0, sy = 0;
      for (let i = 0; i < cells.length; i++) {
        const cx = (cells[i][0] + 0.5) * C, cy = (cells[i][1] + 0.5) * C, s = C * 0.66, r = 4;
        g.beginPath();
        g.moveTo(cx - s / 2 + r, cy - s / 2); g.arcTo(cx + s / 2, cy - s / 2, cx + s / 2, cy + s / 2, r); g.arcTo(cx + s / 2, cy + s / 2, cx - s / 2, cy + s / 2, r); g.arcTo(cx - s / 2, cy + s / 2, cx - s / 2, cy - s / 2, r); g.arcTo(cx - s / 2, cy - s / 2, cx + s / 2, cy - s / 2, r); g.closePath();
        g.fillStyle = col; g.globalAlpha = 0.22; g.fill();
        g.globalAlpha = 0.8; g.strokeStyle = col; g.lineWidth = 1.5; g.stroke();
        sx += cells[i][0]; sy += cells[i][1];
      }
      g.globalAlpha = 1;
      const lx = (sx / cells.length + 0.5) * C, ly = (sy / cells.length + 0.5) * C;
      g.font = '900 ' + Math.round(C * 0.52) + 'px Arial Black, Arial';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const tw = g.measureText(label).width + 12, th = C * 0.8;
      g.fillStyle = 'rgba(6,10,16,.78)';
      g.beginPath();
      const r = 5, x = lx - tw / 2, y = ly - th / 2;
      g.moveTo(x + r, y); g.arcTo(x + tw, y, x + tw, y + th, r); g.arcTo(x + tw, y + th, x, y + th, r); g.arcTo(x, y + th, x, y, r); g.arcTo(x, y, x + tw, y, r); g.closePath(); g.fill();
      g.fillStyle = col; g.globalAlpha = 0.95;
      g.fillText(label, lx, ly + 0.5);
      g.globalAlpha = 1;
    }
    pad(map.spawnA, '#6fa8e0', 'ATK');
    pad(map.spawnD, '#55c9bb', 'DEF');

    /* bölge harfleri ve etiketleri */
    g.textAlign = 'center'; g.textBaseline = 'middle';
    map.siteIds.forEach(function (id) {
      const s = map.sites[id]; if (!s) return;
      const acc = SITE_ACC[id] || '#ff9a6b';
      g.font = '900 ' + Math.round(C * 2.9) + 'px Arial Black, Arial';
      g.fillStyle = acc; g.globalAlpha = 0.20;
      g.fillText(id, (s.cx + 0.5) * C, (s.cy + 0.5) * C);
      g.globalAlpha = 1;
      /* etiket: bölgenin üstünde (tuval dışına taşmasın) */
      const ly = Math.max(C * 0.55, (s.zone.y - 0.55) * C);
      const txt = 'SITE ' + id;
      g.font = 'bold ' + Math.round(C * 0.42) + 'px Arial';
      const tw = g.measureText(txt).width + 12;
      g.fillStyle = 'rgba(6,10,16,.72)';
      g.fillRect((s.cx + 0.5) * C - tw / 2, ly - C * 0.36, tw, C * 0.72);
      g.fillStyle = acc; g.globalAlpha = 0.9;
      g.fillText(txt, (s.cx + 0.5) * C, ly);
      g.globalAlpha = 1;
    });

    /* vinyet + ince ızgara */
    const vg = g.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.32, cv.width / 2, cv.height / 2, cv.width * 0.74);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.40)');
    g.fillStyle = vg; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = 'rgba(255,255,255,.02)'; g.lineWidth = 1;
    for (let x = 0; x < W; x++) { g.beginPath(); g.moveTo(x * C, 0); g.lineTo(x * C, cv.height); g.stroke(); }
    for (let y = 0; y < H; y++) { g.beginPath(); g.moveTo(0, y * C); g.lineTo(cv.width, y * C); g.stroke(); }

    baseCache[mapName] = { cv: cv, map: map, C: C };
    return baseCache[mapName];
  }
  function frameAt(rd, t, idx) {
    const fr = rd.frames;
    if (!fr || !fr.length) return [0, 0];
    let lo = 0, hi = fr.length - 1;
    if (t <= fr[0][0]) return [fr[0][2 + idx * 2], fr[0][3 + idx * 2]];
    if (t >= fr[hi][0]) return [fr[hi][2 + idx * 2], fr[hi][3 + idx * 2]];
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (fr[mid][0] <= t) lo = mid; else hi = mid; }
    const a = fr[lo], b = fr[hi];
    const k = (t - a[0]) / Math.max(0.0001, b[0] - a[0]);
    const off=2+idx*2;
    if(Math.hypot(b[off]-a[off],b[off+1]-a[off+1])>2)return [a[off],a[off+1]];
    return [a[2 + idx * 2] + (b[2 + idx * 2] - a[2 + idx * 2]) * k, a[3 + idx * 2] + (b[3 + idx * 2] - a[3 + idx * 2]) * k];
  }
  function framePair(rd, t) {
    const fr = rd.frames; if (!fr || !fr.length) return null;
    let lo = 0, hi = fr.length - 1;
    if (t <= fr[0][0]) return { a: fr[0], b: fr[0], k: 0 };
    if (t >= fr[hi][0]) return { a: fr[hi], b: fr[hi], k: 0 };
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (fr[mid][0] <= t) lo = mid; else hi = mid; }
    const a = fr[lo], b = fr[hi];
    return { a: a, b: b, k: (t - a[0]) / Math.max(0.0001, b[0] - a[0]) };
  }
  function hpOf(fr, i) { return (fr && fr.length > HP0 + i) ? fr[HP0 + i] : 100; }

  function setTxt(id, v) { const el = UI.$(id); if (el) el.textContent = v; }
  function setBanner(html, cls) {
    const b = UI.$('lv-banner'); if (!b) return;
    b.innerHTML = html || ''; b.className = 'lv-banner' + (cls ? ' ' + cls : '') + (html ? ' show' : '');
  }
  function banner(st, html, cls) { setBanner(html, cls); if (st) st.bannerKind = html ? (cls || '') : ''; }
  function setMapArt(name) {
    const el = UI.$('lv-art'); if (!el || typeof Art === 'undefined') return;
    el.innerHTML = Art.mapImg(name) + '<span class="lv-art-name">' + U.esc(name) + '</span>';
  }
  function feedPush(cls, html) {
    const f = UI.$('lv-feed'); if (!f) return;
    const d = document.createElement('div');
    d.className = 'fl ' + cls; d.innerHTML = html;
    f.appendChild(d);
    while (f.children.length > 90) f.removeChild(f.firstChild);
    f.scrollTop = f.scrollHeight;
  }

  function liveState() { const mt = STATE.match; return mt && mt.phase === 'live' ? mt.live : null; }

  /* maç üstü canlı HUD: 10 oyuncu portresi + can barları */
  function buildHud(st, rd) {
    const el = UI.$('lv-hud'); st.hud = [];
    if (!el) return;
    if (!rd) { el.innerHTML = ''; return; }
    const A = Game.team(STATE.match.m.a), B = Game.team(STATE.match.m.b);
    const atkT = rd.atkKey === 'A' ? A : B, defT = rd.atkKey === 'A' ? B : A;
    const chip = function (pid) {
      const p = Game.pl(pid);
      const b=rd.gear[pid];
      st.kda??={};st.kda[pid]??=[0,0,0];
      const role=Object.keys(DB.agents).find(k=>DB.agents[k].includes(b.agent))||p.role;
      return '<div class="hud-chip"><div class="player-face">'+UI.avatarFor(p)+avTag(pid)+'</div>'+'<div class="readout"><strong>'+U.esc(p.name)+'</strong><b class="kda" id="kda-'+pid+'">'+st.kda[pid].join(' / ')+'</b><span>'+U.esc(b.agent)+' · '+roleName(role)+'</span><span>'+b.gun+'</span><small>₡'+b.cash+' · '+(b.ult?'⚡ ULT':b.points+'/'+b.cost)+' · +'+b.armor+'</small><i></i></div><output>100</output></div>';
    };
    const cash=ids=>ids.reduce((n,id)=>n+rd.gear[id].cash,0);
    el.innerHTML = '<div class="hud-team atk"><span class="hud-tag">' + L('SALDIRAN', 'ATTACK') + ' · ' + U.esc(atkT.tag)+' · ₡'+cash(rd.atkPids) + '</span><div class="hud-chips">' + rd.atkPids.map(chip).join('') + '</div></div>' +
      '<div class="hud-team def"><span class="hud-tag">' + U.esc(defT.tag) + ' · ' + L('SAVUNAN', 'DEFENSE')+' · ₡'+cash(rd.defPids) + '</span><div class="hud-chips">' + rd.defPids.map(chip).join('') + '</div></div>';
    el.classList.toggle('reverse',rd.atkKey==='B');
    const chips = el.querySelectorAll('.hud-chip');
    for (let i = 0; i < chips.length; i++) st.hud.push(chips[i]);
  }
  function updateHud(st, rd) {
    if (!rd || !st.hud || !st.hud.length) return;
    const fp = framePair(rd, Math.min(st.rt, rd.dur)); if (!fp) return;
    for (let i = 0; i < 10; i++) {
      const el = st.hud[i]; if (!el) continue;
      const dead = (fp.a[1] & (1 << i)) !== 0;
      const hpA = hpOf(fp.a, i), hpB = hpOf(fp.b, i);
      const hp = Math.max(0, Math.round(hpA + (hpB - hpA) * fp.k));
      if (el._dead !== dead) { el._dead = dead; el.classList.toggle('dead', dead); }
      const w = dead ? 0 : hp;
      if (el._w !== w) {
        el._w = w; el.querySelector('output').textContent=dead?'×':w; const bar = el.querySelector('i');
        if (bar) { bar.style.width = w + '%'; bar.className = w > 55 ? '' : w > 25 ? 'mid' : 'low'; }
      }
    }
  }

  function initRound(st, rpl) {
    st.gear=rpl?.[st.roundIdx]?.gear;st.pendingRound=false;
    st.passages=[];st.facing=[];st.drawTime=0;st.rt = 0; st.evIdx = 0; st.shots = []; st.marks = []; st.spike = null; st.boom = null; st.mode = 'round';
    st.smokes = []; st.flashes = []; st.plant = null; st.def = null;
    st.traps = []; st.dashes = []; st.pops = []; st.lastHp = {}; st.pk = {}; st.oneV = ''; st.rotT = 0;
    st.kills = { A: 0, B: 0 };
    const rd = rpl ? rpl[st.roundIdx] : null;
    if (rd) {
      const A = Game.team(STATE.match.m.a), B = Game.team(STATE.match.m.b);
      const atkT = rd.atkKey === 'A' ? A : B, defT = rd.atkKey === 'A' ? B : A;
      banner(st, '<b>' + L('TUR', 'ROUND') + ' ' + (st.roundIdx + 1) + '</b><span>' + L('SALDIRAN', 'ATTACK') + ': ' + U.esc(atkT.tag) + ' · ' + L('SAVUNAN', 'DEFENSE') + ': ' + U.esc(defT.tag) + ' · ' + L('Bölge', 'Site') + ' ' + (rd.site || '?') + '</span>', 'round');
      st.bannerHold = 1.6;
    } else banner(st, '');
    buildHud(st, rd);
  }

  function beginMap(st, series) {
    const mt = STATE.match, m = mt.m;
    const mr = series.maps[st.mapIdx];
    st.roundIdx = 0; st.score = [0, 0];
    setTxt('ls-a', '0'); setTxt('ls-b', '0'); setTxt('lv-maps', st.mapsWon[0] + ' - ' + st.mapsWon[1]);
    setTxt('lv-map', mr.map);
    setTxt('lv-mapno', L('Harita', 'Map') + ' ' + (st.mapIdx + 1) + '/' + m.bo);
    setMapArt(mr.map);
    const A = Game.team(m.a), B = Game.team(m.b);
    feedPush('sep', '— ' + L('Harita', 'Map') + ' ' + (st.mapIdx + 1) + ': <b>' + mr.map + '</b> (' + A.tag + ' vs ' + B.tag + ') —');
    banner(st, '<b>' + esc2(mr.map) + '</b><span>' + A.tag + ' vs ' + B.tag + '</span>', 'map');
    initRound(st, series.replays ? series.replays[st.mapIdx] : null);
    st.mode = 'hold'; st.hold = 1.1; st.next = 'round';
    st.pendingRound = true;
  }

  function processEvents(st, rd) {
    const evs = rd.events || [];
    while (st.evIdx < evs.length && evs[st.evIdx].t <= st.rt) {
      const ev = evs[st.evIdx++];
      if(ev.e==='save'){feedPush('sep',ev.agent+' · '+L('İkinci şans','Second chance'));Arena.tone(780)}
      if(ev.e==='ultimate'){feedPush('sep','⚡ '+U.esc(ev.agent)+' · ULT');Arena.tone(610,.28)}
      if(ev.e==='passage'){
        st.passages.push(ev);
        const label=ev.action==='close'?'Kapandı':ev.action==='break'?'Kırılıyor':Passages.labels[ev.kind];
        feedPush('rd',U.esc(ev.p?pname(ev.p):'')+' · '+label+' · '+U.esc(ev.name));
        Arena.tone(ev.kind==='tp'?880:330,.13)
      }
      if (ev.e === 'shot') { Arena.noise(false);
        st.shots.push({ x1: ev.x1, y1: ev.y1, x2: ev.x2, y2: ev.y2, t: ev.t, k: ev.k });
        if (st.shots.length > 80) st.shots.shift();
      } else if (ev.e === 'kill') { Arena.tone(115);
        const tally=(pid,i)=>{if(!st.kda?.[pid])return;st.kda[pid][i]++;setTxt('kda-'+pid,st.kda[pid].join(' / '))};
        tally(ev.k,0);tally(ev.v,1);(ev.assists||[]).forEach(pid=>tally(pid,2));
        const vi = ev.vi !== undefined ? ev.vi : -1;
        const pos = vi >= 0 ? frameAt(rd, ev.t, vi) : [0, 0];
        st.marks.push({ x: pos[0], y: pos[1], t: ev.t, k: ev.w, ki: ev.ki });
        st.kills[ev.w] = (st.kills[ev.w] || 0) + 1;
        feedPush('kill ' + (ev.w === 'A' ? 'side-a' : 'side-b'), avTag(ev.k) + ' <b>' + U.esc(pname(ev.k)) + '</b> → ' + avTag(ev.v) + ' ' + U.esc(pname(ev.v)) + (ev.hs ? ' <span class="hs">HS</span>' : ''));
        if (st.kills[ev.w] === 1) {
          const fp = Game.pl(ev.k), A = Game.team(STATE.match.res.m.a), B = Game.team(STATE.match.res.m.b);
          const kt = fp && fp.teamId === STATE.match.res.m.a ? A : B;
          feedPush('fk', '⚡ ' + L('İlk temas', 'First blood') + ': <b>' + U.esc(pname(ev.k)) + '</b> → ' + U.esc(pname(ev.v)) + ' <span class="muted">(' + kt.tag + ')</span>');
        }
        /* ace ve 1vX durumu */
        st.pk[ev.k] = (st.pk[ev.k] || 0) + 1;
        if (st.pk[ev.k] === 5) {
          feedPush('ace', '🏆 ACE! <b>' + U.esc(pname(ev.k)) + '</b> — ' + L('tek başına 5 rakip', 'all 5 enemies alone'));
          banner(st, '<b>ACE!</b><span>' + esc2(pname(ev.k)) + '</span>', 'ace');
        }
        const aliveA = 5 - (st.kills.B || 0), aliveB = 5 - (st.kills.A || 0);
        const loneKey = aliveA === 1 && aliveB >= 2 ? 'A' : (aliveB === 1 && aliveA >= 2 ? 'B' : null);
        const sig = loneKey ? loneKey + (loneKey === 'A' ? aliveB : aliveA) : '';
        if (sig && sig !== st.oneV && (ev.w === 'A' ? 'B' : 'A') === loneKey) {
          st.oneV = sig;
          const fp2 = framePair(rd, ev.t + 0.2), mask2 = fp2 ? fp2.a[1] : 0;
          let lonePid = null;
          for (let li = 0; li < 10; li++) {
            if (mask2 & (1 << li)) continue;
            if ((li < 5 ? rd.atkKey : rd.defKey) === loneKey) { lonePid = pidAt(rd, li); break; }
          }
          if (lonePid) feedPush('warn', '⚠️ ' + avTag(lonePid) + ' <b>' + U.esc(pname(lonePid)) + '</b> 1v' + (loneKey === 'A' ? aliveB : aliveA) + ' ' + L('kaldı!', 'clutch situation!'));
        } else if (!sig) st.oneV = '';
      } else if (ev.e === 'smoke') {
        const pi = ev.pi !== undefined ? ev.pi : -1;
        st.smokes.push({ x: ev.x, y: ev.y, r: ev.r || 2.7, t: ev.t, expires:ev.t+(ev.duration||13), endT: 0, k: ev.k });
        feedPush('util', '💨 ' + (pi >= 0 ? '<b>' + U.esc(pname(pidAt(rd, pi))) + '</b> ' : '') + L('duman attı', 'threw a smoke') + (ev.s ? ' — ' + L('Bölge', 'Site') + ' ' + ev.s : ''));
      } else if (ev.e === 'smokeEnd') {
        for (let i = 0; i < st.smokes.length; i++) {
          const sm = st.smokes[i];
          if (!sm.endT && Math.abs(sm.x - ev.x) < 0.02 && Math.abs(sm.y - ev.y) < 0.02) { sm.endT = ev.t; break; }
        }
      } else if (ev.e === 'flash') {
        const pi = ev.pi !== undefined ? ev.pi : -1;
        st.flashes.push({ x: ev.x, y: ev.y, r: ev.r || 8, t: ev.t, k: ev.k });
        if (st.flashes.length > 12) st.flashes.shift();
        feedPush('util', '⚡ ' + (pi >= 0 ? '<b>' + U.esc(pname(pidAt(rd, pi))) + '</b> ' : '') + L('flash attı', 'threw a flash'));
      } else if (ev.e === 'plan') {
        if (ev.kind === 'split') feedPush('plan', '↔ ' + L('Bölünmüş baskın', 'Split push') + ': <b>' + L('Bölge', 'Site') + ' ' + ev.f + '</b> ' + L('oyalama', 'diversion') + ' · <b>' + L('Bölge', 'Site') + ' ' + ev.s + '</b> ' + L('ana hedef', 'main target'));
        else if (ev.kind === 'fake') feedPush('plan', '🎭 ' + L('Sahte baskın', 'Fake push') + ': <b>' + L('Bölge', 'Site') + ' ' + ev.f + '</b> ' + L('oyalama', 'diversion') + ' · <b>' + L('Bölge', 'Site') + ' ' + ev.s + '</b> ' + L('ana hedef', 'main target'));
        else feedPush('plan', '⚔ ' + L('Toplu baskın', 'Full exec') + ': <b>' + L('Bölge', 'Site') + ' ' + ev.s + '</b>');
      } else if (ev.e === 'rotate') {
        if (!st.rotT || Math.abs(ev.t - st.rotT) > 0.3) {
          st.rotT = ev.t;
          feedPush('util rotate', '🔁 ' + L('Sahte baskından dönüş', 'Rotating off the fake') + ' → <b>' + L('Bölge', 'Site') + ' ' + ev.s + '</b>');
        }
      } else if (ev.e === 'trap') {
        const pi = ev.pi !== undefined ? ev.pi : -1;
        st.traps.push({ x: ev.x, y: ev.y, r: ev.r || 2.6, t: ev.t, k: ev.k, hit: ev.hit || 0 });
        if (st.traps.length > 8) st.traps.shift();
        feedPush('util trap', '🪤 ' + (pi >= 0 ? '<b>' + U.esc(pname(pidAt(rd, pi))) + '</b> ' : '') + L('tuzağı tetikledi', 'triggered a trap') + (ev.hit ? ' — ' + ev.hit + ' ' + L('rakip yakalandı', 'caught') : ''));
      } else if (ev.e === 'dash') {
        st.dashes.push({ x: ev.x, y: ev.y, t: ev.t, k: ev.k });
        if (st.dashes.length > 20) st.dashes.shift();
      } else if (ev.e === 'plantS') {
        const pi = ev.pi !== undefined ? ev.pi : -1;
        st.plant = { pi: pi, t0: ev.t };
        feedPush('plant', '🧨 <b>' + U.esc(pname(pidAt(rd, pi))) + '</b> ' + L('spike kuruyor…', 'is planting the spike…'));
      } else if (ev.e === 'plantE') {
        if (st.plant && st.plant.pi === ev.pi) st.plant = null;
        feedPush('plant', '✋ <b>' + U.esc(pname(pidAt(rd, ev.pi))) + '</b> — ' + L('kurulum kesildi', 'plant interrupted'));
      } else if (ev.e === 'plant') { Arena.tone(920,.4);
        const pi = ev.pi !== undefined ? ev.pi : -1;
        const pos = pi >= 0 ? frameAt(rd, ev.t, pi) : [0, 0];
        st.plant = null;
        st.spike = { x: pos[0], y: pos[1], t: ev.t, site: ev.s, defused: false, sec: -1 };
        feedPush('plant', '🧨 ' + L('Spike kuruldu', 'Spike planted') + ' — <b>' + U.esc(pname(ev.p)) + '</b> (Site ' + ev.s + ')');
        banner(st, '<b>SPIKE ' + L('KURULDU', 'PLANTED') + ' — ' + L('Bölge', 'Site') + ' ' + ev.s + '</b><span>' + SPIKE_TIME + 's</span>', 'spike');
      } else if (ev.e === 'defS') {
        st.def = { pi: ev.pi, t0: ev.t };
        feedPush('defuse', '🛠 <b>' + U.esc(pname(pidAt(rd, ev.pi))) + '</b> ' + L('spike\'ı çözüyor…', 'is defusing the spike…'));
      } else if (ev.e === 'defE') {
        if (st.def && st.def.pi === ev.pi) st.def = null;
        feedPush('defuse', '✋ <b>' + U.esc(pname(pidAt(rd, ev.pi))) + '</b> — ' + L('çözüm kesildi', 'defuse interrupted'));
      } else if (ev.e === 'defuse') {
        st.def = null;
        if (st.spike) st.spike.defused = true;
        feedPush('defuse', '🛡 <b>' + U.esc(pname(ev.p)) + '</b> ' + L('spike\'ı etkisiz hale getirdi!', 'defused the spike!'));
        banner(st, 'SPIKE ' + L('ETKİSİZ', 'DEFUSED'), 'defuse');
      }
    }
  }

  function drawFrame(st) {
    const mt = STATE.match; const series = mt.res.series;
    const cv = UI.$('lv-canvas'); if (!cv) return;
    const mr = series.maps[st.mapIdx]; if (!mr) return;
    const base = baseMap(mr.map); if (!base) return;
    const C = base.C;
    if (cv.width !== base.cv.width || cv.height !== base.cv.height) { cv.width = base.cv.width; cv.height = base.cv.height; }
    const g = cv.getContext('2d');
    g.setTransform(1,0,0,1,0,0);
    g.clearRect(0,0,cv.width,cv.height);
    g.drawImage(base.cv,0,0);
    const offsetX=base.ox||0,offsetY=base.oy||0;
    g.translate(offsetX,offsetY);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const rpl = series.replays ? series.replays[st.mapIdx] : null;
    const rd = rpl ? rpl[st.roundIdx] : null;
    if (!rd) return;
    const t = Math.min(st.rt, rd.dur);
    const fp = framePair(rd, t);
    const fpPrev = framePair(rd, Math.max(0, t - 0.07));
    const mask = fp ? fp.a[1] : 0;
    if(!base.reliefLayer){
      const layer=document.createElement('canvas');
      layer.width=cv.width;layer.height=cv.height;
      const ctx=layer.getContext('2d');
      ctx.translate(offsetX,offsetY);
      Relief.draw(ctx,base.map,C);
      base.reliefLayer=layer;
    }
    g.drawImage(base.reliefLayer,-offsetX,-offsetY);
    Passages.draw(g,base.map,C,t,st.passages||[]);
    g.save();g.lineCap='round';
    for(let i=0;i<10;i++){
      if(mask&(1<<i))continue;
      g.strokeStyle=i<5?ATK_COL:DEF_COL;
      let prev=frameAt(rd,t,i);
      for(let j=1;j<=7;j++){
        const pos=frameAt(rd,Math.max(0,t-j*.12),i);
        g.globalAlpha=.55-j*.067;g.lineWidth=(9-j)*.56;
        if(Math.hypot(pos[0]-prev[0],pos[1]-prev[1])<2){
          g.beginPath();g.moveTo(prev[0]*C,prev[1]*C);g.lineTo(pos[0]*C,pos[1]*C);g.stroke();
        }
        prev=pos;
      }
    }
    g.restore();

    /* dumalar (ajanların altında) */
    for (let i = 0; i < st.smokes.length; i++) {
      const sm = st.smokes[i];
      if (st.rt < sm.t || st.rt>=sm.expires+.6) continue;
      if(st.rt>=sm.expires&&!sm.endT)sm.endT=sm.expires;
      let a = Math.min(1, (st.rt - sm.t) / 0.3);
      if (sm.endT) { a = Math.max(0, 1 - (st.rt - sm.endT) / 0.6); if (st.rt > sm.endT + 0.6) continue; }
      const x = sm.x * C, y = sm.y * C, r = sm.r * C * (sm.endT ? 1 + (st.rt - sm.endT) * 0.7 : 1);
      const gr = g.createRadialGradient(x, y, r * 0.1, x, y, r);
      gr.addColorStop(0, 'rgba(226,233,244,' + (0.64 * a).toFixed(2) + ')');
      gr.addColorStop(0.62, 'rgba(176,190,208,' + (0.53 * a).toFixed(2) + ')');
      gr.addColorStop(0.88, 'rgba(130,148,170,' + (0.34 * a).toFixed(2) + ')');
      gr.addColorStop(1, 'rgba(120,140,165,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      /* dönen duman çizgileri */
      g.save(); g.globalAlpha = 0.42 * a; g.strokeStyle = '#ffffff'; g.lineWidth = 1.6;
      for (let k = 0; k < 3; k++) {
        const rr = r * (0.35 + k * 0.2), a0 = st.rt * (1.1 + k * 0.5) + k * 2.1;
        g.beginPath(); g.arc(x, y, rr, a0, a0 + 1.3); g.stroke();
      }
      g.restore();
    }

    /* flash patlamaları */
    for (let i = 0; i < st.flashes.length; i++) {
      const fl = st.flashes[i]; const age = st.rt - fl.t;
      if (age < 0 || age > 0.5) continue;
      const p = age / 0.5, fx = fl.x * C, fy = fl.y * C;
      const maxR = fl.r * C * 0.55;
      const a = 1 - p;
      g.save(); g.globalAlpha = a;
      g.strokeStyle = '#ffffff'; g.lineWidth = 3.5 * a + 1;
      g.beginPath(); g.arc(fx, fy, 4 + maxR * p, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,244,190,.9)'; g.lineWidth = 2;
      for (let k = 0; k < 8; k++) {
        const ang = k * Math.PI / 4 + 0.3, r1 = 3 + maxR * p * 0.5, r2 = 3 + maxR * p * 1.15;
        g.beginPath(); g.moveTo(fx + Math.cos(ang) * r1, fy + Math.sin(ang) * r1); g.lineTo(fx + Math.cos(ang) * r2, fy + Math.sin(ang) * r2); g.stroke();
      }
      const gr = g.createRadialGradient(fx, fy, 1, fx, fy, maxR * 0.5 + 4);
      gr.addColorStop(0, 'rgba(255,255,255,' + (0.9 * (1 - p)).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(fx, fy, maxR * 0.5 + 4, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    /* spike + geri sayım halkası */
    if (st.spike) {
      const sx = st.spike.x * C, sy = st.spike.y * C;
      const pulse = 0.5 + 0.5 * Math.sin(st.rt * 9);
      if (!st.spike.defused) {
        const rr = C * (1.15 + pulse * 0.5);
        const gr = g.createRadialGradient(sx, sy, 2, sx, sy, rr);
        gr.addColorStop(0, 'rgba(255,176,46,.5)'); gr.addColorStop(1, 'rgba(255,176,46,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, rr, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(sx, sy, C * (0.7 + pulse * 0.35), 0, Math.PI * 2);
        g.strokeStyle = 'rgba(255,196,86,' + (0.4 + pulse * 0.4).toFixed(2) + ')'; g.lineWidth = 2.4; g.stroke();
        /* 40 sn'lik geri sayım: azalan yay */
        const left = Math.max(0, Math.min(1, 1 - (st.rt - st.spike.t) / SPIKE_TIME));
        if (left > 0) {
          g.strokeStyle = 'rgba(255,205,100,.75)'; g.lineWidth = 2.6;
          g.beginPath(); g.arc(sx, sy, C * 1.05, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); g.stroke();
        }
      }
      g.save(); g.translate(sx, sy); g.rotate(Math.PI / 4);
      g.fillStyle = st.spike.defused ? '#5d6878' : '#ffb02e';
      g.strokeStyle = st.spike.defused ? '#39424f' : '#fff3cf'; g.lineWidth = 2;
      const sz = C * 0.3; g.fillRect(-sz, -sz, sz * 2, sz * 2); g.strokeRect(-sz, -sz, sz * 2, sz * 2);
      g.restore();
      if (st.spike.defused) {
        g.strokeStyle = 'rgba(47,214,176,.85)'; g.lineWidth = 3;
        g.beginPath(); g.arc(sx, sy, C * 0.62, 0, Math.PI * 2); g.stroke();
      }
    }
    /* spike patlaması */
    if (st.boom) {
      const bx = st.boom.x * C, by = st.boom.y * C;
      const gr = g.createRadialGradient(bx, by, 2, bx, by, C * 3.0);
      gr.addColorStop(0, 'rgba(255,240,200,.95)'); gr.addColorStop(0.35, 'rgba(255,150,60,.65)'); gr.addColorStop(1, 'rgba(255,90,40,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(bx, by, C * 3.0, 0, Math.PI * 2); g.fill();
    }

    /* ölüm izleri */
    for (let i = 0; i < st.marks.length; i++) {
      const mk = st.marks[i]; const x = mk.x * C, y = mk.y * C, r = C * 0.24;
      const age = st.rt - mk.t;
      const col = mk.k === 'A' ? '255,90,78' : '47,214,176';
      if (age >= 0 && age < 0.3) { g.fillStyle = 'rgba(' + col + ',' + (0.28 * (1 - age / 0.3)).toFixed(2) + ')'; g.beginPath(); g.arc(x, y, C * (0.4 + age * 2), 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = 'rgba(' + col + ',.8)'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke();
    }

    /* ateş izleri + isabet kıvılcımı */
    for (let i = 0; i < st.shots.length; i++) {
      const sh = st.shots[i]; const age = st.rt - sh.t; if (age < 0 || age > 0.17) continue;
      const a = Math.max(0, 1 - age / 0.17);
      g.globalAlpha = a * 0.9;
      g.strokeStyle = sh.k === 'A' ? '#ffc2b8' : '#b6f7e8'; g.lineWidth = 1.7;
      g.beginPath(); g.moveTo(sh.x1 * C, sh.y1 * C); g.lineTo(sh.x2 * C, sh.y2 * C); g.stroke();
      if (age < 0.07) {
        g.fillStyle = sh.k === 'A' ? '#ffe1c9' : '#d5fff5';
        g.beginPath(); g.arc(sh.x1 * C, sh.y1 * C, C * 0.28 * (1 - age / 0.07) + 2, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,' + (a * 0.7).toFixed(2) + ')';
      g.beginPath(); g.arc(sh.x2 * C, sh.y2 * C, 2.2 * a + 0.6, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1;
    }

    /* ajanlar */
    if (!fp) return;
    const R = C * .58, labels=[];
    const dt=Math.min(.14,Math.max(0,t-(st.drawTime||0)));st.drawTime=t;
    const clock=UI.$('round-clock');
    const left=Math.max(0,Math.ceil(st.spike?SPIKE_TIME-(t-st.spike.t):100-t));
    if(clock){
      clock.textContent=st.spike?.defused?'✓':Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
      clock.classList.toggle('urgent',!!st.spike||left<=10);
      clock.parentElement.parentElement.classList.toggle('switched',rd.atkKey==='B');
    }
    const alive=off=>[0,1,2,3,4].filter(n=>!(mask&(1<<(n+off)))).length;
    const attackers='ATK  '+alive(0),defenders='DEF  '+alive(5);
    setTxt('caster-a',rd.atkKey==='A'?attackers:defenders);
    setTxt('caster-b',rd.atkKey==='A'?defenders:attackers);
    const mW = base.map.w, mH = base.map.h, mRows = base.map.rows;
    for (let i = 0; i < 10; i++) {
      if (mask & (1 << i)) continue;
      // Symmetric short exposure smooths direction changes without playback delay.
      const before=frameAt(rd,t-.085,i),after=frameAt(rd,t+.085,i),now=frameAt(rd,t,i);
      if(Math.hypot(before[0]-after[0],before[1]-after[1])>2){
        before[0]=after[0]=now[0];before[1]=after[1]=now[1]
      }
      let xC=(before[0]+2*now[0]+after[0])/4,yC=(before[1]+2*now[1]+after[1])/4;
      /* köşe kesme koruması: aradaki konum duvara denk geliyorsa önceki kareyi kullan */
      if (!st.passages?.some(e=>e.i===i&&e.duration&&t>=e.t&&t<=e.t+e.duration)&&!Spatial.walkLine(base.map,fp.a[2+i*2],fp.a[3+i*2],xC,yC)) {
        xC = fp.a[2 + i * 2]; yC = fp.a[3 + i * 2];
      }
      const x = xC * C, y = yC * C;
      const atk = i < 5;
      const pid = atk ? rd.atkPids[i] : rd.defPids[i - 5];
      const p = Game.pl(pid);

      const prior=st.facing[i]??(atk?-Math.PI/2:Math.PI/2);
      let aim=Math.hypot(after[1]-before[1],after[0]-before[0])>.045?
        Math.atan2(after[1]-before[1],after[0]-before[0]):prior;
      for(const sh of st.shots)if(t-sh.t<.2&&Math.hypot(sh.x1-xC,sh.y1-yC)<.45)
        aim=Math.atan2(sh.y2-sh.y1,sh.x2-sh.x1);
      const ang=st.facing[i]=fp.a[32+i]??prior+Math.atan2(Math.sin(aim-prior),Math.cos(aim-prior))*(1-Math.exp(-dt*19));
      const hp = Math.round(Math.max(0, Math.min(100, hpOf(fp.a, i) + (hpOf(fp.b, i) - hpOf(fp.a, i)) * fp.k)));
      const hpPrev = fpPrev ? hpOf(fpPrev.a, i) : 100;
      /* taban parlaması */
      g.fillStyle = atk ? 'rgba(255,90,78,.15)' : 'rgba(47,214,176,.15)';
      g.beginPath(); g.arc(x, y, R * 1.85, 0, Math.PI * 2); g.fill();
      /* gölge */
      g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(x + 1, y + 2.2, R * 0.95, R * 0.55, 0, 0, Math.PI * 2); g.fill();
      /* yön oku (koridor içinde kalsın diye küçük) */
      g.save();g.translate(x,y);g.rotate(ang);
      const side=atk?'#ff655f':'#34efd1';
      const cone=g.createLinearGradient(0,0,3*R,0);
      cone.addColorStop(0,side+'aa');cone.addColorStop(1,side+'00');
      g.fillStyle=cone;g.beginPath();g.moveTo(0,0);g.arc(0,0,3*R,-.61,.61);g.fill();
      g.fillStyle='#fff';g.beginPath();g.moveTo(R*1.7,0);g.lineTo(R,-R*.39);g.lineTo(R,R*.39);g.fill();
      g.restore();
      g.fillStyle='#05111c';g.beginPath();g.arc(x,y,R+3,0,Math.PI*2);g.fill();
      labels.push({x,y,name:p?.name||pid,side});
      const port = agentPortrait(pid);
      if (port) {
        g.save(); g.beginPath(); g.arc(x, y, R - 1, 0, Math.PI * 2); g.clip();
        g.fillStyle = atk ? '#3a1815' : '#0c2e29'; g.fillRect(x - R, y - R, R * 2, R * 2);
        g.drawImage(port, x - R, y - R, R * 2, R * 2);
        g.restore();
        g.lineWidth = 1.5; g.strokeStyle = atk ? 'rgba(255,120,105,.9)' : 'rgba(80,232,203,.9)'; g.beginPath(); g.arc(x, y, R - 1, 0, Math.PI * 2); g.stroke();
      } else {
        const bg = g.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.2, x, y, R);
        bg.addColorStop(0, atk ? '#ff9d92' : '#8cf0dc'); bg.addColorStop(1, atk ? '#e6453b' : '#17a98c');
        g.fillStyle = bg; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#07101a'; g.font = '900 ' + Math.round(C * 0.32) + 'px Arial';
        g.fillText(pshort(pid), x, y + 0.5);
      }
      /* takım halkası */
      g.lineWidth = 2.0; g.strokeStyle = side; g.beginPath(); g.arc(x, y, R + 0.8, 0, Math.PI * 2); g.stroke();
      if (STATE.career && pid === STATE.career.playerId) { g.lineWidth = 1.3; g.strokeStyle = '#ffe08a'; g.beginPath(); g.arc(x, y, R + 2.9, 0, Math.PI * 2); g.stroke(); }
      /* isabet parlaması */
      if (hpPrev > hp) {
        g.strokeStyle = 'rgba(255,240,230,.95)'; g.lineWidth = 2.0;
        g.beginPath(); g.arc(x, y, R + 3.2, 0, Math.PI * 2); g.stroke();
      }
      /* can barı */
      const bw = R * 2.5, bh = 3.4, bx = x - bw / 2, by = y - R - 7.2;
      g.fillStyle = 'rgba(4,8,13,.85)'; g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      g.fillStyle = hp > 55 ? '#54e08a' : hp > 25 ? '#ffcf4d' : '#ff5a4e';
      g.fillRect(bx, by, bw * hp / 100, bh);
      /* hasar bildirimi: can düştüyse uçan sayı ekle */
      const prevSeen = st.lastHp ? st.lastHp[i] : undefined;
      if (prevSeen !== undefined && st.rt - (st.lastT || 0) <= 0.8 && hp < prevSeen) {
        st.pops.push({ x: xC, y: yC, amt: Math.min(100, prevSeen - hp), t: st.rt, k: atk ? 'A' : 'B' });
        if (st.pops.length > 40) st.pops.shift();
      }
      if (st.lastHp) st.lastHp[i] = hp;
    }
    g.save();g.font='600 19px Bahnschrift,Segoe UI,sans-serif';
    const used=[];
    for(const {x,y,name,side} of labels){
      const w=g.measureText(name).width+14,cx=Math.max(w/2-offsetX,Math.min(cv.width-offsetX-w/2,x));
      const cy=[y+R+16,y-R-20,y+R+41,y-R-45].find(v=>v+offsetY>11&&v+offsetY<cv.height-11&&
        !used.some(b=>Math.abs(b.x-cx)<(b.w+w)/2+2&&Math.abs(b.y-v)<23)&&
        !labels.some(b=>Math.abs(b.x-cx)<w/2+R&&Math.abs(b.y-v)<R+12));
      if(cy==null)continue;
      used.push({x:cx,y:cy,w});
      g.fillStyle='#05111de8';g.fillRect(cx-w/2,cy-11,w,22);
      g.fillStyle=side;g.fillRect(cx-w/2,cy-11,3,22);
      g.fillStyle='#fff';g.fillText(name,cx,cy+1);
    }
    g.restore();
    st.lastT = st.rt;

    /* kurulum / çözüm ilerleme halkaları */
    /* tuzaklar (ajanların altında) */
    for (let i = 0; i < st.traps.length; i++) {
      const tr = st.traps[i]; const age = st.rt - tr.t; if (age < 0) continue;
      const fade = age > TRAP_LIFE ? Math.max(0, 1 - (age - TRAP_LIFE) / 0.5) : 1; if (fade <= 0) continue;
      const tx = tr.x * C, ty = tr.y * C, trr = tr.r * C;
      g.save(); g.globalAlpha = fade;
      const gr2 = g.createRadialGradient(tx, ty, trr * 0.15, tx, ty, trr);
      gr2.addColorStop(0, 'rgba(255,92,140,.30)'); gr2.addColorStop(0.7, 'rgba(255,92,140,.14)'); gr2.addColorStop(1, 'rgba(255,92,140,0)');
      g.fillStyle = gr2; g.beginPath(); g.arc(tx, ty, trr, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,120,160,.75)'; g.lineWidth = 1.8; g.setLineDash([5, 4]);
      g.beginPath(); g.arc(tx, ty, trr * 0.92, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      if (age < 0.55) {
        const p = age / 0.55;
        g.strokeStyle = 'rgba(255,220,235,' + (1 - p).toFixed(2) + ')'; g.lineWidth = 3 * (1 - p) + 1;
        g.beginPath(); g.arc(tx, ty, trr * (0.3 + p * 0.8), 0, Math.PI * 2); g.stroke();
      }
      /* tuzak cihazı */
      const sz = C * 0.3;
      g.translate(tx, ty); g.rotate(Math.PI / 4);
      g.fillStyle = '#2a1220'; g.strokeStyle = '#ff7aa8'; g.lineWidth = 1.6;
      g.fillRect(-sz, -sz, sz * 2, sz * 2); g.strokeRect(-sz, -sz, sz * 2, sz * 2);
      g.restore();
    }

    /* atılım (dash) izleri */
    for (let i = 0; i < st.dashes.length; i++) {
      const d = st.dashes[i]; const age = st.rt - d.t; if (age < 0 || age > 0.45) continue;
      const p = age / 0.45, dx = d.x * C, dy = d.y * C, a = 1 - p;
      g.save(); g.globalAlpha = a * 0.85; g.strokeStyle = d.k === 'A' ? '#ffd0c6' : '#bff7ec'; g.lineWidth = 2;
      for (let k = 0; k < 5; k++) {
        const ang = k * 1.2566 + 0.5, r1 = C * (0.3 + p * 0.5), r2 = C * (0.8 + p * 1.1);
        g.beginPath(); g.moveTo(dx + Math.cos(ang) * r1, dy + Math.sin(ang) * r1); g.lineTo(dx + Math.cos(ang) * r2, dy + Math.sin(ang) * r2); g.stroke();
      }
      g.restore();
    }

    /* hasar sayıları */
    for (let i = 0; i < st.pops.length; i++) {
      const po = st.pops[i]; const age = st.rt - po.t; if (age < 0 || age > 0.9) continue;
      const a = 1 - age / 0.9;
      g.globalAlpha = a; g.font = '900 ' + Math.round(C * 0.62) + 'px Arial';
      g.lineWidth = 3; g.strokeStyle = 'rgba(4,8,13,.85)';
      g.fillStyle = po.k === 'A' ? '#ff9a8f' : '#7df0da';
      const txt = '-' + po.amt, py = po.y * C - C * 0.7 - age * C * 1.5;
      g.strokeText(txt, po.x * C, py); g.fillText(txt, po.x * C, py);
      g.globalAlpha = 1;
    }

    if (st.plant) {
      const pos = frameAt(rd, t, st.plant.pi);
      const x = pos[0] * C, y = pos[1] * C, pr = Math.max(0, Math.min(1, (st.rt - st.plant.t0) / PLANT_TIME));
      g.lineWidth = 3.6; g.strokeStyle = 'rgba(8,12,18,.8)'; g.beginPath(); g.arc(x, y, R + 8, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#ffb02e'; g.beginPath(); g.arc(x, y, R + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pr); g.stroke();
      g.fillStyle = '#ffd98a'; g.font = 'bold 10px Arial'; g.fillText('🔥 ' + Math.max(0, PLANT_TIME - (st.rt - st.plant.t0)).toFixed(1), x, y + R + 17);
    }
    if (st.def && st.spike) {
      const x = st.spike.x * C, y = st.spike.y * C, pr = Math.max(0, Math.min(1, (st.rt - st.def.t0) / DEFUSE_TIME));
      g.lineWidth = 4; g.strokeStyle = 'rgba(8,12,18,.8)'; g.beginPath(); g.arc(x, y, C * 0.95, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#2fd6b0'; g.beginPath(); g.arc(x, y, C * 0.95, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pr); g.stroke();
    }
  }
  function roundOver(st, mr, rpl) {
    Arena.tone(440,.45);Arena.noise(true);
    const rdInfo = mr.rounds[st.roundIdx] || {};
    const rp = rpl ? rpl[st.roundIdx] : null;
    const A = Game.team(STATE.match.m.a), B = Game.team(STATE.match.m.b);
    const sc = rdInfo.sc || st.score;
    st.score = [sc[0], sc[1]];
    setTxt('ls-a', String(sc[0])); setTxt('ls-b', String(sc[1]));
    const wt = (rp ? rp.w : rdInfo.w) === 'A' ? A : B;
    let howTxt;
    if (rp && rp.how === 'spike') howTxt = L('Spike infilak etti', 'Spike detonated');
    else if (rp && rp.how === 'defuse') howTxt = L('Spike etkisiz hale getirildi', 'Spike defused');
    else if (rp && rp.how === 'time') howTxt = L('Süre doldu', 'Time expired');
    else howTxt = L('Rakip ekip temizlendi', 'Enemy team eliminated');
    feedPush('rd ' + ((rp ? rp.w : rdInfo.w) === 'A' ? 'side-a' : 'side-b'), '<b>' + wt.tag + '</b> ' + L('roundu kazandı', 'take the round') + ' (' + sc[0] + '-' + sc[1] + ') · ' + howTxt);
    st.boom = (rp && rp.how === 'spike' && st.spike) ? { x: st.spike.x, y: st.spike.y } : null;
    st.plant = null; st.def = null; st.traps = []; st.dashes = []; st.pops = [];
    if (rp && rp.cl) {
      const cp = Game.pl(rp.cl.pid);
      feedPush('clutch', '🥶 <b>' + U.esc(pname(rp.cl.pid)) + '</b> 1v' + rp.cl.left + ' CLUTCH!');
      banner(st, '<b>CLUTCH!</b><span>' + esc2(cp ? cp.name : pname(rp.cl.pid)) + ' · 1v' + rp.cl.left + '</span>', 'clutch');
    }
    st.mode = 'hold'; st.hold = 1.3;
    const nRounds = rpl ? rpl.length : mr.rounds.length;
    st.next = (st.roundIdx + 1 < nRounds) ? 'round' : 'map';
    if (st.next === 'round') { st.roundIdx++; st.nextRoundIdx = st.roundIdx; }
  }

  function afterHold(st, series) {
    const mt = STATE.match, m = mt.m;
    if (st.next === 'round') {
      const rpl = series.replays ? series.replays[st.mapIdx] : null;
      initRound(st, rpl);
      drawFrame(st);
      return;
    }
    /* harita bitti */
    const mr = series.maps[st.mapIdx];
    const A = Game.team(m.a), B = Game.team(m.b);
    if (mr.winner === 'A') st.mapsWon[0]++; else st.mapsWon[1]++;
    setTxt('lv-maps', st.mapsWon[0] + ' - ' + st.mapsWon[1]);
    feedPush('mapend', L('Harita sonucu: ', 'Map result: ') + '<b>' + A.name + ' ' + mr.sa + ' - ' + mr.sb + ' ' + B.name + '</b> → ' + (mr.winner === 'A' ? A.name : B.name) + ' ' + L('kazandı', 'wins'));
    st.mapIdx++;
    if (st.mapIdx >= series.maps.length) { finishLive(); return; }
    setBanner('');
    beginMap(st, series);
  }

  function tick(now) {
    rafId = 0;
    const mt = STATE.match; const st = liveState(); if (!st) return;
    const last = st.lastTs || now; const dt = Math.min(0.1, (now - last) / 1000); st.lastTs = now;
    stepLive(mt, st, dt);
    if (STATE.match && STATE.match.live) rafId = requestAnimationFrame(tick);
  }
  /* canlı izleyiciyi dt saniye ilerlet (rAF döngüsü ve test kancası aynı yolu kullanır) */
  function stepLive(mt, st, dt) {
    if(st.paused)return true;
    if (st.mapIdx >= mt.res.series.maps.length) { finishLive(); return false; }
    const series = mt.res.series;
    if (st.mode === 'hold') {
      st.hold -= dt;
      drawFrame(st);
      if (st.hold <= 0) afterHold(st, series);
    } else {
      const rpl = series.replays ? series.replays[st.mapIdx] : null;
      const rd = rpl ? rpl[st.roundIdx] : null;
      const mr = series.maps[st.mapIdx];
      if (!rpl && st.roundIdx >= mr.rounds.length) { st.mode = 'hold'; st.hold = 0.01; st.next = 'map'; }
      else {
        st.rt += dt * (st.speed || 1);
        if (rd) processEvents(st, rd);
        drawFrame(st);
        if (rd) updateHud(st, rd);
        /* tur başlığı bandı */
        if (st.bannerKind === 'round') { st.bannerHold -= dt; if (st.bannerHold <= 0) banner(st, ''); }
        /* spike geri sayımı */
        if (st.spike && !st.spike.defused && st.bannerKind === 'spike') {
          const rem = Math.max(0, Math.ceil(SPIKE_TIME - (st.rt - st.spike.t)));
          if (rem !== st.spike.sec) {
            st.spike.sec = rem;
            setBanner('<b>SPIKE ' + L('KURULDU', 'PLANTED') + ' — ' + L('Bölge', 'Site') + ' ' + st.spike.site + '</b><span>' + rem + 's</span>', 'spike');
          }
        }
        const dur = rd ? rd.dur : 3;
        if (st.rt >= dur + 0.7) roundOver(st, mr, rpl);
      }
    }
    return true;
  }
  /* test kancası: harita tabanını döndürür */
  MF._baseMap = baseMap;
  /* test / hızlı ilerletme kancası: canlı izlemeyi dt saniye ilerletir */
  MF._step = function (dt) { const mt = STATE.match; const st = liveState(); if (!st) return false; return stepLive(mt, st, dt || 0.05); };

  function stopLoop() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
  function finishLive() {
    stopLoop();
    const mt = STATE.match; if (!mt) return;
    if(!mt.replay){mt.res=Game.runUserMatch(true,mt.res.series);mt.m=mt.res.m}
    mt.replay=false;
    mt.phase = 'result'; mt.live = null; mt.liveStarted = false;
    setBanner('');
    UI.render();
  }

  MF.bootstrap = function () {
    const mt = STATE.match;
    if (!mt || mt.phase !== 'live' || mt.liveStarted) return;
    mt.liveStarted = true;
    const series = mt.res.series;
    mt.live = {
      mapIdx: 0, roundIdx: 0, rt: 0, evIdx: 0, speed: mt.liveSpeed || 1, mode: 'hold', hold: 0.2, next: 'round',
      mapsWon: [0, 0], lastTs: 0, shots: [], marks: [], smokes: [], flashes: [], plant: null, def: null,
      kills: { A: 0, B: 0 }, hud: [], bannerKind: '', bannerHold: 0,
      traps: [], dashes: [], pops: [], lastHp: {}, lastT: 0, pk: {}, oneV: ''
    };
    const st = mt.live;
    const mr = series.maps[0];
    if (mr) {
      const rpl = series.replays ? series.replays[0] : null;
      setTxt('lv-map', mr.map);
      setTxt('lv-mapno', L('Harita', 'Map') + ' 1/' + mt.m.bo);
      setTxt('ls-a', '0'); setTxt('ls-b', '0'); setTxt('lv-maps', '0 - 0');
      setMapArt(mr.map);
      const A = Game.team(mt.m.a), B = Game.team(mt.m.b);
      feedPush('sep', '— ' + L('Harita', 'Map') + ' 1: <b>' + mr.map + '</b> (' + A.tag + ' vs ' + B.tag + ') —');
      banner(st, '<b>' + esc2(mr.map) + '</b><span>' + A.tag + ' vs ' + B.tag + '</span>', 'map');
      initRound(st, rpl);
      st.mode = 'hold'; st.hold = 1.1; st.next = 'round';
      drawFrame(st);
    }
    rafId = requestAnimationFrame(tick);
  };

  MF.speed = function (v) {
    const mt = STATE.match; if (!mt || !mt.live) return;
    mt.live.speed = v; mt.liveSpeed = v;
    const btns = document.querySelectorAll('.spd');
    for (let i = 0; i < btns.length; i++) btns[i].classList.toggle('on', String(btns[i].getAttribute('data-v')) === String(v));
  };
  MF.skip = function () {
    const mt = STATE.match; if (!mt || mt.phase !== 'live') return;
    finishLive();
  };

  /* HUD tur bilgisini periyodik güncelle (ajan çizimi içinde DOM'a yazmak yerine) */
  setInterval(function () {
    const mt = STATE.match; const st = liveState(); if (!st) return;
    const el = UI.$('lv-round'); if (!el) return;
    const series = mt.res.series; const rpl = series.replays ? series.replays[st.mapIdx] : null;
    const rd = rpl ? rpl[st.roundIdx] : null;
    const atkKey = rd ? rd.atkKey : null;
    const A = Game.team(mt.m.a), B = Game.team(mt.m.b);
    let txt = L('Tur', 'Round') + ' ' + (st.roundIdx + 1) + (rd ? ' · ' + L('Saldıran', 'Attack') + ': ' + (atkKey === 'A' ? A.tag : B.tag) : '');
    if (el.textContent !== txt) el.textContent = txt;
  }, 200);
})();
