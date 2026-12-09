/* js/page-home.js —— 首页：继续学习 / 进度总览 / 三入口 / 书架 */
(function () {
  "use strict";
  var D = window.DSH;
  D.header("home");
  D.footer();

  var root = document.getElementById("app-root");
  var flat = D.flatten();
  var total = flat.length;
  var done = D.doneCount();
  var pct = total ? Math.round(done / total * 100) : 0;

  /* 继续学习目标 */
  var prog = D.progressGet();
  var lastId = prog.lastCardId;
  var lastFlat = null;
  for (var i = 0; i < flat.length; i++) if (flat[i].card.id === lastId) { lastFlat = flat[i]; break; }
  var resume = lastFlat && total && done < total ? lastFlat : (flat[0] || null);

  var ctaHtml = "";
  if (resume) {
    var label = done > 0 ? "继续学习" : "开始学习";
    ctaHtml =
      '<a class="btn btn-primary" href="card.html?id=' + encodeURIComponent(resume.card.id) + '">' +
      D.icon("play", 18) + label + (resume ? '：<b style="font-weight:700">' + D.esc(resume.card.title) + "</b>" : "") + "</a>";
  }

  var perPart = {};
  (window.DSH_COURSE.parts || []).forEach(function (p) {
    var n = 0, d = 0;
    (p.chapters || []).forEach(function (c) {
      (c.cards || []).forEach(function (id) {
        n++;
        if (D.isDone(id)) d++;
      });
    });
    perPart[p.id] = { n: n, d: d, title: p.title };
  });
  var partChips = Object.keys(perPart).map(function (k) {
    var v = perPart[k];
    return '<span class="pp-part">' + D.esc(v.title) + " <b>" + v.d + "/" + v.n + "</b></span>";
  }).join("");

  root.innerHTML =
    '<section class="hero fade-up">' +
      '<span class="kicker">' + D.icon("spark", 15) + "协和专家 × 中医手册 × 随手查 · 五书合一</span>" +
      "<h1>把五本孕产教材，<br>装进<em>一堂好孕课</em></h1>" +
      '<p class="lead">备孕 · 孕期40周 · 分娩·产后与新生儿。每一张卡片都标注原书出处，数字速查逐字对照原文，学得明白，也查得到出处。</p>' +
      '<div class="hero-cta">' + ctaHtml +
        '<a class="btn btn-ghost" href="selftest.html">' + D.icon("flask", 17) + "自检</a>" +
        '<span class="hero-note">双击 index.html 即用 · 数据不出本机</span>' +
      "</div>" +
      '<svg class="hero-deco" viewBox="0 0 200 200" fill="none" aria-hidden="true">' +
        '<circle cx="100" cy="100" r="86" stroke="#EAC3A0" stroke-width="2" stroke-dasharray="4 7"/>' +
        '<circle cx="100" cy="96" r="44" fill="#F7CBAF" opacity=".55"/>' +
        '<circle cx="100" cy="96" r="26" fill="#F2B49A" opacity=".65"/>' +
        '<path d="M100 74c8 10 8 20 0 30-8-10-8-20 0-30Z" fill="#fff" opacity=".85"/>' +
        '<circle cx="62" cy="140" r="5" fill="#E8A2B8"/><circle cx="140" cy="136" r="7" fill="#A8C8A0"/>' +
        '<circle cx="150" cy="62" r="4" fill="#E8C06A"/>' +
      "</svg>" +
    "</section>" +

    '<section class="card progress-panel fade-up">' +
      "<div>" +
        '<div class="pp-title">' + D.icon("clock", 19) + "学习进度</div>" +
        '<div class="pp-num">已完成 <b>' + done + "</b> / 共 " + total + " 张卡片</div>" +
        '<div class="progress-track"><div class="progress-fill" id="home-progress-fill"></div></div>' +
        '<div class="pp-parts">' + partChips + "</div>" +
      "</div>" +
      '<div class="ring-box">' +
        '<div class="ring-num">' + pct + "%</div>" +
        '<div class="ring-cap">总完成度</div>' +
      "</div>" +
    "</section>" +

    '<section class="entry-grid fade-up">' +
      '<a class="entry-card" href="course.html">' +
        '<span class="go">' + D.icon("arrowR", 20) + "</span>" +
        '<div class="icon-orb" style="background:linear-gradient(135deg,#F2A45F,#E8894A)">' + D.icon("book", 24) + "</div>" +
        "<h3>开始课程</h3><p>三篇三十章按顺序学：备孕 → 孕期40周 → 分娩·产后与新生儿，一课一卡，可标记学过。</p>" +
      "</a>" +
      '<a class="entry-card" href="search.html">' +
        '<span class="go">' + D.icon("arrowR", 20) + "</span>" +
        '<div class="icon-orb" style="background:linear-gradient(135deg,#EF8FAE,#DE6E9E)">' + D.icon("search", 24) + "</div>" +
        "<h3>搜索</h3><p>按标题、速查数字、正文与主题检索，命中高亮，直达卡片。</p>" +
      "</a>" +
      '<a class="entry-card" href="quickref.html">' +
        '<span class="go">' + D.icon("arrowR", 20) + "</span>" +
        '<div class="icon-orb" style="background:linear-gradient(135deg,#8FBB8D,#7FA97E)">' + D.icon("clock", 24) + "</div>" +
        "<h3>速查</h3><p>按时间轴九个阶段或按 23 个主题查找，数字类 keyFacts 直接展示。</p>" +
      "</a>" +
    "</section>" +

    '<section class="shelf fade-up">' +
      '<h2 class="sec-title">' + D.icon("book", 20) + "书架 · 五本教材</h2>" +
      '<div class="book-grid">' +
        D.books().map(function (b) {
          return '<div class="book-card">' +
            '<span class="b-role' + (b.role === "参考" ? " ref" : "") + '">' + D.esc(b.role) + "</span>" +
            '<div class="b-dot" style="background:' + D.esc(b.accent) + '"></div>' +
            "<h4>" + D.esc(b.title) + "</h4>" +
            '<div class="b-meta">' + D.esc(b.author) + "<br>" + D.esc(b.publisher) + " · " + b.year + " · " + b.pages + "页</div>" +
          "</div>";
        }).join("") +
      "</div>" +
    "</section>" +

    '<div class="seed-banner fade-up">' + D.icon("info", 17) +
      "<span>种子数据版：当前 " + total + " 张卡片逐字取自 15 个已验证原书页产物（含出处与原文摘录）。全量 1087 页 OCR 内容管线接入中，将按同一数据契约直接灌入。</span>" +
    "</div>";

  var fill = document.getElementById("home-progress-fill");
  if (fill) setTimeout(function () { fill.style.width = pct + "%"; }, 60);
})();