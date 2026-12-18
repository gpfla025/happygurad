// Titles are classified by exact whitespace-insensitive names, never broad substring matches.
export function typeOf(title){
 const t=String(title||'').normalize('NFC').replace(/\s+/g,'');
 if(['급여지급','급여지급일','급여일','급여날'].includes(t))return 'salary';
 if(['시상지급','시상지급일','시상일','시상날'].includes(t))return 'bonus';
 return 'other';
}
export function shiftMonth(month,offset){
 const [y,m]=month.split('-').map(Number);
 return new Date(Date.UTC(y,m-1+offset,1)).toISOString().slice(0,7);
}
export function paymentDates(events,month,type){
 return [...new Set(events.filter(e=>e.start.slice(0,7)===month&&typeOf(e.title)===type).map(e=>e.start))].sort()
}
