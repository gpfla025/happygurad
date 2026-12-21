// Anonymous site feedback. The ChatGPT-hosted design preview never sends messages.
const dialog=document.getElementById('siteFeedbackDialog');
const form=document.getElementById('siteFeedbackForm');
const openButton=document.getElementById('openSiteFeedback');
const closeButton=document.getElementById('closeSiteFeedback');
const status=document.getElementById('siteFeedbackStatus');
const send=document.getElementById('sendSiteFeedback');
const page=document.getElementById('siteFeedbackPage');
const message=document.getElementById('siteFeedbackMessage');
const header=document.getElementById('siteFeedbackHeader');
const complete=document.getElementById('siteFeedbackComplete');
const completeTitle=document.getElementById('siteFeedbackCompleteTitle');
const confirm=document.getElementById('confirmSiteFeedback');
const pageLabels={home:'홈',insurance:'보험사 전산',forms:'신청·양식',commission:'위촉',support:'업무지원',booking:'복지',library:'자료실',emergency:'긴급출동',schedule:'주요 일정',search:'검색'};
let busy=false;
function setStatus(text,error=false){status.textContent=text;status.dataset.error=String(error);status.hidden=!text}
function showComplete(){
 form.reset();setStatus('');
 header.hidden=true;form.hidden=true;complete.hidden=false;
 dialog.setAttribute('aria-labelledby','siteFeedbackCompleteTitle');
 completeTitle.focus();
}
function showForm(){
 header.hidden=false;form.hidden=false;complete.hidden=true;
 dialog.setAttribute('aria-labelledby','siteFeedbackTitle');
}
openButton.addEventListener('click',()=>{
 if(dialog.open)return;
 showForm();
 if(!busy){page.value=pageLabels[location.hash.slice(1)]||'홈';setStatus('')}
 dialog.showModal();
});
closeButton.addEventListener('click',()=>{if(!busy)dialog.close()});
confirm.addEventListener('click',()=>dialog.close());
dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault()});
dialog.addEventListener('close',()=>openButton.focus());
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(busy)return;
 if(message.value.trim().length<5){setStatus('내용을 5자 이상 입력해 주세요.',true);message.focus();return}
 if(form.dataset.preview==='true'){
  showComplete();
  return;
 }
 busy=true;send.disabled=true;closeButton.disabled=true;send.textContent='보내는 중…';setStatus('');
 try{
  const values=new URLSearchParams(new FormData(form));
  values.set('message',message.value.trim());
  const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:values.toString()});
  if(!response.ok)throw new Error('submission_failed');
  showComplete();
  window.dispatchEvent(new Event('raon:feedback-sent'));
 }catch{
  setStatus('접수하지 못했어요. 내용을 유지했으니 잠시 후 다시 보내 주세요.',true);
 }finally{busy=false;send.disabled=false;closeButton.disabled=false;send.textContent='의견 보내기'}
});
