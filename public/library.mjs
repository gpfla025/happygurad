import {lineIcon} from './icons.mjs';
import {data} from './portal-data.mjs';
const $=id=>document.getElementById(id);
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
// Site-owned shortcuts remain available regardless of the Notion API state.
const fixedEntries=data.libraryLinks.map(x=>({title:x.name,url:x.url,category:x.category,description:x.description,tag:x.tag,meta:'다음 카페 · '+x.description}));
let entries=[...fixedEntries],category='전체',loading=false,loaded=false,lastAttempt=0,notice='자료 목록 조회 중',retryAt=0;
const input=$('librarySearch'),clear=$('libraryClear'),filters=$('libraryFilters'),list=$('libraryList');
const groups=['전체','보험금 청구','신청·양식','업무 매뉴얼','공지사항','판촉물','기타'];
function groupOf(title){
 if(/보험금\s*청구/.test(title))return '보험금 청구';
 if(/매뉴얼|메뉴얼|manual|사용법|업무\s*가이드/i.test(title))return '업무 매뉴얼';
 if(/판촉물|판촉용품/.test(title))return '판촉물';
 if(/공지|안내문|알림/.test(title))return '공지사항';
 if(/신청|요청|양식|입사지원|동의|서식/.test(title))return '신청·양식';
 return '기타';
}
const iconOf=category=>({'보험금 청구':'fileSearch','신청·양식':'clipboardCheck','업무 매뉴얼':'book','공지사항':'calendar','판촉물':'gift','기타':'file'}[category]||'file');
const normalized=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
function safeUrl(value){try{const u=new URL(value);return u.origin==='https://zesty-entrance-b92.notion.site'&&u.pathname!=='/'&&!u.username&&!u.password?u.href:null}catch{return null}}
function target(a){try{if(window.parent!==window&&window.parent.location.origin===window.location.origin&&window.parent.location.pathname.endsWith('/mobile-preview.html')){a.target='_parent';return}}catch{}a.target=window.matchMedia('(max-width: 760px), (pointer: coarse)').matches?'_self':'_blank'}
function localizedDate(date){const d=new Date(date);return Number.isFinite(d.valueOf())?new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d):''}
function render(){
 const q=normalized(input.value.trim());clear.hidden=!q;
 const active=groups.filter(g=>g==='전체'||entries.some(x=>x.category===g));
 if(!active.includes(category))category='전체';
 filters.replaceChildren(...active.map(g=>{const b=node('button',g===category?'active':'',g);b.type='button';b.setAttribute('aria-pressed',String(g===category));b.onclick=()=>{category=g;render()};return b}));
 const visible=entries.filter(x=>(category==='전체'||x.category===category)&&(!q||normalized([x.title,x.category,x.description,x.tag].filter(Boolean).join(' ')).includes(q)));
 $('libraryCount').textContent=loaded?visible.length+'개 자료':'';
 list.replaceChildren();
 if(!visible.length){
  const message=loading&&!loaded?'자료를 불러오고 있습니다.':!loaded?'노션 자료 목록을 불러올 수 없습니다. 원본 자료실을 이용해 주세요.':entries.length?'검색 결과가 없습니다.':'표시할 자료가 없습니다. 원본 자료실을 확인해 주세요.';
  list.append(node('p','library-empty',message));return;
 }
 for(const x of visible){
  const a=node('a','library-row');a.href=x.url;target(a);a.rel='noopener noreferrer';
  const icon=node('span','service-icon');icon.append(lineIcon(iconOf(x.category)));icon.setAttribute('aria-hidden','true');
  const main=node('span','library-row-main');main.append(node('strong','',x.title),node('small','library-row-meta',x.meta||x.category+(x.createdAt?' · '+localizedDate(x.createdAt):'')));
  a.append(icon,main,node('span','library-open','열기'));list.append(a);
 }
}
function status(){ $('libraryStatus').textContent=notice; $('libraryRefresh').disabled=loading; }
async function refresh(force=false){
 if(loading||Date.now()<retryAt||(!force&&Date.now()-lastAttempt<60000))return;
 loading=true;lastAttempt=Date.now();if(!loaded)notice='자료 목록 조회 중';status();render();
 try{
  const resp=await fetch('/api/library',{cache:'no-store',signal:AbortSignal.timeout(20000)});const d=await resp.json();
  if(!resp.ok||d.ok!==true||!Array.isArray(d.items)){
   const seconds=Number(resp.headers.get('retry-after'));if(seconds>0)retryAt=Date.now()+Math.min(seconds,120)*1000;
   throw Error('unavailable')
  }
  entries=[...fixedEntries,...d.items.filter(x=>typeof x.title==='string'&&safeUrl(x.url)).map(x=>({...x,url:safeUrl(x.url),category:groupOf(x.title)}))];
  loaded=true;notice=d.mode==='initial'?'기존 공개 자료 목록 · 자동 연동 준비 중':'최신 자료 조회: '+new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(d.updatedAt));
 }catch{entries=[...fixedEntries];loaded=false;notice='자료 목록을 확인할 수 없습니다. 원본 자료실을 이용해 주세요.'}
 finally{loading=false;status();render()}
}
function onView(){if(location.hash==='#library'&&!document.hidden)refresh()}
input.addEventListener('input',()=>{if(input.value.trim())category='전체';render()});input.addEventListener('compositionend',render);input.addEventListener('search',render);
clear.addEventListener('click',()=>{input.value='';category='전체';render();input.focus()});
$('libraryRefresh').addEventListener('click',()=>refresh(true));
target($('libraryOriginal'));window.addEventListener('hashchange',onView);window.addEventListener('focus',onView);document.addEventListener('visibilitychange',onView);setInterval(onView,60000);render();onView();
