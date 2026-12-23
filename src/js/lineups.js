const Lineups=(()=>{
  const team=()=>STATE.career.userTeamId;
  const line=()=>Game.lineupFor(team());
  const key=map=>team()+'|'+map;
  function agents(map,defaults=false){
    const saved=defaults?{}:STATE.career.mapAgents?.[key(map)]||{};
    const result={},used=new Set();
    for(const p of line()){
      const a=saved[p.id];
      if(DB.allAgents.includes(a)&&!used.has(a)){result[p.id]=a;used.add(a)}
    }
    for(const p of line()){
      if(result[p.id])continue;
      const a=[UI.agentFor(p),...(DB.agents[p.role]||[]),...DB.allAgents].find(x=>DB.allAgents.includes(x)&&!used.has(x));
      result[p.id]=a;used.add(a);
    }
    return result;
  }
  function maps(){
    const v=STATE.match?.veto;
    return v?[...v.picks,...Arena.poolMaps().filter(x=>!v.bans.includes(x)&&!v.picks.includes(x))]:DB.maps;
  }
  function editor(){
    const pool=maps(),map=pool.includes(STATE.editMap)?STATE.editMap:pool[0];
    STATE.editMap=map;
    const plan=agents(map);
    return `<section class="playbook card" id="playbook">
      <div class="pb-head"><h3>${L('Ajan seçimi','Agent selection')} · ${map} · ${STATE.career.mapAgents?.[key(map)]?L('Özel','Custom'):L('Genel','Default')}</h3>
      <button class="btn small" data-act="resetAgents">${L('Varsayılan','Reset')}</button></div>
      <div class="pb-maps">${pool.map(x=>`<button data-act="editMap" data-map="${x}" aria-pressed="${x===map}">${x}${STATE.career.mapAgents?.[key(x)]?' ✓':''}</button>`).join('')}</div>
      <div class="pb-players">${line().map(p=>`<label>${Art.agentImg(plan[p.id])}<span><b>${U.esc(p.name)}</b> · ${p.ovr}</span>
      <select aria-label="${U.esc(p.name)}" data-change="mapAgent" data-pid="${p.id}">${Object.entries(DB.agents).map(([role,arr])=>`<optgroup label="${roleName(role)}">${arr.map(a=>`<option ${a===plan[p.id]?'selected':''}>${a}</option>`).join('')}</optgroup>`).join('')}</select></label>`).join('')}</div>
      <small class="muted">${L('Haritaya kaydedilen beşli genel seçimlerin önüne geçer. Varsayılan ile genel plana dön. Çakışan ajanlar yer değiştirir.','Saved map lineups override general picks. Reset restores defaults. Duplicate picks swap.')}</small></section>`;
  }
  function refresh(map){
    STATE.editMap=map;
    UI.$('playbook').outerHTML=editor();
  }
  function set(pid,a){
    const map=STATE.editMap,plan=agents(map);
    if(!plan[pid]||!DB.allAgents.includes(a))return;
    const owner=Object.keys(plan).find(id=>plan[id]===a);
    if(owner)plan[owner]=plan[pid];
    plan[pid]=a;
    (STATE.career.mapAgents??={})[key(map)]=plan;
    Game.save();refresh(map);
  }
  function reset(){
    if(STATE.career.mapAgents)delete STATE.career.mapAgents[key(STATE.editMap)];
    Game.save();refresh(STATE.editMap);
  }
  return {agents,editor,set,reset,refresh};
})();
