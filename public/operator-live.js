(function () {
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";
  var MAP = { "Telkomsel": "telkomsel", "Indosat": "indosat", "by.U": "by.u", "XL": "xl", "AXIS": "axis", "Tri": "tri", "Smartfren": "smartfren" };
  window.zuOperatorItems = {};

  async function ambil(op) {
    var out = [];
    var tipe = ["pulsa", "kuota"];
    for (var i = 0; i < tipe.length; i++) {
      try {
        var r = await fetch(BE + "/api/catalog/pulsa?op=" + op + "&type=" + tipe[i]);
        var j = await r.json();
        if (j.success && j.data) {
          j.data.forEach(function (p) {
            if (!p.habis) out.push({ code: p.code, name: p.name, price: Number(p.sell_price) });
          });
        }
      } catch (e) {}
    }
    return out;
  }

  async function isi() {
    if (typeof zuOperatorData === "undefined") return;
    for (var nama in MAP) {
      var items = await ambil(MAP[nama]);
      if (!items.length || !zuOperatorData[nama]) continue;
      window.zuOperatorItems[nama] = items;
      zuOperatorData[nama].packs = items.map(function (x) { return [x.name, x.price]; });
    }
  }

  window.zuOperatorReady = isi();
})();
