document.addEventListener('error',e=>{
  if(e.target.dataset?.mapFallback){
    const fallback=e.target.dataset.mapFallback;
    delete e.target.dataset.mapFallback;e.target.src=fallback
  }
},true);
const Atlas = (() => {
  function board(name) {
    const m=MAPS[name], {ox,oy,cs}=m.img;
    const marker=(x,y,label,cls)=>`<span class="pin ${cls}" style="left:${100*(ox+cs*x)/1024}%;top:${100*(oy+cs*y)/1024}%">${label}</span>`;
    const spawn=(s,label,cls)=>marker(s.cells[0][0]+.5,s.cells[0][1]+.5,label,cls);
    return `<div class="floor"><img src="${m.schematic?schematicImage(m):'assets/minimaps/'+name.toLowerCase()+'.png'}" data-map-fallback="assets/custom-maps/${name.toLowerCase()}.png" alt="${name}">
      ${spawn(m.spawnA,'ATK','atk')}${spawn(m.spawnD,'DEF','def')}
      ${name==='Bind'?'':marker(m.mid.x+.5,m.mid.y+.5,'MID','mid')}
      ${m.siteIds.map(id=>marker(m.sites[id].cx+.5,m.sites[id].cy+.5,id,'site')).join('')}</div>
      <div class="map-info"><div class="eyebrow">${L('TAKTİK HARİTA','TACTICAL MAP')}</div><h2>${name}${m.schematic?' · Şematik':''}</h2>
      <p>${m.siteIds.join(' / ')} · ${L('Spike kurulum bölgeleri','Spike sites')}</p>
      <p><b class="atk">ATK</b> ${L('Saldıranlar','Attackers')}</p><p><b class="def">DEF</b> ${L('Savunanlar','Defenders')}</p>
      ${name==='Bind'?'<p>A Kısa → B Kısa · B Uzun → A Lobi</p>':'<p><b class="mid">MID</b> '+L('Merkez rotasyon noktası','Central rotation point')+'</p>'}
      <button class="btn" data-act="cycleMap" data-delta="-1" aria-label="${L('Önceki','Previous')}">←</button>
      <button class="btn" data-act="cycleMap" data-delta="1">${L('Sonraki harita','Next map')} →</button></div>`;
  }
  function roster(t) {
    return `<div class="club-heading">${Art.crest(t,true)}<h2>${U.esc(t.name)}</h2></div>
      <div class="lineup-gallery">${DB.players.filter(p=>p.teamId===t.id).map(p=>`
      <article><div class="portrait">${Art.avatarImg(p.role,p.id,'big')}${profileImage(p.mediaId||p.id,'headshot')}</div>
      <b>${U.esc(p.name)}</b><small>${p.country} · ${p.ovr} OVR</small></article>`).join('')}</div>`;
  }
  function html() {
    return `<details class="card atlas"><summary>${L('Taktik haritaları incele','Explore tactical maps')}</summary>
      <div id="board">${board(DB.maps[STATE.arena??4])}</div></details>
      <details class="card atlas"><summary>${L('Takımlar ve başlangıç kadroları','Teams and starting rosters')}</summary>
      <select class="input" aria-label="${L('Takım','Team')}" data-change="clubGallery">${DB.teams.map(t=>`<option value="${t.id}">${U.esc(t.name)}</option>`).join('')}</select>
      <div id="club-roster">${roster(DB.teams[0])}</div>
      <small class="muted">${L('Fotoğraf ve logolar','Photos and logos')} · VLR.gg / owcdn.net · ${L('Görsel yüklenemezse yerel çizim gösterilir.','Local artwork appears if unavailable.')}</small></details>`;
  }
  return {html,roster,board};
})();
