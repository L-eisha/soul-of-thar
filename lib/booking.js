import crypto from 'crypto'
import {q,tx} from './db'
import {HttpError} from './err'
import {createOrder,orderPayload} from './pay'
import {mail,esc} from './mail'
const TAX=Number(process.env.TAX_PERCENT||0),HOLD=Number(process.env.HOLD_MINUTES||15)
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
const okDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!isNaN(Date.parse(s))
const nightsBetween=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5)
const nightList=(a,n)=>Array.from({length:n},(_,i)=>new Date(Date.parse(a)+i*864e5).toISOString().slice(0,10))
export const price=(rate,n)=>{const sub=rate*n,tax=Math.round(sub*TAX/100);return{nights:n,rate,subtotal:sub,tax,taxPercent:TAX,total:sub+tax}}
export const rooms=all=>q('SELECT id,name,description,rate,units,max_guests,active FROM room_types'+(all?'':' WHERE active')+' ORDER BY rate')
async function room(id){const r=(await q('SELECT * FROM room_types WHERE id=$1',[id]))[0];if(!r||!r.active)throw new HttpError(404,'Unknown suite');return r}
function stay(ci,co){
  if(!okDate(ci)||!okDate(co))throw new HttpError(400,'Please choose valid dates')
  if(ci<today())throw new HttpError(400,'Check-in cannot be in the past')
  const n=nightsBetween(ci,co)
  if(n<1)throw new HttpError(400,'Check-out must be after check-in')
  if(n>30)throw new HttpError(400,'Online stays are limited to 30 nights. Please contact us for longer stays.')
  return n}
export async function availability(id,ci,co,guests=1){
  await releaseExpired();const r=await room(id),n=stay(ci,co)
  if(guests>r.max_guests)throw new HttpError(400,`This suite sleeps up to ${r.max_guests} guests`)
  const nights=await q(`SELECT d::date::text AS night,$4::int-COALESCE(i.booked,0) AS left,COALESCE(i.closed,false) AS closed FROM generate_series($2::timestamp,($3::date-1)::timestamp,'1 day') d LEFT JOIN inventory i ON i.room_type=$1 AND i.night=d::date ORDER BY 1`,[id,ci,co,r.units])
  return{...price(r.rate,n),available:nights.every(x=>x.left>0&&!x.closed),room:{id:r.id,name:r.name,max_guests:r.max_guests},calendar:nights}}
const hold=async(s,id,ci,n,units)=>{for(const night of nightList(ci,n)){
  const x=await s(`INSERT INTO inventory(room_type,night,booked) SELECT $1::text,$2::date,1 WHERE $3::int>0 ON CONFLICT(room_type,night) DO UPDATE SET booked=inventory.booked+1 WHERE NOT inventory.closed AND inventory.booked<$3::int RETURNING booked`,[id,night,units])
  if(!x.length)throw new HttpError(409,'Sorry, this suite is no longer available for those dates')}}
export async function createBooking(b){
  if(b.website)throw new HttpError(400,'Rejected')
  const name=String(b.name||'').trim(),email=String(b.email||'').trim().toLowerCase(),phone=String(b.phone||'').trim(),guests=Number(b.guests||1)
  if(name.length<2||!/^\S+@\S+\.\S+$/.test(email)||phone.replace(/\D/g,'').length<7)throw new HttpError(400,'Please enter your name, a valid email and a phone number')
  await releaseExpired();const r=await room(b.room),n=stay(b.checkin,b.checkout)
  if(!(guests>=1)||guests>r.max_guests)throw new HttpError(400,`This suite sleeps up to ${r.max_guests} guests`)
  const p=price(r.rate,n),ref='TST-'+crypto.randomBytes(4).toString('hex').toUpperCase()
  await tx(async s=>{await hold(s,r.id,b.checkin,n,r.units)
    await s(`INSERT INTO bookings(ref,room_type,checkin,checkout,nights,guests,name,email,phone,notes,amount,status,hold_expires) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'pending_payment',now()+($12||' minutes')::interval)`,[ref,r.id,b.checkin,b.checkout,n,guests,name,email,phone,String(b.notes||'').slice(0,1000),p.total,String(HOLD)])})
  try{const o=await createOrder(p.total,ref)
    await q('UPDATE bookings SET razorpay_order_id=$1 WHERE ref=$2',[o.id,ref])
    await q('INSERT INTO payments(order_id,booking_ref,payer_name,amount) VALUES($1,$2,$3,$4)',[o.id,ref,name,p.total])
    return{ref,hold_seconds:Math.round(HOLD*60),...p,order:orderPayload(o,p.total)}
  }catch(e){await cancelBooking(ref,'failed');throw e}}
