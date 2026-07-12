// Claude Max 使用心得分享 — 互動：進度條 / 導覽點 / 鍵盤 / 進場動畫
(function () {
  "use strict";

  // JS 有跑起來才啟用進場動畫的初始隱藏（見 styles.css 的 .js .reveal）
  document.documentElement.classList.add("js");

  const deck = document.getElementById("deck");
  const bar = document.getElementById("progressBar");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = Array.from(document.querySelectorAll(".dots__item"));
  let current = 0;

  // ---- 目前段落偵測：以捲動位置為準（確定性，不依賴 IntersectionObserver）----
  function setActive(idx) {
    current = idx;
    slides.forEach(function (s, i) { s.classList.toggle("is-active", i === idx); });
    dots.forEach(function (d, i) { d.classList.toggle("is-active", i === idx); });
  }

  function nearestSlide() {
    // 以視窗中線落在哪一頁判定
    const mid = deck.scrollTop + deck.clientHeight / 2;
    let best = 0;
    for (let i = 0; i < slides.length; i++) {
      if (slides[i].offsetTop <= mid) best = i;
    }
    return best;
  }

  function onScroll() {
    const max = deck.scrollHeight - deck.clientHeight;
    const pct = max > 0 ? (deck.scrollTop / max) * 100 : 0;
    bar.style.width = pct.toFixed(2) + "%";
    const idx = nearestSlide();
    if (idx !== current) setActive(idx);
  }
  // handler 很輕（讀已快取的版面數值＋條件式改 class），直接執行比 rAF 節流可靠
  deck.addEventListener("scroll", onScroll, { passive: true });

  // 後備輪詢：scroll 事件在某些環境（背景分頁、被節流的 webview）不會發射，
  // 用低頻計時器補判，確保目前頁面一定會亮起來
  let lastTop = -1;
  setInterval(function () {
    if (deck.scrollTop !== lastTop) {
      lastTop = deck.scrollTop;
      onScroll();
    }
  }, 250);

  // 首屏立即啟用；圖片載入完成後版面會位移，重算一次
  setActive(nearestSlide());
  onScroll();
  window.addEventListener("load", function () { setActive(nearestSlide()); });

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
