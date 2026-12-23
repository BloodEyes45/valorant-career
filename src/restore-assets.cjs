// Run from src/ in the GitHub checkout. Extract only known media types into assets/.
const fs=require('fs')
const legacy=fs.readFileSync('../v2.4.html','utf8')
const media=JSON.parse(legacy.match(/id="media-pack">([^<]+)/)[1])
for(const [name,data] of Object.entries(media)){
 if(!/^assets\/(?:[\w-]+\/)*[\w .-]+\.(?:png|jpg|svg|webp)$/i.test(name)||name.includes('..'))throw Error(name)
 if(fs.existsSync(name))continue
 fs.mkdirSync(require('path').dirname(name),{recursive:true})
 fs.writeFileSync(name,Buffer.from(data.split(',')[1],'base64'),{flag:'wx'})
}
