(function () {
  if (window.__zuCekNama) return;
  window.__zuCekNama = true;

  const API = "https://zuplay-backend.zuplay-id.workers.dev";
  const TIMEOUT_MS = 150000;

  const style = document.createElement("style");
  style.textContent = `
    #zu-cn { margin-top: 12px; padding: 14px 16px; border-radius: 14px;
      border: 1px solid rgba(52,211,153,.35); background: rgba(16,185,129,.08);
      color: #34d399; font-weight: 600; font-size: 15px; display: none;
      align-items: center; gap: 10px; }
    #zu-cn.show { display: flex; }
    #zu-cn.err { color: #f87171; border-color: rgba(248,113,113,.4); background: rgba(248,113,113,.08); }
    #zu-cn .zu-spin { width: 18px; height: 18px; flex: 0 0 auto; border-radius: 50%;
      border: 3px solid rgba(52,211,153,.25); border-top-color: #34d399;
      animation: zuspin .8s linear infinite; }
    @keyframes zuspin { to { transform: rotate(360deg); } }
  `;
  document.head.appendChild(style);

  let timer = null;
  let seq = 0;
  let lastKey = "";

  const setVal = (el, v) => {
    const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
    desc.set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };

  const findInputs = () => ({
    id: document.querySelector('input[placeholder="User ID / Player ID"]'),
    zone: document.querySelector('input[placeholder^="Server ID"]')
  });

  const getGame = () => {
    const lbl = [...document.querySelectorAll("span,div,p,td,th,dt,label")]
      .find((e) => e.children.length === 0 && e.textContent.trim() === "Game");
    if (!lbl || !lbl.parentElement) return "";
    return [...lbl.parentElement.children]
      .filter((c) => c !== lbl).map((c) => c.textContent).join(" ").trim();
  };

  const ensureBox = (zoneEl) => {
    let box = document.getElementById("zu-cn");
    if (!box) {
      box = document.createElement("div");
      box.id = "zu-cn";
    }
    const anchor = zoneEl.parentElement;
    if (box.previousElementSibling !== anchor) {
      anchor.insertAdjacentElement("afterend", box);
    }
    return box;
  };

  const show = (box, text, cls, loading) => {
    box.className = "show" + (cls ? " " + cls : "");
    box.textContent = "";
    if (loading) {
      const sp = document.createElement("span");
      sp.className = "zu-spin";
      box.appendChild(sp);
    }
    const t = document.createElement("span");
    t.textContent = text;
    box.appendChild(t);
  };

  const hide = (box) => {
    box.className = "";
    box.textContent = "";
  };

  const cleanName = (s) => {
    const n = String(s || "");
    const m = n.match(/Username\s+(.+?)\.\s/);
    if (m) return m[1].trim();
    const part = n.includes(" / ") ? n.split(" / ").pop() : n;
    return part.replace(/[\u3164\u200b\s]+/g, " ").trim();
  };

  const hideOld = () => {
    document.querySelectorAll("div,p,span").forEach((el) => {
      if (el.id === "zu-cn" || el.closest("#zu-cn")) return;
      if (el.querySelector("input")) return;
      const t = el.textContent.trim();
      if (t.startsWith("Nama akun:") || t.startsWith("Nama tidak ditemukan")) {
        el.style.display = "none";
      }
    });
  };

  const check = async () => {
    const { id, zone } = findInputs();
    if (!id || !zone) return;
    const box = ensureBox(zone);

    let idVal = id.value.trim();
    const m = idVal.match(/^(\d{4,20})\s*\(\s*(\d{1,6})\s*\)$/);
    if (m) {
      idVal = m[1];
      setVal(id, m[1]);
      setVal(zone, "(" + m[2] + ")");
    }

    const zoneVal = zone.value.replace(/[()\s]/g, "");

    const game = getGame();
    if (!/^\d{4,20}$/.test(idVal) || !game) {
      hide(box);
      lastKey = "";
      return;
    }
    if (zoneVal && !/^\d{1,6}$/.test(zoneVal)) {
      hide(box);
      return;
    }

    const key = game + "|" + idVal + "|" + zoneVal;
    if (key === lastKey) return;
    lastKey = key;

    const my = ++seq;
    show(box, "Menunggu HAYBI, bisa sampai 1-2 menit...", "", true);

    const ctrl = new AbortController();
    const abortTimer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);

    try {
      const qs = new URLSearchParams({ game, id: idVal, zone: zoneVal });
      const r = await fetch(API + "/api/catalog/cek-nama?" + qs.toString(), {
        cache: "no-store",
        signal: ctrl.signal
      });
      const j = await r.json();
      if (my !== seq) return;
      if (j.success && j.nama) {
        show(box, "Nama akun: " + cleanName(j.nama), "", false);
      } else {
        show(box, j.message || "Nama tidak ditemukan.", "err", false);
        lastKey = "";
      }
    } catch (e) {
      if (my !== seq) return;
      show(box, "Gagal cek nama, coba lagi.", "err", false);
      lastKey = "";
    } finally {
      clearTimeout(abortTimer);
    }
  };

  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(check, 700);
  };

  const attach = () => {
    const { id, zone } = findInputs();
    [id, zone].forEach((el) => {
      if (el && !el.dataset.zu) {
        el.dataset.zu = "1";
        el.addEventListener("input", schedule);
      }
    });
    hideOld();
  };

  setInterval(attach, 800);
})();
