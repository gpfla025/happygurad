// 2026년 12월용 설정. 2027년 1월 전환 시 true로 변경합니다.
export const USE_MPAS = false;
const claimForm = {
      "name": "보험금 청구서",
      "url": "https://zesty-entrance-b92.notion.site/15eca44d6aef80cf9a90f0d5297e2453",
      "description": "보험사별 보험금 청구 양식",
      "tag": "보험청구 보험금청구 보험청구서 청구양식 보험금 청구서 보험금 접수",
      "category": "신청·양식",
      "icon": "claim"
    };

export const data = {
  "emergency": [
    {"id":"nonlife-01","phone":"1566-7711","aliases":"메리츠화재 메리츠"},
    {"id":"nonlife-05","phone":"1588-5114","aliases":"삼성화재 삼성"},
    {"id":"nonlife-02","phone":"1588-0100","aliases":"DB손해보험 동부화재 디비 동부"},
    {"id":"nonlife-03","phone":"1544-0114","aliases":"KB손해보험 케이비 LIG"},
    {"id":"nonlife-04","phone":"1588-5656","aliases":"현대해상 현대"},
    {"id":"nonlife-07","phone":"1566-8000","aliases":"한화손해보험 한화"},
    {"id":"nonlife-06","phone":"1688-1688","aliases":"흥국화재 흥국"},
    {"id":"nonlife-08","phone":"1588-3344","aliases":"롯데손해보험 롯데"},
    {"id":"nonlife-09","name":"예별손해보험","detail":"구 MG손보","wordmark":"예별","phone":"1588-5959","aliases":"MG손해보험 MG손보 엠지 예별"},
    {"id":"nonlife-12","phone":"1566-3000","aliases":"하나손해보험 하나"}
  ],
  "insurers": [
    {
      "id": "nonlife-01",
      "name": "메리츠화재",
      "category": "손해보험",
      "url": "https://sales.meritzfire.com",
      "logo": "assets/nonlife-01.png"
    },
    {
      "id": "nonlife-02",
      "name": "DB손보",
      "category": "손해보험",
      "url": "https://www.mdbins.com/",
      "logo": "assets/nonlife-02.png"
    },
    {
      "id": "nonlife-03",
      "name": "KB손보",
      "category": "손해보험",
      "url": "https://nsales.kbinsure.co.kr/eus/ch/ch_index.jsp",
      "logo": "assets/nonlife-03.png"
    },
    {
      "id": "nonlife-04",
      "name": "현대해상",
      "category": "손해보험",
      "url": "https://sp.hi.co.kr",
      "logo": "assets/nonlife-04.png"
    },
    {
      "id": "nonlife-05",
      "name": "삼성화재",
      "category": "손해보험",
      "url": "https://erp.samsungfire.com/irj/servlet/prt/portal/prtroot/logon.LogonPage",
      "logo": "assets/nonlife-05.png"
    },
    {
      "id": "nonlife-06",
      "name": "흥국화재",
      "category": "손해보험",
      "url": "https://sales.heungkukfire.co.kr",
      "logo": "assets/nonlife-06.png"
    },
    {
      "id": "nonlife-07",
      "name": "한화손보",
      "category": "손해보험",
      "url": "https://portal.hwgeneralins.com",
      "logo": "assets/nonlife-07.png"
    },
    {
      "id": "nonlife-08",
      "name": "롯데손보",
      "category": "손해보험",
      "url": "https://lottero.lotteins.co.kr",
      "logo": "assets/nonlife-08.png"
    },
    {
      "id": "nonlife-09",
      "name": "MG손보",
      "category": "손해보험",
      "url": "https://mganet.mggeneralins.com",
      "logo": "assets/nonlife-09.png"
    },
    {
      "id": "nonlife-10",
      "name": "AIG손보",
      "category": "손해보험",
      "url": "https://aigen-ga.aig.co.kr",
      "logo": "assets/nonlife-10.png"
    },
    {
      "id": "nonlife-11",
      "name": "농협손보",
      "category": "손해보험",
      "url": "https://ss.nhfire.co.kr/",
      "logo": "assets/nonlife-11.png"
    },
    {
      "id": "nonlife-12",
      "name": "하나손보",
      "category": "손해보험",
      "url": "https://sfa.saleshana.com/",
      "logo": "assets/nonlife-12.png"
    },
    {
      "id": "life-01",
      "name": "동양생명",
      "category": "생명보험",
      "url": "https://1004.myangel.co.kr",
      "logo": "assets/life-01.png"
    },
    {
      "id": "life-02",
      "name": "DB생명",
      "category": "생명보험",
      "url": "https://etopia.idblife.com/",
      "logo": "assets/life-02.png"
    },
    {
      "id": "life-03",
      "name": "삼성생명",
      "category": "생명보험",
      "url": "https://ga.samsunglife.com/",
      "logo": "assets/life-03.png"
    },
    {
      "id": "life-04",
      "name": "신한생명",
      "category": "생명보험",
      "url": "https://ga.shinhanlife.co.kr",
      "logo": "assets/life-04.png"
    },
    {
      "id": "life-05",
      "name": "한화생명",
      "category": "생명보험",
      "url": "https://hmp.hanwhalife.com/online/ga",
      "logo": "assets/life-05.png"
    },
    {
      "id": "life-06",
      "name": "메트라이프",
      "category": "생명보험",
      "url": "https://metplus.metlife.co.kr",
      "logo": "assets/life-06.png"
    },
    {
      "id": "life-07",
      "name": "농협생명",
      "category": "생명보험",
      "url": "https://www.nhlife.co.kr/nhsmart.nhl",
      "logo": "assets/life-07.png"
    },
    {
      "id": "life-08",
      "name": "ABL생명",
      "category": "생명보험",
      "url": "https://ga.abllife.co.kr/ui2/login/login.jsp",
      "logo": "assets/life-08.png"
    },
    {
      "id": "life-09",
      "name": "KB라이프",
      "category": "생명보험",
      "url": "https://sfa.kblife.co.kr/",
      "logo": "assets/life-09.png"
    },
    {
      "id": "life-10",
      "name": "흥국생명",
      "category": "생명보험",
      "url": "https://sales.heungkuklife.co.kr//",
      "logo": "assets/life-10.png"
    },
    {
      "id": "life-11",
      "name": "KDB생명",
      "category": "생명보험",
      "url": "https://sfa.kdblife.co.kr/",
      "logo": "assets/life-11.png"
    },
    {
      "id": "life-12",
      "name": "iM라이프",
      "category": "생명보험",
      "url": "https://fgs.imlifeins.co.kr:8443/",
      "logo": "assets/life-12.png"
    },
    {
      "id": "life-13",
      "name": "라이나생명",
      "category": "생명보험",
      "url": "https://ga.lina.co.kr",
      "logo": "assets/life-13.png"
    },
    {
      "id": "life-14",
      "name": "미래에셋생명",
      "category": "생명보험",
      "url": "https://www.loveageplan.com",
      "logo": "assets/life-14.png"
    },
    {
      "id": "life-15",
      "name": "교보생명",
      "category": "생명보험",
      "url": "https://ga.kyobo.com/",
      "logo": "assets/life-15.png"
    },
    {
      "id": "life-16",
      "name": "카디프생명",
      "category": "생명보험",
      "url": "https://ga.cardif.co.kr/login/loginForm.do",
      "logo": "assets/life-16.png"
    },
    {
      "id": "life-17",
      "name": "하나생명",
      "category": "생명보험",
      "url": "https://ga.hanalife.co.kr/",
      "logo": "assets/life-17.png"
    },
    {
      "id": "life-aia",
      "name": "AIA생명",
      "category": "생명보험",
      "url": "https://omni.aia.co.kr/imap/login",
      "wordmark": "AIA"
    }
  ],
  "support": [
    {
      "name": "엠금융교육센터",
      "url": "https://www.emfs.co.kr/support#SupportSection2",
      "category": "업무지원"
    },
    {
      "name": "정부24",
      "url": "https://www.gov.kr/nlogin",
      "category": "업무지원"
    },
    {
      "name": "대법원등기소",
      "url": "https://efamily.scourt.go.kr/index.jsp",
      "category": "업무지원"
    },
    {
      "name": "국세청홈택스",
      "url": "https://www.hometax.go.kr",
      "category": "업무지원"
    },
    {
      "name": "SGI서울보증",
      "url": "https://sgic.co.kr/",
      "category": "업무지원"
    },
    {
      "name": "이클린서비스",
      "url": "https://www.e-cleanins.or.kr",
      "category": "업무지원"
    },
    {
      "name": "보험연수원",
      "url": "https://is.in.or.kr/",
      "category": "업무지원"
    },
    {
      "name": "보험개발원",
      "url": "https://iics.kidi.or.kr/insuUserReal/viewInsuUserReal.do",
      "category": "업무지원"
    },
    {
      "name": "자동차등록원부",
      "url": "https://www.ecar.go.kr/Services",
      "category": "업무지원"
    },
    {
      "name": "자격시험센터",
      "url": "https://exam.insure.or.kr",
      "category": "업무지원"
    },
    {
      "name": "손보협회",
      "url": "https://www.knia.or.kr",
      "category": "업무지원"
    },
    {
      "name": "생보협회",
      "url": "https://www.klia.or.kr",
      "category": "업무지원"
    },
    {
      "name": "과실비율알리미",
      "url": "https://pf.kakao.com/_MbXxmT",
      "category": "업무지원"
    },
    {
      "name": "상품·비교설명안내문",
      "url": "/doc-download/manual/%EB%B3%B4%ED%97%98%EC%83%81%ED%92%88%EB%B9%84%EA%B5%90%EC%84%A4%EB%AA%85%EC%95%88%EB%82%B4%EB%AC%B8_ver2.pdf",
      "category": "업무지원"
    },
    {
      "name": "네이버 밴드",
      "url": "https://band.us/",
      "category": "업무지원"
    }
  ],
  "forms": [
    claimForm,
    {
      "name": "위촉일정",
      "url": "https://zesty-entrance-b92.notion.site/48514dc8f82347b59fadcae3ce0a0a13",
      "description": "위촉 일정 및 접수 확인",
      "category": "신청·양식",
      "icon": "calendar"
    },
    {
      "name": "입사지원 신청",
      "url": "https://docs.google.com/forms/d/e/1FAIpQLSclSrTf3p74N8iNoiPSc6JTpTRNH094eXCStMJMb0MtcPnBwA/viewform",
      "description": "신규 위촉 전 입사지원서 제출",
      "category": "신청·양식",
      "icon": "person"
    },
    {
      "name": "경력조회",
      "url": "https://docs.google.com/forms/d/e/1FAIpQLScKUJVVpgz4VDjAvHhMpEtVtwn8RvDIoA7koFbhj4eKgq4szQ/viewform",
      "description": "위촉 전 보험 경력 확인 요청",
      "category": "신청·양식",
      "icon": "file"
    },
    {
      "name": "주차 신청·변경",
      "url": "https://zesty-entrance-b92.notion.site/2e3ca44d6aef80dab3b0e352d7d4389b",
      "description": "주차 등록 및 변경 신청",
      "category": "신청·양식",
      "icon": "parking-car"
    },
    {
      "name": "생·손보 시험 신청",
      "url": "https://docs.google.com/forms/d/e/1FAIpQLSdCQHMzAyqfMpa6F6aShiNJmQ_tcTUoLdNc9WyQ9D84f1rMVg/viewform",
      "description": "보험 자격시험 응시 신청",
      "category": "신청·양식",
      "icon": "check"
    },
    {
      "name": "자료실",
      "url": "#library",
      "description": "기존 공지 및 업무 자료 확인",
      "category": "업무지원",
      "icon": "folder"
    }
  ],
  "quick": [
    {
      "name": "MPAS",
      "url": "https://mpas.emfs.co.kr/login",
      "description": "신전산(27.1월부터 사용)",
      "tag": "엠파스 신전산 증명서 발급 요청",
      "icon": "system",
      "category": "업무전산"
    },
    {
      "name": "SIMS",
      "url": "https://sim.insuman.co.kr/",
      "description": "구전산",
      "tag": "영업전산",
      "icon": "system",
      "category": "업무전산"
    },
    {
      "name": "이지페이퍼2",
      "url": "https://www.easypaper.co.kr/ezp-2/login",
      "description": "전자 문서 · 온라인 위촉",
      "tag": "전자서명",
      "icon": "file",
      "category": "업무전산"
    },
    {
      "name": "판촉물",
      "url": "https://cafe.daum.net/happy-1472",
      "description": "판촉물 및 지원 자료",
      "tag": "업무지원 판촉용품 사은품 다음 카페",
      "icon": "box",
      "category": "업무지원"
    }
  ],
  "libraryLinks": [],
  "manuals": [
    {
      "name": "SIMS 매뉴얼",
      "url": "/doc-download/manual/manual_sims.pdf",
      "category": "자료"
    },
    {
      "name": "보증보험 개인정보동의 매뉴얼",
      "url": "/doc-download/manual/%EB%B3%B4%EC%A6%9D%EB%B3%B4%ED%97%98%EA%B0%9C%EC%9D%B8%EC%A0%95%EB%B3%B4%EB%8F%99%EC%9D%98%EB%A9%94%EB%89%B4%EC%96%BC.jpg",
      "category": "자료"
    },
    {
      "name": "이지페이퍼 위촉 매뉴얼",
      "url": "/doc-download/manual/%EC%97%A0%EA%B8%88%EC%9C%B5%EB%8C%80%EA%B5%AC%EB%B3%B8%EB%B6%80_Easypaper%20%EC%9C%84%EC%B4%89manual.pdf",
      "category": "자료"
    },
    {
      "name": "MPAS 신전산 교육영상",
      "url": "https://zesty-entrance-b92.notion.site/MPAS-439ca44d6aef802589e1d930037829e7?source=copy_link",
      "description": "설계사 교육자료",
      "tag": "엠파스 신전산 새전산 교육 영상 동영상 사용법 매뉴얼",
      "category": "교육자료"
    }
  ],
  "other": [
    {
      "name": "위촉하기",
      "url": "#commission",
      "category": "신청·양식",
      "description": "위촉 절차 및 매뉴얼",
      "icon": "person"
    },
    {
      "name": "제주도 숙소",
      "url": "#booking",
      "category": "복지",
      "description": "차량 조건 · 숙소 예약 가능 날짜 확인",
      "icon": "handHeart"
    },
    {
      "name": "보험사 긴급출동",
      "url": "#emergency",
      "category": "업무지원",
      "description": "차량 사고·고장 시 보험사 연락처 확인",
      "icon": "car"
    },
    {
      "name": "주요 일정 안내",
      "url": "#schedule",
      "category": "업무지원",
      "description": "일정 연동 예정",
      "icon": "calendar"
    },
    {
      "name": "SGI 보증보험",
      "url": "https://www.sgic.co.kr/chp/main.mvc",
      "category": "위촉"
    },
    {
      "name": "이지페이퍼 위촉시작",
      "url": "https://www.easypaper.co.kr/mfs",
      "category": "위촉"
    }
  ]
};

// 12월에는 기존 전산 및 증명서 발급 신청을 유지하고 MPAS 자료는 검색/메뉴에서 제외합니다.
if (!USE_MPAS) {
  data.quick[0] = {name:'가이아', url:'https://ap2.gaiasystem.co.kr/mfweb/', description:'기존 업무 전산', tag:'GAIA 가이아', icon:'system', category:'업무전산'};
  data.quick[1].description = '기존 영업 전산';
  data.forms.splice(data.forms.findIndex(x=>x.name==='자료실'),0,{name:'증명서 발급 요청',url:'https://docs.google.com/forms/d/e/1FAIpQLSfhzvWOXkkuSUHG804I06sDvaAFYsfgnyKXTcu-NDy-4ksJuA/viewform',description:'업무 관련 증명서 발급',category:'신청·양식',icon:'file'});
  data.manuals = data.manuals.filter(x=>x.name!=='MPAS 신전산 교육영상');
}
