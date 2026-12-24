(function () {
  function naikkanMember(root) {
    var kotak = Array.from(root.querySelectorAll("div")).filter(function (d) {
      return d.children.length > 0 && /MEMBER/i.test(d.textContent) && d.parentElement;
    });
    kotak.forEach(function (k) {
      var induk = k.parentElement;
      if (!induk || induk.dataset.zuMember) return;
      var anak = Array.from(induk.children).filter(function (c) {
        return c.children.length > 0 && /MEMBER/i.test(c.textContent);
      });
      anak.forEach(function (c) { induk.insertBefore(c, induk.firstChild); });
      induk.dataset.zuMember = "1";
    });
  }
  naikkanMember(document.body);
  new MutationObserver(function () { naikkanMember(document.body); })
    .observe(document.body, { childList: true, subtree: true });
})();
