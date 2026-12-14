import {database,json,bodyOf} from '../server/db.js';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export default async function handler(req,res){
 if(req.method!=='POST')return json(res,405,{error:'Method not allowed'});
 if(req.headers['sec-fetch-site']==='cross-site')return json(res,403,{error:'Cross-site request'});
 if(req.headers['sec-gpc']==='1'||req.headers.dnt==='1')return json(res,200,{ok:true});
 let body;try{body=bodyOf(req);}catch{return json(res,400,{error:'Invalid body'});}
 if(!body||typeof body.eventId!=='string'||typeof body.sessionId!=='string'||!uuid.test(body.eventId)||!uuid.test(body.sessionId)||!['visit','download_click'].includes(body.type))return json(res,400,{error:'Invalid event'});
 try{
  const sql=database();
  await sql`INSERT INTO analytics_events (event_id,event_type,session_id)
    SELECT ${body.eventId}::uuid,${body.type},${body.sessionId}::uuid
    WHERE (SELECT count(*) FROM analytics_events WHERE session_id=${body.sessionId}::uuid AND occurred_at>now()-interval '1 minute')<30
    ON CONFLICT (event_id) DO NOTHING`;
  return json(res,200,{ok:true});
 }catch{return json(res,503,{error:'Analytics unavailable'});}
}
