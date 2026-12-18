import Hub from './Hub'
import {initial} from './workspace'
import {seed} from './data'
export const dynamic='force-dynamic'
export default async function Page(){
 let workspace=null
 try{workspace=await initial()}catch{console.warn('Workspace read failed')}
 return <Hub initialData={workspace?.data||seed()} revision={workspace?.rev??0} offline={!workspace}/>
}
