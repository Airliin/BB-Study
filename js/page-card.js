/* js/page-card.js —— 卡片页：正文块渲染 / keyFacts / 出处查看器 / 摘录 / 上一课下一课 / 学过了 */
(function () {
  "use strict";
  var D = window.DSH;
  D.header("course");
  D.footer();

  var root = document.getElementById("app-root");
  var id = D.qs("id");
  var flat = D.flatten();
  if (!id && flat.length) id = flat[0].card.id;
  var loc = D.locate(id);

  if (!loc) {
    root.innerHTML = '<div class="page-title">未找到卡片</div><div class="page-sub">请从 <a href="course.html">课程目录</a> 重新进入。</div>';
    return;
  }
  var card = loc.cur.card;
  var part = loc.cur.part, chapter = loc.cur.chapter;
  D.setLast(card.id);

  /* ---------- 头部 ---------- */
  var phIdx = D.phaseInfo(card.stage.phase).idx;
  var tlBars = "";
  for (var i = 0; i < 9; i++) tlBars += "<i" + (i === phIdx ? ' class="on"' : "") + "></i>";
  var topicChips = (card.topics || []).map(function (t) {
    return '<span class="chip ' + D.topicClass(t) + '">' + D.icon("tag", 11) + D.esc(t) + "</span>";
  }).join("");

  var html =
    '<div class="crumb"><a href="course.html">课程</a><span class="sep">/</span>' +
      '<a href="course.html#' + D.esc(part.id) + '">' + D.esc(part.title) + '</a><span class="sep">/</span>' +
      '<a href="course.html#' + D.esc(chapter.id) + '">' + D.esc(chapter.title) + "</a>" +
    "</div>" +
    '<div class="card-head fade-up">' +
      "<h1>" + D.esc(card.title) + "</h1>" +
      '<div class="chips">' +
        '<span class="stage-pill"><span class="sp-orb">' + D.icon("pin", 13) + "</span>" + D.esc(D.stageLabel(card.stage)) + "</span>" +
        topicChips +
      "</div>" +
      '<div class="timeline-bar" title="时间轴定位">' + tlBars + "</div>" +
      '<p class="summary-line">' + D.esc(card.summary) + "</p>" +
    "</div>";

  /* ---------- keyFacts 速查条 ---------- */
  if ((card.keyFacts || []).length) {
    html += '<section class="keyfacts fade-up">' +
      '<div class="kf-head">' + D.icon("spark", 17) + "数字速查 keyFacts</div>" +
      "<ol>" + card.keyFacts.map(function (k) { return "<li>" + D.esc(k) + "</li>"; }).join("") + "</ol>" +
    "</section>";
  }

  /* ---------- 正文块 ---------- */
  html += '<div class="body-blocks" id="body-blocks">';
  (card.body || []).forEach(function (b, bi) {
    if (b.type === "text") {
      html += '<p class="b-text">' + D.esc(b.text) + "</p>";
    } else if (b.type === "list") {
      html += '<ul class="b-list">' + (b.items || []).map(function (it) { return "<li>" + D.esc(it) + "</li>"; }).join("") + "</ul>";
    } else if (b.type === "table") {
      html += '<div class="b-table-wrap"><table><thead><tr>' +
        (b.headers || []).map(function (h) { return "<th>" + D.esc(h) + "</th>"; }).join("") +
        "</tr></thead><tbody>" +
        (b.rows || []).map(function (r) {
          return "<tr>" + r.map(function (cell) {
            return "<td>" + D.esc(cell).replace(/\n/g, "<br>") + "</td>";
          }).join("") + "</tr>";
        }).join("") +
        "</tbody></table></div>";
    } else if (b.type === "fig") {
      var f = D.figById(b.figId);
      if (f) {
        var bk = D.bookById(f.book);
        html += '<figure class="b-fig" data-fig="' + D.esc(f.id) + '">' +
          '<img src="' + D.esc(f.file) + '" alt="' + D.esc(f.caption) + '" loading="lazy">' +
          "<figcaption>" + D.esc(f.caption) +
            '<span style="color:var(--ink-3)">（《' + D.esc(bk ? bk.short : f.book) + "》第 " + f.page + " 页）</span>" +
            '<button class="fig-open" data-book="' + D.esc(f.book) + '" data-page="' + f.page + '">查看原书页</button>' +
          "</figcaption></figure>";
      }
    } else if (b.type === "callout") {
      var tone = "co-default";
      var t = b.title || "";
      if (t.indexOf("协和专家") >= 0) tone = "co-default";
      else if (t.indexOf("小贴士") >= 0 || t.indexOf("助孕") >= 0 || t.indexOf("提示") >= 0) tone = "co-green";
      else if (t.indexOf("食谱") >= 0 || t.indexOf("纪录片") >= 0) tone = "co-pink";
      else if (t.indexOf("整理说明") >= 0 || t.indexOf("注意") >= 0) tone = "co-blue";
      html += '<div class="b-callout ' + tone + '"><div class="co-title">' + D.icon("spark", 15) + D.esc(b.title) + "</div>" +
        '<div class="co-text">' + D.esc(b.text) + "</div></div>";
    } else if (b.type === "anim") {
      var a = D.animById(b.animId);
      if (a) {
        html += '<div class="b-anim" data-anim="' + D.esc(a.id) + '">' +
          '<iframe src="' + D.esc(a.file) + '" sandbox="allow-scripts" title="' + D.esc(a.title) + '" loading="lazy"></iframe>' +
          '<div class="anim-note">' + D.icon("info", 14) + D.esc(a.title) + " · " + D.esc(a.note || "演示占位 · 内容将按教材校准") + "</div>" +
        "</div>";
      }
    }
  });
  html += "</div>";

  /* ---------- 出处 ---------- */
  html += '<section class="sources-panel fade-up">' +
    '<div class="sp-title">' + D.icon("book", 17) + "出处 sources</div>";
  (card.sources || []).forEach(function (s) {
    var bk = D.bookById(s.book);
    html += '<div class="source-row">' +
      '<span class="s-book" style="background:' + D.esc(bk ? bk.accent : "#999") + '">' + D.esc(bk ? bk.short : s.book) + "</span>" +
      '<span class="s-sec">' + D.esc(s.section) + "</span>" +
      '<span class="s-pages">第 ' + (s.pages || []).join("、") + " 页</span>" +
      '<button class="btn btn-soft" style="padding:6px 14px;font-size:13px" data-book="' + D.esc(s.book) + '" data-page="' + (s.pages || [])[0] + '">' +
        D.icon("zoom", 14) + "查看原书页</button>" +
    "</div>";
  });
  html += "</section>";

  /* ---------- 原文摘录 ---------- */
  html += '<div class="excerpt-wrap fade-up"><details>' +
    "<summary>" + D.icon("chevR", 15) + "原文摘录 excerpt（逐字）</summary>" +
    "<blockquote>" + D.esc(card.excerpt) + "</blockquote>" +
    '<div class="ex-note">摘录逐字取自原书 OCR 底稿（m1_full 已验证页产物），仅供学习对照。</div>' +
    "</details></div>";

  /* ---------- 底部导航 ---------- */
  var isDone = D.isDone(card.id);
  function navBtn(flat2, dir) {
    if (!flat2) return '<span style="flex:1"></span>';
    return '<a class="btn ' + (dir < 0 ? "btn-ghost" : "btn-primary") + '" href="card.html?id=' + encodeURIComponent(flat2.card.id) + '">' +
      (dir < 0 ? D.icon("chevL", 17) : "") +
      "<span>" + (dir < 0 ? "上一课" : "下一课") + "<small>" + D.esc(flat2.card.title) + "</small></span>" +
      (dir > 0 ? D.icon("chevR", 17) : "") +
    "</a>";
  }
  html += '<div class="card-footer-nav fade-up">' +
    navBtn(loc.prev, -1) +
    '<span class="spacer"></span>' +
    '<button class="btn btn-done' + (isDone ? " is-on" : "") + '" id="btn-done">' + D.icon("check", 17) +
      '<span id="btn-done-text">' + (isDone ? "已学过 · 点击取消" : "学过了") + "</span></button>" +
    '<span class="spacer"></span>' +
    navBtn(loc.next, 1) +
  "</div>";

  root.innerHTML = html;

  /* ---------- 交互 ---------- */
  root.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-book]") : null;
    if (t && t.dataset.book) {
      D.openViewer(t.dataset.book, parseInt(t.dataset.page, 10), "");
      return;
    }
    if (e.target.closest && e.target.closest("#btn-done")) {
      var nowOn = !D.isDone(card.id);
      D.setDone(card.id, nowOn);
      var btn = document.getElementById("btn-done");
      var txt = document.getElementById("btn-done-text");
      if (nowOn) { btn.classList.add("is-on"); txt.textContent = "已学过 · 点击取消"; }
      else { btn.classList.remove("is-on"); txt.textContent = "学过了"; }
    }
  });

  /* 动画 iframe 高度自适应：sandbox 内 postMessage 回报 */
  window.addEventListener("message", function (ev) {
    var d = ev.data;
    if (!d || d.type !== "dsh-anim-height") return;
    var box = root.querySelector('.b-anim[data-anim="' + d.animId + '"] iframe');
    if (box && d.h > 100) box.style.height = d.h + "px";
  });
})();