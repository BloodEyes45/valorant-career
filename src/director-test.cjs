const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const storage={},nodes={friendly:{value:'vit'},plan:{value:'plans'},buy:{value:'Auto'}}
global.window=global;global.setInterval=()=>0;global.scrollTo=()=>{}
global.document={documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??={}}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
Game.newCareer('manager',{teamId:'bbl'})
STATE.view='hub';STATE.tab='club';UI.toast=()=>{}
let c=STATE.career
const start=c.budget
for(let n=0;n<2;n++)Club.act({kind:'camp'})
assert.equal(c.budget,start-24000)
assert(Club.html().includes('62/100'))
Club.act({kind:'scout'});Club.act({kind:'promote',id:0})
const p=c.players.at(-1),t=c.tactics,igl=t.igl
Office.act({kind:'swap',id:t.lineup.find(id=>id!==igl)+'|'+p.id})
assert.equal(t.igl,igl)
const sub=c.players.find(x=>x.teamId==='bbl'&&!t.lineup.includes(x.id))
Office.act({kind:'swap',id:igl+'|'+sub.id})
assert.equal(t.igl,sub.id)
assert.match(Game.renewContract(p.id,-1,2).msg,/pozitif/)
for(const id of [0,1])Office.act({kind:'hire',id})
assert.equal(Object.keys(c.staff).length,2)
for(const kind of ['friendly','accept']){
 Exhibition.act({kind,id:0});Arena.veto();Arena.prepare()
 const r=Game.runUserMatch(false)
 assert(r&&r.series.maps.length)
 STATE.match=null
}
assert.equal(c.week,0);assert.equal(Object.keys(c.cp).length,0)
Game.save();Game.slot(2);assert(!Game.hasSave());Game.newCareer('manager',{teamId:'tl'});Game.slot(1);assert(Game.load());c=STATE.career
assert.equal(c.userTeamId,'bbl')
assert.equal(c.teams.length,74)
assert.equal(c.players.filter(p=>!p.teamId).length,45)
let steps=0
for(let year=0;year<2;year++){
 while(c.phase!=='offseason'&&steps++<155){
   const seen=new Set()
   for(const m of c.weekMatches){
     for(const id of [m.a,m.b]){
       assert(Game.team(id)&&!seen.has(id),[c.phase,c.round,id].join('/'))
       assert.equal(Game.lineupFor(id).length,5)
       seen.add(id)
     }
   }
   if(Game.getUserMatch()){Game.runUserMatch(false);Game.afterUserMatch()}else Game.advanceWeek()
   if(steps%9===0){assert(Game.load());c=STATE.career}
 }
 assert.equal(c.phase,'offseason')
 assert.equal(new Set(c.champSeeds).size,16)
 assert.equal(Object.keys(c.events).length,6)
 console.log(c.season,c.week,'weeks',c.players.length,'players',JSON.stringify(c).length,'bytes approx')
 Game.startNextSeason()
}
console.log('BBL camp, swaps, wages, staff, scrims, slots, reloads and two seasons OK')
