import {createServer} from 'node:http'
import {readFileSync, readdirSync, openSync, writeFileSync, fsyncSync, closeSync, renameSync, unlinkSync} from 'node:fs'
import {randomUUID, createHash} from 'node:crypto'
import {spawn} from 'node:child_process'
import {fsrs,createEmptyCard,generatorParameters} from './vendor/ts-fsrs-5.2.3.mjs'

import {mkdirSync,existsSync,realpathSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,sep} from 'node:path'
const app=realpathSync(new URL('.',import.meta.url))
const data=process.env.REVISION_DATA||join(homedir(),'.revision')
mkdirSync(data,{recursive:true})
process.chdir(data)
if(process.cwd()===app||process.cwd().startsWith(app+sep))throw Error('Choose a data folder outside the app')
mkdirSync('cards',{recursive:true})
if(!existsSync('parameters.json')){
 check(!readdirSync('cards').some(f=>f.endsWith('.json')),'missing parameters.json')
 writeFileSync('parameters.json',JSON.stringify(generatorParameters(),null,2)+'\n',{flag:'wx'})
 writeFileSync('cards/example.json',JSON.stringify({front:'A red umbrella',back:'Un parapluie rouge.'},null,2)+'\n',{flag:'wx'})
}
const read=p=>readFileSync(p,'utf8')
const hash=s=>createHash('sha256').update(s).digest('hex')
const validText=x=>typeof x==='string' && x.trim()
const date=x=>typeof x==='string' && Number.isFinite(Date.parse(x))
const number=x=>Number.isFinite(x)&&x>=0
function check(ok,file){
 if(!ok) throw Error('Check '+file+' and reload.')
}
function validate(c,path){
 check(validText(c?.front)&&validText(c.back),path)
 const s=c.schedule,h=c.history
 if(s===undefined&&h===undefined)return
 check(s && Array.isArray(h)&&h.length>0&&s.reps===h.length &&
  date(s.due)&&date(s.last_review)&&[1,2,3].includes(s.state)&&
  [s.stability,s.difficulty,s.elapsed_days,s.scheduled_days,s.lapses,s.learning_steps].every(number)&&
  h.every(r=>date(r?.review)&&[1,2,3,4].includes(r.rating)&&date(r.due))&&
  h.at(-1).review===s.last_review,path)
}
function deck(){
 const raw=read('parameters.json'),p=JSON.parse(raw)
 check(Object.keys(generatorParameters()).every(k=>Object.hasOwn(p,k))&&
  p.request_retention>0&&p.request_retention<1&&Number.isInteger(p.maximum_interval)&&p.maximum_interval>0&&
  Array.isArray(p.w)&&p.w.length===21&&p.w.every(Number.isFinite)&&
  [p.enable_fuzz,p.enable_short_term].every(v=>typeof v==='boolean')&&
  [p.learning_steps,p.relearning_steps].every(a=>Array.isArray(a)&&a.every(v=>/^[1-9]\d*[mhd]$/.test(v))),'parameters.json')
 const engine=fsrs(p),now=new Date()
 const cards=readdirSync('cards').filter(id=>id.endsWith('.json')).sort().map(id=>{
  const path='cards/'+id,src=read(path),c=JSON.parse(src)
  validate(c,path)
  return {id,path,src,c,version:hash(raw+'\0'+src),due:c.schedule?Date.parse(c.schedule.due):0}
 }).sort((a,b)=>(a.due||Infinity)-(b.due||Infinity))
 const ready=cards.filter(x=>x.due<=now),item=ready[0]
 const view={total:cards.length,newCount:cards.filter(x=>!x.due).length,
  count:ready.length,next:cards.find(x=>x.due>now)?.due}
 if(!item)return {view}
 const {id,c,version}=item
 const file='.voices/medium-'+hash(c.back)+'.wav'
 if(existsSync(file))view.audio='data:audio/wav;base64,'+readFileSync(file).toString('base64')
 const options=engine.repeat(c.schedule??createEmptyCard(now),now)
 Object.assign(view,{id,version,front:c.front,back:c.back,intervals:[1,2,3,4].map(i=>options[i].card.due-now)})
 return {view,item,options,raw}
}
function grade(body){
 const {item,options,raw}=deck()
 check([1,2,3,4].includes(body.rating),'rating')
 if(!item||body.id!==item.id||body.version!==item.version)throw Error('Deck changed. Reload before rating.')
 const {path,src,c}=item,result=options[body.rating]
 const updated={...c,schedule:result.card,history:[...c.history??[],result.log]}
 const data=JSON.stringify(updated,null,2)+'\n'
 validate(JSON.parse(data),path)
 const tmp=path+'.'+randomUUID()+'.tmp'
 const fd=openSync(tmp,'wx')
 try{
  try{writeFileSync(fd,data);fsyncSync(fd)}finally{closeSync(fd)}
  if(read(path)!==src||read('parameters.json')!==raw)throw Error('Files changed. Reload.')
  renameSync(tmp,path)
 }catch(e){unlinkSync(tmp);throw e}
}
const port=Number(process.env.FRENCH_PORT||48321)
const server=createServer(async(req,res)=>{
 const host='127.0.0.1:'+server.address().port
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 try{
  check(req.headers.host===host,'local address')
  if(req.method==='GET'&&req.url==='/'){
   res.setHeader('Content-Type','text/html; charset=utf-8')
   return res.end(read(join(app,'review.html')))
  }
  if(req.method==='POST'&&req.url==='/grade'){
   check(req.headers.origin==='http://'+host&&req.headers['content-type']==='application/json','request')
   let body=''
   for await(const chunk of req){body+=chunk;check(body.length<2048,'request')}
   grade(JSON.parse(body))
  }else check(req.method==='GET'&&req.url==='/deck','request')
  res.end(JSON.stringify(deck().view))
 }catch(e){res.statusCode=409;res.end(JSON.stringify({error:e.message}))}
})
server.listen(port,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port
 console.log(url)
 if(process.argv.includes('--open'))spawn('open',[url])
})
