/* =========================================================
 * app/sw.js —— 好孕学堂 PWA Service Worker
 * 仅在 http/https 下注册（见 js/common.js）；file:// 本地双击不受影响。
 * 策略：外壳（html/js/css）network-first；图片/静态资产 stale-while-revalidate。
 * 只预缓存外壳，不预缓存 assets/pages 的 872 张页图。
 * ========================================================= */
"use strict";

var SHELL_CACHE = "dsh-shell-v1";
var RUNTIME_CACHE = "dsh-runtime-v1";
var SHELL = [
  "./index.html", "./card.html", "./course.html", "./quickref.html", "./search.html", "./selftest.html",
  "./manifest.webmanifest", "./css/style.css",
  "./js/common.js", "./js/page-home.js", "./js/page-card.js", "./js/page-course.js",
  "./js/page-quickref.js", "./js/page-search.js", "./js/page-selftest.js",
  "./data/books.js", "./data/course.js", "./data/cards_1.js", "./data/cards_2.js", "./data/cards_3.js",
  "./data/cards_4.js", "./data/cards_5.js", "./data/cards_6.js", "./data/cards_7.js", "./data/cards_8.js",
  "./data/cards_9.js", "./data/cards_10.js", "./data/cards_11.js", "./data/cards_12.js",
  "./data/figures.js", "./data/anims.js", "./data/search.js",
  "./assets/icons/icon-192.png", "./assets/icons/icon-512.png", "./assets/icons/icon-maskable-192.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(SHELL_CACHE).then(function (cache) {
    return cache.addAll(SHELL);
  }).then(function () {
    return self.skipWaiting();
  }));
});

self.addEventListener("activate", function (event) {
  var keep = [SHELL_CACHE, RUNTIME_CACHE];
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (key) {
      return keep.indexOf(key) === -1 ? caches.delete(key) : null;
    }));
  }).then(function () {
    return self.clients.claim();
  }));
});

function cachePut(cacheName, request, response) {
  if (!response || response.status !== 200 || response.type === "opaque") return response;
  var copy = response.clone();
  return caches.open(cacheName).then(function (cache) {
    return cache.put(request, copy);
  }).then(function () {
    return response;
  });
}

function networkFirst(request) {
  return fetch(request).then(function (response) {
    return cachePut(SHELL_CACHE, request, response);
  }).catch(function () {
    return caches.match(request).then(function (hit) {
      if (hit) return hit;
      return request.mode === "navigate" ? caches.match("./index.html") : Response.error();
    });
  });
}

function staleWhileRevalidate(event, request) {
  return caches.match(request).then(function (hit) {
    var refresh = fetch(request).then(function (response) {
      return cachePut(RUNTIME_CACHE, request, response);
    }).catch(function () {
      return null;
    });
    event.waitUntil(refresh);
    return hit || refresh.then(function (response) {
      return response || Response.error();
    });
  });
}

function isAsset(url) {
  return /\.(?:png|jpe?g|webp|gif|svg|ico|woff2?|ttf|otf)$/i.test(url.pathname);
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;
  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.protocol !== "http:" && url.protocol !== "https:") return;
  if (request.mode === "navigate" || /\.(?:html?|js|css|webmanifest)$/i.test(url.pathname)) {
    event.respondWith(networkFirst(request));
  } else if (isAsset(url)) {
    event.respondWith(staleWhileRevalidate(event, request));
  }
});
