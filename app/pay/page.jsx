'use client'
import {useState} from 'react'
import Top from '@/components/Top'
import {api,inr,openPay,demoPayload} from '@/lib/client'
export default function Pay(){
  const [f,setF]=useState({name:'',reference:'',amount:'',remarks:''}),[err,setErr]=useState(''),[done,setDone]=useState(false),[demo,setDemo]=useState(null),[busy,setBusy]=useState(false)
  const set=(k,v)=>setF(o=>({...o,[k]:v}))
  const finish=async r=>{try{await api('/api/payments/verify',{method:'POST',body:r});setDone(true);setDemo(null)}catch(e){setErr(e.message)}}
  async function submit(e){e.preventDefault();setBusy(true);setErr('')
    try{const {order}=await api('/api/payments/order',{method:'POST',body:f});const m=await openPay(order,{name:f.name,note:f.reference||'Payment'},finish,()=>setErr('Payment was not completed.'));if(m==='demo')setDemo(order)}catch(x){setErr(x.message)}setBusy(false)}
  return(<><Top/><div className="wrap"><h1>Make a payment</h1><p className="muted">Pay an advance or balance against a reservation. Have your booking reference and the amount shared by our reservations team ready.</p>
  {done?<div className="card"><h2 className="ok">Payment received</h2><p>Thank you. Our team will confirm your payment shortly.</p></div>:
  <form className="card" onSubmit={submit}><label>Your name</label><input required value={f.name} onChange={e=>set('name',e.target.value)}/><label>Booking reference</label><input value={f.reference} onChange={e=>set('reference',e.target.value)} placeholder="e.g. TST-1A2B3C4D"/><label>Amount (INR)</label><input type="number" min="1" required value={f.amount} onChange={e=>set('amount',e.target.value)}/><label>Remarks (optional)</label><input value={f.remarks} onChange={e=>set('remarks',e.target.value)}/>
  <p><button className="btn" disabled={busy}>{busy?'Please wait...':f.amount?`Pay ${inr(f.amount)}`:'Pay now'}</button></p>{err&&<p className="err">{err}</p>}</form>}
  {demo&&<div className="card"><h2>Demo payment mode</h2><p className="muted">No Razorpay keys are set, so no real money moves.</p><button className="btn" onClick={()=>finish(demoPayload(demo))}>Complete demo payment</button></div>}</div></>)}
