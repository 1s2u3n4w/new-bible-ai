import { CONFIG } from "./config.js";

function safeParse(value, fallback) {
  try { return value ? JSON.parse(value) : fallback; } catch { return fallback; }
}
export function loadHistory() {
  const parsed = safeParse(localStorage.getItem(CONFIG.historyStorageKey), []);
  return Array.isArray(parsed) ? parsed.filter(isValidHistoryItem) : [];
}
function isValidHistoryItem(item) {
  return item && typeof item === "object" && typeof item.id === "string";
}
export function saveHistory(item) {
  const current = loadHistory();
  const next = [{ id: `hist_${Date.now()}_${Math.random().toString(36).slice(2,7)}`, ...item }, ...current]
    .slice(0, CONFIG.maxHistoryItems);
  try { localStorage.setItem(CONFIG.historyStorageKey, JSON.stringify(next)); }
  catch (error) { throw new Error("브라우저 저장 공간이 부족합니다. 오래된 기록을 정리해 주세요."); }
  return next;
}
export function removeHistory(id) {
  const next = loadHistory().filter(item => item.id !== id);
  localStorage.setItem(CONFIG.historyStorageKey, JSON.stringify(next));
  return next;
}
export function clearHistory() {
  localStorage.removeItem(CONFIG.historyStorageKey);
  return [];
}
