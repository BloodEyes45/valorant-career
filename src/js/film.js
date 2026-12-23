const Portrait=(()=>{
 function get(id){try{const src=localStorage.getItem('portrait-'+id);return src?.startsWith('data:image/jpeg;base64,')?src:''}catch{return ''}}
 function choose(id,clear){
   if(clear){localStorage.removeItem('portrait-'+id);Office.refresh();return}
   const f=document.createElement('input');f.type='file';f.accept='image/jpeg,image/png,image/webp'
   f.onchange=async()=>{
     if(!f.files[0])return
     try{
       const im=await createImageBitmap(f.files[0]),cv=document.createElement('canvas'),d=Math.min(im.width,im.height)
       cv.width=cv.height=192
       cv.getContext('2d').drawImage(im,(im.width-d)/2,(im.height-d)/2,d,d,0,0,192,192)
       im.close();localStorage.setItem('portrait-'+id,cv.toDataURL('image/jpeg',.84));Office.refresh()
     }catch{UI.toast('Görsel okunamadı veya depolama dolu.',false)}
   };f.click()
 }
 return {get,choose}
})()
const Film=(()=>{
 let series,owner
 function store(s){if(!s.replays?.[0]?.length)return;series=s;owner=STATE.career}
 function button(){return series&&owner===STATE.career?'<button class="btn small primary" data-act="film">▶ Son detaylı seri</button>':''}
 function open(){
   if(!button())return
   const $=id=>document.getElementById('film-'+id)
   UI.modal(`<div class="formline"><b>Maç tekrarı</b><button class="btn small" data-act="closeModal">Kapat</button></div>
    <div class="filmbar"><select id="film-map">${series.maps.map((m,i)=>'<option value="'+i+'">'+m.map+'</option>').join('')}</select><select id="film-round"></select><select id="film-speed">${[.25,.5,1,2,4,8].map(v=>'<option '+(v===1?'selected':'')+'>'+v+'</option>').join('')}</select>×
    <button class="btn small" id="film-play">▶</button><button class="btn small" id="film-kill">Sonraki skor</button></div>
    <div class="filmbar"><label><input id="film-fov" type="checkbox"> Görüş</label><label><input id="film-fx" type="checkbox" checked> Yetenekler ve izler</label><label><input id="film-auto" type="checkbox"> Önemli anlar</label><button class="btn small" id="film-all">Takibi bırak</button></div>
    <canvas class="filmcv" id="film-cv" width="800" height="800"></canvas>
    <input type="range" min="0" step=".05" id="film-time" style="width:100%"><div id="film-info"></div><label><input type="checkbox" id="film-heat"> Ölüm ısı haritası</label> <label><input id="film-frags" type="checkbox"> Skor konumları</label><div id="film-report"></div><div id="film-stats"></div>`)
   const cv=$('cv'),g=cv.getContext('2d'),bar=$('time')
   let rows,rd,playing=false,base,kills,focus=null,markers=[]
   function report(){
     const team=series.teamA===STATE.career.userTeamId?'A':'B'
     const pct=a=>a.length?Math.round(100*a.filter(r=>r.w===team).length/a.length)+'%':'—'
     const sites=[...new Set(rows.map(r=>r.site))]
     const weapons={},agents={}
     const table=rows[0].atkPids.concat(rows[0].defPids).map(id=>{
       let attempts=0,clutches=0,kast=0,fk=0,fd=0,trades=0,deaths=0,frags=0,hs=0,dmg=0
       for(const r of rows){
         if(r.stats?.find(s=>s.pid===id)?.attempt)attempts++;if(r.cl?.pid===id)clutches++
         const k=r.events.filter(e=>e.e==='kill'),d=k.find(e=>e.v===id),a=k.filter(e=>e.k===id)
         if(k[0]?.k===id)fk++;if(k[0]?.v===id)fd++
         const trade=d&&k.some(e=>e.v===d.k&&e.t>=d.t&&e.t-d.t<=5)
         if(trade)trades++;if(d)deaths++
         if(!d||a.length||trade||k.some(e=>e.assists?.includes(id)))kast++
         frags+=a.length;hs+=a.filter(e=>e.hs).length;dmg+=r.stats?.find(s=>s.pid===id)?.dmg||0
         if(!focus||focus===id)for(const e of a){
           const w=e.gun||r.gear[id].gun,agent=r.gear[id].agent
           weapons[w]=(weapons[w]||0)+1;agents[agent]=(agents[agent]||0)+1
         }
       }
       return '<tr><td>'+U.esc(Game.pl(id)?.name||id)+'</td><td>'+frags+'/'+deaths+'</td><td>'+Math.round(dmg/rows.length)+'</td><td>'+Math.round(kast*100/rows.length)+'%</td><td>'+fk+'/'+fd+'</td><td>'+(deaths?Math.round(trades*100/deaths)+'%':'—')+'</td><td>'+(frags?Math.round(hs*100/frags)+'%':'—')+'</td><td>'+(attempts?Math.round(clutches*100/attempts)+'%':'—')+'</td></tr>'
     }).join('')
     const money=rows.map(r=>Object.entries(r.gear).reduce((s,[id,b])=>s+((r.atkKey===team?r.atkPids:r.defPids).includes(id)?b.cash:0),0))
     const chance=rows.map(r=>{
       const value=ids=>ids.reduce((n,id)=>n+(Game.pl(id)?.ovr||75)+({Operator:6,Vandal:5,Spectre:2,Ghost:1}[r.gear[id].gun]||0)+r.gear[id].armor/20,0)
       const sign=r.atkKey===team?1:-1
       return Math.round(100/(1+Math.exp(-sign*(value(r.atkPids)-value(r.defPids))/35)))
     })
     const summary=obj=>Object.entries(obj).map(([k,v])=>U.esc(k)+' '+v).join(' · ')
     $('report').innerHTML='<p>Hücum '+pct(rows.filter(r=>r.atkKey===team))+' · Savunma '+pct(rows.filter(r=>r.defKey===team))+' · '+sites.map(s=>s+' '+pct(rows.filter(r=>r.site===s))).join(' · ')+'</p><small>Tur öncesi tahmin · OVR ve ekipman</small><div class="trend">'+chance.map((v,i)=>'<i title="Tur '+(i+1)+' · %'+v+'" style="height:'+v+'%;background:'+(rows[i].w===team?'#4edbc1':'#e96b79')+'"></i>').join('')+'</div><small>Alım sonrası takım kredisi</small><div class="trend">'+money.map((v,i)=>'<i title="Tur '+(i+1)+' · '+v+'" style="height:'+Math.max(2,v*100/Math.max(1,...money))+'%"></i>').join('')+'</div><p>Skorlar · '+(focus?U.esc(Game.pl(focus)?.name||''):'Tümü')+'<br>'+summary(weapons)+'<br>'+summary(agents)+'</p><div style="overflow:auto"><table><tr><th>Oyuncu</th><th>K/D</th><th>ADR</th><th>KAST</th><th>FK/FD</th><th>Takas</th><th>HS / K</th><th>Clutch</th></tr>'+table+'</table></div>'
   }
   function draw(){
     const t=+bar.value,f=rd.frames.find(x=>x[0]>=t)||rd.frames.at(-1)
     if(!f||!base)return; base=UI.matchFns._baseMap(series.maps[+$('map').value].map)||base
     const ids=rd.atkPids.concat(rd.defPids)
     const s=800/base.cv.width,C=base.C*s,X=v=>(base.ox||0)*s+C*v,Y=v=>(base.oy||0)*s+C*v
     g.clearRect(0,0,800,800);g.drawImage(base.cv,0,0,800,base.cv.height*s)
     g.save();g.translate(X(0),Y(0));Relief.draw(g,base.map,C);g.restore()
     for(const e of rd.events){
       if(e.t>t||!$('fx').checked)continue
       if(['flash','trap'].includes(e.e)&&t-e.t<.45){g.strokeStyle='#fff4a6';g.beginPath();g.arc(X(e.x),Y(e.y),C*(e.r||2),0,7);g.stroke()}
       if(e.e==='shot'&&t-e.t<.18){g.strokeStyle='#ffd788';g.lineWidth=2;g.beginPath();g.moveTo(X(e.x1),Y(e.y1));g.lineTo(X(e.x2),Y(e.y2));g.stroke()}
       if(e.e==='smoke'&&t-e.t<(e.duration||13)){g.fillStyle='#e1f6ff77';g.beginPath();g.arc(X(e.x),Y(e.y),C*e.r,0,7);g.fill()}
     }
     for(const mode of ['heat','frags'])if($(mode).checked)for(const r of rows)for(const e of r.events.filter(e=>e.e==='kill')){
       const z=r.frames.find(v=>v[0]>=e.t)||r.frames.at(-1);if(!z)continue
       const j=mode==='heat'?e.vi:e.ki;if(focus&&focus!==(mode==='heat'?e.v:e.k))continue
       const x=X(z[2+j*2]),y=Y(z[3+j*2]),a=g.createRadialGradient(x,y,0,x,y,31)
       a.addColorStop(0,'#ffe467c0');a.addColorStop(.52,mode==='heat'?'#f7314680':'#27ffd980');a.addColorStop(1,'#ff444400');g.fillStyle=a;g.fillRect(x-32,y-32,64,64)
     }
     markers=[];ids.forEach((id,i)=>{
       if(f[1]&(1<<i))return
       const x=X(f[2+i*2]),y=Y(f[3+i*2])
       markers.push({x,y,id})
       if(focus===id){g.strokeStyle='#fff491';g.lineWidth=3;g.beginPath();g.arc(x,y,15,0,7);g.stroke()}
       if($('fov').checked&&(!focus||focus===id)&&Number.isFinite(f[32+i])){
         const m=base.map,px=f[2+i*2],py=f[3+i*2],eye=m.relief.z[m.nav.at(px,py)]+1.6
         const clouds=rd.events.filter(e=>e.e==='smoke'&&e.t<=t&&e.t+e.duration>t).map(e=>({...e,on:true}))
         g.fillStyle=i<5?'#ff516044':'#33e5bc44';g.beginPath();g.moveTo(x,y)
         for(let j=-24;j<=24;j++){
           const a=f[32+i]+j*Math.acos(.34)/24,d=m.name==='Breeze'?16:11.5,dx=Math.cos(a),dy=Math.sin(a)
           let len=d*Spatial.trace(m,px,py,px+d*dx,py+d*dy,eye,eye)
           for(let l=.9;l<len&&clouds.length;l+=.2)if(Spatial.smokeBlocked(clouds,px,py,px+dx*l,py+dy*l)){len=l;break}
           g.lineTo(x+C*dx*len,y+C*dy*len)
         }
         g.closePath();g.fill()
       }
       g.fillStyle=i<5?'#ff5263':'#24e2cd';g.beginPath();g.arc(x,y,11,0,7);g.fill()
       g.textAlign='center';g.font='bold 15px sans-serif';g.strokeStyle='#071321';g.lineWidth=4;g.fillStyle='white'
       const n=Game.pl(id)?.name||'?';g.strokeText(n,x,y-15);g.fillText(n,x,y-15)
     })
     const e=kills.filter(e=>e.t<=t).at(-1)
     $('info').textContent=t.toFixed(1)+' / '+rd.dur+' sn · '+(e?Game.pl(e.k)?.name+' → '+Game.pl(e.v)?.name:'İlk temas bekleniyor')
   }
   function select(){
     rd=rows[+$('round').value];bar.max=rd.dur;bar.value=0;kills=rd.events.filter(e=>e.e==='kill')
     $('stats').textContent='İlk skor · '+(Game.pl(kills[0]?.k)?.name||'—')+'   /   HS '+kills.filter(e=>e.hs).length+'   /   Takas '+kills.filter((e,i)=>kills.slice(0,i).some(p=>p.k===e.v&&e.t-p.t<5)).length
     draw()
   }
   function map(){
     const i=+$('map').value;rows=series.replays[i];base=UI.matchFns._baseMap(series.maps[i].map)
     $('round').innerHTML=rows.map((r,j)=>'<option value="'+j+'">Tur '+(j+1)+'</option>').join('');report();select()
   }
   cv.onclick=e=>{
     const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*800/b.width,y=(e.clientY-b.top)*800/b.height
     focus=markers.find(a=>Math.hypot(a.x-x,a.y-y)<18)?.id||null;report();draw()
   }
   $('all').onclick=()=>{focus=null;report();draw()}
   for(const k of ['fx','fov','frags'])$(k).onchange=draw
   $('map').onchange=map;$('round').onchange=select;bar.oninput=draw;$('heat').onchange=draw
   $('kill').onclick=()=>{bar.value=(kills.find(k=>k.t>+bar.value+.04)?.t??rd.dur)+.06;draw()}
   $('play').onclick=()=>{if(+bar.value>=rd.dur)bar.value=0;playing=!playing;$('play').textContent=playing?'Ⅱ':'▶'}
   map();let last=performance.now(),clock=0
   function frame(now){
     if(!cv.isConnected)return
     if(playing){
       if($('auto').checked){
         const next=kills.find(k=>k.t>+bar.value-.7)
         if(next&&next.t>+bar.value+1.2)bar.value=next.t-1.2
       }
       clock+=(now-last)/1000*+$('speed').value
       if(clock>=.05){bar.value=+bar.value+clock;clock=0;draw()}
       if(+bar.value>=rd.dur-.05){playing=false;$('play').textContent='▶'}
     }
     last=now;requestAnimationFrame(frame)
   }
   requestAnimationFrame(frame)
 }
 return {store,button,open}
})()
