import type {Site} from '@/lib/studio/schema'
const encode=(value:string)=>encodeURIComponent(value).replace(/'/g,'%27')
export function emailDraft(to:string,subject:string,body:string){
 return `mailto:${to}?subject=${encode(subject)}&body=${encode(body.replace(/\r?\n/g,'\r\n'))}`
}
export function contacts({company,consultant,mail}:Site){
 return {
   samplesHref:emailDraft(company.email,mail.samplesSubject,mail.samples),
   designHref:emailDraft(company.email,mail.designSubject,mail.design),
   consultantEmailHref:emailDraft(consultant.email,mail.adviceSubject,mail.advice),
   consultantWhatsAppHref:'https://wa.me/'+consultant.phone.replace(/\D/g,'')+'?text='+encode(mail.advice),
   access:emailDraft(company.email,mail.accessSubject,mail.access)
 }
}
