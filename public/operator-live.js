(function () {
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";
  var MAP = { "Telkomsel": "telkomsel", "Indosat": "indosat", "by.U": "by.u", "XL": "xl", "AXIS": "axis", "Tri": "tri", "Smartfren": "smartfren" };

  async function ambil(op) {
    var out = [];
    var tipe = ["pulsa", "kuota"];
    for (var i = 0; i < tipe.length; i++) {
      try {
        var r = await fetch(BE + "/api/catalog/pulsa?op=" + op + "&type=" + tipe[i]);
        var j = await r.json();
        if (j.success && j.data) {
          j.data.forEach(function (p) { if (!p.habis) out.push([p.name, p.sell_price]); });
        }
      } catch (e) {}
    }
    return out;
  }

  async function isi() {
    if (typeof zuOperatorData === "undefined") return;
    for (var nama in MAP) {
      var list = await ambil(MAP[nama]);
      if (list.length && zuOperatorData[nama]) zuOperatorData[nama].packs = list;
    }
  }

  isi();
})();
