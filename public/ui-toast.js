(function () {
  var el = null;
  var timer = null;

  var ICON =
    '<span style="width:22px !important;height:22px !important;flex:0 0 auto !important;border-radius:50% !important;background:#e5484d !important;display:flex !important;align-items:center !important;justify-content:center !important">' +
    '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></span>';

  var BASE =
    "position:fixed !important;top:96px !important;left:50% !important;" +
    "transform:translate(-50%,-8px) !important;z-index:2147483647 !important;" +
    "display:flex !important;align-items:center !important;gap:9px !important;" +
    "width:max-content !important;max-width:calc(100vw - 40px) !important;box-sizing:border-box !important;" +
    "background:#fff !important;color:#1f2937 !important;padding:9px 13px !important;" +
    "border-radius:14px !important;box-shadow:0 8px 22px rgba(0,0,0,.28) !important;" +
    "font:600 13px/1.3 'Plus Jakarta Sans',system-ui,sans-serif !important;" +
    "opacity:0 !important;pointer-events:none !important;" +
    "transition:opacity .2s ease,transform .2s ease !important;";

  function pastikanEl() {
    if (!el || !document.body.contains(el)) {
      el = document.createElement("div");
      el.id = "zu-tst";
      document.body.appendChild(el);
    }
    return el;
  }

  window.zuToast = function (teks) {
    var t = pastikanEl();
    t.setAttribute("style", BASE);
    t.innerHTML = ICON + '<span class="zt-txt"></span>';
    t.querySelector(".zt-txt").textContent = teks;

    void t.offsetWidth;
    t.style.setProperty("opacity", "1", "important");
    t.style.setProperty("transform", "translate(-50%,0)", "important");

    clearTimeout(timer);
    timer = setTimeout(function () {
      t.style.setProperty("opacity", "0", "important");
      t.style.setProperty("transform", "translate(-50%,-8px)", "important");
    }, 2400);
  };
})();
