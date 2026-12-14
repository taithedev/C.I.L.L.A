import {createHash,timingSafeEqual} from 'node:crypto';
import {database,json} from '../server/db.js';
import {apkCounts} from '../server/releases.js';
const digest=x=>createHash('sha256').update(x).digest();
export default async function handler(req,res){
 if(req.method!=='GET')return json(res,405,{error:'Method not allowed'});
 const expected=process.env.OWNER_ACCESS_KEY,header=req.headers.authorization;
 if(!expected||expected.length<32)return json(res,503,{error:'Owner access not configured'});
 if(typeof header!=='string'||header.length>256||!header.startsWith('Bearer ')||!timingSafeEqual(digest(header.slice(7)),digest(expected)))return json(res,401,{error:'Invalid owner key'});
 try{
  const sql=database();
  const [summary,activity,daily,github]=await Promise.all([
   sql`SELECT count(*) FILTER (WHERE event_type='visit')::int AS visits,
    count(*) FILTER (WHERE event_type='download_click')::int AS clicks,
    count(DISTINCT session_id) FILTER (WHERE event_type='visit')::int AS sessions,
    count(DISTINCT session_id) FILTER (WHERE event_type='download_click')::int AS download_sessions
    FROM analytics_events`,
   sql`SELECT event_type,session_id::text AS session_id,occurred_at FROM analytics_events ORDER BY occurred_at DESC LIMIT 100`,
   sql`SELECT to_char(occurred_at AT TIME ZONE 'UTC','YYYY-MM-DD') AS day,
    count(*) FILTER(WHERE event_type='visit')::int AS visits,count(*) FILTER(WHERE event_type='download_click')::int AS clicks
    FROM analytics_events WHERE occurred_at>=now()-interval '30 days' GROUP BY 1 ORDER BY 1 DESC`,
   apkCounts().catch(()=>null)
  ]);
  return json(res,200,{summary:summary[0],activity,daily,github});
 }catch{return json(res,503,{error:'Analytics unavailable'});}
}
