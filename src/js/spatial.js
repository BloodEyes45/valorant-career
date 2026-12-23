/* 2D ızgara üzerinde gerçek zamanlı 5v5 round simülasyonu (hareket + çatışma + spike) */
const Spatial = (function () {
  const DT = 0.05;
  const BASE_SPEED = 3.5;       /* hücre / saniye (gerçek harita ölçeği) */
  const ENGAGE = 11.5;          /* hücre: görüş menzili */
  const SMOKE_R = 2.7, SMOKE_TIME = 10;   /* duman: yarıçap / süre */
  const FLASH_TIME = 1.7;                 /* flash körlüğü (saniye) */
  const TRAP_R = 2.6, TRAP_DMG = 26, TRAP_SLOW = 2.8;   /* tuzak: yarıçap / hasar / yavaşlatma süresi */
  const DASH_TIME = 0.85;                 /* duelist atılımı (saniye) */
  const ROUND_TIME = 100;
  const PLANT_TIME = 4;
  const DEFUSE_TIME = 7;
  const SPIKE_TIME = 40;
  const SHOT_INTERVAL = 0.11;
  const BODY_DMG = 38, HEAD_DMG = 120;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const ROLE_SPEED = { duelist: 1.08, initiator: 1.02, flex: 1.04, controller: 0.96, sentinel: 0.96 };
  const ROLE_CARRIER = { duelist: 0.6, initiator: 1.2, flex: 1.0, controller: 1.6, sentinel: 1.4 };

  function isWall(map, cx, cy) {
    if (cx < 0 || cy < 0 || cx >= map.w || cy >= map.h) return true;
    return map.rows[cy][cx] === '#';
  }
  function freeCell(map, x, y) {
    x = Math.round(x); y = Math.round(y);
    if (!isWall(map, x, y)) return { x: x, y: y };
    for (let r = 1; r < 10; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
        const nx = x + dx, ny = y + dy;
        if (!isWall(map, nx, ny)) return { x: nx, y: ny };
      }
    }
    return { x: x, y: y };
  }
  // Traverse every crossed subcell, including both neighbours at a corner.
  // Return the fraction of the segment that is unobstructed.
  function trace(map,x1,y1,x2,y2,eye,end,moving=false){
    const {z,cover,aperture}=map.relief,{walk,w=map.w*3}=map.nav;
    const dx=(x2-x1)*3,dy=(y2-y1)*3,dz=end-eye;
    const sx=Math.sign(dx),sy=Math.sign(dy);
    let x=Math.floor(x1*3),y=Math.floor(y1*3);
    const ax=dx?1/Math.abs(dx):Infinity,ay=dy?1/Math.abs(dy):Infinity;
    let tx=dx?(x+(dx>0?1:0)-x1*3)/dx:Infinity;
    let ty=dy?(y+(dy>0?1:0)-y1*3)/dy:Infinity;
    function blocked(a,b,t,u){
      const n=b*w+a;
      if(a<0||a>=w||b<0||n>=walk.length||map.byCell?.[Math.floor(b/3)*map.w+Math.floor(a/3)]?.open===false)return true;
      if(moving)return !walk[n];
      const bottom=eye+dz*(dz<0?u:t);
      if(walk[n]||cover[n])return bottom<=z[n]+cover[n];
      const frame=aperture?.[n];
      return !frame||bottom<=frame.low||eye+dz*(dz<0?t:u)>=frame.high
    }
    let t=0;
    while(t<1){
      const u=Math.min(tx,ty,1);
      if(blocked(x,y,t,u))return t;
      if(u>=1)return 1;
      if(Math.abs(tx-ty)<1e-9){
        if(blocked(x+sx,y,u,u)||blocked(x,y+sy,u,u))return u;
        x+=sx;y+=sy;tx+=ax;ty+=ay
      }else if(tx<ty){x+=sx;tx+=ax}else{y+=sy;ty+=ay}
      t=u
    }
    return 1
  }
  function walkLine(m,x,y,u,v){
    return Navigation.valid(m,u,v)&&trace(m,x,y,u,v,0,0,true)===1
  }
  function los(map,x1,y1,x2,y2,targetHeight=1.6){
    const {at,walk}=map.nav,{z}=map.relief;
    const a=at(x1,y1),b=at(x2,y2);
    return !!walk[a]&&!!walk[b]&&trace(map,x1,y1,x2,y2,z[a]+1.6,z[b]+targetHeight)===1
  }
  function bfs(map, sx, sy, tx, ty) {
    if (sx === tx && sy === ty) return [];
    const W = map.w, H = map.h;
    const prev = new Int32Array(W * H).fill(-1);
    const start = sy * W + sx, goal = ty * W + tx;
    prev[start] = -2;
    const q = [start]; let head = 0;
    while (head < q.length) {
      const cur = q[head++];
      if (cur === goal) break;
      const cx = cur % W, cy = (cur / W) | 0;
      for (let d = 0; d < 4; d++) {
        const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const ni = ny * W + nx;
        if (prev[ni] !== -1) continue;
        if (map.rows[ny][nx] === '#') continue;
        prev[ni] = cur; q.push(ni);
      }
    }
    if (prev[goal] === -1) return [];
    const path = [];
    let c = goal, guard = 0;
    while (c !== start && c >= 0 && guard++ < 4000) {
      path.push({ x: c % W, y: (c / W) | 0 });
      c = prev[c];
    }
    return path.reverse();
  }
  /* yol bulucu: ekip arkadaşlarının kullandığı hücrelere akış cezası ekler (farklı koridorlar) */
  const findRoute=Navigation.route;
  function smokeBlocked(smokes, x1, y1, x2, y2) {
    if (Math.hypot(x2-x1,y2-y1)<.9||!smokes||!smokes.length) return false;
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 0.0001;
    for (let i = 0; i < smokes.length; i++) {
      const s = smokes[i]; if (!s.on) continue;
      const t = Math.max(0, Math.min(1, ((s.x - x1) * dx + (s.y - y1) * dy) / l2));
      const qx = s.x - (x1 + dx * t), qy = s.y - (y1 + dy * t);
      if (qx * qx + qy * qy < s.r * s.r) return true;
    }
    return false;
  }
  function zoneSpots(map, zone) {
    const cells = zone.cells;
    if (!cells.length) {
      const f = freeCell(map, zone.x + (zone.w >> 1), zone.y + (zone.h >> 1));
      return [f, f, f, f, f];
    }
    /* bölge içinde birbirinden en uzak 5 zemin hücresi (yayılmış mevziler) */
    const picks = [cells[0]];
    while (picks.length < 5 && picks.length < cells.length) {
      let best = null, bs = -1;
      for (let k = 0; k < cells.length; k++) {
        const c = cells[k];
        let md = 1e9;
        for (let j = 0; j < picks.length; j++) {
          const d = Math.abs(c.x - picks[j].x) + Math.abs(c.y - picks[j].y);
          if (d < md) md = d;
        }
        if (md > bs) { bs = md; best = c; }
      }
      picks.push(best);
    }
    let pi = 0;
    while (picks.length < 5) picks.push(picks[(pi++) % Math.max(1, picks.length - 0)] || picks[0]);
    return picks.map(function (c) { return { x: c.x, y: c.y }; });
  }
  /* alarm penceresinin (bölge çevresi ±2) dışında mı? */
  function outsideAlert(zone, x, y) {
    return !(x >= zone.x - 3 && x <= zone.x + zone.w + 2 && y >= zone.y - 3 && y <= zone.y + zone.h + 2);
  }
  /* sahte baskın sırasında gerçek ekibin bekleyeceği hücreler: saldırgan doğmasından bölgeye giden yol üzerinde, alarm penceresinin dışı */
  function stageCells(map, zone) {
    const W = map.w, H = map.h, out = [];
    const s0 = map.spawnA.cells && map.spawnA.cells.length ? map.spawnA.cells[0] : [map.spawnA.x + 1, map.spawnA.y + 1];
    const sp = freeCell(map, s0[0], s0[1]);
    const tc = freeCell(map, Math.round(zone.x + zone.w / 2), Math.round(zone.y + zone.h / 2));
    const path = bfs(map, sp.x, sp.y, tc.x, tc.y);
    for (let i = path.length - 1; i >= 0 && out.length < 3; i--) {
      const c = path[i];
      const ch = map.rows[c.y][c.x];
      if (ch === '#' || map.siteIds.indexOf(ch) >= 0) continue;
      if (!outsideAlert(zone, c.x, c.y)) continue;
      let ok = true;
      for (let j = 0; j < out.length; j++) if (Math.abs(out[j].x - c.x) + Math.abs(out[j].y - c.y) < 2) { ok = false; break; }
      if (ok) out.push({ x: c.x, y: c.y });
    }
    if (!out.length) {
      let best = null, bd = 1e9;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const ch = map.rows[y][x]; if (ch === '#' || map.siteIds.indexOf(ch) >= 0) continue;
        if (!outsideAlert(zone, x, y)) continue;
        const ddx = Math.max(zone.x - x, 0, x - (zone.x + zone.w - 1)), ddy = Math.max(zone.y - y, 0, y - (zone.y + zone.h - 1));
        const d = ddx + ddy + 0.15 * (Math.abs(x - sp.x) + Math.abs(y - sp.y));
        if (d < bd) { bd = d; best = { x: x, y: y }; }
      }
      if (best) out.push(best);
    }
    while (out.length > 1 && out.length < 3) out.push({ x: out[out.length - 1].x, y: out[out.length - 1].y });
    return out;
  }
  function spawnPos(map, side, i) {
    const rect = side === 'A' ? map.spawnA : map.spawnD;
    if (rect && rect.cells && rect.cells.length >= 5) {
      const c = rect.cells[Math.min(rect.cells.length - 1, i)];
      const n=map.nav.centers[c[1]*map.w+c[0]];
      return {x:(n%map.nav.w+.5)/3,y:(Math.floor(n/map.nav.w)+.5)/3};
    }
    const x = rect.x + 1 + Math.round(i * (rect.w - 3) / 4);
    const y = rect.y + (i % 2);
    return { x: x + 0.5, y: y + 0.5 };
  }
  function setDest(map, ag, cell) {
    if(ag.ride){ag.pending=cell;return}
    const key = cell.x + ',' + cell.y;
    if (ag.destKey === key) return;
    ag.destKey = key;
    const sx = Math.floor(ag.x), sy = Math.floor(ag.y);
    if (sx === cell.x && sy === cell.y&&map.nav.at(ag.x,ag.y)===map.nav.centers[sy*map.w+sx]) { ag.path.length = 0; return; }
    ag.routeMap=map;ag.corner=null;
    ag.path = findRoute(map, sx, sy, cell.x, cell.y, ag.flow || null,ag);
    if (!ag.path.length && !(sx === cell.x && sy === cell.y)) {
      /* yol yoksa (olmamalı) hedefi bırak */
      ag.destKey = '';
    } else if (ag.flow && ag.path.length >= 3) {
      /* bu güzergahı kullanan sonraki ajanlar alternatif koridor arar */
      const f = ag.flow, W = map.w;
      for (let i = 0; i < ag.path.length; i++) { const idx = Math.floor(ag.path[i].y+.5)*W+Math.floor(ag.path[i].x+.5);if(i%3)continue; f[idx] = Math.min(3, (f[idx] || 0) + 1); }
    }
  }
  // String pulling with body clearance on both sides of a shortcut.
  function clearLane(map,a,b){
    const dx=b.x+.5-a.x,dy=b.y+.5-a.y,n=Math.ceil(Math.hypot(dx,dy)*7);
    if(!walkLine(map,a.x,a.y,b.x+.5,b.y+.5))return false;
    for(let i=1;i<=n;i++){
      const x=a.x+dx*i/n,y=a.y+dy*i/n;
      if(!Navigation.valid(map,x,y))return false;
      for(const ox of [-.14,.14])for(const oy of [-.14,.14])
        if(!Navigation.valid(map,x+ox,y+oy))return false;
    }
    return true;
  }
  function stepPath(ag, speed, dt) {
    if(!ag.path.length){ag.velocity=0;return}
    const m=ag.routeMap,link=ag.path[0].link;
    if(link){
      ag.path.shift();ag.corner=null;ag.velocity=0;
      m.signal(link,ag,'travel');
      if(link.duration)ag.ride={...link,start:m.clock};
      else {ag.x=link.u+.5;ag.y=link.v+.5}
      return
    }
    if(ag.corner!==ag.path[0]){
      for(let j=Math.min(ag.path.length-1,12);j>0;j--){
        if(!ag.path.slice(0,j+1).some(p=>p.link)&&clearLane(ag.routeMap,ag,ag.path[j])){ag.path.splice(0,j);break}
      }
      ag.corner=ag.path[0];
    }
    const dst=Math.hypot(ag.corner.x+.5-ag.x,ag.corner.y+.5-ag.y);
    const goal=ag.path.length===1?Math.min(speed,Math.sqrt(20*dst)):speed;
    ag.velocity=Math.max(.25,Math.min(goal,(ag.velocity||0)+dt*14));
    const z=m.relief.z, at=m.nav.at;
    const rise=z[at(ag.corner.x+.5,ag.corner.y+.5)]-z[at(ag.x,ag.y)];
    let budget = ag.velocity * (ag.quiet&&!ag.hadTarget?.67:1) * dt / (1+.45*Math.max(0,rise)/Math.max(.3,dst));
    while (budget > 0 && ag.path && ag.path.length) {
      const c = ag.path[0];
      const tx = c.x + 0.5, ty = c.y + 0.5;
      const dx = tx - ag.x, dy = ty - ag.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      const f=Math.min(1,budget/(d||1));
      if(Passages.block(m,ag,ag.x+dx*f,ag.y+dy*f))return;
      if(!walkLine(m,ag.x,ag.y,ag.x+dx*f,ag.y+dy*f)){
        // Separation can push an agent off the smoothed line. Re-route from the new subcell.
        const target=ag.path.at(-1);
        ag.destKey='';
        setDest(m,ag,{x:Math.floor(target.x+.5),y:Math.floor(target.y+.5)});
        return
      }
      if (d <= budget) { ag.x = tx; ag.y = ty; budget = 0; ag.path.shift(); ag.ang = Math.atan2(dy, dx); }
      else { ag.x += dx / d * budget; ag.y += dy / d * budget; ag.ang = Math.atan2(dy, dx); budget = 0; }
    }
  }

  function mkAgent(idx, side, p, pos, key, mod, extra) {
    return Object.assign({
      i: idx, side: side, pid: p.id, name: p.name, role: p.role, ovr: p.ovr, key: key,
      x: pos.x, y: pos.y, ang: side === 'atk' ? -Math.PI / 2 : Math.PI / 2,
      hp: 100, alive: true, speed: BASE_SPEED * (ROLE_SPEED[p.role] || 1) * mod.speed,
      clutchSkill:Season.skill(p,'Clutch'),reflex:Season.skill(p,'Refleks'),style:mod.style,quiet:mod.style==="contact",aimBonus: mod.aim, reactMod: mod.react,
      path: [], destKey: '', cool: 0, target: null, reactUntil: 0, hadTarget: false,
      planting: false, plantP: 0, defusing: false, defuseP: 0, inFight: false,
      isCarrier: false, spotIdx: 0, assign: null, recentDmg: [],
      flashUntil: 0, flashDone: false, smokeDone: false,
      slowUntil: 0, trapDone: false, dashUntil: 0, dashDone: false,
      isFaker: false, fakerIdx: 0, rotating: false, stageCell: null, stageKey: '', smokesLeft: 2, smokeCool: 0,
      spawnX: pos.x, spawnY: pos.y,
      k: 0, d: 0, a: 0, fk: 0, fd: 0, clutch: 0, plants: 0, defuses: 0, dmg: 0, hsKills: 0
    }, extra || {});
  }

  function teamMods(o, mapName, key, side, line) {
    const style = key===o.user&&!o.manualStyle&&o.plans?.[side]?o.plans[side]:(key === 'A' ? o.styleA : o.styleB);
    const prefs = key === 'A' ? o.prefsA : o.prefsB;
    const oppPrefs = key === 'A' ? o.prefsB : o.prefsA;
    const igl = key === 'A' ? o.iglA : o.iglB;
    const mod = { aim: 0, speed: 1, react: 0 };
    let diff = (Number(prefs && prefs[mapName]) || 0) - (Number(oppPrefs && oppPrefs[mapName]) || 0);
    if (!isFinite(diff)) diff = 0;
    mod.aim += diff * 0.6;
    if (style === 'aggressive') {
      if (side === 'atk') { mod.speed *= 1.10; mod.aim += 0.012; } else { mod.aim -= 0.01; }
    } else if (style === 'passive') {
      if (side === 'atk') { mod.speed *= 0.93; mod.aim -= 0.006; } else { mod.aim += 0.012; mod.react -= 0.03; }
    }
    if (igl && line) {
      for (let i = 0; i < line.length; i++) {
        if (line[i].id === igl) { mod.react -= (0.03 + (line[i].ovr >= 82 ? 0.02 : 0)); mod.aim += 0.006; break; }
      }
    }
    mod.style=style;
    if(style==='rush'){mod.speed*=1.18;mod.aim-=.018}
    if(style==='antiEco'){mod.speed*=.86;mod.react-=.025}
    if(style==='retake'&&side==='def')mod.speed*=1.06
    return mod;
  }

  function runRound(map, o, rng, atkLine, defLine, atkKey, defKey, record) {
    map=Passages.round(map);
    const ENGAGE=map.name==='Breeze'?16:11.5;
    const modsAtk = teamMods(o, map.name, atkKey, 'atk', atkLine);
    const modsDef = teamMods(o, map.name, defKey, 'def', defLine);
    const siteIds = map.siteIds;
    const siteId = siteIds[Math.floor(rng() * siteIds.length)];
    const zone = map.sites[siteId].zone;
    const siteSpots = {};
    siteIds.forEach(function (id) { siteSpots[id] = zoneSpots(map, map.sites[id].zone); });

    /* spike taşıyıcı */
    let total = 0; const ws = atkLine.map(function (p) { const w = ROLE_CARRIER[p.role] || 1; total += w; return w; });
    let x = rng() * total, carrierIdx = 0;
    for (let i = 0; i < ws.length; i++) { x -= ws[i]; if (x <= 0) { carrierIdx = i; break; } }

    /* saldırı planı: bölünmüş baskın / sahte baskın / toplu baskın */
    const otherSites = siteIds.filter(function (id) { return id !== siteId; });
    const fakeId = otherSites.length ? otherSites[Math.floor(rng() * otherSites.length)] : null;
    const planRoll = rng();
    const planType = !fakeId||modsAtk.style==='rush' ? 'exec' : ['split','fake'].includes(modsAtk.style)?modsAtk.style : (planRoll < 0.40 ? 'split' : planRoll < 0.75 ? 'fake' : 'exec');
    const nonCarrier = [];
    for (let i = 0; i < 5; i++) if (i !== carrierIdx) nonCarrier.push(i);
    for (let i = nonCarrier.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = nonCarrier[i]; nonCarrier[i] = nonCarrier[j]; nonCarrier[j] = t; }
    if(modsAtk.style==='balanced')nonCarrier.sort((a,b)=>Number(atkLine[b].role==='sentinel')-Number(atkLine[a].role==='sentinel'));
    const fakeCount = planType === 'split' ? 2 : planType === 'fake' ? 3 : 0;
    const fakeIdx = {};
    for (let i = 0; i < fakeCount; i++) fakeIdx[nonCarrier[i]] = i;
    const fakeLeaveAt = planType === 'fake' ? 7.5 + rng() * 3.5 : 8.5 + rng() * 4;
    const mainSpots = 4 - fakeCount;

    const agents = [];
    let mspot = 0;
    /* ekip başına akış haritası: ajanlar aynı koridorda üst üste binmesin */
    const flowA = new Float32Array(map.w * map.h), flowD = new Float32Array(map.w * map.h);
    for (let i = 0; i < 5; i++) {
      const p = atkLine[i];
      const ag = mkAgent(agents.length, 'atk', p, spawnPos(map, 'A', i), atkKey, modsAtk, { flow: flowA });
      if (fakeIdx[i] !== undefined) { ag.isFaker = true; ag.fakerIdx = fakeIdx[i]; ag.spotIdx = fakeIdx[i]; }
      else if (i === carrierIdx) { ag.isCarrier = true; ag.spotIdx = 4; }
      else ag.spotIdx = (mspot++) % 4;
      agents.push(ag);
    }
    const defPlan2 = [[siteIds[0], 2], [siteIds[0], 3], [siteIds[1], 2], [siteIds[1], 3], ['mid', 4]];
    const defPlan3 = [[siteIds[0], 2], [siteIds[1], 2], [siteIds[2], 2], ['mid', 4], [siteIds[0], 3]];
    const defPlan = siteIds.length === 2 ? defPlan2 : defPlan3;
    for (let i = 0; i < 5; i++) {
      const p = defLine[i];
      const ag = mkAgent(agents.length, 'def', p, spawnPos(map, 'D', i), defKey, modsDef, { flow: flowD });
      ag.assign = defPlan[i][0]; ag.spotIdx = defPlan[i][1];
      agents.push(ag);
    }

    Arena.deploy(agents,o);
    function placeDef(ag, site, spotIdx) {
      if(site==='mid'&&map.name==='Bind')site='B';
      if (site === 'mid') { const mc = freeCell(map, map.mid.x, map.mid.y); return setDest(map, ag, mc); }
      setDest(map, ag, siteSpots[site][spotIdx % 5]);
    }
    /* başlangıç hedefleri: sahte ekip sahte bölgeye, gerçek ekip (gerekirse staging hücresinde bekleyip) hedef bölgeye */
    const stageMain = planType === 'fake' ? stageCells(map, map.sites[siteId].zone) : null;
    agents.forEach(function (ag) {
      if (ag.side === 'atk') {
        if (ag.isFaker){
          const mid=planType==='split'&&ag.fakerIdx===0
          setDest(map,ag,mid?freeCell(map,map.mid.x,map.mid.y):siteSpots[fakeId][ag.spotIdx%5])
        }
        else if (stageMain && stageMain.length) {
          ag.stageCell = stageMain[ag.isCarrier ? 0 : Math.min(stageMain.length - 1, 1 + (ag.spotIdx % Math.max(1, stageMain.length - 1)))];
          ag.stageKey = ag.stageCell.x + ',' + ag.stageCell.y;
          setDest(map, ag, ag.stageCell);
        } else setDest(map, ag, siteSpots[siteId][ag.spotIdx]);
      } else if(ag.style==='retake'&&ag.assign!=='mid'){
        const s=map.sites[ag.assign],d=map.spawnD.cells[ag.i-5]
        setDest(map,ag,freeCell(map,Math.round((s.cx+d[0])/2),Math.round((s.cy+d[1])/2)))
      }else placeDef(ag, ag.assign, ag.spotIdx);
    });

    const events = [];
    map.signal=(obj,a,action)=>{
      if(record)events.push({e:'passage',t:map.clock,p:a?.pid,i:a?.i,action,kind:obj.kind,name:obj.name,id:obj.id,x:obj.x,y:obj.y,u:obj.u,v:obj.v,duration:obj.duration})
    };
    if (record) events.push({ t: 0.01, e: 'plan', kind: planType, s: siteId, f: fakeId || '' });
    const smokes = [];
    let frames = record ? [] : null;
   let firstKill = null, fk = null, cl = null, planter = null, defuser = null;
    let planted = false, spike = null, plantDoneAt = 0, halfDefused=false;
    let alert = false, alertSite = null;
    let time = 0, tick = 0, winnerKey = null, how = 'elim';
    let lastStandLeft = { A: 0, B: 0 };
    let prevAliveA = 5, prevAliveD = 5;
    let fakeGone = false, mainGo = planType !== 'fake', mainHit = false;
    const presence = {}; siteIds.forEach(function (id) { presence[id] = -99; });
    const byPid = {};
    agents.forEach(function (a) { byPid[a.pid] = a; });

    function aliveOf(side) { let n = 0; for (let i = 0; i < agents.length; i++) if (agents[i].alive && agents[i].side === side) n++; return n; }
    function slowF(ag, t) { return t < ag.slowUntil ? 0.5 : 1; }
    function interrupt(ag, t) {
      if (ag.planting) { ag.planting = false; ag.plantP = 0; if (record && events.length < 5000) events.push({ t: +t.toFixed(2), e: 'plantE', pi: ag.i }); }
      if (ag.defusing) { ag.defusing = false; ag.defuseP = 0; if (record && events.length < 5000) events.push({ t: +t.toFixed(2), e: 'defE', pi: ag.i }); }
    }
    function centroid(side) {
      let sx = 0, sy = 0, n = 0;
      for (let i = 0; i < agents.length; i++) { const a = agents[i]; if (a.alive && a.side === side) { sx += a.x; sy += a.y; n++; } }
      return n ? { x: sx / n, y: sy / n } : null;
    }
    function nearestSiteTo(pt) {
      let best = siteIds[0], bd = 1e9;
      for (let i = 0; i < siteIds.length; i++) {
        const s = map.sites[siteIds[i]];
        const dx = s.cx - pt.x, dy = s.cy - pt.y; const d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = siteIds[i]; }
      }
      return best;
    }
    /* akıllı savunma rotasyonu: diğer bölgelerde birer nöbetçi kalır, kalanlar alarm bölgesine döner */
    function assignDefendersToSite(site) {
      const alive = agents.filter(function (a) { return a.alive && a.side === 'def'; });
      if (!alive.length) return;
      const anchors = [];
      for (let si = 0; si < siteIds.length; si++) {
        const os = siteIds[si]; if (os === site) continue;
        const oc = map.sites[os];
        let best = null, bd = 1e9;
        for (let i = 0; i < alive.length; i++) {
          const a = alive[i]; if (a.assign !== os || anchors.indexOf(a) >= 0) continue;
          const d = Math.hypot(a.x - oc.cx, a.y - oc.cy);
          if (d < bd) { bd = d; best = a; }
        }
        if (best && !mainHit && alive.length - anchors.length > 2) { anchors.push(best); setDest(map, best, siteSpots[os][best.spotIdx % 5]); }
      }
      const s = map.sites[site];
      const rot = alive.filter(function (a) { return anchors.indexOf(a) < 0&&a.style!=='retake'; });
      rot.sort(function (a, b) { return Math.hypot(a.x - s.cx, a.y - s.cy) - Math.hypot(b.x - s.cx, b.y - s.cy); });
      const order = [2, 3, 0, 1, 4];
      rot.forEach(function (a, idx) { setDest(map, a, siteSpots[site][order[idx % 5]]); });
    }
    function assignDefendersToSpike() {
      const alive = agents.filter(function (a) { return a.alive && a.side === 'def'; });
      if (!alive.length) return;
      alive.sort(function (a, b) { return Math.hypot(a.x - spike.x, a.y - spike.y) - Math.hypot(b.x - spike.x, b.y - spike.y); });
      const sp = freeCell(map, Math.floor(spike.x), Math.floor(spike.y));
      setDest(map, alive[0], sp);
      const order = [2, 3, 0, 1];
      for (let i = 1; i < alive.length; i++) setDest(map, alive[i], siteSpots[siteId][order[(i - 1) % 4]]);
    }
    function alertAt(site) {
      if (site !== siteId && mainHit) return;      /* gerçek baskın başladıysa sahte alarm savunmayı bozamaz */
      if (site === siteId) mainHit = true;
      if (alert && alertSite === site) return;
      alert = true; alertSite = site;
      if (!planted) assignDefendersToSite(site);
    }
    /* sahte bölgede temas kesilince savunma varsayılan dizilişine döner */
    function resetDefense() {
      alert = false; alertSite = null;
      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];
        if (a.side !== 'def' || !a.alive) continue;
        placeDef(a, a.assign, a.spotIdx);
      }
    }
    /* sahte ekip gerçek bölgeye döner */
    function startRotation(t) {
      if (fakeGone) return;
      fakeGone = true; mainGo = true;
      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];
        if (a.side !== 'atk' || !a.isFaker || !a.alive) continue;
        a.rotating = true;
        const sp = (mainSpots + a.fakerIdx) % 4;
        a.spotIdx = sp;
        setDest(map, a, siteSpots[siteId][sp]);
        if (record && events.length < 5000) events.push({ t: +t.toFixed(2), e: 'rotate', pi: a.i, s: siteId, from: fakeId });
      }
    }
    function nearestAliveAttackerTo(pt) {
      let best = null, bd = 1e9;
      for (let i = 0; i < agents.length; i++) {
        const a = agents[i]; if (!a.alive || a.side !== 'atk') continue;
        const d = Math.hypot(a.x - pt.x, a.y - pt.y);
        if (d < bd) { bd = d; best = a; }
      }
      return best;
    }
    function onKill(killer, victim, hs, t) {
      const medic=agents.find(x=>x.alive&&x.key===victim.key&&x.secondChance&&(x.agent==='Sage'||x===victim));
      if(medic){
        medic.secondChance=false;victim.hp=100;victim.recentDmg=[];victim.cool=t+.65;
        if(record)events.push({t,e:'save',agent:medic.agent,pi:victim.i});
        return;
      }
      if(killer.agent==='Reyna')killer.hp=Math.min(100,killer.hp+(killer.ultimate?75:30));
      victim.alive = false;
      for(const mate of agents)if(mate.alive&&mate.side===victim.side&&Math.hypot(mate.x-victim.x,mate.y-victim.y)<7){
        mate.ang=Math.atan2(killer.y-mate.y,killer.x-mate.x);mate.tradeUntil=t+2
      }
      killer.k++; victim.d++;
      if (!firstKill) { firstKill = true; fk = { p: killer.pid, v: victim.pid, team: killer.key }; killer.fk++; victim.fd++; }
      const seen = {};
      for (let i = 0; i < victim.recentDmg.length; i++) {
        const rd = victim.recentDmg[i];
        if (rd.pid !== killer.pid && t - rd.t <= 4 && !seen[rd.pid]) {
          seen[rd.pid] = 1;
          const a = byPid[rd.pid]; if (a && a.alive !== undefined) a.a++;
        }
      }
      if (hs) killer.hsKills++;
      if (victim.side === 'def') {
        alertAt(nearestSiteTo(victim));
      } else {
        if (victim.isFaker && !fakeGone && planType !== 'exec') startRotation(t);
        if (victim.isCarrier) {
          victim.isCarrier = false; victim.planting = false;
          if (!fakeGone && planType !== 'exec') startRotation(t);
          const zc = { x: map.sites[siteId].cx, y: map.sites[siteId].cy };
          const nc = nearestAliveAttackerTo(zc);
          if (nc) { nc.isCarrier = true; setDest(map, nc, siteSpots[siteId][4]); }
        }
      }
      if (planted) assignDefendersToSpike();
      else if (alert) assignDefendersToSite(alertSite);
      if (record && events.length < 5000) events.push({ t: +t.toFixed(2), e: 'kill', k: killer.pid, v: victim.pid, assists:Object.keys(seen), gun:killer.gun,vi:victim.i,ki:killer.i, hs: !!hs, w: killer.key });
      if (record && events.length < 5000 - 1) {
        /* ölüm işareti için ajan indeksi eklenir */
        events[events.length - 1].ki = killer.i; events[events.length - 1].vi = victim.i;
      }
    }
    function fire(ag, target, t) {
      const dx = target.x - ag.x, dy = target.y - ag.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const cx0 = Math.floor(ag.x), cy0 = Math.floor(ag.y);
      const ch0 = (cx0 >= 0 && cy0 >= 0 && cx0 < map.w && cy0 < map.h) ? map.rows[cy0][cx0] : '#';
      const onSite = ch0 !== '.' && ch0 !== '#' && ch0 !== 'a' && ch0 !== 'd';
      let aim = 0.19 + (ag.ovr - 60) * 0.011 + ag.aimBonus;
      if (map.tune) aim += (ag.side === 'atk' ? 1 : -1) * map.tune;   /* harita denge ayarı */
      if (t < ag.flashUntil) aim *= 0.30;   /* flash yiyen oyuncu isabet edemez */
      if (t < ag.slowUntil) aim *= 0.80;    /* tuzağa yakalanan oyuncu yavaşlar */
      /* bölgeyi tutan taraf (plant öncesi savunma, plant sonrası saldırı) avantajlıdır */
      const holding = (ag.side === 'def' && !planted) || (ag.side === 'atk' && planted);
      if (holding) aim += onSite ? .075 : .04;
      if(ag.side==='def'&&!planted&&!ag.path.length)aim+=.035;
      if(agents.filter(p=>p.alive&&p.key===ag.key).length===1)aim+=(ag.clutchSkill-75)*.0015
      const distF = Math.max(0.3, Math.min(1.12, 1.22 - dist * 0.045));
      if(!target.alive||!los(map,ag.x,ag.y,target.x,target.y)||smokeBlocked(smokes,ag.x,ag.y,target.x,target.y))return;
      ag.shotAt=t;
      const chest=los(map,ag.x,ag.y,target.x,target.y,1.18);
      if(!chest)aim*=.22;
      else if(!los(map,ag.x,ag.y,target.x,target.y,.85))aim*=.65;
      const pHit = Math.max(0.04, Math.min(0.92, aim * distF));
      let toX, toY;
      const hit=rng()<pHit;
      if (hit) {
        const hs = !chest || rng() < (0.07 + Math.max(0, ag.ovr - 60) * 0.006);
        let dmg = Math.round((hs ? HEAD_DMG : BODY_DMG + rng() * 8)*ag.power);
        if(ag.gun==='Operator')dmg=150;
        const absorb=Math.min(target.shield+(target.shieldBonus||0),Math.floor(dmg*.66));
        target.shield+= (target.shieldBonus||0)-absorb;target.shieldBonus=0;dmg-=absorb;
        toX = target.x; toY = target.y;
        if (target.planting) { target.planting = false; target.plantP = 0; if (record && events.length < 5000) events.push({ t: +t.toFixed(2), e: 'plantE', pi: target.i }); }
        // Damage alone does not stop a defuse. Death or voluntarily taking a fight does.
        ag.dmg+=Math.min(dmg,target.hp);target.hp-=dmg;
        target.recentDmg.push({ pid: ag.pid, t: t, dmg: dmg });
        if (target.recentDmg.length > 6) target.recentDmg.shift();
        if (target.hp <= 0) onKill(ag, target, hs, t);
      } else {
        const a = Math.atan2(dy, dx) + (rng() - 0.5) * 0.22;
        const len = Math.max(1, dist + (rng() * 3 - 1));
        const vx=Math.cos(a)*len,vy=Math.sin(a)*len;
        const {at}=map.nav,{z}=map.relief;
        const eye=z[at(ag.x,ag.y)]+1.6;
        const end=eye+(z[at(target.x,target.y)]+1.6-eye)*len/Math.max(.01,dist);
        const stop=trace(map,ag.x,ag.y,ag.x+vx,ag.y+vy,eye,end);
        toX=ag.x+vx*stop;toY=ag.y+vy*stop;
      }
      if (record && events.length < 5000) events.push({ t: +t.toFixed(2), e: 'shot', pi:ag.i, gun:ag.gun, hit, x1:ag.x, y1:ag.y, x2:toX, y2:toY, k: ag.key });
    }
    function reactTime(ag) {
      return Math.max(0.12, 0.27 + (84 - ag.reflex) * 0.012 + ag.reactMod + (rng() - 0.5) * 0.06);
    }

    function flash(en,x,y,t){
      const delta=Math.atan2(y-en.y,x-en.x)-en.ang
      const evade=Math.cos(delta)<0||rng()<Math.max(.03,(en.ovr-65)*.012)
      if(evade)en.ang=Math.atan2(en.y-y,en.x-x)
      en.flashUntil=Math.max(en.flashUntil,t+(evade?.28:FLASH_TIME))
    }
    const maxTicks = 6000;
    for (tick = 0; tick < maxTicks; tick++) {
      time = tick * DT;Passages.update(map,time,agents);

      /* sahte baskın zamanlaması, bölge varlığı ve savunma sıfırlama */
      if (!planted) {
        for (let si2 = 0; si2 < siteIds.length; si2++) {
          const sid = siteIds[si2], zz = map.sites[sid].zone;
          for (let ai2 = 0; ai2 < 5; ai2++) {
            const a2 = agents[ai2]; if (!a2.alive) continue;
            if (a2.x >= zz.x - 2.5 && a2.x <= zz.x + zz.w + 1.5 && a2.y >= zz.y - 2.5 && a2.y <= zz.y + zz.h + 1.5) { presence[sid] = time; break; }
          }
        }
        if (planType !== 'exec' && !fakeGone && time >= fakeLeaveAt) startRotation(time);
        if (planType === 'fake' && !mainGo && time >= fakeLeaveAt - 0.8) mainGo = true;
        if (alert && alertSite && !mainHit && time - presence[alertSite] > 3.0) resetDefense();
      }

      for (let ai = 0; ai < agents.length; ai++) {
        const ag = agents[(ai+(tick%2)*5)%10];
        if (!ag.alive) continue;
        if(Passages.ride(ag,time))continue;
        if(planted&&ag.side==='def'&&!ag.defusing&&time-plantDoneAt>SPIKE_TIME-(halfDefused?DEFUSE_TIME/2:DEFUSE_TIME)&&['Operator','Vandal'].includes(ag.gun)&&!agents.some(a=>a.alive&&a.defusing)){
          const [x,y]=map.spawnD.cells[0]
          setDest(map,ag,{x,y});stepPath(ag,ag.speed,DT);continue
        }
        if(!planted&&ag.side==='atk'&&time<(ag.style==='rush'?.2:.65))continue;
        if(planted&&ag.side==='def'&&ag.role==='controller'&&ag.smokesLeft===2&&Math.hypot(ag.x-spike.x,ag.y-spike.y)<7&&!smokes.some(s=>s.on&&Math.hypot(s.x-spike.x,s.y-spike.y)<s.r)){
          ag.smokesLeft--
          smokes.push({x:spike.x,y:spike.y,r:SMOKE_R,on:true,until:time+SMOKE_TIME,k:ag.key,pi:ag.i})
          if(record)events.push({t:time,e:'smoke',duration:SMOKE_TIME,x:spike.x,y:spike.y,r:SMOKE_R,k:ag.key,pi:ag.i,s:siteId})
        }
        if(ag.pending){setDest(map,ag,ag.pending);ag.pending=null}
        /* en yakın görünür düşman */
        let vis = null, vd = 1e9;
        for (let ej = 0; ej < agents.length; ej++) {
          const e = agents[ej];
          if (!e.alive || e.ride || e.side === ag.side) continue;
          const dx = e.x - ag.x, dy = e.y - ag.y; const d = Math.sqrt(dx * dx + dy * dy);
          if(d>ENGAGE||d>=vd)continue;
          const front=Math.cos(ag.ang)*dx+Math.sin(ag.ang)*dy;
          if(time<ag.flashUntil)continue;
          if(front<.34*d&&d>.48){
            const sound=(e.shotAt!=null&&time-e.shotAt<.65)||(!e.quiet&&e.path.length&&d<5);
            if(sound&&(!ag.heard||ag.heard.until<time||d<ag.heard.d))ag.heard={d,x:e.x,y:e.y,until:time+.42};
            continue
          }
          if (d <= ENGAGE && d < vd && los(map, ag.x, ag.y, e.x, e.y) && !smokeBlocked(smokes, ag.x, ag.y, e.x, e.y)) { vd = d; vis = e; }
        }
        if (vis) {
          if(ag.defusing&&(ag.defuseP>DEFUSE_TIME-.8||time-plantDoneAt+DEFUSE_TIME-ag.defuseP>=SPIKE_TIME-.45)){
            ag.defuseP+=DT;
            if(ag.defuseP>=DEFUSE_TIME){defuser=ag.pid;ag.defuses++;how='defuse';winnerKey=defKey;if(record)events.push({t:time,e:'defuse',p:ag.pid,pi:ag.i});break}
            continue
          }
          if(ag.defusing){
            ag.defusing=false;ag.defuseP=0;ag.baitUntil=time+.8;
            if(record)events.push({t:+time.toFixed(2),e:'defE',pi:ag.i})
          }
          ag.ang=Math.atan2(vis.y-ag.y,vis.x-ag.x);ag.lastSeen={x:vis.x,y:vis.y,t:time};
          Arena.contact(ag,vis,agents,time,record?events:null);
          if(ag.lock){vis.slowUntil=time+5;vis.flashUntil=time+1.8;ag.lock=false}
          if(ag.agent==='Sage'&&!ag.healed){
            const ally=agents.find(x=>x.key===ag.key&&x.alive&&x.hp<65);
            if(ally){ally.hp=Math.min(100,ally.hp+35);ag.healed=true}
          }
          ag.inFight = true;
          interrupt(ag, time);
          if (ag.side === 'def' && !alert) {
            alertAt(ag.assign && ag.assign !== 'mid' ? ag.assign : nearestSiteTo(vis));
          }
          if (ag.target !== vis) {
            ag.target = vis;
            ag.reactUntil = time + reactTime(ag)*(ag.tradeUntil>time?.7:ag.side==='def'&&!planted&&!ag.path.length?.78:1) + (ag.hadTarget ? 0.06 : 0) + (time < ag.flashUntil ? 0.55 : 0);
            ag.hadTarget = true;
          }
          ag.ang = Math.atan2(vis.y - ag.y, vis.x - ag.x);
          /* başlatıcı: düşmanı görünce flash atar (raund başına 1) */
          if (!ag.flashDone && ag.role === 'initiator' && vd < 9.5) {
            ag.flashDone = true;
            const fx = +(ag.x + (vis.x - ag.x) * 0.45).toFixed(2), fy = +(ag.y + (vis.y - ag.y) * 0.45).toFixed(2);
            for (let ej = 0; ej < agents.length; ej++) {
              const en = agents[ej];
              if (!en.alive || en.side === ag.side) continue;
              if (Math.hypot(en.x - fx, en.y - fy) <= 8 && los(map, fx, fy, en.x, en.y)) flash(en,fx,fy,time);
            }
            if (record && events.length < 5000) events.push({ t: +time.toFixed(2), e: 'flash', x: fx, y: fy, r: 8, k: ag.key, pi: ag.i });
          }
          /* sentinel: düşman yaklaşınca tuzağı/telini tetikler (raund başına 1) */
          if (!ag.trapDone && ag.role === 'sentinel' && vd < 7) {
            ag.trapDone = true;
            const tx = +(ag.x + (vis.x - ag.x) * 0.6).toFixed(2), ty = +(ag.y + (vis.y - ag.y) * 0.6).toFixed(2);
            let hits = 0;
            for (let ej = 0; ej < agents.length; ej++) {
              const en = agents[ej];
              if (!en.alive || en.side === ag.side) continue;
              if (Math.hypot(en.x - tx, en.y - ty) > TRAP_R) continue;
              if (!los(map, tx, ty, en.x, en.y)) continue;
              hits++;
              interrupt(en, time);
              en.hp -= TRAP_DMG; ag.dmg += Math.min(TRAP_DMG, 100);
              en.slowUntil = Math.max(en.slowUntil, time + TRAP_SLOW);
              en.recentDmg.push({ pid: ag.pid, t: time, dmg: TRAP_DMG });
              if (en.recentDmg.length > 6) en.recentDmg.shift();
              if (en.hp <= 0) onKill(ag, en, false, time);
            }
            if (record && events.length < 5000) events.push({ t: +time.toFixed(2), e: 'trap', x: tx, y: ty, r: TRAP_R, k: ag.key, pi: ag.i, hit: hits });
          }
          /* duelist: çatışmada mesafe varsa bir kez hızlı atılım yapar */
          if (!ag.dashDone && ag.role === 'duelist' && vd > 4.2) {
            ag.dashDone = true; ag.dashUntil = time + DASH_TIME;
            if (record && events.length < 5000) events.push({ t: +time.toFixed(2), e: 'dash', x: +ag.x.toFixed(2), y: +ag.y.toFixed(2), k: ag.key, pi: ag.i });
          }
          if(!ag.peeked&&vd>5&&!ag.isCarrier&&ag.gun!=='Operator'&&ag.style!=='rush'&&time<ag.reactUntil){
            ag.peeked=true
            const x=ag.x-.23*Math.sin(ag.ang),y=ag.y+.23*Math.cos(ag.ang)
            if(walkLine(map,ag.x,ag.y,x,y)){ag.peek={x:ag.x,y:ag.y};ag.x=x;ag.y=y;continue}
          }
          if(ag.peek){
            if(walkLine(map,ag.x,ag.y,ag.peek.x,ag.peek.y))Object.assign(ag,ag.peek)
            ag.peek=null;continue
          }
          if (time >= ag.reactUntil && time >= ag.cool) {
            fire(ag, vis, time);
            ag.cool = time + (ag.gun==="Operator"?1.35:0)+SHOT_INTERVAL * (0.9 + rng() * 0.25);
          }
          if(ag.gun==='Operator'||ag.style==='antiEco'||ag.planting||ag.side==='def'&&!planted)continue;
          if (time < ag.dashUntil&&!ag.isCarrier) {
            setDest(map, ag, freeCell(map, Math.floor(vis.x), Math.floor(vis.y)));
            stepPath(ag, ag.speed * 1.35 * slowF(ag, time), DT);
          } else if (vd > 6.5) stepPath(ag, ag.speed * 0.55 * slowF(ag, time), DT);
          continue;
        }
        const cue=ag.heard?.until>time?ag.heard:time-ag.lastSeen?.t<1.6?ag.lastSeen:null;
        if(cue&&!ag.defusing&&!ag.planting){
          const angle=Math.atan2(cue.y-ag.y,cue.x-ag.x)-ag.ang;
          ag.ang+=U.clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-.65,.65);
          if(time<ag.heard?.until&&Math.abs(angle)>.65&&!ag.hadTarget){ag.velocity=0;continue}
        }else if(!ag.path.length&&tick%23===ag.i){
          const point=planted?spike:ag.side==='def'?map.spawnA:map.spawnD
          const angle=Math.atan2(point.y-ag.y,point.x-ag.x)
          ag.ang=angle+Math.sin(time*1.2+ag.i)*(ag.gun==='Operator'?.2:.84)
        }
        if(!planted&&!ag.hadTarget&&ag.style!=='rush'&&ag.path.length){
          const fog=smokes.find(s=>s.on&&Math.hypot(s.x-ag.x,s.y-ag.y)>s.r&&smokeBlocked([s],ag.x,ag.y,ag.path[0].x+.5,ag.path[0].y+.5));
          if(fog){if(ag.fog!==fog){ag.fog=fog;ag.hold=time+(ag.style==='antiEco'?2.2:.65)}
            if(time<ag.hold){ag.ang=Math.atan2(fog.y-ag.y,fog.x-ag.x);continue}}
        }
        ag.target = null;
        // An audible defuse prompts a push toward the known plant, even in smoke.
        if(planted&&ag.side==='atk'&&agents.some(d=>d.alive&&d.defusing&&d.defuseP>.32)&&Math.hypot(ag.x-spike.x,ag.y-spike.y)<16){
          setDest(map,ag,freeCell(map,Math.floor(spike.x),Math.floor(spike.y)));
          stepPath(ag,ag.speed*slowF(ag,time),DT);
          continue
        }

        if (ag.side === 'atk') {
          /* kontrolcu: kendi hedef bölgesi alarmdayken ve yakınken duman atar (raund başına 2) */
          const wantSite = (ag.isFaker && !ag.rotating) ? fakeId : siteId;
          if (alert && alertSite && alertSite === wantSite && !planted && ag.role === 'controller' && ag.smokesLeft > 0 && time >= ag.smokeCool) {
            const zs = map.sites[alertSite].zone;
            const ddx = Math.max(zs.x - ag.x, 0, ag.x - (zs.x + zs.w)), ddy = Math.max(zs.y - ag.y, 0, ag.y - (zs.y + zs.h));
            if (ddx + ddy <= 6.5) {
              ag.smokeCool = time + SMOKE_TIME + 4;
              const sid = alertSite;
              const sp = siteSpots[sid][ag.fakerIdx % 2 === 0 ? 2 : 3];
              if(!smokes.some(s=>s.on&&Math.hypot(s.x-sp.x-.5,s.y-sp.y-.5)<SMOKE_R)){
              ag.smokesLeft--;
              smokes.push({ x: sp.x + 0.5, y: sp.y + 0.5, r: SMOKE_R, on: true, until: time + SMOKE_TIME, k: ag.key, pi: ag.i });
              if (record && events.length < 5000) events.push({ t: +time.toFixed(2), e: 'smoke', duration:SMOKE_TIME, x: sp.x + 0.5, y: sp.y + 0.5, r: SMOKE_R, k: ag.key, pi: ag.i, s: sid });
              }
            }
          }
          /* alarm: sahte ekip sadece kendi sahte bölgesini, gerçek ekip (ve dönen sahte ekip) hedef bölgeyi tetikler;
             tetiklemek için doğduğu yerden en az 4 hücre uzaklaşmış olmalı (doğuş anında yanlış alarm olmasın) */
          if (!planted && !ag.planting && (!ag.quiet||ag.hadTarget)&&agents.some(a=>a.alive&&a.side==='def'&&Math.hypot(a.x-ag.x,a.y-ag.y)<5)&&Math.abs(ag.x - ag.spawnX) + Math.abs(ag.y - ag.spawnY) >= 4.0) {
            const z3 = map.sites[wantSite].zone;
            if (ag.x >= z3.x - 2 && ag.x <= z3.x + z3.w + 1 && ag.y >= z3.y - 2 && ag.y <= z3.y + z3.h + 1) alertAt(wantSite);
          }
          /* sahte ekip: bölgeye varınca başlatıcı sahte flash atar (baskı hissi) */
          if (ag.isFaker && !ag.rotating && !ag.flashDone && ag.role === 'initiator' && fakeId) {
            const zf = map.sites[fakeId].zone;
            if (ag.x >= zf.x - 1.5 && ag.x <= zf.x + zf.w + 0.5 && ag.y >= zf.y - 1.5 && ag.y <= zf.y + zf.h + 0.5) {
              ag.flashDone = true;
              const spf = siteSpots[fakeId][(ag.fakerIdx + 1) % 3];
              const fx = +((ag.x + spf.x + 0.5) / 2).toFixed(2), fy = +((ag.y + spf.y + 0.5) / 2).toFixed(2);
              for (let ej = 0; ej < agents.length; ej++) {
                const en = agents[ej];
                if (!en.alive || en.side === ag.side) continue;
                if (Math.hypot(en.x - fx, en.y - fy) <= 8 && los(map, fx, fy, en.x, en.y)) flash(en,fx,fy,time);
              }
              if (record && events.length < 5000) events.push({ t: +time.toFixed(2), e: 'flash', x: fx, y: fy, r: 8, k: ag.key, pi: ag.i, fake: 1 });
            }
          }
          /* staging bittiyse gerçek bölgeye gir */
          if (ag.stageCell && mainGo && ag.destKey === ag.stageKey) {
            ag.stageCell = null;
            setDest(map, ag, siteSpots[siteId][ag.spotIdx]);
          }
          if(!planted&&mainGo&&(!ag.isFaker||ag.rotating)&&!ag.path.length&&tick%12===ag.i&&map.nav.plants[map.nav.at(ag.x,ag.y)]!==siteId){
            ag.destKey=''
            setDest(map,ag,siteSpots[siteId][ag.isCarrier?4:ag.spotIdx%4])
          }
          if (!planted && ag.isCarrier) {
            const cx = Math.floor(ag.x), cy = Math.floor(ag.y);
            if (cx >= 0 && cy >= 0 && cx < map.w && cy < map.h && map.nav.plants[map.nav.at(ag.x,ag.y)]===siteId) {
              if(!ag.tapped&&aliveOf('atk')===1&&time<ROUND_TIME-9&&time-ag.lastSeen?.t<4){
                ag.tapped=true;ag.wait=time+.65;
                if(record)events.push({t:time,e:'plantS',pi:ag.i,fake:true});
              }
              if(ag.wait>time)continue;
              if(ag.wait){ag.wait=0;if(record)events.push({t:time,e:'plantE',pi:ag.i})}
              if (!ag.planting) { ag.planting = true; ag.plantP = 0; if (record && events.length < 5000) events.push({ t: +time.toFixed(2), e: 'plantS', pi: ag.i }); }
              ag.plantP += DT;
              if (ag.plantP >= PLANT_TIME) {
                planted = true; spike = { x: ag.x, y: ag.y }; plantDoneAt = time;
                planter = ag.pid; ag.plants++; ag.planting = false; ag.isCarrier = false;
                ag.spotIdx = 0; setDest(map, ag, siteSpots[siteId][0]);
                alertAt(siteId); assignDefendersToSpike();
                if (record && events.length < 5000) events.push({ t: +time.toFixed(2), e: 'plant', p: ag.pid, s: siteId, pi: ag.i });
              }
              continue;
            } else ag.planting = false;
          }
          stepPath(ag, ag.speed * slowF(ag, time), DT);
        } else {
          if (planted) {
            /* en yakın defansçı spike'a gidip defuse eder */
            let near = null, nd = 1e9;
            for (let k = 0; k < agents.length; k++) {
              const a = agents[k]; if (!a.alive || a.side !== 'def') continue;
              const d = Math.hypot(a.x - spike.x, a.y - spike.y);
              if(a.ride||a.baitUntil>time)continue;
              if(a.defusing){near=a;break}
              const cost=d+(walkLine(map,a.x,a.y,spike.x,spike.y)?0:4);
              if(cost<nd){nd=cost;near=a}
            }
            if (near === ag) {
              setDest(map, ag, freeCell(map, Math.floor(spike.x), Math.floor(spike.y)));
              if (!ag.defusing && Math.hypot(ag.x - spike.x, ag.y - spike.y) < 1.05 && walkLine(map,ag.x,ag.y,spike.x,spike.y)) {
                ag.defusing = true; ag.defuseP = halfDefused?DEFUSE_TIME/2:0;
                if (record && events.length < 5000) events.push({ t: +time.toFixed(2), e: 'defS', pi: ag.i });
              }
            }
            if(ag.defusing&&(near!==ag||Math.hypot(ag.x-spike.x,ag.y-spike.y)>1.1||!walkLine(map,ag.x,ag.y,spike.x,spike.y))){
              ag.defusing=false;ag.defuseP=0;
              if(record)events.push({t:+time.toFixed(2),e:'defE',pi:ag.i})
            }
            if (ag.defusing) {
              ag.defuseP += DT;
              if(ag.defuseP>=DEFUSE_TIME/2)halfDefused=true;
              if(!halfDefused&&!ag.baited&&ag.defuseP>.4&&aliveOf('atk')&&time-plantDoneAt<SPIKE_TIME-DEFUSE_TIME-6&&ag.lastSeen&&time-ag.lastSeen.t<5){
                ag.baited=true;ag.baitUntil=time+1;interrupt(ag,time);continue
              }
              if (ag.defuseP >= DEFUSE_TIME) {
                defuser = ag.pid; ag.defuses++; how = 'defuse'; winnerKey = defKey;
                if (record && events.length < 5000) events.push({ t: +time.toFixed(2), e: 'defuse', p: ag.pid, pi: ag.i });
                break;
              }
              continue;
            }
            stepPath(ag, ag.speed * slowF(ag, time), DT);
          } else {
            if (alert && ag.destKey === '') placeDef(ag, alertSite, ag.spotIdx);
            stepPath(ag, ag.speed * slowF(ag, time), DT);
          }
        }
      }
      /* aynı takım arkadaşları birbirinin içine girmesin (hücre içinde hafif ayrışma) */
      for (let a = 0; a < agents.length; a++) {
        const A = agents[a]; if (!A.alive||A.ride) continue;
        for (let b = a + 1; b < agents.length; b++) {
          const B = agents[b]; if (!B.alive || B.ride) continue;
          let dx = B.x - A.x, dy = B.y - A.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d >= 0.66) continue;
          if (d < 0.001) { dx = 0.001 * (b - a); dy = 0.001; d = Math.sqrt(dx * dx + dy * dy); }
          const push = Math.min(.11,(0.66 - d) * .43), ux = dx / d, uy = dy / d;
          const ax = A.x - ux * push, ay = A.y - uy * push, bx = B.x + ux * push, by = B.y + uy * push;
          if (!A.planting&&!A.defusing&&walkLine(map,A.x,A.y,ax,ay)) { A.x = ax; A.y = ay; }
          if (!B.planting&&!B.defusing&&walkLine(map,B.x,B.y,bx,by)) { B.x = bx; B.y = by; }
        }
      }
      /* süresi dolan dumanlar */
      for (let si = 0; si < smokes.length; si++) {
        const sm = smokes[si];
        if (sm.on && time >= sm.until) {
          sm.on = false;
          if (record && events.length < 5000) events.push({ t: +time.toFixed(2), e: 'smokeEnd', x: sm.x, y: sm.y, r: sm.r });
        }
      }
      if (winnerKey) break;

      /* süre / spike / tur bitiş kontrolleri */
      if (planted && time - plantDoneAt >= SPIKE_TIME) { winnerKey = atkKey; how = 'spike'; break; }
      if (!planted && time >= ROUND_TIME) { winnerKey = defKey; how = 'time'; break; }
      const aliveA = aliveOf('atk'), aliveD = aliveOf('def');
      if(aliveA===1&&aliveD&&prevAliveA>1)agents.find(a=>a.alive&&a.side==='atk').attempt=true;
      if(aliveD===1&&aliveA&&prevAliveD>1)agents.find(a=>a.alive&&a.side==='def').attempt=true;
      if (aliveA === 1 && prevAliveA > 1) lastStandLeft[atkKey] = aliveD;
      if (aliveD === 1 && prevAliveD > 1) lastStandLeft[defKey] = aliveA;
      prevAliveA = aliveA; prevAliveD = aliveD;
      if (aliveD === 0) { winnerKey = atkKey; how = 'elim'; break; }
      if (!planted && aliveA === 0) { winnerKey = defKey; how = 'elim'; break; }

      /* alarm: süre ilerlediyse ve temas yoksa saldırganların bölgesine dön */
      if (!alert && !planted && time > 21) {
        const heard=agents.find(a=>a.alive&&a.side==='def'&&a.heard?.until>time);
        if(heard)alertAt(nearestSiteTo(heard.heard));
      }
      /* kayıt: kare */
      if (record && frames.length < 3200) {
        let dead = 0;
        const flat = [+time.toFixed(2), 0];
        for (let k = 0; k < agents.length; k++) {
          if (!agents[k].alive) dead |= (1 << k);
          flat.push(agents[k].x,agents[k].y);
        }
        for (let k = 0; k < agents.length; k++) flat.push(agents[k].alive ? Math.max(0, Math.round(agents[k].hp)) : 0);
        for(const a of agents)flat.push(a.ang);
        flat[1] = dead;
        frames.push(flat);
      }
    }
    if (winnerKey) {
      const winSide = winnerKey === atkKey ? 'atk' : 'def';
      const alive = agents.filter(function (a) { return a.alive && a.side === winSide; });
      if (alive.length === 1&&lastStandLeft[winnerKey]>0) {
        alive[0].clutch++;
        cl = { pid: alive[0].pid, left: Math.max(1, Math.min(4, lastStandLeft[winnerKey] || 1)) };
      }
    }
    if (!winnerKey) { winnerKey = defKey; how = 'time'; }
    if (record && frames.length) {
      const last = frames[frames.length - 1];
      if (last[0] < time) {
        let dead = 0; const flat = [+time.toFixed(2), 0];
        for (let k = 0; k < agents.length; k++) { if (!agents[k].alive) dead |= (1 << k); flat.push(agents[k].x,agents[k].y); }
        for (let k = 0; k < agents.length; k++) flat.push(agents[k].alive ? Math.max(0, Math.round(agents[k].hp)) : 0);
        for(const a of agents)flat.push(a.ang);flat[1] = dead; frames.push(flat);
      }
    }
    const stats = agents.map(function (ag) {
      return { pid: ag.pid, team: ag.key, attempt:!!ag.attempt, k: ag.k, d: ag.d, a: ag.a, fk: ag.fk, fd: ag.fd, clutch: ag.clutch, plants: ag.plants, defuses: ag.defuses, dmg: ag.dmg, hsKills: ag.hsKills };
    });
    return {
      winnerKey: winnerKey, how: how, fk: fk, cl: cl, planter: planter, defuser: defuser, stats: stats,
      frames: frames, events: events, dur: time, atkKey: atkKey, defKey: defKey, siteId: siteId, atkPids: atkLine.map(function (p) { return p.id; }), defPids: defLine.map(function (p) { return p.id; })
    };
  }

  /* Tek harita: seri boyunca round round */
  function simMap(o) {
    const map = MAPS[o.mapName];
    const rng = U.rng(o.seed >>> 0);
    let sa = 0, sb = 0, round = 0;
    const rounds = [], replay = [];
    const totals = {};
    function T(pid) {
      if (!totals[pid]) totals[pid] = { pid: pid, k: 0, d: 0, a: 0, fk: 0, fd: 0, clutch: 0, plants: 0, defuses: 0, dmg: 0, hsKills: 0 };
      return totals[pid];
    }
    o.bank={};
    const firstAtk = rng() < 0.5 ? 'A' : 'B';
    while (true) {
      if ((sa >= 13 || sb >= 13) && Math.abs(sa - sb) >= 2) break;
      let atkKey;
      if (round < 12) atkKey = firstAtk;
      else if (round >= 24) atkKey = ((round - 24) % 2 === 0) ? firstAtk : (firstAtk === 'A' ? 'B' : 'A');
      else atkKey = firstAtk === 'A' ? 'B' : 'A';
      const defKey = atkKey === 'A' ? 'B' : 'A';
      const atkLine = atkKey === 'A' ? o.lineA : o.lineB;
      const defLine = atkKey === 'A' ? o.lineB : o.lineA;
      const gear=Arena.equip(o,round);
      const rr = runRound(map, o, rng, atkLine, defLine, atkKey, defKey, !!o.record);
      Arena.settle(o.bank,rr);
      if (rr.winnerKey === 'A') sa++; else sb++;
      rounds.push({
        w: rr.winnerKey, how: rr.how, sc: [sa, sb], fk: rr.fk, cl: rr.cl, planter: rr.planter, defuser: rr.defuser,
        t: Math.round(rr.dur * 10) / 10, site: rr.siteId, atk: rr.atkKey
      });
      rr.stats.forEach(function (s) {
        const t = T(s.pid);
        t.k += s.k; t.d += s.d; t.a += s.a; t.fk += s.fk; t.fd += s.fd; t.clutch += s.clutch; t.plants += s.plants; t.defuses += s.defuses; t.dmg += s.dmg; t.hsKills += s.hsKills;
      });
      if (o.record) {
        replay.push({
          gear, stats:rr.stats, frames: rr.frames, events: rr.events, dur: Math.round(rr.dur * 100) / 100,
          atkKey: rr.atkKey, defKey: rr.defKey, site: rr.siteId, atkPids: rr.atkPids, defPids: rr.defPids,
          how: rr.how, w: rr.winnerKey, cl: rr.cl, fk: rr.fk, planter: rr.planter, defuser: rr.defuser
        });
      }
      round++;
      if (round > 80) break;
    }
    const totalRounds = Math.max(1, sa + sb);
    const stats = {};
    const lineAll = [o.teamA && o.lineA ? o.lineA : o.lineA, o.lineB];
    const allP = {};
    o.lineA.forEach(function (p) { allP[p.id] = p; });
    o.lineB.forEach(function (p) { allP[p.id] = p; });
    for (const pid in totals) {
      const t = totals[pid]; const p = allP[pid]; if (!p) continue;
      const won = (o.lineA.some(function (q) { return q.id === pid; }) && sa > sb) || (o.lineB.some(function (q) { return q.id === pid; }) && sb > sa);
      const acs = Math.round((t.k * 235 + t.a * 60 + t.fk * 25 + t.plants * 18 + t.defuses * 28) / totalRounds);
      const adr = Math.round(t.dmg / totalRounds);
      let rating = (t.k * 1.0 + t.a * 0.32 + t.fk * 0.12 - t.d * 0.62) / totalRounds + 0.72 + (won ? 0.05 : 0);
      rating = Math.round(U.clamp(rating, 0.2, 2.2) * 100) / 100;
      stats[pid] = {
        pid: pid, k: t.k, d: t.d, a: t.a, fk: t.fk, fd: t.fd, clutch: t.clutch, plants: t.plants, defuses: t.defuses,
        acs: acs, adr: adr, rating: rating, hs: t.k ? Math.round(t.hsKills / t.k * 100) : 0
      };
    }
    /* hiç istatistiği olmayan (oynamayan) yok; olsa da atla */
    return { map: o.mapName, sa: sa, sb: sb, winner: sa > sb ? 'A' : 'B', rounds: rounds, stats: stats, replay: o.record ? replay : null };
  }

  return { walkLine, smokeBlocked, trace, findRoute, simMap: simMap, los: los, bfs: bfs };
})();
if (typeof module !== 'undefined') module.exports = Spatial;
