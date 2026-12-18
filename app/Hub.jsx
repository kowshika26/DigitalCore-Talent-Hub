'use client'
import {funnelCsv} from './funnel.js'
import {corpus,draftFallback} from './knowledge'
import {useState,useEffect,useRef} from 'react'
import {Cloud,CodeXml,Database,ShieldCheck,Layers,Search,MapPin,Bookmark,BriefcaseBusiness,Building2,SlidersHorizontal,ChevronDown,ChevronRight,ChevronLeft,Sparkles,X,UserRound,Plus,Check,ChartNoAxesColumn} from 'lucide-react'
import {answer,categories,modes,levels,stages} from './data'
const icons=[Cloud,CodeXml,Database,ShieldCheck,Layers],nav=['Explore jobs','Saved jobs','My applications','Recruiter portal']
const date=t=>new Date(t).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})
function age(t){let n=Math.max(0,Math.floor((Date.now()-t)/3600000));return !n?'Just now':n<24?n+'h ago':Math.floor(n/24)+'d ago'}
function Select({items,val,set,label}){return <span className="select"><select aria-label={label} value={val} onChange={e=>set(e.target.value)}>{items.map(x=><option key={x}>{x}</option>)}</select><ChevronDown size={16}/></span>}
function Field({name,label,value='',options,type='text',required=true}){return <label>{label}{options?<select name={name} defaultValue={value}>{options.map(x=><option key={x}>{x}</option>)}</select>:type==='area'?<textarea required={required} maxLength={2900} name={name} defaultValue={value}/>:<input required={required} name={name} pattern={type==='text'?' .*'.trim().replace('.*','.*\\S.*'):undefined} type={type} min="0" max="70" defaultValue={value} maxLength={150}/>}</label>}
function Tile({job}){let i=categories.indexOf(job.cat),Icon=icons[i];return <span className={'tile t'+i}><Icon size={29}/></span>}
function Meta({j}){return <div className="meta"><span><MapPin/>{j.city}</span><span><Building2/>{j.mode}</span><span><BriefcaseBusiness/>Full-time</span><span><ChartNoAxesColumn/>{j.level}</span></div>}
const eventTime=()=>Date.now()
async function localModel(path,data){
 if(!['localhost','127.0.0.1'].includes(window.location.hostname))return null
 try{
 const r=await fetch('http://127.0.0.1:8011/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(30000)})
 if(!r.ok)return null
 const out=await r.json()
 if(path==='assistant/retrieve')return out.model==='nomic-embed-text:latest'&&Array.isArray(out.indices)?out:null
 return typeof out.text==='string'&&out.model==='llama3.2:3b'?out:null
 }catch{return null}
}
async function exportFunnel(apps,notify){
 let blob
 if(['localhost','127.0.0.1'].includes(window.location.hostname)){
  try{
   const res=await fetch('http://127.0.0.1:8011/reports/funnel?format=csv',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({histories:apps.map(a=>a.history.map(h=>h.stage))}),signal:AbortSignal.timeout(8000)})
   if(!res.ok||!res.headers.get('content-type')?.includes('text/csv'))throw Error()
   blob=await res.blob()
  }catch{notify('Flask unavailable. Report generated in your browser.');setTimeout(()=>notify(''),5000)}
 }
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob||new Blob([funnelCsv(apps)],{type:'text/csv;charset=utf-8'}))
 link.download='DigitalCore-Funnel.csv'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
