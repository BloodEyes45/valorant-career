const fs=require('fs')
const portable=fs.readFileSync('dist/index.html','utf8')
const tag='<script type="application/json" id="media-pack">'
const first=portable.indexOf(tag),last=portable.indexOf('</script>',first)
const paths={},packs=[]
let size=0
for(const [key,value] of Object.entries(JSON.parse(portable.slice(first+tag.length,last)))){
 paths[key]=[]
 for(let i=0;i<value.length;){
  if(!packs.length||size>=690000){packs.push({});size=0}
  const chunk=value.slice(i,i+700000-size)
  packs.at(-1)[key]=chunk
  paths[key].push(packs.length-1)
  size+=chunk.length;i+=chunk.length
 }
}
packs.forEach((p,i)=>fs.writeFileSync('dist/img'+i+'.json',JSON.stringify(p)))
function initArt(paths){
 const cache=new Map(),active=new WeakMap()
 function packet(i){
  if(!cache.has(i))cache.set(i,fetch('media/'+i+'.json').then(r=>{if(!r.ok)throw Error('media');return r.json()}).catch(e=>{cache.delete(i);throw e}))
  return cache.get(i)
 }
 function loadArt(im,key){
  active.set(im,key)
  if(!paths[key]){im.src=key;return}
  Promise.all(paths[key].map(packet)).then(rows=>{
   if(active.get(im)===key)im.src=rows.map(row=>row[key]).join('')
  }).catch(()=>{if(active.get(im)===key)im.dispatchEvent(new Event('error'))})
 }
 function resolveImages(el){
  for(const im of el.matches?.('img[data-art]')?[el]:el.querySelectorAll('img[data-art]')){
   const key=im.dataset.art
   delete im.dataset.art
   loadArt(im,key)
  }
 }
 Object.assign(window,{loadArt,resolveImages})
 new MutationObserver(changes=>{for(const c of changes)for(const n of c.addedNodes)if(n.nodeType===1)resolveImages(n)}).observe(document.body,{subtree:true,childList:true})
}
let code=portable.slice(portable.indexOf(';/* js/',last),portable.lastIndexOf('</script>'))
 .replaceAll('<img src="','<img data-art="')
 .replace('e.target.src=fallback','loadArt(e.target,fallback)')
 .replace(/([\w.]+)\.src=asset\(([^;\n}]+)\)/g,'loadArt($1,$2)')
 .replace('im.src = src; iconCache','loadArt(im,src); iconCache')
 .replace("document.getElementById('panorama').src = Art.mapArt(DB.maps[STATE.arena]);","loadArt(document.getElementById('panorama'),Art.mapArt(DB.maps[STATE.arena]));")
 .replace(/<img [^>\n]*? src="/g,s=>s.replace(' src="',' data-art="'))
const boot='('+initArt+')('+JSON.stringify(paths)+');\n'
new Function(boot+code)
fs.writeFileSync('dist/web.html',portable.slice(0,first)+'<script>'+boot+code+'</script></body></html>')
console.log(packs.length,code.length,code.match(/.{0,40}src="assets.{0,20}/g))
