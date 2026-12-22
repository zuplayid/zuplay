(function () {
  function gantiLabel() {
    Array.from(document.querySelectorAll("h1,h2,h3,h4,div,span,p,b")).forEach(function (el) {
      if (el.children.length === 0 && el.textContent.trim() === "Pilih Diamond") {
        el.textContent = "Pilih Produk";
      }
    });
  }
  gantiLabel();
  new MutationObserver(gantiLabel).observe(document.body, { childList: true, subtree: true });
})();
