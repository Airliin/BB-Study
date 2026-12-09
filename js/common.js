/* =========================================================
 * js/common.js —— 应用共享内核（window.DSH）
 * 普通脚本 + window 全局变量；禁用 fetch/XHR/module（file:// 兼容）
 * ========================================================= */
(function () {
  "use strict";

  var PHASES = window.DSH_PHASES || [];
  var TOPICS = window.DSH_TOPICS || [];

  /* ---------- 基础工具 ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function elH(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function qs(name) {
    var m = new RegExp("[?&]" + name + "=([^&]*)").exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
  }

  /* ---------- 内联 SVG 图标（手绘线条风格） ---------- */
  var ICONS = {
    home: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10.5V19h11v-8.5"/><path d="M10 19v-4.5h4V19"/>',
    book: '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15.5H7.5A2.5 2.5 0 0 0 5 21V5.5Z"/><path d="M5 18.5A2.5 2.5 0 0 1 7.5 16H19"/><path d="M9 7.5h6"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2.5"/>',
    tag: '<path d="m4 4 7.5.5 8 8-7 7-8-8L4 4Z"/><circle cx="8.5" cy="8.5" r="1.4"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    chevR: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
    chevL: '<path d="M15 5.5 8.5 12l6.5 6.5"/>',
    arrowR: '<path d="M4 12h15"/><path d="m13.5 6 5.5 6-5.5 6"/>',
    cal: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10.5h16"/><path d="M8.5 3.5v4M15.5 3.5v4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    spark: '<path d="M12 3.5c.7 4.2 2.3 5.8 6.5 6.5-4.2.7-5.8 2.3-6.5 6.5-.7-4.2-2.3-5.8-6.5-6.5 4.2-.7 5.8-2.3 6.5-6.5Z"/><path d="M19 15.5c.3 1.9 1 2.6 3 3-2 .4-2.7 1.1-3 3-.3-1.9-1-2.6-3-3 2-.4 2.7-1.1 3-3Z"/>',
    heart: '<path d="M12 20s-7.5-4.7-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.3-7.5 10-7.5 10Z"/>',
    doc: '<path d="M6 3.5h8L19 8.5v12H6v-17Z"/><path d="M14 3.5v5h5"/><path d="M9 12.5h6M9 16h6"/>',
    pin: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15 12 21 12 21Z"/><circle cx="12" cy="10" r="2.4"/>',
    zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/><path d="M8.5 11h5M11 8.5v5"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><path d="M12 7.8v.4"/>',
    warn: '<path d="M12 4 21 19.5H3L12 4Z"/><path d="M12 10v4.5"/><path d="M12 17.4v.3"/>',
    flask: '<path d="M9.5 3.5h5"/><path d="M10.5 3.5v5L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18L13.5 8.5v-5"/><path d="M7.5 14.5h9"/>',
    play: '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.8v6.4l5.4-3.2L10 8.8Z"/>'
  };
  function icon(name, sz) {
    var s = sz || 18;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  /* ---------- 数据访问 ---------- */
  function books() { return window.DSH_BOOKS || []; }
  function bookById(id) {
    var list = books();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function cards() {
    var out = [];
    var bs = window.DSH_CARDS_BATCHES || [];
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      for (var j = 0; j < b.length; j++) out.push(b[j]);
    }
    return out;
  }
  function cardMap() {
    var m = {};
    var cs = cards();
    for (var i = 0; i < cs.length; i++) m[cs[i].id] = cs[i];
    return m;
  }
  function cardById(id) { return cardMap()[id] || null; }
  function figures() { return window.DSH_FIGURES || []; }
  function figById(id) {
    var list = figures();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function anims() { return window.DSH_ANIMS || []; }
  function animById(id) {
    var list = anims();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  /* 课程树线性化：[{part, chapter, card}] */
  function flatten() {
    var out = [];
    var parts = (window.DSH_COURSE && window.DSH_COURSE.parts) || [];
    for (var i = 0; i < parts.length; i++) {
      var chs = parts[i].chapters || [];
      for (var j = 0; j < chs.length; j++) {
        var ids = chs[j].cards || [];
        for (var k = 0; k < ids.length; k++) {
          var c = cardById(ids[k]);
          if (c) out.push({ part: parts[i], chapter: chs[j], card: c });
        }
      }
    }
    return out;
  }
  function linearIds() {
    return flatten().map(function (x) { return x.card.id; });
  }
  function locate(id) {
    var flat = flatten();
    for (var i = 0; i < flat.length; i++) if (flat[i].card.id === id) {
      return { pos: i, prev: i > 0 ? flat[i - 1] : null, next: i < flat.length - 1 ? flat[i + 1] : null, cur: flat[i] };
    }
    return null;
  }
  function chapterOf(id) {
    var flat = flatten();
    for (var i = 0; i < flat.length; i++) if (flat[i].card.id === id) return flat[i];
    return null;
  }
  function phaseInfo(key) {
    for (var i = 0; i < PHASES.length; i++) if (PHASES[i].key === key) return { idx: i, def: PHASES[i] };
    return { idx: -1, def: null };
  }
  function stageLabel(stage) {
    if (!stage) return "";
    var info = phaseInfo(stage.phase);
    var def = info.def;
    var rng = "";
    if (stage.weeks && stage.weeks.length === 2) {
      var unit = def && def.unit === "day" ? "天" : "周";
      rng = "第" + stage.weeks[0] + "–" + stage.weeks[1] + unit;
    } else if (def) {
      rng = def.range;
    }
    return stage.phase + (rng ? " · " + rng : "");
  }
  function topicClass(t) {
    var idx = TOPICS.indexOf(t);
    return "t" + (idx >= 0 ? idx % 5 : 0);
  }

  /* ---------- body 纯文本（与 data/search.js 生成规则一致） ---------- */
  function bodyText(card) {
    var out = "";
    var bs = card.body || [];
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (b.type === "text") out += b.text;
      else if (b.type === "list") out += (b.items || []).join("");
      else if (b.type === "table") out += (b.headers || []).join("") + (b.rows || []).map(function (r) { return r.join(""); }).join("");
      else if (b.type === "callout") out += b.title + b.text;
    }
    return out;
  }

  /* ---------- 进度（localStorage key: dsh-bb-progress） ---------- */
  var PROGRESS_KEY = "dsh-bb-progress";
  function progressGet() {
    var p = { lastCardId: null, done: {} };
    try {
      var raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === "object") {
          if (typeof o.lastCardId === "string") p.lastCardId = o.lastCardId;
          if (o.done && typeof o.done === "object") p.done = o.done;
        }
      }
    } catch (e) { /* 损坏则重置 */ }
    return p;
  }
  function progressSave(p) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch (e) { /* 隐私模式忽略 */ }
  }
  function isDone(id) { return !!progressGet().done[id]; }
  function setDone(id, on) {
    var p = progressGet();
    if (on) {
      var d = new Date();
      var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      p.done[id] = iso;
    } else {
      delete p.done[id];
    }
    progressSave(p);
  }
  function setLast(id) {
    var p = progressGet();
    p.lastCardId = id;
    progressSave(p);
  }
  function doneCount() {
    var done = progressGet().done, n = 0;
    for (var k in done) if (Object.prototype.hasOwnProperty.call(done, k)) n++;
    return n;
  }

  /* ---------- 高亮 ---------- */
  function highlight(text, q) {
    var safe = esc(text);
    if (!q) return safe;
    var eq = esc(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    try { return safe.replace(new RegExp(eq, "gi"), "<mark>$&</mark>"); }
    catch (e) { return safe; }
  }

  /* ---------- 页头 / 页脚 ---------- */
  function header(active) {
    var host = document.getElementById("dsh-header");
    if (!host) return;
    var page = (location.pathname.split("/").pop() || "index.html");
    function a(href, label, key) {
      return '<a href="' + href + '"' + (active === key ? ' class="active"' : "") + ">" + label + "</a>";
    }
    host.innerHTML =
      '<div class="bar">' +
        '<a class="logo" href="index.html">' +
          '<span class="logo-mark">' + icon("heart", 22) + "</span>" +
          "<span>好孕学堂<small>五本孕产教材 · 一堂课</small></span>" +
        "</a>" +
        '<nav class="nav">' +
          a("index.html", "首页", "home") +
          a("course.html", "课程", "course") +
          a("quickref.html", "速查", "quick") +
          '<a class="nav-search" href="search.html">' + icon("search", 16) + "<span>搜索</span></a>" +
        "</nav>" +
      "</div>";
  }
  function footer() {
    var host = document.getElementById("dsh-footer");
    if (!host) return;
    var n = cards().length;
    host.innerHTML =
      '<div class="inner"><b>好孕学堂</b> —— 本地纯前端学习应用（file:// 直开，无服务器、无外部依赖）。' +
      "内容由五本扫描版孕产教材整合：种子阶段已接入 " + n + " 张演示卡片（逐字取自已验证页产物），全量 1087 页内容按同一数据契约灌入。<br>" +
      "进度保存在本机浏览器 localStorage（键 dsh-bb-progress），不会上传任何数据。</div>";
  }

  /* ---------- 原书页查看器 ---------- */
  function pageFile(bookId, page) {
    var n = String(page);
    while (n.length < 3) n = "0" + n;
    return "assets/pages/" + bookId + "/" + bookId + "_p" + n + "_disp_w1350_webp82.webp";
  }
  function openViewer(bookId, page, caption) {
    var book = bookById(bookId);
    closeViewer();
    var mask = el("div", "viewer-mask");
    mask.id = "dsh-viewer";
    var box = el("div", "viewer-box");
    var head = elH("div", "viewer-head",
      icon("book", 17) +
      '<span class="v-book">' + esc(book ? book.title : bookId) + "</span>" +
      '<span class="v-page">第 ' + esc(page) + " 页</span>" +
      '<button class="v-close" title="关闭">' + icon("close", 15) + "</button>");
    var body = el("div", "viewer-body");
    var img = document.createElement("img");
    img.src = pageFile(bookId, page);
    img.alt = caption || (book ? book.title : "") + " 第" + page + "页";
    img.addEventListener("click", function () { img.classList.toggle("zoomed"); });
    body.appendChild(img);
    var foot = el("div", "viewer-foot", (caption ? caption + " · " : "") + "点击图片放大 / 还原 · Esc 关闭");
    box.appendChild(head); box.appendChild(body); box.appendChild(foot);
    mask.appendChild(box);
    mask.addEventListener("click", function (e) { if (e.target === mask) closeViewer(); });
    head.querySelector(".v-close").addEventListener("click", closeViewer);
    document.addEventListener("keydown", viewerEsc);
    document.body.appendChild(mask);
  }
  function viewerEsc(e) { if (e.key === "Escape") closeViewer(); }
  function closeViewer() {
    var m = document.getElementById("dsh-viewer");
    if (m) m.parentNode.removeChild(m);
    document.removeEventListener("keydown", viewerEsc);
  }

  /* ---------- 导出 ---------- */
  window.DSH = {
    esc: esc, el: el, elH: elH, qs: qs, icon: icon,
    books: books, bookById: bookById,
    cards: cards, cardMap: cardMap, cardById: cardById,
    figures: figures, figById: figById,
    anims: anims, animById: animById,
    flatten: flatten, linearIds: linearIds, locate: locate, chapterOf: chapterOf,
    phaseInfo: phaseInfo, stageLabel: stageLabel, topicClass: topicClass,
    bodyText: bodyText,
    progressGet: progressGet, isDone: isDone, setDone: setDone, setLast: setLast, doneCount: doneCount,
    highlight: highlight,
    header: header, footer: footer,
    openViewer: openViewer, pageFile: pageFile,
    PROGRESS_KEY: PROGRESS_KEY
  };
})();

