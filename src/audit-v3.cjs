const fs=require('fs'),vm=require('vm'),assert=require('assert')
const app={},storage={}
global.setInterval=()=>0; global.window=global
global.scrollTo=()=>{}
global.document={documentElement:{},addEventListener(){},getElementById(){return app}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
UI.toast=()=>{}
const c=Game.newCareer('manager',{teamId:'bbl'})
const [teamA,teamB]=['bbl','fut'].map(Game.team)
const player=Game.lineupFor(teamA.id)[0]
Season.action({id:'reply0-'+player.id})
assert.equal(c.tactics.igl,player.id)
assert.equal(player.trust,65)
const phase=c.phase;c.phase='cup1';Season.action({id:'day'})
assert.equal(c.day,1)
c.phase=phase;c.day=0;Game.save();assert(Game.load())
for(const mapName of process.argv.length>2?process.argv.slice(2):DB.maps){
 const res=Spatial.simMap({mapName,teamA,teamB,lineA:Game.lineupFor(teamA.id),lineB:Game.lineupFor(teamB.id),prefsA:{},prefsB:{},styleA:'balanced',styleB:'balanced',record:true,seed:1027})
 const counts={}
 for(const r of res.replay){
   const k=r.how+'-'+(r.atkKey===r.w?'atk':'def')
   counts[k]=(counts[k]||0)+1
   assert(!(r.planter&&r.how==='elim'&&r.w===r.defKey))
   assert(r.frames.every(f=>f.length===42&&f.every(Number.isFinite)))
   for(const s of r.events.filter(e=>e.e==='shot')){
     const clouds=r.events.filter(e=>e.e==='smoke'&&e.t<s.t&&e.t+e.duration>s.t+.01).map(e=>({...e,on:true}))
     assert(Number.isFinite(s.x2)&&Number.isFinite(s.y2))
     if(s.hit)assert(!Spatial.smokeBlocked(clouds,s.x1,s.y1,s.x2,s.y2))
   }
 }
 console.log(mapName,res.sa,res.sb,counts)
}
