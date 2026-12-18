// Netlify server-only public API. Tokens are supplied by the deployment environment.
const SECURITY_HEADERS={
 'x-content-type-options':'nosniff',
 'referrer-policy':'no-referrer',
 'permissions-policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
 'strict-transport-security':'max-age=31536000'
};
const NO_STORE={...SECURITY_HEADERS,'cache-control':'no-store'};
// Keep the site's embedded mobile view and the hosting platform's inline widget working.
// Restrict external scripts and inline event attributes; the setup page is stricter.
const API_CSP="default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{...NO_STORE,'content-type':'application/json; charset=utf-8','content-security-policy':API_CSP,'cross-origin-resource-policy':'same-origin',...extra}});
let cache=null,inflight=null,availabilityRetryAt=0;
const scheduleCache=new Map(),scheduleInflight=new Map();
// Best-effort, bounded in-memory limits per Worker isolate. No persistent tracking
// or IP addresses; use the verified, site-scoped visitor ID if present.
let rateEpoch=-1;
const rateBuckets=new Map();
function takeQuota(key,limit){
 const now=Date.now(),epoch=Math.floor(now/60000);
 if(epoch!==rateEpoch){rateBuckets.clear();rateEpoch=epoch}
 const bucket=rateBuckets.has(key)||rateBuckets.size<1024?key:'overflow:'+key.split(':')[0];
 const used=rateBuckets.get(bucket)||0;
 if(used>=limit)return Math.max(1,Math.ceil((60000-now%60000)/1000));
 rateBuckets.set(bucket,used+1);return 0;
}
function visitorQuota(request,route){return takeQuota(route+':anonymous',300)}
const throttled=seconds=>json({ok:false,error:'RATE_LIMITED'},429,{'retry-after':String(Math.max(1,Math.ceil(seconds)))});
// Enforce actual byte limits even when Content-Length is absent or incorrect.
async function boundedText(message,maxBytes,tooLarge,readError){
 const length=message.headers.get('content-length');
 if(length!==null&&Number(length)>maxBytes)fail(tooLarge);
 if(!message.body)return '';
 const reader=message.body.getReader(),dec=new TextDecoder();let total=0,result='';
 try{
  while(true){const {value,done}=await reader.read();if(done)break;
   total+=value.byteLength;if(total>maxBytes){try{await reader.cancel()}catch{}fail(tooLarge)}
   result+=dec.decode(value,{stream:true});
  }
  return result+dec.decode();
 }catch(err){if(err instanceof BookingError)throw err;fail(readError)}finally{reader.releaseLock()}
}
function dateValid(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s}
function dateWindow(){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const o=Object.fromEntries(p.map(x=>[x.type,x.value])), y=+o.year,m=+o.month;
 return {start:o.year+'-'+o.month+'-'+o.day,checkinEnd:new Date(Date.UTC(y,m+2,0)).toISOString().slice(0,10),checkoutEnd:new Date(Date.UTC(y,m+2,7)).toISOString().slice(0,10)}
}
class BookingError extends Error{constructor(code){super(code);this.code=code}}
function fail(code){throw new BookingError(code)}
function diagnostic(err){return err instanceof BookingError?err.code:'SERVER_INTERNAL'}
function sanitize(data){
 if(data?.ok!==true){if(data?.error==='UNAUTHORIZED')fail('API_AUTH_REJECTED');if(data?.error==='AVAILABILITY_UNAVAILABLE')fail('APPS_SCRIPT_READ_FAILED');fail('API_RESPONSE_ERROR')}
 const w=data.window,t=Date.parse(data?.updatedAt),expected=dateWindow();
 if(!Number.isFinite(t))fail('INVALID_TIMESTAMP');
 if(Math.abs(Date.now()-t)>300000)fail('STALE_TIMESTAMP');
 if(!w||w.start!==expected.start||w.checkinEnd!==expected.checkinEnd||w.checkoutEnd!==expected.checkoutEnd)fail('WINDOW_MISMATCH');
 if(!Array.isArray(data.bookings)||data.bookings.length>3000)fail('INVALID_BOOKINGS');
 const bookings=data.bookings.map(b=>{
  if(!b||!dateValid(b.start)||!dateValid(b.end)||b.start>b.end||!['confirmed','pending','blocked'].includes(b.status)||b.status!=='blocked'&&(b.start===b.end||!['yes','no','unknown'].includes(b.car)||typeof b.blockCheckout!=='boolean'))fail('INVALID_BOOKING_ENTRY');
  return b.status==='blocked'?{start:b.start,end:b.end,status:'blocked'}:{start:b.start,end:b.end,status:b.status,car:b.car,blockCheckout:b.blockCheckout};
 });
 return {ok:true,updatedAt:new Date(t).toISOString(),window:expected,bookings};
}
function scheduleMonth(m){
 if(typeof m!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(m))return null;
 const today=dateWindow().start.slice(0,7),idx=s=>Number(s.slice(0,4))*12+Number(s.slice(5,7));
 if(Math.abs(idx(m)-idx(today))>12)return null;
 return {first:m+'-01',next:new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7),1)).toISOString().slice(0,10)};
}
function sanitizeSchedule(data,month){
 if(data?.error==='SCHEDULE_NOT_CONFIGURED'||data?.ok===true&&data.service!=='schedule')fail('SCHEDULE_NOT_CONFIGURED');
 if(data?.ok!==true||data.service!=='schedule'||data.month!==month)fail('SCHEDULE_UNAVAILABLE');
 const t=Date.parse(data.updatedAt),range=scheduleMonth(month);
 if(!range||!Number.isFinite(t)||Math.abs(Date.now()-t)>300000||!Array.isArray(data.events)||data.events.length>500)fail('INVALID_SCHEDULE');
 const events=data.events.map(e=>{
  if(!e||typeof e.title!=='string'||!e.title.trim()||e.title.length>100||!dateValid(e.start)||!dateValid(e.end)||e.start>e.end||e.start>=range.next||e.end<range.first)fail('INVALID_SCHEDULE_ENTRY');
  return {title:e.title.replace(/[\u0000-\u001f\u007f]+/g,' ').trim(),start:e.start,end:e.end};
 });
 return {ok:true,service:'schedule',updatedAt:new Date(t).toISOString(),month,events};
}
async function upstream(env,token,month=null){
 if(!token||!/^[0-9a-f-]{64,80}$/i.test(token))fail('INVALID_CREDENTIAL_FORMAT');
 let url;try{url=new URL(env.RAON_BOOKING_API_URL)}catch{fail('API_URL_INVALID')}
 if(url.protocol!=='https:'||url.hostname!=='script.google.com'||url.username||url.password||url.port||!/^\/macros\/s\/[\w-]+\/exec$/.test(url.pathname))fail('API_URL_INVALID');
 const body=JSON.stringify(month?{token,action:'schedule',month}:{token});
 let r;
 try{r=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body,redirect:'manual',signal:AbortSignal.timeout(25000)})}catch{fail('GOOGLE_POST_NETWORK')}
 // ContentService redirects to a short-lived result URL. Keep control of every hop:
 // older Workers compatibility dates do not support redirect:'error'.
 // Never forward the initial POST body or credentials to the result host.
 let previous=url, hops=0;
 const isRedirect=status=>[301,302,303,307,308].includes(status);
 while(isRedirect(r.status)){
  if(++hops>3)fail('GOOGLE_REDIRECT_LIMIT');
  const target=r.headers.get('location');
  if(!target)fail('GOOGLE_REDIRECT_INVALID');
  let location;try{location=new URL(target,previous)}catch{fail('GOOGLE_REDIRECT_INVALID')}
  if(location.protocol!=='https:'||location.hostname!=='script.googleusercontent.com'||location.username||location.password||location.port||location.pathname!=='/macros/echo')fail('GOOGLE_REDIRECT_UNEXPECTED');
  previous=location;
  try{r=await fetch(location.toString(),{method:'GET',redirect:'manual',signal:AbortSignal.timeout(20000)})}catch(err){
   if(err?.name==='AbortError'||err?.name==='TimeoutError')fail('GOOGLE_REDIRECT_TIMEOUT');
   fail('GOOGLE_REDIRECT_NETWORK');
  }
 }
 if(!r.ok)fail('GOOGLE_HTTP_'+r.status);
 const text=await boundedText(r,500000,'RESPONSE_TOO_LARGE','GOOGLE_BODY_READ');
 let data;try{data=JSON.parse(text)}catch{fail('GOOGLE_NON_JSON')}
 return month?sanitizeSchedule(data,month):sanitize(data);
}
async function availability(env){
 if(cache&&Date.now()-cache.at<15000&&cache.snapshot.window.start===dateWindow().start)return json(cache.snapshot);
 if(availabilityRetryAt>Date.now())return json({ok:false,error:'AVAILABILITY_UNAVAILABLE'},503,{'retry-after':String(Math.ceil((availabilityRetryAt-Date.now())/1000))});
 if(!inflight)inflight=(async()=>{const token=env.RAON_AVAILABILITY_TOKEN?.trim();if(!token)return null;const snapshot=await upstream(env,token);cache={at:Date.now(),snapshot};return snapshot;})();
 try{const snapshot=await inflight;return snapshot?json(snapshot):json({ok:false,error:'CONNECTION_REQUIRED'},503)}catch(err){availabilityRetryAt=Date.now()+10000;console.warn('availability diagnostic: '+diagnostic(err));return json({ok:false,error:'AVAILABILITY_UNAVAILABLE'},503,{'retry-after':'10'})}finally{inflight=null}
}
async function schedule(request,env){
 const month=new URL(request.url).searchParams.get('month');
 if(!scheduleMonth(month))return json({ok:false,error:'INVALID_MONTH'},400);
 const cached=scheduleCache.get(month);
 if(cached&&Date.now()-cached.at<cached.ttl)return json(cached.body,cached.status);
 if(!scheduleInflight.has(month)){
  if(scheduleInflight.size>=4)return throttled(5);
  const retry=takeQuota('schedule-upstream:global',30);if(retry)return throttled(retry);
  scheduleInflight.set(month,(async()=>{
  try{
   const token=env.RAON_AVAILABILITY_TOKEN?.trim();
   if(!token)fail('SCHEDULE_NOT_CONFIGURED');
   return {body:await upstream(env,token,month),status:200,ttl:30000};
  }catch(err){
   const code=diagnostic(err);console.warn('schedule diagnostic: '+code);
   return {body:{ok:false,error:code==='SCHEDULE_NOT_CONFIGURED'?'SCHEDULE_NOT_CONFIGURED':'SCHEDULE_UNAVAILABLE'},status:503,ttl:15000};
  }
  })());
 }
 try{
  const result=await scheduleInflight.get(month);
  scheduleCache.set(month,{...result,at:Date.now()});
  if(scheduleCache.size>25)scheduleCache.delete(scheduleCache.keys().next().value);
  return json(result.body,result.status);
 }finally{scheduleInflight.delete(month)}
}
const LIBRARY_HOST='zesty-entrance-b92.notion.site';
const LIBRARY_SOURCE='52e643f7-8578-47ac-8b40-a8bcc2040b74';
const LIBRARY_PURPOSE='raon-library-v1';
const libraryInitial=[
 ['본인가족계약 특인요청서','2026-03-30T05:35:28.698Z','333ca44d6aef8049a4a1e4e48a0f3e36'],
 ['입사지원자 정보 (면접용)','2026-03-30T05:32:53.794Z','333ca44d6aef8070a098fbf60162db6f'],
 ['엠금융 라온사업부 상조용품 신청','2026-02-05T04:56:48.828Z','2feca44d6aef803fbffcce24516a665b'],
 ['엠금융라온 계좌변경요청서','2025-06-04T02:30:05.134Z','208ca44d6aef80048c9dfe0818eea1eb'],
 ['학자금신청서','2025-02-07T01:45:35.635Z','193ca44d6aef80a5bd63c077c89aefa2'],
 ['보험금청구서','2024-12-16T00:18:07.051Z','15eca44d6aef80cf9a90f0d5297e2453'],
 ['생손보 입금업무 Manual(FP)','2024-10-25T07:56:52.342Z','Manual-FP-12aca44d6aef807580badf604c42e780']
].map(([title,createdAt,path])=>({title,createdAt,url:'https://'+LIBRARY_HOST+'/'+path+'?pvs=25'}));
let libraryCache=null,libraryInflight=null,libraryGeneration=0;
function libraryPublicLink(value){
 try{const u=new URL(value);
  if(u.protocol!=='https:'||u.hostname!==LIBRARY_HOST||u.port||u.username||u.password||u.pathname==='/')return null;
  u.search='';u.hash='';return u.href;
 }catch{return null}
}
function libraryItem(page){
 if(page?.object!=='page'||page.archived||page.in_trash)return null;
 const url=libraryPublicLink(page.public_url);if(!url)return null;
 const prop=page.properties?.['이름'];if(prop?.type!=='title'||!Array.isArray(prop.title))return null;
 const title=prop.title.map(t=>typeof t.plain_text==='string'?t.plain_text:'').join('').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,200);
 if(!title)return null;
 const time=Date.parse(page.created_time);
 return {title,url,createdAt:Number.isFinite(time)?new Date(time).toISOString():null};
}
async function notionLibrary(token){
 const items=[],seen=new Set(),signal=AbortSignal.timeout(15000);
 let cursor=null,count=0;
 for(let i=0;i<5;i++){
  let response;
  try{
   response=await fetch('https://api.notion.com/v1/data_sources/'+LIBRARY_SOURCE+'/query',{
    method:'POST',redirect:'manual',signal,headers:{authorization:'Bearer '+token,'notion-version':'2025-09-03','content-type':'application/json'},
    body:JSON.stringify({page_size:100,sorts:[{timestamp:'created_time',direction:'descending'}],...(cursor?{start_cursor:cursor}:{})})
   });
  }catch{fail('NOTION_NETWORK')}
  if(!response.ok)fail(response.status===401?'NOTION_AUTH':response.status===403||response.status===404?'NOTION_ACCESS':'NOTION_RESPONSE');
  const raw=await boundedText(response,4000000,'NOTION_RESPONSE','NOTION_RESPONSE');
  let data;try{data=JSON.parse(raw)}catch{fail('NOTION_RESPONSE')}
  if(!Array.isArray(data.results)||data.results.length>100||typeof data.has_more!=='boolean')fail('NOTION_RESPONSE');
  count+=data.results.length;
  for(const page of data.results){const item=libraryItem(page);if(item&&!seen.has(item.url)){seen.add(item.url);items.push(item)}}
  if(!data.has_more){
   if(count&&!items.length)fail('NOTION_NO_PUBLIC_PAGES');
   return {ok:true,mode:'live',updatedAt:new Date().toISOString(),items};
  }
  if(typeof data.next_cursor!=='string'||data.next_cursor.length>200||data.next_cursor===cursor)fail('NOTION_RESPONSE');
  cursor=data.next_cursor;
 }
 fail('NOTION_LIMIT');
}
async function library(env){
 if(libraryCache&&Date.now()<libraryCache.until)return json(libraryCache.body,libraryCache.status);
 if(!libraryInflight){
  const generation=libraryGeneration;
  const task=(async()=>{
   let result;
   try{
    const token=env.RAON_NOTION_TOKEN?.trim();
    const body=token?await notionLibrary(token):{ok:true,mode:'initial',updatedAt:null,items:libraryInitial};
    result={body,status:200,until:Date.now()+(token?60000:10000)};
   }catch{result={body:{ok:false,error:'LIBRARY_UNAVAILABLE'},status:503,until:Date.now()+15000}}
   if(generation===libraryGeneration)libraryCache=result;
   return result;
  })();
  libraryInflight=task;
  task.finally(()=>{if(libraryInflight===task)libraryInflight=null});
 }
 const result=await libraryInflight;
 return json(result.body,result.status,result.status===503?{'retry-after':'15'}:{});
}
export async function handlePublicApi(request,env){
 const url=new URL(request.url),path=url.pathname;
 try{
  if(path==='/api/schedule'||path==='/api/availability'){
   if(request.method!=='GET')return json({ok:false,error:'METHOD_NOT_ALLOWED'},405,{allow:'GET'});
   const route=path==='/api/schedule'?'schedule':'availability';
   const retry=visitorQuota(request,route);if(retry)return throttled(retry);
   if(url.search.length>100||route==='schedule'&&(url.searchParams.getAll('month').length!==1||[...url.searchParams.keys()].some(k=>k!=='month'))||route==='availability'&&url.search)return json({ok:false,error:'INVALID_QUERY'},400);
   return route==='schedule'?await schedule(request,env):await availability(env);
  }
  if(path==='/api/library'){
   if(request.method!=='GET')return json({ok:false,error:'METHOD_NOT_ALLOWED'},405,{allow:'GET'});
   const retry=visitorQuota(request,'library');if(retry)return throttled(retry);
   if(url.search)return json({ok:false,error:'INVALID_QUERY'},400);
   return await library(env);
  }

  return json({ok:false,error:'NOT_FOUND'},404);
 }catch{return json({ok:false,error:'AVAILABILITY_UNAVAILABLE'},503)}
}
export const config={path:"/api/*"};
export default async function(request){
 return handlePublicApi(request,{
   RAON_BOOKING_API_URL:process.env.RAON_BOOKING_API_URL,
   RAON_AVAILABILITY_TOKEN:process.env.RAON_AVAILABILITY_TOKEN,
   RAON_NOTION_TOKEN:process.env.RAON_NOTION_TOKEN
 });
}
