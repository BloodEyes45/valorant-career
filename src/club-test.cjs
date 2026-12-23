const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const storage={},nodes={buy:{value:'Eco'},plan:{value:'balanced'}}
global.window=global;global.setInterval=()=>0;global.scrollTo=()=>{}
global.document={documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??={}}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
Game.newCareer('manager',{teamId:'fnc'})
STATE.view='hub';STATE.tab='club'
UI.render()
assert(nodes.app.innerHTML.includes('Akademi'))
for(const kind of ['partner','kit','stripe','camp','scout','promote'])Club.act({kind,id:'0'})
assert(Game.load());const c=STATE.career
assert.equal(c.players.filter(x=>x.teamId==='fnc').length,6)
assert(c.stripe && c.partner && c.camp)
const target=c.players.find(p=>p.teamId==='bbl')
c.budget=5000000
assert(Game.makeOffer(target.id,1500000,100000,2,500).ok)
assert.equal(Game.lineupFor('bbl').length,5)
while(!Game.getUserMatch())Game.advanceWeek()
const m=Game.getUserMatch()
STATE.view='match'
for(const bo of [3,5]){
 STATE.match={phase:'pre',m:{...m,bo}}
 UI.render();Arena.pick(0);Arena.prepare()
 const v=STATE.match.veto
 assert.equal(new Set([...v.bans,...v.picks]).size,7)
 assert.equal(v.picks.length,bo)
}
const mt=STATE.match
mt.m=m;mt.veto=null;UI.render();Arena.prepare()
const series=Game.simulateMatch(m,true)
assert.deepEqual(series.mapNames,mt.veto.picks.slice(0,series.maps.length))
mt.res={m,series};mt.phase='live';mt.live={mapIdx:0,roundIdx:0,mode:'round'}
const id=Game.lineupFor('fnc')[0].id
assert.equal(series.replays[0][0].gear[id].cash,800)
nodes.plan.value='aggressive';nodes.buy.value='Spectre';UI.toast=()=>{}
Arena.order()
assert.deepEqual(mt.res.series.replays[0][0],series.replays[0][0])
assert.equal(mt.res.series.replays[0][1].gear[id].gun,'Spectre')
assert(mt.res.series.replays.flat().some(rd=>Object.values(rd.gear).some(g=>g.ult)))
assert(!m.played)
UI.matchFns.skip()
assert(m.played && c.posts.length===1 && c.journal.length===1)
assert(!Game.runUserMatch(false))
assert(Game.load()&&STATE.career.posts.length===1)
console.log('Club, transfers, veto, tactics, purchases, ultimate, live result and save OK')

