const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs')
for(const f of ['util','maps','passages','paths','relief','navigation','spatial'])
 vm.runInThisContext(fs.readFileSync('js/'+f+'.js','utf8'))
for(const m of Object.values(MAPS)){
 let full=0,partial=0
 for(const {x,y,h} of m.relief.boxes){
  assert(!Navigation.valid(m,x+.5,y+.5))
  const flat={...m,relief:{...m.relief,z:new Float32Array(m.nav.walk.length)}}; const ray=[flat,x-.16,y+.5,x+1.16,y+.5]
  if(h>2){assert(!Spatial.los(...ray));full++}
  if(h<1.5){assert(Spatial.los(...ray));assert(!Spatial.los(...ray,.85));partial++}
 }
 assert(full&&partial&&Math.max(...m.relief.z)>1)
 console.log(m.name,m.relief.boxes.length)
}

const w=24,walk=new Uint8Array(w).fill(1),z=new Float32Array(w),cover=new Float32Array(w)
const level={w:8,nav:{walk,at:x=>Math.floor(x*3)},relief:{z,cover}}
cover.fill(2,10,13)
assert(!Spatial.los(level,.5,1/6,7.5,1/6))
z.fill(3,0,3)
assert(Spatial.los(level,.5,1/6,7.5,1/6))
z.fill(4,15,18)
assert(!Spatial.los(level,.5,1/6,7.5,1/6))

for(const m of Object.values(MAPS)){
 const {w,walk}=m.nav
 for(const {x,y,axis,len,low,high} of m.relief.windows){
  const d=axis==='x'?1:w,i=y*w+x
  const pos=n=>[(n%w+.5)/3,(Math.floor(n/w)+.5)/3]
  assert(!walk[i])
  for(const [a,b] of [[i-d,i+len*d],[i+len*d,i-d]]){
   const ray=[m,...pos(a),...pos(b)]
   assert(Spatial.los(...ray),m.name+' sight '+i)
   assert(Spatial.trace(...ray,low-.1,low-.1)<1)
   assert(Spatial.trace(...ray,high+.1,high+.1)<1)
  }
 }
}
const corner={w:2,nav:{w:6,walk:new Uint8Array(36).fill(1),at:(x,y)=>Math.floor(y*3)*6+Math.floor(x*3)},relief:{z:new Float32Array(36),cover:new Float32Array(36)}}
corner.nav.walk[1]=0
assert(!Spatial.los(corner,1/6,1/6,.5,.5))
assert(!Spatial.los(corner,.5,.5,1/6,1/6))
assert.equal(Spatial.trace(corner,1/6,1/6,.5,1/6,1.6,1.6),.5)
corner.nav.walk[1]=1
corner.byCell={1:{open:false}}
assert(!Spatial.los(corner,.5,.5,1.5,.5))
corner.byCell[1].open=true
assert(Spatial.los(corner,.5,.5,1.5,.5))

const cloud={x:2,y:2,r:2.7,on:true}
assert(Spatial.smokeBlocked([cloud],0,2,4,2))
assert(!Spatial.smokeBlocked([cloud],2,2,2.8,2))
cloud.on=false
assert(!Spatial.smokeBlocked([cloud],0,2,4,2))
for(const m of Object.values(MAPS))for(const {x,y,axis,len} of m.relief.windows){
 const w=m.nav.w,d=axis==='x'?1:w,i=y*w+x
 const pos=n=>[(n%w+.5)/3,(Math.floor(n/w)+.5)/3]
 assert(!Spatial.walkLine(m,...pos(i-d),...pos(i+len*d)))
}
