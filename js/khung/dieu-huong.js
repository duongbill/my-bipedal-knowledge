// Điều hướng: di() đọc địa chỉ sau dấu # rồi vẽ trang tương ứng. Thêm trang mới thì thêm một nhánh trong di(). Nạp cuối cùng trong các script thường.
(() => {
  const {
    $,
    $$,
    app,
    tron,
    el,
    nut,
    chu,
    KEY,
    st,
    luu,
    tim1,
    huy,
    keo,
    docSo,
    dungSo,
    goiY,
    anhTG,
    trangBai,
    dem,
    trangChu,
    trangLT,
    trangSo,
    pop,
    trangGV,
    trangCMS,
    trangMayNay,
  } = KHUNG;

  const dau = () => {
    document.body.classList.toggle('gv', st.gv);
    const hoc = $('#hoc');
    hoc.href = st.mo || '#/lo-trinh' + (window.capHoc?.() ? '/' + capHoc() : '');
    hoc.textContent = st.mo ? 'Học tiếp' : 'Vào học';
    $$('.top nav a').forEach(a => {
      const h = a.getAttribute('href'),
        on =
          location.hash.startsWith(h) ||
          (/^#\/bai\//.test(location.hash) && h.endsWith('/' + (tim1(location.hash.split('/')[2]) || {}).b));
      a.toggleAttribute('data-on', on);
    });
    $$('.top .nhom').forEach(g =>
      g.toggleAttribute(
        'data-on',
        !!$('a[data-on]', g) || (location.hash == '#/lo-trinh' && !!$('[href="#/lo-trinh/thcs"]', g)),
      ),
    );
    dongMenu();
  };
  const hoc = window.HOC({ app, $, $$, el, nut, keo, chu, tron, docSo, dungSo, st, luu, goiY, anhTG, tim1 });
  const choi = window.CHOI({ app, $, $$, el, nut, tron, st, luu, anhTG, keu: hoc.keu, nutAm: hoc.nutAm });
  const lapTrinh = window.LAPTRINH({ app, $, $$, el, nut, st, luu });
  function di() {
    let [, a, b, c] = location.hash.split('/');
    pop.hidden = true;
    window.dongSanChoi?.();
    window.dongLapRap?.();
    lapTrinh.dong();
    document.body.append(pop);
    if (a == 'bai' && !c && hoc.co(b)) {
      a = 'hoc';
      history.replaceState(null, '', '#/hoc/' + b);
    }
    if (a == 'hoc' && hoc.co(b)) {
      choi.dong();
      huy();
      document.body.dataset.trang = 'hoc';
      hoc.mo(b, parseInt(c) || 0);
      document.title = $('h1', app).textContent + ' | MyBiRobot';
      dau();
      return;
    }
    hoc.dong();
    if (a == 'choi') {
      huy();
      document.body.dataset.trang = 'choi';
      choi.mo(b, parseInt(c) || 0);
      document.title = $('h1', app).textContent + ' | MyBiRobot';
      dau();
      return;
    }
    choi.dong();
    huy();
    document.body.dataset.trang = a || 'chu';
    if (a == 'lo-trinh')
      b == 'tieu-hoc' ? trangTieuHoc(app, st) : LOTRINH[b] ? trangLT(b) : trangChuongTrinh(app, dem());
    else if (a == 'ke-hoach') trangKeHoach(app, b);
    else if (a == 'du-an') trangDuAn(app, b);
    else if (a == 'bai') trangBai(b, (parseInt(c) || 1) - 1);
    else if (a == 'so-tay') trangSo(b);
    else if (a == 'giao-vien') b == 'may-nay' ? trangMayNay() : b == 'lop' || b == 'soan' ? trangCMS() : trangGV();
    else if (a == 'lap-trinh') lapTrinh.mo(b, c);
    else if (a == 'san-choi' && window.trangSanChoi) trangSanChoi(app, b, c);
    else if (a == 'lap-rap' && window.trangLapRap) trangLapRap(app);
    else if (a == 'vao-lop') {
      if (window.trangVaoLop) trangVaoLop(app, b || '');
      else app.innerHTML = '<div class="hep"><p class="nho">Đang tải…</p></div>';
    } else if (a == 'tai-lieu' && window.trangTaiLieu) trangTaiLieu(app, b, c);
    else trangChu();
    const h = $('h1', app);
    document.title = (a && h ? h.textContent + ' | ' : '') + 'MyBiRobot';
    dau();
    window.veEmGiao?.();
  }
  const nen = $('#nen'),
    datNen = t => {
      document.documentElement.dataset.nen = t;
      nen.title = t == 'toi' ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối';
      nen.setAttribute('aria-label', nen.title);
      nen.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${t == 'toi' ? '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19"/>' : '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5z"/>'}</svg>`;
    };
  let nenLuu;
  try {
    nenLuu = localStorage.getItem(KEY + '-nen');
  } catch (e) {}
  datNen(nenLuu || 'sang');
  nen.onclick = () => {
    const t = document.documentElement.dataset.nen == 'toi' ? 'sang' : 'toi';
    datNen(t);
    try {
      localStorage.setItem(KEY + '-nen', t);
    } catch (e) {}
  };
  addEventListener('hashchange', di);
  di();
  addEventListener('tk-doi', () => {
    dau();
    if (location.hash == '#/lap-trinh') di();
  }); // cấp học của lớp có thể vừa đổi

  Object.assign(KHUNG, { dau, di });
})();
