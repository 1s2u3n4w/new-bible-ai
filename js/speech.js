export function createSpeech() {
  let active = false;
  function stop() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    active = false;
    const button = document.getElementById("audioButton");
    if (button) button.textContent = "▷ 낭독";
  }
  function toggle(data) {
    if (!data) return;
    if (!("speechSynthesis" in window)) { alert("이 브라우저에서는 음성 낭독을 지원하지 않습니다."); return; }
    if (active) { stop(); return; }
    stop();
    const text = `${data.title}. ${data.verse_reference}. ${data.verse_text}. ${data.reflection_body}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ko-KR"; utterance.rate = 0.92;
    utterance.onend = () => { active = false; document.getElementById("audioButton").textContent = "▷ 낭독"; };
    utterance.onerror = () => stop();
    active = true; document.getElementById("audioButton").textContent = "■ 낭독 정지";
    window.speechSynthesis.speak(utterance);
  }
  return { stop, toggle };
}
