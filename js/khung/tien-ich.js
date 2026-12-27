// Hàm nhỏ dùng chung cho khung web. Các file khung/ và bai-hoc/ chia sẻ với nhau qua biến KHUNG, mở đầu từ file này.
(() => {
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'),
    DAT = 7; // số câu đúng tối thiểu trên 10 để qua bài
  const vn = (x, n = 1) => (+x.toFixed(n)).toString().replace('.', ',').replace('-', '−');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const norm = s =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  const tron = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const el = (html, cls = '') => {
    const d = document.createElement('div');
    d.className = cls;
    d.innerHTML = html;
    return d;
  };
  const nut = (t, f, c = '') => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'nut ' + c;
    b.innerHTML = t;
    b.onclick = f;
    return b;
  };
  const chu = s =>
    s.replace(
      /\[\[([^|\]]+)\|([^\]]+)\]\]/g,
      (_, id, t) => `<button type="button" class="tn" data-tn="${id}">${t}</button>`,
    );

  window.KHUNG = { $, $$, app, DAT, vn, esc, norm, tron, el, nut, chu };
})();
