/* Veritabanı: VCT 2026/27 güncel kadroları (Aralık 2026 itibarıyla), ajanlar, haritalar */
const DB = (function () {
  const roleMap = { d: 'duelist', i: 'initiator', c: 'controller', s: 'sentinel', f: 'flex' };
  const roleShort = { duelist: 'd', initiator: 'i', controller: 'c', sentinel: 's', flex: 'f' };
  function P(name, r, c, age, ovr) { return [name, r, c, age, ovr]; }

  const TEAM_DEFS = [
    ["emea","openTR0","Galatasaray","GS","#e69d19",[["nekky","i","TR",20,76],["WerlasS","f","TR",21,78],["Padisah","s","TR",22,80],["Zeask","d","TR",23,76],["Slaughter","c","TR",24,78]]],
    ["emea","openTR1","Barça eSports","BAR","#9a3658",[["Fit1nho","i","ES",20,79],["Pa1ze","d","JO",21,81],["MONSTEERR","s","CZ",22,83],["Proxh","c","TR",23,79],["purp0","f","RU",24,81]]],
    ["emea","openMENA0","Mix My Miks","MMM","#33bfa3",[["nysHAA","i","FR",20,76],["ip0TT","d","TR",21,78],["Yuta","c","FR",22,80],["Neptunee","s","FR",23,76],["Tr0mA","f","FR",24,78]]],
    ["emea","openMENA1","Mandatory","MDR","#e84658",[["starxo","i","PL",20,79],["runneR","c","SI",21,81],["MiniBoo","d","LT",22,83],["Veqaj","f","FR",23,79],["CyvOph","s","FR",24,81]]],
    /* ================= AMERICAS ================= */
    ['americas', '100t', '100 Thieves', '100T', '#e4002b', [
      P('Asuna', 'f', 'US', 23, 85), P('Cryocells', 'd', 'US', 24, 84), P('bang', 'c', 'US', 25, 82), P('Timotino', 'i', 'CA', 21, 80), P('vora', 's', 'CA', 23, 79)
    ]],
    ['americas', 'g2', 'G2 Esports', 'G2', '#ff4655', [
      P('leaf', 'f', 'US', 21, 88), P('HYUNMIN', 'd', 'KR', 20, 87), P('trent', 'i', 'US', 23, 85), P('kiNgg', 'c', 'CL', 25, 84), P('Sato', 's', 'BR', 22, 82)
    ]],
    ['americas', 'kru', 'KRÜ Esports', 'KRU', '#f2c200', [
      P('raised', 'd', 'BR', 21, 84), P('Shyy', 'f', 'CL', 22, 80), P('Darker', 'c', 'CO', 21, 80), P('david', 'i', 'CL', 22, 78), P('benG', 's', 'CL', 23, 77)
    ]],
    ['americas', 'lev', 'Leviatán', 'LEV', '#2f7bff', [
      P('Neon', 'd', 'AR', 21, 83), P('lukxo', 'f', 'BR', 19, 81), P('erde', 'c', 'CL', 27, 80), P('blowz', 'i', 'BR', 22, 79), P('spikeziN', 's', 'BR', 22, 78)
    ]],
    ['americas', 'loud', 'LOUD', 'LOUD', '#00d26a', [
      P('tkzin', 'd', 'BR', 22, 85), P('artzin', 'c', 'BR', 25, 82), P('cortezia', 'f', 'BR', 21, 81), P('DaviH', 'i', 'PT', 21, 80), P('basic', 's', 'BR', 24, 79)
    ]],
    ['americas', 'mibr', 'MIBR', 'MIBR', '#9b5cff', [
      P('dgzin', 'd', 'BR', 25, 82), P('turkish', 'i', 'BR', 24, 77), P('Kring', 'f', 'BR', 23, 76), P('Mazino', 's', 'CL', 26, 75), P('phc', 'c', 'BR', 24, 75)
    ]],
    ['americas', 'nrg', 'NRG', 'NRG', '#f5a623', [
      P('zekken', 'd', 'US', 22, 90), P('Ethan', 'c', 'US', 26, 85), P('mada', 'f', 'CA', 23, 84), P('eeiu', 'i', 'CA', 23, 83), P('skuba', 's', 'US', 23, 82)
    ]],
    ['americas', 'sen', 'Sentinels', 'SEN', '#ff4d4d', [
      P('OXY', 'd', 'US', 24, 88), P('keiko', 'f', 'UK', 22, 85), P('johnqt', 's', 'MA', 25, 85), P('brawk', 'i', 'US', 22, 83), P('canezerra', 'c', 'US', 21, 83)
    ]],
    ['americas', 'envy', 'ENVY', 'NV', '#4f7cff', [
      P('v1c', 'd', 'US', 24, 82), P('Xeppaa', 'i', 'US', 26, 82), P('Paincakes', 'f', 'US', 22, 80), P('exa', 'c', 'KR', 24, 80), P('ion', 's', 'US', 25, 78)
    ]],

    /* ================= EMEA ================= */
    ['emea', 'bbl', 'BBL Esports', 'BBL', '#f7c948', [
      P('Lar0k', 'd', 'TR', 21, 82), P('ComeBack', 'f', 'TR', 22, 80), P('Loita', 'i', 'TR', 22, 79), P('Rosé', 'c', 'TR', 23, 78), P('oroni', 's', 'TR', 21, 78)
    ]],
    ['emea', 'fnc', 'Fnatic', 'FNC', '#ff7a00', [
      P('marteen', 'd', 'CZ', 22, 86), P('kaajak', 'i', 'PL', 22, 84), P('Cloud', 'f', 'RU', 21, 83), P('valyn', 'c', 'US', 23, 82), P('Minny', 's', 'CZ', 21, 82)
    ]],
    ['emea', 'fut', 'FUT Esports', 'FUT', '#ffd400', [
      P('aspas', 'd', 'BR', 23, 91), P('Wo0t', 'f', 'TR', 21, 86), P('hezacoil', 'i', 'TR', 22, 82), P('batujnax', 's', 'TR', 21, 82), P('yetujey', 'c', 'TR', 21, 81)
    ]],
    ['emea', 'gm', 'Gentle Mates', 'GM', '#22c55e', [
      P('Alfajer', 's', 'TR', 22, 86), P('MAGNUM', 'd', 'CZ', 22, 84), P('Boaster', 'c', 'UK', 31, 79), P('kozzy', 'i', 'RO', 21, 82), P('Ruxic', 'f', 'TR', 21, 82)
    ]],
    ['emea', 'kc', 'Karmine Corp', 'KC', '#2f6bff', [
      P('Avez', 'd', 'EG', 21, 84), P('LewN', 'f', 'TR', 21, 83), P('dos9', 'i', 'KZ', 22, 82), P('SUYGETSU', 's', 'RU', 24, 82), P('N4RRATE', 'c', 'US', 21, 82)
    ]],
    ['emea', 'th', 'Team Heretics', 'TH', '#e10600', [
      P('Jamelinho213', 'd', 'FR', 17, 82), P('RieNs', 'i', 'TR', 22, 82), P('chloric', 'c', 'US', 23, 82), P('hiro', 'f', 'NL', 21, 82), P('benjyfishy', 's', 'UK', 24, 82)
    ]],
    ['emea', 'tl', 'Team Liquid', 'TL', '#0ea5e9', [
      P('Kachoww', 'd', 'TR', 17, 84), P('kamo', 'f', 'PL', 22, 84), P('GSR', 'i', 'RS', 22, 82), P('Kicks', 'c', 'EE', 23, 83), P('nAts', 's', 'RU', 26, 85)
    ]],
    ['emea', 'vit', 'Team Vitality', 'VIT', '#facc15', [
      P('jawgemo', 'd', 'US', 25, 88), P('Chronicle', 'f', 'RU', 23, 86), P('Jamppi', 'i', 'FI', 25, 84), P('PROFEK', 's', 'PL', 22, 84), P('Sayonara', 'c', 'MD', 21, 84)
    ]],

    /* ================= PACIFIC ================= */
    ['pacific', 'prx', 'Paper Rex', 'PRX', '#00e0c6', [
      P('Jinggg', 'd', 'SG', 22, 88), P('something', 'f', 'RU', 24, 89), P('f0rsakeN', 'i', 'ID', 25, 86), P('d4v41', 's', 'MY', 25, 85), P('invy', 'c', 'PH', 21, 83)
    ]],
    ['pacific', 'geng', 'Gen.G', 'GEN', '#d4a017', [
      P('t3xture', 'd', 'KR', 23, 89), P('Karon', 'c', 'KR', 22, 86), P('Ash', 'i', 'KR', 21, 85), P('Efina', 's', 'KR', 20, 83), P('RaxcaL', 'f', 'KR', 19, 83)
    ]],
    ['pacific', 'drx', 'KIWOOM DRX', 'DRX', '#4f7cff', [
      P('free1ng', 'd', 'KR', 22, 84), P('BeYN', 'f', 'KR', 22, 82), P('MaKo', 'c', 'KR', 25, 82), P('Flicker', 'i', 'KR', 21, 81), P('Yong', 's', 'KR', 21, 78)
    ]],
    ['pacific', 't1', 'T1', 'T1', '#e2012d', [
      P('BuZz', 'd', 'KR', 25, 85), P('Meteor', 'f', 'KR', 24, 85), P('Munchkin', 'i', 'KR', 26, 82), P('DH', 'c', 'KR', 23, 80), P('iZu', 's', 'KR', 21, 80)
    ]],
    ['pacific', 'secret', 'Team Secret', 'TS', '#22d3ee', [
      P('STYRON', 'd', 'SG', 21, 82), P('kellyS', 'i', 'PH', 22, 81), P('Sylvan', 'c', 'KR', 24, 80), P('natz', 'f', 'ID', 21, 79), P('Zeus', 's', 'PH', 20, 79)
    ]],
    ['pacific', 'dfm', 'DetonatioN FocusMe', 'DFM', '#ef4444', [
      P('Meiy', 'd', 'JP', 22, 80), P('Caedye', 'i', 'JP', 21, 78), P('SSeeS', 'c', 'JP', 23, 78), P('Akame', 'f', 'KR', 21, 77), P('yatsuka', 's', 'JP', 22, 77)
    ]],
    ['pacific', 'rrq', 'Rex Regum Qeon', 'RRQ', '#ff7a00', [
      P('Jemkin', 'd', 'RU', 22, 84), P('crazyguy', 'i', 'VN', 22, 80), P('Kushy', 'c', 'ID', 21, 79), P('xffero', 'f', 'ID', 20, 79), P('Monyet', 's', 'ID', 21, 78)
    ]],
    ['pacific', 'zeta', 'ZETA DIVISION', 'ZETA', '#a855f7', [
      P('SyouTa', 'd', 'JP', 22, 81), P('Absol', 'i', 'JP', 21, 79), P('eKo', 'f', 'KR', 23, 79), P('SugarZ3ro', 'c', 'JP', 24, 79), P('Xdll', 's', 'JP', 21, 77)
    ]],
    ['pacific', 'nsf', 'Nongshim RedForce', 'NS', '#ff3d71', [
      P('Dambi', 'd', 'KR', 21, 82), P('Rb', 'f', 'KR', 25, 81), P('Francis', 'i', 'KR', 21, 80), P('Ivy', 'c', 'KR', 21, 78), P('Xross', 's', 'KR', 20, 78)
    ]],
    ['pacific', 'fs', 'FULL SENSE', 'FS', '#00c2ff', [
      P('primmie', 'd', 'TH', 20, 84), P('killua', 'i', 'TH', 22, 79), P('thyy', 'f', 'TH', 21, 78), P('JitBoyS', 'c', 'TH', 22, 78), P('seph1roth', 's', 'TH', 21, 77)
    ]],
    ['pacific', 'ge', 'Global Esports', 'GE', '#ff5c00', [
      P('xavi8k', 'd', 'PH', 21, 80), P('Kr1stal', 'c', 'RU', 22, 79), P('Autumn', 'i', 'AU', 22, 78), P('PatMen', 'f', 'PH', 21, 78), P('UdoTan', 's', 'KR', 20, 77)
    ]],

    /* ================= CHINA ================= */
    ['china', 'ag', 'All Gamers', 'AG', '#ef4444', [
      P('K1ra', 'd', 'CN', 21, 82), P('f4ngeer', 'f', 'RU', 21, 82), P('Shr1mp', 'i', 'CN', 21, 79), P('Bai', 's', 'CN', 20, 79), P('iamgrq', 'c', 'CN', 22, 78)
    ]],
    ['china', 'blg', 'Bilibili Gaming', 'BLG', '#ff69b4', [
      P('whzy', 'd', 'CN', 22, 86), P('Knight', 'i', 'CN', 21, 83), P('Smoggy', 'f', 'CN', 24, 83), P('rushia', 'c', 'CN', 22, 82), P('nephh', 's', 'SG', 22, 82)
    ]],
    ['china', 'drg', 'Dragon Ranger Gaming', 'DRG', '#f59e0b', [
      P('Life', 'd', 'CN', 21, 84), P('Flex1n', 'i', 'CN', 22, 82), P('AAAAY', 'f', 'CN', 21, 82), P('SpiritZ1', 'c', 'CN', 21, 80), P('lucas', 's', 'CN', 22, 80)
    ]],
    ['china', 'edg', 'EDward Gaming', 'EDG', '#d90429', [
      P('ZmjjKK', 'd', 'CN', 22, 90), P('nobody', 'c', 'CN', 25, 85), P('Jieni7', 'i', 'CN', 21, 84), P('CHICHOO', 's', 'CN', 24, 84), P('stew', 'f', 'CN', 21, 82)
    ]],
    ['china', 'fpx', 'FunPlus Phoenix', 'FPX', '#e11d48', [
      P('Xlele', 'd', 'CN', 21, 81), P('coconut', 'c', 'HK', 23, 79), P('77even', 'f', 'LT', 21, 79), P('Setrod', 's', 'TW', 20, 79), P('Ye', 'i', 'CN', 21, 79)
    ]],
    ['china', 'jdg', 'JD Gaming', 'JDG', '#c8102e', [
      P('zhe', 'd', 'CN', 22, 83), P('BerLIN', 'c', 'TW', 25, 82), P('jkuro', 'i', 'CN', 21, 81), P('Yuicaw', 's', 'TW', 21, 80), P('crownfisher', 'f', 'CN', 20, 80)
    ]],
    ['china', 'nova', 'Nova Esports', 'NOVA', '#a3e635', [
      P('swagzor', 'd', 'RU', 22, 82), P('GuanG', 'i', 'CN', 21, 79), P('qiutiaN', 'c', 'CN', 22, 79), P('cb', 'f', 'CN', 21, 78), P('Ezeir', 's', 'CN', 20, 78)
    ]],
    ['china', 'trace', 'Trace Esports', 'TRC', '#14b8a6', [
      P('Kai', 'd', 'CN', 22, 84), P('Nicc', 'i', 'CN', 24, 82), P('FengF', 'f', 'CN', 22, 82), P('LuoK1ng', 'c', 'CN', 22, 81), P('deLb', 's', 'ID', 21, 79)
    ]],
    ['china', 'tyloo', 'TYLOO', 'TYL', '#e63946', [
      P('splash', 'd', 'ID', 21, 80), P('slowly', 'i', 'CN', 22, 79), P('SiuFatBB', 'c', 'HK', 22, 78), P('Sharks', 'f', 'CN', 20, 78), P('xihe', 's', 'CN', 21, 77)
    ]],
    ['china', 'wolves', 'Wolves Esports', 'WOLV', '#9ca3af', [
      P('yosemite', 'd', 'CN', 22, 82), P('Spring', 'f', 'TW', 22, 80), P('glacier', 'c', 'TW', 21, 80), P('Deryeon', 'i', 'MY', 21, 79), P('aluba', 's', 'CN', 21, 76)
    ]],
    ['china', 'titan', 'Titan Esports Club', 'TEC', '#60a5fa', [
      P('Dynamite', 'd', 'CN', 21, 79), P('ra1ny', 'i', 'CN', 21, 77), P('Haodong', 'c', 'CN', 23, 77), P('Spitfires', 'f', 'CN', 20, 77), P('Coco', 's', 'CN', 20, 76)
    ]],
    ['china', 'xlg', 'Xi Lai Gaming', 'XLG', '#f43f5e', [
      P('Rarga', 'd', 'RU', 23, 84), P('WsLeo', 'i', 'TW', 22, 82), P('Lysoar', 'f', 'CN', 23, 82), P('happywei', 's', 'TW', 21, 80), P('NoMan', 'c', 'CN', 21, 79)
    ]]
  ];

  const countries = { EU:{tr:'Avrupa',en:'Europe'},
    US: { tr: 'ABD', en: 'USA' }, CA: { tr: 'Kanada', en: 'Canada' }, BR: { tr: 'Brezilya', en: 'Brazil' },
    CL: { tr: 'Şili', en: 'Chile' }, AR: { tr: 'Arjantin', en: 'Argentina' }, CO: { tr: 'Kolombiya', en: 'Colombia' },
    PT: { tr: 'Portekiz', en: 'Portugal' }, MA: { tr: 'Fas', en: 'Morocco' }, UK: { tr: 'Birleşik Krallık', en: 'United Kingdom' },
    TR: { tr: 'Türkiye', en: 'Türkiye' }, CZ: { tr: 'Çekya', en: 'Czechia' }, PL: { tr: 'Polonya', en: 'Poland' },
    RU: { tr: 'Rusya', en: 'Russia' }, FR: { tr: 'Fransa', en: 'France' }, NL: { tr: 'Hollanda', en: 'Netherlands' },
    RO: { tr: 'Romanya', en: 'Romania' }, EG: { tr: 'Mısır', en: 'Egypt' }, KZ: { tr: 'Kazakistan', en: 'Kazakhstan' },
    RS: { tr: 'Sırbistan', en: 'Serbia' }, EE: { tr: 'Estonya', en: 'Estonia' }, FI: { tr: 'Finlandiya', en: 'Finland' },
    MD: { tr: 'Moldova', en: 'Moldova' }, LT: { tr: 'Litvanya', en: 'Lithuania' }, SG: { tr: 'Singapur', en: 'Singapore' },
    ID: { tr: 'Endonezya', en: 'Indonesia' }, MY: { tr: 'Malezya', en: 'Malaysia' }, PH: { tr: 'Filipinler', en: 'Philippines' },
    KR: { tr: 'Güney Kore', en: 'South Korea' }, JP: { tr: 'Japonya', en: 'Japan' }, TH: { tr: 'Tayland', en: 'Thailand' },
    VN: { tr: 'Vietnam', en: 'Vietnam' }, AU: { tr: 'Avustralya', en: 'Australia' }, CN: { tr: 'Çin', en: 'China' },
    TW: { tr: 'Tayvan', en: 'Taiwan' }, HK: { tr: 'Hong Kong', en: 'Hong Kong' }
  };
  const regionCountries = {
    americas: ['US', 'US', 'US', 'CA', 'BR', 'BR', 'CL', 'AR', 'CO'],
    emea: ['TR', 'TR', 'TR', 'CZ', 'PL', 'RU', 'FR', 'NL', 'UK', 'FI', 'RO', 'RS', 'EE', 'MD', 'KZ', 'EG'],
    pacific: ['KR', 'KR', 'KR', 'JP', 'JP', 'SG', 'ID', 'ID', 'MY', 'PH', 'PH', 'TH', 'TH', 'VN', 'AU'],
    china: ['CN', 'CN', 'CN', 'CN', 'CN', 'CN', 'TW', 'HK', 'HK', 'SG']
  };
  const regions = [
    { id: 'americas', tr: 'Amerikas', en: 'Americas' },
    { id: 'emea', tr: 'EMEA', en: 'EMEA' },
    { id: 'pacific', tr: 'Pasifik', en: 'Pacific' },
    { id: 'china', tr: 'Çin', en: 'China' }
  ];
  const roleNames = {
    duelist: { tr: 'Duelist', en: 'Duelist' }, initiator: { tr: 'Initiator', en: 'Initiator' },
    controller: { tr: 'Controller', en: 'Controller' }, sentinel: { tr: 'Sentinel', en: 'Sentinel' }, flex: { tr: 'Flex', en: 'Flex' }
  };
  const agents = {
    duelist: ['Jett', 'Raze', 'Reyna', 'Neon', 'Iso', 'Waylay', 'Phoenix', 'Yoru'],
    initiator: ['Sova', 'Breach', 'Skye', 'KAY/O', 'Fade', 'Gekko', 'Tejo'],
    controller: ['Omen', 'Brimstone', 'Viper', 'Astra', 'Harbor', 'Clove'],
    sentinel: ['Cypher', 'Killjoy', 'Sage', 'Chamber', 'Deadlock', 'Vyse']
  };
  const allAgents = [].concat(agents.duelist, agents.initiator, agents.controller, agents.sentinel);
  const maps = ['Ascent', 'Bind', 'Haven', 'Split', 'Lotus', 'Sunset', 'Icebox', 'Breeze', 'Abyss', 'Pearl', 'Fracture', 'Corrode', 'Summit'];
  const archetypes = [
    { id: 'aim', tr: 'Nişan Yeteneği', en: 'Aim Prodigy', desc_tr: 'Yüksek nişan, hızlı gelişim', desc_en: 'High aim, fast growth' },
    { id: 'igl', tr: 'Doğal IGL', en: 'Natural IGL', desc_tr: 'Takım uyumu ve desteği yüksek', desc_en: 'High team support and synergy' },
    { id: 'utility', tr: 'Yardımcı Oyuncu', en: 'Utility Expert', desc_tr: 'Yüksek destek ve aslar', desc_en: 'High support and assists' },
    { id: 'clutch', tr: 'Soğukkanlı Bitirici', en: 'Ice-Cold Closer', desc_tr: 'Kritik roundlarda güçlü', desc_en: 'Strong in clutch rounds' },
    { id: 'grind', tr: 'Çalışkan Oyuncu', en: 'Relentless Grinder', desc_tr: 'İstikrarlı gelişim', desc_en: 'Steady development' }
  ];

  TEAM_DEFS.push(
    ["emea","qualtr0","Eternal Fire","EF","#137eac",[["sociablEE","d","TR",19,70],["KROSTALY","f","TR",20,77],["s0pp","i","TR",21,73],["Favian","c","TR",22,80],["echo","s","TR",23,76]]],
    ["emea","qualtr1","PCIFIC Esports","PCF","#a53a65",[["Gloomy","d","TR",20,73],["sh0ut","f","TR",21,80],["sh1ngo","i","TR",22,76],["VdekJeNN","c","TR",23,72],["envex","s","TR",24,79]]],
    ["emea","qualtr2","Fire Flux Esports","FF","#297a65",[["DeadInk","d","TR",21,76],["Brave","f","TR",22,72],["reazy","i","TR",23,79],["xeus","c","TR",24,75],["Crewen","s","TR",25,71]]],
    ["emea","qualtr3","Beşiktaş Esports","BJK","#7245be",[["MrFaliN","d","TR",22,79],["Yigox","f","TR",23,75],["wezzy","i","TR",24,71],["audaz","c","TR",25,78],["influx","s","TR",19,74]]],
    ["emea","qualtr4","Trigon Titans","TT","#137eac",[["sterben","d","TR",23,71],["Anima","f","TR",24,78],["exe","i","TR",25,74],["Celasun","c","TR",19,70],["Esconardo","s","TR",20,77]]],
    ["emea","qualtr5","Misa Esports","MISA","#a53a65",[["Izzy","d","TR",24,74],["MERZ","f","TR",25,70],["pAwn1","i","TR",19,77],["Fortres","c","TR",20,73],["Ronniee","s","TR",21,80]]],
    ["emea","qualtr7","team apanthe","APN","#7245be",[["deidames","d","TR",19,80],["siskoefe","f","TR",20,76],["ScooPy","i","TR",21,72],["apanthe","c","TR",22,79],["Frosty","s","TR",23,75]]],
    ["emea","qualmena0","No Org No Problem","NONP","#137eac",[["SpYzera","d","SA",19,70],["Sand","f","SA",20,77],["Avvix","i","SA",21,73],["AL7B","c","SA",22,80],["Süsanô","s","SA",23,76]]],
    ["emea","qualmena1","Stallions Esports","STL","#a53a65",[["KHaaLiD","d","SA",20,73],["ExiT","f","SA",21,80],["Zimo","i","SA",22,76],["Fighter","c","SA",23,72],["hAwksinho","s","SA",24,79]]],
    ["emea","qualmena3","Gamax Esports","GMX","#7245be",[["Depyro","d","EG",22,79],["Shniider","f","EG",23,75],["Yassien","i","EG",24,71],["Heizzy","c","EG",25,78],["Chaza","s","EG",19,74]]],
    ["emea","qualeu4","UCAM Esports Club","UCAM","#137eac",[["Buld","d","EU",19,70],["kamyk","f","EU",20,77],["Filu","i","EU",21,73],["Flickless","c","EU",22,80],["waddle","s","EU",23,76]]],
    ["emea","qualeu0","Eintracht Frankfurt","SGE","#a53a65",[["musashi","d","EU",20,73],["azury","f","EU",21,80],["Fizzy","i","EU",22,76],["bipo","c","EU",23,72],["foe","s","EU",24,79]]],
    ["emea","qualeu5","MIR","MIR","#297a65",[["Indra","d","EU",21,76],["Bishepss","f","EU",22,72],["kospa1n","i","EU",23,79],["reblyik","c","EU",24,75],["innersavage","s","EU",25,71]]],
    ["emea","qualeu13","Joblife","JL","#7245be",[["hoody","d","EU",22,79],["al0rante","f","EU",23,75],["Sevire","i","EU",24,71],["westside","c","EU",25,78],["WanZeru","s","EU",19,74]]],
    ["emea","qualeu1","Natus Vincere Junior","NAVI","#137eac",[["Javelin","d","EU",23,71],["Kolosha","f","EU",24,78],["Darxcioo","i","EU",25,74],["sizo","c","EU",19,70],["avey","s","EU",20,77]]],
    ["emea","qualeu16","GIANTX","GX","#297a65",[["sickrey","d","EU",25,77],["wackie","f","EU",19,73],["Vitie","i","EU",20,80],["ZachKappa","c","EU",21,76],["globeX","s","EU",22,72]]],
    ["emea","qualeu17","Enterprise Esports","ENT","#7245be",[["sh1n","d","EU",19,80],["iluri","f","EU",20,76],["rexxtoned","i","EU",21,72],["koshmaras","c","EU",22,79],["stonezy","s","EU",23,75]]],
    ["emea","qualeu18","Aurora Gaming","AUR","#137eac",[["B1SK","d","EU",20,72],["chiwa","f","EU",21,79],["Boo","i","EU",22,75],["trexx","c","EU",23,71],["Derke","s","EU",24,78]]],
    ["emea","qualeu6","F9 EICAR","F9","#a53a65",[["H1ber","d","EU",21,75],["Kajuks","f","EU",22,71],["Yohpa","i","EU",23,78],["TITOUNE","c","EU",24,74],["poeth","s","EU",25,70]]],
    ["emea","qualeu20","xXxMasterProMegaTeamxXx","MPT","#297a65",[["moner","d","EU",22,78],["ORI4K","f","EU",23,74],["adore","i","EU",24,70],["Michel","c","EU",25,77],["shawN","s","EU",19,73]]],
    ["emea","qualeu21","Pixel Lumina","PL","#7245be",[["MOLSI","d","EU",23,70],["Kamisseq","f","EU",24,77],["nataNk","i","EU",25,73],["Chadi","c","EU",19,80],["Saiz","s","EU",20,76]]],
    ["emea","qualeu3","CGN Esports","CGN","#137eac",[["Vince","d","EU",24,73],["Wolfen","f","EU",25,80],["Serial","i","EU",19,76],["shinnok","c","EU",20,72],["samed","s","EU",21,79]]],
    ["emea","qualeu24","WIP Esports","WIP","#297a65",[["TakaS","d","EU",19,79],["Jesse","f","EU",20,75],["Vorwenn","i","EU",21,71],["wtex","c","EU",22,78],["mepeezy","s","EU",23,74]]],
    ["emea","qualeu25","La Masia","LM","#7245be",[["soren","d","EU",20,71],["askoo","f","EU",21,78],["lux9","i","EU",22,74],["nayte","c","EU",23,70],["izana","s","EU",24,77]]]
  );
  // VLR team profiles 16870 and 23484. Shared player emojnox registered once.
  TEAM_DEFS.push(
    ["emea","qualtr8","TEAM NEXUS","NXS","#4264ad",[["Rau","d","TR",21,72],["aireL","i","TR",21,71],["Riser","s","TR",20,72],["Jedw","c","TR",20,70],["T1MURL3Nq","f","TR",21,71],["hakany0y0","f","TR",20,69],["wescer","i","TR",20,69]]],
    ["emea","qualtr9","Zyne Esports","ZYN","#7455cb",[["fel1x","d","TR",21,72],["nichirin","i","TR",20,71],["Ş4B4BL1","s","TR",21,72],["emojnox","c","TR",21,72],["krish","f","TR",21,70]]]
  );
  const teams = [];
  const players = [];
  TEAM_DEFS.forEach(function (td) {
    const team = { id: td[1], region: td[0], name: td[2], tag: td[3], color: td[4] };
    td[5].forEach(function (p, ix) {
      const role = roleMap[p[1]];
      const pl = { id: team.id + '_' + ix, teamId: team.id, name: p[0], role: role, roleShort: roleShort[role], country: p[2], age: p[3], ovr: p[4] };
      players.push(pl);
    });
    teams.push(team);
  });
  return {
    teams: teams, players: players, countries: countries, regionCountries: regionCountries,
    regions: regions, roleNames: roleNames, agents: agents, allAgents: allAgents, maps: maps, archetypes: archetypes
  };
})();
