import assert from 'node:assert/strict';
import {createAnalytics,classifyLink,MEASUREMENT_ID,CONSENT_KEY} from '../public/analytics.mjs';
class E {
 constructor(id){this.id=id;this.hidden=false;this.listeners={};this.textContent='';this.open=false;this.isConnected=true}
 addEventListener(t,f){(this.listeners[t]??=[]).push(f)}
 fire(t,e={}){for(const f of this.listeners[t]??[])f(e)}
 focus(){}
 closest(){return null}
 showModal(){this.open=true}
 close(){this.open=false;this.fire('close')}
}
function fake(host='www.m-happy.co.kr',initial=null,iframe=false){
 const ids=['analyticsConsent','analyticsPreference','privacyDialog','acceptAnalytics','declineAnalytics','privacyAccept','privacyDecline','openPrivacySettings','consentDetails','closePrivacySettings'];
 const doc=new E('document'),els=new Map(ids.map(x=>[x,new E(x)])),scripts=[],values=new Map();
 if(initial)values.set(CONSENT_KEY,initial);
 doc.getElementById=id=>els.get(id);doc.screen='home';doc.querySelector=()=>({id:doc.screen});
 doc.head={appendChild:s=>scripts.push(s)};doc.createElement=()=>({});doc.cookie='';
 doc.documentElement={scrollHeight:1000};
 const win=new E('window');win.location={protocol:'https:',hostname:host,href:'https://'+host+'/?q=SECRET_SEARCH#home'};win.top=iframe?{}:win;win.innerHeight=600;win.scrollY=0;
 win.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const analytics=createAnalytics(win,doc);
 const calls=()=>Array.from(win.dataLayer??[],x=>Array.from(x));
 const events=()=>calls().filter(x=>x[0]==='event');
 return {analytics,win,doc,els,scripts,values,calls,events};
}
const f=fake();
assert.equal(f.scripts.length,0);
assert.equal(f.els.get('analyticsConsent').hidden,false);
f.doc.fire('input',{target:{id:'globalSearch',value:'SECRET_SEARCH'}});
assert.equal(f.events().length,0);
f.analytics.choose('denied');assert.equal(f.scripts.length,0);
assert.equal(f.values.get(CONSENT_KEY),'denied');assert.equal(f.els.get('analyticsConsent').hidden,true);
f.analytics.choose('granted');assert.equal(f.scripts.length,1);
assert.equal(f.scripts[0].src,'https://www.googletagmanager.com/gtag/js?id='+MEASUREMENT_ID);
assert.equal(f.events().length,1);assert.equal(f.events()[0][1],'page_view');
const config=f.calls().find(x=>x[0]==='config')[2];
assert.equal(config.send_page_view,false);assert.equal(config.allow_google_signals,false);assert.equal(config.allow_ad_personalization_signals,false);
f.doc.screen='insurance';f.win.fire('raon:route');f.win.fire('raon:route');
assert.equal(f.events().filter(x=>x[1]==='page_view').length,2);
f.doc.fire('input',{target:{id:'globalSearch',value:'SECRET_SEARCH_1234'}});
f.doc.fire('input',{target:{id:'globalSearch',value:'SECRET_SEARCH_2345'}});
assert.equal(f.events().filter(x=>x[1]==='raon_search').length,1);
const a={id:'apply',getAttribute:k=>k==='href'?'https://docs.google.com/forms/d/e/some/viewform?entry=SECRET_DATE':null,classList:{contains:()=>false},dataset:{}};
f.doc.fire('click',{target:{closest:s=>s==='a'?a:null}});
assert.equal(f.events().at(-1)[2].feature_name,'제주도 숙소 신청');
f.win.fire('raon:feedback-sent');
assert.equal(f.events().at(-1)[1],'raon_feedback_sent');
f.win.scrollY=350;f.win.fire('scroll');f.win.fire('scroll');
assert.equal(f.events().filter(x=>x[1]==='raon_scroll').length,1);
assert.doesNotMatch(JSON.stringify(f.calls()),/SECRET_SEARCH|SECRET_DATE|entry=/);
assert.equal(classifyLink({href:'https://nsales.kbinsure.co.kr/eus/ch/ch_index.jsp'}).feature_name,'KB손보');
assert.equal(classifyLink({href:'https://unknown.example/?secret=123'}),null);
assert.equal(classifyLink({id:'apply',href:'https://example.org',disabled:true}),null);
assert.equal(classifyLink({href:'tel:15440114',emergency:true,insurerId:'nonlife-03'}).feature_name,'KB손보');
const before=f.events().length;f.analytics.choose('denied');
assert.equal(f.win['ga-disable-'+MEASUREMENT_ID],true);
f.win.fire('raon:feedback-sent');assert.equal(f.events().length,before);
f.analytics.choose('granted');assert.equal(f.scripts.length,1);
assert.equal(fake('raon-december-test.netlify.app','granted').scripts.length,0);
assert.equal(fake('www.m-happy.co.kr','granted',true).scripts.length,0);
assert.equal(fake('www.m-happy.co.kr','denied').scripts.length,0);
assert.equal(fake('www.m-happy.co.kr','granted').scripts.length,1);
console.log('PASS: consent gating, production host only, sanitized pageviews, known-link classification, no input/booking values, per-session search count, feedback success, scroll threshold, withdrawal, no duplicate tags.');
