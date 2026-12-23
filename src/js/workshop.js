function Workshop(){
 UI.modal(`<div class="formline"><h3>Harita atölyesi</h3><button class="btn small" data-act="closeModal">Kapat</button></div>
 <div class="filmbar"><select id="wm">${DB.maps.map(n=>'<option>'+n+'</option>').join('')}</select>
 <select id="wt"><option value="test">Görüş testi</option><option value="12">Duvar</option><option value="0">Pencere</option><option value="1.1">Siper 1,1 m</option><option value="1.95">Kasa 1,95 m</option><option value="2.6">Kasa 2,6 m</option><option value="1">Rampa +</option><option value="-1">Rampa −</option><option value="custom">Özel kasa</option><option value="door">Kapı</option><option value="rope">Halat ↔</option><option value="tp">Portal →</option><option value="A">Spike A</option><option value="B">Spike B</option><option value="C">Spike C</option><option value="del">Sil</option></select>
 <label>Kasa (m) <input id="wh" type="number" min=".2" max="6" step=".1" value="2" style="width:64px"></label><button class="btn small" id="undo">Geri al</button><button class="btn small" id="output">JSON ↓</button>
 <button class="btn small primary" id="commit">Kaydet ve yenile</button></div>
 <canvas class="filmcv" id="work" width="1024" height="1024"></canvas><p id="status"></p><small>Görüş testi için iki zemin noktası seç. Düzenlemeler bu tarayıcıdaki tüm kariyerlere uygulanır. Harita değiştirmeden kaydet.</small>`)
 const $=id=>document.getElementById(id),cv=$('work'),g=cv.getContext('2d'),say=t=>$('status').textContent=t
 let m,preview,changes,img,point,history
 function paint(){
   const {w,h}=m.nav,walk=new Uint8Array(w*h)
   floorSpans[m.name].forEach((r,y)=>{for(let i=0;i<r.length;i+=2)walk.fill(1,y*w+r[i],y*w+r[i+1])})
   const relief=Relief.build(m,walk,w,changes)
   preview={...m,relief,nav:{...m.nav,walk}}
   const {cs,ox,oy}=m.img
   g.clearRect(0,0,1024,1024)
   if(m.schematic){g.save();g.translate(ox,oy);Terrain.paint(g,m,cs);g.restore()}else if(img.naturalWidth)g.drawImage(DetailedMap.render(m,img),0,0)
   g.save();g.translate(ox,oy);Relief.draw(g,preview,cs)
   g.strokeStyle='#ffed88';g.lineWidth=2
   g.fillStyle='#fff4b0';g.font='bold 15px sans-serif';for(const {x,y,h,u,v} of relief.applied){g.strokeRect(x*cs,y*cs,cs,cs);if(typeof h==='string')g.fillText(h,x*cs,(y+1)*cs);if(u!=null){g.beginPath();g.moveTo((x+.5)*cs,(y+.5)*cs);g.lineTo((u+.5)*cs,(v+.5)*cs);g.stroke()}}
   g.restore()
   say(m.name+' · '+relief.applied.length+' düzenleme')
 }
 function select(){m=MAPS[$('wm').value];changes=Relief.read(m.name);history=[];point=null;img=new Image();img.onload=paint;if(!m.schematic)img.src='assets/minimaps/'+m.name.toLowerCase()+'.png';paint()}
 $('wm').onchange=select;$('wt').onchange=()=>{point=null;paint()}
 cv.style.touchAction='none'
 let last=''
 cv.onpointermove=e=>{if(e.buttons===1&&['12','del','A','B','C'].includes($('wt').value))edit(e)}
 cv.onpointerdown=e=>{last='';cv.setPointerCapture(e.pointerId);edit(e)}
 function edit(e){
   const r=cv.getBoundingClientRect(),a=(e.clientX-r.left)*1024/r.width,b=(e.clientY-r.top)*1024/r.height,{cs,ox,oy}=m.img
   const u=(a-ox)/cs,v=(b-oy)/cs,x=Math.floor(u),y=Math.floor(v),mode=$('wt').value
   if(last===x+','+y)return
   last=x+','+y
   if(mode==='test'){
     if(!Navigation.valid(preview,u,v))return say('Yürünebilir bir nokta seç.')
     if(!point){paint();point=[u,v];g.fillStyle='#ffffff';g.fillRect(a-7,b-7,14,14);return say('Şimdi hedefi seç.')}
     const ok=Spatial.los(preview,...point,u,v);g.strokeStyle=ok?'#28ffb0':'#ff394f';g.lineWidth=6;g.beginPath();g.moveTo(ox+point[0]*cs,oy+point[1]*cs);g.lineTo(a,b);g.stroke();say(ok?'Görüş açık':'Görüş kapalı');point=null;return
   }
   let item={x,y,h:Number.isFinite(+mode)?+mode:mode}
   if(mode==='custom'){
     item.h=+$('wh').value
     if(!(item.h>=.2&&item.h<=6)||item.h===1)return say('0,2–6 m seç. 1 m rampa için ayrıldı.')
   }
   if(['tp','rope'].includes(mode)){
     if(!point){point=[x,y];return say('Çıkış noktasını seç.')}
     item={x:point[0],y:point[1],h:mode,u:x,v:y};point=null
   }
   history.push(changes)
   changes=changes.filter(t=>t.x!==item.x||t.y!==item.y)
   if(mode!=='del')changes.push(item)
   paint()
   if(changes.length>120||changes.length!==preview.relief.applied.length){changes=history.pop();paint();say('Geçiş, doğuş ve kurulum alanları korunuyor. Daha geniş bir zemin seç.')}
 }
 $('undo').onclick=()=>{changes=history.pop()||changes;point=null;paint()}
 $('output').onclick=()=>{const a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({map:m.name,changes}));a.download=m.name+'.json';a.click()}
 $('commit').onclick=()=>{try{localStorage.setItem('terrain24-'+m.name,JSON.stringify(changes));location.reload()}catch{say('Depolama dolu.')}}
 select()
}
