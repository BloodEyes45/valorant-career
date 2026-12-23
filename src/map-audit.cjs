const fs=require('fs'),z=require('zlib'),maps=require('./js/maps.js')
global.MAPS=maps;require('./js/passages.js')
function read(name){
 const b=fs.readFileSync('assets/minimaps/'+name.toLowerCase()+'.png'),parts=[]
 for(let i=8;i<b.length;){const n=b.readUInt32BE(i);if(b.toString('ascii',i+4,i+8)==='IDAT')parts.push(b.subarray(i+8,i+8+n));i+=12+n}
 const raw=z.inflateSync(Buffer.concat(parts)),data=Buffer.alloc(1024*4096)
 if(b[25]!==6||raw.length!==4097*1024)throw Error(name)
 for(let i=0,p=0;i<raw.length;){
 const t=raw[i++]
 for(let j=0;j<4096;j++,p++){
 const a=j>=4?data[p-4]:0,d=data[p-4096]||0,c=j>=4?data[p-4100]||0:0
 const pa=Math.abs(d-c),pb=Math.abs(a-c),pc=Math.abs(a+d-2*c)
 const pred=t===0?0:t===1?a:t===2?d:t===3?(a+d)>>1:pa<=pb&&pa<=pc?a:pb<=pc?d:c
 data[p]=raw[i++]+pred
 }}
 return data
}
const output={},plants={}
for(const m of Object.values(maps)){
 const buf=read(m.name),{cs,ox,oy}=m.img
 function open(x,y){
  const u=Math.floor(ox+x*cs),v=Math.floor(oy+y*cs)
  if(u<0||v<0||u>=1024||v>=1024)return false
  const i=(v*1024+u)*4
  return buf[i+3]>100&&buf[i]>50&&buf[i]<225
 }
 const scale=3,w=m.w*scale,h=m.h*scale,grid=new Uint8Array(w*h)
 for(let i=0;i<grid.length;i++){
  const x=(i%w+.5)/scale,y=(Math.floor(i/w)+.5)/scale
  let n=0
  for(let a of [-.12,0,.12])for(let b of [-.12,0,.12])if(open(x+a,y+b))n++
  grid[i]=n>=5?1:0
 }
 const start=([x,y])=>(y*3+1)*w+x*3+1
 const q=[start(m.spawnA.cells[0])]
 for(const i of q){grid[i]=2;for(const j of [i-1,i+1,i-w,i+w])if(grid[j]===1&&Math.abs(i%w-j%w)<=1){grid[j]=2;q.push(j)}}
 const sites=plants[m.name]={};
 for(const id of m.siteIds)sites[id]=[];
 for(const i of q){
   const x=(i%w+.5)/3,y=(Math.floor(i/w)+.5)/3
   const p=4*(Math.floor(oy+cs*y)*1024+Math.floor(ox+cs*x))
   if(buf[p]-buf[p+2]<15||Math.abs(buf[p]-buf[p+1])>8)continue
   const distance=id=>Math.hypot(m.sites[id].cx+.5-x,m.sites[id].cy+.5-y)
   const id=m.siteIds.slice().sort((a,b)=>distance(a)-distance(b))[0]
   if(distance(id)<6)sites[id].push(i)
 }
 console.log('sites',Object.values(sites).map(a=>a.length).join(','))
 const points=[...m.spawnA.cells,...m.spawnD.cells,...m.links.flatMap(a=>[[a.x,a.y],[a.u,a.v]]),...Object.values(m.sites).map(s=>[s.cx,s.cy])]
 console.log(m.name,q.length,grid.filter(a=>a===1).length,points.filter(p=>grid[start(p)]!==2))
 if(points.some(p=>grid[start(p)]!==2))throw Error('Invalid anchor '+m.name)
 output[m.name]=Array.from({length:h},(_,y)=>{
  const spans=[]
  for(let x=0;x<w;x++)if(grid[y*w+x]===2){
    spans.push(x)
    while(x+1<w&&grid[y*w+x+1]===2)x++
    spans.push(x+1)
  }
  return spans
 })
}
fs.writeFileSync('js/paths.js','// Generated from local minimaps by map-audit.cjs. Half-open spans.\nconst floorSpans='+JSON.stringify(output)+';\nconst plantCells='+JSON.stringify(plants)+';\n')
