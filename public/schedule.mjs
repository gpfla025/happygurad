import {kstToday,date,iso} from './rules.mjs';
import {typeOf,shiftMonth,paymentDates} from './schedule-rules.mjs';
const $=id=>document.getElementById(id);
const node=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=value;return el};
let current=kstToday().slice(0,7),chosen=current,selected=null;
const data=new Map(),pending=new Map();
const visibleRoute=()=>location.hash.slice(1);
function statusText(entry){
 if(!entry||entry.loading)return '주요 일정을 조회하는 중입니다.';
 if(entry.error==='SCHEDULE_NOT_CONFIGURED')return '주요 일정 연동 준비 중입니다.';
 if(entry.error==='RATE_LIMITED')return '일시적으로 조회가 제한되었습니다. 잠시 후 다시 조회해 주세요.';
 if(entry.error)return '일정을 확인할 수 없습니다. 새로고침해 주세요.';
 return '최신 조회 '+new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(entry.updatedAt));
}
function titleDate(value){
 const d=date(value);
 return (d.getUTCMonth()+1)+'/'+d.getUTCDate()+'('+['일','월','화','수','목','금','토'][d.getUTCDay()]+')';
}
function mainRender(){
 const entry=data.get(current);$('workNoticeMonth').textContent=Number(current.slice(5))+'월';
 for(const [id,type] of [['salaryDate','salary'],['bonusDate','bonus']]){
  const el=$(id); let dates;
  if(!entry||entry.loading)el.textContent='조회 중';
  else if(entry.error)el.textContent=entry.error==='SCHEDULE_NOT_CONFIGURED'?'연동 준비 중':'조회 불가';
  else {dates=paymentDates(entry.events,current,type);el.textContent=dates.length?dates.map(titleDate).join(' · '):'일정 미등록'}
  el.classList.toggle('has-date',!!dates?.length);
 }
}
function render(){
 const entry=data.get(chosen),events=entry&&!entry.error?entry.events:[],first=date(chosen+'-01'),year=first.getUTCFullYear(),month=first.getUTCMonth(),last=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 $('scheduleMonth').textContent=year+'년 '+(month+1)+'월';
 $('schedulePrev').disabled=chosen<=shiftMonth(current,-12);
 $('scheduleNext').disabled=chosen>=shiftMonth(current,12);
 $('scheduleStatus').textContent=statusText(entry);
 $('scheduleRefresh').disabled=pending.has(chosen);
 const days=$('scheduleDays');days.replaceChildren();
 for(let i=0;i<first.getUTCDay();i++)days.append(node('div','empty-day'));
 for(let i=1;i<=last;i++){
  const key=iso(new Date(Date.UTC(year,month,i))),items=events.filter(e=>e.start<=key&&key<=e.end);
  const b=node('button','schedule-day'+(key===kstToday()?' current-day':'')+(selected===key?' selected-day':''));b.type='button';b.setAttribute('aria-label',titleDate(key)+(items.length?' 일정 '+items.length+'건':' 일정 없음'));b.setAttribute('aria-pressed',String(selected===key));
  b.append(node('strong','schedule-day-number',String(i)));
  const marks=node('div','schedule-markers');
  for(const item of items.slice(0,2))marks.append(node('span','schedule-chip '+typeOf(item.title),item.title));
  if(items.length>2)marks.append(node('span','schedule-extra','+'+(items.length-2)));
  if(items.length) b.append(marks,node('span','schedule-mobile-count',String(items.length)+'건'));
  b.onclick=()=>{selected=selected===key?null:key;render()};days.append(b)
 }
 const list=$('scheduleList');list.replaceChildren();
 $('scheduleListTitle').textContent=selected?titleDate(selected)+' 일정':'월간 일정';
 $('scheduleShowAll').hidden=!selected;
 const shown=selected?events.filter(e=>e.start<=selected&&selected<=e.end):events;
 if(entry?.error||!entry||entry.loading){list.append(node('p','schedule-empty',statusText(entry)));return}
 if(!shown.length){list.append(node('p','schedule-empty','등록된 일정이 없습니다.'));return}
 for(const item of shown){
  const row=node('div','schedule-list-row');const span=node('span','schedule-list-type '+typeOf(item.title));span.setAttribute('aria-hidden','true');
  const when=item.start===item.end?titleDate(item.start):titleDate(item.start)+' ~ '+titleDate(item.end);
  row.append(span,node('span','schedule-list-date',when),node('strong','schedule-list-title',item.title));list.append(row)
 }
}
async function fetchMonth(month,force=false){
 if(pending.has(month))return pending.get(month);
 const old=data.get(month);
 if(!force&&old&&Date.now()-old.at<30000)return;
 if(!old)data.set(month,{loading:true,events:[]});
 const task=(async()=>{
  try{
   const r=await fetch('/api/schedule?month='+encodeURIComponent(month),{cache:'no-store',signal:AbortSignal.timeout(25000)}),d=await r.json();
   if(!r.ok||d.ok!==true||d.month!==month||!Array.isArray(d.events))data.set(month,{error:d.error||'SCHEDULE_UNAVAILABLE',events:[],at:Date.now()});
   else data.set(month,{...d,at:Date.now()});
  }catch{data.set(month,{error:'SCHEDULE_UNAVAILABLE',events:[],at:Date.now()})}
  finally{pending.delete(month);mainRender();if(month===chosen)render()}
 })();
 pending.set(month,task);mainRender();if(month===chosen)render();return task;
}
function go(month){chosen=month;selected=null;render();fetchMonth(month)}
$('schedulePrev').onclick=()=>go(shiftMonth(chosen,-1));
$('scheduleNext').onclick=()=>go(shiftMonth(chosen,1));
$('scheduleToday').onclick=()=>go(current);
$('scheduleRefresh').onclick=()=>fetchMonth(chosen,true);
$('scheduleShowAll').onclick=()=>{selected=null;render()};
function onView(){
 if(document.hidden)return;
 const now=kstToday().slice(0,7);
 if(now!==current){if(chosen===current){chosen=now;selected=null}current=now}
 const route=visibleRoute();
 if(route==='schedule'){render();fetchMonth(chosen)}
 else if(!route||route==='home')fetchMonth(current)
}
window.addEventListener('hashchange',onView);window.addEventListener('focus',onView);
document.addEventListener('visibilitychange',onView);setInterval(onView,60000);
mainRender();render();onView();
