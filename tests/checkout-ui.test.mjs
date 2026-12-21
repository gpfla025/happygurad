import assert from 'node:assert/strict';
import {windowOf,kstToday,add} from '../public/rules.mjs';
class El{
 constructor(){this.children=[];this.attrs={};this.events={};this.className='';this.textContent='';this.hidden=false;this.disabled=false;this.classList={add:(x)=>{this.className+=' '+x},toggle:(x,on)=>{this.className=this.className.split(' ').filter(c=>c!==x).join(' ')+(on?' '+x:'')}}}
 append(...nodes){this.children.push(...nodes)}
 after(node){this.next=node}
 scrollIntoView(opts){this.scrollOpts=opts}
 focus(opts){this.focusOpts=opts}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 addEventListener(k,fn){this.events[k]=fn}
 querySelector(){return legend}
}
const elements=new Map(),legend=new El(),yes=new El(),no=new El();
const get=id=>{if(!elements.has(id))elements.set(id,new El());return elements.get(id)};
globalThis.document={getElementById:get,createElement:()=>new El(),querySelectorAll:()=>[yes,no],addEventListener:()=>{},hidden:false};
let isDesktop=true;
globalThis.window={addEventListener:()=>{},parent:null,matchMedia:q=>({matches:q.includes('min-width')&&isDesktop})};window.parent=window;
globalThis.location={hash:'#booking'};
globalThis.setInterval=()=>0;
const range=windowOf(kstToday());
const checkin=add(range.start,1),checkout=add(checkin,2);
let bookings=[{start:checkin,end:checkout,status:'pending',car:'yes',blockCheckout:false}];
globalThis.fetch=async()=>Response.json({ok:true,updatedAt:new Date().toISOString(),window:{start:range.start,checkinEnd:range.end,checkoutEnd:range.checkoutEnd},bookings});
await import('../public/app.js');
await new Promise(resolve=>setImmediate(resolve));
assert.equal(legend.children[0].children[1],'체크아웃');
assert.match(legend.next.textContent,/기존 예약에는 영향을 주지 않습니다/);
assert.equal(get('days').next,get('reset'),'existing reset control is moved immediately below the day grid');
assert.equal(get('reset').textContent,'날짜 다시 선택하기');
assert.equal(get('reset').disabled,true);
yes.events.change({target:{value:'yes'}});
const index=(Number(checkout.slice(0,4))-Number(range.first.slice(0,4)))*12+Number(checkout.slice(5,7))-Number(range.first.slice(5,7));
get('monthtabs').children[index].onclick();
const checkoutCell=()=>get('days').children.find(el=>el.attrs['aria-label']?.startsWith(new Date(checkout+'T00:00:00Z').getUTCFullYear()+'. '+Number(checkout.slice(5,7))+'. '+Number(checkout.slice(8,10))+'.'));
const contents=el=>el.children.map(x=>x.textContent).filter(Boolean);
let cell=checkoutCell();
assert.match(cell.className,/checkout-day/);
assert.ok(contents(cell).includes('체크아웃'));
assert.ok(!contents(cell).includes('기존 차량 사용'));
assert.doesNotMatch(cell.attrs['aria-label'],/기존 예약 체크아웃 차량/);
assert.ok(contents(cell).includes('신규: 미사용만 가능'));
assert.equal(cell.disabled,true);
const stay=add(checkout,-1);
const stayMonth=(Number(stay.slice(0,4))-Number(range.first.slice(0,4)))*12+Number(stay.slice(5,7))-Number(range.first.slice(5,7));
get('monthtabs').children[stayMonth].onclick();
const stayLabel=Number(stay.slice(0,4))+'. '+Number(stay.slice(5,7))+'. '+Number(stay.slice(8,10))+'.';
const stayCell=get('days').children.find(el=>el.attrs['aria-label']?.startsWith(stayLabel));
assert.ok(!contents(stayCell).includes('차량 사용'));
assert.ok(contents(stayCell).includes('예약'));
get('monthtabs').children[index].onclick();
assert.match(cell.attrs['aria-label'],/기존 예약 체크아웃/);
no.events.change({target:{value:'no'}});
cell=checkoutCell();
assert.ok(contents(cell).includes('체크아웃'));
assert.ok(!contents(cell).includes('기존 차량 사용'));
assert.doesNotMatch(cell.attrs['aria-label'],/기존 예약 체크아웃 차량/);
assert.ok(contents(cell).includes('신규: 미사용만 가능'));
assert.equal(cell.disabled,false);
cell.onclick();
assert.ok(contents(checkoutCell()).includes('체크인'));
assert.equal(get('reset').disabled,false);
assert.notEqual(get('startlabel').textContent,'날짜 선택');
assert.ok(contents(checkoutCell()).includes('체크아웃'));
const departure=add(checkout,1);
const departureIndex=(Number(departure.slice(0,4))-Number(range.first.slice(0,4)))*12+Number(departure.slice(5,7))-Number(range.first.slice(5,7));
get('monthtabs').children[departureIndex].onclick();
const departureLabel=Number(departure.slice(0,4))+'. '+Number(departure.slice(5,7))+'. '+Number(departure.slice(8,10))+'.';
get('days').children.find(el=>el.attrs['aria-label']?.startsWith(departureLabel)).onclick();
assert.equal(get('apply').attrs['aria-disabled'],'false');
assert.equal(get('reset').disabled,false);
assert.equal(get('reviewBooking').textContent,'3단계 예약 신청으로 이동');
assert.equal(get('bookingSelectionTitle').next.hidden,true);
assert.equal(get('apply').next.hidden,false);
assert.match(get('apply').next.textContent,/직접 선택/);
get('reviewBooking').events.click();
assert.match(get('bookingSelection').className,/booking-review-active/);
assert.equal(get('bookingSelectionTitle').next.hidden,false);
assert.equal(get('bookingSelection').scrollOpts.block,'center');
assert.equal(get('bookingSelectionTitle').focusOpts.preventScroll,true);
isDesktop=false;
get('reviewBooking').events.click();
assert.equal(get('bookingSelection').scrollOpts.block,'start');
assert.equal(new URL(get('apply').href).searchParams.get('entry.1210988061'),'미사용');
assert.equal([...new URL(get('apply').href).searchParams.keys()].filter(x=>x.startsWith('entry.')).length,3,'do not preselect personal information consent');
get('reset').onclick();
get('monthtabs').children[index].onclick();
assert.equal(get('startlabel').textContent,'날짜 선택');
assert.equal(get('endlabel').textContent,'날짜 선택');
assert.equal(get('carlabel').textContent,'미사용','reset preserves the car choice');
assert.equal(get('apply').attrs['aria-disabled'],'true');
assert.equal(get('reset').disabled,true);
assert.equal(get('reviewBooking').hidden,true);
assert.equal(get('bookingSelectionTitle').next.hidden,true);
assert.ok(!get('bookingSelection').className.includes('booking-review-active'));
assert.equal(get('apply').next.hidden,true);
assert.match(checkoutCell().className,/checkout-day/);
bookings=[];
await get('availabilityRefresh').events.click();
assert.ok(!checkoutCell().className.includes('checkout-day'));
bookings=[{start:checkin,end:checkout,status:'confirmed',car:'no',blockCheckout:false}];
await get('availabilityRefresh').events.click();
assert.ok(!contents(checkoutCell()).includes('기존 차량 미사용'));
assert.ok(contents(checkoutCell()).includes('신규: 예약가능'));
assert.equal(checkoutCell().disabled,false);
bookings=[{start:checkin,end:checkout,status:'confirmed',car:'yes',blockCheckout:false},{start:checkout,end:departure,status:'confirmed',car:'no',blockCheckout:false}];
await get('availabilityRefresh').events.click();
assert.ok(!contents(checkoutCell()).includes('퇴실 차량 사용'));
assert.ok(!contents(checkoutCell()).includes('숙박 차량 미사용'));
assert.ok(contents(checkoutCell()).includes('예약확정'));
assert.equal(checkoutCell().disabled,true);
assert.ok(!contents(checkoutCell()).some(x=>String(x).startsWith('신규:')));

console.log('PASS: actual calendar rendering, checkout legend/hint, vehicle-dependent status without existing vehicle labels, date reset beside calendar, selection and vehicle preservation, refresh removes cancelled checkout.');
