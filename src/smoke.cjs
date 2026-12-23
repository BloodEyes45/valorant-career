const fs=require('fs'),vm=require('vm'),assert=require('assert')
const app={},storage={}
global.setInterval=()=>0; global.window=global
global.scrollTo=()=>{}
global.document={documentElement:{},addEventListener(){},getElementById(){return app}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
UI.render()
assert(app.innerHTML.includes('SAHNE'))
for(const mode of ['manager','player']){
 Game.newCareer(mode,{teamId:DB.teams[0].id,player:{name:'İşık',age:17,country:'TR',role:'duelist',archetype:'aim'}})
 STATE.view='hub'; STATE.tab=mode==='manager'?'overview':'p_overview'
 UI.render()
 let steps=0
 while(STATE.career.phase!=='offseason' && ++steps<100){
 for(const m of STATE.career.weekMatches)if(!Game.team(m.a)||!Game.team(m.b)){console.log(steps,STATE.career.phase,m);process.exit(1)};if(Game.getUserMatch()){
 const match=Game.runUserMatch(!STATE.career.journal)
 assert(match)
 if(STATE.career.journal.length===1) assert(match.series.replays[0])
 assert(Math.max(...match.series.score) === (match.m.bo===5?3:2))
 const set=localStorage.setItem
 localStorage.setItem=()=>{throw Error()}
 assert(!Game.save());assert(STATE.career.lastMatch===match)
 localStorage.setItem=set
 assert(Game.load())
 assert(Game.importSave(Game.exportSave()))
 Game.afterUserMatch()
 } else Game.advanceWeek()
 UI.render()
 }
 console.log(mode,steps,STATE.career.phase,STATE.career.journal?.length)
 assert(steps<100 && STATE.career.journal.length)
 assert(Game.load())
 Game.startNextSeason()
 assert(Game.load())
 UI.render()
 assert(STATE.career.season===Game.START_YEAR+1)
 assert(!Game.importSave(btoa('{}')))
}


for(const n of [3,5]) assert(new Set(Engine.pickMaps(n,{},{},Math.random)).size===n)

for(const team of DB.teams){
 assert(MEDIA[team.id])
 assert.equal((Atlas.roster(team).match(/<article>/g)||[]).length,DB.players.filter(p=>p.teamId===team.id).length)
}
const [teamA,teamB]=STATE.career.teams
for(const mapName of DB.maps){
 assert(Atlas.board(mapName).includes('ATK'))
 const res=Spatial.simMap({mapName,teamA,teamB,lineA:Game.lineupFor(teamA.id),lineB:Game.lineupFor(teamB.id),prefsA:{},prefsB:{},styleA:'balanced',styleB:'balanced',record:true,seed:1027})
 assert(res.replay.length && res.sa!==res.sb)
 console.log(mapName,res.sa,res.sb)
}
