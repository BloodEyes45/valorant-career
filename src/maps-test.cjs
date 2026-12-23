const assert=require('node:assert/strict')
for(const m of Object.values(require('./js/maps.js'))){
 const start=m.spawnA.cells[0],queue=[start],seen=new Set([start.join()])
 for(const [x,y] of queue){
  for(const [i,j] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
   if(!m.rows[j]?.[i]||m.rows[j][i]==='#'||seen.has([i,j].join()))continue
   seen.add([i,j].join());queue.push([i,j])
  }
 }
 const targets=[...m.spawnA.cells,...m.spawnD.cells,[m.mid.x,m.mid.y]]
 for(const [id,s] of Object.entries(m.sites)){
  assert.equal(m.rows[s.cy][s.cx],id)
  targets.push([s.cx,s.cy])
 }
 assert.equal(new Set(targets.map(p=>p.join())).size,targets.length)
 for(const p of targets)assert(seen.has(p.join()),m.name+' '+p)
 console.log(m.name,seen.size)
}
