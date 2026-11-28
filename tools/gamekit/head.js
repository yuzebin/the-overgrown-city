/* 报错守护：放在 <head> 最前面，先于游戏脚本执行。任何未捕获的错误都会被记录，并给玩家一张可读的提示卡，而不是无声地卡住。 */
(function () {
  var E = window.__gkErrors = [];
  function card(msg) {
    if (window.__gkCrash) return;
    window.__gkCrash = true;
    function mount() {
      if (document.getElementById("gk-crash")) return;
      var o = document.createElement("div");
      o.id = "gk-crash";
      o.setAttribute("style", "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(6,10,18,.92);color:#f4f7fb;font-family:system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif");
      var box = document.createElement("div");
      box.setAttribute("style", "max-width:480px;padding:24px 26px;border-radius:18px;background:#152030;border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 32px rgba(0,0,0,.4)");
      var h2 = document.createElement("h2"); h2.textContent = "游戏出了点问题"; h2.setAttribute("style", "margin:0 0 8px;font-size:22px");
      var p = document.createElement("p"); p.textContent = "页面遇到了一个错误。点下面的按钮重新开始；如果反复出现，请换一个浏览器（推荐 Chrome 或 Edge）再试。"; p.setAttribute("style", "margin:0 0 14px;font-size:14px;line-height:1.7;color:#c2ccda");
      var code = document.createElement("div"); code.textContent = msg || "未知错误"; code.setAttribute("style", "font:12px/1.5 ui-monospace,Menlo,monospace;color:#ff8a8a;background:rgba(0,0,0,.35);padding:8px 10px;border-radius:8px;margin-bottom:14px;word-break:break-all;max-height:110px;overflow:auto");
      var b = document.createElement("button"); b.textContent = "重新开始"; b.setAttribute("style", "border:0;cursor:pointer;font:800 15px system-ui,sans-serif;color:#231a04;background:linear-gradient(180deg,#ffe98f,#ffb347);border-radius:999px;padding:12px 32px");
      b.onclick = function () { location.reload(); };
      box.appendChild(h2); box.appendChild(p); box.appendChild(code); box.appendChild(b); o.appendChild(box);
      (document.body || document.documentElement).appendChild(o);
    }
    if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  }
  window.addEventListener("error", function (e) {
    if (!e || !e.message) return; // 资源加载失败等无文字的错误不处理
    var m = e.message + (e.lineno ? "  @行" + e.lineno + ":" + e.colno : "");
    E.push(m);
    card(m);
  });
  window.addEventListener("unhandledrejection", function (e) {
    var r = e && e.reason;
    var m = "promise: " + (r && r.message ? r.message : r);
    E.push(m);
    card(m);
  });
})();
