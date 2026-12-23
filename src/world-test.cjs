const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const storage={},nodes={}
global.window=global;global.setInterval=()=>0;global.scrollTo=()=>{}
global.document={documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??={}}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
UI.toast=()=>{}
for(const t of DB.teams){
 Game.newCareer('manager',{teamId:t.id})
 STATE.view='hub';STATE.tab='club'
 const c=STATE.career
 assert.equal(c.teams.length,74)
 assert.equal(new Set(c.players.map(p=>p.id)).size,c.players.length)
 assert.equal(Game.lineupFor(t.id).length,5)
 assert.equal(c.leagues.filter(l=>l.tickets).flatMap(l=>l.clubs).length,30)
 const html=Office.html()
 assert(!html.includes('NaN'))
 assert(html.includes('Fire Flux')&&html.includes('Beşiktaş')&&html.includes('Vlad'))
 if(t.id==='bbl')assert(html.indexOf('KEY')<html.indexOf('coach-search'))
 if(t.id==='fut')assert(html.indexOf('Mavera')<html.indexOf('coach-search'))
 const before=c.budget
 Club.act({kind:'partner',id:5})
 assert.equal(c.budget,before)
 assert(!c.partner)
 Club.act({kind:'partner',id:0})
 assert.equal(c.budget,before+95000)
 assert(Club.html().includes('Logitech G'))
 Game.save();assert(Game.load())
}
console.log('All selectable careers, qualifier entries, staff, sponsor outcomes, saves OK')
