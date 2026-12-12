'use client'
import {useEffect,useState} from 'react'
import {useParams,useSearchParams} from 'next/navigation'
import Top from '@/components/Top'
import {api,inr} from '@/lib/client'
export default function Booking(){
  const {ref}=useParams(),sp=useSearchParams(),[b,setB]=useState(null),[err,setErr]=useState(''),[email,setEmail]=useState(sp.get('email')||'')
  const load=e=>api(`/api/bookings/${ref}?email=${encodeURIComponent(e)}`).then(x=>{setB(x);setErr('')}).catch(x=>setErr(x.message))
  useEffect(()=>{if(email)load(email)},[])
  const msg={confirmed:'Your stay is confirmed. We have emailed you the details.',pending_payment:'Awaiting payment.',expired:'This booking hold expired.',cancelled:'This booking was cancelled.',needs_refund:'Your payment arrived after the hold ended and the suite was no longer free. We will refund you in full.',refunded:'This booking was refunded.'}
  return(<><Top/><div className="wrap"><h1>Booking {ref}</h1>
  {!b&&<form className="card" onSubmit={e=>{e.preventDefault();load(email)}}><label>Email used for the booking</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/><p><button className="btn">View booking</button></p></form>}
  {err&&<p className="err">{err}</p>}
  {b&&<div className="card"><p className={b.status==='confirmed'?'ok':''}><span className={'tag '+b.status}>{b.status.replace('_',' ')}</span> {msg[b.status]}</p>
  <div className="row"><span>Suite</span><span>{b.room_name}</span></div><div className="row"><span>Check-in</span><span>{b.checkin}</span></div><div className="row"><span>Check-out</span><span>{b.checkout}</span></div><div className="row"><span>Guests</span><span>{b.guests}</span></div><div className="row"><span>Guest</span><span>{b.name}</span></div><div className="row"><b>Total</b><b>{inr(b.amount)}</b></div>
  <p className="muted">Sam Sand Dunes, Jaisalmer, Rajasthan. Questions? reservations@thesoulofthar.com</p></div>}</div></>)}
