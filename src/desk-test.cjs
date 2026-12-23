const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const storage={},nodes={}
global.window=global;global.setInterval=()=>0;global.scrollTo=()=>{}
global.document={documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??={}}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
UI.toast=()=>{}
Game.newCareer('manager',{teamId:'qualtr8'})
let c=STATE.career
const tick=n=>{c.week=n;Desk.weekly(c);return c.inbox.at(-1)}
let o=tick(1)
assert(UI.inboxList().includes('Karşı teklif'))
Desk.respond(c,o.id,'counter',o.fee+1)
assert.equal(o.counter,o.fee)
assert(Game.acceptOffer(o.id).ok)
assert(!Game.acceptOffer(o.id).ok)
let msg=tick(2)
assert.equal(msg.type,'request')
assert(Game.acceptOffer(msg.id).ok)
let coach=tick(3)
assert.equal(coach.coach,c.staff.head)
Game.rejectOffer(coach.id)
let player=tick(5)
assert(player.loan&&Game.acceptOffer(player.id).ok)
assert.equal(Desk.reserved(c),1)
let loan=tick(7)
assert(loan.loan&&Game.acceptOffer(loan.id).ok)
assert.equal(c.staff.head,undefined)
Game.save();assert(Game.load());c=STATE.career
tick(11)
assert.equal(Game.pl(player.pid).teamId,c.userTeamId)
tick(13)
assert.equal(c.staff.head,loan.coach)
assert.equal(Desk.reserved(c),0)
let last
for(const phase of ['kickoff','cup1','cup2']){
 c.phase=phase
 const pool=Arena.poolMaps()
 assert.equal(new Set(pool).size,7)
 if(last)assert.equal(pool.filter(m=>!last.includes(m)).length,2)
 last=pool
 for(const n of [3,5]){
 const maps=Engine.pickMaps(n,c.mapPrefs.bbl,c.mapPrefs.fut,Math.random)
 assert.equal(new Set(maps).size,n)
 assert(maps.every(m=>pool.includes(m)))
 }
}
console.log('desk, loans, saves and map pools OK')
