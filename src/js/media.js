// VLR profile name, image and source page. IDs follow js/data.js.
const MEDIA = {
  "lev_0": ["Neon","https://owcdn.net/img/6b153e71f24ac.png","https://www.vlr.gg/player/29243"],
  "envy_3": ["exa","https://owcdn.net/img/67a4c0b5a9704.png","https://www.vlr.gg/player/30556"],
  "bbl_3": ["Rosé","https://owcdn.net/img/6979757c1322c.png","https://www.vlr.gg/player/5565"],
  "fs_1": ["Killua","https://owcdn.net/img/6944048d3e33c.png","https://www.vlr.gg/player/13784"],
  "blg_2": ["Smoggy","https://owcdn.net/img/677fe435edc57.png","https://www.vlr.gg/player/4742"],
  "edg_0": ["ZmjjKK","https://owcdn.net/img/677fe40edf9da.png","https://www.vlr.gg/player/3520"],
  "tyloo_1": ["slowly","https://owcdn.net/img/6848f4fd4ff85.png","https://www.vlr.gg/player/41739"],
  "titan_4": ["Coco","https://owcdn.net/img/67f0eca557498.png","https://www.vlr.gg/player/47629"],
  "100t": ["100 Thieves","https://owcdn.net/img/603c00d5c5a08.png","https://www.vlr.gg/team/120"],
  "g2": ["G2 Esports","https://owcdn.net/img/633822848a741.png","https://www.vlr.gg/team/11058/g2-esports"],
  "kru": ["KRÜ Esports","https://owcdn.net/img/63976677069e1.png","https://www.vlr.gg/team/2355/kr-esports"],
  "lev": ["LEVIATÁN","https://owcdn.net/img/61b8888cc3860.png","https://www.vlr.gg/team/2359/leviat-n"],
  "loud": ["LOUD","https://owcdn.net/img/62bbec8dc1b9f.png","https://www.vlr.gg/team/6961/loud"],
  "mibr": ["MIBR","https://owcdn.net/img/632be7626d6d9.png","https://www.vlr.gg/team/7386/mibr"],
  "nrg": ["NRG","https://owcdn.net/img/6610f026c1a9e.png","https://www.vlr.gg/team/1034/nrg-esports"],
  "sen": ["Sentinels","https://owcdn.net/img/62875027c8e06.png","https://www.vlr.gg/team/2/sentinels"],
  "envy": ["ENVY","https://owcdn.net/img/5f3ca822464a3.png","https://www.vlr.gg/team/427/envy"],
  "bbl": ["BBL Esports","https://owcdn.net/img/65b8ccef5e273.png","https://www.vlr.gg/team/397"],
  "fnc": ["FNATIC","https://owcdn.net/img/62a40cc2b5e29.png","https://www.vlr.gg/team/2593/fnatic"],
  "fut": ["FUT Esports","https://owcdn.net/img/632be9976b8fe.png","https://www.vlr.gg/team/1184/fut-esports"],
  "gm": ["Gentle Mates","https://owcdn.net/img/6670153fa9120.png","https://www.vlr.gg/team/12694/gentle-mates/"],
  "kc": ["Karmine Corp","https://owcdn.net/img/627403a0d9e48.png","https://www.vlr.gg/team/8877"],
  "th": ["Team Heretics","https://owcdn.net/img/637b755224c12.png","https://www.vlr.gg/team/1001/team-heretics"],
  "tl": ["Team Liquid","https://owcdn.net/img/640c381f0603f.png","https://www.vlr.gg/team/474"],
  "vit": ["Team Vitality","https://owcdn.net/img/6466d79e1ed40.png","https://www.vlr.gg/team/2059/team-vitality"],
  "prx": ["Paper Rex","https://owcdn.net/img/62bbeba74d5cb.png","https://www.vlr.gg/team/624"],
  "geng": ["Gen.G","https://owcdn.net/img/6970c986eddc6.png","https://www.vlr.gg/team/17/gen-g/"],
  "drx": ["KIWOOM DRX","https://owcdn.net/img/6a353ee73ab25.png","https://www.vlr.gg/team/8185/kiwoom-drx"],
  "t1": ["T1","https://owcdn.net/img/62fe0b8f6b084.png","https://www.vlr.gg/team/14/t1"],
  "secret": ["Team Secret","https://owcdn.net/img/629f13085ead6.png","https://www.vlr.gg/team/6199/team-secret/"],
  "dfm": ["DetonatioN FocusMe","https://owcdn.net/img/63972e548cdc9.png","https://www.vlr.gg/team/278/detonation-focusme"],
  "rrq": ["Rex Regum Qeon","https://owcdn.net/img/629f17f51e7a3.png","https://www.vlr.gg/team/878/rex-regum-qeon"],
  "zeta": ["ZETA DIVISION","https://owcdn.net/img/62a411783d94d.png","https://www.vlr.gg/team/5448/zeta-division"],
  "nsf": ["Nongshim RedForce","https://owcdn.net/img/6399bb707aacb.png","https://www.vlr.gg/team/11060/nongshim-redforce"],
  "fs": ["FULL SENSE","https://owcdn.net/img/6537a7954d915.png","https://www.vlr.gg/team/4050/ex-ng-black/"],
  "ge": ["Global Esports","https://owcdn.net/img/629f316ddd4dd.png","https://www.vlr.gg/team/918/global-esports"],
  "ag": ["All Gamers","https://owcdn.net/img/6549c2b905061.png","https://www.vlr.gg/team/1119/all-gamers/"],
  "blg": ["Bilibili Gaming","https://owcdn.net/img/63f25d72216c1.png","https://www.vlr.gg/team/12010"],
  "drg": ["Dragon Ranger Gaming","https://owcdn.net/img/642233fc01f26.png","https://www.vlr.gg/team/11981/dragon-ranger-gaming"],
  "edg": ["EDward Gaming","https://owcdn.net/img/62c82049253b2.png","https://www.vlr.gg/team/1120"],
  "fpx": ["FunPlus Phoenix","https://owcdn.net/img/65a17b313b131.png","https://www.vlr.gg/team/11328/funplus-phoenix"],
  "jdg": ["JD Gaming","https://owcdn.net/img/64f9825408326.png","https://www.vlr.gg/team/13576/jd-gaming"],
  "nova": ["Nova Esports","https://owcdn.net/img/6404c0174250b.png","https://www.vlr.gg/team/12064/nova-esports"],
  "trace": ["Trace Esports","https://owcdn.net/img/6433a2cc3ae72.png","https://www.vlr.gg/team/12685/trace-esports"],
  "tyloo": ["TYLOO","https://owcdn.net/img/63eb60fb08390.png","https://www.vlr.gg/team/731/tyloo"],
  "wolves": ["Wolves Esports","https://owcdn.net/img/651d33f8e6a1f.png","https://www.vlr.gg/team/13790/wolves-esports"],
  "titan": ["Titan Esports Club","https://owcdn.net/img/65487414b8562.png","https://www.vlr.gg/team/14137/titan-esports-club"],
  "xlg": ["Xi Lai Gaming","https://owcdn.net/img/671742f863b9b.png","https://www.vlr.gg/team/13581"],
  "100t_0": ["Asuna","https://owcdn.net/img/69704e530cfac.png","https://www.vlr.gg/player/601/asuna"],
  "100t_1": ["Cryocells","https://owcdn.net/img/69704e38872a4.png","https://www.vlr.gg/player/4147"],
  "100t_2": ["bang","https://owcdn.net/img/69704e67e3e2b.png","https://www.vlr.gg/player/3880/bang"],
  "100t_3": ["Timotino","https://owcdn.net/img/69704e811ce7c.png","https://www.vlr.gg/player/29893/timotino"],
  "100t_4": ["vora","https://owcdn.net/img/69704e204d563.png","https://www.vlr.gg/player/20140"],
  "g2_0": ["Leaf","https://owcdn.net/img/698dc4d0685fa.png","https://www.vlr.gg/player/25146/leaf"],
  "g2_1": ["HYUNMIN","https://owcdn.net/img/676b9d1f6a2cd.png","https://www.vlr.gg/player/28400/hyunmin"],
  "g2_2": ["trent","https://owcdn.net/img/65e466071ca19.png","https://www.vlr.gg/player/15500/trent-cairns"],
  "g2_3": ["kiNgg","https://owcdn.net/img/69234b213a609.png","https://www.vlr.gg/player/8549"],
  "g2_4": ["Sato","https://owcdn.net/img/69234b72ce3db.png","https://www.vlr.gg/player/21659/sato"],
  "kru_0": ["raised","https://owcdn.net/img/697c5e4e9c0fd.png","https://www.vlr.gg/player/40858"],
  "kru_1": ["Shyy","https://owcdn.net/img/687bfb9a9e913.png","https://www.vlr.gg/player/24007"],
  "kru_2": ["Darker","https://owcdn.net/img/69e02450abf75.png","https://www.vlr.gg/player/10557/darker"],
  "kru_3": ["david","https://owcdn.net/img/67abe1e07b7a0.png","https://www.vlr.gg/player/12872"],
  "kru_4": ["benG","https://owcdn.net/img/69e654a5f08cd.png","https://www.vlr.gg/player/38857/beng"],
  "lev_1": ["lukxo","https://owcdn.net/img/6b153e7e6eca4.png","https://www.vlr.gg/player/28716"],
  "lev_2": ["erde","https://owcdn.net/img/6b153e84de62e.png","https://www.vlr.gg/player/29242/erde"],
  "lev_3": ["blowz","https://owcdn.net/img/6b153e942cdd1.png","https://www.vlr.gg/player/21251/blowz"],
  "loud_0": ["tkzin","https://owcdn.net/img/6b1793ce62b18.png","https://www.vlr.gg/player/41224/tkzin"],
  "loud_1": ["artzin","https://owcdn.net/img/6b179399600f6.png","https://www.vlr.gg/player/5957/artzin"],
  "loud_2": ["cortezia","https://owcdn.net/img/6b1793ac81769.png","https://www.vlr.gg/player/5395/cortezia"],
  "loud_3": ["DaviH","https://owcdn.net/img/6b1793c3321be.png","https://www.vlr.gg/player/10885/davih"],
  "loud_4": ["basic","https://owcdn.net/img/6b1793a310699.png","https://www.vlr.gg/player/37354/basic"],
  "mibr_0": ["dgzin","https://owcdn.net/img/689e1886cc5ed.png","https://www.vlr.gg/player/8873/dgzin"],
  "mibr_1": ["turkish","https://owcdn.net/img/69780a039ebf6.png","https://www.vlr.gg/player/32801/turkish"],
  "mibr_2": ["Kring","https://owcdn.net/img/6977fd9d8e02c.png","https://www.vlr.gg/player/32675/kring"],
  "mibr_3": ["Mazino","https://owcdn.net/img/69742ba0b7d17.png","https://www.vlr.gg/player/7603/mazino"],
  "mibr_4": ["phc","https://owcdn.net/img/69e654f88e779.png","https://www.vlr.gg/player/36433/phc"],
  "nrg_0": ["zekken","https://owcdn.net/img/69742b2cdd6c3.png","https://www.vlr.gg/player/4004/zekken"],
  "nrg_1": ["Ethan","https://owcdn.net/img/6974068bad561.png","https://www.vlr.gg/player/11225/Ethan"],
  "nrg_2": ["mada","https://owcdn.net/img/697406cf6b086.png","https://www.vlr.gg/player/5132"],
  "nrg_3": ["eeiu","https://owcdn.net/img/6984ecacc0ffe.png","https://www.vlr.gg/player/796/eeiu"],
  "nrg_4": ["skuba","https://owcdn.net/img/6974067806f34.png","https://www.vlr.gg/player/11118"],
  "sen_0": ["OXY","https://owcdn.net/img/679c2222b0181.png","https://www.vlr.gg/player/18796/oxy"],
  "sen_1": ["keiko","https://owcdn.net/img/697406c5ecbcd.png","https://www.vlr.gg/player/11494/Keiko"],
  "sen_2": ["johnqt","https://owcdn.net/img/69741441b9923.png","https://www.vlr.gg/player/1265/johnqt"],
  "sen_3": ["brawk","https://owcdn.net/img/697426e1f3308.png","https://www.vlr.gg/player/2172"],
  "envy_0": ["v1c","https://owcdn.net/img/679c222ec2d14.png","https://www.vlr.gg/player/17433"],
  "envy_1": ["Xeppaa","https://owcdn.net/img/679c223b5ed99.png","https://www.vlr.gg/player/7871"],
  "envy_2": ["Paincakes","https://owcdn.net/img/697005236be2a.png","https://www.vlr.gg/player/2164/paincakes"],
  "bbl_0": ["Lar0k","https://owcdn.net/img/697974e4d16d5.png","https://www.vlr.gg/player/31305/lar0k"],
  "bbl_1": ["ComeBack","https://owcdn.net/img/69778b427222d.png","https://www.vlr.gg/player/40591/comeback"],
  "bbl_2": ["Loita","https://owcdn.net/img/6979752e8d3fa.png","https://www.vlr.gg/player/24344/loita"],
  "fnc_0": ["marteen","https://owcdn.net/img/6977651551705.png","https://www.vlr.gg/player/10307/marteen"],
  "fnc_1": ["kaajak","https://owcdn.net/img/687e2c5192fe5.png","https://www.vlr.gg/player/9554/kaajak"],
  "fnc_2": ["Cloud","https://owcdn.net/img/646bd06211000.png","https://www.vlr.gg/player/4181/cloud"],
  "fnc_3": ["valyn","https://owcdn.net/img/65e4660ee20e5.png","https://www.vlr.gg/player/3885/valyn/"],
  "fnc_4": ["Minny","https://owcdn.net/img/697765bb6904c.png","https://www.vlr.gg/player/23169"],
  "fut_0": ["aspas","https://owcdn.net/img/6977f8cf0996f.png","https://www.vlr.gg/player/8480/aspas"],
  "fut_1": ["Wo0t","https://owcdn.net/img/69778b5885054.png","https://www.vlr.gg/player/21328/wo0t"],
  "fut_2": ["hezacoil","https://owcdn.net/img/69bea0e7ea395.png","https://www.vlr.gg/player/55694"],
  "fut_3": ["batujnax","https://owcdn.net/img/69c433f2239b4.png","https://www.vlr.gg/player/18615/batujnax"],
  "fut_4": ["yetujey","https://owcdn.net/img/697ab948ca75e.png","https://www.vlr.gg/player/8369"],
  "gm_0": ["Alfajer","https://owcdn.net/img/687e2c40ac175.png","https://www.vlr.gg/player/9810/alfajer"],
  "gm_1": ["MAGNUM","https://owcdn.net/img/6a350dd0914c4.png","https://www.vlr.gg/player/2173/magnum"],
  "gm_2": ["Boaster","https://owcdn.net/img/687e2c495dcc6.png","https://www.vlr.gg/player/438"],
  "gm_3": ["kozzy","https://owcdn.net/img/6a350de1f252b.png","https://www.vlr.gg/player/55681"],
  "gm_4": ["Ruxic","https://owcdn.net/img/6792501d68dfb.png","https://www.vlr.gg/player/18677/ruxic"],
  "kc_0": ["Avez","https://owcdn.net/img/63e4aecb51963.png","https://www.vlr.gg/player/5654/avez"],
  "kc_1": ["LewN","https://owcdn.net/img/680a9297edd81.png","https://www.vlr.gg/player/20144"],
  "kc_2": ["dos9","https://owcdn.net/img/69e903fd4c11a.png","https://www.vlr.gg/player/16215/dos9"],
  "kc_3": ["SUYGETSU","https://owcdn.net/img/642eabfbd9478.png","https://www.vlr.gg/player/2858"],
  "kc_4": ["N4RRATE","https://owcdn.net/img/6974146682328.png","https://www.vlr.gg/player/36245/n4rrate"],
  "th_0": ["Jamelinho213","https://owcdn.net/img/6a4be273ebe2b.png","https://www.vlr.gg/player/57336"],
  "th_1": ["RieNs","https://owcdn.net/img/69778b71c9366.png","https://www.vlr.gg/player/10971/RieNs"],
  "th_2": ["chloric","https://owcdn.net/img/6713dbadc55cd.png","https://www.vlr.gg/player/15639/chloric"],
  "th_3": ["hiro","https://owcdn.net/img/67925026116a0.png","https://www.vlr.gg/player/29867/hiro"],
  "th_4": ["benjyfishy","https://owcdn.net/img/69778b2bf3e20.png","https://www.vlr.gg/player/29873"],
  "tl_0": ["Kachoww","https://owcdn.net/img/69bea0ef6d14c.png","https://www.vlr.gg/player/58496/kachoww"],
  "tl_1": ["kamo","https://owcdn.net/img/697355a36ffa7.png","https://www.vlr.gg/player/14681/kamo"],
  "tl_3": ["Kicks","https://owcdn.net/img/677d6506baa65.png","https://www.vlr.gg/player/11134"],
  "tl_4": ["nAts","https://owcdn.net/img/69735612b9b30.png","https://www.vlr.gg/player/457/nAts"],
  "vit_0": ["jawgemo","https://owcdn.net/img/64169400bfed7.png","https://www.vlr.gg/player/3993"],
  "vit_1": ["Chronicle","https://owcdn.net/img/6ab5087447659.png","https://www.vlr.gg/player/458"],
  "vit_2": ["Jamppi","https://owcdn.net/img/6ab5089ee4194.png","https://www.vlr.gg/player/9780/Jamppi"],
  "vit_3": ["PROFEK","https://owcdn.net/img/6ab508b34dc82.png","https://www.vlr.gg/player/5554"],
  "vit_4": ["Sayonara","https://owcdn.net/img/6ab508c3c22c0.png","https://www.vlr.gg/player/33902/sayonara"],
  "prx_0": ["Jinggg","https://owcdn.net/img/69735f0889a6b.png","https://www.vlr.gg/player/7378/Jinggg"],
  "prx_1": ["something","https://owcdn.net/img/69735f396861f.png","https://www.vlr.gg/player/17086"],
  "prx_2": ["f0rsakeN","https://owcdn.net/img/69735f135cf21.png","https://www.vlr.gg/player/9801/f0rsaken"],
  "prx_3": ["d4v41","https://owcdn.net/img/69735f207c9bf.png","https://www.vlr.gg/player/9803"],
  "prx_4": ["invy","https://owcdn.net/img/69735f4a21e3b.png","https://www.vlr.gg/player/8504/invy"],
  "geng_0": ["t3xture","https://owcdn.net/img/676ba04aee5f9.png","https://www.vlr.gg/player/9196/t3xture"],
  "geng_1": ["Karon","https://owcdn.net/img/676ba061b7251.png","https://www.vlr.gg/player/34974"],
  "geng_3": ["Efina","https://owcdn.net/img/670020c9da004.png","https://www.vlr.gg/player/985/efina"],
  "geng_4": ["Raxcal","https://owcdn.net/img/688488102c9bb.png","https://www.vlr.gg/player/48925/raxcal"],
  "drx_0": ["free1ng","https://owcdn.net/img/676b9d177fab9.png","https://www.vlr.gg/player/1916/free1ng"],
  "drx_1": ["BeYN","https://owcdn.net/img/6360e2fa70458.png","https://www.vlr.gg/player/4678/beyn"],
  "drx_2": ["MaKo","https://owcdn.net/img/676b9d064081b.png","https://www.vlr.gg/player/4462/MaKo"],
  "t1_0": ["BuZz","https://owcdn.net/img/696cbe96ec066.png","https://www.vlr.gg/player/804/buzz"],
  "t1_1": ["Meteor","https://owcdn.net/img/696cbecabc2af.png","https://www.vlr.gg/player/13039/Meteor"],
  "t1_2": ["Munchkin","https://owcdn.net/img/696cbebe97d8d.png","https://www.vlr.gg/player/2489"],
  "t1_3": ["DH","https://owcdn.net/img/67a4c0f02c6a5.png","https://www.vlr.gg/player/43057/dh"],
  "t1_4": ["iZu","https://owcdn.net/img/696cbeb2ce31f.png","https://www.vlr.gg/player/29833/izu"],
  "secret_0": ["STYRON","https://owcdn.net/img/690485bc72e5e.png","https://www.vlr.gg/player/11704/styron"],
  "secret_1": ["kellyS","https://owcdn.net/img/6a0a2508dc57f.png","https://www.vlr.gg/player/7437"],
  "secret_2": ["Sylvan","https://owcdn.net/img/6757d389c06f5.png","https://www.vlr.gg/player/4056/sylvan"],
  "secret_3": ["natz","https://owcdn.net/img/6821f7ca302fc.png","https://www.vlr.gg/player/7049/natz"],
  "secret_4": ["Zeus","https://owcdn.net/img/67a057beab3d6.png","https://www.vlr.gg/player/46135/zeus"],
  "dfm_0": ["Meiy","https://owcdn.net/img/674037871e878.png","https://www.vlr.gg/player/6672/meiy"],
  "dfm_1": ["Caedye","https://owcdn.net/img/682d95ad8a7a4.png","https://www.vlr.gg/player/29841"],
  "dfm_2": ["SSeeS","https://owcdn.net/img/674037e9c4e3c.png","https://www.vlr.gg/player/21438/ssees"],
  "dfm_3": ["Akame","https://owcdn.net/img/674037c47365d.png","https://www.vlr.gg/player/13002/akame"],
  "dfm_4": ["yatsuka","https://owcdn.net/img/682d95bed801b.png","https://www.vlr.gg/player/29843"],
  "rrq_0": ["Jemkin","https://owcdn.net/img/6821f75962425.png","https://www.vlr.gg/player/24895/jemkin"],
  "rrq_1": ["crazyguy","https://owcdn.net/img/6821f7746590a.png","https://www.vlr.gg/player/1430/crazyguy"],
  "rrq_2": ["Kushy","https://owcdn.net/img/6821f764bd20a.png","https://www.vlr.gg/player/4866/kushy"],
  "rrq_3": ["xffero","https://owcdn.net/img/6821f77c54827.png","https://www.vlr.gg/player/4871/xffero"],
  "rrq_4": ["Monyet","https://owcdn.net/img/6821f747b910a.png","https://www.vlr.gg/player/8497/monyet"],
  "zeta_0": ["SyouTa","https://owcdn.net/img/6a3f3a8513b83.png","https://www.vlr.gg/player/12990/syouta/"],
  "zeta_1": ["Absol","https://owcdn.net/img/6a3f3b4e52bf5.png","https://www.vlr.gg/player/34776/absol"],
  "zeta_2": ["eKo","https://owcdn.net/img/6a3f3a9e662ce.png","https://www.vlr.gg/player/1960/eKo"],
  "zeta_3": ["SugarZ3ro","https://owcdn.net/img/6a3f3a7b079c3.png","https://www.vlr.gg/player/6668/SugarZ3ro"],
  "zeta_4": ["Xdll","https://owcdn.net/img/6a3f3b45eb0eb.png","https://www.vlr.gg/player/25221"],
  "nsf_0": ["Dambi","https://owcdn.net/img/69d5f88fbaaa2.png","https://www.vlr.gg/player/31827"],
  "nsf_1": ["Rb","https://owcdn.net/img/69d5f87b7c32d.png","https://www.vlr.gg/player/488/rb"],
  "nsf_2": ["Francis","https://owcdn.net/img/69d5f885417ec.png","https://www.vlr.gg/player/31828"],
  "nsf_3": ["Ivy","https://owcdn.net/img/69d5f899c514c.png","https://www.vlr.gg/player/31829/ivy"],
  "nsf_4": ["Xross","https://owcdn.net/img/69d5f8a5ee90d.png","https://www.vlr.gg/player/42772"],
  "fs_0": ["primmie","https://owcdn.net/img/6944047b31bc9.png","https://www.vlr.gg/player/25255/primmie"],
  "fs_2": ["thyy","https://owcdn.net/img/69440472837f1.png","https://www.vlr.gg/player/42901"],
  "fs_3": ["JitBoyS","https://owcdn.net/img/694404f04f64d.png","https://www.vlr.gg/player/13788/JitBoyS"],
  "fs_4": ["seph1roth","https://owcdn.net/img/698dc4936bb6b.png","https://www.vlr.gg/player/27244/seph1roth"],
  "ge_0": ["xavi8k","https://owcdn.net/img/6a1960983a0b5.png","https://www.vlr.gg/player/7754"],
  "ge_1": ["Kr1stal","https://owcdn.net/img/6a19608e4d952.png","https://www.vlr.gg/player/5796/kr1stal"],
  "ge_2": ["Autumn","https://owcdn.net/img/6a196072ced4f.png","https://www.vlr.gg/player/872/autumn/"],
  "ge_3": ["PatMen","https://owcdn.net/img/6a19607c9c6c7.png","https://www.vlr.gg/player/13744/patmen"],
  "ge_4": ["UdoTan","https://owcdn.net/img/6a19608573a71.png","https://www.vlr.gg/player/4428"],
  "ag_0": ["K1ra","https://owcdn.net/img/677fbe754983a.png","https://www.vlr.gg/player/46748"],
  "ag_2": ["Shr1mp","https://owcdn.net/img/67e2eb755cab7.png","https://www.vlr.gg/player/25494"],
  "ag_3": ["Bai","https://owcdn.net/img/67d41e9ad9fef.png","https://www.vlr.gg/player/52101/bai"],
  "blg_0": ["whzy","https://owcdn.net/img/677fdfcb36dac.png","https://www.vlr.gg/player/4885/whzy"],
  "blg_1": ["Knight","https://owcdn.net/img/627dd415d6f95.png","https://www.vlr.gg/player/12332/knight"],
  "blg_3": ["rushia","https://owcdn.net/img/677fdfeb6f40b.png","https://www.vlr.gg/player/48878/rushia"],
  "blg_4": ["nephh","https://owcdn.net/img/677fdff5be5db.png","https://www.vlr.gg/player/10698"],
  "drg_0": ["Life","https://owcdn.net/img/6780cc893eb8f.png","https://www.vlr.gg/player/3028"],
  "drg_1": ["Flex1n","https://owcdn.net/img/678260fd260da.png","https://www.vlr.gg/player/4705/flex1n"],
  "drg_2": ["AAAAY","https://owcdn.net/img/6780cc68aef3a.png","https://www.vlr.gg/player/19530"],
  "drg_3": ["SpiritZ1","https://owcdn.net/img/67826152e8ca0.png","https://www.vlr.gg/player/31753/spiritz1"],
  "edg_1": ["nobody","https://owcdn.net/img/677fe4210de6e.png","https://www.vlr.gg/player/3017/nobody"],
  "edg_2": ["Jieni7","https://owcdn.net/img/67e2e8846d5a5.png","https://www.vlr.gg/player/51244/jieni7"],
  "edg_3": ["CHICHOO","https://owcdn.net/img/677fe4289bb34.png","https://www.vlr.gg/player/15559/chichoo"],
  "edg_4": ["stew","https://owcdn.net/img/6780d408e3835.png","https://www.vlr.gg/player/16924"],
  "fpx_1": ["coconut","https://owcdn.net/img/6782529707e67.png","https://www.vlr.gg/player/12365/coconut"],
  "jdg_0": ["zhe","https://owcdn.net/img/6739e1d4086dd.png","https://www.vlr.gg/player/49476"],
  "jdg_1": ["BerLIN","https://owcdn.net/img/6780cc73ecfb7.png","https://www.vlr.gg/player/7857"],
  "jdg_2": ["jkuro","https://owcdn.net/img/6780d3d43a117.png","https://www.vlr.gg/player/3519"],
  "jdg_3": ["Yuicaw","https://owcdn.net/img/677d1d79e76fc.png","https://www.vlr.gg/player/11218/yuicaw"],
  "nova_1": ["GuanG","https://owcdn.net/img/6780f1a2e0d06.png","https://www.vlr.gg/player/41054"],
  "nova_2": ["qiutiaN","https://owcdn.net/img/6a230284a8142.png","https://www.vlr.gg/player/43007/qiutian"],
  "nova_3": ["cb","https://owcdn.net/img/6780f19239654.png","https://www.vlr.gg/player/39697/cb"],
  "nova_4": ["Ezeir","https://owcdn.net/img/6780f19ae199e.png","https://www.vlr.gg/player/46460"],
  "trace_0": ["Kai","https://owcdn.net/img/67f0f409bdfc4.png","https://www.vlr.gg/player/37494/Kai"],
  "trace_1": ["Nicc","https://owcdn.net/img/6782611e6a470.png","https://www.vlr.gg/player/11524"],
  "trace_2": ["FengF","https://owcdn.net/img/67f0f41260680.png","https://www.vlr.gg/player/4770/fengf"],
  "trace_3": ["LuoK1ng","https://owcdn.net/img/67f0f3ba506f5.png","https://www.vlr.gg/player/3045/LuoK1ng"],
  "trace_4": ["deLb","https://owcdn.net/img/677fbe994eb91.png","https://www.vlr.gg/player/10821/deLb"],
  "tyloo_2": ["SiuFatBB","https://owcdn.net/img/677d1d70cab8d.png","https://www.vlr.gg/player/7849"],
  "wolves_0": ["yosemite","https://owcdn.net/img/6780cc7ef001a.png","https://www.vlr.gg/player/6022/yosemite"],
  "wolves_1": ["Spring","https://owcdn.net/img/677d1dbded193.png","https://www.vlr.gg/player/14125/liu-jiunting"],
  "wolves_3": ["Deryeon","https://owcdn.net/img/69d5fa9c535ea.png","https://www.vlr.gg/player/9152/deryeon"],
  "wolves_4": ["aluba","https://owcdn.net/img/65dd9eae52a03.png","https://www.vlr.gg/player/14441"],
  "titan_0": ["Dynamite","https://owcdn.net/img/678247deda472.png","https://www.vlr.gg/player/42235/dynamite"],
  "titan_1": ["Ra1ny","https://owcdn.net/img/66ab0de44e06f.png","https://www.vlr.gg/player/1906"],
  "titan_2": ["Haodong","https://owcdn.net/img/678247ccb12a1.png","https://www.vlr.gg/player/4720/Haodong"],
  "titan_3": ["Spitfires","https://owcdn.net/img/661971c10b083.png","https://www.vlr.gg/player/4881/spitfires"],
  "xlg_0": ["Rarga","https://owcdn.net/img/6782528608fd1.png","https://www.vlr.gg/player/22047"],
  "xlg_1": ["WsLeo","https://owcdn.net/img/6585b7ad2cb28.png","https://www.vlr.gg/player/24308"],
  "xlg_2": ["Lysoar","https://owcdn.net/img/677d1df2d375a.png","https://www.vlr.gg/player/37489"],
  "xlg_3": ["happywei","https://owcdn.net/img/6782528e85d4c.png","https://www.vlr.gg/player/37927"],
};
Object.assign(MEDIA,{
 "openMENA0": [
  "Mix My Miks",
  "https://owcdn.net/img/6aad435f0d90b.png",
  "https://www.vlr.gg/team/23069/mix-my-miks"
 ],
 "openMENA0_0": [
  "nysHAA",
  "https://owcdn.net/img/68bb6081c5278.png",
  "https://www.vlr.gg/player/40587/nyshaa"
 ],
 "openMENA0_1": [
  "ip0TT",
  "https://owcdn.net/img/69701048e3057.png",
  "https://www.vlr.gg/player/10137/ip0tt"
 ],
 "openTR1": [
  "Barça eSports",
  "https://owcdn.net/img/65843488833d1.png",
  "https://www.vlr.gg/team/14461/bar-a-esports"
 ],
 "openTR1_0": [
  "Fit1nho",
  "https://owcdn.net/img/6af1e57f844c5.png",
  "https://www.vlr.gg/player/292/fit1nho"
 ],
 "openMENA0_3": [
  "Neptunee",
  "https://owcdn.net/img/6a10da99626ec.png",
  "https://www.vlr.gg/player/54973/neptunee"
 ],
 "openMENA0_2": [
  "Yuta",
  "https://owcdn.net/img/678091e9d5a0a.png",
  "https://www.vlr.gg/player/15969/yuta"
 ],
 "openTR1_4": [
  "purp0",
  "https://owcdn.net/img/6af1e5a4dcb52.png",
  "https://www.vlr.gg/player/1885/purp0"
 ],
 "openTR1_3": [
  "Proxh",
  "https://owcdn.net/img/6af1e59e795b7.png",
  "https://www.vlr.gg/player/45494/proxh"
 ],
 "openTR1_2": [
  "MONSTEERR",
  "https://owcdn.net/img/6af1e5917fef6.png",
  "https://www.vlr.gg/player/3127/monsteerr"
 ],
 "openTR0": [
  "Galatasaray",
  "https://owcdn.net/img/61e88bf9166d3.png",
  "https://www.vlr.gg/team/4572/galatasaray"
 ],
 "openTR1_1": [
  "Pa1ze",
  "https://owcdn.net/img/6af1e59780ca6.png",
  "https://www.vlr.gg/player/24424/pa1ze"
 ],
 "openTR0_4": [
  "Slaughter",
  "https://owcdn.net/img/6ab701cc217b1.png",
  "https://www.vlr.gg/player/33551/slaughter"
 ],
 "openTR0_3": [
  "Zeask",
  "https://owcdn.net/img/6ab701dfbf004.png",
  "https://www.vlr.gg/player/13557/zeask"
 ],
 "openTR0_0": [
  "nekky",
  "https://owcdn.net/img/6b291890e1e2b.png",
  "https://www.vlr.gg/player/12670/nekky"
 ],
 "openTR0_1": [
  "WerlasS",
  "https://owcdn.net/img/6ab701d780f53.png",
  "https://www.vlr.gg/player/13545/werlass"
 ],
 "openTR0_2": [
  "Padisah",
  "https://owcdn.net/img/6ab701b203cd7.png",
  "https://www.vlr.gg/player/10152/padisah"
 ],
 "openMENA1_1": [
  "runneR",
  "https://owcdn.net/img/65e9ef0c3da3d.png",
  "https://www.vlr.gg/player/21610/runner"
 ],
 "openMENA1_0": [
  "starxo",
  "https://owcdn.net/img/697767895bac5.png",
  "https://www.vlr.gg/player/565/starxo"
 ],
 "openMENA1_2": [
  "MiniBoo",
  "https://owcdn.net/img/697356d4e6f01.png",
  "https://www.vlr.gg/player/18350/miniboo"
 ],
 "openMENA1_3": [
  "Veqaj",
  "https://owcdn.net/img/689668c152fdd.png",
  "https://www.vlr.gg/player/12928/veqaj"
 ],
 "openMENA1": [
  "Mandatory",
  "https://owcdn.net/img/695c961fbab82.png",
  "https://www.vlr.gg/team/7967/mandatory"
 ],
 "openMENA1_4": [
  "CyvOph",
  "https://owcdn.net/img/67e9c56befd2a.png",
  "https://www.vlr.gg/player/13258/cyvoph"
 ]
});
Object.assign(MEDIA,{
 "tl_2": [
  "GSR",
  "https://cdn.prod.website-files.com/64bf6e8cda9043babe7ca004/69bbf29e4792f92b1b1ded4a_Player%20-%20GSR.webp",
  "https://teamliquid.com/games/valorant/valorant-academy"
 ],
 "geng_2": [
  "Ash",
  "https://valorantnews.jp/wp-content/uploads/2025/03/GEN-Ash-e1742200807816.jpg",
  "https://valorantnews.jp/archives/98327"
 ],
 "lev_4": [
  "spikeziN",
  "https://liquipedia.net/commons/images/3/38/Leviat%C3%A1n_Rodrigo_spikeziN_Lombardi_2025.jpg",
  "https://liquipedia.net/valorant/SpikeziN"
 ],
 "xlg_4": [
  "NoMan",
  "https://liquipedia.net/commons/images/3/3c/NoMan_at_VALORANT_Masters_Santiago_2026.jpg",
  "https://liquipedia.net/valorant/NoMan"
 ]
});
Object.assign(MEDIA,{
 "qualtr0": [
  "Eternal Fire",
  "https://owcdn.net/img/6628980dcdaea.png",
  "https://www.vlr.gg/team/6392/eternal-fire"
 ],
 "qualtr1": [
  "PCIFIC Esports",
  "https://owcdn.net/img/656e2ae2b8a48.png",
  "https://www.vlr.gg/team/3478/pcific-esports"
 ],
 "qualtr2": [
  "Fire Flux Esports",
  "https://owcdn.net/img/68e6e1bcca45d.png",
  "https://www.vlr.gg/team/20085/fire-flux-esports"
 ],
 "qualtr3": [
  "Beşiktaş Esports",
  "https://owcdn.net/img/623de5ba6273f.png",
  "https://www.vlr.gg/team/2036/be-ikta-esports"
 ],
 "qualtr4": [
  "Trigon Titans",
  "https://owcdn.net/img/6afa21f3b97d6.png",
  "https://www.vlr.gg/team/23339/trigon-titans"
 ],
 "qualtr5": [
  "Misa Esports",
  "https://owcdn.net/img/6887b1d2edd20.png",
  "https://www.vlr.gg/team/19218/misa-esports"
 ],
 "qualtr7": [
  "team apanthe",
  "https://owcdn.net/img/6b00a5a2e4ba4.png",
  "https://www.vlr.gg/team/25427/team-apanthe"
 ],
 "qualmena1": [
  "Stallions Esports",
  "https://owcdn.net/img/68366aa3c10fd.png",
  "https://www.vlr.gg/team/18120/stallions-esports"
 ],
 "qualmena3": [
  "Gamax Esports",
  "https://owcdn.net/img/64c0df3369bcd.png",
  "https://www.vlr.gg/team/2290/gamax-esports"
 ],
 "qualeu0": [
  "Eintracht Frankfurt",
  "https://owcdn.net/img/659d1013d5cf5.png",
  "https://www.vlr.gg/team/14478/eintracht-frankfurt"
 ],
 "qualeu1": [
  "Natus Vincere Junior",
  "https://owcdn.net/img/62a4109ddbd7f.png",
  "https://www.vlr.gg/team/21715/natus-vincere-junior"
 ],
 "qualeu3": [
  "CGN Esports",
  "https://owcdn.net/img/60defafec983c.png",
  "https://www.vlr.gg/team/5214/cgn-esports"
 ],
 "qualeu4": [
  "UCAM Esports Club",
  "https://owcdn.net/img/5f7f77ef1e2f0.png",
  "https://www.vlr.gg/team/4616/ucam-esports-club"
 ],
 "qualeu5": [
  "MIR",
  "https://owcdn.net/img/67dd7a34bc5d2.png",
  "https://www.vlr.gg/team/17945/mir"
 ],
 "qualeu6": [
  "F9 EICAR",
  "https://owcdn.net/img/6873c999c300f.png",
  "https://www.vlr.gg/team/18494/f9-eicar"
 ]
});
Object.assign(MEDIA,{
 "qualeu13": [
  "Joblife",
  "https://owcdn.net/img/63a944e6cbe49.png",
  "https://www.vlr.gg/team/11232/joblife"
 ],
 "qualeu16": [
  "GIANTX",
  "https://owcdn.net/img/657b2f3fcd199.png",
  "https://www.vlr.gg/team/14419/giantx"
 ],
 "qualeu17": [
  "Enterprise Esports",
  "https://owcdn.net/img/68643d0b1c72b.png",
  "https://www.vlr.gg/team/876/enterprise-esports"
 ],
 "qualeu18": [
  "Aurora Gaming",
  "https://owcdn.net/img/6af4cc31af5f5.png",
  "https://www.vlr.gg/team/23727/aurora-gaming"
 ],
 "qualeu21": [
  "Pixel Lumina",
  "https://owcdn.net/img/6a9c93fa8e858.png",
  "https://www.vlr.gg/team/17177/pixel-lumina"
 ],
 "qualeu24": [
  "WIP Esports",
  "https://owcdn.net/img/695c9c861fe80.png",
  "https://www.vlr.gg/team/19391/wip-esports"
 ],
 "qualeu25": [
  "La Masia",
  "https://owcdn.net/img/67d238ec97f91.png",
  "https://www.vlr.gg/team/18025/la-masia"
 ]
});
MEDIA.qualmena0=['No Org No Problem','','https://www.vlr.gg/team/24602/no-org-no-problem'];
MEDIA.qualeu20=['xXxMasterProMegaTeamxXx','','https://www.vlr.gg/team/23693/xxxmasterpromegateamxxx'];
MEDIA.qualtr8=['TEAM NEXUS','https://owcdn.net/img/6af343b932e6e.png','https://www.vlr.gg/team/16870/team-nexus'];
MEDIA.qualtr9=['Zyne Esports','https://owcdn.net/img/6af0f1c88bc59.png','https://www.vlr.gg/team/23484/zyne-esports'];
const sponsorLogos=["https://cdn.offstage.gg/internal-uploads/images/895d745327bc6967711d5792cd5f516e9f26273e89fe8c1e252964a01e2a4d2f/original.png","https://seeklogo.com/images/H/hyperx-logo-3F033C043D-seeklogo.com.png","https://toppng.com/uploads/preview/red-bull-11526060408vstbabbj8x.png","https://images.seeklogo.com/logo-png/49/1/razer-logo-png_seeklogo-494802.png","https://toppng.com/uploads/preview/samsung-logo-png-hd-11661248803y9risowpmq.png","https://www.clipartmax.com/png/middle/39-396001_mercedes-benz-car-logo-png-brand-clipart-mercedes-benz.png"];
function profileImage(id, cls) {
  const entry = MEDIA[id];
  const custom=typeof Portrait==='undefined'?'':Portrait.get(id);
  if(custom)return '<img class="profile-art ready '+cls+'" src="'+custom+'" alt="">';
  if(['fut','kc','gm','vit'].includes(id))cls+=' light-plate';
  if (!/^[a-z0-9]+(?:_[0-9]+)?$/i.test(id)) return '';
  if(INITIALS.has(id))return '<img class="profile-art '+cls+'" loading="lazy" alt="Oyuncu monogramı" src="assets/initials/'+id+'.svg">';
  const local = 'assets/' + (id.includes('_') ? 'players/' : 'teams/') + id + '.png';
  return `<img class="profile-art ${cls}" loading="lazy" referrerpolicy="no-referrer" alt="${U.esc(entry?.[0] || '')}" src="${local}" data-remote="${entry?.[1] || (INITIALS.has(id)?'assets/initials/'+id+'.svg':'')}">`;
}
// Keep the local artwork visible until the remote image has decoded.
document.addEventListener('load', e=>{
  if (e.target.classList?.contains('profile-art')) e.target.classList.add('ready');
},true);
document.addEventListener('error', e=>{
  const img = e.target;
  if (!img.classList?.contains('profile-art')) return;
  const remote = img.dataset.remote;
  if (!remote) return img.remove();
  delete img.dataset.remote;
  img.src = remote;
},true);
