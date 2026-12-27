// Cảnh 3D trong trang: mỗi lúc chỉ có một cảnh, gọi huy() khi rời trang.
(() => {
  const { $, el } = KHUNG;

  let canh3 = null;
  const huy = () => {
    if (canh3) canh3.destroy();
    canh3 = null;
  };
  function san(kind, say = '') {
    const d = el(`<p class="say" role="status">${say}</p>`, 'san');
    d.gan = () => {
      huy();
      canh3 = window.R3 ? R3.mount(d, kind) : null;
      if (!canh3) d.append(el('Chưa tải được mô hình 3D.', 'nogl'));
      return canh3 || { set() {} };
    };
    return d;
  }
  function keo(ten, min, max, step, f, val, cb) {
    const d = document.createElement('label');
    d.className = 'keo';
    d.innerHTML = `<span>${ten}</span><output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${val}">`;
    const i = $('input', d),
      o = $('output', d),
      go = () => {
        o.textContent = f(+i.value);
      };
    i.oninput = () => {
      go();
      cb(+i.value);
    };
    go();
    return d;
  }

  Object.assign(KHUNG, { huy, san, keo });
})();
