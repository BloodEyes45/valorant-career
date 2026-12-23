// GitHub Pages reuses the image pack already stored in the previous release.
const fs=require('fs')
const portable=fs.readFileSync('dist/index.html','utf8')
const tag='<script type="application/json" id="media-pack">'
const first=portable.indexOf(tag),last=portable.indexOf('</script>',first)
if(first<0||last<0)throw Error('No media pack')
const web=portable.slice(0,first)+tag+'</script><script>\n'+
`(async()=>{
 const root=document.getElementById('app')
 root.innerHTML='<div style="padding:12vh 7vw;color:#87edd6;font:600 18px system-ui">VALORANT CAREER　/　3.0 BETA<br><br>Haritalar ve kadrolar yükleniyor…</div>'
 try{
  const res=await fetch('./v2.4.html')
  if(!res.ok)throw Error(res.status)
  const source=await res.text(),match=source.match(/id="media-pack">([^<]+)/)
  if(!match)throw Error('Media')
  document.getElementById('media-pack').textContent=match[1]
 }catch{
  document.getElementById('media-pack').textContent='{}'
 }
`+portable.slice(last+'</script><script>'.length).replace("document.addEventListener('DOMContentLoaded', function () {","(function () {").replace(/\}\);\s*\}\)\(\);\s*<\/script>\s*<\/body>/,'})();})();})();</script></body>')
new Function(web.split('</script><script>')[1].split('</script>')[0])
fs.writeFileSync('dist/web.html',web)
