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
    mucLuc,
  } = KHUNG;

  const dau = () => {
    document.body.classList.toggle('gv', st.gv);
    const hoc = $('#hoc');
    // Nút trên đầu trang chỉ hiện khi có bài học dở; trang chủ đã có sẵn nút này
    hoc.hidden = !st.mo || !location.hash.split('/')[1];
    if (st.mo) hoc.href = st.mo;
    const [, a, b] = location.hash.split('/'),
      trangHoc = ['lo-trinh', 'lap-trinh', 'lap-rap', 'ke-hoach', 'bai', 'hoc', 'choi'].includes(a),
      cap = a == 'bai' || a == 'hoc' ? tim1(b)?.b : a == 'lap-trinh' ? BAILT.find(x => x.id == b)?.cap : '';
    $$('.top nav a').forEach(x => {
      const h = x.getAttribute('href');
      x.toggleAttribute(
        'data-on',
        h == '#/lo-trinh' ? location.hash == h : location.hash.startsWith(h) || (!!cap && h == '#/lo-trinh/' + cap),
      );
    });
    $$('.top .nhom').forEach(g =>
      g.toggleAttribute('data-on', !!$('a[data-on]', g) || (trangHoc && !!$('[href="#/lo-trinh"]', g))),
    );
    dongMenu();
    mucLuc.gan();
  };
  const hoc = window.HOC({ app, $, $$, el, nut, keo, chu, tron, docSo, dungSo, st, luu, goiY, anhTG, tim1 });
  const choi = window.CHOI({ app, $, $$, el, nut, tron, st, luu, anhTG, keu: hoc.keu, nutAm: hoc.nutAm });
  const lapTrinh = window.LAPTRINH({ app, $, $$, el, nut, st, luu });
  // Phần nặng chỉ tải khi mở trang cần nó. Tải xong thì vẽ lại, nếu người xem vẫn ở trang đó
  const dangTai = {};
  const taiPhan = (trang, nap) =>
    (dangTai[trang] =
      dangTai[trang] ||
      nap()
        .then(() => location.hash.startsWith('#/' + trang) && di())
        .catch(e => {
          console.error(e);
          delete dangTai[trang];
          if (location.hash.startsWith('#/' + trang))
            app.innerHTML = '<div class="hep"><p>Chưa tải được trang này. Kiểm tra mạng rồi mở lại.</p></div>';
        }));
  const taiScript = src =>
    new Promise((xong, hong) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false; // giữ đúng thứ tự chạy khi tải song song
      s.onload = xong;
      s.onerror = () => {
        s.remove();
        hong(new Error('Không tải được ' + src));
      };
      document.head.append(s);
    });
  const taiTaiLieu = () => Promise.all(['data', 'tuong-tac', 'tai-lieu'].map(f => taiScript(`js/tai-lieu/${f}.js`)));
  const taiGiaoVien = () => Promise.all([import('../giao-vien/lop-hoc.js'), import('../giao-vien/cms.js')]);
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
    mucLuc.ve(); // vẽ trước để trang bên dưới đo đúng bề ngang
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
    if (a == 'lo-trinh') mucLuc.CAP[b] ? trangLT(b) : trangChuongTrinh(app, dem());
    else if (a == 'ke-hoach') trangKeHoach(app, b);
    else if (a == 'du-an') trangDuAn(app, b);
    else if (a == 'bai') trangBai(b, (parseInt(c) || 1) - 1);
    else if (a == 'so-tay') trangSo(b);
    else if (a == 'giao-vien') {
      b == 'may-nay' ? trangMayNay() : b == 'lop' || b == 'soan' ? trangCMS() : trangGV();
      if (b != 'may-nay' && !window.veCMS) taiPhan('giao-vien', taiGiaoVien);
    } else if (a == 'lap-trinh') lapTrinh.mo(b, c);
    else if (a == 'san-choi' && window.trangSanChoi) trangSanChoi(app, b, c);
    else if (a == 'lap-rap' && window.trangLapRap) trangLapRap(app);
    else if (a == 'vao-lop') {
      if (window.trangVaoLop) trangVaoLop(app, b || '');
      else app.innerHTML = '<div class="hep"><p class="nho">Đang tải…</p></div>';
    } else if (a == 'tai-lieu') {
      if (window.trangTaiLieu) trangTaiLieu(app, b, c);
      else {
        app.innerHTML = '<div class="hep"><p class="nho" role="status">Đang tải tài liệu…</p></div>';
        taiPhan('tai-lieu', taiTaiLieu);
      }
    } else trangChu();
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
