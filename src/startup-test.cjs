const fs=require('fs'),vm=require('vm'),assert=require('node:assert')
const html=fs.readFileSync('dist/web.html','utf8')
assert(!html.includes("fetch('./v2.4.html')"))
let ready
const app={querySelectorAll(){return []},style:{}}
global.window=global
global.document={documentElement:{},body:{},getElementById(){return app},addEventListener(k,f){if(k==='DOMContentLoaded')ready=f}}
global.MutationObserver=class{observe(){}}
global.localStorage={getItem(){return null},setItem(){}}
global.scrollTo=()=>{}
global.fetch=()=>new Promise(()=>{})
global.setInterval=()=>0
vm.runInThisContext(html.split('<script>').pop().split('</script>')[0],{filename:'beta.js'})
ready()
assert(app.innerHTML?.includes('data-act'))
console.log('Start without network OK',app.innerHTML.length)
const manifest=JSON.parse(html.split('})({"assets/').length>1?'{"assets/'+html.split('})({"assets/')[1].split(');\n')[0]:'{}')
const packed=JSON.parse(fs.readFileSync('dist/index.html','utf8').split('id="media-pack">')[1].split('</script>')[0])
const cache={}
for(const [key,data] of Object.entries(packed))assert(manifest[key].map(i=>(cache[i]??=JSON.parse(fs.readFileSync('dist/img'+i+'.json')))[key]).join('')===data,key)
console.log('Media OK',Object.keys(packed).length)
