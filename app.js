import { CONFIG } from "./config.js";
import { getRecommendation } from "./api.js";
import { initUI, setLoading, showRecommendation, showError } from "./ui.js";
import { createSpeech } from "./speech.js";

const speech = createSpeech();
let activeController = null;
initUI({ speech, onRequest: requestRecommendation });

async function requestRecommendation(rawSituation) {
  const situation = String(rawSituation || "").trim();
  if (!situation) { showError("오늘의 상황이나 마음을 먼저 작성해 주세요."); return; }
  if (situation.length > CONFIG.maxInputLength) { showError(`${CONFIG.maxInputLength.toLocaleString()}자 이하로 입력해 주세요.`); return; }
  // 연속 클릭으로 중복 요청이 발생하지 않도록 처리합니다.
  if (activeController) return;
  activeController = new AbortController();
  speech.stop();
  setLoading(true);
  try {
    const result = await getRecommendation(situation, activeController.signal);
    showRecommendation(result, situation);
  } catch (error) {
    console.error("Recommendation request failed:", error);
    showError(error.message || "말씀을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
  } finally {
    activeController = null;
    setLoading(false);
  }
}
