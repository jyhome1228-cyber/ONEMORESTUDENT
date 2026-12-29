const crypto = require('node:crypto');
const secure = new Set(['https://onemorestudent.site','https://www.onemorestudent.site']);
const allowed = new Set([...secure,'http://onemorestudent.site','http://www.onemorestudent.site']);
const KEY = 'oms:plays:total';
const LUA = "if redis.call('SET', KEYS[1], '1', 'NX', 'EX', 86400) then return redis.call('INCR', KEYS[2]) else return redis.call('GET', KEYS[2]) or '0' end";
async function redis(command) {
  const url=process.env.UPSTASH_REDIS_REST_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN;
  if(!url||!token)throw Error('store not configured');
  const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command)});
  if(!r.ok)throw Error('storage request failed');
  const body=await r.json();if(body.error)throw Error('storage operation failed');return body.result;
}
function authenticated(header) {
  const password=process.env.ADMIN_PASSWORD;
  if(!password||typeof header!=='string')return false;
  const digest=x=>crypto.createHash('sha256').update(x).digest();
  return crypto.timingSafeEqual(digest(header),digest('Bearer '+password));
}
module.exports=async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Vary','Origin');
  const origin=req.headers.origin;
  if(origin&&allowed.has(origin)){
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age','600');
  }else if(origin){return res.status(403).json({error:'Forbidden'});}
  if(req.method==='OPTIONS')return res.status(204).end();
  try{
    if(req.method==='GET'){
      if(origin&&!secure.has(origin))return res.status(403).json({error:'HTTPS required'});
      if(!authenticated(req.headers.authorization))return res.status(401).json({error:'Unauthorized'});
      const total=Number((await redis(['GET',KEY]))??0);
      if(!Number.isSafeInteger(total)||total<0)throw Error('invalid count');
      return res.status(200).json({total});
    }
    if(req.method==='POST'){
      if(!origin||!allowed.has(origin))return res.status(403).json({error:'Forbidden'});
      let body;try{body=typeof req.body==='string'?JSON.parse(req.body):req.body;}catch{return res.status(400).json({error:'Invalid event'});}
      const id=body?.id;
      if(typeof id!=='string'||!(/^[0-9a-f]{32}$/).test(id))return res.status(400).json({error:'Invalid event'});
      await redis(['EVAL',LUA,2,'oms:plays:event:'+id,KEY]);
      return res.status(204).end();
    }
    res.setHeader('Allow','GET, POST, OPTIONS');return res.status(405).json({error:'Method not allowed'});
  }catch(error){
    console.error('Play counter request failed:',error.message);
    return res.status(503).json({error:'Counter unavailable'});
  }
};
