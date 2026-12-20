(function () {
  if (!location.pathname.startsWith('/admin2')) return;
  var css = `
    :root { color-scheme: dark; }
    body { background: #050c09 !important; color: #e8f5ee; font-family: Inter, system-ui, sans-serif; }
    * { border-color: #15382a; }
    h1, h2, h3 { color: #e8f5ee; }
    a { color: #2ee59d; }
    input, select, textarea {
      background: #0b1a13 !important; color: #e8f5ee !important;
      border: 1px solid #1d4a37 !important;
    }
    button { transition: all .2s; }
  `;
  var s = document.createElement('style');
  s.id = 'zu-admin-theme';
  s.textContent = css;
  document.head.appendChild(s);
})();
