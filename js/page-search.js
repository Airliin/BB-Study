/* js/page-search.js —— 搜索：子串匹配 t/k/s/b + 主题过滤 + 命中高亮 */
(function () {
  "use strict";
  var D = window.DSH;
  D.header("search");
  D.footer();

  var root = document.getElementById("app-root");
  var index = window.DSH_SEARCH_INDEX || [];
  var cardMap = D.cardMap();
  var order = {};
  D.linearIds().forEach(function (id, i) { order[id] = i; });

  root.innerHTML =
    '<div class="search-hero fade-up">' +
      '<div class="page-title">搜索</div>' +
      '<div class="page-sub">子串匹配：标题 · keyFacts · 摘要 · 正文 · 主题（可组合过滤）</div>' +
      '<div class="search-box" id="search-box">' +
        D.icon("search", 21) +
        '<input id="search-input" type="search" placeholder="试试：体温、叶酸、产检、多囊…" autocomplete="off">' +
        '<button class="s-clear" id="search-clear" title="清空">' + D.icon("close", 14) + "</button>" +
      "</div>" +
      '<div class="topic-filter" id="topic-filter"></div>' +
      '<div class="search-result-meta" id="search-meta"></div>' +
      '<div class="result-list" id="result-list"></div>' +
    "</div>";

  var input = document.getElementById("search-input");
  var clearBtn = document.getElementById("search-clear");
  var listBox = document.getElementById("result-list");
  var metaBox = document.getElementById("search-meta");
  var filterBox = document.getElementById("topic-filter");
  var box = document.getElementById("search-box");
  var picked = {};

  var chipsHtml = (window.DSH_TOPICS || []).map(function (t) {
    return '<button class="tf-chip" data-t="' + D.esc(t) + '">' + D.esc(t) + "</button>";
  }).join("");
  filterBox.innerHTML = chipsHtml;

  filterBox.addEventListener("click", function (e) {
    var b = e.target.closest(".tf-chip");
    if (!b) return;
    var t = b.dataset.t;
    if (picked[t]) { delete picked[t]; b.classList.remove("on"); }
    else { picked[t] = true; b.classList.add("on"); }
    run();
  });

  function snippet(text, q) {
    if (!q) return D.esc(text.slice(0, 90)) + (text.length > 90 ? "…" : "");
    var idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx < 0) return D.esc(text.slice(0, 90)) + (text.length > 90 ? "…" : "");
    var start = Math.max(0, idx - 30);
    var end = Math.min(text.length, idx + q.length + 60);
    var pre = start > 0 ? "…" : "";
    var post = end < text.length ? "…" : "";
    return pre + D.highlight(text.slice(start, end), q) + post;
  }

  function fieldHit(entry, q) {
    var fields = [];
    if (entry.t && entry.t.toLowerCase().indexOf(q) >= 0) fields.push("标题");
    if (entry.k && entry.k.toLowerCase().indexOf(q) >= 0) fields.push("keyFacts");
    if (entry.s && entry.s.toLowerCase().indexOf(q) >= 0) fields.push("摘要");
    if (entry.b && entry.b.toLowerCase().indexOf(q) >= 0) fields.push("正文");
    if (entry.tp && entry.tp.toLowerCase().indexOf(q) >= 0) fields.push("主题");
    return fields;
  }

  function run() {
    var q = input.value.trim();
    box.classList.toggle("has-q", !!q);
    var pickedList = Object.keys(picked);
    var hits = [];
    if (q || pickedList.length) {
      index.forEach(function (e) {
        var c = cardMap[e.id];
        if (!c) return;
        if (pickedList.length) {
          var ok = pickedList.some(function (t) { return (c.topics || []).indexOf(t) >= 0; });
          if (!ok) return;
        }
        if (q) {
          var fields = fieldHit(e, q.toLowerCase());
          if (!fields.length) return;
          e.__fields = fields;
        } else {
          e.__fields = [];
        }
        hits.push(e);
      });
      hits.sort(function (a, b) { return (order[a.id] || 999) - (order[b.id] || 999); });
    }

    metaBox.textContent = q || pickedList.length
      ? "找到 " + hits.length + " 张卡片" + (q ? "（含“" + q + "”）" : "") + (pickedList.length ? " · 主题：" + pickedList.join("、") : "")
      : "输入关键词，或点选主题过滤。当前共 " + index.length + " 张卡片。";

    if (!hits.length) {
      listBox.innerHTML = (q || pickedList.length)
        ? '<div class="search-empty">' + D.icon("search", 52) + "<div>没有匹配的卡片，换个关键词试试</div></div>"
        : "";
      return;
    }
    listBox.innerHTML = hits.map(function (e) {
      var c = cardMap[e.id];
      var fieldsHtml = (e.__fields || []).map(function (f) { return '<span class="rf">命中：' + f + "</span>"; }).join("");
      var topics = (c.topics || []).slice(0, 3).map(function (t) {
        return '<span class="chip ' + D.topicClass(t) + '">' + D.icon("tag", 11) + D.esc(t) + "</span>";
      }).join("");
      return '<a class="result-card" href="card.html?id=' + encodeURIComponent(e.id) + '">' +
        '<div class="rc-title">' + D.highlight(c.title, q) + topics + "</div>" +
        '<div class="rc-snip">' + snippet(D.bodyText(c), q) + "</div>" +
        '<div class="rc-fields"><span class="rf">' + D.esc(D.stageLabel(c.stage)) + "</span>" + fieldsHtml + "</div>" +
      "</a>";
    }).join("");
  }

  var timer = null;
  input.addEventListener("input", function () {
    if (timer) clearTimeout(timer);
    timer = setTimeout(run, 120);
  });
  clearBtn.addEventListener("click", function () { input.value = ""; run(); input.focus(); });

  var q0 = D.qs("q");
  if (q0) { input.value = q0; }
  run();
  if (q0) input.focus();
})();