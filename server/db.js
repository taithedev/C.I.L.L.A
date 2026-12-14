import { neon } from '@neondatabase/serverless';
export function database(){
 if(!process.env.DATABASE_URL)throw Error('Database not configured');
 return neon(process.env.DATABASE_URL);
}
export function json(res,status,body){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 return res.status(status).json(body);
}
export function bodyOf(req){
 if(typeof req.body==='string'){if(req.body.length>2048)throw Error('Too large');return JSON.parse(req.body);}
 return req.body;
}
