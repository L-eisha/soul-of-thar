export const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export async function mail(to,subject,html){
  if(!to)return
  const k=process.env.RESEND_API_KEY
  if(!k){console.log('[mail not configured] to=%s subject=%s',to,subject);return}
  try{const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+k,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.MAIL_FROM||'The Soul of Thar <onboarding@resend.dev>',to:[to],subject,html})});if(!r.ok)console.error('mail failed',await r.text())}catch(e){console.error('mail error',e.message)}}
