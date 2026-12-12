import crypto from 'crypto'
import {HttpError} from './err'
const prod=process.env.NODE_ENV==='production'
const SECRET=()=>process.env.AUTH_SECRET||(prod?null:'dev-secret')
const PASS=()=>process.env.ADMIN_PASSWORD||(prod?null:'admin123')
const sig=v=>crypto.createHmac('sha256',SECRET()).update(v).digest('hex')
const same=(a,b)=>{a=Buffer.from(String(a));b=Buffer.from(String(b));return a.length===b.length&&crypto.timingSafeEqual(a,b)}
export async function login(pw){
  if(!PASS()||!SECRET())throw new HttpError(500,'Admin is not configured (set ADMIN_PASSWORD and AUTH_SECRET)')
  if(!same(pw||'',PASS())){await new Promise(r=>setTimeout(r,700));throw new HttpError(401,'Wrong password')}
  const exp=String(Date.now()+8*3600e3)
  return `tsot_admin=${exp}.${sig(exp)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=28800${prod&&!process.env.INSECURE_COOKIE?'; Secure':''}`}
export const logoutCookie='tsot_admin=; HttpOnly; Path=/; Max-Age=0'
export function isAdmin(req){const m=(req.headers.get('cookie')||'').match(/tsot_admin=(\d+)\.([a-f0-9]+)/);return !!(m&&SECRET()&&Number(m[1])>Date.now()&&same(m[2],sig(m[1])))}
