// Three subcells per axis, in the same world units as the replay.
const Navigation=(()=>{
  const factor=3;
  function init(m){
    const w=m.w*factor,h=m.h*factor,walk=new Uint8Array(w*h);
    floorSpans[m.name].forEach((row,y)=>{
      for(let i=0;i<row.length;i+=2)walk.fill(1,y*w+row[i],y*w+row[i+1])
    });
    m.relief=Relief.build(m,walk,w);
    for(const {x,y,h:kind,u,v} of m.relief.applied){
      if(kind==='door')m.gates.push({x,y,w:1,h:1,kind:'switch',name:'Atölye kapısı',id:m.gates.length})
      if(kind==='tp'||kind==='rope'){
        const link={kind,x,y,u,v,name:kind==='tp'?'Portal':'Halat',duration:kind==='tp'?0:.85,both:kind==='rope'}
        m.links.push(link);m.exits[y*m.w+x]=link
        if(link.both)m.exits[v*m.w+u]={...link,x:u,y:v,u:x,v:y}
      }
      if(m.siteIds.includes(kind)){
        const i=(3*y+1)*w+3*x+1
        for(const id of m.siteIds)if(plantCells[m.name][id].includes(i)&&id!==kind&&plantCells[m.name][id].length>1)plantCells[m.name][id]=plantCells[m.name][id].filter(n=>n!==i)
        if(!plantCells[m.name][kind].includes(i))plantCells[m.name][kind].push(i)
      }
    }
    const centers=new Int32Array(m.w*m.h).fill(-1);
    const parent=new Int32Array(w*h),links={},room=new Int32Array(w*h);
    const at=(x,y)=>Math.floor(y*factor)*w+Math.floor(x*factor);
    const tiles=m.rows.map(row=>row.split(''));
    for(let i=0;i<walk.length;i++){
      const a=i%w,b=Math.floor(i/w),x=Math.floor(a/3),y=Math.floor(b/3),cell=y*m.w+x;
      parent[i]=cell;
      if(!walk[i])continue;
      if(tiles[y][x]==='#')tiles[y][x]='.';
      const old=centers[cell];
      if(old<0||Math.abs(a%3-1)+Math.abs(b%3-1)<Math.abs(old%3-1)+Math.abs(Math.floor(old/w)%3-1))centers[cell]=i;
      if(m.rooms[cell])room[i]=m.rooms[cell]
    }
    for(const [from,link] of Object.entries(m.exits)){
      const to=centers[link.v*m.w+link.u];
      if(centers[from]<0||to<0)throw Error(link.name);
      links[centers[from]]={link,to}
    }
    for(let i=0;i<centers.length;i++)if(centers[i]<0)tiles[Math.floor(i/m.w)][i%m.w]='#';
    const plants=[];
    for(const id of m.siteIds){
      const spots=plantCells[m.name][id],set=new Set(spots);
      if(!spots.length)throw Error(m.name+' '+id);
      for(const i of spots)plants[i]=id;
      const cells=[];
      for(let i=0;i<centers.length;i++){
        const x=i%m.w,y=Math.floor(i/m.w);
        if(tiles[y][x]===id)tiles[y][x]='.';
        if(!set.has(centers[i]))continue;
        tiles[y][x]=id;cells.push({x,y})
      }
      const xs=cells.map(p=>p.x),ys=cells.map(p=>p.y);
      const x=Math.min(...xs),y=Math.min(...ys);
      const center=cells.reduce((a,b)=>Math.hypot(b.x-m.sites[id].cx,b.y-m.sites[id].cy)<Math.hypot(a.x-m.sites[id].cx,a.y-m.sites[id].cy)?b:a);
      Object.assign(m.sites[id],{cx:center.x,cy:center.y,zone:{x,y,w:Math.max(...xs)-x+1,h:Math.max(...ys)-y+1,cells}})
    }
    m.rows=tiles.map(row=>row.join(''));
    m.nav={plants,walk,w,h,at,centers,parent,links,room};
  }
  Object.values(MAPS).forEach(init);
  function valid(m,x,y){
    return x>=0&&x<m.w&&y>=0&&y<m.h&&!!m.nav.walk[m.nav.at(x,y)]
  }
  function route(m,sx,sy,tx,ty,flow,pos){
    const {walk,w,at,centers,parent,links,room}=m.nav;
    let start=pos?at(pos.x,pos.y):centers[sy*m.w+sx];
    if(!walk[start])start=centers[sy*m.w+sx];
    const end=centers[ty*m.w+tx];
    if(!(end>=0&&start>=0)||start===end)return [];
    const prev=new Int32Array(walk.length).fill(-1),dist=new Float64Array(walk.length).fill(Infinity);
    const heap=[],used={};
    const heuristic=m.links.length===0;
    function push(i,d,p){
      if(d>=dist[i])return;
      dist[i]=d;prev[i]=p;
      const score=d+(heuristic?Math.abs(i%w-end%w)+Math.abs(Math.floor(i/w)-Math.floor(end/w)):0);
      let k=heap.length;
      while(k&&heap[(k-1)>>1].score>score){heap[k]=heap[(k-1)>>1];k=(k-1)>>1}
      heap[k]={i,d,score}
    }
    push(start,0,-1);
    while(heap.length){
      const {i,d}=heap[0],last=heap.pop();
      if(heap.length){
        let k=0;
        while(2*k+1<heap.length){
          let j=2*k+1;
          if(j+1<heap.length&&heap[j+1].score<heap[j].score)j++;
          if(heap[j].score>=last.score)break;
          heap[k]=heap[j];k=j
        }
        heap[k]=last
      }
      if(i===end)break;
      if(d!==dist[i])continue;
      const edge=links[i];
      if(edge){
        const cost=d+3*Math.max(1.2,edge.link.duration*3.5);
        if(cost<dist[edge.to]){push(edge.to,cost,i);used[edge.to]=edge.link}
      }
      for(const j of [i-1,i+1,i-w,i+w]){
        if(!walk[j]||Math.abs(i%w-j%w)>1||room[j]&&room[i]!==room[j])continue;
        const cell=parent[j],cost=d+1+Math.max(0,m.relief.z[j]-m.relief.z[i])*1.5+(flow?.[cell]||0)*1.6+(m.byCell?.[cell]?.open===false?1:0);
        if(cost<dist[j]){push(j,cost,i);if(used[j])delete used[j]}
      }
    }
    if(prev[end]<0)return [];
    const path=[];
    for(let j=end;j!==start;j=prev[j])path.push({x:(j%w-1)/3,y:(Math.floor(j/w)-1)/3,link:used[j]});
    return path.reverse()
  }
  return {route,valid}
})();
