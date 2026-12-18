export const categories=['Cloud Engineering','Application Development','Data & AI','Cybersecurity','Digital Core']
export const modes=['Hybrid','Remote','On-site'],levels=['Entry level','Mid level','Senior level'], stages=['Applied','Screening','Interview','Offer','Hired','Declined']
export const seed=()=>{
const jobs=[
['Cloud Solutions Architect',0,'Bengaluru',0,2,'AWS, Azure, Terraform','Design cloud environments for enterprise migrations. Build reusable infrastructure modules and guide engineering teams through reliability and cost reviews.'],
['Full Stack Developer',1,'Chennai',0,1,'React, Node.js, TypeScript','Build accessible customer portals and design APIs. Work with product designers, write integration tests and own releases.'],
['Data Engineer',2,'Hyderabad',1,1,'Python, SQL, Spark','Develop pipelines for analytics teams. Monitor data quality and tune distributed batch jobs.'],
['Security Analyst',3,'Pune',2,0,'SIEM, Linux, Python','Investigate security alerts and document incident timelines. Work with infrastructure teams to improve monitoring.'],
['SAP Technical Consultant',4,'Chennai',0,2,'SAP, ABAP, S/4HANA','Map business processes to SAP workflows and validate integrations during upgrades.'],
['DevOps Engineer',0,'Mumbai',1,1,'Docker, Kubernetes, AWS','Maintain deployment pipelines, improve observability and automate release checks.'],
['Java Developer',1,'Chennai',2,0,'Java, Spring Boot, MySQL','Implement order processing services and maintain database queries with support from senior engineers.'],
['Machine Learning Engineer',2,'Bengaluru',0,2,'Python, PyTorch, MLflow','Deploy prediction services and track model quality across releases.'],
['Cloud Support Associate',0,'Hyderabad',2,0,'Linux, Azure, Networking','Resolve cloud support tickets, reproduce failures and maintain troubleshooting guides.'],
['Frontend Developer',1,'Pune',1,0,'React, CSS, JavaScript','Build reusable UI components and test keyboard navigation across browsers.'],
['Identity Engineer',3,'Bengaluru',0,1,'IAM, OAuth, Azure','Manage access lifecycles and integrate applications with enterprise identity providers.'],
['Business Systems Analyst',4,'Mumbai',0,1,'SQL, SAP, Power BI','Gather requirements and translate operational data into planning reports.']
].map(([title,c,city,m,l,skills,desc],i)=>({title,id:'DC-'+(410+i),cat:categories[c],city,mode:modes[m],level:levels[l],skills,desc,time:Date.now()-3600000*[2,5,9,22,28,33,47,55,64,72,87,98][i]}))
const apps=['Maya Rao','Ravi Das','Nila Shah','Alex Roy','Arya Sen','Sam Lee','Anu Raj','Dev Kumar'].map((name,i)=>({name,id:'sample'+i,email:'demo'+i+'@example.com',skills:jobs[i%5].skills,years:String(i+1),job:jobs[i%5].id,consent:true,history:stages.slice(0,[1,2,3,1,4,2,1,3][i]).map((stage,k)=>({stage,time:Date.now()-(7-k)*86400000}))}))
return {jobs,apps,saved:[],log:[]}
}
export {answer} from './knowledge.js'
