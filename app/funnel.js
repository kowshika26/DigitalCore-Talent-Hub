import {stages} from './data.js'

// Fixed labels and aggregate counts only. No user-entered fields enter the CSV.
export function funnelCsv(apps) {
 const rows=stages.map(stage=>{
  const reached=apps.filter(a=>a.history.some(h=>h.stage===stage)).length
  const current=apps.filter(a=>a.history.at(-1)?.stage===stage).length
  const percent=apps.length?(100*reached/apps.length).toFixed(1):'0.0'
  return [stage,reached,current,percent].join(',')
 })
 return ['stage,reached,current,percent_of_total',...rows,''].join('\r\n')
}
