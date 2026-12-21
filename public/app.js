import {iso,date,add,diff,kstToday,windowOf,statusOf,hasCheckout,existingVehicleOf,validate,labels} from './rules.mjs';
const $=id=>document.getElementById(id);
let today=kstToday(), range=windowOf(today);
const display=s=>{const d=date(s);return d.getUTCFullYear()+'. '+(d.getUTCMonth()+1)+'. '+d.getUTCDate()+'.'};
const short=s=>{const d=date(s);return (d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일'};
let bookings=[],available=false,refreshing=false,lastUpdated=0,hasRequested=false,availabilityError=false,retryUntil=0;
let month=0,start=null,end=null,car=null,message='',error=false,reviewActive=false;
function refreshWindow(){
 const now=kstToday();
 if(now!==today){today=now;range=windowOf(now);month=0;start=end=null;message='';error=false;reviewActive=false;available=false}
 $('range').textContent=display(range.start)+' ~ '+display(range.end);
 $('checkoutRange').textContent=display(range.checkoutEnd)+'까지 체크아웃 가능';
}
refreshWindow();
// Add the legend independently of the homepage HTML, so this update can be
// deployed with or without the previous feedback/analytics update.
const checkoutLegend=document.createElement('span');
const checkoutSwatch=document.createElement('i');
checkoutSwatch.className='checkout-swatch';
checkoutSwatch.setAttribute('aria-hidden','true');
checkoutLegend.append(checkoutSwatch,'체크아웃');
const legend=$('calendarContent').querySelector('.legend');
legend.append(checkoutLegend);
const checkoutHint=document.createElement('p');
checkoutHint.className='checkout-hint';
checkoutHint.textContent='예약·체크아웃에 적힌 차량 정보는 기존 예약자의 신청 내용입니다. 신규 입실 표시(예: 미사용만 가능)는 새로 예약하는 분에게만 해당하며, 기존 예약에는 영향을 주지 않습니다.';
legend.after(checkoutHint);
// Move the existing reset control from the form panel into the calendar.
// Keeping the same ID preserves the existing reset behavior.
const resetButton=$('reset');
resetButton.type='button';
resetButton.className='calendar-reset full';
resetButton.textContent='날짜 다시 선택하기';
$('days').after(resetButton);
const reviewIndicator=document.createElement('span');
reviewIndicator.className='booking-review-indicator';
reviewIndicator.textContent='3단계 진행 중';
reviewIndicator.hidden=true;
$('bookingSelectionTitle').after(reviewIndicator);
const formHint=document.createElement('p');
formHint.className='form-consent-hint';
formHint.textContent='구글폼의 개인정보동의 항목에서 ‘예약’을 직접 선택해 주세요.';
$('apply').after(formHint);
formHint.hidden=true;
function availabilityNotice(){
 const label=$('availabilityText');
 if(available){
  const time=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(lastUpdated));
  label.textContent='예약 현황 최신 조회: '+time+(refreshing?' · 갱신 중':'');
 }else label.textContent=refreshing||!hasRequested?'최신 예약 정보를 조회하는 중입니다.':Date.now()<retryUntil?'예약 조회가 일시적으로 제한되었습니다. 잠시 후 다시 조회해 주세요.':'예약 정보를 확인할 수 없습니다. 새로고침 후 다시 시도해 주세요.';
 $('availabilityRefresh').disabled=refreshing;
}
function validSnapshot(d){
 return d?.ok===true&&Array.isArray(d.bookings)&&d.window?.start===range.start&&d.window?.checkinEnd===range.end&&d.window?.checkoutEnd===range.checkoutEnd&&Number.isFinite(Date.parse(d.updatedAt));
}
async function refreshAvailability(){
 if(refreshing||Date.now()<retryUntil){availabilityNotice();return}
 refreshing=true;hasRequested=true;refreshWindow();availabilityNotice();
 try{
  const response=await fetch('/api/availability',{cache:'no-store',signal:AbortSignal.timeout(25000)});
  if(!response.ok){const seconds=Number(response.headers.get('retry-after'));if(Number.isFinite(seconds)&&seconds>0)retryUntil=Date.now()+Math.min(seconds,60)*1000;throw Error('availability unavailable')}
  const data=await response.json();refreshWindow();
  if(!validSnapshot(data))throw Error('invalid data');
  bookings=data.bookings;lastUpdated=Date.parse(data.updatedAt);available=true;availabilityError=false;retryUntil=0;
  if(start&&statusOf(start,bookings,range,car)!=='available'){start=end=null;message='예약 상황이 변경되어 날짜를 다시 선택해 주세요.';error=true}
  else if(start&&end&&validate(start,end,bookings,range,car)){end=null;message='예약 상황이 변경되어 체크아웃 날짜를 다시 선택해 주세요.';error=true}
 }catch{
  available=false;availabilityError=true;bookings=[];start=end=null;message='예약 데이터를 확인한 후 신청할 수 있습니다.';error=true
 }finally{refreshing=false;availabilityNotice();render()}
}
$('availabilityRefresh').addEventListener('click',refreshAvailability);
function onBookingOpen(){if(location.hash==='#booking'&&!document.hidden)refreshAvailability()}
window.addEventListener('hashchange',onBookingOpen);
window.addEventListener('focus',onBookingOpen);
document.addEventListener('visibilitychange',onBookingOpen);
setInterval(onBookingOpen,30000);
const monthDate=i=>{const d=date(range.first);return new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+i,1))};
function bookingFormUrl(checkin,checkout,vehicle){
 const url=new URL('https://docs.google.com/forms/d/e/1FAIpQLSfG1ZcNXJR7M4MVr-7jcKXckeDV03ua71ylpKIXhrjVXZa0Zg/viewform');
 url.searchParams.set('usp','pp_url');
 url.searchParams.set('entry.1684307812',checkin);
 url.searchParams.set('entry.1464888860',checkout);
 url.searchParams.set('entry.1210988061',vehicle==='yes'?'사용':'미사용');
 return url.href;
}
function bookingFormTarget(){
 try{if(window.parent!==window&&window.parent.location.origin===window.location.origin&&window.parent.location.pathname.endsWith('/mobile-preview.html'))return '_parent'}catch{}
 return '_self';
}
function updateSelection(){
 $('carlabel').textContent=car==='yes'?'사용':car==='no'?'미사용':'선택 전';
 $('startlabel').textContent=start?short(start):'날짜 선택';
 $('endlabel').textContent=end?short(end):'날짜 선택';
 $('nightcount').textContent=start&&end?diff(start,end)+'박 '+(diff(start,end)+1)+'일':'선택 전';
 const valid=Boolean(available&&Date.now()-lastUpdated<120000&&car&&start&&end&&!validate(start,end,bookings,range,car));
 const apply=$('apply');
 apply.setAttribute('aria-disabled',String(!valid));
 apply.tabIndex=valid?0:-1;
 if(valid){apply.href=bookingFormUrl(start,end,car);apply.target=bookingFormTarget();apply.rel='noopener noreferrer'}else{apply.removeAttribute('href');apply.removeAttribute('target')}
 // Vehicle choice is the first step; hide the date picker until the choice is explicit.
 $('vehicleStep').classList.toggle('vehicle-selected',Boolean(car));
 $('vehicleStatus').textContent=car?'선택 완료':'선택 필수';
 $('calendarContent').hidden=!car;
 $('vehicleGate').hidden=Boolean(car);
 $('calendarStepHint').textContent=!car?'차량 사용 여부를 선택하면 달력이 열립니다.':!available?(refreshing?'예약 정보를 조회하고 있습니다.':'예약 정보 조회 후 날짜를 선택할 수 있습니다.'):!start?'달력에서 체크인 날짜를 먼저 선택해 주세요.':!end?'이제 체크아웃 날짜를 선택해 주세요.':'예약 날짜를 선택했어요. 신청 정보를 확인해 주세요.';
 const fb=$('feedback');
 fb.textContent=!car?'차량 사용 여부를 먼저 선택해 주세요.':!available?'최신 예약정보 조회 후 날짜를 선택할 수 있습니다.':message||(start&&!end?'체크아웃 날짜를 선택해 주세요. 차량을 사용하는 경우 다음 예약의 차량 이용과 겹치지 않아야 합니다.':valid?'선택한 기간에 신청할 수 있습니다. 제출 후 카카오톡 채널로 접수를 알려주세요.':'예약 가능한 날짜를 선택해 주세요.');
 fb.className='feedback'+(error?' error':valid?' good':'');
 const calendarMessage=$('calendarMessage');
 calendarMessage.hidden=!(car&&(error||valid));
 calendarMessage.textContent=error?fb.textContent:valid?short(start)+' 체크인 · '+short(end)+' 체크아웃 ('+diff(start,end)+'박)':'';
 calendarMessage.className='calendar-message'+(error?' error':'');
 if(!valid)reviewActive=false;
 const reviewButton=$('reviewBooking');
 reviewButton.hidden=!valid;
 reviewButton.textContent=reviewActive?'3단계 예약 신청 다시 보기':'3단계 예약 신청으로 이동';
 $('bookingSelection').classList.toggle('booking-review-active',reviewActive);
 reviewIndicator.hidden=!reviewActive;
 formHint.hidden=!valid;
 resetButton.disabled=!start&&!end;
}
function selectDay(day){
 message='';error=false;reviewActive=false;
 if(!available){message='예약 정보를 먼저 조회해 주세요.';error=true;render();return}
 if(!car){message='차량 사용 여부를 먼저 선택해 주세요.';error=true;render();return}
 if(!start||end){if(day<=range.end&&statusOf(day,bookings,range,car)==='available'){start=day;end=null}else{message='이 날짜에는 체크인할 수 없습니다.';error=true}}
 else if(day<=start){if(day<=range.end&&statusOf(day,bookings,range,car)==='available'){start=day;end=null;message='체크인 날짜를 변경했습니다.'}else{message='체크아웃은 체크인 이후 날짜를 선택해 주세요.';error=true}}
 else{const issue=validate(start,day,bookings,range,car);if(issue){message=issue;error=true}else end=day}
 render();
}
function render(){
 const md=monthDate(month),y=md.getUTCFullYear(),m=md.getUTCMonth(),last=new Date(Date.UTC(y,m+1,0)).getUTCDate();
 $('monthlabel').textContent=y+'년 '+(m+1)+'월';$('prev').disabled=month===0;$('next').disabled=month===3;
 $('monthtabs').replaceChildren();
 for(let i=0;i<4;i++){const b=document.createElement('button');b.textContent=(monthDate(i).getUTCMonth()+1)+'월'+(i===3?' 퇴실':'');b.className='monthtab'+(i===month?' active':'');b.setAttribute('aria-pressed',String(i===month));b.onclick=()=>{month=i;render()};$('monthtabs').append(b)}
 $('days').replaceChildren();
 for(let i=0;i<md.getUTCDay();i++){const el=document.createElement('span');el.className='day outside';el.setAttribute('aria-hidden','true');$('days').append(el)}
 for(let n=1;n<=last;n++){
  const day=iso(new Date(Date.UTC(y,m,n))),s=available?statusOf(day,bookings,range,car):(day<range.start?'past':day>range.checkoutEnd?'outsideRange':'unavailable');
  const existingCheckout=available&&hasCheckout(day,bookings,range);
  const checkoutVehicle=existingCheckout?existingVehicleOf(day,bookings,range,'checkout'):null;
  const stayVehicle=available?existingVehicleOf(day,bookings,range,'stay'):null;
  const vehicleText={yes:'차량 사용',no:'차량 미사용',unknown:'차량 미확인',mixed:'차량 사용 정보 혼재'};
  const checkoutVehicleText=checkoutVehicle?vehicleText[checkoutVehicle]:'';
  const stayVehicleText=stayVehicle?vehicleText[stayVehicle]:'';
  const selected=day===start||day===end,isRange=start&&end&&day>start&&day<end,endOK=available&&start&&!end&&day>start&&!validate(start,day,bookings,range,car);
  const el=document.createElement('button');el.className='day '+s+(existingCheckout?' checkout-day':'')+(selected?' selected':'')+(isRange?' inrange':'')+(endOK?' endok':'');
  const checkoutOnly=day>range.end&&day<=range.checkoutEnd;
  el.disabled=!available||!car||s==='past'||s==='outsideRange'||(checkoutOnly&&!endOK)||((!start||end)&&s!=='available');
  if(checkoutOnly)el.classList.add('checkoutonly');
  // On a checkout day, state the rule for NEW arrivals independently of
  // the car setting selected by the visitor, while keeping statusOf/validate unchanged.
  const newArrival=existingCheckout&&!stayVehicle
    ?checkoutOnly?'신규 입실 기간 외':s==='blocked'?'신규: 예약불가':statusOf(day,bookings,range,'yes')==='carRestricted'?'신규: 미사용만 가능':'신규: 예약가능'
    :null;
  const state=s==='unavailable'?'조회 대기':day===start?'체크인':day===end?'체크아웃':s==='past'?'':newArrival|| (checkoutOnly&&s==='available'?'퇴실만 가능':labels[s]);
  el.setAttribute('aria-label',display(day)+(existingCheckout?' 기존 예약 체크아웃 '+checkoutVehicleText:'')+(stayVehicle?' 기존 숙박 '+stayVehicleText:'')+' '+(s==='unavailable'?'조회 대기':newArrival|| (checkoutOnly&&s==='available'?'퇴실만 가능':labels[s]))+(day===start?' 체크인 선택':day===end?' 체크아웃 선택':'')+(endOK?' 체크아웃 가능':'')+(selected?' 선택됨':''));
  el.setAttribute('aria-pressed',String(selected));
  const num=document.createElement('strong');num.textContent=n;el.append(num);
  const addVehicle=(text,phase)=>{if(!text)return;const v=document.createElement('span');v.className='existing-vehicle '+phase;v.textContent=text;el.append(v)};
  if(existingCheckout){
    const badge=document.createElement('span');badge.className='checkout-badge';badge.textContent='체크아웃';el.append(badge);
    addVehicle(stayVehicle?'퇴실 '+checkoutVehicleText:'기존 '+checkoutVehicleText,'checkout-vehicle');
  }
  if(state){const small=document.createElement('small');small.textContent=state;if(newArrival&&!selected)small.className='new-arrival-status';el.append(small)}
  if(stayVehicle)addVehicle(existingCheckout?'숙박 '+stayVehicleText:stayVehicleText,'stay-vehicle');
  if(endOK&&s!=='available'){const tag=document.createElement('span');tag.className='tag';tag.textContent='퇴실 가능';el.append(tag)}
  el.onclick=()=>selectDay(day);$('days').append(el);
 }
 const remainder=(md.getUTCDay()+last)%7;for(let i=0;i<(7-remainder)%7;i++){const el=document.createElement('span');el.className='day outside';el.setAttribute('aria-hidden','true');$('days').append(el)}
 updateSelection()
}
function reset(){start=end=null;message='';error=false;reviewActive=false;if(month===3)month=2;render()}
$('prev').onclick=()=>{if(month>0){month--;render()}};$('next').onclick=()=>{if(month<3){month++;render()}};
$('reset').onclick=reset;
function reconcile(){message='';error=false;reviewActive=false;if(start&&statusOf(start,bookings,range,car)!=='available'){start=end=null;message='예약 조건이 바뀌어 체크인 날짜를 다시 선택해 주세요.';error=true}else if(start&&end&&validate(start,end,bookings,range,car)){end=null;message='변경된 예약 조건에 맞춰 체크아웃 날짜를 다시 선택해 주세요.';error=true}render()}
document.querySelectorAll('input[name=car]').forEach(el=>el.addEventListener('change',e=>{car=e.target.value;reconcile()}));
$('chooseVehicle').addEventListener('click',()=>{$('vehicleStep').scrollIntoView({block:'start',behavior:'smooth'});$('carYes').focus({preventScroll:true})});
$('reviewBooking').addEventListener('click',()=>{
 if(!available||!start||!end||validate(start,end,bookings,range,car))return;
 reviewActive=true;updateSelection();
 const desktop=window.matchMedia?.('(min-width: 761px)').matches;
 const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 $('bookingSelection').scrollIntoView({block:desktop?'center':'start',behavior:reducedMotion?'instant':'smooth'});
 $('bookingSelectionTitle').focus({preventScroll:true});
});
$('apply').addEventListener('click',e=>{if(!available||Date.now()-lastUpdated>=120000||!car||!start||!end||validate(start,end,bookings,range,car)){e.preventDefault();refreshAvailability()}});
render();
onBookingOpen();
