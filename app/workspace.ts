import {headers} from 'next/headers'
import {getChatGPTUser} from './chatgpt-auth'
import {getDb} from '../db'
import {spaces} from '../db/schema'
import {eq} from 'drizzle-orm'

export async function owner(){
 const user=await getChatGPTUser()
 if(user?.userId)return user.userId
 const h=await headers()
 const email=h.get('oai-authenticated-user-email')?.trim().toLowerCase()
 if(email && email.includes('@') && !email.includes('redacted')){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email))
 return 'email-'+Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
 }
 return import.meta.env.DEV && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(h.get('host')||'')?'local':null
}
export async function initial(){
 const id=await owner()
 if(!id)return null
 const row=await getDb().select().from(spaces).where(eq(spaces.owner,id)).get()
 return row?{rev:row.rev,data:JSON.parse(row.body)}:{rev:0,data:null}
}
