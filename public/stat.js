/* Pinpoint 推广统计：官网、SEO 页、用户页都放这一个文件。
   官网和 SEO 页：不用 cookie，也不在浏览器里存东西。报：从哪来、看了哪几页、停多久、点了什么按钮。
   自己人的设备：打开一次 https://pinpoint.ai-pc.top/?pp_me=1 就不再计入，?pp_me=0 恢复。
   用户页：把来源存到注册完成，报一次就删。 */
(function () {
  "use strict";
  var API = "https://ppapi.ai-pc.top/api/g/", APP = "app.pinpoint.ai-pc.top";
  var host = location.hostname, inApp = host === APP, q = new URLSearchParams(location.search), KEY = "pp_src";
  if (host !== APP && host !== "pinpoint.ai-pc.top" && !window.PP_STAT_TEST) return;      // 本机预览不计数
  if (location.protocol === "http:" && !window.PP_STAT_TEST) return;                                                     // 马上要转到 https，到了再计
  if (window.PP_STAT_TEST) { API = window.PP_STAT_TEST.api; inApp = !!window.PP_STAT_TEST.app; }

  // 自己人的设备和自动程序不计。两个网址各存各的，所以官网存好再去用户页存一次
  var mine = q.get("pp_me"), off = false;
  try { if (mine === "1" || mine === "0") localStorage.setItem("pp_me", mine); off = localStorage.getItem("pp_me") === "1"; } catch (e) { }
  if (mine === "1" || mine === "0") {
    if (!inApp) { location.replace("https://" + APP + "/?pp_me=" + mine); return; }
    setTimeout(function () { alert(mine === "1" ? "好了，这台设备以后不计入统计。" : "这台设备重新计入统计。"); }, 600);
  }
  if ((off || navigator.webdriver) && !window.PP_STAT_TEST) return;

  function get() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function put(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) { } }

  var from = "";
  try { from = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) { }
  if (from === host && /^http:/.test(document.referrer)) from = "";                         // 刚从 http 转过来，是同一次来访的开头
  // 登录和付款跳回来，不算新来的
  var ours = from === host || /(^|\.)ai-pc\.top$|^accounts\.google\.|(^|\.)paddle\.com$/.test(from);
  var page = location.pathname.replace(/index\.html$/, "") || "/";
  var ua = navigator.userAgent;
  var box = /Barcelona/.test(ua) ? "threads" : /Snapchat/.test(ua) ? "snapchat" : /TikTok|musical_ly|Bytedance|trill_/i.test(ua) ? "tiktok" : /Instagram/i.test(ua) ? "instagram" : /FBAN|FBAV/i.test(ua) ? "facebook" :
    /MicroMessenger/i.test(ua) ? "wechat" : /LinkedInApp/i.test(ua) ? "linkedin" : /\bGSA\//.test(ua) ? "google" : "";
  // 链接上的标记优先；没有标记，看从哪个网站点过来；再没有，看在哪个 App 里打开
  var me = { src: q.get("utm_source") || (ours ? "" : from) || box || "direct", c: q.get("utm_campaign") || (page !== "/" && !inApp ? page.replace(/^\/|\/$/g, "").replace(/\//g, "-") : "") };

  var land = fetch("/cdn-cgi/trace").then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { return (/^loc=(\w\w)$/m.exec(t) || [])[1] || ""; }).catch(function () { return ""; });
  var here = "";
  land.then(function (c) { here = c; });
  function route() { var h = location.hash.split("?")[0]; h = h.indexOf("#/") === 0 ? h.slice(1).replace(/\d+/g, "n") : ""; return ((inApp ? "app" : h && page === "/" ? "" : page) + h).slice(0, 60); }
  function send(step, t, x) {
    var b = JSON.stringify({ s: step, src: me.src, c: me.c, p: page, co: here, "in": box, v: x && step === "leave" ? x : route(), t: t, x: step === "tap" ? x : undefined, lg: navigator.language });
    if (!(navigator.sendBeacon && navigator.sendBeacon(API + "v", b))) fetch(API + "v", { method: "POST", body: b, keepalive: true, mode: "no-cors" }).catch(function () { });
  }

  var nav = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0]) || {};
  var fresh = nav.type !== "reload" && nav.type !== "back_forward";

  // 每一页停了多久：只算看得见的时间
  var quiet = false, at = route(), t0 = document.hidden ? 0 : Date.now();
  function leave() { if (t0 && !quiet) { var s = Math.round((Date.now() - t0) / 1000); if (s > 0) send("leave", s, at); } t0 = 0; }
  function follow() {
    addEventListener("hashchange", function () { if (quiet || route() === at) return; leave(); at = route(); t0 = Date.now(); send("look"); });
    document.addEventListener("visibilitychange", function () { if (document.hidden) leave(); else t0 = Date.now(); });
    addEventListener("pagehide", leave);
  }

  if (!inApp) {
    land.then(function () { send(!fresh ? "look" : ours ? "view" : "visit"); });
    follow();
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("a,button"), x = b && (b.getAttribute("aria-label") || b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
      if (x) send("tap", 0, x);
    }, true);
    window.ppSrc = function () {                                   // 官网按钮去用户页时调用，带上来源
      send("go");
      return "&utm_source=" + encodeURIComponent(me.src) + "&utm_campaign=" + encodeURIComponent(me.c) + "&utm_content=" + encodeURIComponent(page);
    };
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.hasAttribute("data-app")) return;
      var u;
      try { u = new URL(a.href, location.href); } catch (x) { return; }
      var toApp = u.hostname === APP;
      if (toApp) send("go");
      if ((toApp || (u.hostname === host && u.pathname !== location.pathname)) && !u.searchParams.has("utm_source")) {
        u.searchParams.set("utm_source", me.src);
        if (me.c) u.searchParams.set("utm_campaign", me.c);
        if (toApp) u.searchParams.set("utm_content", page);
        a.href = u.href;
      }
    }, true);
    return;
  }

  /* ---------- 用户页 ---------- */
  var KNOWN = "pp_known", known = false;
  try { known = localStorage.getItem(KNOWN) === "1"; } catch (e) { }
  window.ppStep = function (s) { if (!known) send(s); };           // 注册前测试：test 开始，tested 看到结果
  if (known) return;                                               // 在这台设备登录过的老用户，不再算新来的
  var old = get(), first = q.get("utm_content") || "";
  if (!old || (old.src === "direct" && me.src !== "direct")) { old = { src: me.src, c: me.c, p: first }; put(old); }   // 只认第一次的来源
  land.then(function () { send(fresh && (q.get("utm_source") || !ours) ? "app" : "look"); });
  follow();
  var busy = false, done = false, raw = window.fetch;
  function tell() {
    if (busy || done) return;
    busy = true;
    var v = get() || old;
    land.then(function (c) {
      return raw.call(window, API + "who", { method: "POST", credentials: "include", body: JSON.stringify({ src: v.src, c: v.c, p: v.p, co: c }) });
    }).then(function (r) { if (r.ok) { done = quiet = true; put(null); try { localStorage.setItem(KNOWN, "1"); } catch (e) { } } }).catch(function () { }).then(function () { busy = false; });
  }
  window.fetch = function () {                                     // 登录成功后页面会读一次 /api/profile，这时报来源
    var p = raw.apply(this, arguments);
    p.then(function (r) { if (r.ok && /\/api\/profile$/.test(r.url)) tell(); }, function () { });
    return p;
  };
})();
