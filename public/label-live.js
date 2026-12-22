(function () {
  function ganti(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue.indexOf("Pilih Diamond") !== -1) {
        node.nodeValue = node.nodeValue.split("Pilih Diamond").join("Pilih Produk");
      }
    }
  }
  ganti(document.body);
  new MutationObserver(function () { ganti(document.body); })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
})();
