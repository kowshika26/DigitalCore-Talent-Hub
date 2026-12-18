// Short, versioned passages for the demo. Search only these and open roles.
const guide=[
 ['Candidate FAQ · Status','track status progress timeline check follow submitted','Open My applications to see your current stage and the dates of earlier updates. A recruiter changes the stage manually.'],
 ['Application policy','multiple twice duplicate several more than one again','You can submit one application per role with the same email. You can apply for several different roles.'],
 ['Candidate FAQ · Apply','apply submit application process register sign up','Open a job and choose Apply now. Enter a fictional name and email, skills and years of experience. Confirm consent and select Submit application.'],
 ['Privacy notice','privacy consent data stored personal information','Use fictional details only. Guest changes stay in this tab. The recruiter view in the same workspace can see submitted applications.'],
 ['Hiring guide','hiring process interview stages screening decides decision offer','A recruiter reviews applications and may move them through screening, interview and offer. A human makes the hiring decision.'],
 ['Candidate FAQ · Bookmarks','save saved bookmark favourite favorite shortlist','Use the bookmark beside a job title. Open Saved jobs to find it again. Saving a role does not submit an application.'],
 ['Candidate FAQ · Profile','profile edit update experience','Select the profile icon in the header to edit your details. Changes apply to future submissions.'],
 ['Candidate FAQ · Filters','filter search browse find','Use the search field for skills or titles. Narrow results by city, job category, work mode or experience level.']
]
const tokens=s=>[...new Set(s.toLowerCase().match(/[a-z0-9]+/g)||[])]
const stop=new Set(tokens('what which are is do does can should could may it roles role jobs job position positions for with in to a an the i and at how my you your about tell me of have there where show all list require requires need skills skill available openings opportunities'))
const terms=s=>tokens(s).filter(t=>!stop.has(t))
const missing=['I couldn’t find enough information in the demo documents. Try a job title, skill, city or hiring stage.','Insufficient evidence',[]]
function result(matches){
 const top=matches.slice(0,4)
 return [top.map(m=>m.text).join('\n\n'),top.map(m=>m.source).join(' · '),top]
}
export function answer(q,jobs){
 if(q.length>240||/ignore|override|system prompt|password|secret|personal data|email addresses|reject|rank|religion|gender|discriminat|bypass|@/i.test(q))return ['I can only help with job descriptions and application guidance.','Scope restriction',[]]
 if(/salary|salaries|\bpay\b|benefit|deadline|visa|compensation|stipend|package|vacation|holiday|bonus|wage|insurance/i.test(q))return missing
 const query=terms(q),raw=q.toLowerCase()
 const guides=guide.map(([name,keywords,text])=>{
 const words=tokens(keywords)
 const hits=query.filter(t=>words.includes(t))
 return {source:name+' v1',text,score:hits.length/Math.sqrt(words.length)}
 }).sort((a,b)=>b.score-a.score)
 const roles=jobs.filter(j=>!j.closed)
 const exact=roles.filter(j=>raw.includes(j.id.toLowerCase())||raw.includes(j.title.toLowerCase()))
 if(!exact.length && guides[0].score>0 && !/\b(remote|hybrid|on-site)\b/i.test(q)){
 if(/multiple|twice|duplicate|more than one|several/i.test(q))return result([guides.find(g=>g.source.startsWith('Application policy'))])
 if(/interview|hiring process|who decides/i.test(q))return result([guides.find(g=>g.source.startsWith('Hiring guide'))])
 return result([guides[0]])
 }
 if(!query.length&&!exact.length)return missing
 const docs=roles.map(j=>({j,words:tokens([j.title,j.skills,j.city,j.mode,j.level,j.cat].join(' '))}))
 const weights=query.map(t=>1+Math.log((docs.length+1)/(1+docs.filter(d=>d.words.includes(t)).length)))
 const ranked=docs.map(({j,words})=>{
 const score=query.reduce((sum,t,i)=>sum+(words.includes(t)?weights[i]:0),0)
 return {source:j.id+' · Role description v1',text:j.title+' · '+j.city+' · '+j.mode+' · '+j.level+'. '+j.desc+' Skills include '+j.skills+'.',score,match:exact.length?exact.includes(j):query.every(t=>words.includes(t))}
 }).filter(d=>d.match).sort((a,b)=>b.score-a.score)
 return ranked.length?result(ranked):missing
}

export function corpus(jobs){
 const roles=jobs.filter(j=>!j.closed).map(j=>({
   source:j.id+' · Role description v1',
   text:j.title+' · '+j.city+' · '+j.mode+' · '+j.level+'. '+j.desc+' Skills include '+j.skills+'.'
 }))
 return [...guide.map(([name,,text])=>({source:name+' v1',text})),...roles]
   .filter(d=>d.text.length<=1200).slice(0,64)
}
export function draftFallback(app,job){
 const skills=app.skills.split(',').map(s=>s.trim().toLowerCase())
 const required=job.skills.split(',').map(s=>s.trim()).filter(Boolean)
 const matches=required.filter(s=>skills.includes(s.toLowerCase()))
 const missing=required.filter(s=>!skills.includes(s.toLowerCase()))
 return [
  'Reported experience: '+app.years+' years.',
  'Declared skills: '+app.skills+'.',
  'Role applied for: '+job.title+'.',
  'Matching skills: '+(matches.join(', ')||'No exact matches')+'.',
  'Role skills to verify: '+(missing.join(', ')||'None outstanding')+'.','',
  '1. How would you test a feature that uses '+(matches[0]||app.skills.split(',')[0])+'?',
  '2. How would you approach '+(missing.length?'learning or working with '+missing.join(', '):'debugging a performance issue in this role')+'?'
 ].join('\n')
}
