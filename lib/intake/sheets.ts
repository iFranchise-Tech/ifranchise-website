import {sheetEntry} from './validation.mjs';
import {encodeResume} from './resume.mjs';

class SheetsDeliveryError extends Error {
  constructor(public code:string, public retryable=false) { super(code); }
}

/** The existing Apps Script is the sole writer and deduplicates Reference under a lock. */
export async function saveToSheets(config:{SHEETS_WEBHOOK_URL?:string;INTAKE_SIGNING_KEY?:string},record:any,origin:string,resume?:{bytes:Uint8Array;name:string;type?:string}) {
  if(!config.SHEETS_WEBHOOK_URL||!config.INTAKE_SIGNING_KEY)throw Error('sheets_not_configured');
  const endpoint=new URL(config.SHEETS_WEBHOOK_URL);
  const local=import.meta.env.DEV===true&&['localhost','127.0.0.1'].includes(endpoint.hostname);
  if(!local&&(endpoint.protocol!=='https:'||endpoint.hostname!=='script.google.com'||!/^\/macros\/s\/[^/]+\/exec$/.test(endpoint.pathname)))throw Error('invalid_sheets_endpoint');
  if(endpoint.username||endpoint.password||endpoint.search||endpoint.hash)throw Error('invalid_sheets_endpoint');
  if(resume&&record.kind!=='job')throw Error('unexpected_resume');
  const attachment=resume?await encodeResume(resume):undefined;
  const entry=sheetEntry(record,origin);
  if(attachment)entry.row[12]=''; // The trusted receiver writes the private Drive URL.
  // Nest the new contract so an old receiver rejects it before writing a row.
  // Only small metadata is signed; the signature binds the PDF's SHA-256 digest.
  const body=JSON.stringify(attachment?{version:2,timestamp:Date.now(),application:{...entry,resume:attachment.metadata}}:{...entry,timestamp:Date.now()});
  const key=await crypto.subtle.importKey('jwk',JSON.parse(config.INTAKE_SIGNING_KEY),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
  const signed=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,new TextEncoder().encode(body));
  const signature=btoa(String.fromCharCode(...new Uint8Array(signed))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
  // Freeze the signed request: a retry must retain the same Reference and values.
  // The receiver's lock deduplicates a write whose response was lost.
  const envelope=JSON.stringify({body,signature,...(attachment?{resume:attachment.base64}:{})});
  const started=Date.now(),attempts=attachment?1:2;
  let receipt:any;
  for(let attempt=1;attempt<=attempts;attempt++){
    try {
      // Apps Script ContentService redirects to its response host; follow that GET.
      // Two bounded attempts replace a single 25-second wait for ordinary forms.
      const result=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:envelope,signal:AbortSignal.timeout(attachment?45000:9000)});
      if(!result.ok){
        await result.body?.cancel();
        throw new SheetsDeliveryError('sheets_http_'+result.status,[408,429].includes(result.status)||result.status>=500);
      }
      if(!result.headers.get('content-type')?.toLowerCase().includes('application/json')){
        await result.body?.cancel();
        throw new SheetsDeliveryError('sheets_response_type');
      }
      try{receipt=await result.json()}catch{throw new SheetsDeliveryError('sheets_invalid_json',true)}
      if(receipt?.ok!==true){
        const stage=['request','signature','payload','lock','sheet','write'].includes(receipt?.step)?receipt.step:'unconfirmed';
        throw new SheetsDeliveryError('sheets_'+stage,['lock','write','unconfirmed'].includes(stage));
      }
      if(receipt.reference!==record.reference||(receipt.duplicate!==undefined&&typeof receipt.duplicate!=='boolean'))throw new SheetsDeliveryError('sheets_receipt_mismatch');
      break;
    }catch(error){
      const failure=error instanceof SheetsDeliveryError?error:new SheetsDeliveryError(error instanceof Error&&['TimeoutError','AbortError'].includes(error.name)?'sheets_timeout':'sheets_network',true);
      const retry=attempt<attempts&&failure.retryable;
      // Never log applicant data, webhook URLs, credentials or Google's raw error.
      console.warn(JSON.stringify({service:'sheets_delivery',status:retry?'retrying':'failed',code:failure.code,attempt,durationMs:Date.now()-started}));
      if(!retry)throw failure;
      await new Promise(resolve=>setTimeout(resolve,250));
    }
  }
  if(attachment&&(receipt.resume?.saved!==true||receipt.resume?.private!==true||receipt.resume?.sha256!==attachment.metadata.sha256||receipt.resume?.size!==attachment.metadata.size||typeof receipt.resume?.url!=='string'||!/^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]+\/view$/.test(receipt.resume.url)))throw Error('unconfirmed_resume_save');
  return {duplicate:receipt.duplicate===true,...(attachment?{resumeName:attachment.metadata.name,resumeUrl:receipt.resume.url}:{})};
}