const stage=a=>a.history.at(-1).stage
export default function Home({initialData,revision,offline}){
const [local,L]=useState(offline),[temporary,Z]=useState(false)
const key="digitalcore.public.v3"

const [db,D]=useState(initialData),[rev,R]=useState(revision),[busy,B]=useState(false),[error,E]=useState(''),[tab,T]=useState(0),[modal,M]=useState(''),[job,J]=useState(null),[app,A]=useState(null),[q,Q]=useState(''),[city,C]=useState('All locations'),[filters,F]=useState([]),[sort,S]=useState('Newest first'),[page,P]=useState(0),[mobile,H]=useState(false),[sub,U]=useState('Pipeline'),[skill,K]=useState(''),[step,V]=useState('All stages'),[role,W]=useState('All roles'),[chat,G]=useState([]),[draft,Y]=useState(''),[notice,N]=useState('')
const dialog=useRef(),list=useRef()
const [waiting,wait]=useState(false),[ai,setAi]=useState(false)
const enabled=typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(window.location.hostname)
const modelToggle=enabled?<label className="check"><input type="checkbox" checked={ai} disabled={waiting} onChange={e=>setAi(e.target.checked)}/>Use local Ollama for this demo. Use fictional details only.</label>:null
useEffect(()=>{
 let active=true
 queueMicrotask(()=>{
 if(!active)return
 try{
 const cached=JSON.parse(sessionStorage.getItem(key)||'null')
 if(cached?.jobs && cached?.apps && cached?.saved && cached?.log){D(cached);L(true)}
 }catch{if(offline)Z(true)}
 })
 return ()=>{active=false}
},[offline])
useEffect(()=>{if(modal)dialog.current?.showModal();else dialog.current?.close()},[modal])
async function save(data,event,msg='Saved'){
 if(busy)return false
 B(true);E('')
 const next={...db,...data,log:[date(eventTime())+' · '+event,...db.log].slice(0,500)}
 try{
 let device=local
 if(!device){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),6000)
 try{
 const r=await fetch('/api/hub',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({rev,data:next})})
 if(r.status===409){E('This workspace changed. Reload before continuing.');return false}
 if([400,413].includes(r.status)){E('Could not save. Check the length and format of your entries.');return false}
 device=r.status!==204
 }catch{device=true}finally{clearTimeout(timer)}
 }
 if(device){
 L(true)
 try{sessionStorage.setItem(key,JSON.stringify(next));Z(false)}catch{Z(true)}
 }else R(rev+1)
 D(next);if(msg){M('');N(msg);setTimeout(()=>N(''),2600)}return true
 }finally{B(false)}
}
function reset(){Q('');C('All locations');F([]);P(0)}
function go(i){T(i);M('');reset();H(false);window.scrollTo(0,0)}
const {jobs,apps,saved,profile}=db,open=jobs.filter(j=>!j.closed),mine=apps.filter(a=>!a.id.startsWith('sample')),find=a=>jobs.find(j=>j.id===a.job),applied=j=>mine.find(a=>a.job===j.id)
const groups={'Job category':categories,'Work mode':modes,'Experience level':levels}
let results=open.filter(j=>(tab!==1||saved.includes(j.id))&&(city==='All locations'||city===j.city)&&q.trim().toLowerCase().split(/\s+/).every(w=>[j.title,j.cat,j.skills,j.city,j.mode,j.id].join(' ').toLowerCase().includes(w))&&Object.values(groups).every(g=>!g.some(x=>filters.includes(x))||g.some(x=>filters.includes(x)&&Object.values(j).includes(x))))
results.sort((a,b)=>sort==='Newest first'?b.time-a.time:sort==='Oldest first'?a.time-b.time:a.title.localeCompare(b.title))
function details(j){J(j);M('Role details')}
function bookmark(j){const has=saved.includes(j.id);save({saved:has?saved.filter(s=>s!==j.id):[...saved,j.id]},(has?'Unsaved ':'Saved ')+j.id,'');if(has)P(0)}
async function submit(e){
 e.preventDefault();const form=e.currentTarget,x=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()])),id=crypto.randomUUID(),time=eventTime()
 if(modal==='Career assistant'){ask(x.question);form.reset();return}
 if(modal==='My profile'){await save({profile:x},'Profile consent recorded','Profile saved');return}
 if(modal==='Apply now'){
 if(applied(job)||apps.some(a=>a.job===job.id&&a.email.toLowerCase()===x.email.toLowerCase()))return E('An application already exists for this role.')
 if(await save({profile:x,apps:[{...x,id,job:job.id,consent:true,history:[{stage:'Applied',time}]},...apps]},'Application and consent recorded · '+job.id,'Application submitted'))go(2);return}
 if(modal==='Post a job'){if(await save({jobs:[{...x,id:'DC-'+id.slice(0,6),time},...jobs]},'Role posted · '+x.title,'Job published'))U('Manage jobs');return}
 if(modal==='Review application'){
 if(waiting)return
 let history=x.stage===stage(app)?app.history:[...app.history,{stage:x.stage,time}]
 await save({apps:apps.map(a=>a.id===app.id?{...a,history,notes:x.notes,draft}:a)},'Reviewer saved '+app.id.slice(0,8)+' · '+x.stage+(draft?' · draft approved':''),'Review saved')}
}
async function ask(question){
 if(!question.trim()||busy||waiting)return
 const [response,origin,original]=answer(question,open)
 let docs=original,semantic=false
 wait(true)
 const eligible=ai&&origin!=='Scope restriction'&&!/salary|salaries|pay|benefit|deadline|visa|compensation|stipend|package|vacation|holiday|bonus|wage|insurance/i.test(question)
 if(eligible){
  const pool=original.length?original:corpus(open)
  const ranked=await localModel('assistant/retrieve',{question,passages:pool.map(d=>d.text)})
  const selected=ranked?.indices.map(i=>pool[i]).filter(Boolean)||[]
  if(selected.length){docs=selected;semantic=true}
 }
 const out=eligible&&docs.length?await localModel('assistant/query',{question,passages:docs.map(d=>d.text)}):null
 if(!out)docs=original
 const source=docs.map(d=>d.source).join(' · ')||origin
 const label=out?(semantic?'Vector search · nomic-embed-text · ':'')+'AI extract · '+out.model+' · Verify with sources':eligible?'No verified AI extract · Document lookup':'Document lookup'
 G(history=>[[question,out?.text||response,source,docs,label],...history])
 wait(false)
 save({},'Assistant lookup · '+source+' · '+label,'')
}
let pipeline=apps.filter(a=>(role==='All roles'||role===find(a).title)&&(step==='All stages'||step===stage(a))&&a.skills.toLowerCase().includes(skill.trim().toLowerCase()))
function counts(items){let map=new Map;for(let x of items)map.set(x,(map.get(x)||0)+1);return [...map].sort((a,b)=>b[1]-a[1]).map(([x,n])=><p key={x} className="between">{x}<b>{n}</b></p>)}
return <>
<header><div className="wrap bar"><button className="brand" onClick={()=>go(0)}><svg width="37" height="38" viewBox="0 0 40 40"><path fill="#2354ef" d="M2 3h17a17 17 0 0 1 0 34H2l9-9h8a8 8 0 0 0 0-16h-8Z"/><path fill="#709aff" d="M2 11l10 9-10 10Z"/><path fill="#2036b7" d="M11 28h8q5 0 7-4l7 6q-5 7-14 7H2Z"/></svg>DigitalCore</button>
<nav>{nav.slice(0,3).map((x,i)=><button key={x} className={tab===i?'active':''} onClick={()=>go(i)}>{x}{i===1&&saved.length?' ('+saved.length+')':''}</button>)}</nav>
<button className="portal" onClick={()=>go(tab===3?0:3)}><BriefcaseBusiness size={17}/>{tab===3?'Candidate portal':nav[3]}</button><button aria-label="My profile" className="avatar" onClick={()=>M('My profile')}>{profile?profile.name[0].toUpperCase():<UserRound size={20}/>}</button></div></header>
{local&&<div className="localnote" role="status">{temporary?'Session demo · Changes last until you close or refresh this page.':'Device demo · Changes stay in this tab. Use fictional details only.'}</div>}
{tab===0&&<section className="hero"><div className="wrap"><div className="eyebrow"><i/>DIGITALCORE TALENT HUB</div><h1>Find your next role<span>.</span></h1><p>Explore opportunities across digital, data, and cloud engineering.</p>
<form className="search" onSubmit={e=>{e.preventDefault();list.current.scrollIntoView({behavior:'smooth'})}}><div><Search/><input aria-label="Search jobs" type="search" placeholder="Job title, skill, or keyword" value={q} onChange={e=>{Q(e.target.value);P(0)}}/></div><div><MapPin/><Select label="Location" val={city} set={x=>{C(x);P(0)}} items={['All locations',...new Set(open.map(j=>j.city))]}/></div><button className="primary">Search jobs</button></form></div></section>}
<main className="wrap" ref={list}>
{tab<2?<div className="layout"><aside className={mobile?'show':''}><div className="between"><h3><SlidersHorizontal size={18}/>Filters</h3><button className="link" onClick={reset}>Clear all</button></div>
{Object.entries(groups).map(([name,g])=><details key={name} open><summary>{name}<ChevronDown size={16}/></summary>{g.map(x=><label className="check" key={x}><input type="checkbox" checked={filters.includes(x)} onChange={()=>{F(filters.includes(x)?filters.filter(f=>f!==x):[...filters,x]);P(0)}}/>{x}<small>{open.filter(j=>Object.values(j).includes(x)).length}</small></label>)}</details>)}</aside>
<section><div className="between heading"><h2>{tab?'Saved jobs':'Open positions'} <em>{results.length}</em></h2><button className="filter" onClick={()=>H(!mobile)}><SlidersHorizontal size={16}/> Filters</button><div className="sort"><span>Sort by</span><Select label="Sort by" val={sort} set={s=>{S(s);P(0)}} items={['Newest first','Oldest first','Title A–Z']}/></div></div>
{results.slice(page*6,page*6+6).map(j=><article key={j.id} onClick={()=>details(j)}><Tile job={j}/><div className="body"><button className="title">{j.title}</button><Meta j={j}/><div className="tags">{j.skills.split(',').map((s,i)=><span key={i}>{s.trim()}</span>)}{applied(j)&&<strong>Applied</strong>}</div></div><div className="end"><button aria-label={(saved.includes(j.id)?'Unsave ':'Save ')+j.title} onClick={e=>{e.stopPropagation();bookmark(j)}}><Bookmark fill={saved.includes(j.id)?'#2756ef':'none'} color={saved.includes(j.id)?'#2756ef':'currentColor'} size={22}/></button><small suppressHydrationWarning>{age(j.time)}</small></div></article>)}
{!results.length&&<div className="box"><h3>{tab&&!saved.length?'No saved jobs yet':'No matching positions'}</h3><p>{tab&&!saved.length?'Use the bookmark on a job to save it here.':'Try a different keyword or clear your filters.'}</p><button className="link" onClick={()=>go(0)}>Explore all jobs</button></div>}
{results.length>6&&<div className="pagination"><button disabled={!page} aria-label="Previous" onClick={()=>{P(page-1);list.current.scrollIntoView()}}><ChevronLeft/></button> {page+1} / {Math.ceil(results.length/6)} <button disabled={(page+1)*6>=results.length} aria-label="Next" onClick={()=>{P(page+1);list.current.scrollIntoView()}}><ChevronRight/></button></div>}</section></div>
:tab===2?<><h2>My applications</h2>{!mine.length&&<div className="box"><p>Your application timeline will appear here after you apply.</p><button className="primary" onClick={()=>go(0)}>Explore jobs</button></div>}{mine.map(a=><div className="box" key={a.id}><button className="title" onClick={()=>details(find(a))}>{find(a).title}</button><p>{find(a).city} · {find(a).mode}</p>{a.history.map((h,i)=><p key={i}><Check size={16}/> {h.stage} · {date(h.time)}</p>)}</div>)}</>:<>
<div className="between"><h2>Recruiter dashboard</h2><button className="primary" onClick={()=>M('Post a job')}><Plus size={17}/> Post a job</button></div><p>Your demo workspace · Includes sample applicants. All decisions require human review.</p>
<div className="stats">{[['Open jobs',open.length],['Applications',apps.length],['In screening',apps.filter(a=>stage(a)==='Screening').length],['Interviews',apps.filter(a=>stage(a)==='Interview').length]].map(([k,n])=><div className="box" key={k}>{k}<h2>{n}</h2></div>)}</div>
<div className="tabs">{['Pipeline','Manage jobs','Analytics','Audit log'].map(x=><button className={sub===x?'active':''} key={x} onClick={()=>U(x)}>{x}</button>)}</div>
{sub==='Analytics'&&<button className="primary" onClick={()=>exportFunnel(apps,N)}>Download funnel CSV</button>}
{sub==='Pipeline'?<><div className="tools"><input aria-label="Filter by skill" placeholder="Filter by skill" value={skill} onChange={e=>K(e.target.value)}/><Select label="Role" items={['All roles',...new Set(jobs.map(j=>j.title))]} val={role} set={W}/><Select label="Stage" items={['All stages',...stages]} val={step} set={V}/></div>{!pipeline.length&&<p>No matching applicants.</p>}{pipeline.map(a=><button key={a.id} className="box row" onClick={()=>{A(a);Y(a.draft||'');M('Review application')}}><b>{a.name}</b><span>{find(a).title}</span><small>{a.skills}</small><strong>{stage(a)}</strong><ChevronRight size={17}/></button>)}</>:sub==='Manage jobs'?jobs.map(j=><div key={j.id} className="box between"><b>{j.title} · {j.city}</b><button className="link" onClick={()=>save({jobs:jobs.map(x=>x===j?{...j,closed:!j.closed}:x)},j.id+(j.closed?' reopened':' closed'))}>{j.closed?'Reopen':'Close job'}</button></div>):sub==='Audit log'?<div className="box">{db.log.length?db.log.map((l,i)=><p key={i}>{l}</p>):'No activity yet.'}</div>:<div className="stats"><div className="box"><h3>Stages reached</h3>{stages.map(s=>{let n=apps.filter(a=>a.history.some(h=>h.stage===s)).length;return <p key={s}>{s} · {n} ({Math.round(100*n/apps.length)}%)<progress value={n} max={apps.length}/></p>})}</div><div className="box"><h3>Role demand</h3>{counts(apps.map(a=>find(a).title))}</div><div className="box"><h3>Declared skills</h3>{counts(apps.flatMap(a=>a.skills.split(',').map(s=>s.trim())))}</div><div className="box"><h3>Assistant usage</h3><p>{db.log.filter(l=>l.includes('Assistant lookup')).length} lookups</p><p>{db.log.filter(l=>/Template generated|Draft generated/.test(l)).length} drafts</p><small>Last 500 events</small></div></div>}
</>}
</main>
<footer className="wrap">DigitalCore Talent Hub · Hiring demo</footer>
<button className="assistant" onClick={()=>M('Career assistant')}><Sparkles size={20}/> Ask assistant</button>
<dialog ref={dialog} onCancel={e=>{if(waiting){e.preventDefault();return}M('');E('')}} aria-label={modal}><div className="between"><h3>{modal}</h3><button aria-label="Close" disabled={waiting} onClick={()=>{M('');E('')}}><X/></button></div>
<form key={modal} onSubmit={submit}>
{modal==='Role details'&&<><Tile job={job}/><h2>{job.title}</h2><Meta j={job}/><p>{job.cat} · {job.id}</p><h3>About the role</h3><p>{job.desc}</p><h3>Key skills</h3><p>{job.skills}</p><button type="button" className="primary" onClick={()=>applied(job)?go(2):M('Apply now')}>{applied(job)?'View application':'Apply now'}</button></>}
{['My profile','Apply now'].includes(modal)&&<>{modal==='Apply now'&&<h2>{job.title}</h2>}<small>Demo · Use fictional details only. No application goes to an employer.</small>{[['name','Full name'],['email','Email address','email'],['skills','Skills (comma separated)'],['years','Years of experience','number']].map(([k,l,t])=><Field key={k} name={k} label={l} value={profile?.[k]} type={t}/>)}<label className="check"><input required type="checkbox"/>I consent to storing my profile and sharing submitted applications with the recruiter in this workspace.</label><button disabled={busy} className="primary">{modal==='My profile'?'Save profile':'Submit application'}</button></>}
{modal==='Post a job'&&<><Field name="title" label="Job title (full-time)"/><Field name="cat" label="Job category" options={categories}/><Field name="city" label="Location"/><Field name="mode" label="Work mode" options={modes}/><Field name="level" label="Experience level" options={levels}/><Field name="skills" label="Skills (comma separated)"/><Field name="desc" label="Role description" type="area"/><button disabled={busy} className="primary">Publish job</button></>}
{modal==='Review application'&&<><h2>{app.name}</h2><p>{find(app).title} · {app.years} years of experience<br/>{app.skills}</p><small>Consent recorded · {date(app.history[0].time)}</small><Field name="stage" label="Hiring stage" options={stages} value={stage(app)}/><Field name="notes" label="Private reviewer notes" type="area" value={app.notes} required={false}/>
{modelToggle}
<button type="button" className="link" disabled={busy||waiting} onClick={async()=>{
 const j=find(app)
 const box=dialog.current.querySelector('[name=approval]')
 if(box)box.checked=false
 wait(true)
 const out=ai?await localModel('assist/summary',{title:j.title,skills:j.skills,declared:app.skills,years:Number(app.years)}):null
 const label=out?(out.question_mode==='template'?'Reported fields · Template questions':'Reported fields · AI questions · '+out.model):ai?'Local AI unavailable · Template':'Template'
 const text=out?.text||draftFallback(app,j)
 Y(label+' · Human review required\n\n'+text)
 wait(false)
 save({},'Draft generated · '+label+' · '+j.id+' · '+app.id.slice(0,8),'')
}}><Sparkles size={17}/>{waiting?'Preparing draft…':'Draft summary & questions'}</button>
{draft&&<><label>Editable draft · Verify before use<textarea style={{height:190}} maxLength={2900} value={draft} onChange={e=>{Y(e.target.value);const box=e.target.form.querySelector('[name=approval]');if(box)box.checked=false}}/></label><button type="button" className="link" onClick={()=>{Y('');save({},'Draft rejected · '+app.id.slice(0,8),'')}}>Discard draft</button><label className="check"><input name="approval" type="checkbox" required/>I reviewed and approve the edited draft.</label></>}
<button className="primary" disabled={busy||waiting}>Save review</button></>}
{modal==='Career assistant'&&<><p>Search the demo hiring guides and open roles by skill, city or work mode.</p>{modelToggle}{['How do I apply?','How can I track my status?','Remote Python roles',open[0]?.title].filter(Boolean).map(s=><button key={s} type="button" className="link" onClick={()=>ask(s)}>{s}</button>)}<div className="chat">{chat.map(([q,a,s,docs,label],i)=><div key={i}><b>{q}</b><p style={{whiteSpace:'pre-line'}}>{a}</p><small>{label}</small>{docs.length?<details><summary>Sources ({docs.length})<ChevronDown size={16}/></summary>{docs.map(d=><section key={d.source}><b>{d.source}</b><p>{d.text}</p></section>)}</details>:<p>{s}</p>}</div>)}</div><input aria-label="Question" name="question" placeholder="Ask a question" required maxLength={240}/><button className="primary" disabled={busy||waiting}>{waiting?"Searching…":"Ask"}</button></>}
{error&&<p role="alert">{error}</p>}</form></dialog>
{(notice||error&&!modal)&&<div className="toast" role="status">{error||notice}</div>}</>}
