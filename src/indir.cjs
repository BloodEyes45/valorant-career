const fs = require('node:fs');
const vm = require('node:vm');
process.chdir(__dirname);
const read = path => fs.readFileSync(path, 'utf8');
const db = vm.runInNewContext(read('js/data.js') + '\nDB');
const media = vm.runInNewContext(read('js/media.js').split('function profileImage')[0] + '\nMEDIA');
vm.runInNewContext(read('js/photos.js'),{MEDIA:media});
const logos=vm.runInNewContext(read('js/media.js').split('function profileImage')[0]+'\nsponsorLogos');
const jobs=[...logos.map((url,i)=>({id:'sponsor'+i,name:'Sponsor '+i,url})),...db.teams,...db.players];
const errors = [];
let saved = 0, existing = 0;
for (const dir of ['assets/teams','assets/players','assets/sponsors']) fs.mkdirSync(dir,{recursive:true});

async function request(url) {
  const response = await fetch(url,{signal:AbortSignal.timeout(25000),redirect:'follow'});
  if (!response.ok) throw Error('HTTP '+response.status);
  return response;
}
async function findPhoto(name) {
  const html = await (await request('https://www.vlr.gg/search/?q='+encodeURIComponent(name))).text();
  const matches = [...html.matchAll(/href=["'](\/player\/\d+\/([\w-]+))["']/gi)]
    .filter(m=>m[2].toLowerCase()===name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''));
  const profiles = [...new Set(matches.map(m=>m[1]))];
  if (profiles.length!==1) throw Error('Tekil profil bulunamadi');
  const page = await (await request('https://www.vlr.gg'+profiles[0])).text();
  const img = page.match(/<meta[^>]+property="og:image"[^>]+content="(?:https:)?(\/\/owcdn\.net\/img\/[\w.-]+)"/i);
  if (!img || !page.toLowerCase().includes('<title>'+name.toLowerCase())) throw Error('Fotograf dogrulanamadi');
  return 'https:'+img[1];
}
function valid(b) {
  return b.length>100 && (b.subarray(0,8).toString('hex')==='89504e470d0a1a0a' ||
    b.subarray(0,3).toString('hex')==='ffd8ff' || b.toString('ascii',8,12)==='WEBP');
}
async function worker() {
  while (jobs.length) {
    const {id,name,url:brand}=jobs.shift();
    const path=brand?'assets/sponsors/'+id.slice(7)+'.png':'assets/'+(id.includes('_')?'players':'teams')+'/'+id+'.png';
    try {
      if(fs.existsSync(path) && valid(fs.readFileSync(path))) {existing++;continue}
      if(!brand&&!id.includes('_')&&!media[id]?.[1])throw Error('Takim armasi yok');
      const url=brand||media[id]?.[1] || await findPhoto(name);
      if(!brand&&!['cdn.prod.website-files.com','valorantnews.jp','liquipedia.net'].includes(new URL(url).hostname) && !/^https:\/\/owcdn\.net\/img\/[\w.-]+$/.test(url)) throw Error('Gecersiz adres');
      const data=Buffer.from(await (await request(url)).arrayBuffer());
      if(!valid(data)) throw Error('Gecersiz resim');
      fs.writeFileSync(path+'.part',data);
      fs.renameSync(path+'.part',path);
      saved++;
      console.log('OK',name);
    } catch(e) { errors.push([id,name,e.cause?.code||e.message].join('\t')); }
  }
}
Promise.all(Array.from({length:6},worker)).then(()=>{
  fs.writeFileSync('assets/eksikler.txt',errors.sort().join('\n'));
  console.log({saved,existing,missing:errors.length});
  if(errors.length){console.log('assets/eksikler.txt',errors[0]);process.exitCode=1}
});
