(function () {
  function gantiTeks(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue.trim() === "Pilih Diamond") {
        node.nodeValue = node.nodeValue.replace("Pilih Diamond", "Pilih Produk");
      }
    }
  }
  gantiTeks(document.body);
  new MutationObserver(function () { gantiTeks(document.body); })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
})();
