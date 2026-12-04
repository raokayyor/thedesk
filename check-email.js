export function bindCheckEmail(root,{id,emailReady=true,onSuccess,initialEmail=''}={}){
 const get=id=>document.getElementById(id),forms=[get('saveAssessmentResult'),get('checkEmailSheetForm')].filter(Boolean),inputs=[get('keepEmail'),get('checkEmailSheetAddress')].filter(Boolean),statuses=[get('saveResultStatus'),get('checkEmailSheetStatus')].filter(Boolean),dialog=get('checkEmailDialog');let email=initialEmail,trigger='bar',pending=false;
 function sync(value){email=value;for(const input of inputs)if(input.value!==value)input.value=value;}
 function status(text){for(const node of statuses)node.textContent=text;}
 function busy(value){for(const form of forms){const button=form.querySelector('button[type="submit"],button.ink');if(button)button.disabled=value||emailReady===false;}for(const input of inputs)input.disabled=emailReady===false;}
 for(const form of forms){const label=document.createElement('label');label.textContent='First name';const input=document.createElement('input');input.name='firstName';input.autocomplete='given-name';input.maxLength=20;input.required=true;label.append(input);form.prepend(label);input.oninput=()=>{for(const other of forms)other.elements.firstName.value=input.value;};}
 for(const input of inputs)input.oninput=()=>sync(input.value);sync(email);busy(false);
 if(emailReady===false)for(const input of inputs)input.placeholder='Email unavailable';
 if(emailReady===false)status('Email delivery is currently unavailable. Your check is still here.');
 root.addEventListener?.('click',event=>{const open=event.target.closest?.('[data-email-trigger]'),close=event.target.closest?.('[data-email-close]');if(close){dialog?.close?.();return;}if(!open)return;event.preventDefault();trigger=open.dataset.emailTrigger||'bar';sync(email);dialog?.showModal?.();get('checkEmailSheetAddress')?.focus?.();});
 dialog?.addEventListener?.('click',event=>{if(event.target===dialog)dialog.close();});
 for(const form of forms)form.onsubmit=async event=>{event.preventDefault();if(pending||emailReady===false)return;const own=form.id==='checkEmailSheetForm'?get('checkEmailSheetAddress'):get('keepEmail');sync(own?.value||email);if(form.id!=='checkEmailSheetForm')trigger='bar';pending=true;busy(true);status('Preparing your first fix and sending your result…');
  try{const response=await fetch('/api/assessment-save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({assessmentId:id,email,firstName:form.elements.firstName.value,trigger,device:typeof matchMedia==='function'&&matchMedia('(max-width:767px)').matches?'phone':'laptop'})}),reply=await response.json();if(!response.ok||!reply.emailSent)throw Error(reply.error||'Your email could not be sent. Please try again.');await onSuccess?.(reply);dialog?.close?.();status('Sent. Check your inbox for your saved result and first fix.');}
  catch(error){status(error.message);}finally{pending=false;busy(false);}
 };
 return {open(source='bar'){trigger=source;dialog?.showModal?.();},get email(){return email;},get pending(){return pending;}};
}
