/* Prosedürel görsel sanat (SVG): takım armaları, rol portreleri, harita illüstrasyonları */
const Art = (function () {
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function url(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/\s{2,}/g, ' ').trim()); }
  function rgb(hex) { let h = String(hex || '#ff4655').replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; const n = parseInt(h, 16); return isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [255, 70, 85]; }
  function shade(hex, f) { const c = rgb(hex); const t = f < 0 ? 0 : 255, p = Math.abs(f); return 'rgb(' + c.map(function (v) { return Math.round(v + (t - v) * p); }).join(',') + ')'; }
  function rgba(hex, a) { return 'rgba(' + rgb(hex).join(',') + ',' + a + ')'; }

  /* ================= Gerçek oyun görselleri (Riot / valorant-api.com) ================= */
  const REAL_MAPS = {
    Ascent: 'assets/maps/ascent.jpg', Bind: 'assets/maps/bind.jpg', Haven: 'assets/maps/haven.jpg', Split: 'assets/maps/split.jpg',
    Lotus: 'assets/maps/lotus.jpg', Sunset: 'assets/maps/sunset.jpg', Icebox: 'assets/maps/icebox.jpg', Breeze: 'assets/maps/breeze.jpg',
    Abyss: 'assets/maps/abyss.jpg', Pearl: 'assets/maps/pearl.jpg', Fracture: 'assets/maps/fracture.jpg'
  };
  const REAL_AGENTS = {
    Jett: 'assets/agents/jett.png', Raze: 'assets/agents/raze.png', Reyna: 'assets/agents/reyna.png', Neon: 'assets/agents/neon.png',
    Iso: 'assets/agents/iso.png', Waylay: 'assets/agents/waylay.png', Phoenix: 'assets/agents/phoenix.png', Yoru: 'assets/agents/yoru.png',
    Sova: 'assets/agents/sova.png', Breach: 'assets/agents/breach.png', Skye: 'assets/agents/skye.png', 'KAY/O': 'assets/agents/kayo.png',
    Fade: 'assets/agents/fade.png', Gekko: 'assets/agents/gekko.png', Tejo: 'assets/agents/tejo.png',
    Omen: 'assets/agents/omen.png', Brimstone: 'assets/agents/brimstone.png', Viper: 'assets/agents/viper.png', Astra: 'assets/agents/astra.png',
    Harbor: 'assets/agents/harbor.png', Clove: 'assets/agents/clove.png',
    Cypher: 'assets/agents/cypher.png', Killjoy: 'assets/agents/killjoy.png', Sage: 'assets/agents/sage.png', Chamber: 'assets/agents/chamber.png',
    Deadlock: 'assets/agents/deadlock.png', Vyse: 'assets/agents/vyse.png'
  };
  function agentIcon(name) { return REAL_AGENTS[name] || null; }
  function agentImg(name, cls) {
    const src = REAL_AGENTS[name]; if (!src) return '';
    return '<img class="av agent-av ' + (cls || '') + '" src="' + src + '" alt="' + esc(name) + '" title="' + esc(name) + '" loading="lazy" draggable="false">';
  }

  /* ================= Takım armaları ================= */
  const SHAPES = [
    'M32 3 L58 11 V33 C58 47 46 56 32 61 C18 56 6 47 6 33 V11 Z',
    'M32 2 L60 17 V47 L32 62 L4 47 V17 Z',
    'M8 5 H56 L60 39 L32 62 L4 39 Z',
    'M32 2 C46 8 57 12 59 20 V32 C57 46 45 57 32 62 C19 57 7 46 5 32 V20 C7 12 18 8 32 2 Z'
  ];
  const GLYPHS = [
    '<path d="M32 4 L38 21 L56 22 L42 33 L47 51 L32 41 L17 51 L22 33 L8 22 L26 21 Z"/>',
    '<path d="M37 2 L19 30 H30 L24 54 L45 24 H33 Z"/>',
    '<path d="M15 48 L18 20 L27 33 L32 14 L37 33 L46 20 L49 48 Z"/>',
    '<path d="M6 44 C17 22 34 12 58 9 C47 18 41 26 38 44 Z"/><path d="M21 48 C29 35 40 29 55 27 C46 33 42 40 40 48 Z" opacity=".78"/>',
    '<path d="M32 4 L51 26 L32 52 L13 26 Z"/><path d="M32 16 L41 26 L32 40 L23 26 Z" fill="rgba(0,0,0,.4)"/>',
    '<path d="M32 3 C41 16 48 24 45 37 C42 46 36 51 32 54 C28 51 22 46 19 37 C16 24 23 16 32 3 Z"/><path d="M32 24 C36 31 38 37 32 46 C26 37 28 31 32 24 Z" fill="rgba(0,0,0,.35)"/>',
    '<circle cx="32" cy="29" r="17"/><circle cx="32" cy="29" r="9" fill="rgba(0,0,0,.45)"/><rect x="29" y="4" width="6" height="10" rx="2"/>',
    '<path d="M9 32 L26 11 H38 L55 32 L38 49 H26 Z"/><circle cx="32" cy="30" r="7" fill="rgba(0,0,0,.45)"/>'
  ];
  function crest(t, big) {
    if (!t) return '';
    const h = t.custom&&t.emblem?U.hash('club-emblem-'+t.emblem):U.hash(String(t.id || t.tag || 'x'));
    const base = t.color || '#ff4655';
    const shape = SHAPES[h % SHAPES.length];
    const glyph = GLYPHS[((h >>> 3) % GLYPHS.length)] || GLYPHS[0];
    const gid = 'cg' + (h % 99991);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shade(base, 0.3) + '"/><stop offset="1" stop-color="' + shade(base, -0.5) + '"/></linearGradient></defs>' +
      '<path d="' + shape + '" fill="rgba(4,8,13,.9)" transform="translate(32 33) scale(1.07) translate(-32 -32)"/>' +
      '<path d="' + shape + '" fill="url(#' + gid + ')" stroke="' + shade(base, 0.55) + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<g transform="translate(32 26) scale(0.6) translate(-32 -28)" fill="rgba(255,255,255,.94)">' + glyph + '</g>' +
      '<text x="32" y="56" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-style="italic" font-size="14.5" fill="#fff" stroke="rgba(0,0,0,.65)" stroke-width="2.6" paint-order="stroke">' + esc(t.tag) + '</text>' +
      '</svg>';
    return '<span class="crest' + (big ? ' big' : '') + '" title="' + esc(t.name) + '">' + svg + (t.custom?'':profileImage(t.id,'badge-art')) + '</span>';
  }

  /* ================= Rol portreleri ================= */
  const ROLE_STYLE = {
    duelist: { acc: '#ff5a4e', bg: '#3d1218' },
    initiator: { acc: '#ffb02e', bg: '#3d2a0c' },
    controller: { acc: '#a678ff', bg: '#26163f' },
    sentinel: { acc: '#2fd6b0', bg: '#0c352c' },
    flex: { acc: '#5aa9ff', bg: '#10294d' }
  };
  const SKINS = ['#f2c9a4', '#e0a87e', '#bb8058', '#8f5c3d', '#f6d9bf'];
  const HAIRS = ['#16161d', '#2f2118', '#6b3a1e', '#d9d2c7', '#ff5a4e', '#4fd0ff', '#f5c04a', '#8a5cff'];
  const avCache = {};
  function roleAvatar(role, seed) {
    role = ROLE_STYLE[role] ? role : 'flex';
    const v = U.hash(String(seed || 'x') + '|av') % 6;
    const key = role + v;
    if (avCache[key]) return avCache[key];
    const st = ROLE_STYLE[role];
    const r = U.rng(U.hash(key + '|r'));
    const skin = SKINS[Math.floor(r() * SKINS.length)];
    const hair = HAIRS[Math.floor(r() * HAIRS.length)];
    const jacket = r() < 0.55 ? st.acc : '#232d3c';
    const skinD = shade(skin, -0.3);
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">' +
      '<defs>' +
      '<radialGradient id="b" cx="50%" cy="34%" r="78%"><stop offset="0" stop-color="' + st.bg + '"/><stop offset="1" stop-color="#080d14"/></radialGradient>' +
      '<radialGradient id="v" cx="50%" cy="42%" r="72%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.6"/></radialGradient>' +
      '<linearGradient id="j" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shade(jacket, 0.12) + '"/><stop offset="1" stop-color="' + shade(jacket, -0.5) + '"/></linearGradient>' +
      '</defs>' +
      '<rect width="96" height="96" fill="url(#b)"/>' +
      '<path d="M-12 96 L40 0 H56 L4 96 Z" fill="rgba(255,255,255,.035)"/>' +
      '<path d="M140 96 L88 0 H72 L124 96 Z" fill="rgba(255,255,255,.03)"/>' +
      '<circle cx="48" cy="40" r="34" fill="none" stroke="' + st.acc + '" stroke-opacity=".14" stroke-width="10"/>' +
      /* omuzlar */
      '<path d="M4 96 C8 76 27 67 48 67 C69 67 88 76 92 96 Z" fill="url(#j)"/>' +
      '<path d="M48 67 L48 96" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>' +
      /* boyun */
      '<rect x="41" y="53" width="14" height="17" rx="6" fill="' + skinD + '"/>' +
      '<ellipse cx="48" cy="42" rx="16.5" ry="19.5" fill="' + skin + '"/>' +
      '<path d="M31 44 C31 54 39 61.5 48 61.5 C57 61.5 65 54 65 44 L65 42 C64 52 57 58 48 58 C39 58 32 52 31 42 Z" fill="rgba(0,0,0,.12)"/>';
    if (role === 'duelist') {
      s += '<path d="M30 37 L26 17 L35 26 L40 11 L46 24 L53 9 L57 25 L66 15 L66 37 C60 28 37 28 30 37 Z" fill="' + hair + '"/>' +
        '<rect x="32" y="36" width="32" height="9.5" rx="4.5" fill="#0c1219"/><rect x="35" y="38.2" width="26" height="3.2" rx="1.6" fill="' + st.acc + '"/>' +
        '<path d="M22 82 L34 68 L42 84 Z" fill="' + shade(jacket, -0.42) + '"/><path d="M74 82 L62 68 L54 84 Z" fill="' + shade(jacket, -0.42) + '"/>' +
        '<circle cx="48" cy="86" r="4.5" fill="' + st.acc + '"/><path d="M48 82.5 L49.6 85.2 L52.4 85.4 L50.2 87.2 L51 90 L48 88.3 L45 90 L45.8 87.2 L43.6 85.4 L46.4 85.2 Z" fill="#0c1219"/>';
    } else if (role === 'initiator') {
      s += '<path d="M31 37 C30 21 41 15 50 16 C61 17 66 25 65 37 C60 28 40 26 31 37 Z" fill="' + hair + '"/>' +
        '<path d="M27 41 C25 22 39 11 48 11 C58 11 71 22 69 41" fill="none" stroke="#18222f" stroke-width="4.2" stroke-linecap="round"/>' +
        '<path d="M67 44 C71 51 67 57 59 57" fill="none" stroke="#18222f" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="57" r="2.6" fill="' + st.acc + '"/>' +
        '<circle cx="40" cy="41.5" r="6.8" fill="#0c1219" stroke="' + st.acc + '" stroke-width="2.4"/><circle cx="56" cy="41.5" r="6.8" fill="#0c1219" stroke="' + st.acc + '" stroke-width="2.4"/>' +
        '<circle cx="40" cy="41.5" r="2.8" fill="' + st.acc + '" opacity=".75"/><circle cx="56" cy="41.5" r="2.8" fill="' + st.acc + '" opacity=".75"/><rect x="46" y="39.5" width="4" height="4" fill="#18222f"/>' +
        '<path d="M24 79 C34 73 62 73 72 79" fill="none" stroke="' + st.acc + '" stroke-width="3" opacity=".8"/><rect x="43" y="76" width="10" height="8" rx="2" fill="#0c1219" stroke="' + st.acc + '" stroke-width="1.4"/>';
    } else if (role === 'controller') {
      s += '<path d="M20 68 C16 36 29 9 48 9 C67 9 80 36 76 68 L64 68 C69 49 62 30 48 30 C34 30 27 49 32 68 Z" fill="' + shade(st.acc, -0.58) + '"/>' +
        '<path d="M20 68 C16 36 29 9 48 9 C67 9 80 36 76 68" fill="none" stroke="' + shade(st.acc, -0.25) + '" stroke-width="2" opacity=".7"/>' +
        '<path d="M35 31 C39 27 57 27 61 31 L59 38 C54 35 42 35 37 38 Z" fill="' + shade(st.acc, -0.3) + '"/>' +
        '<path d="M35 44 H61 C61 55 55 62 48 62 C41 62 35 55 35 44 Z" fill="#141a25"/>' +
        '<path d="M40 51 H56 M42 55.5 H54" stroke="' + st.acc + '" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>' +
        '<circle cx="24" cy="72" r="3" fill="' + st.acc + '" opacity=".5"/><circle cx="72" cy="72" r="3" fill="' + st.acc + '" opacity=".5"/>';
    } else if (role === 'sentinel') {
      s += '<path d="M28 43 C28 24 37 13 48 13 C59 13 68 24 68 43 Z" fill="' + shade(st.acc, -0.4) + '"/>' +
        '<path d="M28 43 C28 24 37 13 48 13 C59 13 68 24 68 43" fill="none" stroke="' + shade(st.acc, 0.35) + '" stroke-width="2" opacity=".8"/>' +
        '<rect x="32" y="36" width="32" height="9" rx="4.5" fill="#0a1017"/><rect x="36" y="38.6" width="24" height="3" rx="1.5" fill="' + st.acc + '"/>' +
        '<path d="M36 50 C38 58 44 62 48 62 C52 62 58 58 60 50 L55 50 C53 55 51 56 48 56 C45 56 43 55 41 50 Z" fill="' + shade(st.acc, -0.5) + '"/>' +
        '<path d="M12 86 L24 72 L33 86 L28 96 H10 Z" fill="' + st.acc + '" opacity=".8"/><path d="M84 86 L72 72 L63 86 L68 96 H86 Z" fill="' + st.acc + '" opacity=".8"/>' +
        '<rect x="44" y="78" width="8" height="8" rx="1.5" fill="#0a1017" stroke="' + st.acc + '" stroke-width="1.4"/>';
    } else {
      s += '<path d="M31 39 C29 20 40 12 49 13 C61 14 67 24 65 40 C62 30 55 25 46 26 C38 27 34 31 31 39 Z" fill="' + hair + '"/>' +
        '<path d="M44 26 C50 30 55 35 57 41 L49 36 Z" fill="' + hair + '"/>' +
        '<circle cx="65.5" cy="42" r="4.6" fill="#0c1219" stroke="' + st.acc + '" stroke-width="2"/><circle cx="65.5" cy="42" r="1.6" fill="' + st.acc + '"/>' +
        '<path d="M26 75 C34 68 62 68 70 75 L76 88 L66 96 H30 L20 88 Z" fill="' + shade(jacket, -0.44) + '"/>' +
        '<path d="M48 72 L48 96" stroke="' + st.acc + '" stroke-width="2" opacity=".85"/><circle cx="48" cy="80" r="2.4" fill="' + st.acc + '"/>';
    }
    s += '<rect width="96" height="96" fill="url(#v)"/><rect x="0" y="92" width="96" height="4" fill="' + st.acc + '"/></svg>';
    avCache[key] = url(s);
    return avCache[key];
  }
  function avatarImg(role, seed, cls) {
    return '<img class="av ' + (cls || '') + '" src="' + roleAvatar(role, seed) + '" alt="" loading="lazy">';
  }

  /* ================= Harita illüstrasyonları ================= */
  const MAP_ART = {
    Ascent: { sky: ['#241438', '#f08a4b'], orb: '#ffd38a', orbPos: [0.72, 0.44], orbR: 30, ground: '#2a1f33', far: '#3a2846', mid: '#1e1528', acc: '#ffb26b', motif: 'arches' },
    Bind: { sky: ['#3a2210', '#f4b45e'], orb: '#ffe3ab', orbPos: [0.22, 0.42], orbR: 32, ground: '#3b2a19', far: '#5e3d20', mid: '#2b1e11', acc: '#ffc76b', motif: 'bazaar' },
    Haven: { sky: ['#0d3a3a', '#8fd6a8'], orb: '#e2ffe9', orbPos: [0.78, 0.34], orbR: 26, ground: '#15332b', far: '#245246', mid: '#102520', acc: '#7ee0b0', motif: 'temple' },
    Split: { sky: ['#120a30', '#6b3fd4'], orb: '#ff7ad9', orbPos: [0.68, 0.34], orbR: 28, ground: '#14102b', far: '#2b1e60', mid: '#0e0a20', acc: '#ff5ac8', motif: 'neon' },
    Lotus: { sky: ['#2a1033', '#e88ab0'], orb: '#ffe3ef', orbPos: [0.25, 0.35], orbR: 28, ground: '#2a1a2b', far: '#4c2b4a', mid: '#1e1120', acc: '#ff9ec4', motif: 'lotus' },
    Sunset: { sky: ['#2a0f22', '#ff8a3d'], orb: '#ffe680', orbPos: [0.6, 0.46], orbR: 38, ground: '#2c1a23', far: '#522636', mid: '#1f131c', acc: '#ffb15a', motif: 'palm' },
    Icebox: { sky: ['#0a2340', '#8fd0ff'], orb: '#e8f7ff', orbPos: [0.3, 0.3], orbR: 24, ground: '#0f2a40', far: '#32608a', mid: '#0c1d30', acc: '#a8e4ff', motif: 'ice' },
    Breeze: { sky: ['#0d2d4a', '#57d6c9'], orb: '#fff2b8', orbPos: [0.75, 0.32], orbR: 32, ground: '#11373c', far: '#206060', mid: '#0c2529', acc: '#6fe8d8', motif: 'sea' },
    Abyss: { sky: ['#03101c', '#1c6f8a'], orb: '#7ff0ff', orbPos: [0.5, 0.3], orbR: 26, ground: '#071622', far: '#0e3a4e', mid: '#05111b', acc: '#4fd8f0', motif: 'cliff' },
    Pearl: { sky: ['#091e31', '#63b8d8'], orb: '#dff6ff', orbPos: [0.5, 0.33], orbR: 30, ground: '#0d2536', far: '#1f4f6b', mid: '#091a28', acc: '#8fe0f5', motif: 'dome' },
    Fracture: { sky: ['#2a1a0f', '#d4b25a'], orb: '#fff0a8', orbPos: [0.5, 0.4], orbR: 30, ground: '#2b2218', far: '#4e3d25', mid: '#1c1610', acc: '#ffd76b', motif: 'split' }
  };
  function motif(t, r, W, H, GY) {
    const a = t.acc, m = t.mid, mid2 = shade(t.mid, 0.14);
    let s = '';
    if (t.motif === 'arches') {
      [[96, 56], [268, 74], [452, 60]].forEach(function (p, i) {
        const x = p[0], w = p[1], h = w * 1.15;
        s += '<path d="M' + x + ' ' + (GY + 26) + ' V' + (GY - h * 0.45) + ' A' + (w / 2) + ' ' + (w / 2) + ' 0 0 1 ' + (x + w) + ' ' + (GY - h * 0.45) + ' V' + (GY + 26) + ' Z" fill="' + m + '" opacity=".92"/>' +
          '<path d="M' + (x + 8) + ' ' + (GY + 26) + ' V' + (GY - h * 0.42) + ' A' + (w / 2 - 8) + ' ' + (w / 2 - 8) + ' 0 0 1 ' + (x + w - 8) + ' ' + (GY - h * 0.42) + ' V' + (GY + 26) + ' Z" fill="' + t.ground + '"/>' +
          '<path d="M' + x + ' ' + (GY - h * 0.45) + ' A' + (w / 2) + ' ' + (w / 2) + ' 0 0 1 ' + (x + w) + ' ' + (GY - h * 0.45) + '" fill="none" stroke="' + a + '" stroke-opacity=".55" stroke-width="2"/>' +
          '<circle cx="' + (x + w / 2) + '" cy="' + (GY - h * 0.5) + '" r="4" fill="' + a + '" opacity=".85"/>';
      });
    } else if (t.motif === 'neon') {
      for (let i = 0; i < 10; i++) {
        const x = 30 + i * 62 + Math.floor(r() * 16), y = GY - 60 - Math.floor(r() * 70), h = 22 + Math.floor(r() * 36);
        const c = i % 3 === 0 ? '#5ae0ff' : i % 3 === 1 ? '#ff5ac8' : a;
        s += '<rect x="' + (x - 4) + '" y="' + (y - 4) + '" width="15" height="' + (h + 8) + '" fill="' + c + '" opacity=".18" rx="6"/>' +
          '<rect x="' + x + '" y="' + y + '" width="7" height="' + h + '" rx="3" fill="' + c + '" opacity=".9"/>';
      }
      s += '<path d="M0 ' + (GY + 22) + ' H' + W + '" stroke="' + a + '" stroke-opacity=".35" stroke-width="2"/><path d="M0 ' + (GY + 32) + ' H' + W + '" stroke="#5ae0ff" stroke-opacity=".25" stroke-width="2"/>';
    } else if (t.motif === 'temple') {
      for (let i = 0; i < 3; i++) {
        const cx = 320, base = GY - 26 - i * 34, half = 128 - i * 34;
        s += '<rect x="' + (cx - half * 0.66) + '" y="' + (base - 26) + '" width="' + (half * 1.32) + '" height="26" fill="' + m + '"/>' +
          '<path d="M' + (cx - half) + ' ' + (base - 26) + ' L' + cx + ' ' + (base - 56) + ' L' + (cx + half) + ' ' + (base - 26) + ' Z" fill="' + mid2 + '"/>' +
          '<path d="M' + (cx - half) + ' ' + (base - 26) + ' L' + cx + ' ' + (base - 56) + ' L' + (cx + half) + ' ' + (base - 26) + '" fill="none" stroke="' + a + '" stroke-opacity=".6" stroke-width="2"/>';
      }
      [[180, 40], [460, 46], [120, 48], [540, 44]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + a + '" opacity=".8"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="' + a + '" opacity=".16"/>'; });
    } else if (t.motif === 'lotus') {
      s += '<ellipse cx="320" cy="' + (GY + 46) + '" rx="240" ry="34" fill="' + a + '" opacity=".14"/>';
      for (let i = 0; i < 9; i++) {
        const ang = -80 + i * 20;
        s += '<ellipse cx="320" cy="' + (GY + 38) + '" rx="13" ry="34" fill="' + (i % 2 ? '#ffc0d8' : a) + '" opacity=".72" transform="rotate(' + ang + ' 320 ' + (GY + 46) + ')"/>';
      }
      s += '<ellipse cx="320" cy="' + (GY + 44) + '" rx="15" ry="11" fill="#ffe08a"/>';
      [[130, 150, 34], [520, 170, 40], [70, 190, 26]].forEach(function (p) { s += '<path d="M' + p[0] + ' ' + (GY + 30) + ' Q' + (p[0] + 6) + ' ' + (GY - p[2]) + ' ' + p[0] + ' ' + (GY - p[2]) + '" fill="none" stroke="' + m + '" stroke-width="4"/><ellipse cx="' + p[0] + '" cy="' + (GY - p[2]) + '" rx="24" ry="8" fill="' + a + '" opacity=".55"/>'; });
    } else if (t.motif === 'palm') {
      [[86, 1], [556, 0.85], [616, 0.65]].forEach(function (p) {
        const x = p[0], k = p[1], top = GY - 130 * k;
        s += '<path d="M' + x + ' ' + (GY + 34) + ' Q' + (x - 14 * k) + ' ' + (GY - 40 * k) + ' ' + (x + 4) + ' ' + top + '" fill="none" stroke="' + m + '" stroke-width="' + (7 * k) + '" stroke-linecap="round"/>';
        for (let j = 0; j < 6; j++) {
          const ang = -160 + j * 28;
          s += '<path d="M' + (x + 4) + ' ' + top + ' q' + (30 * k * Math.cos(ang * Math.PI / 180)) + ' ' + (-22 * k) + ' ' + (58 * k * Math.cos(ang * Math.PI / 180)) + ' ' + (16 * k) + '" fill="none" stroke="' + m + '" stroke-width="' + (5 * k) + '" stroke-linecap="round"/>';
        }
      });
      s += '<path d="M0 ' + (GY + 30) + ' Q160 ' + (GY + 8) + ' 320 ' + (GY + 30) + ' T640 ' + (GY + 26) + ' V' + H + ' H0 Z" fill="' + shade(t.ground, -0.2) + '" opacity=".8"/>';
    } else if (t.motif === 'ice') {
      [[0, 170], [470, 640]].forEach(function (p, i) {
        const x0 = p[0], x1 = p[1], dir = i === 0 ? 1 : -1;
        s += '<path d="M' + x0 + ' ' + (GY + 40) + ' L' + (x0 + dir * 26) + ' ' + (GY - 40) + ' L' + (x0 + dir * 62) + ' ' + (GY - 96) + ' L' + (x0 + dir * 104) + ' ' + (GY - 34) + ' L' + (x0 + dir * 150) + ' ' + (GY + 40) + ' Z" fill="#dff4ff" opacity=".82"/>' +
          '<path d="M' + (x0 + dir * 62) + ' ' + (GY - 96) + ' L' + (x0 + dir * 104) + ' ' + (GY - 34) + ' L' + (x0 + dir * 70) + ' ' + (GY + 40) + ' L' + (x0 + dir * 30) + ' ' + (GY + 40) + ' Z" fill="#a8dcf5" opacity=".8"/>';
      });
      for (let i = 0; i < 26; i++) s += '<circle cx="' + Math.floor(r() * W) + '" cy="' + Math.floor(r() * (GY + 20)) + '" r="' + (1 + r() * 1.8).toFixed(1) + '" fill="#fff" opacity="' + (0.3 + r() * 0.5).toFixed(2) + '"/>';
      [[250, 60], [340, 44], [420, 70]].forEach(function (p) { s += '<rect x="' + p[0] + '" y="' + (GY + 10) + '" width="' + p[1] + '" height="' + (p[1] * 0.6) + '" fill="' + m + '" stroke="' + a + '" stroke-opacity=".4" stroke-width="1.5"/>'; });
    } else if (t.motif === 'sea') {
      for (let i = 0; i < 5; i++) {
        const y = GY + 14 + i * 16;
        s += '<path d="M0 ' + y + ' q30 -8 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="' + a + '" stroke-opacity="' + (0.42 - i * 0.06).toFixed(2) + '" stroke-width="2"/>';
      }
      s += '<path d="M420 ' + (GY + 8) + ' L446 ' + (GY - 42) + ' L472 ' + (GY + 8) + ' Z" fill="' + mid2 + '"/><rect x="380" y="' + (GY + 4) + '" width="130" height="10" rx="5" fill="' + m + '"/>' +
        '<path d="M150 ' + (GY + 2) + ' Q190 ' + (GY - 40) + ' 230 ' + (GY + 2) + ' Z" fill="' + m + '"/>';
    } else if (t.motif === 'cliff') {
      s += '<path d="M0 0 H120 L86 70 L132 140 L78 ' + (GY + 30) + ' L60 ' + H + ' H0 Z" fill="' + m + '"/>' +
        '<path d="M640 0 H520 L556 80 L506 150 L566 ' + (GY + 26) + ' L590 ' + H + ' H640 Z" fill="' + m + '"/>' +
        '<path d="M96 40 V' + (GY + 40) + '" stroke="' + a + '" stroke-opacity=".55" stroke-width="5"/><path d="M96 40 V' + (GY + 40) + '" stroke="#d8f8ff" stroke-opacity=".55" stroke-width="1.5"/>' +
        '<path d="M300 ' + (GY + 30) + ' H340 L332 ' + (GY + 74) + ' H308 Z" fill="' + mid2 + '"/><circle cx="320" cy="' + (GY - 30) + '" r="20" fill="' + a + '" opacity=".18"/><circle cx="320" cy="' + (GY - 30) + '" r="6" fill="' + a + '"/>';
    } else if (t.motif === 'dome') {
      s += '<path d="M90 ' + (GY + 20) + ' A230 230 0 0 1 550 ' + (GY + 20) + ' Z" fill="' + m + '" opacity=".55"/>' +
        '<path d="M90 ' + (GY + 20) + ' A230 230 0 0 1 550 ' + (GY + 20) + '" fill="none" stroke="' + a + '" stroke-opacity=".7" stroke-width="3"/>' +
        '<path d="M140 ' + (GY + 20) + ' A180 180 0 0 1 500 ' + (GY + 20) + '" fill="none" stroke="' + a + '" stroke-opacity=".3" stroke-width="2"/>';
      for (let i = -3; i <= 3; i++) s += '<path d="M' + (320 + i * 62) + ' ' + (GY + 20) + ' Q' + (320 + i * 40) + ' ' + (GY - 70) + ' ' + (320 + i * 14) + ' ' + (GY - 148) + '" fill="none" stroke="' + a + '" stroke-opacity=".32" stroke-width="1.5"/>';
      for (let i = 0; i < 22; i++) s += '<circle cx="' + (100 + Math.floor(r() * 440)) + '" cy="' + (GY - 20 - Math.floor(r() * 130)) + '" r="' + (2 + r() * 3).toFixed(1) + '" fill="' + a + '" opacity="' + (0.25 + r() * 0.5).toFixed(2) + '"/>';
    } else if (t.motif === 'bazaar') {
      s += '<rect x="206" y="' + (GY - 70) + '" width="120" height="96" fill="' + m + '"/><path d="M198 ' + (GY - 70) + ' Q266 ' + (GY - 128) + ' 334 ' + (GY - 70) + ' Z" fill="' + mid2 + '"/><rect x="286" y="' + (GY - 148) + '" width="6" height="44" fill="' + m + '"/>' +
        '<path d="M240 ' + (GY + 26) + ' V' + (GY - 22) + ' A26 26 0 0 1 292 ' + (GY - 22) + ' V' + (GY + 26) + ' Z" fill="' + t.ground + '" stroke="' + a + '" stroke-opacity=".55" stroke-width="2"/>' +
        '<rect x="440" y="' + (GY - 130) + '" width="34" height="156" fill="' + m + '"/><path d="M440 ' + (GY - 130) + ' L457 ' + (GY - 158) + ' L474 ' + (GY - 130) + ' Z" fill="' + mid2 + '"/><rect x="430" y="' + (GY - 108) + '" width="54" height="8" fill="' + mid2 + '"/>' +
        '<rect x="440" y="' + (GY - 70) + '" width="34" height="8" fill="' + mid2 + '"/><circle cx="457" cy="' + (GY - 128) + '" r="5" fill="' + a + '"/>' +
        '<rect x="514" y="' + (GY - 54) + '" width="84" height="80" fill="' + m + '"/><path d="M508 ' + (GY - 54) + ' Q556 ' + (GY - 92) + ' 604 ' + (GY - 54) + ' Z" fill="' + mid2 + '"/>';
      for (let i = 0; i < 6; i++) s += '<path d="M' + (40 + i * 34) + ' ' + (GY - 84 - (i % 2) * 14) + ' v16" stroke="' + m + '" stroke-width="1.5"/><circle cx="' + (40 + i * 34) + '" cy="' + (GY - 66 - (i % 2) * 14) + '" r="4.5" fill="' + a + '" opacity=".85"/>';
    } else if (t.motif === 'split') {
      s += '<rect x="0" y="' + GY + '" width="320" height="' + (H - GY) + '" fill="#1e4a3a" opacity=".55"/><rect x="320" y="' + GY + '" width="320" height="' + (H - GY) + '" fill="#8a6a2a" opacity=".38"/>' +
        '<path d="M320 0 L306 70 L334 138 L310 ' + (GY + 20) + ' L330 ' + H + ' L344 ' + H + ' L324 ' + (GY + 20) + ' L348 138 L320 70 L336 0 Z" fill="' + a + '" opacity=".8"/>' +
        '<rect x="70" y="' + (GY - 54) + '" width="90" height="80" fill="#1f5a48"/><rect x="86" y="' + (GY - 78) + '" width="58" height="26" fill="#2a6e58"/><circle cx="150" cy="' + (GY - 66) + '" r="10" fill="' + a + '" opacity=".7"/>' +
        '<path d="M450 ' + (GY + 22) + ' L496 ' + (GY - 78) + ' L542 ' + (GY + 22) + ' Z" fill="#8a6a30"/><rect x="570" y="' + (GY - 40) + '" width="60" height="66" fill="#7a5a26"/><circle cx="520" cy="' + (GY - 90) + '" r="16" fill="' + a + '" opacity=".3"/>';
    }
    return s;
  }
  const artCache = {};
  function mapArt(name) {
    if (REAL_MAPS[name]) return REAL_MAPS[name];
    if (artCache[name]) return artCache[name];
    const t = MAP_ART[name] || MAP_ART.Ascent;
    const r = U.rng(U.hash('art|' + name));
    const W = 640, H = 320, GY = 236;
    const ox = Math.round(W * t.orbPos[0]), oy = Math.round(H * t.orbPos[1]);
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">' +
      '<defs>' +
      '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.sky[0] + '"/><stop offset="0.74" stop-color="' + t.sky[1] + '"/></linearGradient>' +
      '<linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shade(t.ground, 0.14) + '"/><stop offset="1" stop-color="' + shade(t.ground, -0.5) + '"/></linearGradient>' +
      '<radialGradient id="orb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + t.orb + '" stop-opacity="0.95"/><stop offset="0.35" stop-color="' + t.orb + '" stop-opacity="0.32"/><stop offset="1" stop-color="' + t.orb + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="vig" cx="50%" cy="46%" r="72%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.56"/></radialGradient>' +
      '<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.5" stop-color="#05080d" stop-opacity="0"/><stop offset="1" stop-color="#05080d" stop-opacity="0.72"/></linearGradient>' +
      '</defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#sky)"/>' +
      '<circle cx="' + ox + '" cy="' + oy + '" r="130" fill="url(#orb)"/>' +
      '<circle cx="' + ox + '" cy="' + oy + '" r="' + t.orbR + '" fill="' + t.orb + '" opacity="0.92"/>';
    /* uzak silüet */
    let x = -12, far = '';
    while (x < W + 20) {
      const w = 22 + Math.floor(r() * 44), h = 34 + Math.floor(r() * 96), top = GY - h;
      far += '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + (h + 12) + '" fill="' + t.far + '"/>';
      const kind = r();
      if (kind < 0.22) far += '<path d="M' + x + ' ' + top + ' L' + (x + w / 2) + ' ' + (top - 16 - r() * 18) + ' L' + (x + w) + ' ' + top + ' Z" fill="' + t.far + '"/>';
      else if (kind < 0.4) far += '<rect x="' + (x + w * 0.3) + '" y="' + (top - 14) + '" width="' + (w * 0.4) + '" height="14" fill="' + t.far + '"/>';
      for (let i = 0; i < 9; i++) {
        if (r() < 0.42) far += '<rect x="' + (x + 4 + Math.floor(r() * Math.max(1, w - 8))) + '" y="' + (top + 6 + Math.floor(r() * Math.max(1, h - 12))) + '" width="3" height="4" fill="' + t.acc + '" opacity="' + (0.25 + r() * 0.45).toFixed(2) + '"/>';
      }
      x += w + 2 + Math.floor(r() * 8);
    }
    s += far;
    s += '<rect x="0" y="' + (GY - 74) + '" width="' + W + '" height="86" fill="' + t.acc + '" opacity="0.07"/>';
    s += '<rect x="0" y="' + GY + '" width="' + W + '" height="' + (H - GY) + '" fill="url(#gnd)"/>';
    for (let i = -6; i <= 6; i++) s += '<line x1="' + (W / 2 + i * 22) + '" y1="' + GY + '" x2="' + (W / 2 + i * 150) + '" y2="' + H + '" stroke="' + t.acc + '" stroke-opacity="0.1" stroke-width="1"/>';
    s += motif(t, r, W, H, GY);
    /* bölge harfi filigranı */
    let letters = 'AB';
    if (typeof MAPS !== 'undefined' && MAPS[name] && MAPS[name].siteIds) letters = MAPS[name].siteIds.join('');
    letters.split('').forEach(function (ch, i) {
      const lx = letters.length === 3 ? [96, 320, 544][i] : [150, 490][i];
      s += '<text x="' + lx + '" y="' + (GY - 6) + '" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="150" fill="#fff" opacity="0.07">' + ch + '</text>';
    });
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#fade)"/><rect width="' + W + '" height="' + H + '" fill="url(#vig)"/></svg>';
    artCache[name] = url(s);
    return artCache[name];
  }
  function mapImg(name, cls) {
    return '<img class="map-art ' + (cls || '') + '" src="' + mapArt(name) + '" alt="" draggable="false">';
  }

  return { crest: crest, roleAvatar: roleAvatar, avatarImg: avatarImg, mapArt: mapArt, mapImg: mapImg, agentIcon: agentIcon, agentImg: agentImg, REAL_MAPS: REAL_MAPS, REAL_AGENTS: REAL_AGENTS };
})();
