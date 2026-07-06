// Claude Max 使用心得分享 — 互動：進度條 / 導覽點 / 鍵盤 / 進場動畫
(function () {
  "use strict";

  const deck = document.getElementById("deck");
  const bar = document.getElementById("progressBar");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = Array.from(document.querySelectorAll(".dots__item"));
  let current = 0;
  let ticking = false;

  // ---- 進度條（依捲動位置）----
  function updateProgress() {
    const max = deck.scrollHeight - deck.clientHeight;
    const pct = max > 0 ? (deck.scrollTop / max) * 100 : 0;
    bar.style.width = pct.toFixed(2) + "%";
    ticking = false;
  }
  deck.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );

  // ---- 目前段落偵測：高亮導覽點 + 觸發進場 ----
  const io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        const idx = slides.indexOf(entry.target);
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          current = idx;
          slides.forEach(function (s, i) { s.classList.toggle("is-active", i === idx); });
          dots.forEach(function (d, i) { d.classList.toggle("is-active", i === idx); });
        }
      });
    },
    { root: deck, threshold: [0.5] }
  );
  slides.forEach(function (s) { io.observe(s); });

  // 首屏立即啟用（避免載入時還沒觸發 observer）
  slides[0].classList.add("is-active");
  dots[0].classList.add("is-active");
  updateProgress();

  // ---- 平滑跳至指定段落 ----
  function goTo(i) {
    const target = Math.max(0, Math.min(slides.length - 1, i));
    slides[target].scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // 導覽點點擊（攔截以確保捲動容器正確滾動）
  dots.forEach(function (d, i) {
    d.addEventListener("click", function (e) {
      e.preventDefault();
      goTo(i);
    });
  });

  // ---- 鍵盤導覽 ----
  const NEXT = ["ArrowDown", "PageDown", "ArrowRight"];
  const PREV = ["ArrowUp", "PageUp", "ArrowLeft"];
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (NEXT.indexOf(e.key) !== -1) { e.preventDefault(); goTo(current + 1); }
    else if (PREV.indexOf(e.key) !== -1) { e.preventDefault(); goTo(current - 1); }
    else if (e.key === "Home") { e.preventDefault(); goTo(0); }
    else if (e.key === "End") { e.preventDefault(); goTo(slides.length - 1); }
    else if (e.key === " " && !e.shiftKey) { e.preventDefault(); goTo(current + 1); }
    else if (e.key === " " && e.shiftKey) { e.preventDefault(); goTo(current - 1); }
  });
})();
