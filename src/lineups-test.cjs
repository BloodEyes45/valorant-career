const fs = require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const nodes={},storage={}
global.window=global
global.scrollTo=()=>{}
global.setInterval=()=>0
global.document={documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??={}}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
for(const mode of ['manager','player']){
  Game.newCareer(mode,{teamId:'fnc',player:{name:'test',role:'duelist',country:'TR',age:18,archetype:'aim'}})
  while(!Game.getUserMatch())Game.advanceWeek()
  const m=Game.getUserMatch()
  STATE.match={phase:'pre',m}
  UI.matchFns.html()
  const [p,q]=Game.lineupFor('fnc')
  const a=Lineups.agents('Ascent')
  STATE.editMap='Ascent'
  Lineups.set(p.id,a[q.id])
  assert.equal(Lineups.agents('Ascent')[q.id],a[p.id])
  DB.maps.forEach((map,i)=>{
    STATE.editMap=map
    Lineups.set(p.id,DB.allAgents[i])
    assert.equal(new Set(Object.values(Lineups.agents(map))).size,5)
  })
  assert(Game.load())
  DB.maps.forEach((map,i)=>assert.equal(Lineups.agents(map)[p.id],DB.allAgents[i]))
  const series=Game.simulateMatch(Game.getUserMatch(),true)
  series.maps.forEach((r,i)=>assert(series.replays[i].every(rd=>rd.gear[p.id].agent===DB.allAgents[DB.maps.indexOf(r.map)])))
  STATE.match=null
  console.log(mode,'11 maps, unique agents, save and live simulation OK')
}
