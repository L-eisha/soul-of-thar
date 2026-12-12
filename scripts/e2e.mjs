import crypto from 'crypto'
const B=process.env.BASE||'http://localhost:3100';let jar=''
const call=async(m,p,body,form)=>{const r=await fetch(B+p,{method:m,headers:{...(body&&!form?{'Content-Type':'application/json'}:{}),cookie:jar},body:form?body:body&&JSON.stringify(body),redirect:'manual'});const sc=r.headers.get('set-cookie');if(sc)jar=sc.split(';')[0];let j=null;try{j=await r.json()}catch{};return{s:r.status,j}}
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++}
const day=n=>new Date(Date.now()+19800000+n*864e5).toISOString().slice(0,10)
const bk=(room,a,b,x={})=>call('POST','/api/bookings',{room,checkin:day(a),checkout:day(b),guests:2,name:'Test Guest',email:'guest@example.com',phone:'9876543210',...x})
const pay=o=>call('POST','/api/payments/verify',{razorpay_order_id:o.id,razorpay_payment_id:'pay_demo_'+Math.random(),razorpay_signature:'demo'})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
// public basics
let r=await call('GET','/api/rooms');ok(r.s===200&&r.j.rooms.length>=2,'rooms list')
r=await call('GET',`/api/availability?room=luxury&checkin=${day(10)}&checkout=${day(12)}&guests=2`);ok(r.j.available&&r.j.calendar.length===2&&r.j.total===r.j.rate*2,'availability and price')
r=await call('GET',`/api/availability?room=luxury&checkin=${day(-3)}&checkout=${day(2)}`);ok(r.s===400,'rejects past check-in')
r=await call('GET',`/api/availability?room=luxury&checkin=${day(12)}&checkout=${day(10)}`);ok(r.s===400,'rejects reversed dates')
r=await call('GET',`/api/availability?room=luxury&checkin=${day(10)}&checkout=${day(12)}&guests=9`);ok(r.s===400,'rejects too many guests')
r=await bk('luxury',10,12,{email:'bad'});ok(r.s===400,'rejects bad email')
r=await bk('luxury',10,12,{website:'spam'});ok(r.s===400,'honeypot blocks bots')
// booking + payment
r=await bk('luxury',10,12);ok(r.s===200&&r.j.ref&&r.j.order.demo,'create booking (pending, demo order)');const b1=r.j
r=await call('POST','/api/payments/verify',{razorpay_order_id:b1.order.id,razorpay_payment_id:'x',razorpay_signature:'forged'});ok(r.s===400,'forged signature rejected')
r=await pay(b1.order);ok(r.j.status==='confirmed','payment verified, booking confirmed')
r=await pay(b1.order);ok(r.s===200&&r.j.ref===b1.ref,'verify is idempotent')
r=await call('GET',`/api/bookings/${b1.ref}?email=guest@example.com`);ok(r.j.status==='confirmed','guest can look up booking')
r=await call('GET',`/api/bookings/${b1.ref}?email=other@example.com`);ok(r.s===404,'wrong email cannot see booking')
// admin
r=await call('GET','/api/admin/bookings');ok(r.s===401,'admin API locked without login')
r=await call('POST','/api/admin/login',{password:'nope'});ok(r.s===401,'wrong admin password rejected')
r=await call('POST','/api/admin/login',{password:'admin123'});ok(r.s===200,'admin login')
r=await call('GET','/api/admin/bookings');ok(r.j.bookings.some(x=>x.ref===b1.ref&&x.status==='confirmed'),'admin sees booking')
// double-booking race: 1 suite, 5 simultaneous guests
r=await call('PUT','/api/admin/rooms/signature',{rate:20000,units:1,max_guests:4,active:true});ok(r.s===200,'admin sets signature units=1 and rate')
const race=await Promise.all([1,2,3,4,5].map(i=>bk('signature',20,23,{name:'Racer '+i})))
ok(race.filter(x=>x.s===200).length===1&&race.filter(x=>x.s===409).length===4,'race: exactly 1 of 5 wins the last suite')
const winner=race.find(x=>x.s===200).j
r=await call('GET',`/api/availability?room=signature&checkin=${day(20)}&checkout=${day(23)}`);ok(r.j.available===false,'sold out shows unavailable')
r=await call('POST',`/api/admin/bookings/${winner.ref}/cancel`);ok(r.s===200,'admin cancels pending booking')
r=await call('GET',`/api/availability?room=signature&checkin=${day(20)}&checkout=${day(23)}`);ok(r.j.available===true,'cancel frees the dates')
// hold expiry
r=await bk('signature',30,32);const h=r.j;await sleep(4000)
r=await call('GET',`/api/availability?room=signature&checkin=${day(30)}&checkout=${day(32)}`);ok(r.j.available===true,'expired hold releases inventory')
r=await pay(h.order);ok(r.j.status==='confirmed','late payment re-acquires free dates')
// late payment when dates were taken -> needs refund
r=await bk('signature',40,42);const e1=r.j;await sleep(4000)
r=await bk('signature',40,42);const e2=r.j;ok(r.s===200,'expired dates can be rebooked')
r=await pay(e1.order);ok(r.j.status==='needs_refund','late payment on taken dates flagged needs_refund')
r=await call('POST',`/api/admin/bookings/${e1.ref}/refunded`);ok(r.s===200,'admin marks refunded')
// block dates
r=await call('POST','/api/admin/block',{room:'luxury',from:day(50),to:day(53),closed:true});ok(r.s===200,'admin blocks dates')
r=await call('GET',`/api/availability?room:luxury&room=luxury&checkin=${day(51)}&checkout=${day(52)}`);ok(r.j.available===false,'blocked dates unavailable')
r=await bk('luxury',51,52);ok(r.s===409,'cannot book blocked dates')
r=await call('POST','/api/admin/block',{room:'luxury',from:day(50),to:day(53),closed:false});r=await call('GET',`/api/availability?room=luxury&checkin=${day(51)}&checkout=${day(52)}`);ok(r.j.available===true,'reopening dates works')
// webhook
r=await bk('luxury',60,62);const w=r.j
const body=JSON.stringify({event:'payment.captured',payload:{payment:{entity:{id:'pay_w1',order_id:w.order.id}}}})
const wr=await fetch(B+'/api/payments/webhook',{method:'POST',headers:{'x-razorpay-signature':'bad'},body});ok(wr.status===400,'webhook rejects bad signature')
const good=crypto.createHmac('sha256','whsec').update(body).digest('hex')
const wg=await fetch(B+'/api/payments/webhook',{method:'POST',headers:{'x-razorpay-signature':good},body});ok(wg.status===200,'webhook accepts valid signature')
r=await call('GET',`/api/bookings/${w.ref}?email=guest@example.com`);ok(r.j.status==='confirmed','webhook confirms booking even if browser closed')
// make-a-payment page + enquiries + images
r=await call('POST','/api/payments/order',{name:'Anita',reference:'TST-OFFLINE',amount:5000});ok(r.s===200&&r.j.order.amount===500000,'direct payment order (paise)')
r=await call('POST','/api/payments/verify',{razorpay_order_id:r.j.order.id,razorpay_payment_id:'pay_d1',razorpay_signature:'demo'});ok(r.s===200,'direct payment verified')
r=await call('POST','/api/payments/order',{name:'A',amount:-5});ok(r.s===400,'direct payment validates amount')
r=await call('POST','/api/enquiries',{kind:'plan',name:'Ravi',email:'ravi@example.com',arrival:day(30)});ok(r.s===200,'enquiry saved')
r=await call('GET','/api/admin/enquiries');ok(r.j.enquiries.some(x=>x.data.name==='Ravi'),'admin sees enquiry')
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64')
const fd=new FormData();fd.append('file',new Blob([png],{type:'image/png'}),'t.png')
r=await call('POST','/api/admin/images',fd,true);ok(r.s===200,'admin uploads image');const iid=r.j.id
const ir=await fetch(`${B}/api/images/${iid}`);ok(ir.status===200&&ir.headers.get('content-type')==='image/png'&&(await ir.arrayBuffer()).byteLength===png.length,'image served back intact')
r=await call('DELETE',`/api/admin/images/${iid}`);ok(r.s===200,'admin deletes image')
r=await call('POST','/api/admin/logout');r=await call('GET','/api/admin/bookings');ok(r.s===401,'logout locks admin')
console.log(fail?`\n${fail} FAILED`:'\nALL PASSED');process.exit(fail?1:0)
