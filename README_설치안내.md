# 라온사업부 업무지원센터 — 2026년 12월 Netlify 전환용

## 적용된 내용
- 메인 화면에서 가이아(기존 업무 전산) 및 SIMS 사용, 증명서 발급 요청 복원
- MPAS 교육영상과 최초 로그인 안내는 숨김. 1월 전환 시 public/portal-data.mjs의 `USE_MPAS = false`를 `true`로 변경하면 MPAS·교육영상·팝업이 다시 표시되고 증명서 발급 요청은 제외됩니다.
- 제주 숙소 차량 사용 여부 선택 및 날짜 검증, 구글폼 신청, 카카오톡 안내 유지
- 구글 캘린더 일정과 예약 조회, 노션 자료실 목록 조회: Netlify Functions의 동일 경로 `/api/availability`, `/api/schedule`, `/api/library`로 구현
- 기존 홈페이지에서 가져온 매뉴얼 4개는 public/doc-download/manual에 저장했습니다. 상대 경로로 연결되어 테스트 도메인에서도 동작합니다.
- 공개 화면에는 연결 인증값을 넣지 않았습니다. 기존 Cloudflare 전용 D1 저장소 및 연결 설정 화면은 Netlify에 이식하지 않고, 서버 환경 변수로 대신합니다.

## 먼저: 기존 운영 홈페이지 보호
현재 www.m-happy.co.kr 및 기존 Netlify 프로젝트는 변경하지 않습니다.
기존 Git 저장소의 전체 백업을 별도로 유지합니다. 원래 운영 브랜치에서 곧바로 파일을 덮어쓰지 마세요.
압축을 푼 폴더에는 .git이 없습니다. 기존 저장소에서 새 테스트 브랜치를 만든 후 제공된 파일을 루트에 복사하세요(기존 .git은 그대로 유지). 원래 운영 홈페이지와 별도 Netlify 테스트 프로젝트를 만든 뒤 이 브랜치를 연결하는 방식을 권장합니다. 기존 도메인은 테스트 프로젝트에 연결하지 않습니다.

예시 (Git 저장소 루트에서 실행):
`git status` (기존 변경사항 확인 및 백업)
`git switch -c renewal-dec-test`
이 압축의 README, public, netlify, tests, netlify.toml, package.json, .gitignore 내용을 복사합니다. 기존 저장소의 .gitignore는 필요한 규칙을 병합합니다.
`npm test`
`git add public netlify tests netlify.toml package.json .gitignore README_설치안내.md`
`git commit -m "라온 업무지원센터 리뉴얼 12월 테스트"`
`git push -u origin renewal-dec-test`
**기존 저장소에 다른 중요 코드나 환경 파일이 있을 수 있으므로 삭제하지 마세요.** 기존 설정(특히 netlify.toml)에 추가 기능이 있다면 먼저 내용을 비교하세요.

## Netlify 설정
Netlify에서 기존 Git 저장소의 테스트 브랜치를 연결한 별도 테스트 프로젝트 또는 기존 프로젝트의 브랜치 배포를 사용합니다.
- Publish directory: public
- Functions directory: netlify/functions
- Node.js: 22
- Build command: 없음 (정적 HTML/CSS/JS, 별도 빌드 불필요)

Netlify 프로젝트의 Environment variables에서 다음 세 값을 등록합니다. 실제 비밀값은 이메일, 공개 채팅, Git 등에 올리지 않습니다.

| 변수 이름 | 어디에서 확인하나요? |
| --- | --- |
| RAON_BOOKING_API_URL | 기존에 배포한 Google Apps Script 웹 앱 실행 URL(/exec) |
| RAON_AVAILABILITY_TOKEN | Apps Script 프로젝트 설정 → 스크립트 속성에 저장한 동일 이름의 인증값 |
| RAON_NOTION_TOKEN | 노션의 라온 자료실 읽기 전용 내부 연결 인증값 |

Functions 실행 시 사용 가능한 환경으로 지정하세요. 테스트 배포에 필요한 컨텍스트에도 설정하고 재배포합니다. .env.example은 변수명 참고용일 뿐입니다. 실제 값을 .env.example 또는 netlify.toml에 입력하지 마세요.
노션 연결이 해당 자료실 DB에 읽기 접근 권한을 부여받았는지 확인하세요. 사내 개인정보가 있는 비공개 자료는 사이트에 게시하지 않습니다.
토큰이 없으면 예약·일정은 조회 불가 처리되고 예약 신청이 비활성화됩니다. 자료실은 기존 공개 자료 목록으로 표시됩니다.

## 테스트 후 정식 전환
1. Netlify 테스트 URL을 PC·휴대폰 실제 브라우저에서 열고 가이아, SIMS, 신청양식, 보험금 청구서, 매뉴얼, 보험사 검색을 확인합니다.
2. 실제 시상/급여 일정과 캘린더 예약/예약확정/예약불가 표시를 대조합니다. 차량 사용 여부를 바꿔 날짜를 선택해 구글폼 미리 채워진 정보가 맞는지 확인합니다. 실예약을 제출하지 않고도 링크 확인 가능합니다.
3. 노션 자료실 최신 목록과 공개 링크 확인, 비공개 자료가 노출되지 않는지 확인합니다.
4. 이상이 없으면 기존 Netlify 운영 프로젝트의 배포 브랜치에 변경을 병합하고 기존 도메인에서 확인합니다.
5. 2027년 1월 MPAS 전환 시 위 설정을 변경하고 다시 테스트 후 Git push 합니다.

## 검증 범위
npm test로 서버의 읽기 전용 API 3개에 대해 정상/미설정/오류/응답 개인정보 제외/신뢰하지 않는 리다이렉트 차단을 모의 검증했습니다. 실제 Netlify 계정에 배포하거나 실제 API 토큰을 입력하지 않았으므로 운영 기능은 테스트 URL에서 추가 검증해야 합니다. Netlify 함수의 요청 제한은 인스턴스 메모리 기반 보조 보호이며, 필요하면 운영 요금제의 제한/모니터링 기능을 추가로 설정하세요.

## 참고 문서
- https://docs.netlify.com/build/functions/configuration/
- https://docs.netlify.com/build/functions/environment-variables/
- https://docs.netlify.com/manage/routing/headers/
