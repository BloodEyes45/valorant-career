const Studio = (() => {
  function home(language) {
    const c = STATE.career, selected = STATE.arena ?? 4;
    const map = DB.maps[selected];
    const mode = (action,number,title,desc) => `
      <button class="path" data-act="${action}">
        <small>// ${number}</small><strong>${title}</strong><span>${desc}</span><i>↗</i>
      </button>`;
    return `<div class="page home">
      <header class="topbar"><div class="brand"><b class="mark"></b>VALORANT <span>CAREER</span></div>${Season.home()}${language}</header>
      ${Exhibition.slots()}<section class="stage">
        <img id="panorama" alt="" src="${Art.mapArt(map)}">
        <div class="pitch">
          <div class="eyebrow">VCT &nbsp; / &nbsp; ${c?.season??Game.START_YEAR}</div>
          <h1>${L('SAHNE','THE STAGE')}<br><em>${L('SENİN.','IS YOURS.')}</em></h1>
          <p>${Qualifiers.categories.length} ${L('kategori','categories')} &nbsp; / &nbsp; ${DB.teams.length} ${L('takım','teams')} &nbsp; / &nbsp; ${DB.players.length} ${L('oyuncu','players')}</p>
          ${c ? `<button class="btn primary big" data-act="continueCareer">▶ &nbsp; ${L('Devam et','Continue')} · ${U.esc(Game.team(c.userTeamId).tag)} / ${c.season}</button>` : ''}
        </div>
        <div class="locator">⌖ &nbsp; <span id="location" aria-live="polite">${map}</span></div>
      </section>
      <div class="paths">
        ${mode('newManager','01',L('Menajer kariyeri','Manager career'),L('Kadroyu kur, transferleri yönet ve taktiğini belirle.','Build a roster, sign players and set tactics.'))}
        ${mode('newPlayer','02',L('Oyuncu kariyeri','Player career'),L('Rolünü seç, antrenman yap ve ilk beşe gir.','Choose a role, train and earn a starting spot.'))}
      </div>
      <div class="eyebrow gallery-label">${L('MENÜ ARKA PLANI','MENU BACKGROUND')} &nbsp; / &nbsp; ${DB.maps.length}</div>
      <div class="arenas">${DB.maps.map((m,i)=>`<button class="arena" data-act="arena" data-index="${i}" aria-pressed="${i===selected}">${Art.mapImg(m)}<span>${m}</span></button>`).join('')}</div>${Atlas.html()}`;
  }

  function journal() {
    const rows = STATE.career.journal || [];
    if (!rows.length) return '';
    const recent = rows.slice(0,5);
    const tally = new Map();
    rows.forEach(r=>r.maps.forEach(m=>{
      const t = tally.get(m.name) || {wins:0,total:0};
      t.total++;
      if(m.us>m.them) t.wins++;
      tally.set(m.name,t);
    }));
    const wins = rows.filter(r=>r.won).length;
    const tag = id=>U.esc(Game.team(id)?.tag || '?');
    return `<section class="card logbook">
      <div class="formline">${Film.button()}<h3>${L('Son maçlar','Recent matches')}</h3>
      ${recent.map(r=>`<b class="${r.won?'victory':'loss'}">${r.won?L('G','W'):L('M','L')}</b>`).join('')}</div>
      <p class="muted">${wins} / ${rows.length} ${L('seri kazanıldı','series won')} · ${Math.round(wins*100/rows.length)}%</p>
      <details><summary>${L('Harita performansı','Map performance')}</summary>
        ${[...tally].sort((a,b)=>b[1].total-a[1].total).map(([name,t])=>`<div class="mapline">${U.esc(name)}<progress max="${t.total}" value="${t.wins}"></progress>${t.wins}/${t.total}</div>`).join('')}
      </details>
      <div class="results-scroll">${rows.map((r,i)=>`<details><summary>
        <strong class="${r.won?'pos':'neg'}">${tag(r.club)} &nbsp; ${U.esc(r.score)} &nbsp; ${tag(r.rival)}</strong>
        <small>${U.esc(String(r.season))} · ${U.esc(Game.compLabel(r.comp,r.season))}</small></summary>
        ${r.maps.map(m=>`<div class="mapline">${U.esc(m.name)}<span></span><b class="${m.us>m.them?'pos':'neg'}">${Number(m.us)} – ${Number(m.them)}</b></div>`).join('')}
        <p>MVP · ${U.esc(r.mvp)}</p>${r.box?`<button class="btn small" data-act="viewReport" data-i="${i}">${L('Oyuncu istatistikleri','Player statistics')}</button>`:L('Bu eski kayıtta oyuncu tablosu yok.','No player data in this legacy save.')}</details>`).join('')}</div>
    </section>`;
  }
  return {home,journal};
})();