export async function getBooking(ref,email,admin){
  const b=(await q(`SELECT b.ref,b.room_type,r.name AS room_name,b.checkin::text AS checkin,b.checkout::text AS checkout,b.nights,b.guests,b.name,b.email,b.phone,b.notes,b.amount,b.status,b.hold_expires,b.confirmed_at FROM bookings b JOIN room_types r ON r.id=b.room_type WHERE b.ref=$1`,[ref]))[0]
  if(!b||(!admin&&String(email||'').toLowerCase()!==b.email))throw new HttpError(404,'Booking not found')
  return b}
export async function cancelBooking(ref,why='cancelled'){
  return tx(async s=>{
    const b=(await s(`UPDATE bookings SET status=$2 WHERE ref=$1 AND status IN('pending_payment','confirmed') RETURNING room_type,checkin::text AS checkin,nights`,[ref,why==='expired'?'expired':'cancelled']))[0]
    if(!b)return false
    for(const night of nightList(b.checkin,b.nights))await s(`UPDATE inventory SET booked=GREATEST(booked-1,0) WHERE room_type=$1 AND night=$2::date`,[b.room_type,night])
    return true})}
export async function releaseExpired(){for(const r of await q(`SELECT ref FROM bookings WHERE status='pending_payment' AND hold_expires<now()`))await cancelBooking(r.ref,'expired')}
export async function markPaid(orderId,paymentId){
  const p=(await q(`UPDATE payments SET status='paid',payment_id=$2,paid_at=now() WHERE order_id=$1 AND status<>'paid' RETURNING booking_ref,amount,payer_name,reference`,[orderId,paymentId]))[0]
  const ex=(await q('SELECT booking_ref FROM payments WHERE order_id=$1',[orderId]))[0]
  if(!ex)throw new HttpError(404,'Unknown payment')
  if(!p||!p.booking_ref)return{ok:true,ref:ex.booking_ref,paid:true,...(p&&!p.booking_ref?await direct(p):{})}
  const b=(await q('SELECT room_type,checkin::text AS checkin,nights,status FROM bookings WHERE ref=$1',[p.booking_ref]))[0]
  let status='confirmed'
  if(b.status==='expired'){try{const r=await room(b.room_type);await tx(s=>hold(s,r.id,b.checkin,b.nights,r.units))}catch{status='needs_refund'}}
  else if(b.status==='cancelled')status='needs_refund'
  if(b.status!=='confirmed')await q(`UPDATE bookings SET status=$2,confirmed_at=now() WHERE ref=$1 AND status IN('pending_payment','expired','cancelled')`,[p.booking_ref,status])
  const full=await getBooking(p.booking_ref,null,true)
  if(status==='confirmed'){
    await mail(full.email,`Your stay is confirmed: ${full.ref}`,`<h2>Thank you, ${esc(full.name)}</h2><p>Your booking <b>${full.ref}</b> at The Soul of Thar is confirmed.</p><p>${esc(full.room_name)}<br>${full.checkin} to ${full.checkout} (${full.nights} nights), ${full.guests} guests<br>Paid: Rs ${full.amount}</p><p>Sam Sand Dunes, Jaisalmer, Rajasthan. Questions? reservations@thesoulofthar.com</p>`)
    await mail(process.env.ADMIN_EMAIL,`New booking ${full.ref}`,`<p>${esc(full.name)} (${esc(full.email)}, ${esc(full.phone)})<br>${esc(full.room_name)} ${full.checkin} to ${full.checkout}, ${full.guests} guests<br>Rs ${full.amount} paid</p>`)
  }else await mail(process.env.ADMIN_EMAIL,`ACTION NEEDED: refund for ${full.ref}`,`<p>Payment received after the hold ended and the suite is no longer free. Refund Rs ${full.amount} to ${esc(full.name)} (${esc(full.email)}).</p>`)
  return{ok:true,ref:full.ref,status}}
async function direct(p){await mail(process.env.ADMIN_EMAIL,`Payment received: Rs ${p.amount}`,`<p>${esc(p.payer_name)} paid Rs ${p.amount}. Reference: ${esc(p.reference||'-')}</p>`);return{}}
