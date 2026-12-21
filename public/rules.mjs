export const DAY=86400000;
export const iso=d=>d.toISOString().slice(0,10);
export const date=s=>new Date(s+'T00:00:00Z');
export const add=(s,n)=>iso(new Date(date(s).getTime()+n*DAY));
export const diff=(a,b)=>Math.round((date(b)-date(a))/DAY);
export function kstToday(now=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const o=Object.fromEntries(parts.map(p=>[p.type,p.value]));return o.year+'-'+o.month+'-'+o.day}
export function windowOf(today){const d=date(today);const first=iso(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)));const end=iso(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+3,0)));const checkoutEnd=iso(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+3,7)));return {start:today,first,end,checkoutEnd}}
const active=b=>['confirmed','pending'].includes(b.status);
const carConflict=(b,car)=>car!=='no'&&b.car!=='no';
// Checkout is a display marker, not an availability status.
export function hasCheckout(day,bookings,window){
  return day>=window.start&&day<=window.checkoutEnd&&bookings.some(b=>active(b)&&b.end===day);
}
// The existing guests' declared vehicle usage is independent of a visitor's new booking choice.
export function existingVehicleOf(day,bookings,window,phase){
  if(day<window.start||day>window.checkoutEnd)return null;
  const values=[...new Set(bookings.filter(b=>active(b)&&(phase==='checkout'?b.end===day:b.start<=day&&day<b.end)).map(b=>['yes','no'].includes(b.car)?b.car:'unknown'))];
  return values.length===0?null:values.length===1?values[0]:'mixed';
}
export function statusOf(day,bookings,window,car){
  if(day<window.start) return 'past';
  if(day>window.checkoutEnd) return 'outsideRange';
  if(bookings.some(b=>b.status==='blocked'&&b.start<=day&&day<=b.end)) return 'blocked';
  if(bookings.some(b=>b.status==='confirmed'&&b.start<=day&&day<b.end)) return 'confirmed';
  if(bookings.some(b=>b.status==='pending'&&b.start<=day&&day<b.end)) return 'pending';
  if(bookings.some(b=>active(b)&&b.blockCheckout&&day===b.end)) return 'blocked';
  if(bookings.some(b=>active(b)&&b.end===day&&carConflict(b,car))) return 'carRestricted';
  return 'available';
}
export function validate(start,end,bookings,window,car){
  if(!['yes','no'].includes(car)) return '차량 사용 여부를 먼저 선택해 주세요.';
  if(!start||!end) return '체크인과 체크아웃을 선택해 주세요.';
  if(start<window.start||start>window.end) return '체크인은 당월 포함 3개월 이내에서만 가능합니다.';
  if(end>window.checkoutEnd||start>=end) return '체크아웃은 체크인 이후부터 다음 달 7일까지 가능합니다.';
  for(const b of bookings){
    if(b.status==='blocked'&&start<=b.end&&b.start<=end) return '시설 이용 제한 기간과 겹칩니다.';
    if(!active(b))continue;
    if(start<(b.blockCheckout?add(b.end,1):b.end)&&b.start<end) return '기존 예약 또는 당일 체크인 제한과 겹칩니다.';
    if(carConflict(b,car)&&b.end===start) return '이전 예약과 차량 사용 일정이 겹쳐 당일 체크인할 수 없습니다.';
    if(carConflict(b,car)&&b.start===end) return '다음 예약과 차량 사용 일정이 겹쳐 당일 체크아웃할 수 없습니다.';
  }
  return null;
}
export const labels={available:'예약가능',pending:'예약',confirmed:'예약확정',blocked:'예약불가',carRestricted:'미사용만 가능',past:'지난 일정',outsideRange:'기간 외'};
