// Make a portable browser build. No server, bundler or internet required.
const fs=require('fs'),path=require('path')
const dir=process.argv[2]||'dist'
fs.mkdirSync(dir,{recursive:true})
const read=f=>fs.readFileSync(f,'utf8'),save=(f,data)=>fs.writeFileSync(path.join(dir,f),data)
const media={}
for(const s of fs.readdirSync('assets',{recursive:true})){
 const file='assets/'+s.replaceAll('\\','/')
 if(!/\.(jpg|png|svg|webp)$/i.test(file))continue
 const data=fs.readFileSync(file)
 const mime=file.endsWith('.svg')?'svg+xml':data[0]===255?'jpeg':data[0]===82?'webp':'png'
 media[file]='data:image/'+mime+';base64,'+data.toString('base64')
}
let html=read('index.html'),styles='',code=''
html=html.replace(/<link rel="?stylesheet"? href="?([^"? >]+)[^>]*>/g,(_,f)=>{styles+=read(f)+'\n';return ''})
html=html.replace(/<script src="([^"?]+)[^"]*"><\/script>/g,(_,f)=>{
 let s=read(f)
 if(f==='js/ui-match.js'||f==='js/workshop.js')s=s.replace(/\.src=('assets\/[^;\r\n}]+)/g,'.src=asset($1)')
 if(f==='js/ui.js')s=s.replace('    if (v === \'match\' && STATE.match','    resolveImages(app);\n    if (v === \'match\' && STATE.match').replace('  function closeModal()', '  function closeModal()').replace(' + html + \'</div></div>\';',' + html + \'</div></div>\';resolveImages(root);')
 code+='\n;/* '+f+' */\n'+s+'\n'
 return ''
})
const boot=`const packed=JSON.parse(document.getElementById("media-pack").textContent);
for(const key in packed){const [header,data]=packed[key].split(',');packed[key]=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:header.slice(5,-7)}))}
function asset(path){return packed[path]||path}
function resolveImages(el){for(const im of el.querySelectorAll('img[src^="assets/"]')){const s=im.getAttribute('src');if(packed[s])im.src=packed[s]}}
new MutationObserver(changes=>{for(const c of changes)for(const n of c.addedNodes)if(n.nodeType===1)resolveImages(n)}).observe(document.body,{subtree:true,childList:true});
`
styles=styles.replaceAll('../assets/maps/abyss.jpg',media['assets/maps/abyss.jpg'])
const escape=s=>s.replace(/<\/script/gi,'<\\/script')
html=html.replace('</head>',()=>'<style>'+styles+'</style></head>').replace('</body>',()=>'<script type="application/json" id="media-pack">'+JSON.stringify(media)+'</script><script>'+boot+escape(code)+'</script></body>')
new Function(boot+code)
save('index.html',html)
console.log('Portable build',Buffer.byteLength(html),Object.keys(media).length)