/* ---------- PWA：Service Worker 注册（file:// 下自动跳过） ---------- */
(function () {
  if (location.protocol.indexOf("http") !== 0) return;
  if (!("serviceWorker" in navigator)) return;
  function reg() {
    try { navigator.serviceWorker.register("sw.js").catch(function () { /* 注册失败不影响使用 */ }); }
    catch (e) { /* 忽略 */ }
  }
  if (document.readyState === "complete") reg();
  else window.addEventListener("load", reg);
})();


/* =========================================================
 * 进入密码门挡（客户端静态校验，file:// / PWA / APK 通用）
 * ========================================================= */
(function () {
  "use strict";

  var GATE_KEY = "dsh-gate-ok";
  var GATE_HASH = 6383551961;

  function djb2(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = h * 33 + s.charCodeAt(i);
    return h;
  }

  var passed = false;
  try { passed = localStorage.getItem(GATE_KEY) === "1"; } catch (e) { passed = false; }
  if (passed) return;

  var style = document.createElement("style");
  style.id = "dsh-gate-style";
  style.appendChild(document.createTextNode("body{visibility:hidden}"));
  (document.head || document.documentElement).appendChild(style);

  function showGate() {
    if (document.getElementById("dsh-gate-mask")) return;

    var mask = document.createElement("div");
    mask.id = "dsh-gate-mask";
    mask.setAttribute("role", "dialog");
    mask.setAttribute("aria-modal", "true");
    mask.setAttribute("aria-label", "进入密码");
    mask.style.cssText = "position:fixed;top:0;right:0;bottom:0;left:0;z-index:999999;display:flex;align-items:center;justify-content:center;background:#FDF2E9;visibility:visible;";

    var box = document.createElement("div");
    box.style.cssText = "box-sizing:border-box;width:320px;max-width:86vw;padding:28px 26px 24px;background:#FFF9F4;border:1px solid #E8894A;border-radius:14px;box-shadow:0 12px 40px rgba(232,137,74,0.28);text-align:center;visibility:visible;";

    var title = document.createElement("div");
    title.textContent = "好孕学堂";
    title.style.cssText = "font-size:22px;font-weight:700;color:#B85C1E;letter-spacing:2px;visibility:visible;";

    var desc = document.createElement("div");
    desc.textContent = "请输入进入密码";
    desc.style.cssText = "margin:12px 0 16px;font-size:14px;color:#7A5236;visibility:visible;";

    var input = document.createElement("input");
    input.type = "password";
    input.id = "dsh-gate-input";
    input.setAttribute("autocomplete", "off");
    input.setAttribute("aria-label", "进入密码");
    input.style.cssText = "box-sizing:border-box;width:100%;height:42px;padding:0 12px;font-size:16px;text-align:center;color:#4A2B16;background:#FFFFFF;border:1px solid #E8894A;border-radius:8px;outline:none;visibility:visible;";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "dsh-gate-btn";
    btn.textContent = "进入";
    btn.style.cssText = "box-sizing:border-box;width:100%;height:42px;margin-top:12px;font-size:16px;font-weight:600;color:#FFFFFF;background:#E8894A;border:0;border-radius:8px;cursor:pointer;visibility:visible;";

    var err = document.createElement("div");
    err.id = "dsh-gate-err";
    err.setAttribute("role", "alert");
    err.style.cssText = "min-height:20px;margin-top:10px;font-size:13px;color:#C0392B;visibility:visible;";

    box.appendChild(title);
    box.appendChild(desc);
    box.appendChild(input);
    box.appendChild(btn);
    box.appendChild(err);
    mask.appendChild(box);
    document.body.appendChild(mask);

    function unlock() {
      try { localStorage.setItem(GATE_KEY, "1"); } catch (e) { /* 隐私模式忽略 */ }
      if (mask.parentNode) mask.parentNode.removeChild(mask);
      if (style.parentNode) style.parentNode.removeChild(style);
    }

    function attempt() {
      if (djb2(input.value) === GATE_HASH) { unlock(); return; }
      input.value = "";
      err.textContent = "密码不对，请重试";
      input.focus();
    }

    btn.addEventListener("click", attempt);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.keyCode === 13) {
        e.preventDefault();
        attempt();
      }
    });
    setTimeout(function () { input.focus(); }, 0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showGate);
  } else {
    showGate();
  }
})();
