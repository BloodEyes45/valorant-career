const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const storage={},nodes={}
global.window=global;global.setInterval=()=>0;global.scrollTo=()=>{}
global.document={documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??={}}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
UI.toast=()=>{}

Game.newCareer('manager',{teamId:'bbl'})
const teamA=Game.team('bbl'),teamB=Game.team('fut')
for(const m of Object.values(MAPS)){
 const level=Passages.round(m)
 for(const id of m.siteIds){
   for(const p of m.sites[id].zone.cells){
     for(const spawn of [m.spawnA,m.spawnD]){
       const route=Spatial.findRoute(level,...spawn.cells[0],p.x,p.y)
       assert(route.length,m.name+' '+id)
       const end=route.at(-1);
       assert.equal(m.nav.plants[m.nav.at(end.x+.5,end.y+.5)],id)
     }
   }
 }
 for(const l of m.links){
   const route=Spatial.findRoute(level,l.x,l.y,l.u,l.v)
   assert(route[0]?.link,l.name)
   if(l.kind==='tp')assert(!Spatial.findRoute(level,l.u-2,l.v,l.u,l.v).length||Spatial.findRoute(level,l.u-2,l.v,l.u,l.v).some(p=>p.link===l))
   if(!l.both)assert(!Spatial.findRoute(level,l.u,l.v,l.x,l.y).some(p=>p.link===l))
 }
 const counts={}
 for(let seed=1;seed<=3;seed++){
 const r=Spatial.simMap({mapName:m.name,teamA,teamB,lineA:Game.lineupFor(teamA.id),lineB:Game.lineupFor(teamB.id),prefsA:{},prefsB:{},styleA:'balanced',styleB:'balanced',record:true,seed})
 for(const rd of r.replay){
   const moves=rd.events.filter(e=>e.e==='passage')
   for(const e of moves)counts[e.name]=(counts[e.name]||0)+1
   for(const f of rd.frames)for(let i=0;i<10;i++){
     const x=Math.floor(f[2+2*i]),y=Math.floor(f[3+2*i])
     if(!Navigation.valid(m,f[2+2*i],f[3+2*i])&&!moves.some(e=>e.i===i&&e.duration&&e.t<=f[0]+.01&&f[0]<=e.t+e.duration+.06))throw Error([m.name,x,y,f[0],i])
   }
 }
 }
 console.log(m.name,counts)
}
