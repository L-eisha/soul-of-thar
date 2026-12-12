import {q} from './db'
import * as B from './booking'
import {HttpError} from './err'
import {createOrder,orderPayload,verifySig,verifyWebhook} from './pay'
import {mail,esc} from './mail'
import {login,logoutCookie,isAdmin} from './auth'
const R=[];const on=(m,p,f,admin)=>R.push({m,s:p.split('/'),f,admin})
const adm=(m,p,f)=>on(m,'admin/'+p,f,true)
const email=s=>/^\S+@\S+\.\S+$/.test(s||'')
// ---- public ----
on('GET','rooms',async()=>({rooms:await B.rooms()}))
on('GET','availability',({u})=>B.availability(u.get('room'),u.get('checkin'),u.get('checkout'),Number(u.get('guests')||1)))
on('POST','bookings',async({json})=>B.createBooking(await json()))
on('GET','bookings/:ref',({p,u})=>B.getBooking(p.ref,u.get('email')))
on('POST','payments/verify',async({json})=>{const b=await json()
  if(!verifySig(b.razorpay_order_id,b.razorpay_payment_id,b.razorpay_signature))throw new HttpError(400,'Payment verification failed')
  return B.markPaid(b.razorpay_order_id,b.razorpay_payment_id)})
on('POST','payments/webhook',async({req})=>{const raw=await req.text()
  if(!verifyWebhook(raw,req.headers.get('x-razorpay-signature')))throw new HttpError(400,'Bad signature')
  const e=JSON.parse(raw),p=e.payload&&e.payload.payment&&e.payload.payment.entity
  if((e.event==='payment.captured'||e.event==='order.paid')&&p&&p.order_id)await B.markPaid(p.order_id,p.id).catch(x=>{if(x.status!==404)throw x})
  return{ok:true}})
on('POST','payments/order',async({json})=>{const b=await json(),name=String(b.name||'').trim(),amount=Math.round(Number(b.amount))
  if(name.length<2||!(amount>=1&&amount<=1000000))throw new HttpError(400,'Please enter your name and a valid amount')
  const o=await createOrder(amount,'direct')
  await q('INSERT INTO payments(order_id,payer_name,amount,reference,remarks) VALUES($1,$2,$3,$4,$5)',[o.id,name,amount,String(b.reference||'').slice(0,60),String(b.remarks||'').slice(0,300)])
  return{order:orderPayload(o,amount)}})
on('POST','enquiries',async({json})=>{const b=await json()
  if(b.website)throw new HttpError(400,'Rejected')
  if(String(b.name||'').trim().length<2||!email(b.email))throw new HttpError(400,'Please enter your name and a valid email')
  const kind=b.kind==='contact'?'contact':'plan',d={};for(const k of Object.keys(b).slice(0,20))if(k!=='kind')d[k]=String(b[k]).slice(0,2000)
  await q('INSERT INTO enquiries(kind,data) VALUES($1,$2::jsonb)',[kind,JSON.stringify(d)])
  await mail(process.env.ADMIN_EMAIL,`New ${kind} enquiry from ${d.name}`,`<pre>${esc(JSON.stringify(d,null,2))}</pre>`)
  return{ok:true}})
on('GET','images',async()=>({images:await q('SELECT id,caption,category FROM images ORDER BY id DESC')}))
on('GET','images/:id',async({p})=>{const r=(await q('SELECT mime,data FROM images WHERE id=$1',[Number(p.id)||0]))[0]
  if(!r)throw new HttpError(404,'Not found')
  return new Response(Buffer.from(r.data),{headers:{'Content-Type':r.mime,'Cache-Control':'public,max-age=31536000,immutable'}})})
// ---- admin ----
on('POST','admin/login',async({json})=>{const c=await login((await json()).password);return Response.json({ok:true},{headers:{'Set-Cookie':c}})})
on('POST','admin/logout',async()=>Response.json({ok:true},{headers:{'Set-Cookie':logoutCookie}}))
adm('GET','me',()=>({admin:true}))
adm('GET','bookings',({u})=>q(`SELECT b.ref,r.name AS room,b.checkin::text AS checkin,b.checkout::text AS checkout,b.nights,b.guests,b.name,b.email,b.phone,b.notes,b.amount,b.status,b.created_at FROM bookings b JOIN room_types r ON r.id=b.room_type WHERE ($1::text IS NULL OR b.status=$1) ORDER BY b.created_at DESC LIMIT 300`,[u.get('status')]).then(rows=>({bookings:rows})))
adm('POST','bookings/:ref/:action',async({p})=>{
  if(p.action==='cancel'){if(!await B.cancelBooking(p.ref))throw new HttpError(409,'Only pending or confirmed bookings can be cancelled');return{ok:true}}
  if(p.action==='refunded'){const r=await q(`UPDATE bookings SET status='refunded' WHERE ref=$1 AND status='needs_refund' RETURNING ref`,[p.ref]);if(!r.length)throw new HttpError(409,'Not awaiting a refund');return{ok:true}}
  throw new HttpError(400,'Unknown action')})
