// Thanh menu: mở và đóng bảng con, nút menu trên màn hình nhỏ.
(() => {
  const top = document.querySelector('.top'),
    nut = document.getElementById('mo-menu'),
    nhom = [...top.querySelectorAll('.nhom')];
  const dat = (g, m) => {
    g.classList.toggle('mo', m);
    g.querySelector('button').setAttribute('aria-expanded', m);
  };
  const ca = m => {
    top.classList.toggle('mo', m);
    nut.setAttribute('aria-expanded', m);
    nut.setAttribute('aria-label', m ? 'Đóng menu' : 'Mở menu');
  };
  window.dongMenu = () => {
    nhom.forEach(g => dat(g, false));
    ca(false);
  };
  nut.onclick = () => ca(!top.classList.contains('mo'));
  nhom.forEach(
    g =>
      (g.querySelector('button').onclick = () => {
        const m = !g.classList.contains('mo');
        nhom.forEach(x => dat(x, x == g && m));
      }),
  );
  top.addEventListener('click', e => {
    if (e.target.closest('a')) dongMenu();
  });
  document.addEventListener('click', e => {
    if (!top.contains(e.target)) dongMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key != 'Escape') return;
    const g = nhom.find(x => x.classList.contains('mo'));
    if (g) {
      dat(g, false);
      g.querySelector('button').focus();
    } else if (top.classList.contains('mo')) {
      ca(false);
      nut.focus();
    }
  });
  top.addEventListener('focusout', e =>
    nhom.forEach(g => {
      if (g.classList.contains('mo') && e.relatedTarget && !g.contains(e.relatedTarget)) dat(g, false);
    }),
  );
})();
