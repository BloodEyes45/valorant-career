// Simulation estimates from agent usage on the VLR profile URLs in media.js.
// Rating adjustments are capped at three points, not official player grades.
const Profiles=(()=>{
 const scout={
 "envy_3": [
  "sentinel",
  1,
  [
   "cypher",
   "chamber",
   "viper"
  ]
 ],
 "bbl_3": [
  "initiator",
  -2,
  [
   "fade",
   "sova",
   "tejo"
  ]
 ],
 "100t_0": [
  "sentinel",
  2,
  [
   "sage",
   "omen",
   "phoenix"
  ]
 ],
 "100t_1": [
  "sentinel",
  2,
  [
   "chamber",
   "brimstone",
   "cypher"
  ]
 ],
 "g2_1": [
  "flex",
  0,
  [
   "waylay",
   "omen",
   "sage"
  ]
 ],
 "100t_4": [
  "initiator",
  0,
  [
   "fade",
   "sova",
   "skye"
  ]
 ],
 "100t_3": [
  "duelist",
  -1,
  [
   "neon",
   "waylay"
  ]
 ],
 "100t_2": [
  "controller",
  1,
  [
   "omen",
   "harbor",
   "viper"
  ]
 ],
 "kru_1": [
  "sentinel",
  3,
  [
   "sage",
   "cypher",
   "viper"
  ]
 ],
 "kru_0": [
  "duelist",
  2,
  [
   "neon",
   "waylay",
   "raze"
  ]
 ],
 "g2_4": [
  "duelist",
  0,
  [
   "neon"
  ]
 ],
 "g2_3": [
  "controller",
  0,
  [
   "omen",
   "brimstone",
   "viper"
  ]
 ],
 "g2_2": [
  "initiator",
  3,
  [
   "fade",
   "skye",
   "sova"
  ]
 ],
 "loud_3": [
  "initiator",
  0,
  [
   "sova",
   "fade",
   "skye"
  ]
 ],
 "loud_2": [
  "sentinel",
  0,
  [
   "chamber",
   "waylay",
   "viper"
  ]
 ],
 "loud_1": [
  "flex",
  1,
  [
   "sage",
   "viper",
   "astra"
  ]
 ],
 "loud_0": [
  "duelist",
  -1,
  [
   "neon",
   "yoru",
   "waylay"
  ]
 ],
 "loud_4": [
  "controller",
  1,
  [
   "omen",
   "phoenix",
   "harbor"
  ]
 ],
 "mibr_1": [
  "sentinel",
  3,
  [
   "chamber"
  ]
 ],
 "mibr_2": [
  "initiator",
  3,
  [
   "fade",
   "sova",
   "skye"
  ]
 ],
 "mibr_4": [
  "controller",
  3,
  [
   "omen",
   "harbor",
   "brimstone"
  ]
 ],
 "sen_1": [
  "flex",
  1,
  [
   "chamber",
   "viper",
   "cypher"
  ]
 ],
 "sen_0": [
  "duelist",
  -1,
  [
   "neon",
   "waylay",
   "yoru"
  ]
 ],
 "sen_2": [
  "controller",
  0,
  [
   "harbor",
   "omen",
   "astra"
  ]
 ],
 "sen_3": [
  "initiator",
  0,
  [
   "fade",
   "sova",
   "vyse"
  ]
 ],
 "bbl_0": [
  "duelist",
  3,
  [
   "waylay",
   "phoenix",
   "raze"
  ]
 ],
 "bbl_1": [
  "duelist",
  0,
  [
   "neon",
   "yoru"
  ]
 ],
 "envy_0": [
  "controller",
  2,
  [
   "omen",
   "harbor",
   "viper"
  ]
 ],
 "envy_2": [
  "initiator",
  -2,
  [
   "fade",
   "skye",
   "sova"
  ]
 ],
 "envy_1": [
  "flex",
  2,
  [
   "phoenix",
   "vyse",
   "brimstone"
  ]
 ],
 "fnc_0": [
  "flex",
  2,
  [
   "chamber",
   "jett",
   "phoenix"
  ]
 ],
 "bbl_2": [
  "controller",
  1,
  [
   "omen",
   "astra",
   "harbor"
  ]
 ],
 "fnc_2": [
  "initiator",
  -1,
  [
   "sova",
   "fade",
   "skye"
  ]
 ],
 "fnc_1": [
  "duelist",
  -1,
  [
   "neon",
   "waylay"
  ]
 ],
 "fnc_3": [
  "controller",
  1,
  [
   "omen",
   "harbor",
   "brimstone"
  ]
 ],
 "fut_1": [
  "duelist",
  3,
  [
   "neon",
   "raze",
   "waylay"
  ]
 ],
 "fnc_4": [
  "controller",
  1,
  [
   "viper",
   "astra",
   "sage"
  ]
 ],
 "fut_2": [
  "controller",
  2,
  [
   "omen",
   "cypher",
   "brimstone"
  ]
 ],
 "fut_3": [
  "initiator",
  -1,
  [
   "fade",
   "sova",
   "skye"
  ]
 ],
 "fut_0": [
  "duelist",
  2,
  [
   "raze",
   "waylay",
   "jett"
  ]
 ],
 "gm_1": [
  "sentinel",
  0,
  [
   "vyse",
   "sage",
   "cypher"
  ]
 ],
 "fut_4": [
  "flex",
  0,
  [
   "cypher",
   "viper",
   "astra"
  ]
 ],
 "gm_3": [
  "duelist",
  2,
  [
   "neon",
   "raze"
  ]
 ],
 "gm_2": [
  "initiator",
  0,
  [
   "sova",
   "fade"
  ]
 ],
 "gm_0": [
  "flex",
  2,
  [
   "viper",
   "chamber",
   "yoru"
  ]
 ],
 "gm_4": [
  "controller",
  3,
  [
   "brimstone",
   "omen",
   "astra"
  ]
 ],
 "tl_0": [
  "duelist",
  0,
  [
   "neon",
   "yoru",
   "jett"
  ]
 ],
 "tl_4": [
  "sentinel",
  0,
  [
   "viper",
   "cypher",
   "vyse"
  ]
 ],
 "tl_1": [
  "duelist",
  0,
  [
   "raze",
   "waylay",
   "yoru"
  ]
 ],
 "tl_3": [
  "controller",
  0,
  [
   "omen",
   "brimstone",
   "harbor"
  ]
 ],
 "geng_3": [
  "initiator",
  3,
  [
   "fade",
   "skye"
  ]
 ],
 "geng_0": [
  "flex",
  2,
  [
   "chamber",
   "jett"
  ]
 ],
 "geng_1": [
  "initiator",
  1,
  [
   "sova",
   "skye",
   "sage"
  ]
 ],
 "geng_4": [
  "flex",
  -1,
  [
   "sage",
   "harbor",
   "phoenix"
  ]
 ],
 "t1_0": [
  "duelist",
  -2,
  [
   "waylay",
   "neon"
  ]
 ],
 "t1_1": [
  "flex",
  2,
  [
   "chamber",
   "phoenix",
   "jett"
  ]
 ],
 "drx_2": [
  "controller",
  0,
  [
   "omen",
   "astra",
   "brimstone"
  ]
 ],
 "t1_4": [
  "controller",
  0,
  [
   "viper",
   "omen",
   "cypher"
  ]
 ],
 "secret_0": [
  "initiator",
  1,
  [
   "fade",
   "sova"
  ]
 ],
 "secret_1": [
  "flex",
  2,
  [
   "cypher",
   "viper",
   "astra"
  ]
 ],
 "secret_3": [
  "controller",
  2,
  [
   "omen",
   "brimstone"
  ]
 ],
 "dfm_1": [
  "controller",
  0,
  [
   "omen",
   "harbor",
   "viper"
  ]
 ],
 "rrq_0": [
  "duelist",
  -1,
  [
   "yoru",
   "raze"
  ]
 ],
 "dfm_4": [
  "sentinel",
  -2,
  [
   "chamber",
   "viper",
   "veto"
  ]
 ],
 "zeta_1": [
  "duelist",
  -2,
  [
   "neon",
   "waylay"
  ]
 ],
 "rrq_3": [
  "controller",
  1,
  [
   "viper",
   "cypher",
   "omen"
  ]
 ],
 "rrq_4": [
  "controller",
  0,
  [
   "neon",
   "brimstone",
   "astra"
  ]
 ],
 "zeta_2": [
  "initiator",
  0,
  [
   "fade",
   "skye"
  ]
 ],
 "zeta_0": [
  "controller",
  -1,
  [
   "omen",
   "brimstone",
   "astra"
  ]
 ],
 "zeta_4": [
  "flex",
  0,
  [
   "sage",
   "viper",
   "sova"
  ]
 ],
 "nsf_1": [
  "controller",
  1,
  [
   "omen",
   "chamber",
   "brimstone"
  ]
 ],
 "nsf_2": [
  "flex",
  -1,
  [
   "yoru",
   "fade",
   "sova"
  ]
 ],
 "nsf_3": [
  "flex",
  1,
  [
   "viper",
   "chamber",
   "killjoy"
  ]
 ],
 "fs_2": [
  "duelist",
  2,
  [
   "waylay",
   "neon",
   "raze"
  ]
 ],
 "nsf_4": [
  "flex",
  1,
  [
   "omen",
   "fade",
   "sova"
  ]
 ],
 "ge_0": [
  "initiator",
  0,
  [
   "sova",
   "fade"
  ]
 ],
 "ge_2": [
  "flex",
  0,
  [
   "omen",
   "raze",
   "waylay"
  ]
 ],
 "ge_4": [
  "duelist",
  -2,
  [
   "neon",
   "raze",
   "jett"
  ]
 ],
 "titan_1": [
  "flex",
  2,
  [
   "omen",
   "deadlock",
   "killjoy"
  ]
 ],
 "kru_3": [
  "sentinel",
  1,
  [
   "cypher",
   "viper",
   "killjoy"
  ]
 ],
 "wolves_4": [
  "initiator",
  0,
  [
   "sova",
   "fade",
   "skye"
  ]
 ],
 "lev_0": [
  "flex",
  0,
  [
   "omen",
   "neon"
  ]
 ],
 "blg_2": [
  "duelist",
  0,
  [
   "phoenix",
   "waylay",
   "neon"
  ]
 ],
 "titan_4": [
  "initiator",
  0,
  [
   "sova",
   "omen",
   "fade"
  ]
 ],
 "lev_1": [
  "sentinel",
  0,
  [
   "chamber",
   "viper"
  ]
 ],
 "lev_2": [
  "flex",
  0,
  [
   "sage",
   "omen"
  ]
 ],
 "lev_3": [
  "initiator",
  0,
  [
   "fade",
   "sova"
  ]
 ],
 "vit_0": [
  "duelist",
  0,
  [
   "neon",
   "raze",
   "yoru"
  ]
 ],
 "vit_4": [
  "initiator",
  0,
  [
   "sova",
   "fade",
   "chamber"
  ]
 ],
 "vit_1": [
  "sentinel",
  0,
  [
   "chamber",
   "viper",
   "harbor"
  ]
 ],
 "vit_2": [
  "flex",
  0,
  [
   "sage",
   "yoru",
   "fade"
  ]
 ],
 "vit_3": [
  "controller",
  0,
  [
   "harbor",
   "astra",
   "omen"
  ]
 ],
 "prx_0": [
  "duelist",
  0,
  [
   "raze",
   "phoenix",
   "neon"
  ]
 ],
 "ag_3": [
  "duelist",
  0,
  [
   "phoenix",
   "waylay",
   "raze"
  ]
 ],
 "blg_0": [
  "duelist",
  0,
  [
   "neon",
   "chamber",
   "jett"
  ]
 ],
 "ag_2": [
  "initiator",
  0,
  [
   "fade",
   "sova",
   "skye"
  ]
 ],
 "ag_0": [
  "controller",
  0,
  [
   "omen",
   "harbor",
   "brimstone"
  ]
 ],
 "drg_2": [
  "sentinel",
  0,
  [
   "cypher",
   "sova",
   "viper"
  ]
 ],
 "drg_1": [
  "controller",
  0,
  [
   "omen",
   "harbor"
  ]
 ],
 "drg_0": [
  "duelist",
  0,
  [
   "neon",
   "yoru",
   "chamber"
  ]
 ],
 "blg_4": [
  "controller",
  0,
  [
   "omen",
   "harbor",
   "skye"
  ]
 ],
 "fpx_1": [
  "initiator",
  0,
  [
   "fade",
   "sova"
  ]
 ],
 "edg_1": [
  "initiator",
  0,
  [
   "sova",
   "fade"
  ]
 ],
 "edg_2": [
  "flex",
  0,
  [
   "phoenix",
   "chamber"
  ]
 ],
 "drg_3": [
  "duelist",
  0,
  [
   "waylay",
   "yoru",
   "phoenix"
  ]
 ],
 "edg_3": [
  "sentinel",
  0,
  [
   "cypher",
   "sage",
   "viper"
  ]
 ],
 "edg_4": [
  "duelist",
  0,
  [
   "waylay",
   "neon"
  ]
 ],
 "jdg_3": [
  "sentinel",
  0,
  [
   "cypher",
   "viper"
  ]
 ],
 "jdg_0": [
  "duelist",
  0,
  [
   "neon",
   "yoru"
  ]
 ],
 "nova_2": [
  "initiator",
  0,
  [
   "fade",
   "vyse",
   "sova"
  ]
 ],
 "nova_1": [
  "flex",
  0,
  [
   "viper",
   "chamber",
   "cypher"
  ]
 ],
 "jdg_2": [
  "controller",
  0,
  [
   "omen",
   "brimstone"
  ]
 ],
 "jdg_1": [
  "initiator",
  0,
  [
   "sova",
   "fade",
   "skye"
  ]
 ],
 "nova_4": [
  "controller",
  0,
  [
   "omen",
   "sova",
   "astra"
  ]
 ],
 "nova_3": [
  "flex",
  0,
  [
   "skye",
   "phoenix",
   "vyse"
  ]
 ],
 "trace_0": [
  "sentinel",
  0,
  [
   "chamber",
   "neon"
  ]
 ],
 "trace_1": [
  "controller",
  0,
  [
   "omen",
   "fade",
   "skye"
  ]
 ],
 "wolves_3": [
  "initiator",
  0,
  [
   "sova",
   "fade",
   "skye"
  ]
 ],
 "wolves_1": [
  "flex",
  0,
  [
   "cypher",
   "viper",
   "astra"
  ]
 ],
 "titan_0": [
  "duelist",
  0,
  [
   "neon",
   "phoenix",
   "yoru"
  ]
 ],
 "wolves_0": [
  "controller",
  0,
  [
   "viper",
   "astra",
   "cypher"
  ]
 ],
 "trace_4": [
  "duelist",
  0,
  [
   "neon",
   "sage"
  ]
 ],
 "titan_2": [
  "sentinel",
  0,
  [
   "sage",
   "cypher",
   "omen"
  ]
 ],
 "titan_3": [
  "controller",
  0,
  [
   "omen",
   "brimstone",
   "fade"
  ]
 ]
};
 const names=Object.fromEntries(DB.allAgents.map(a=>[a.toLowerCase().replace('/',''),a]));
 function preferences(p){
   const sample=scout[p.id];
   return sample?sample[2].map(x=>names[x]).filter(a=>a&&(p.role==='flex'||DB.agents[p.role]?.includes(a))):[];
 }
 for(const p of DB.players){
   const record=scout[p.id];if(!record)continue;
   p.role=record[0];p.roleShort=p.role[0];p.ovr=Math.min(97,p.ovr+record[1]);
 }
 for(const p of DB.players)if(p.name==='aspas'){p.ovr=94;p.role='duelist';p.roleShort='d'}
 function migrate(c){
   if(c.profileUpdate)return;
   for(const p of c.players){
     const record=scout[p.id];if(!record)continue;
     const previous=p.role;p.role=record[0];
     if(previous!==p.role&&c.tactics?.agents?.[p.id]&&p.role!=='flex'&&!DB.agents[p.role].includes(c.tactics.agents[p.id]))
       c.tactics.agents[p.id]=preferences(p)[0]||DB.agents[p.role][0];
   }
   c.profileUpdate=1;
 }
 return {preferences,migrate};
})();