adm('GET','payments',()=>q('SELECT order_id,booking_ref,payer_name,amount,reference,remarks,status,payment_id,created_at,paid_at FROM payments ORDER BY created_at DESC LIMIT 300').then(rows=>({payments:rows})))
adm('GET','enquiries',()=>q('SELECT id,kind,data,created_at FROM enquiries ORDER BY id DESC LIMIT 300').then(rows=>({enquiries:rows})))
adm('GET','rooms',async()=>({rooms:await B.rooms(true)}))
adm('PUT','rooms/:id',async({p,json})=>{const b=await json(),rate=Math.round(Number(b.rate)),units=Math.round(Number(b.units)),mg=Math.round(Number(b.max_guests))
  if(!(rate>0)||!(units>=0)||!(mg>=1))throw new HttpError(400,'Enter a valid rate, number of suites and guest limit')
  const r=await q('UPDATE room_types SET rate=$2,units=$3,max_guests=$4,active=$5,name=COALESCE($6,name),description=COALESCE($7,description) WHERE id=$1 RETURNING id',[p.id,rate,units,mg,b.active!==false,b.name||null,b.description||null])
  if(!r.length)throw new HttpError(404,'Unknown suite');return{ok:true}})
adm('POST','block',async({json})=>{const b=await json();const ci=b.from,co=b.to
  if(!/^\d{4}-\d{2}-\d{2}$/.test(ci||'')||!/^\d{4}-\d{2}-\d{2}$/.test(co||'')||co<=ci)throw new HttpError(400,'Choose a valid date range')
  const days=Math.round((Date.parse(co)-Date.parse(ci))/864e5);if(days>366)throw new HttpError(400,'Range too long')
  await q(`INSERT INTO inventory(room_type,night,closed) SELECT $1::text,d::date,$4::boolean FROM generate_series($2::timestamp,($3::date-1)::timestamp,'1 day') d ON CONFLICT(room_type,night) DO UPDATE SET closed=$4::boolean`,[b.room,ci,co,b.closed!==false])
  return{ok:true,days}})
adm('POST','images',async({req})=>{const f=(await req.formData()).get('file')
  if(!f||typeof f.arrayBuffer!=='function')throw new HttpError(400,'Choose an image')
  if(!/^image\/(jpeg|png|webp)$/.test(f.type))throw new HttpError(400,'Only JPG, PNG or WebP images')
  if(f.size>4*1024*1024)throw new HttpError(400,'Images must be under 4 MB')
  const r=await q('INSERT INTO images(filename,mime,data) VALUES($1,$2,$3) RETURNING id',[f.name||'image',f.type,Buffer.from(await f.arrayBuffer())]);return{ok:true,id:r[0].id}})
adm('PUT','images/:id',async({p,json})=>{const b=await json();await q('UPDATE images SET caption=$2,category=$3 WHERE id=$1',[Number(p.id),String(b.caption||'').slice(0,200),String(b.category||'').slice(0,40)]);return{ok:true}})
adm('DELETE','images/:id',async({p})=>{await q('DELETE FROM images WHERE id=$1',[Number(p.id)]);return{ok:true}})
export async function dispatch(req,segs){
  try{const u=new URL(req.url).searchParams
    for(const r of R){if(r.m!==req.method||r.s.length!==segs.length)continue
      const p={};let hit=true;r.s.forEach((s,i)=>{if(s[0]===':')p[s.slice(1)]=decodeURIComponent(segs[i]);else if(s!==segs[i])hit=false});if(!hit)continue
      if(r.admin&&!isAdmin(req))throw new HttpError(401,'Admin login required')
      const out=await r.f({req,p,u,json:async()=>{try{return await req.json()}catch{throw new HttpError(400,'Invalid request')}}})
      return out instanceof Response?out:Response.json(out)}
    throw new HttpError(404,'Not found')
  }catch(e){if(e.status)return Response.json({error:e.message},{status:e.status});console.error(e);return Response.json({error:'Something went wrong'},{status:500})}}
