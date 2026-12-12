'use client'
import {useEffect,useState} from 'react'
import Top from '@/components/Top'
import {api,today,inr,openPay,demoPayload} from '@/lib/client'
export default function Book(){
  const [rooms,setRooms]=useState([]),[f,setF]=useState({room:'',checkin:'',checkout:'',guests:2,name:'',email:'',phone:'',notes:'',website:''}),[q,setQ]=useState(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[demo,setDemo]=useState(null)
  const set=(k,v)=>setF(o=>({...o,[k]:v}))
  useEffect(()=>{api('/api/rooms').then(r=>{setRooms(r.rooms);setF(o=>({...o,room:r.rooms[0]?.id||''}))}).catch(e=>setErr(e.message))},[])
  useEffect(()=>{setQ(null);setErr('');if(!f.room||!f.checkin||!f.checkout)return
    const t=setTimeout(()=>api(`/api/availability?room=${f.room}&checkin=${f.checkin}&checkout=${f.checkout}&guests=${f.guests}`).then(setQ).catch(e=>setErr(e.message)),300);return()=>clearTimeout(t)},[f.room,f.checkin,f.checkout,f.guests])
  const finish=async(b,r)=>{try{await api('/api/payments/verify',{method:'POST',body:r});location.href=`/booking/${b.ref}?email=${encodeURIComponent(f.email)}`}catch(e){setErr(e.message)}}
  async function submit(e){e.preventDefault();setBusy(true);setErr('')
    try{const b=await api('/api/bookings',{method:'POST',body:f})
      const m=await openPay(b.order,{...f,note:b.ref},r=>finish(b,r),()=>setErr(`Payment not completed. Your suite is held for ${Math.round(b.hold_seconds/60)} minutes. Click Pay again to retry.`))
      if(m==='demo')setDemo(b)}catch(x){setErr(x.message)}setBusy(false)}
  const room=rooms.find(r=>r.id===f.room)
  return(<><Top/><div className="wrap"><h1>Book your stay</h1><p className="muted">Sam Sand Dunes, Jaisalmer. Choose your dates and suite, and pay securely to confirm.</p>
  <form onSubmit={submit}><div className="grid">{rooms.map(r=>(<div key={r.id} className={'card suite'+(f.room===r.id?' on':'')} onClick={()=>set('room',r.id)}><h2>{r.name}</h2><p className="muted">{r.description}</p><p><b>{inr(r.rate)}</b> / night &middot; up to {r.max_guests} guests</p></div>))}</div>
  <div className="card"><div className="grid"><div><label>Check-in</label><input type="date" required min={today()} value={f.checkin} onChange={e=>set('checkin',e.target.value)}/></div><div><label>Check-out</label><input type="date" required min={f.checkin||today()} value={f.checkout} onChange={e=>set('checkout',e.target.value)}/></div><div><label>Guests</label><input type="number" min="1" max={room?.max_guests||10} value={f.guests} onChange={e=>set('guests',e.target.value)}/></div></div>
  {q&&<div style={{marginTop:14}}>{q.available?<><div className="row"><span>{inr(q.rate)} &times; {q.nights} nights</span><span>{inr(q.subtotal)}</span></div>{q.tax>0&&<div className="row"><span>Tax ({q.taxPercent}%)</span><span>{inr(q.tax)}</span></div>}<div className="row"><b>Total</b><b>{inr(q.total)}</b></div></>:<p className="err">Sorry, this suite is not available for those dates. Try other dates or the other suite.</p>}</div>}</div>
  {q?.available&&<div className="card"><h2>Your details</h2><div className="grid"><div><label>Full name</label><input required value={f.name} onChange={e=>set('name',e.target.value)}/></div><div><label>Email</label><input type="email" required value={f.email} onChange={e=>set('email',e.target.value)}/></div><div><label>Phone</label><input required value={f.phone} onChange={e=>set('phone',e.target.value)}/></div></div>
  <label>Special requests (optional)</label><textarea rows="3" value={f.notes} onChange={e=>set('notes',e.target.value)}/><input style={{display:'none'}} tabIndex="-1" autoComplete="off" value={f.website} onChange={e=>set('website',e.target.value)}/>
  <p style={{marginTop:16}}><button className="btn" disabled={busy}>{busy?'Please wait...':`Pay ${inr(q.total)} and confirm`}</button></p></div>}
  {err&&<p className="err">{err}</p>}</form>
  {demo&&<div className="card"><h2>Demo payment mode</h2><p className="muted">No Razorpay keys are set, so no real money moves. Add your keys to take real payments.</p><button className="btn" onClick={()=>finish(demo,demoPayload(demo.order))}>Complete demo payment</button></div>}</div></>)}
