import {data,USE_MPAS} from './portal-data.mjs';
import {lineIcon,keyFor} from './icons.mjs';
const $=id=>document.getElementById(id);
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
// The public claim form uses a normal new-tab link on desktop, including embedded previews.
const sameTabUrls=new Set(data.forms.filter(item=>item.name!=='보험금 청구서'&&/^https?:\/\//i.test(item.url)).map(item=>item.url));
const mobileLinks=window.matchMedia('(max-width: 760px), (pointer: coarse)');
function isOwnPhonePreview(){
 try{return window.parent!==window&&window.parent.location.origin===window.location.origin&&window.parent.location.pathname.endsWith('/mobile-preview.html')}catch{return false}
}
function setExternalTarget(el){
 const url=el.getAttribute('href');
 if(!/^https?:\/\//i.test(url||''))return;
 // All phone links navigate normally without requesting a popup. Our own desktop phone-frame exits to its parent page.
 // Ordinary desktop sales links retain their original new-tab behavior.
 el.target=mobileLinks.matches?(isOwnPhonePreview()?'_parent':'_self'):(sameTabUrls.has(url)?'_self':'_blank');
 el.rel='noopener noreferrer';
}
function href(el,url){el.href=url;setExternalTarget(el);return el}
function refreshExternalTargets(){document.querySelectorAll('a[href^="http://"],a[href^="https://"]').forEach(setExternalTarget)}
mobileLinks.addEventListener('change',refreshExternalTargets);
function icon(item){const span=node('span','service-icon');if(item.logo){const img=node('img');img.src=item.logo;img.alt='';span.append(img)}else span.append(lineIcon(keyFor(item)));span.setAttribute('aria-hidden','true');return span}
document.querySelectorAll('[data-ui-icon]').forEach(el=>{el.replaceChildren(lineIcon(el.dataset.uiIcon));el.setAttribute('aria-hidden','true')});
function serviceCard(item){const a=href(node('a','service-card'+(item.name==='보험금 청구서'?' claim-service-card':'')),item.url);a.append(icon(item));const body=node('span','service-body');body.append(node('strong','',item.name));if(item.description)body.append(node('small','',item.description));else body.append(node('small','',item.category||'업무 사이트'));a.append(body);a.append(node('span','external-indicator',item.url.startsWith('#')?'':'열기'));return a}
function directoryLink(item){const a=href(node('a','directory-link'),item.url);const mark=node('span','directory-icon');mark.append(lineIcon(keyFor(item)));a.append(mark,node('span','directory-label',item.name),node('span','external-indicator','열기'));return a}
function compactLink(item){const a=href(node('a','compact-link'),item.url);a.append(icon(item));const inner=node('div');inner.append(node('strong','',item.name));if(item.description)inner.append(node('small','',item.description));a.append(inner,node('span','compact-more','›'));return a}
function appendCards(id,items,maker){$(id).replaceChildren(...items.map(maker))}
const allLinks=[...data.quick,...data.insurers,...data.forms,...data.libraryLinks,...data.support,...data.manuals,...data.other].filter((item,i,arr)=>arr.findIndex(x=>x.name===item.name&&x.url===item.url)===i);
const formQuick=[data.other.find(x=>x.name==='위촉하기'),...data.forms.filter(x=>x.category==='신청·양식')];
for(const item of data.quick){
 const a=href(node('a','quick-card'+(item.name==='MPAS'?' mpas-feature':'')),item.url);
 const top=node('div','quick-card-top');top.append(icon(item),node('span','external-indicator','열기'));
 const text=node('div','quick-card-text');text.append(node('strong','',item.name),node('small','',item.description));a.append(top,text);$('quickGrid').append(a)
}
appendCards('homeForms',formQuick.filter(x=>x.name!=='위촉일정'&&x.name!=='보험금 청구서'),compactLink);
appendCards('formsGrid',data.forms.filter(x=>x.category==='신청·양식'&&x.name!=='보험금 청구서'),serviceCard);
appendCards('supportGrid',data.support,directoryLink);
appendCards('supportManuals',data.manuals,directoryLink);
const lib=data.forms.find(x=>x.name==='자료실');
href($('homeLibrary'),lib.url);href($('libraryLink'),lib.url);
href($('homeClaim'),data.forms.find(x=>x.name==='보험금 청구서').url);
if(USE_MPAS){
$('homeMpasTraining').hidden=false;
href($('homeMpasTraining'),data.manuals.find(x=>x.name==='MPAS 신전산 교육영상').url);
// Show the first-login guide without changing the normal external navigation behavior.
const mpasUrl=data.quick.find(x=>x.name==='MPAS').url;
const mpasDialog=$('mpasIntroDialog'),mpasSkip=$('mpasSkipIntro');
const mpasPreferenceKey='raonSkipMpasIntro';
let mpasSkipEnabled=false;
try{mpasSkipEnabled=localStorage.getItem(mpasPreferenceKey)==='1'}catch{}
href($('mpasContinue'),mpasUrl);
href($('mpasBandGuide'),data.support.find(x=>x.name==='네이버 밴드').url);
function updateMpasGuideTools(){$('mpasGuideTools').hidden=!mpasSkipEnabled||typeof mpasDialog.showModal!=='function'}
function showMpasIntro(){
 if(typeof mpasDialog.showModal!=='function')return false;
 if(mpasDialog.open)return true;
 mpasSkip.checked=mpasSkipEnabled;
 mpasDialog.showModal();
 return true;
}
function closeMpasIntro(){if(mpasDialog.open)mpasDialog.close()}
$('mpasCloseX').addEventListener('click',closeMpasIntro);
$('mpasCloseButton').addEventListener('click',closeMpasIntro);
$('mpasGuideAgain').addEventListener('click',showMpasIntro);
// A tap outside the dialog closes it. The native dialog also supports Escape.
let mpasBackdropPress=false;
mpasDialog.addEventListener('pointerdown',e=>{mpasBackdropPress=e.target===mpasDialog});
mpasDialog.addEventListener('click',e=>{if(mpasBackdropPress&&e.target===mpasDialog)closeMpasIntro();mpasBackdropPress=false});
mpasDialog.addEventListener('close',()=>{mpasBackdropPress=false});
$('mpasContinue').addEventListener('click',()=>{
 mpasSkipEnabled=mpasSkip.checked;
 try{if(mpasSkipEnabled)localStorage.setItem(mpasPreferenceKey,'1');else localStorage.removeItem(mpasPreferenceKey)}catch{}
 updateMpasGuideTools();
 closeMpasIntro();
 // Do not prevent the anchor's default navigation; mobile links stay in the same tab.
});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(!a||a.id==='mpasContinue'||a.getAttribute('href')!==mpasUrl||mpasSkipEnabled||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 if(showMpasIntro())e.preventDefault();
});
updateMpasGuideTools();
}
const stepEntries=[
 {title:'입사지원서 및 경력 확인',description:'신규 입사지원서를 제출하고 경력 확인을 요청한 후 담당자 안내를 받으세요.',links:[data.forms.find(x=>x.name==='입사지원 신청'),data.forms.find(x=>x.name==='경력조회')]},
 {title:'보증보험 개인정보 동의',description:'SGI 서울보증에서 안내에 따라 개인정보 동의 절차를 진행하세요.',links:[data.other.find(x=>x.name==='SGI 보증보험'),data.manuals[1]]},
 {title:'온라인 위촉 진행',description:'이지페이퍼에서 위촉 절차를 시작하고 기존 매뉴얼을 확인하세요.',links:[data.other.find(x=>x.name==='이지페이퍼 위촉시작'),data.manuals[2]]}
];
stepEntries.forEach((step,i)=>{const card=node('section','panel commission-step');card.append(node('span','step-number',String(i+1).padStart(2,'0')),node('h2','',step.title),node('p','',step.description));const actions=node('div','step-actions');for(const link of step.links){const a=href(node('a',link===step.links[0]?'portal-primary':'light-button',link.name),link.url);actions.append(a)}card.append(actions);$('commissionSteps').append(card)});
let favorites=new Set();try{const stored=JSON.parse(localStorage.getItem('raonFavoriteInsurers')||'[]');if(Array.isArray(stored))favorites=new Set(stored.filter(id=>data.insurers.some(x=>x.id===id)))}catch{}
const views={home:{cat:'손해보험',input:$('homeInsSearch'),clear:$('homeInsClear'),grid:$('homeInsGrid'),count:$('homeInsCount')},all:{cat:'all',input:$('allInsSearch'),clear:$('allInsClear'),grid:$('allInsGrid'),count:$('allInsCount')}};
function normalize(text){return String(text||'').normalize('NFC').toLowerCase().replace(/[\s·.‐–_-]+/g,'')}
const matches=(item,query)=>normalize([item.name,item.description,item.category,item.tag].filter(Boolean).join(' ')).includes(normalize(query));
function insuranceCard(item){
 const card=node('article','insurance-card');
 const a=href(node('a','insurance-link'),item.url);
 if(item.logo){const img=node('img');img.src=item.logo;img.alt='';img.loading='lazy';a.append(img)}else{const mark=node('span','insurer-wordmark',item.wordmark||item.name);mark.setAttribute('aria-hidden','true');a.append(mark)}a.append(node('span','insurer-name',item.name));a.setAttribute('aria-label',item.name+' 영업 전산 열기');
 const fav=node('button','favorite-button'+(favorites.has(item.id)?' starred':''),favorites.has(item.id)?'★':'☆');
 fav.type='button';fav.dataset.metricInsurer=item.id;fav.setAttribute('aria-label',item.name+(favorites.has(item.id)?' 즐겨찾기 해제':' 즐겨찾기 추가'));fav.setAttribute('aria-pressed',String(favorites.has(item.id)));
 fav.addEventListener('click',()=>{if(favorites.has(item.id))favorites.delete(item.id);else favorites.add(item.id);try{localStorage.setItem('raonFavoriteInsurers',JSON.stringify([...favorites]))}catch{};renderInsurance('home');renderInsurance('all')});
 card.append(a,fav);return card
}
function renderInsurance(key){
 const v=views[key],q=v.input.value.trim();
 const items=data.insurers.filter(item=>q?matches(item,q):(v.cat==='all'||v.cat==='favorite'&&favorites.has(item.id)||item.category===v.cat));
 v.clear.hidden=!q;
 v.count.textContent=q?'검색 결과 '+items.length+'개':items.length+'개 보험사';
 if(items.length){v.grid.replaceChildren(...items.map(insuranceCard))}
 else {const empty=node('div','empty-state',v.cat==='favorite'&&!q?'보험사 카드의 별을 눌러 자주 사용하는 전산을 추가하세요.':'검색 결과가 없습니다. 보험사 이름을 다시 확인해 주세요.');v.grid.replaceChildren(empty)}
 document.querySelectorAll('[data-ins-view="'+key+'"]').forEach(b=>{const on=!q&&b.dataset.cat===v.cat;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))})
}
document.querySelectorAll('[data-ins-view]').forEach(btn=>btn.addEventListener('click',()=>{const view=views[btn.dataset.insView];view.cat=btn.dataset.cat;view.input.value='';renderInsurance(btn.dataset.insView)}));
for(const key of Object.keys(views)){const view=views[key];for(const event of ['input','compositionend','search'])view.input.addEventListener(event,()=>renderInsurance(key));view.clear.addEventListener('click',()=>{view.input.value='';renderInsurance(key);view.input.focus()});renderInsurance(key)}
const emergencySearch=$('emergencySearch'),emergencyClear=$('emergencyClear');
const emergencyItems=data.emergency.map(item=>{const insurer=data.insurers.find(x=>x.id===item.id);return {...insurer,...item,logo:item.wordmark?null:insurer.logo}});
function emergencyCard(item){
 const card=node('article','emergency-card');
 const logo=node('span','emergency-logo');logo.setAttribute('aria-hidden','true');
 if(item.logo){const img=node('img');img.src=item.logo;img.alt='';img.loading='lazy';logo.append(img)}else logo.append(node('span','emergency-wordmark',item.wordmark||item.name));
 const detail=node('div','emergency-info');detail.append(node('strong','emergency-name',item.name));
 if(item.detail)detail.append(node('small','emergency-detail',item.detail));
 detail.append(node('span','emergency-number',item.phone));
 const call=node('a','emergency-call');call.href='tel:'+item.phone.replace(/[^0-9]/g,'');call.dataset.metricInsurer=item.id;
 call.setAttribute('aria-label',item.name+' '+item.phone+' 전화하기');
 call.textContent='전화';
 card.append(logo,detail,call);return card;
}
function renderEmergency(){
 const q=normalize(emergencySearch.value),items=emergencyItems.filter(x=>!q||normalize([x.name,x.aliases,x.phone,x.detail].filter(Boolean).join(' ')).includes(q));
 emergencyClear.hidden=!q;
 $('emergencyCount').textContent=q?'검색 결과 '+items.length+'개':items.length+'개 보험사';
 $('emergencyGrid').replaceChildren(...(items.length?items.map(emergencyCard):[node('div','empty-state','검색 결과가 없습니다. 보험사 이름 또는 전화번호를 다시 확인해 주세요.')]));
}
for(const event of ['input','compositionend','search'])emergencySearch.addEventListener(event,renderEmergency);
emergencyClear.addEventListener('click',()=>{emergencySearch.value='';renderEmergency();emergencySearch.focus()});
renderEmergency();
const routes=['home','insurance','forms','commission','support','library','emergency','schedule','booking','search'];
const titles={home:'업무지원센터',insurance:'보험사 전산',forms:'신청·양식',commission:'위촉 진행하기',support:'업무지원',library:'자료실',emergency:'보험사 긴급출동',schedule:'주요 일정 안내',booking:'복지',search:'검색 결과'};
let activePage='home';
function route(){
 const hash=location.hash.slice(1);
 if(hash==='main-content'){document.querySelector('#'+activePage).focus({preventScroll:false});return}
 let next=routes.includes(hash)?hash:'home';
 if(next==='search'&&!input.value.trim()){history.replaceState(null,'','#home');next='home'}
 activePage=next;
 document.querySelectorAll('#main-content > main').forEach(m=>m.hidden=m.id!==activePage);
 const navPage=activePage==='commission'?'forms':['schedule','emergency','library'].includes(activePage)?'support':activePage;
 document.querySelectorAll('[data-route]').forEach(a=>{const on=a.dataset.route===navPage;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.title=titles[activePage]+' | 라온사업부';
 if(activePage==='search')renderFullSearch();
 hideSearch();
 window.scrollTo({top:0,behavior:'instant'});
 window.dispatchEvent(new CustomEvent('raon:route',{detail:activePage}));
}
window.addEventListener('hashchange',route);
const input=$('globalSearch'),results=$('searchResults');
function hideSearch(){results.hidden=true;input.setAttribute('aria-expanded','false')}
function searchMatches(){const q=input.value.trim();const rank=x=>{const n=normalize(x.name),k=normalize(q);return n===k?0:n.startsWith(k)?1:n.includes(k)?2:3};return q?allLinks.filter(x=>matches(x,q)).sort((a,b)=>rank(a)-rank(b)):[]}
let lastRenderedQuery='';
function renderSearch(){
 const q=input.value.trim();$('searchClear').hidden=!q;
 if(!q){
  lastRenderedQuery='';results.replaceChildren();hideSearch();
  if(activePage==='search'&&!searchComposing){history.replaceState(null,'','#home');route()}
  return
 }
 if(q===lastRenderedQuery&&!results.hidden)return;
 lastRenderedQuery=q;
 const found=searchMatches();
 results.replaceChildren(node('div','search-result-title',found.length+'개 검색 결과'));
 for(const item of found.slice(0,8)){
  const a=href(node('a','search-result'),item.url);
  const info=node('div','search-result-info');info.append(node('strong','',item.name),node('small','',item.category||'업무지원'));
  a.append(icon(item),info,node('span','search-open',item.url.startsWith('#')?'보기':'열기'));results.append(a)
 }
 if(!found.length)results.append(node('p','search-empty','다른 검색어를 입력해 주세요.'));
 if(found.length){const a=href(node('a','all-search','전체 검색 결과 보기'),'#search');a.addEventListener('click',()=>{renderFullSearch();input.blur();hideSearch()});results.append(a)}
 results.hidden=false;input.setAttribute('aria-expanded','true');
 if(activePage==='search')renderFullSearch();
}
function renderFullSearch(){const q=input.value.trim(),found=searchMatches();$('searchSummary').textContent=q?'“'+q+'” 검색 결과 '+found.length+'개':'상단 검색창에 보험사 또는 업무명을 입력해 주세요.';$('fullResults').replaceChildren(...found.map(serviceCard));if(!found.length)$('fullResults').append(node('div','empty-state','검색 결과가 없습니다.'))}
// IME / mobile search: render while typing, and again after Korean text composition completes.
let searchComposing=false;
input.addEventListener('compositionstart',()=>{searchComposing=true});
input.addEventListener('compositionupdate',()=>requestAnimationFrame(renderSearch));
input.addEventListener('compositionend',()=>{searchComposing=false;renderSearch()});
for(const event of ['input','change','search'])input.addEventListener(event,renderSearch);
input.addEventListener('focus',()=>{if(input.value.trim())renderSearch()});
input.addEventListener('keyup',e=>{if(e.key!=='Escape'&&e.key!=='Enter'&&input.value.trim()&&results.hidden)renderSearch()});
input.addEventListener('keydown',e=>{if(e.key==='Escape')hideSearch()});
$('searchForm').addEventListener('submit',e=>{e.preventDefault();if(searchComposing||!input.value.trim())return;location.hash='#search';renderFullSearch();input.blur();hideSearch()});
$('searchClear').onclick=()=>{searchComposing=false;input.value='';renderSearch();input.focus()};
results.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.getAttribute('href').startsWith('#'))hideSearch()});
document.addEventListener('click',e=>{if(!window.matchMedia('(max-width: 760px)').matches&&!e.target.closest('.search-wrap'))hideSearch()});
document.querySelectorAll('#main-content > main').forEach(m=>m.tabIndex=-1);
refreshExternalTargets();
route();
