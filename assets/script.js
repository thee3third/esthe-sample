/* 静葉 — SHIZUHA  |  マスク・リビール（せり上がり）+ 金罫線描画 + 静かなズーム
   素のCSS + IntersectionObserver のみ。慣性スクロール・外部ライブラリは使わない。
   JS無効/IO未対応のときは全要素を最終状態（可視）にする。 */
(function () {
  "use strict";

  /* 監視対象：.in が付くと最終状態へ遷移する要素群 */
  var SELECTOR = [
    "[data-rise]",         // 行マスクのグループ／flow-list
    ".rise-fade",          // 本文ブロックの上昇フェード
    ".zoom-in",            // 写真プレースホルダーのズーム
    ".rule-draw",          // 金罫線の描画
    "h2.section-title",    // 単独の見出しマスク
    ".space-caption"       // 単独のキャプションマスク
  ].join(",");

  var targets = Array.prototype.slice.call(document.querySelectorAll(SELECTOR));

  function showAll() {
    targets.forEach(function (el) { el.classList.add("in"); });
    var load = document.querySelector("[data-rise-load]");
    if (load) load.classList.add("in");
  }

  /* --- フォールバック：IntersectionObserver が無ければ即・最終状態 --- */
  if (!("IntersectionObserver" in window)) {
    showAll();
    initHeader();
    return;
  }

  /* --- (a)(b)(c) スクロールで画面に入った要素から一度きり発火 --- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -10% 0px" });

  targets.forEach(function (el) {
    /* ヒーローのコピーは読み込み時に発火させるので監視しない */
    if (el.hasAttribute("data-rise-load")) return;
    io.observe(el);
  });

  /* --- ヒーロー：ページ読み込み時に一行ずつせり上げる（ファーストビューの見せ場）
         あわせて背景画像の静かなズーム（.hero.in）を発火 --- */
  function fireHero() {
    var hero = document.querySelector("[data-rise-load]");
    var heroSection = document.getElementById("hero");
    /* 1フレーム待ってから .in（初期状態を確実に描画させてから遷移） */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (hero) hero.classList.add("in");
        if (heroSection) heroSection.classList.add("in");
      });
    });
  }
  if (document.readyState === "complete") fireHero();
  else window.addEventListener("load", fireHero);
  /* フォントの読み込み完了でレイアウトが整ってから、念のため再保証 */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fireHero);
  }

  /* --- ヘッダー：少しスクロールで金のhairlineを出す --- */
  function initHeader() {
    var header = document.getElementById("siteHeader");
    if (!header) return;
    var ticking = false;
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          header.classList.toggle("scrolled", window.scrollY > 40);
          ticking = false;
        });
        ticking = true;
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
  initHeader();
})();
