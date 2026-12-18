import {owner} from '../../workspace'
import {getDb} from '../../../db'
import {spaces} from '../../../db/schema'
import {and,eq} from 'drizzle-orm'
import {categories,levels,modes,stages} from '../../data'
import {z} from 'zod'
export const dynamic='force-dynamic'
export async function GET(){
 const id=await owner()
 if(!id)return new Response(null,{status:401})
 const row=await getDb().select().from(spaces).where(eq(spaces.owner,id)).get()
 return Response.json(row?{rev:row.rev,data:JSON.parse(row.body)}:{rev:0},{headers:{'Cache-Control':'private, no-store'}})
}
const str=z.string().trim().min(1).max(3000)
const profile=z.object({name:str,email:str.email(),skills:str,years:str.regex(/^([0-9]|[1-6][0-9]|70)$/)})
const schema=z.object({profile:profile.optional(),saved:z.array(str),jobs:z.array(z.object({id:str,title:str,cat:str.refine(v=>categories.includes(v)),city:str,mode:str.refine(v=>modes.includes(v)),level:str.refine(v=>levels.includes(v)),skills:str,desc:str,time:z.number(),closed:z.boolean().optional()})),apps:z.array(profile.extend({id:str,job:str,history:z.array(z.object({stage:str.refine(v=>stages.includes(v)),time:z.number()})).min(1),notes:z.string().max(3000).optional(),draft:z.string().max(3000).optional(),consent:z.literal(true)})),log:z.array(str)})
export async function POST(req:Request){
 const id=await owner()
 if(!id)return new Response(null,{status:401})
 if(!req.headers.get("content-type")?.startsWith("application/json"))return new Response(null,{status:415})
 const input=z.object({rev:z.number().int().nonnegative(),data:schema}).safeParse(await req.json().catch(()=>null))
 if(!input.success)return new Response(null,{status:400})
 const {rev,data}=input.data,body=JSON.stringify(data)
 const ids=new Set(data.jobs.map(j=>j.id))
 const pairs=new Set(data.apps.map(a=>JSON.stringify([a.job,a.email.toLowerCase()])))
 if(ids.size!==data.jobs.length || pairs.size!==data.apps.length ||
    new Set(data.apps.map(a=>a.id)).size!==data.apps.length ||
    data.apps.some(a=>!ids.has(a.job)) || data.saved.some(id=>!ids.has(id)))return new Response(null,{status:400})
 if(new TextEncoder().encode(body).length>1500000)return new Response(null,{status:413})
 const db=getDb()
 const result=rev?await db.update(spaces).set({rev:rev+1,body}).where(and(eq(spaces.owner,id),eq(spaces.rev,rev))).returning({rev:spaces.rev}):await db.insert(spaces).values({owner:id,body,rev:1}).onConflictDoNothing().returning({rev:spaces.rev})
 return new Response(null,{status:result.length?204:409})
}
