/* 在 TikTok、Instagram 这类 App 自带的浏览器里打开时，页面最上面提示换到真正的浏览器（用户 2026-12-28 定）。
   只提示，能关掉，不拦人。看的是“现在是不是在 App 里”，不看从哪来。官网首页和用户页放同一个文件，要一样。 */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search), to = q.get("pp_to");
  if (to && /^[a-z]{1,12}$/.test(to)) {                                  // 安卓“在浏览器里打开”带不了 # 后面的部分，先放在参数里，到了再放回去
    q.delete("pp_to");
    history.replaceState(null, "", location.pathname + (String(q) ? "?" + q : "") + "#/" + to);
  }
  var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua), droid = /Android/.test(ua);
  var APP = [["threads", /Barcelona/], ["tiktok", /TikTok|musical_ly|Bytedance|trill_/i], ["instagram", /Instagram/], ["facebook", /FBAN|FBAV|FB_IAB|FBIOS/], ["snapchat", /Snapchat/], ["linkedin", /LinkedInApp/],
    ["pinterest", /Pinterest/], ["x", /Twitter/], ["reddit", /Reddit/], ["wechat", /MicroMessenger/], ["app", /\bLine\/|\bQQ\/|Weibo|KAKAOTALK/]];
  var name = "";
  for (var i = 0; i < APP.length && !name; i++) if (APP[i][1].test(ua)) name = APP[i][0];
  if (!name && droid && /; wv\)/.test(ua)) name = "app";                                       // YouTube 等没写名字的
  if (!name && ios && !/Safari\//.test(ua) && !navigator.standalone) name = "app";              // 苹果上真正的浏览器都写着 Safari；从桌面打开的不算
  if (!ios && !droid) name = "";
  window.ppInApp = name;
  if (!name) return;
  var KEY = "pp_inapp_no", mem = false;
  function seen() { try { return mem || Date.now() - Number(localStorage.getItem(KEY) || 0) < 864e5; } catch (e) { return mem; } }
  if (seen()) return;

  // 标题 | 说明 | 在浏览器里打开 | 复制链接 | 已复制 | 知道了
  var T = {
    en: "Open this in your browser|The microphone may not work inside this app, so we couldn't hear you read. Tap ⋯ at the top and choose “Open in browser”, or copy the link.|Open in browser|Copy link|Copied. Paste it in your browser.|Got it",
    zh: "请换到浏览器里打开|在这个 App 里，麦克风可能用不了，就听不到你读。点上面的 ⋯，选“在浏览器中打开”，或者复制链接。|在浏览器里打开|复制链接|已复制，到浏览器里粘贴打开|知道了",
    "zh-TW": "請換到瀏覽器裡開啟|在這個 App 裡，麥克風可能無法使用，就聽不到你讀。點上面的 ⋯，選「在瀏覽器中開啟」，或複製連結。|在瀏覽器裡開啟|複製連結|已複製，到瀏覽器裡貼上開啟|知道了",
    ja: "ブラウザで開いてください|このアプリの中ではマイクが使えず、声を聞き取れないことがあります。上の ⋯ から「ブラウザで開く」を選ぶか、リンクをコピーしてください。|ブラウザで開く|リンクをコピー|コピーしました。ブラウザに貼り付けてください|閉じる",
    es: "Ábrelo en tu navegador|Dentro de esta app puede que el micrófono no funcione y no podamos oírte. Toca ⋯ arriba y elige «Abrir en el navegador», o copia el enlace.|Abrir en el navegador|Copiar enlace|Copiado. Pégalo en tu navegador.|Entendido",
    fr: "Ouvrez dans votre navigateur|Dans cette appli, le micro peut ne pas marcher et nous ne pourrions pas vous entendre. Touchez ⋯ en haut puis « Ouvrir dans le navigateur », ou copiez le lien.|Ouvrir dans le navigateur|Copier le lien|Copié. Collez-le dans votre navigateur.|Compris",
    de: "Öffne das im Browser|In dieser App geht das Mikrofon vielleicht nicht, dann hören wir dich nicht. Tippe oben auf ⋯ und wähle „Im Browser öffnen“ oder kopiere den Link.|Im Browser öffnen|Link kopieren|Kopiert. Füge ihn im Browser ein.|Alles klar",
    ko: "브라우저에서 열어 주세요|이 앱 안에서는 마이크가 안 될 수 있어 목소리를 들을 수 없어요. 위의 ⋯를 누르고 ‘브라우저에서 열기’를 고르거나 링크를 복사하세요.|브라우저에서 열기|링크 복사|복사했어요. 브라우저에 붙여 넣으세요|알겠어요",
    pt: "Abra no seu navegador|Dentro deste app o microfone pode não funcionar e não conseguiríamos ouvir você. Toque em ⋯ no topo e escolha “Abrir no navegador”, ou copie o link.|Abrir no navegador|Copiar link|Copiado. Cole no seu navegador.|Entendi",
    ru: "Откройте в браузере|В этом приложении микрофон может не работать, и мы вас не услышим. Нажмите ⋯ вверху и выберите «Открыть в браузере» или скопируйте ссылку.|Открыть в браузере|Скопировать ссылку|Скопировано. Вставьте в браузере.|Понятно",
    vi: "Hãy mở bằng trình duyệt|Trong ứng dụng này micro có thể không hoạt động nên chúng tôi không nghe được bạn đọc. Chạm ⋯ ở trên rồi chọn “Mở bằng trình duyệt”, hoặc sao chép liên kết.|Mở bằng trình duyệt|Sao chép liên kết|Đã sao chép. Dán vào trình duyệt nhé.|Đã hiểu",
    th: "เปิดในเบราว์เซอร์ของคุณ|ในแอปนี้ไมโครโฟนอาจใช้ไม่ได้ เราจึงอาจไม่ได้ยินเสียงคุณ แตะ ⋯ ด้านบนแล้วเลือก “เปิดในเบราว์เซอร์” หรือคัดลอกลิงก์|เปิดในเบราว์เซอร์|คัดลอกลิงก์|คัดลอกแล้ว นำไปวางในเบราว์เซอร์|เข้าใจแล้ว",
    id: "Buka di browser kamu|Di dalam aplikasi ini mikrofon mungkin tidak berfungsi, jadi kami tidak bisa mendengarmu. Ketuk ⋯ di atas lalu pilih “Buka di browser”, atau salin tautannya.|Buka di browser|Salin tautan|Tersalin. Tempel di browser kamu.|Mengerti",
    my: "ဘရောက်ဇာမှာ ဖွင့်ပါ|ဒီ App ထဲမှာ မိုက်ခရိုဖုန်း အလုပ်မလုပ်နိုင်လို့ သင့်အသံကို မကြားရနိုင်ပါ။ အပေါ်က ⋯ ကိုနှိပ်ပြီး “ဘရောက်ဇာမှာ ဖွင့်ရန်” ကိုရွေးပါ၊ ဒါမှမဟုတ် လင့်ခ်ကို ကူးယူပါ။|ဘရောက်ဇာမှာ ဖွင့်ရန်|လင့်ခ် ကူးယူရန်|ကူးပြီးပါပြီ။ ဘရောက်ဇာမှာ ထည့်ပါ|နားလည်ပါပြီ"
  };
  function words() { var l = document.documentElement.lang || navigator.language || "en"; if (/^zh-(TW|HK|MO|Hant)/i.test(l)) l = "zh-TW"; return (T[l] || T[l.split("-")[0]] || T.en).split("|"); }
  /** 换到浏览器里要打开的网址：只带语言和来源，来源不能丢；别的参数不带。 */
  function link(flat) {
    var a = new URLSearchParams(location.search), s = null, o = new URLSearchParams(), h = location.hash.split("?")[0];
    try { s = JSON.parse(localStorage.getItem("pp_src") || "null"); } catch (e) { }
    if (document.documentElement.lang) o.set("lang", document.documentElement.lang);
    o.set("utm_source", a.get("utm_source") || (s && s.src !== "direct" && s.src) || (name === "app" ? "direct" : name));
    var c = a.get("utm_campaign") || (s && s.c), p = a.get("utm_content") || (s && s.p);
    if (c) o.set("utm_campaign", c);
    if (p) o.set("utm_content", p);
    var n = a.get("learn"); try { n = n || sessionStorage.getItem("pp_learn"); } catch (e) { }
    if (n && /^[a-z]{2}$/.test(n)) o.set("learn", n);                                        // 推广链接里选好的要练的语言
    if (flat && /^#\/[a-z]{1,12}$/.test(h)) o.set("pp_to", h.slice(2));
    return location.host + location.pathname + "?" + o + (flat ? "" : h);
  }
  var box, lab;
  function close() { mem = true; try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { } if (box) box.remove(); box = null; }
  function copy() {
    var u = "https://" + link(), done = function () { lab.textContent = words()[4]; };
    var old = function () { var t = document.createElement("textarea"); t.value = u; t.style.cssText = "position:fixed;top:0;opacity:0;font-size:16px"; document.body.appendChild(t); t.focus(); t.select(); t.setSelectionRange(0, u.length); var ok = false; try { ok = document.execCommand("copy"); } catch (e) { } t.remove(); if (ok) done(); else prompt(words()[3], u); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, old); else old();
  }
  var user = /^app\./.test(location.hostname);                          // 用户页只在进门的几页提示，上课时不占地方
  function here() { return !user || /^(#\/?|#\/(test|login|signup).*|)$/.test(location.hash); }
  function draw() {
    if (mem || !document.body) return;
    var w = words(), css = "font:700 16px/1.3 system-ui,sans-serif;min-height:46px;padding:8px 18px;border-radius:12px;cursor:pointer;";
    if (!box) { box = document.createElement("aside"); box.id = "pp-inapp"; document.body.insertBefore(box, document.body.firstChild); }
    box.innerHTML = ""; box.setAttribute("role", "note");
    box.style.cssText = "position:relative;z-index:60;box-sizing:border-box;width:100%;padding:16px 18px 18px;background:#FFC766;color:#0B0D12;font:16px/1.5 system-ui,sans-serif;text-align:start";
    var b = document.createElement("strong"), p = document.createElement("p"), r = document.createElement("div");
    b.textContent = w[0]; b.style.cssText = "display:block;font-size:19px;line-height:1.3"; p.textContent = w[1]; p.style.cssText = "margin:6px 0 12px;max-width:62ch;color:inherit;font-size:16px"; r.style.cssText = "display:flex;flex-wrap:wrap;gap:10px";
    function btn(t, main, f) { var x = document.createElement("button"); x.type = "button"; x.textContent = t; x.style.cssText = css + (main ? "border:0;background:#0B0D12;color:#fff" : "border:2px solid #0B0D12;background:none;color:#0B0D12"); x.onclick = f; r.appendChild(x); return x; }
    if (droid) btn(w[2], true, function () { var u = link(true); location.href = "intent://" + u + "#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end"; });
    lab = btn(w[3], !droid, copy); btn(w[5], false, close);
    box.append(b, p, r); box.style.display = here() ? "" : "none";
  }
  function go() {
    draw();
    new MutationObserver(function () { if (box) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });     // 用户换了界面语言，跟着换
    if (user) setInterval(function () { if (box) box.style.display = here() ? "" : "none"; }, 400);
    document.addEventListener("click", function (e) { if (box && e.target.closest && e.target.closest(".t-go")) close(); }, true);                  // 看到了还是要开始测：不再占地方
  }
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
})();
