# 라온 업무지원센터 12월 추가 업데이트

기존 12월 Netlify 배포용 프로젝트에 덮어쓰는 변경 파일만 들어 있습니다. 
메인 화면의 네이버·다음 바로가기(자주 찾는 사이트)는 **추가하지 않았습니다**.
기존 가이아, SIMS, 신청·양식, 업무지원, 예약, 자료실, 캘린더 연동 설정은 그대로 유지합니다.

## 1. 반영 전 관리자 확인
- Google Analytics 웹 측정 ID: G-EG6XWF5LEJ
- 웹 스트림의 향상된 측정: 사용 중지 (완료했다고 하신 설정)
- 관리 → 데이터 수집: Google 신호 데이터, 사용자 제공 데이터 수집, 광고 개인 최적화 관련 설정은 사용하지 않도록 확인합니다. Ads와 연결하지 않습니다.
- 데이터 보관 기간은 업무상 필요한 범위로 설정합니다. 이벤트 수준 세부 데이터는 우선 2개월을 권장합니다.
- 회사의 승인을 받은 운영 정책, 개인정보처리방침, 보관/삭제 기간, 국외 처리에 관한 안내 및 담당 연락처를 검토합니다. 홈페이지에 넣은 통계/의견 접수 안내와 선택 창은 기술적 초안이며 회사의 전체 개인정보처리방침을 대체하지 않습니다.
- Netlify 프로젝트(www.m-happy.co.kr)의 Forms → Enable form detection을 켭니다. https://docs.netlify.com/manage/forms/setup/
  이미 켜져 있으면 그대로 둡니다.

## 2. 파일 복사 및 기존 방식으로 배포
1. ZIP을 압축 해제합니다.
2. 압축 안의 public 폴더와 tests 폴더를 기존 바탕화면 m-happy 폴더에 복사하여 같은 이름의 파일만 덮어씁니다.
   README 파일은 참고용으로 복사해도 됩니다.
3. 기존 .git, .env, 앱스 스크립트, Netlify 환경 변수, netlify.toml 및 도메인 설정은 건드리지 않습니다.
4. m-happy 폴더에서 Git Bash Here를 실행하고 아래를 입력합니다.

```bash
git status -sb
git branch --show-current
git diff --stat
git add public/_headers public/index.html public/portal.css public/portal.js public/feedback.js public/analytics.mjs tests/analytics.test.mjs
git status -sb
git commit -m "의견 접수 및 이용 통계 추가"
git push origin master
```

master가 운영 브랜치인지 먼저 확인합니다. 예상하지 못한 파일이 많거나 다른 브랜치라면 commit/push 전에 중단합니다.
Netlify에서 Published 확인 후 www.m-happy.co.kr로 접속합니다.
이 ZIP은 12월 배포용 기준의 변경분입니다. 1월 전산 설정 파일(portal-data.mjs)이나 기타 운영 API는 변경하지 않습니다.

## 3. Netlify 메일 알림 연결
Netlify Forms에서 site-feedback 양식이 인식되는지 확인합니다. 프로젝트 알림 설정에서 Form submission notification / Email notification을 추가하고 수신할 관리자 메일 주소를 입력합니다.
실제 홈페이지에서 임의 테스트 의견을 한 번 제출해 양식 접수, 완료 팝업, 메일 수신을 확인하고 테스트 접수 내역을 정리합니다.
이메일 주소는 HTML에 공개하지 않습니다. 실제 알림 수신은 아직 미설정/미검증입니다. Forms 사용량과 요금 정책도 프로젝트 요금제에서 확인합니다.

## 4. GA4 통계 검증
운영 도메인 www.m-happy.co.kr (또는 m-happy.co.kr)의 HTTPS 최상위 화면만 실제 GA4를 로드합니다. 테스트 배포, 파일 미리보기, 모바일 iframe에는 실제 조회 데이터를 전송하지 않습니다.
- 첫 방문 → 동의 안 함: GA4 태그를 로드하지 않고 모든 업무 기능 정상 사용 확인.
- 하단 개인정보·이용 통계 안내 → 동의함: GA4 관리자 보고서의 실시간 이벤트에서 page_view 확인.
- 예: 보험금 청구서, 특정 보험사 버튼, 메뉴 탭 클릭 → raon_click 이벤트 확인.
- 검색은 입력 횟수만: raon_search. 원문이나 결과값은 전송하지 않음.
- 내부 신청 링크 클릭 등은 raon_click, 의견 접수 성공은 raon_feedback_sent.
- 긴 페이지의 90% 지점 도달은 raon_scroll, HTML 내장 영상 시작은 raon_video_play.
- 통계 선택 해제 후 데이터 전송 중지 확인. 동의 쿠키 식별자를 정리합니다.
- 실제 외부 전산 접속 성공, Notion 동영상 재생, 외부 Google Form 제출, 전화 연결 또는 다운로드 완료 여부는 알 수 없습니다. 해당 링크 클릭만 측정합니다.
- 광고·추적 차단 브라우저, 동의 거부 방문자는 집계되지 않을 수 있습니다.
- GA4 자체에서 처리하는 표준 정보(쿠키 식별자, 기기/브라우저, 대략적인 위치 등)는 Google 공식 안내를 확인합니다.

## 5. 기능별 순위 보고서
관리 → 데이터 표시 → 맞춤 정의 → 맞춤 측정기준 만들기. 다음 4개를 **이벤트 범위**로 각각 등록합니다.
| 측정기준 이름 | 이벤트 매개변수 |
|---|---|
| 이용 기능 | feature_name |
| 기능 분류 | feature_group |
| 동작 종류 | action_type |
| 이용 화면 | raon_screen |

등록 후 일반 보고서/탐색에 반영되기까지 시간이 걸릴 수 있습니다. 탐색에서 행은 이용 기능, 값은 이벤트 수, 필터는 이벤트 이름 raon_click으로 구성하면 기능별 클릭 순위를 볼 수 있습니다. 의견 접수 건수 전체는 GA4가 아닌 Netlify Forms를 기준으로 확인합니다.
기존 보안 헤더는 유지하되 Google Analytics 동작에 필요한 Google 도메인만 추가했습니다.
공식 문서: https://support.google.com/analytics/answer/14240153

## 로컬 검증
기존 API 모의 테스트 및 다음 테스트를 실행했습니다.
```bash
npm test
node tests/analytics.test.mjs
```
실제 GA4 서버 수신, 실제 Netlify Forms 접수 및 이메일 발송, 지원 기기별 화면 점검은 운영 배포 후 진행해야 합니다.
