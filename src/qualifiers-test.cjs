const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const storage={},nodes={}
global.window=global;global.setInterval=()=>0;global.scrollTo=()=>{}
global.document={documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??={}}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
UI.toast=()=>{}

for(const id of ['qualtr3','qualeu13','qualmena1','bbl','100t']){
 Game.newCareer('manager',{teamId:id})
 STATE.view='hub';STATE.tab='league'
 for(const region of ['tr','eu','mena','emea']){STATE.leagueRegion=region;UI.render();assert(!nodes.app.innerHTML.includes('NaN'))}
 for(let trial=0;trial<35;trial++){
   const c=STATE.career,api={regions:DB.regions.map(x=>x.id),str:Game.teamStrength,userTeam:()=>id,userRegion:()=>Game.team(id).region}
   for(const phase of ['kickoff','cup1','cup2']){
    c.phase=phase;Tour.startPhase(c,phase,api)
    let count=0
    do{
     const matches=Tour.roundMatches(c)
     const ids=matches.flatMap(m=>[m.a,m.b])
     assert.equal(new Set(ids).size,ids.length)
     for(const m of matches){assert(Game.team(m.a)&&Game.team(m.b));m.played=true;m.w=Math.random()<.5?m.a:m.b}
     assert(++count<40)
     if(!Tour.progress(c,c.round,api))break
     c.round++
    }while(true)
    assert.equal(new Set(c.tickets).size,4)
    const b=c.tour.brackets.emea
    assert.deepEqual(c.teams.filter(t=>t.region==='emea'&&Qualifiers.active(c,t.id)).map(t=>t.id).sort(),[...Qualifiers.partners,...c.tickets].sort())
    for(const path of Object.values(c.paths))assert(!path.ids.some(x=>Qualifiers.partners.includes(x)))
    assert.equal(c.paths.tr.winners.length,1)
    assert.equal(c.paths.eu.winners.length,2)
    assert.equal(c.paths.mena.winners.length,1)
    if(phase==='kickoff'){
      assert.equal(b.games.length,32)
      assert.equal(new Set([b.winner,b.runnerUp,b.third]).size,3)
      assert.equal(c.paths.eu.winners.length,2)
      assert.equal(c.paths.tr.winners.length,1)
      assert.equal(c.paths.mena.winners.length,1)
    }
    Tour.finishPhase(c,phase,api)
   }
 }
}
console.log('175 regional draws with both Cups OK')
