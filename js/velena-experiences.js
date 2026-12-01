/* Shared enquiry handler for Velena Travel experience pages */
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('[data-vx-enquiry]').forEach(form=>{
  form.addEventListener('submit',async e=>{
   e.preventDefault();const status=form.querySelector('.vx-form-status');const button=form.querySelector('button[type="submit"]');
   if(!form.reportValidity())return;
   const fd=new FormData(form);const preferredMethod=fd.get('preferredMethod');
   const name=String(fd.get('name')||'').trim(),email=String(fd.get('email')||'').trim();
   const page=form.dataset.category||'Travel experience enquiry';
   const fields={};for(const [k,v] of fd.entries()){if(k!=='name'&&k!=='email'&&k!=='preferredMethod')fields[k]=v}
   fields['Enquiry category']=page;fields['Request status']='Enquiry only — supplier availability, final price, inclusions and terms must be confirmed';
   const lines=[page+' — Concierge Service Türkiye','Name: '+name,'Email: '+email,'Preferred contact: '+preferredMethod,...Object.entries(fields).map(([k,v])=>k+': '+v),'Please confirm current availability, final price and terms. This is an enquiry, not a confirmed booking.'];
   const whatsappUrl='https://wa.me/905344888624?text='+encodeURIComponent(lines.join('\n'));
   let waWindow=null;if(preferredMethod==='WhatsApp')waWindow=window.open('about:blank','_blank');
   const old=button.textContent;button.disabled=true;button.textContent='SENDING REQUEST…';status.textContent='Submitting your enquiry…';status.classList.remove('error');
   try{
    const response=await fetch('/api/request',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':crypto.randomUUID()},body:JSON.stringify({formType:page,subject:'New '+page+' — '+name,customer:{name,email},preferredMethod,fields})});
    const result=await response.json().catch(()=>({}));if(!response.ok||result.success!==true)throw new Error(result.message||'The request could not be submitted.');
    if(preferredMethod==='WhatsApp'){if(waWindow){waWindow.location.href=whatsappUrl;waWindow.opener=null}else window.location.href=whatsappUrl}
    form.reset();status.textContent='Your enquiry has been sent to our concierge team. We will contact you using your preferred method.';
   }catch(err){if(waWindow&&!waWindow.closed)waWindow.close();status.textContent=err.message||'We could not submit your request. Your details are still here; please try again.';status.classList.add('error')}
   finally{button.disabled=false;button.textContent=old}
  });
 });
});
