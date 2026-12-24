import { CONFIG } from "./config.js";

function extractText(payload) {
  // 기존 Worker가 Gemini 원본 응답을 반환하는 구조를 우선 지원합니다.
  if (typeof payload?.text === "string") return payload.text;
  return payload?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("\n") || "";
}
function parseModelJson(raw) {
  const cleaned = raw.replace(/```(?:json)?/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{"), end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("AI 응답 형식이 올바르지 않습니다. 다시 시도해 주세요.");
  return JSON.parse(cleaned.slice(start, end + 1));
}
export async function getRecommendation(situation, signal) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CONFIG.requestTimeoutMs);
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener("abort", abortFromCaller, { once: true });
  try {
    const response = await fetch(CONFIG.apiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ situation }),
      signal: controller.signal
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.error) {
      const message = typeof payload.error === "string" ? payload.error : payload.error?.message;
      throw new Error(message || `서버 오류가 발생했습니다. (${response.status})`);
    }
    const raw = extractText(payload);
    if (!raw) throw new Error("AI 응답이 비어 있습니다. 잠시 후 다시 시도해 주세요.");
    return validateRecommendation(parseModelJson(raw));
  } catch (error) {
    if (error.name === "AbortError") throw new Error("요청 시간이 초과되었거나 취소되었습니다. 잠시 후 다시 시도해 주세요.");
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}
function validateRecommendation(data) {
  const fields = ["verse_reference", "verse_text", "reflection_body"];
  for (const field of fields) {
    if (typeof data[field] !== "string" || !data[field].trim()) {
      throw new Error(`AI 응답에 필수 항목(${field})이 없습니다. 다시 시도해 주세요.`);
    }
  }
  return {
    title: safeText(data.title, "오늘의 묵상"),
    theme_tag: safeText(data.theme_tag, "#오늘의말씀"),
    verse_reference: safeText(data.verse_reference, ""),
    verse_text: safeText(data.verse_text, ""),
    reflection_body: safeText(data.reflection_body, ""),
    praise_title: safeText(data.praise_title, ""),
    praise_artist: safeText(data.praise_artist, ""),
    praise_reason: safeText(data.praise_reason, "")
  };
}
function safeText(value, fallback) {
  return typeof value === "string" ? value.trim().slice(0, 12000) : fallback;
}
