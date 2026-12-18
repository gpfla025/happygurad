// Consistent, lightweight 24px outline icons for office workflows.
const paths={
 home:['M3 10.5 12 3l9 7.5','M5 9.5V21h5v-6h4v6h5V9.5'],
 monitor:['M3 4h18v13H3z','M8 21h8M12 17v4'],
 playCircle:['M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z','M10 8l6 4-6 4z'],
 close:['M6 6l12 12M18 6 6 18'],
 dashboard:['M3 4h18v13H3z','M8 21h8M12 17v4','M6 7h4v7H6zM13 7h5v3h-5zM13 13h5'],
 signature:['M13 3H5v18h14v-6M13 3v5h5M8 12h5M8 16h3','M12 18l2.5-.5L21 11l-2-2-6.5 6.5z'],
 gift:['M3 8h18v4H3zM5 12v9h14v-9M12 8v13','M12 8c-2-5-7-5-7-2 0 2 3 2 7 2ZM12 8c2-5 7-5 7-2 0 2-3 2-7 2Z'],
 calendar:['M4 5h16v15H4zM8 3v4M16 3v4M4 10h16','M8 14h2M14 14h2M8 17h2'],
 userCheck:['M15 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM3 20v-2c0-3 3-5 8.5-5 2 0 3.5.3 4.5 1','M16 18l2 2 4-4'],
 userPlus:['M14 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM3 20v-2c0-3 3-5 7.5-5 2 0 3.5.3 4.5 1','M18 12v8M14 16h8'],
 fileSearch:['M14 3H5v18h9M14 3v5h5v3M5 3h9l5 5','M8 12h3M8 16h3','M19 15a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM18 18l3 3'],
 car:['M5 10l2-5h10l2 5M5 10h14a2 2 0 0 1 2 2v5H3v-5a2 2 0 0 1 2-2ZM5 17v2M19 17v2M7 13.5h1M16 13.5h1'],
 carOff:['M5 10l2-5h10l2 5M5 10h14a2 2 0 0 1 2 2v5H3v-5a2 2 0 0 1 2-2ZM5 17v2M19 17v2M7 13.5h1M16 13.5h1','M3 3l18 18'],
 claim:['M14 3H5v18h14V8zM14 3v5h5M8 11h6','M8 16l2.5 2.5L16 13'],
 clipboardCheck:['M9 4H5v17h14V4h-4M9 3h6v4H9z','M8 14l2.5 2.5L16 11'],
 certificate:['M5 3h14v18l-7-3-7 3zM8 7h8M8 10h8','M14.5 14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z'],
 folder:['M3 7h7l2 2h9v11H3zM3 7V5h7l2 2h8'],
 book:['M4 5h6c1 0 2 1 2 2v14c0-2-2-3-4-3H4zM20 5h-6c-1 0-2 1-2 2v14c0-2 2-3 4-3h4z'],
 phone:['M7 3l3 5-3 3c2 4 3 5 7 7l3-3 4 3-1 3c-1 2-5 1-8-1C7 17 3 13 3 8l1-4z'],
 handHeart:['M12 11 8.5 7.5a2.7 2.7 0 0 1 3.5-4.1 2.7 2.7 0 0 1 3.5 4.1L12 11Z','M3 15h3l3-2.5h3.5a2 2 0 0 1 0 4H10M3 13v7M6 15v4l5 2h3l6.5-4.5a1.7 1.7 0 0 0-2-2.7L14 17'],
 shield:['M12 3l8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6z','M8 12l2.5 2.5L16 9'],
 grid:['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
 file:['M14 3H5v18h14V8zM14 3v5h5M8 12h8M8 16h6'],
 search:['M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM14.3 14.3 21 21'],
 graduation:['M2 9l10-5 10 5-10 5zM6 11v6c4 3 8 3 12 0v-6M22 9v7'],
 building:['M3 21h18M5 21V8l7-5 7 5v13M9 21v-4h6v4M8 10h1M15 10h1M8 14h1M15 14h1'],
 court:['M3 8h18L12 3zM3 21h18M5 18h14M7 8v10M12 8v10M17 8v10'],
 receipt:['M5 3h14v18l-3-2-4 2-4-2-3 2zM8 7h8M8 11h8M8 15h5'],
 chart:['M4 4v16h16M8 16v-4M12 16V8M16 16V5'],
 card:['M3 5h18v14H3zM6 9h4M6 12h5M6 15h4M15 9h3v5h-3z'],
 message:['M4 4h16v12h-9l-5 4v-4H4zM8 9h8M8 12h5'],
 group:['M9 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM2 20v-3c0-2 2-4 4-4s4 2 4 4v3M20 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM13 20v-3c0-2 2-4 4-4s5 2 5 4v3'],
 lock:['M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3M12 14v3']
};
const itemKeys={
 'SIMS':'monitor','가이아':'dashboard','MPAS':'dashboard','MPAS 신전산 교육영상':'playCircle','이지페이퍼2':'signature','판촉물':'gift',
 '보험금 청구서':'claim','위촉일정':'calendar','입사지원 신청':'userPlus','경력조회':'fileSearch','주차 신청·변경':'car','생·손보 시험 신청':'clipboardCheck','자료실':'folder',
 '위촉하기':'userCheck','제주도 숙소':'handHeart','보험사 긴급출동':'phone','주요 일정 안내':'calendar','SGI 보증보험':'shield','이지페이퍼 위촉시작':'signature',
 '엠금융교육센터':'graduation','정부24':'building','대법원등기소':'court','국세청홈택스':'receipt','SGI서울보증':'shield','이클린서비스':'userCheck','보험연수원':'book','보험개발원':'chart','자동차등록원부':'card','자격시험센터':'clipboardCheck','손보협회':'shield','생보협회':'group','과실비율알리미':'car','상품·비교설명안내문':'file','네이버 밴드':'message',
 'SIMS 매뉴얼':'book','보증보험 개인정보동의 매뉴얼':'shield','이지페이퍼 위촉 매뉴얼':'book'
};
export function keyFor(item){return itemKeys[item.name]||((item.category==='손해보험'||item.category==='생명보험')?'shield':'file')}
export function lineIcon(key){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 for(const [attr,value] of Object.entries({viewBox:'0 0 24 24',width:'22',height:'22',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'line-icon'}))svg.setAttribute(attr,value);
 for(const d of paths[key]||paths.file){const e=document.createElementNS(ns,'path');e.setAttribute('d',d);svg.append(e)}
 return svg
}
