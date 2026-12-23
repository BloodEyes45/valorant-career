const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const storage={},nodes={}
global.window=global;global.setInterval=()=>0;global.scrollTo=()=>{}
global.document={documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??={}}}
global.localStorage={getItem:k=>storage[k],setItem(k,v){storage[k]=v}}
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^?]+)/g))vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})
UI.toast=()=>{}
STATE.view='home';UI.render()
assert(nodes.app.innerHTML.includes('YENİ ·'))
Season.action({id:'notes'})
assert.equal(nodes['modal-root'].innerHTML.split('<article>').length,13)
assert(!nodes.app.innerHTML.includes('YENİ ·'))
const c=Game.newCareer('manager',{teamId:'bbl'})
STATE.view='hub';STATE.tab='overview';UI.render()
assert(nodes.app.innerHTML.includes('Tesisler'))
const start=c.budget
Season.action({id:'up6'})
assert.equal(start-c.budget,15000)
const p=Game.lineupFor('bbl')[0]
Season.action({id:'promise-'+p.id})
Season.result(c)
assert.equal(c.promises.length,0)
const target=c.players.find(p=>p.teamId==='fut')
assert(Game.makeOffer(target.id,1000000,50000,2,0,true).ok)
assert.equal(c.dues[0].balance,477000)
for(let i=1;i<=6;i++){c.week=i;Season.weekly(c)}
assert.equal(c.dues.length,0)
for(const m of Object.values(MAPS)){
 const {w,h}=m.nav,walk=new Uint8Array(w*h)
 floorSpans[m.name].forEach((r,y)=>{for(let i=0;i<r.length;i+=2)walk.fill(1,y*w+r[i],y*w+r[i+1])})
 let placed=false
 for(let y=1;y<m.h&&!placed;y++)for(let x=1;x<m.w&&!placed;x++){
  if(!walk[(3*y+1)*w+3*x+1])continue
  const a=walk.slice(),b=Relief.build(m,a,w,[{x,y,h:12}])
  if(b.applied.length){placed=true;assert(!a[(3*y+1)*w+3*x+1])}
 }
 assert(placed,m.name)
}
console.log('notes, promises, facilities, financing, map editor OK')
