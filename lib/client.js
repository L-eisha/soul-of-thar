export async function api(path,o={}){
  const r=await fetch(path,{method:o.method||'GET',headers:o.form?{}:{'Content-Type':'application/json'},body:o.form?o.form:o.body&&JSON.stringify(o.body)})
  let j={};try{j=await r.json()}catch{}
  if(!r.ok)throw new Error(j.error||'Request failed');return j}
export const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
export const inr=n=>'\u20B9'+Number(n).toLocaleString('en-IN')
export function loadRzp(){return new Promise((ok,no)=>{if(window.Razorpay)return ok();const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=ok;s.onerror=()=>no(new Error('Could not load the payment window'));document.body.appendChild(s)})}
export async function openPay(order,{name,email,phone,note},onDone,onFail){
  if(order.demo)return 'demo'
  await loadRzp()
  new window.Razorpay({key:order.key,amount:order.amount,currency:order.currency,order_id:order.id,name:'The Soul of Thar',description:note,prefill:{name,email,contact:phone},theme:{color:'#B87333'},handler:onDone,modal:{ondismiss:onFail}}).open()
  return 'rzp'}
export const demoPayload=o=>({razorpay_order_id:o.id,razorpay_payment_id:'pay_demo_'+Date.now(),razorpay_signature:'demo'})
