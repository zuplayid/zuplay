(function () {
  if (window.__zuCekNama) return;
  window.__zuCekNama = true;

  const API = "https://zuplay-backend.zuplay-id.workers.dev";
  const TIMEOUT_MS = 150000;

  const style = document.createElement("style");
  style.textContent = `
    #zu-cn { display: none; margin-top: 12px; padding: 14px 16px; border-radius: 16px;
      border: 1px solid rgba(52,211,153,.35); background: rgba(16,185,129,.08); }
    #zu-cn.show { display: block; }
    #zu-cn.loading { display: flex; align-items: center; gap: 14px; min-height: 56px; }
    #zu-cn.err { color: #f87171; border-color: rgba(248,113,113,.4);
      background: rgba(248,113,113,.08); font-weight: 600; font-size: 15px; }
    #zu-cn .zu-spin { width: 22px; height: 22px; flex: 0 0 auto; border-radius: 50%;
      border: 3px solid rgba(52,211,153,.25); border-top-color: #34d399;
      animation: zuspin .8s linear infinite; }
    #zu-cn .zu-bar { width: 55%; height: 14px; border-radius: 7px;
      background: rgba(255,255,255,.08); animation: zupulse 1.2s ease-in-out infinite; }
    #zu-cn .zu-label { font-size: 12px; font-weight: 700; letter-spacing: .08em; color: #34d399; }
    #zu-cn .zu-name { margin-top: 4px; font-size: 18px; font-weight: 700; color: #ecfdf5; word-break: break-word; }
    #zu-cn .zu-sub { margin-top: 2px; font-size: 13px; color: #9ca3af; }
    @keyframes zuspin { to { transform: rotate(360deg); } }
    @keyframes zupulse { 0%, 100% { opacity: .4; } 50% { opacity: 1; } }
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

  const hide = (box) => {
    box.className = "";
    box.innerHTML = "";
  };

  const showLoading = (box) => {
    box.className = "show loading";
    box.innerHTML = "";
    const sp = document.createElement("span");
    sp.className = "zu-spin";
    const bar = document.createElement("span");
    bar.className = "zu-bar";
    box.appendChild(sp);
    box.appendChild(bar);
  };

  const showError = (box, text) => {
    box.className = "show err";
    box.innerHTML = "";
    box.textContent = text;
  };

  const showFound = (box, name, id) => {
    box.className = "show";
    box.innerHTML = "";
    const label = document.createElement("div");
    label.className = "zu-label";
    label.textContent = "AKUN DITEMUKAN";
    const nm = document.createElement("div");
    nm.className = "zu-name";
    nm.textContent = "Username: " + name;
    const sub = document.createElement("div");
    sub.className = "zu-sub";
    sub.textContent = "ID: " + id;
    box.appendChild(label);
    box.appendChild(nm);
    box.appendChild(sub);
  };

  const parseName = (s) => {
    const n = String(s || "");
    const m = n.match(/Username\s+([^.\n]+)/i);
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

  const splitIfCombined = () => {
    const { id, zone } = findInputs();
    if (!id || !zone) return;
    const m = id.value.trim().match(/^(\d{4,20})[\s(]+(\d{1,6})\)?$/);
    if (m) {
      setVal(id, m[1]);
      setVal(zone, m[2]);
    }
  };

  const check = async () => {
    const { id, zone } = findInputs();
    if (!id || !zone) return;
    const box = ensureBox(zone);

    const idVal = id.value.trim();
    const zoneVal = zone.value.replace(/[()\s]/g, "");
    if (zone.value !== zoneVal) setVal(zone, zoneVal);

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
    showLoading(box);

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
        showFound(box, parseName(j.nama), idVal);
      } else {
        showError(box, j.message || "Nama tidak ditemukan.");
        lastKey = "";
      }
    } catch (e) {
      if (my !== seq) return;
      showError(box, "Gagal cek nama, coba lagi.");
      lastKey = "";
    } finally {
      clearTimeout(abortTimer);
    }
  };

  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(check, 700);
  };

  const now = () => {
    clearTimeout(timer);
    splitIfCombined();
    check();
  };

  const attach = () => {
    const { id, zone } = findInputs();
    if (id && !id.dataset.zu) {
      id.dataset.zu = "1";
      id.addEventListener("input", schedule);
      id.addEventListener("blur", now);
      id.addEventListener("keydown", (e) => { if (e.key === "Enter") now(); });
    }
    if (zone && !zone.dataset.zu) {
      zone.dataset.zu = "1";
      zone.addEventListener("input", schedule);
      zone.addEventListener("blur", now);
    }
    hideOld();
  };

  setInterval(attach, 800);
})();
