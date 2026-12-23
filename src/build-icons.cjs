const fs=require('fs'),vm=require('vm')
const db=vm.runInNewContext(fs.readFileSync('js/data.js','utf8')+';DB')
const icons={
 overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 squad:'M9 4a4 4 0 1 0 .01 0M2 21v-3q7-7 14 0v3M16 4q7 3 0 8M18 15q4 1 4 6',
 tactics:'M3 5l6 6M9 5l-6 6M6 20q11 0 11-15m-4 4 4-5 4 5M18 16a3 3 0 1 0 .1 0',
 training:'M2 10v4M5 6v12M19 6v12M22 10v4M5 12h14',
 transfers:'M3 7h18l-5-5M21 17H3l5 5',
 league:'M7 3h10v7a5 5 0 0 1-10 0zM7 5H2q0 7 6 7M17 5h5q0 7-6 7M12 15v5M7 21h10',
 news:'M3 4h15v16H4q-2 0-2-2V4M18 9h4v9q0 2-4 2M6 8h8M6 12h8M6 16h4',
 settings:'M2 6h4m4 0h12M2 12h12m4 0h4M2 18h6m4 0h10M6 4h4v4H6zM14 10h4v4h-4zM8 16h4v4H8z',
 club:'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM8 10l4 5 4-5',
 p_overview:'M12 2a5 5 0 1 0 .01 0M3 21q0-6 9-6t9 6z',
 p_train:'M3 20L20 3M9 3h11v11M4 10v4m6 2v4',
 p_league:'M5 3h14v5H5zM12 8v5M5 17v-4h14v4M2 17h6v4H2zM16 17h6v4h-6z',
 p_career:'M3 5h18v16H3zM7 5V2m10 3V2M3 10h18M8 15l3 3 5-5'
}
for(const dir of ['navigation','initials'])fs.mkdirSync('assets/'+dir,{recursive:true})
for(const [id,d] of Object.entries(icons))fs.writeFileSync('assets/navigation/'+id+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="#dbe8f2" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${d}"/></svg>`)
const missing=db.players.filter(p=>!fs.existsSync('assets/players/'+p.id+'.png'))
for(const [i,p] of missing.entries()){
 const hue=(i*137)%360,initial=p.name.slice(0,2).toUpperCase()
 fs.writeFileSync('assets/initials/'+p.id+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="a" x2=".85" y2="1"><stop stop-color="hsl(${hue},55%,38%)"/><stop offset="1" stop-color="#0a1424"/></linearGradient></defs><rect width="100" height="100" fill="url(#a)"/><path d="M0 4H54L0 58M100 44V95H49" fill="#fff" opacity=".09"/><path d="M12 20V12H34M66 88H88V80" stroke="white" stroke-width="2" fill="none"/><text x="50" y="63" text-anchor="middle" fill="white" font-family="Arial" font-weight="900" font-size="39">${initial}</text></svg>`)
}
console.log(missing.length,Object.keys(icons).length)
fs.writeFileSync('js/initials.js','const INITIALS = new Set('+JSON.stringify(missing.map(p=>p.id))+');\n')

fs.writeFileSync('assets/eksikler.txt',missing.map(p=>[p.id,p.name,'Fotoğraf bekleniyor'].join('\t')).join('\n'))
