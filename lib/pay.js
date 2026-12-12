import crypto from 'crypto'
import {HttpError} from './err'
const K=()=>process.env.RAZORPAY_KEY_ID,S=()=>process.env.RAZORPAY_KEY_SECRET
export const demo=()=>!(K()&&S())&&(process.env.NODE_ENV!=='production'||process.env.DEMO_PAYMENTS==='true')
const hex=(s,d)=>crypto.createHmac('sha256',s).update(d).digest('hex')
const same=(a,b)=>{a=Buffer.from(String(a||''));b=Buffer.from(String(b||''));return a.length===b.length&&crypto.timingSafeEqual(a,b)}
export async function createOrder(rupees,receipt){
  if(demo())return{id:'order_demo_'+crypto.randomBytes(6).toString('hex'),demo:true}
  if(!(K()&&S()))throw new HttpError(503,'Online payments are not configured yet')
  const r=await fetch('https://api.razorpay.com/v1/orders',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(K()+':'+S()).toString('base64'),'Content-Type':'application/json'},body:JSON.stringify({amount:rupees*100,currency:'INR',receipt})})
  if(!r.ok){console.error('Razorpay order failed',await r.text());throw new HttpError(502,'Payment service is unavailable, please try again')}
  return r.json()}
export const orderPayload=(o,rupees)=>({id:o.id,amount:rupees*100,currency:'INR',key:K()||null,demo:!!o.demo})
export function verifySig(orderId,paymentId,sig){
  if(!orderId||!paymentId||!sig)return false
  if(demo())return sig==='demo'&&String(orderId).startsWith('order_demo_')
  return !!S()&&same(hex(S(),orderId+'|'+paymentId),sig)}
export function verifyWebhook(raw,sig){const s=process.env.RAZORPAY_WEBHOOK_SECRET;return !!s&&same(hex(s,raw),sig)}
