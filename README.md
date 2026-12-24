[README.md](https://github.com/user-attachments/files/36808474/README.md)[Uplo# 말씀 찾기 AI — GitHub Pages 배포용

기존 단일 HTML 버전의 주요 기능을 유지하면서 HTML/CSS/JavaScript 모듈로 분리한 정적 웹사이트입니다.

## 포함 기능
- AI 맞춤 성경 말씀 및 묵상 요청
- 추천 찬양과 YouTube 검색 링크
- 브라우저 음성 낭독
- 말씀 보관함 (기존 `bible_app_history` 키 호환)
- 후원 계좌 안내 및 복사 (설정 후 활성화)
- 모바일 반응형 레이아웃
- AI 응답 텍스트를 `textContent`로 출력해 HTML 삽입 위험 완화
- 요청 중복 방지, 타임아웃, 응답 데이터 검증

## 1. 설정

`js/config.js`에서 `apiEndpoint`를 현재 사용 중인 Cloudflare Worker 주소로 설정합니다.

**중요:** Gemini API 키 등 비밀키는 `config.js`, HTML, GitHub 저장소에 넣지 마세요. Cloudflare Worker의 Secrets/환경변수에 보관해야 합니다.

현재 Worker의 API 계약은 기존 코드와 동일하게 `POST { "situation": "..." }`를 전송하고, Gemini 응답의 `candidates[0].content.parts[0].text`를 읽는 방식입니다. Worker 응답 형식이 다르면 `js/api.js`의 `extractText()`를 맞춰야 합니다.

## 2. 후원 계좌 설정

`js/config.js`의 `donation` 항목을 수정합니다.

```js
donation: {
  enabled: true,
  bank: "은행명",
  account: "계좌번호",
  holder: "예금주"
}
```

공개 웹사이트에 계좌번호가 표시되므로 계좌 명의자 및 교회/운영 주체의 게시 동의를 확인하세요. 후원금 사용 목적, 문의처, 사용 내역 공개 방식도 별도 안내하는 것을 권장합니다.

## 3. GitHub Pages 배포
1. 이 폴더의 파일을 GitHub 저장소 루트에 업로드합니다.
2. 저장소의 **Settings → Pages**로 이동합니다.
3. **Deploy from a branch**를 선택합니다.
4. `main` 브랜치와 `/ (root)`를 선택하고 저장합니다.
5. 배포된 HTTPS 주소에서 API Worker의 CORS 설정이 해당 도메인을 허용하는지 확인합니다.

이 프로젝트는 빌드 단계가 없는 정적 사이트입니다. GitHub Pages의 프로젝트 하위 경로에서도 동작하도록 상대 경로를 사용합니다.

## 4. 기존 사용자 데이터 관련 주의
기존 보관함 키 `bible_app_history`를 그대로 사용합니다. 동일 브라우저·동일 도메인에서 업데이트하면 저장 기록을 읽을 수 있습니다. 단, 도메인이 바뀌거나 브라우저/기기가 바뀌면 LocalStorage는 자동 이전되지 않습니다. LocalStorage는 서버 백업이 아니므로 장기 운영 시 로그인 기반 클라우드 동기화와 내보내기/가져오기 기능을 별도로 구축해야 합니다.

## 5. 운영 전 필수 점검
- Worker에서 요청 본문 크기, 입력 길이, 허용 Origin, 사용량 제한, 악용 방지 및 로그 정책을 설정합니다.
- 공개 서비스는 API 비용이 운영자에게 청구될 수 있습니다. Worker에서 IP/세션별 rate limit, 일일 한도, 최대 출력 토큰, 캐시 등을 적용하세요.
- AI가 생성한 성경 구절은 번역본과 저작권 조건을 확인하고, 정확성을 검증하는 안내를 유지하세요.
- 교회 공식 링크로 공개하기 전 모바일/PC, 여러 브라우저, API 오류/한도 초과 상황을 테스트하세요.
- 후원금 관련 세무·회계·기부금 영수증 발급 가능 여부는 운영 주체와 관할 규정에 맞게 확인하세요.

## 파일 구조
```
.
├── index.html
├── assets/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── api.js
│   ├── config.js
│   ├── speech.js
│   ├── storage.js
│   └── ui.js
└── README.md
```
ading README.md…]()
