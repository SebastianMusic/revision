import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const root=fs.mkdtempSync(tmpdir()+'/revision-')
let server,url
async function copy(from,to){
 for(const f of ['review.mjs','review.html','vendor'])
  fs.cpSync(from+'/'+f,to+'/'+f,{recursive:true})
 if(from!=='.')fs.cpSync(from+'-data',to+'-data',{recursive:true})
 server=spawn(process.execPath,['review.mjs'],{cwd:to,env:{REVISION_DATA:to+'-data',FRENCH_PORT:'0'},stdio:['ignore','pipe','inherit']})
 url=String((await once(server.stdout,'data'))[0]).trim()
}
const get=async()=> (await fetch(url+'/deck')).json()
const grade=async({id,version},rating)=>fetch(url+'/grade',{method:'POST',headers:{origin:url,'Content-Type':'application/json'},body:JSON.stringify({id,version,rating})})
try{
 const a=root+'/a',b=root+'/b'
 await copy('.',a)
 const file=a+'-data/cards/001.json'
 const read=()=>JSON.parse(fs.readFileSync(file))
 const save=c=>fs.writeFileSync(file,JSON.stringify(c))
 assert.equal((await get()).back,'Un parapluie rouge.')
 for(const f of fs.readdirSync(a+'-data/cards'))fs.unlinkSync(a+'-data/cards/'+f)
 save({front:'Hello',back:'Bonjour'})
 const cache=a+'-data/.voices'
 fs.mkdirSync(cache)
 const key=createHash('sha256').update('Bonjour').digest('hex')
 assert.equal((await get()).audio,undefined)
 fs.writeFileSync(cache+'/medium-'+key+'.wav','fixture')
 let d=await get()
 assert.equal(d.audio,'data:audio/wav;base64,'+Buffer.from('fixture').toString('base64'))
 assert.equal((await grade(d,5)).status,409)
 save({front:'Hi',back:'Salut'})
 assert.equal((await grade(d,3)).status,409)
 assert.equal(read().front,'Hi')
 assert.equal((await get()).audio,undefined)
 d=await get()
 save({})
 assert.equal((await grade(d,3)).status,409)
 assert.deepEqual(read(),{})
 save({front:'Hi',back:'Salut'})
 for(let rating=1;rating<=4;rating++){
  d=await get()
  const response=await grade(d,rating)
  const view=await response.json()
  assert.equal(view.count,0,JSON.stringify(view))
  assert.equal((await grade(d,rating)).status,409)
  const c=read()
  assert.equal(c.history.length,rating)
  assert.equal(c.history.at(-1).rating,rating)
  if(rating<4){c.schedule.due=new Date(Date.now()-1000).toISOString();save(c)}
 }
 server.kill()
 const c=read()
 save({...c,back:'Coucou'})
 await copy(a,b)
 const view=await get()
 assert.equal(view.next,Date.parse(c.schedule.due))
 assert.equal(view.count,0)
 assert.deepEqual(JSON.parse(fs.readFileSync(b+'-data/cards/001.json')),{...c,back:'Coucou'})
 console.log('PASS ratings, finished queue, stale and invalid writes, edited card and clean restart')
}finally{server?.kill();fs.rmSync(root,{recursive:true})}
