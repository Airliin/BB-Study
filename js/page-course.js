/* js/page-course.js —— 课程视图：篇 → 章 → 卡片列表 */
(function () {
  "use strict";
  var D = window.DSH;
  D.header("course");
  D.footer();

  var root = document.getElementById("app-root");
  var course = window.DSH_COURSE;
  var partColors = ["linear-gradient(135deg,#F09A55,#E8894A)", "linear-gradient(135deg,#EF8FAE,#DE6E9E)", "linear-gradient(135deg,#8FBB8D,#6E986D)"];
  var html = '<div class="page-title">课程</div><div class="page-sub">三篇固定结构 · 每章注明内容来源 · 点卡片开始学习</div>';
  var globalNo = 0;

  (course.parts || []).forEach(function (part, pi) {
    var n = 0, d = 0;
    (part.chapters || []).forEach(function (c) {
      (c.cards || []).forEach(function (id) { n++; if (D.isDone(id)) d++; });
    });
    html += '<section class="part-block fade-up" id="' + D.esc(part.id) + '">' +
      '<div class="part-head" style="background:' + partColors[pi % partColors.length] + '">' +
        '<div class="p-index">' + (pi + 1) + "</div>" +
        "<h2>" + D.esc(part.title) + "</h2>" +
        '<span class="p-prog">' + d + " / " + n + " 已学</span>" +
        '<span class="p-desc">' + D.esc(part.desc) + "</span>" +
      "</div>" +
      '<div class="chapter-list">';

    (part.chapters || []).forEach(function (ch) {
      html += '<div class="card chapter-card" id="' + D.esc(ch.id) + '">' +
        '<div class="ch-head"><span class="ch-name">' + D.esc(ch.title) + "</span>" +
        '<span class="ch-count">' + (ch.cards || []).length + " 张卡片</span></div>" +
        '<div class="ch-note">' + D.icon("doc", 13) + " " + D.esc(ch.sourceNote || "") + "</div>";
      if (!(ch.cards || []).length) {
        html += '<div class="chapter-empty">占位章：本章内容将按教材灌入（种子阶段暂无卡片）</div>';
      } else {
        html += '<div class="card-rows">';
        (ch.cards || []).forEach(function (id) {
          globalNo++;
          var c = D.cardMap()[id];
          if (!c) return;
          var isDone = D.isDone(id);
          var topics = (c.topics || []).slice(0, 3).map(function (t) {
            return '<span class="chip ' + D.topicClass(t) + '">' + D.icon("tag", 11) + D.esc(t) + "</span>";
          }).join("");
          html += '<a class="card-row' + (isDone ? " is-done" : "") + '" href="card.html?id=' + encodeURIComponent(id) + '">' +
            '<span class="r-no">' + String(globalNo).padStart(2, "0") + "</span>" +
            '<span class="r-main"><span class="r-title">' + D.esc(c.title) + "</span>" +
            '<span class="r-meta">' + topics +
            '<span class="r-stage">' + D.icon("pin", 12) + " " + D.esc(D.stageLabel(c.stage)) + "</span></span></span>" +
            (isDone ? '<span class="r-done" title="已学过">' + D.icon("check", 19) + "</span>" : "") +
          "</a>";
        });
        html += "</div>";
      }
      html += "</div>";
    });
    html += "</div></section>";
  });

  root.innerHTML = html;
})();