const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const storage={},nodes={}
global.window=global;global.setInterval=()=>0;global.scrollTo=()=>{}
global.document={documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??={}}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
Game.newCareer('manager',{teamId:'tl'})
STATE.view='hub';STATE.tab='league';UI.toast=()=>{}
UI.render()
assert(nodes.app.innerHTML.includes('VCT 2027 Sezon Yolu'))
assert(nodes.app.innerHTML.includes('Devam ediyor'))
let c=STATE.career
c.budget=5000000
c.board.key='masters'
assert(!Game.objectiveText(c.board).includes('Tamamlandı'))
c.flags.masters=true
assert(Game.objectiveText(c.board).includes('Tamamlandı'))
const p=c.players.find(x=>x.name.toLowerCase()==='aspas')
assert(p&&Review.fee(p)>Game.valueFor(p))
assert(Review.send(p.id,1000,1000,2,0).ok)
Review.resolve(0,true)
assert.notEqual(p.teamId,c.userTeamId)
assert(Game.load());c=STATE.career
assert(Review.talks().includes('gelecek hafta'))
c.week++
assert(Review.talks().includes('Karşı teklif'))
const cost=Review.fee(Game.pl(p.id))
Review.resolve(0,true)
assert.equal(Game.pl(p.id).teamId,c.userTeamId)
assert.equal(c.budget,5000000-cost)
assert.equal(c.talks.length,0)
while(!Game.getUserMatch())Game.advanceWeek()
const active=Game.lineupFor('tl')
const reserve=c.players.find(x=>x.teamId==='tl'&&!active.includes(x))
reserve.energy=81
active[0].energy=63
c.training={intensity:'normal',focus:'rest'}
const m=Game.getUserMatch()
STATE.match={m,phase:'pre'}
Arena.veto();Arena.pick(0,true)
const html=Arena.veto()
assert(html.includes('Karar')&&html.includes('TL yasak')&&html.includes('TL seçim'))
Game.runUserMatch(false);STATE.match=null
Game.afterUserMatch()
assert.equal(active[0].energy,49);assert.equal(reserve.energy,85)
assert(Game.load())
assert.equal(STATE.career.journal[0].box.length,10)
Review.report(0)
assert(nodes['modal-root'].innerHTML.includes('ADR'))
console.log('Season, status, objective, pending transfers, counter, veto, recovery, match archive OK')
