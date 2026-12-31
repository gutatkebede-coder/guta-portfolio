import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const site='https://gutateshome.vercel.app';
const ownerGithubId=248693777;
const ownerGithubLogin='gutatkebede-coder';
const stateCookie='urji_oauth_state';
const verifierCookie='urji_oauth_pkce';
const sessionCookie='urji_owner_session';
const config=()=>({
  id:process.env.URJI_GITHUB_CLIENT_ID?.trim(), secret:process.env.URJI_GITHUB_CLIENT_SECRET?.trim(), session:process.env.URJI_OWNER_SESSION_SECRET?.trim()
});
const available=c=>Boolean(c.id&&c.secret&&c.session&&c.session.length>=32);
const cookies=req=>Object.fromEntries(String(req.headers.cookie||'').split(';').map(s=>s.trim().split(/=(.*)/s).slice(0,2)).filter(p=>p[0]&&typeof p[1]==='string'));
const safeEqual=(a,b)=>{const aa=Buffer.from(String(a||'')),bb=Buffer.from(String(b||''));return aa.length===bb.length&&timingSafeEqual(aa,bb)};
const sign=(value,secret)=>createHmac('sha256',secret).update(value).digest('base64url');
const cookie=(name,value,age)=>`${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const validSession=(value,secret)=>{
  if(!secret||typeof value!=='string')return false;
  const [payload,mac,...extra]=value.split('.');
  if(extra.length||!payload||!mac||!safeEqual(sign(payload,secret),mac))return false;
  try{const parsed=JSON.parse(Buffer.from(payload,'base64url').toString());return parsed.id===ownerGithubId&&Number.isFinite(parsed.exp)&&parsed.exp>Date.now();}catch{return false}
};
const createSession=secret=>{const payload=Buffer.from(JSON.stringify({id:ownerGithubId,exp:Date.now()+6*3600_000})).toString('base64url');return payload+'.'+sign(payload,secret)};
const response=(res,status,body)=>{res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');return res.status(status).json(body)};
const redirect=(res,destination)=>{res.setHeader('Cache-Control','no-store');res.setHeader('Location',destination);return res.status(302).end()};
const statusRedirect=(res,result)=>redirect(res,site+'/?urji='+encodeURIComponent(result));
export const createOwnerHandler=(fetcher=fetch)=> async(req,res)=>{
  const c=config(),jar=cookies(req);
  const url=new URL(req.url||'/api/urji-owner',site);
  const action=url.searchParams.get('action')||'status';
  if(action==='status'&&req.method==='GET') return response(res,200,{enabled:available(c),authenticated:available(c)&&validSession(jar[sessionCookie],c.session)});
  if(!available(c))return response(res,503,{error:'Owner sign-in is not configured.'});
  if(action==='logout'&&req.method==='POST'){
    if(req.headers.origin!==site)return response(res,403,{error:'Sign out from the portfolio website.'});
    res.setHeader('Set-Cookie',cookie(sessionCookie,'',0));
    return response(res,200,{authenticated:false});
  }
  if(req.method!=='GET')return response(res,405,{error:'Method not allowed.'});
  // OAuth always returns to the canonical production host.
  if(action==='start'){
    const state=randomBytes(32).toString('base64url');
    const verifier=randomBytes(32).toString('base64url');
    res.setHeader('Set-Cookie',[cookie(stateCookie,state,600),cookie(verifierCookie,verifier,600),cookie(sessionCookie,'',0)]);
    const target=new URL('https://github.com/login/oauth/authorize');
    target.searchParams.set('client_id',c.id);target.searchParams.set('redirect_uri',site+'/api/urji-owner?action=callback');target.searchParams.set('state',state);target.searchParams.set('code_challenge',createHash('sha256').update(verifier).digest('base64url'));target.searchParams.set('code_challenge_method','S256');target.searchParams.set('login',ownerGithubLogin);
    return redirect(res,target.href);
  }
  if(action==='callback'){
    const state=url.searchParams.get('state'),code=url.searchParams.get('code'),verifier=jar[verifierCookie];
    res.setHeader('Set-Cookie',[cookie(stateCookie,'',0),cookie(verifierCookie,'',0)]);
    if(!code||!state||!verifier||!safeEqual(state,jar[stateCookie]))return statusRedirect(res,'signin-error');
    try{
      const token=await fetcher('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({client_id:c.id,client_secret:c.secret,code,code_verifier:verifier,redirect_uri:site+'/api/urji-owner?action=callback'}),signal:AbortSignal.timeout(10000)});
      if(!token.ok)return statusRedirect(res,'signin-error');
      const parsed=await token.json();
      if(typeof parsed.access_token!=='string')return statusRedirect(res,'signin-error');
      const profile=await fetcher('https://api.github.com/user',{headers:{Authorization:'Bearer '+parsed.access_token,Accept:'application/vnd.github+json','User-Agent':'Urji-Portfolio'},signal:AbortSignal.timeout(10000)});
      if(!profile.ok)return statusRedirect(res,'signin-error');
      const user=await profile.json();
      if(user.id!==ownerGithubId||String(user.login).toLowerCase()!==ownerGithubLogin)return statusRedirect(res,'not-owner');
      res.setHeader('Set-Cookie',[cookie(stateCookie,'',0),cookie(verifierCookie,'',0),cookie(sessionCookie,createSession(c.session),21600)]);
      return statusRedirect(res,'signed-in');
    } catch{return statusRedirect(res,'signin-error')}
  }
  return response(res,404,{error:'Unknown action.'});
};
export default createOwnerHandler();
