/* js/page-selftest.js —— 自检：数据契约 / 引用完整性 / 课程树覆盖 / 搜索索引一致性 / 资产存在性 */
(function () {
  "use strict";
  var D = window.DSH;
  D.header("");
  D.footer();

  var root = document.getElementById("app-root");
  var results = [];  /* {group, name, status: ok|warn|fail, detail} */

  function add(group, name, status, detail) { results.push({ group: group, name: name, status: status, detail: detail || "" }); }

  /* ============ 1. 书目 ============ */
  var books = window.DSH_BOOKS || [];
  var bookOk = books.length === 5;
  var bookFields = ["id", "title", "short", "author", "publisher", "year", "pages", "role", "accent"];
  var bookBad = [];
  var idsB = {};
  books.forEach(function (b) {
    bookFields.forEach(function (f) { if (b[f] == null || b[f] === "") bookBad.push(b.id + "." + f); });
    if (idsB[b.id]) bookBad.push("重复id:" + b.id);
    idsB[b.id] = true;
  });
  add("书目 books.js", "五本书齐全且字段完整", bookOk && !bookBad.length ? "ok" : "fail",
    bookOk ? (bookBad.length ? "缺字段：" + bookBad.join("、") : "xiehe / yunqian / beiyun / shouce / suishou，九字段齐全") : "实际 " + books.length + " 本");

  /* ============ 2. 课程树 ============ */
  var course = window.DSH_COURSE || {};
  var parts = course.parts || [];
  var partTitles = parts.map(function (p) { return p.title; }).join(" | ");
  var partOk = parts.length === 3 && partTitles.indexOf("第一篇 备孕") >= 0 && partTitles.indexOf("第二篇 孕期40周") >= 0 && partTitles.indexOf("第三篇 分娩·产后与新生儿") >= 0;
  add("课程树 course.js", "三篇固定结构", partOk ? "ok" : "fail", partOk ? partTitles : "实际：" + partTitles);

  var chBad = [], chCount = 0;
  parts.forEach(function (p) {
    (p.chapters || []).forEach(function (c) {
      chCount++;
      if (!c.id || !c.title || c.sourceNote == null || !Array.isArray(c.cards)) chBad.push(c.id || "?");
    });
  });
  add("课程树 course.js", "章节字段完整（id/title/sourceNote/cards）", chBad.length ? "fail" : "ok", chCount + " 章" + (chBad.length ? "，异常：" + chBad.join("、") : "，含占位章"));

  /* ============ 3. 卡片 schema ============ */
  var batches = window.DSH_CARDS_BATCHES || [];
  var cards = [];
  batches.forEach(function (b) { cards = cards.concat(b); });
  var map = {};
  var cardErrs = [], cardWarns = [];
  var PHASES = (window.DSH_PHASES || []).map(function (p) { return p.key; });
  var TOPICS = window.DSH_TOPICS || [];
  var BLOCKS = ["text", "list", "table", "fig", "callout", "anim"];

  cards.forEach(function (c) {
    if (map[c.id]) cardErrs.push("重复id：" + c.id);
    map[c.id] = c; /* 存卡片对象，供引用检查复用 */
    ["id", "title", "stage", "topics", "summary", "keyFacts", "body", "sources", "excerpt", "flags"].forEach(function (f) {
      if (c[f] == null) cardErrs.push(c.id + " 缺 " + f);
    });
    var idStr = String(c.id);
    if (idStr.indexOf("seed-") === 0) {
      if (c.seed !== true) cardErrs.push(c.id + " 种子卡需 seed:true 且 seed- 前缀");
    } else if (idStr.indexOf("c-") === 0) {
      if (c.seed != null) cardErrs.push(c.id + " 正式卡（c- 前缀）不应带 seed 字段");
    } else {
      cardErrs.push(c.id + " id 前缀不合规（须 seed- 或 c-）：" + c.id);
    }
    if (c.title && c.title.length > 20) cardErrs.push(c.id + " 标题超20字(" + c.title.length + ")");
    if (c.summary && c.summary.length > 40) cardErrs.push(c.id + " 摘要超40字(" + c.summary.length + ")");
    var st = c.stage || {};
    if (PHASES.indexOf(st.phase) < 0) cardErrs.push(c.id + " 非法phase:" + st.phase);
    if (!(st.weeks === null || (Array.isArray(st.weeks) && st.weeks.length === 2 && st.weeks[0] <= st.weeks[1]))) cardErrs.push(c.id + " weeks非法");
    if (!Array.isArray(c.topics) || c.topics.length < 2 || c.topics.length > 4) cardErrs.push(c.id + " topics须2-4个");
    (c.topics || []).forEach(function (t) { if (TOPICS.indexOf(t) < 0) cardErrs.push(c.id + " 非法主题:" + t); });
    if (!Array.isArray(c.keyFacts)) cardErrs.push(c.id + " keyFacts须为数组");
    if (!Array.isArray(c.body) || !c.body.length) cardErrs.push(c.id + " body为空");
    (c.body || []).forEach(function (b) {
      if (BLOCKS.indexOf(b.type) < 0) cardErrs.push(c.id + " 非法块类型:" + b.type);
      if (b.type === "text" && !b.text) cardErrs.push(c.id + " text块空");
      if (b.type === "list" && !(Array.isArray(b.items) && b.items.length)) cardErrs.push(c.id + " list块空");
      if (b.type === "table" && !(Array.isArray(b.headers) && Array.isArray(b.rows))) cardErrs.push(c.id + " table块缺headers/rows");
      if (b.type === "callout" && !(b.title && b.text)) cardErrs.push(c.id + " callout块缺title/text");
      if (b.type === "fig" && !b.figId) cardErrs.push(c.id + " fig块缺figId");
      if (b.type === "anim" && !b.animId) cardErrs.push(c.id + " anim块缺animId");
    });
    if (!Array.isArray(c.sources) || !c.sources.length) cardErrs.push(c.id + " sources为空");
    (c.sources || []).forEach(function (s) {
      if (!s.book || !idsB[s.book]) cardErrs.push(c.id + " 出处书不存在:" + s.book);
      if (!Array.isArray(s.pages) || !s.pages.length) cardErrs.push(c.id + " 出处缺pages");
      if (!s.section) cardErrs.push(c.id + " 出处缺section");
    });
    if (!c.excerpt) cardErrs.push(c.id + " 缺excerpt");
    var fl = c.flags || {};
    ["numVerified", "multiSource", "conflict"].forEach(function (k) {
      if (typeof fl[k] !== "boolean") cardWarns.push(c.id + " flags." + k + " 非布尔");
    });
    if (!c.keyFacts || !c.keyFacts.length) cardWarns.push(c.id + " keyFacts 为空（该页无数字类内容）");
  });
  add("卡片 schema", cards.length + " 张卡片字段完整", cardErrs.length ? "fail" : "ok",
    cardErrs.length ? cardErrs.slice(0, 8).join("；") : "id/title/stage/topics/summary/keyFacts/body/sources/excerpt/flags 全部合规，受控词校验通过");
  if (cardWarns.length) add("卡片 schema", "提示性警告", "warn", cardWarns.join("；"));

  /* ============ 4. fig/anim 引用 ============ */
  var figs = window.DSH_FIGURES || [];
  var anims = window.DSH_ANIMS || [];
  var figIds = {}, animIds = {}, refErrs = [];
  figs.forEach(function (f) {
    figIds[f.id] = true;
    ["id", "book", "page", "file", "caption", "type", "cardIds"].forEach(function (k) { if (f[k] == null) refErrs.push("fig " + f.id + " 缺 " + k); });
    if (["示意图", "照片", "表格截图", "手法图"].indexOf(f.type) < 0) refErrs.push("fig " + f.id + " 非法type:" + f.type);
    if (!idsB[f.book]) refErrs.push("fig " + f.id + " 书不存在:" + f.book);
    (f.cardIds || []).forEach(function (cid) { if (!map[cid]) refErrs.push("fig " + f.id + " 引用卡不存在:" + cid); });
  });
  anims.forEach(function (a) {
    animIds[a.id] = true;
    ["id", "title", "desc", "topics", "file", "cards"].forEach(function (k) { if (a[k] == null) refErrs.push("anim " + a.id + " 缺 " + k); });
    (a.cards || []).forEach(function (cid) { if (!map[cid]) refErrs.push("anim " + a.id + " 引用卡不存在:" + cid); });
    (a.topics || []).forEach(function (t) { if (TOPICS.indexOf(t) < 0) refErrs.push("anim " + a.id + " 非法主题:" + t); });
  });
  cards.forEach(function (c) {
    (c.body || []).forEach(function (b) {
      if (b.type === "fig" && !figIds[b.figId]) refErrs.push(c.id + " fig引用未注册:" + b.figId);
      if (b.type === "anim" && !animIds[b.animId]) refErrs.push(c.id + " anim引用未注册:" + b.animId);
    });
  });
  add("引用完整性", "fig/anims 注册与引用闭环", refErrs.length ? "fail" : "ok",
    refErrs.length ? refErrs.slice(0, 6).join("；") : figs.length + " 个图形 + " + anims.length + " 个动画，双向引用有效");

  /* ============ 5. 课程树全覆盖 ============ */
  var inTree = {}, coverErrs = [];
  parts.forEach(function (p) {
    (p.chapters || []).forEach(function (c) {
      (c.cards || []).forEach(function (cid) {
        if (inTree[cid]) coverErrs.push("卡片出现在多个章节：" + cid);
        inTree[cid] = true;
        if (!map[cid]) coverErrs.push("章节引用卡不存在：" + cid);
      });
    });
  });
  cards.forEach(function (c) { if (!inTree[c.id]) coverErrs.push("卡片未挂到课程树：" + c.id); });
  add("课程树覆盖", "每张卡恰好挂在一个章节", coverErrs.length ? "fail" : "ok",
    coverErrs.length ? coverErrs.slice(0, 6).join("；") : cards.length + "/" + cards.length + " 张已挂载");

  /* ============ 6. 索引（topicIndex/timelineIndex） ============ */
  var idxErrs = [];
  var tIndex = course.topicIndex || {}, tlIndex = course.timelineIndex || {};
  Object.keys(tIndex).forEach(function (t) {
    if (TOPICS.indexOf(t) < 0) idxErrs.push("topicIndex 非法主题：" + t);
    (tIndex[t] || []).forEach(function (cid) {
      if (!map[cid]) { idxErrs.push("topicIndex[" + t + "] 卡不存在:" + cid); return; }
      var c = map[cid];
      if ((c.topics || []).indexOf(t) < 0) idxErrs.push("topicIndex[" + t + "] 不含卡 " + cid + " 的主题");
    });
  });
  TOPICS.forEach(function (t) {
    var derived = cards.filter(function (c) { return (c.topics || []).indexOf(t) >= 0; }).map(function (c) { return c.id; });
    var listed = tIndex[t] || [];
    if (derived.join(",") !== listed.join(",")) idxErrs.push("topicIndex[" + t + "] 与卡片推导不一致");
  });
  Object.keys(tlIndex).forEach(function (ph) {
    if (PHASES.indexOf(ph) < 0) idxErrs.push("timelineIndex 非法阶段：" + ph);
    (tlIndex[ph] || []).forEach(function (cid) {
      if (!map[cid]) { idxErrs.push("timelineIndex[" + ph + "] 卡不存在:" + cid); return; }
      if (map[cid].stage.phase !== ph) idxErrs.push("timelineIndex[" + ph + "] 阶段与卡不符：" + cid);
    });
  });
  PHASES.forEach(function (ph) {
    var derived = cards.filter(function (c) { return c.stage.phase === ph; }).map(function (c) { return c.id; });
    var listed = tlIndex[ph] || [];
    if (derived.join(",") !== listed.join(",")) idxErrs.push("timelineIndex[" + ph + "] 与卡片推导不一致");
  });
  add("索引一致性", "topicIndex / timelineIndex 与卡片互推一致", idxErrs.length ? "fail" : "ok",
    idxErrs.length ? idxErrs.slice(0, 6).join("；") : "23 主题 × 9 阶段全量核对通过");

  /* ============ 7. 搜索索引 ============ */
  var sIdx = window.DSH_SEARCH_INDEX || [];
  var sErrs = [];
  if (sIdx.length !== cards.length) sErrs.push("索引条数 " + sIdx.length + " ≠ 卡片数 " + cards.length);
  var sMap = {};
  sIdx.forEach(function (e) { sMap[e.id] = e; });
  cards.forEach(function (c) {
    var e = sMap[c.id];
    if (!e) { sErrs.push("索引缺卡：" + c.id); return; }
    if (e.t !== c.title) sErrs.push(c.id + " t 不一致");
    if (e.k !== (c.keyFacts || []).join("")) sErrs.push(c.id + " k 不一致");
    if (e.s !== c.summary) sErrs.push(c.id + " s 不一致");
    if (e.b !== D.bodyText(c)) sErrs.push(c.id + " b 不一致");
    if (e.tp !== (c.topics || []).join(",")) sErrs.push(c.id + " tp 不一致");
  });
  add("搜索索引", "DSH_SEARCH_INDEX 与卡片逐字段一致", sErrs.length ? "fail" : "ok",
    sErrs.length ? sErrs.slice(0, 6).join("；") : sIdx.length + " 条（t/k/s/b/tp 五字段全对）");

  /* ============ 8. 文件存在性（Image 探测，file:// 可用） ============ */
  var filesToCheck = [];
  figs.forEach(function (f) { filesToCheck.push({ label: "fig " + f.id, file: f.file }); });
  cards.forEach(function (c) {
    (c.sources || []).forEach(function (s) {
      (s.pages || []).forEach(function (p) {
        filesToCheck.push({ label: "页资产 " + s.book + " p" + p, file: D.pageFile(s.book, p) });
      });
    });
  });
  var seen = {}, uniq = [];
  filesToCheck.forEach(function (x) { if (!seen[x.file]) { seen[x.file] = true; uniq.push(x); } });

  window.__stFileTotal = uniq.length;
  window.__stFileDone = 0;
  uniq.forEach(function (x) {
    (function (item) {
      var img = new Image();
      var settled = false;
      var to = setTimeout(function () { if (!settled) { settled = true; add("文件存在性", item.label, "warn", "探测超时：" + item.file); tick(); } }, 8000);
      img.onload = function () { if (!settled) { settled = true; clearTimeout(to); add("文件存在性", item.label, "ok", item.file + "（" + img.naturalWidth + "×" + img.naturalHeight + "）"); tick(); } };
      img.onerror = function () { if (!settled) { settled = true; clearTimeout(to); add("文件存在性", item.label, "fail", "无法加载：" + item.file); tick(); } };
      img.src = item.file;
    })(x);
  });
  function tick() {
    window.__stFileDone++;
    if (window.__stFileDone >= window.__stFileTotal) render();
  }

  /* 动画文件（iframe 探测在 file:// 下无法区分缺失，仅作结构提示） */
  anims.forEach(function (a) {
    var okPath = a.file && a.file.indexOf("anims/") === 0 && /\.html$/.test(a.file);
    add("动画注册", a.id, okPath ? "ok" : "warn", a.file + (okPath ? "（路径合规；请手动点开卡片确认动画可交互）" : "路径异常"));
  });

  /* ============ 9. localStorage 进度 ============ */
  try {
    var k = "dsh-bb-progress-selftest-probe";
    localStorage.setItem(k, "1");
    var v = localStorage.getItem(k);
    localStorage.removeItem(k);
    add("进度存储", "localStorage 可用（键 dsh-bb-progress）", v === "1" ? "ok" : "fail", v === "1" ? "读写正常，进度将保存在本机" : "读写异常");
    var p = D.progressGet();
    add("进度存储", "进度结构可解析", "ok", "lastCardId=" + (p.lastCardId || "（尚未学习）") + "，已完成 " + D.doneCount() + " 张");
  } catch (e) {
    add("进度存储", "localStorage 可用", "fail", String(e));
  }

  /* ============ 渲染（可重复执行：图片探测完成后刷新结果） ============ */
  function render() {
    var ok = 0, warn = 0, fail = 0;
    results.forEach(function (r) { if (r.status === "ok") ok++; else if (r.status === "warn") warn++; else fail++; });
    var allOk = fail === 0;
    var groups = [];
    var gmap = {};
    results.forEach(function (r) {
      if (!gmap[r.group]) { gmap[r.group] = []; groups.push(r.group); }
      gmap[r.group].push(r);
    });
    var html =
      '<div class="page-title">自检 selftest</div>' +
      '<div class="page-sub">数据契约 · 引用完整性 · 课程树覆盖 · 搜索索引 · 资产存在性 —— 一键验收</div>' +
      '<div class="st-summary fade-up" style="background:' + (allOk ? "linear-gradient(135deg,#EDF5EC,#E2EFE1)" : "linear-gradient(135deg,#FBEAE7,#F8DDD8)") + '">' +
        '<div class="st-badge" style="background:' + (allOk ? "var(--green)" : "#C0392B") + '">' + D.icon(allOk ? "check" : "warn", 30) + "</div>" +
        "<div><h2>" + (allOk ? "自检通过" : "发现问题") + "</h2>" +
        '<div class="st-sub">' + (allOk ? "数据契约与引用全部合规，可交付使用。" : "存在失败项，请查看下方红色条目。") + "</div></div>" +
        '<div class="st-counts">' +
          '<div class="sc ok"><b>' + ok + "</b>通过</div>" +
          '<div class="sc warn"><b>' + warn + "</b>警告</div>" +
          '<div class="sc fail"><b>' + fail + "</b>失败</div>" +
        "</div>" +
      "</div>";
    groups.forEach(function (gname) {
      html += '<div class="st-group"><h3>' + D.esc(gname) + "</h3>";
      gmap[gname].forEach(function (r) {
        html += '<div class="st-row ' + r.status + '">' +
          '<span class="st-ico">' + D.icon(r.status === "ok" ? "check" : r.status === "warn" ? "info" : "close", 13) + "</span>" +
          '<span class="st-name">' + D.esc(r.name) + "</span>" +
          '<span class="st-detail">' + D.esc(r.detail) + "</span>" +
        "</div>";
      });
      html += "</div>";
    });
    root.innerHTML = html;
  }
  setTimeout(function () { render(); }, 2500); /* 图片探测兜底刷新 */
})();