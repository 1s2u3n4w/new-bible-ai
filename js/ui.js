import { CONFIG } from "./config.js";
import { loadHistory, saveHistory, removeHistory, clearHistory } from "./storage.js";

const $ = id => document.getElementById(id);
let currentRecommendation = null;
let toastTimer;
let historyItems = [];

export function initUI({ onRequest, speech }) {
  $("year").textContent = new Date().getFullYear();
  $("donationSection").hidden = !CONFIG.donation.enabled;
  if (CONFIG.donation.enabled) {
    $("donationBank").textContent = CONFIG.donation.bank;
    $("donationAccount").textContent = CONFIG.donation.account;
    $("donationHolder").textContent = `예금주: ${CONFIG.donation.holder}`;
    $("copyAccountButton").addEventListener("click", () => copyText(CONFIG.donation.account, "계좌번호를 복사했습니다."));
  }
  historyItems = loadHistory();
  updateCount();
  renderHistory();
  $("situationInput").addEventListener("input", e => $("charCount").textContent = `${e.target.value.length.toLocaleString()} / ${CONFIG.maxInputLength.toLocaleString()}`);
  $("submitButton").addEventListener("click", () => onRequest($("situationInput").value));
  $("situationInput").addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") onRequest(e.target.value); });
  document.querySelectorAll("[data-example]").forEach(button => button.addEventListener("click", () => {
    const input = $("situationInput");
    input.value = button.dataset.example;
    $("charCount").textContent = `${input.value.length.toLocaleString()} / ${CONFIG.maxInputLength.toLocaleString()}`;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }));
  document.querySelectorAll("[data-tab]").forEach(button => button.addEventListener("click", () => switchTab(button.dataset.tab, speech)));
  $("audioButton").addEventListener("click", () => speech.toggle(currentRecommendation));
  $("copyButton").addEventListener("click", () => currentRecommendation && copyText(formatCopy(currentRecommendation), "말씀과 묵상을 복사했습니다."));
  $("clearHistoryButton").addEventListener("click", async () => {
    if (!historyItems.length) return;
    const dialog = $("confirmDialog");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else if (confirm("보관함을 비울까요?")) { historyItems = clearHistory(); renderHistory(); }
  });
  $("confirmDialog").addEventListener("close", () => {
    if ($("confirmDialog").returnValue === "confirm") { historyItems = clearHistory(); renderHistory(); toast("보관함을 비웠습니다."); }
  });
}
export function setLoading(loading) {
  $("loadingPanel").hidden = !loading;
  $("submitButton").disabled = loading;
  $("submitButton").querySelector("span").textContent = loading ? "말씀을 찾는 중..." : "말씀 찾기";
}
export function showRecommendation(data, situation) {
  currentRecommendation = data;
  $("resultTag").textContent = data.theme_tag;
  $("resultTitle").textContent = data.title;
  $("verseReference").textContent = data.verse_reference;
  $("verseText").textContent = data.verse_text;
  $("reflectionBody").textContent = data.reflection_body;
  const praiseVisible = Boolean(data.praise_title);
  $("praisePanel").hidden = !praiseVisible;
  if (praiseVisible) {
    $("praiseTitle").textContent = data.praise_title;
    $("praiseArtist").textContent = data.praise_artist || "찬양";
    $("praiseReason").textContent = data.praise_reason;
    $("youtubeLink").href = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${data.praise_artist} ${data.praise_title}`)}`;
  }
  try {
    historyItems = saveHistory({ situation, ...data, date: new Date().toISOString() });
    updateCount(); renderHistory();
  } catch (error) { toast(error.message); }
  $("resultPanel").hidden = false;
  $("resultPanel").scrollIntoView({ behavior: "smooth", block: "start" });
}
export function showError(message) { toast(message); }
export function showToast(message) { toast(message); }
function switchTab(tab, speech) {
  speech.stop();
  const history = tab === "history";
  $("recommendView").hidden = history;
  $("historyView").hidden = !history;
  document.querySelectorAll("[data-tab]").forEach(button => button.classList.toggle("is-active", button.dataset.tab === tab));
  if (history) renderHistory();
}
function updateCount() { $("historyCount").textContent = historyItems.length; }
function renderHistory() {
  const list = $("historyList");
  list.replaceChildren();
  $("emptyHistory").hidden = historyItems.length > 0;
  historyItems.forEach(item => {
    const article = document.createElement("article"); article.className = "history-item";
    const summary = document.createElement("button"); summary.className = "history-summary"; summary.type = "button";
    const left = document.createElement("span");
    const title = document.createElement("strong"); title.textContent = item.title || "오늘의 묵상";
    const reference = document.createElement("small"); reference.textContent = item.verse_reference || "";
    left.append(title, reference);
    const date = document.createElement("span"); date.className = "history-meta"; date.textContent = item.date ? new Date(item.date).toLocaleDateString("ko-KR") : "";
    summary.append(left, date);
    const detail = document.createElement("div"); detail.className = "history-detail"; detail.hidden = true;
    const verse = document.createElement("blockquote"); verse.textContent = item.verse_text || "";
    const reflection = document.createElement("p"); reflection.textContent = item.reflection_body || "";
    const remove = document.createElement("button"); remove.className = "history-delete"; remove.type = "button"; remove.textContent = "이 기록 삭제";
    remove.addEventListener("click", () => { historyItems = removeHistory(item.id); renderHistory(); toast("기록을 삭제했습니다."); });
    detail.append(verse, reflection);
    if (item.praise_title) { const praise = document.createElement("p"); praise.textContent = `추천 찬양: ${item.praise_title} · ${item.praise_artist || ""}`; detail.append(praise); }
    detail.append(remove);
    summary.addEventListener("click", () => { detail.hidden = !detail.hidden; });
    article.append(summary, detail); list.append(article);
  });
  updateCount();
}
function formatCopy(data) {
  return `[${data.title}]\n${data.verse_reference}\n"${data.verse_text}"\n\n${data.reflection_body}${data.praise_title ? `\n\n추천 찬양: ${data.praise_title} - ${data.praise_artist}\n${data.praise_reason}` : ""}`;
}
async function copyText(value, success) {
  try { await navigator.clipboard.writeText(value); toast(success); }
  catch { toast("복사할 수 없습니다. 브라우저 권한을 확인해 주세요."); }
}
function toast(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}
