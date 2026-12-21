// GA4: opt-in only, production only. Never send user-entered values or arbitrary URLs.
import {data} from './portal-data.mjs';

export const MEASUREMENT_ID='G-EG6XWF5LEJ';
export const CONSENT_KEY='raonAnalyticsConsentV1';
const productionHosts=new Set(['m-happy.co.kr','www.m-happy.co.kr']);
const base='https://www.m-happy.co.kr';
export const SCREENS=Object.freeze({home:'홈',insurance:'보험사 전산',forms:'신청·양식',commission:'위촉',support:'업무지원',library:'자료실',emergency:'긴급출동',schedule:'주요 일정',booking:'복지',search:'검색'});
const screenKey=key=>Object.hasOwn(SCREENS,key)?key:'home';
const canonicalPage=key=>base+'/#'+screenKey(key);
const absolute=url=>{try{return new URL(url,base+'/').href}catch{return ''}};
const knownLinks=new Map();
function register(items,group,action){
 for(const item of items){
  if(!item||typeof item.url!=='string')continue;
  const key=absolute(item.url);
  if(!knownLinks.has(key))knownLinks.set(key,Object.freeze({feature_name:item.name,feature_group:group,action_type:action||(item.url.startsWith('#')?'페이지 열기':item.url.startsWith('/doc-download/')?'파일 열기':'외부 링크 열기')}));
 }
}
register(data.insurers,'보험사 전산');
register(data.quick,'업무 전산');
register(data.forms,'신청·양식');
register(data.manuals,'업무 자료');
register(data.support,'업무지원');
register(data.other,'업무지원');
register(data.libraryLinks,'자료실');
register(Object.entries(SCREENS).map(([key,name])=>({name,url:'#'+key})),'메뉴');
register([{name:'노션 자료실',url:'https://zesty-entrance-b92.notion.site/raon-posting-site'}],'자료실');
register([{name:'제주 복지 카카오 채널',url:'https://pf.kakao.com/_kizts'}],'복지');
const insurerNames=new Map(data.insurers.map(x=>[x.id,x.name]));
const metric=(feature_name,feature_group,action_type)=>({feature_name,feature_group,action_type});
export function classifyLink({href='',id='',libraryRow=false,emergency=false,insurerId='',disabled=false}={}){
 if(id==='apply')return disabled||!href?null:metric('제주도 숙소 신청','복지','신청 링크 열기');
 if(emergency&&insurerNames.has(insurerId))return metric(insurerNames.get(insurerId),'긴급출동','전화 버튼 클릭');
 if(libraryRow)return metric('노션 자료 열기','자료실','자료 링크 열기');
 if(!href)return null;
 return knownLinks.get(absolute(href))||null;
}
export function createAnalytics(win,doc){
 const $=id=>doc.getElementById(id);
 const scriptDisable='ga-disable-'+MEASUREMENT_ID;
 const eligible=win.location.protocol==='https:'&&productionHosts.has(win.location.hostname)&&win.top===win;
 let preference=null;
 try{const value=win.localStorage.getItem(CONSENT_KEY);if(['granted','denied'].includes(value))preference=value}catch{}
 let started=false,active=false,lastView=null,scrolled=false,lastFocus=null;
 const searchActive=new Set();
 // This flag also blocks an already-loaded Google tag after withdrawal.
 win[scriptDisable]=true;
 function currentScreen(){const main=doc.querySelector('#main-content > main:not([hidden])');return screenKey(main?.id)}
 function configuration(page){
  return {send_page_view:false,page_location:canonicalPage(page),page_title:SCREENS[page]+' | 라온사업부',page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false,allow_enhanced_conversions:false};
 }
 function emit(event,meta,page=currentScreen()){
  if(!active||!eligible||!started)return;
  win.gtag('event',event,{...meta,raon_screen:SCREENS[page],page_location:canonicalPage(page),page_title:SCREENS[page]+' | 라온사업부',page_referrer:'',send_to:MEASUREMENT_ID});
 }
 function trackView(){
  const page=currentScreen();
  if(!active||lastView===page)return;
  lastView=page;scrolled=false;searchActive.clear();
  win.gtag('set',{page_location:canonicalPage(page),page_title:SCREENS[page]+' | 라온사업부',page_referrer:''});
  emit('page_view',{},page);
 }
 function start(){
  if(!eligible||preference!=='granted')return;
  win[scriptDisable]=false;
  active=true;
  if(!started){
   started=true;
   win.dataLayer=win.dataLayer||[];
   win.gtag=function(){win.dataLayer.push(arguments)};
   win.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
   win.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
   win.gtag('js',new Date());
   win.gtag('config',MEASUREMENT_ID,configuration(currentScreen()));
   const tag=doc.createElement('script');
   tag.async=true;
   tag.src='https://www.googletagmanager.com/gtag/js?id='+MEASUREMENT_ID;
   tag.referrerPolicy='no-referrer';
   tag.id='raonGoogleTag';
   doc.head.appendChild(tag);
  }else{
   win.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  }
  lastView=null;trackView();
 }
 function clearAnalyticsCookies(){
  for(const part of (doc.cookie||'').split(';')){
   const name=part.trim().split('=')[0];
   if(!/^_ga(?:_[A-Za-z0-9_-]+)?$/.test(name))continue;
   for(const domain of ['',win.location.hostname,'.m-happy.co.kr']){
    try{doc.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax; Secure'+(domain?'; Domain='+domain:'')}catch{}
   }
  }
 }
 function stop(){
  active=false;lastView=null;win[scriptDisable]=true;
  if(started)win.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  if(eligible)clearAnalyticsCookies();
 }
 function renderPreference(){
  $('analyticsConsent').hidden=preference!==null;
  $('analyticsPreference').textContent=preference==='granted'?'현재 상태: 통계 수집 동의':preference==='denied'?'현재 상태: 통계 수집 동의 안 함':'현재 상태: 선택 전';
 }
 function choose(value){
  preference=value;
  try{win.localStorage.setItem(CONSENT_KEY,value)}catch{}
  if(value==='granted')start();else stop();
  renderPreference();
  if($('privacyDialog').open)$('privacyDialog').close();
 }
 function openPrivacy(){
  if($('privacyDialog').open)return;
  lastFocus=doc.activeElement;renderPreference();$('privacyDialog').showModal();
 }
 $('acceptAnalytics').addEventListener('click',()=>choose('granted'));
 $('declineAnalytics').addEventListener('click',()=>choose('denied'));
 $('privacyAccept').addEventListener('click',()=>choose('granted'));
 $('privacyDecline').addEventListener('click',()=>choose('denied'));
 $('openPrivacySettings').addEventListener('click',openPrivacy);
 $('consentDetails').addEventListener('click',openPrivacy);
 $('closePrivacySettings').addEventListener('click',()=>$('privacyDialog').close());
 $('privacyDialog').addEventListener('close',()=>{if(lastFocus?.isConnected&&!lastFocus.closest('[hidden]'))lastFocus.focus();else $('openPrivacySettings').focus()});
 win.addEventListener('storage',event=>{
  if(event.key!==CONSENT_KEY&&event.key!==null)return;
  let value=null;try{value=win.localStorage.getItem(CONSENT_KEY)}catch{}
  preference=['granted','denied'].includes(value)?value:null;
  if(preference==='granted'&&!active)start();else if(preference!=='granted')stop();
  renderPreference();
 });
 win.addEventListener('raon:route',trackView);
 // Known hardcoded links / identifiers only, not hrefs, HTML, form fields or search text.
 doc.addEventListener('click',event=>{
  if(!active||event.defaultPrevented)return;
  const target=event.target;
  const a=target?.closest?.('a');
  const b=target?.closest?.('button');
  let result=null;
  if(a){
   result=classifyLink({href:a.getAttribute('href')||'',id:a.id,libraryRow:a.classList.contains('library-row'),emergency:a.classList.contains('emergency-call'),insurerId:a.dataset.metricInsurer,disabled:a.getAttribute('aria-disabled')==='true'});
  }else if(b?.classList.contains('favorite-button')&&insurerNames.has(b.dataset.metricInsurer)){
   // Button retains its pre-click aria-pressed value even after the insurer grid re-renders.
   result=metric(insurerNames.get(b.dataset.metricInsurer),'즐겨찾기',b.getAttribute('aria-pressed')==='true'?'즐겨찾기 해제':'즐겨찾기 추가');
  }else if(b?.id==='openSiteFeedback')result=metric('오류·개선사항','의견 접수','작성 창 열기');
  else if(b?.id==='reviewBooking')result=metric('예약 신청 검토','복지','신청 단계 열기');
  if(result)emit('raon_click',result);
 });
 // One event per non-empty search interaction, no raw term, result list, or query length sent.
 const searches={globalSearch:'전체 검색',homeInsSearch:'보험사 검색',allInsSearch:'보험사 검색',librarySearch:'자료 검색',emergencySearch:'긴급출동 검색'};
 doc.addEventListener('input',event=>{
  const input=event.target;
  if(!input||!Object.hasOwn(searches,input.id)||typeof input.value!=='string'||event.isComposing)return;
  if(!input.value.trim()){searchActive.delete(input.id);return}
  if(!active||searchActive.has(input.id))return;
  searchActive.add(input.id);emit('raon_search',metric(searches[input.id],'검색','검색 기능 사용'));
 });
 doc.addEventListener('focusout',event=>{if(event.target?.id)searchActive.delete(event.target.id)});
 win.addEventListener('raon:feedback-sent',()=>emit('raon_feedback_sent',metric('오류·개선사항','의견 접수','제출 완료')));
 // Report at most one scroll event per visible screen, not every scroll.
 win.addEventListener('scroll',()=>{
  if(!active||scrolled)return;
  const height=doc.documentElement.scrollHeight;
  if(height<=win.innerHeight||win.scrollY<=0)return;
  if((win.scrollY+win.innerHeight)/height>=.9){scrolled=true;emit('raon_scroll',metric('페이지 하단 도달','스크롤','90% 도달'))}
 },{passive:true});
 // Embedded HTML video only; external YouTube/Notion playback cannot be measured here.
 doc.addEventListener('play',event=>{if(event.target?.tagName==='VIDEO')emit('raon_video_play',metric('내장 영상','교육영상','재생 시작'))},true);
 renderPreference();
 if(preference==='granted')start();else stop();
 return {choose,trackView,enabled:()=>active,eligible};
}
if(typeof window!=='undefined'&&typeof document!=='undefined'&&document.getElementById('analyticsConsent')){
 createAnalytics(window,document);
}
