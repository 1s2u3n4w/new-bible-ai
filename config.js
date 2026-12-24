// 공개되어도 되는 사이트 설정만 이 파일에 둡니다.
// API 비밀키는 절대로 여기에 넣지 마세요. Cloudflare Worker Secret으로 관리하세요.
export const CONFIG = Object.freeze({
  apiEndpoint: "https://api-key.1s2u3n4w.workers.dev",
  requestTimeoutMs: 30000,
  maxInputLength: 2000,
  historyStorageKey: "bible_app_history", // 기존 이용자 데이터 호환을 위해 유지
  maxHistoryItems: 100,
  donation: {
    enabled: false, // 실제 계좌 정보 입력 후 true로 변경
    bank: "은행명 입력",
    account: "계좌번호 입력",
    holder: "예금주 입력"
  }
});
