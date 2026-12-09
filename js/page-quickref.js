/* js/page-quickref.js —— 速查：按时间轴（九阶段）/ 按主题（受控词表） */
(function () {
  "use strict";
  var D = window.DSH;
  D.header("quick");
  D.footer();

  var root = document.getElementById("app-root");
  var course = window.DSH_COURSE;
  var cardMap = D.cardMap();

  function qrCard(id) {
    var c = cardMap[id];
    if (!c) return "";
    var facts = (c.keyFacts || []).slice(0, 2);
    var factsHtml = facts.length
      ? '<div class="qc-facts"><b>⚡</b> ' + facts.map(function (f) { return D.esc(f); }).join("　·　") + ((c.keyFacts || []).length > 2 ? " …" : "") + "</div>"
      : "";
    return '<a class="qr-card" href="card.html?id=' + encodeURIComponent(id) + '">' +
      '<div class="qc-title">' + D.esc(c.title) + (D.isDone(id) ? '<span class="r-done">' + D.icon("check", 16) + "</span>" : "") + "</div>" +
      factsHtml +
    "</a>";
  }

  function timelineHtml() {
    var ti = course.timelineIndex || {};
    var html = '<div class="timeline">';
    (window.DSH_PHASES || []).forEach(function (ph) {
      var ids = ti[ph.key] || [];
      html += '<div class="tl-node' + (ids.length ? "" : " empty") + '">' +
        '<div class="tl-head"><h3>' + D.esc(ph.key) + '</h3><span class="tl-range">' + D.esc(ph.range) + "</span>" +
        '<span class="tl-range">' + ids.length + " 张</span></div>";
      if (ids.length) {
        html += '<div class="tl-cards">' + ids.map(qrCard).join("") + "</div>";
      } else {
        html += '<div class="qr-empty">暂无卡片（内容将按教材灌入）</div>';
      }
      html += "</div>";
    });
    html += "</div>";
    return html;
  }

  function topicsHtml() {
    var tIndex = course.topicIndex || {};
    var chips = (window.DSH_TOPICS || []).map(function (t) {
      var n = (tIndex[t] || []).length;
      return '<button class="tf-chip" data-t="' + D.esc(t) + '">' + D.esc(t) + "（" + n + "）</button>";
    }).join("");
    return '<div class="qr-topics" id="qr-topics">' + chips + "</div>" +
      '<div id="qr-topic-result"><div class="qr-empty">点上方主题，查看该主题下的卡片。</div></div>';
  }

  root.innerHTML =
    '<div class="page-title">速查</div>' +
    '<div class="page-sub">两入口：按时间轴九个阶段 · 按 23 个受控主题</div>' +
    '<div class="qr-tabs"><button id="tab-tl" class="on">按时间轴</button><button id="tab-tp">按主题</button></div>' +
    '<div id="qr-body">' + timelineHtml() + "</div>";

  var tabTl = document.getElementById("tab-tl");
  var tabTp = document.getElementById("tab-tp");
  var body = document.getElementById("qr-body");

  tabTl.addEventListener("click", function () {
    tabTl.classList.add("on"); tabTp.classList.remove("on");
    body.innerHTML = timelineHtml();
  });
  tabTp.addEventListener("click", function () {
    tabTp.classList.add("on"); tabTl.classList.remove("on");
    body.innerHTML = topicsHtml();
    var box = document.getElementById("qr-topics");
    var out = document.getElementById("qr-topic-result");
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".tf-chip");
      if (!b) return;
      var t = b.dataset.t;
      var chips = box.querySelectorAll(".tf-chip");
      for (var i = 0; i < chips.length; i++) chips[i].classList.remove("on");
      b.classList.add("on");
      var ids = (course.topicIndex || {})[t] || [];
      out.innerHTML = ids.length
        ? '<div class="tl-cards">' + ids.map(qrCard).join("") + "</div>"
        : '<div class="qr-empty">「' + D.esc(t) + "」主题下暂无卡片（内容将按教材灌入）。</div>";
    });
  });
})();