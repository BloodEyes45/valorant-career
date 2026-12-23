// VCT EMEA 2027 regional fields. IDs stay stable for existing saves.
const Qualifiers=(()=>{
 const fields={"tr":["qualtr0","qualtr1","qualtr2","qualtr3","qualtr4","qualtr5","openTR0","qualtr7","qualtr8","qualtr9"],"mena":["qualmena0","qualmena1","openMENA0","qualmena3"],"eu":["qualeu4","qualeu0","qualeu5","qualeu13","qualeu1","openMENA1","qualeu16","qualeu17","qualeu18","qualeu6","qualeu20","qualeu21","qualeu3","openTR1","qualeu24","qualeu25"]};
 const categories=DB.regions.concat([['eu','Avrupa Elemeleri','Europe Qualifiers'],['tr','Türkiye','Türkiye'],['mena','MENA','MENA']].map(([id,tr,en])=>({id,tr,en})));
 const category=id=>Object.keys(fields).find(k=>fields[k].includes(id));
 const partners=['bbl','fut','fnc','gm','vit','th','tl','kc'];
 const active=(c,id)=>c.openFinalists?.length===12?c.openFinalists.includes(id):partners.includes(id)||(c.tickets||[]).includes(id);
 const loser=m=>m.w===m.a?m.b:m.a;
 const win=m=>m.w;
 function fixture(a,b,bo,label,comp='qualifier'){
   if(!a||!b||a===b)throw Error('Invalid pairing '+a+' '+b);
   return {a,b,bo,sa:0,sb:0,w:null,played:false,comp,region:'emea',label}
 }
 function schedule(b,r,title,pairs,bo=3){
   b.rounds[r]={stage:title,title,matches:pairs.map(([a,d])=>fixture(a,d,bo,title))}
 }
 function swiss(b,r){
   const buckets={};
   for(const id of b.ids){
     const [w,l]=b.record[id];
     if(w<3&&l<3)(buckets[w+'-'+l]??=[]).push(id)
   }
   function pair(ids){
     if(!ids.length)return [];
     const [a,...rest]=ids;
     for(const d of rest.slice().reverse()){
       if(b.met[a].includes(d))continue;
       const next=pair(rest.filter(x=>x!==d));
       if(next)return [[a,d],...next]
     }
   }
   schedule(b,r,'İsviçre '+(r+1),Object.values(buckets).flatMap(ids=>pair(ids)||ids.slice(0,ids.length/2).map((a,i)=>[a,ids.at(-1-i)])))
 }
 function start(key,seed){
   const ids=fields[key].slice(),rng=U.rng(U.hash(seed+key));
   for(let i=ids.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
   const b={key,ids,rounds:{},winners:[],record:{},met:{}};
   for(const id of ids){b.record[id]=[0,0];b.met[id]=[]}
   if(key==='eu')swiss(b,0);
   if(key==='tr'){b.pool=ids.slice();b.quota=1;drawOpen(b,0)}
   if(key==='mena')schedule(b,0,'NA / ME · Yarı final',[[ids[2],ids[3]],[ids[0],ids[1]]]);
   return b
 }
 function advance(b,r){
   const ms=b.rounds[r]?.matches;if(!ms)return;
   const w=ms.map(win),l=ms.map(loser);
   for(const m of ms){
     b.record[m.w][0]++;b.record[loser(m)][1]++;
     b.met[m.a].push(m.b);b.met[m.b].push(m.a)
   }
   const next=(title,pairs,bo)=>schedule(b,r+1,title,pairs,bo);
   if(b.quota){
     b.pool=b.pool.filter(id=>!l.includes(id));
     if(b.pool.length===b.quota){b.winners=b.pool.slice();b.done=true}
     else drawOpen(b,r+1);
     return
   }
   if(b.key==='eu'){
     if(r<4)return swiss(b,r+1);
     if(r===4){
       const a=b.ids.filter(id=>b.record[id][0]===3).sort((x,y)=>b.record[x][1]-b.record[y][1]);
       return next('A/B · Yarı final',[[a[0],a[7]],[a[3],a[4]],[a[1],a[6]],[a[2],a[5]]])
     }
     if(r===5)return next('A/B · Bilet finali',[[w[0],w[1]],[w[2],w[3]]],5);
   }
   if(b.key==='tr'){
     if(r===0)return next('GSL · Kazananlar / Kaybedenler',[[w[0],w[1]],[l[0],l[1]],[w[2],w[3]],[l[2],l[3]]]);
     if(r===1)return next('GSL · Karar',[[l[0],w[1]],[l[2],w[3]]]);
     if(r===2){const a=b.rounds[1].matches;return next('Üst yarı final',[[a[0].w,w[1]],[a[2].w,w[0]]])}
     if(r===3)return next('Üst final / Alt tur',[w,l]);
     if(r===4)return next('Alt final',[[l[0],w[1]]],5);
     if(r===5)return next('Bilet finali',[[b.rounds[4].matches[0].w,w[0]]],5)
   }
   if(b.key==='mena'&&r===0)return next('Bilet finali',[w],5);
   b.winners=w;b.done=true
 }
 function drawOpen(b,r){
   const count=Math.min(Math.floor(b.pool.length/2),b.pool.length-b.quota);
   const pool=b.pool.slice(-count*2);
   schedule(b,r,b.pool.length===2?'Bilet finali':'Playoff • '+(r+1),pool.slice(0,count).map((a,i)=>[a,pool.at(-1-i)]),b.pool.length===2?5:3)
 }
 function prepare(c,api,phase){
   const cup=phase!=='kickoff';
   c.openFinalists=null;c.qualifierVersion=2;
   if(!cup)c.pathArchive={};
   else (c.pathArchive??={})[phase==='cup1'?'kickoff':'cup1']=c.paths;
   const home=c.teams.find(t=>t.id===c.userTeamId).region==='emea'?category(c.userTeamId):null;
   c.paths={};c.tickets=[];
   for(const key of Object.keys(fields)){
     const b=c.paths[key]=start(key,phase+c.season);
     if(key===home)continue;
     const rng=U.rng(U.hash(key+phase+'-qual-'+c.season));
     for(let r=0;!b.done;r++){
       for(const m of b.rounds[r].matches){
         const need=(m.bo+1)/2,p=Math.max(.16,Math.min(.84,.5+(api.str(m.a)-api.str(m.b))*.026));
         while(m.sa<need&&m.sb<need)rng()<p?m.sa++:m.sb++;
         m.w=m.sa>m.sb?m.a:m.b;m.played=true
       }
       advance(b,r)
     }
     c.tickets.push(...b.winners)
   }
   return c.paths[home]
 }
 // Positive references advance the winner, negative references drop the loser.
 const tree=[
   [['mena','gm'],['eu2','tr'],['th','eu1'],['fnc','bbl']],
   [['fut',1],['vit',2],['tl',3],['kc',4]],
   [[-1,-8],[-2,-7],[-3,-6],[-4,-5],[5,6],[7,8]],
   [[9,10],[11,12],[-9,-10],[-11,-12]],
   [[15,-13],[16,-14],[17,-16],[18,-15]],
   [[21,-19],[22,-20]],
   [[23,24],[13,14],[19,20]],
   [[-26,27],[25,-27]],
   [[29,-28]],
   [[26,28]]
 ];
 function draw(b,r){
   const read=x=>typeof x==='string'?(b.slots[x]||x):x>0?b.games[x].w:loser(b.games[-x]);
   const title=['Açılış','Üst çeyrek final','Üst / Orta','Orta / Alt','Orta / Alt','Alt eleme','Üst final / Orta / Alt','Orta final / Alt','Alt final','Büyük final'][r];
   b.rounds[r]={title,stage:'kickoff',matches:tree[r].map(([a,d],i)=>fixture(read(a),read(d),[26,28,30,31].includes(b.games.length+i)?5:3,title,'kickoff'))}
 }
 function main(c){
   const b={type:'emea27',rounds:{},games:[null],slots:{tr:c.paths.tr.winners[0],mena:c.paths.mena.winners[0],eu1:c.paths.eu.winners[0],eu2:c.paths.eu.winners[1]},qfTeams:[]};
   draw(b,0);return b
 }
 function step(b,r){
   b.games.push(...b.rounds[r].matches);
   if(r===1)b.qfTeams=b.rounds[1].matches.flatMap(m=>[m.a,m.b]);
   if(r===9){b.winner=b.games[31].w;b.runnerUp=loser(b.games[31]);b.third=b.games[30].w;b.done=true;return false}
   draw(b,r+1);return true
 }
 function table(b){
   const description={eu:'8 davet + iki açık elemeden 4’er takım • 3 galibiyetle ilk 8 • 2 ayrı BO5 final',tr:'4 davet + iki açık elemeden 2’şer takım • 2 GSL grubu • ilk ikiler çift eleme',mena:'Orta Doğu ve Kuzey Afrika’dan ikişer takım • tek eleme • BO5 final'};
   return '<p>'+(b.quota&&b.key==='tr'?'Türkiye • '+b.ids.length+' takım · tek eleme · BO5 final · 1 bilet':description[b.key])+'</p><table class="table"><thead><tr><th>Takım</th><th>G – M</th><th>Bilet</th></tr></thead><tbody>'+b.ids.slice().sort((a,d)=>Number(b.winners.includes(d))-Number(b.winners.includes(a))||b.record[d][0]-b.record[a][0]).map(id=>{
     const t=Game.team(id);
     return '<tr><td class="tcell">'+UI.crest(t)+U.esc(t.name)+'</td><td>'+b.record[id].join(' – ')+'</td><td>'+(b.winners.includes(id)?'✓ EMEA':'—')+'</td></tr>'
   }).join('')+'</tbody></table>'
 }
 return {partners,table,category,categories,fields,active,prepare,advance,main,step}
})();
