import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {handlePublicApi} from '../netlify/functions/api.mjs';
import {data,USE_MPAS} from '../public/portal-data.mjs';
const origin='https://test.example';
const token='a'.repeat(64),notionToken='unit-test-only-notion-token',env={RAON_BOOKING_API_URL:'https://script.google.com/macros/s/UNIT_TEST/exec',RAON_AVAILABILITY_TOKEN:token,RAON_NOTION_TOKEN:notionToken};
const request=(path,opts={},vars=env)=>handlePublicApi(new Request(origin+path,opts),vars);
const o=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
const y=+o.year,m=+o.month,day=o.year+'-'+o.month+'-'+o.day,month=day.slice(0,7);
const window={start:day,checkinEnd:new Date(Date.UTC(y,m+2,0)).toISOString().slice(0,10),checkoutEnd:new Date(Date.UTC(y,m+2,7)).toISOString().slice(0,10)};
let action,calls=0,failed=false;
globalThis.fetch=async(url,init)=>{
 calls++;
 if(String(url).startsWith('https://script.google.com/')){
  assert.equal(init.method,'POST');assert.equal(init.redirect,'manual');const body=JSON.parse(init.body);assert.equal(body.token,token);action=body.action;
  return new Response(null,{status:302,headers:{Location:failed?'https://evil.example/steal':'https://script.googleusercontent.com/macros/echo?test=1'}});
 }
 if(String(url).startsWith('https://script.googleusercontent.com/')){
  assert.equal(init.method,'GET');assert.equal(init.body,undefined);assert.equal(init.headers,undefined);
  if(action==='schedule')return Response.json({ok:true,service:'schedule',month,updatedAt:new Date().toISOString(),events:[{title:'급여 지급',start:month+'-25',end:month+'-25',private:'must-not-leak'}]});
  return Response.json({ok:true,updatedAt:new Date().toISOString(),window,bookings:[{start:day,end:day,status:'blocked',private:'must-not-leak'}],secret:'must-not-leak'});
 }
 if(String(url).startsWith('https://api.notion.com/')){
  assert.equal(init.headers.authorization,'Bearer '+notionToken);assert.equal(init.redirect,'manual');
  const page=(url,title)=>({object:'page',archived:false,in_trash:false,created_time:new Date().toISOString(),public_url:url,properties:{이름:{type:'title',title:[{plain_text:title}]}},private:'must-not-leak'});
  return Response.json({results:[page('https://zesty-entrance-b92.notion.site/test-public?share=1','공개 자료'),page(null,'비공개 자료')],has_more:false});
 }
 throw new Error('unexpected upstream URL');
};
assert.equal((await request('/api/availability',{},{})).status,503);
assert.equal((await request('/api/availability?x=1')).status,400);
assert.equal((await request('/api/availability',{method:'POST'})).status,405);
assert.equal((await request('/api/schedule?month=bad')).status,400);
assert.equal((await request('/api/schedule?month='+month+'&month='+month)).status,400);
assert.equal((await request('/api/library?x=1')).status,400);
assert.equal((await request('/api/nope')).status,404);
assert.equal((await request('/booking-connect')).status,404);
for(const [path,key] of [['/api/availability','bookings'],['/api/schedule?month='+month,'events'],['/api/library','items']]){
 const response=await request(path);assert.equal(response.status,200,path);assert.equal(response.headers.get('cache-control'),'no-store');
 assert.equal(response.headers.get('access-control-allow-origin'),null);const body=await response.text();assert.ok(!body.includes('must-not-leak')&&!body.includes(token)&&!body.includes(notionToken));
 assert.equal(JSON.parse(body)[key].length,1);assert.ok(!body.includes('비공개 자료'));
}
const {handlePublicApi:fresh}=await import('../netlify/functions/api.mjs?fresh');
failed=true;
const before=calls;
assert.equal((await fresh(new Request(origin+'/api/availability'),env)).status,503);
assert.equal(calls-before,1,'must not forward token to an untrusted redirect');
assert.equal(USE_MPAS,false);assert.equal(data.quick[0].name,'가이아');assert.ok(data.forms.some(x=>x.name==='증명서 발급 요청'));
assert.ok(!data.manuals.some(x=>x.name==='MPAS 신전산 교육영상'));
for(const item of [...data.manuals,...data.support])if(item.url.startsWith('/doc-download/'))await access(new URL('../public'+decodeURIComponent(item.url),import.meta.url));
const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
assert.match(html,/<a id="homeMpasTraining" hidden/);
console.log('PASS: December UI, manual files, reservation/schedule/Notion API mocks, missing tokens, query/method restrictions, private data projection, redirect protection.');
